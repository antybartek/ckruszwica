import { getDb, mutate } from "../db";
import type { Order, Shipment, ShipmentEvent, ShipmentProvider, ShipmentStatus } from "../types";
import { buildDemoLabel } from "./demo-label";
import {
  defaultProviderForOrder,
  defaultServiceForOrder,
  getShippingProvider,
  type ShippingProviderRuntime,
} from "./config";
import { createProviderShipment, fetchShipmentStatus, type ShippingParcel } from "./providers";

export interface PublicShipment {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: ShipmentProvider;
  service: string;
  serviceLabel: string;
  status: ShipmentStatus;
  mode: "live" | "demo";
  trackingNumber?: string;
  carrier?: string;
  cost?: number;
  currency?: string;
  error?: string;
  events: ShipmentEvent[];
  createdAt: string;
  updatedAt: string;
  lastSyncAt?: string;
  labelAvailable: boolean;
  labelUrl: string;
}

export interface CreateShipmentResult {
  ok: boolean;
  shipment?: PublicShipment;
  error?: string;
}

function providerName(provider: ShipmentProvider) {
  return provider === "polkurier" ? "Polkurier" : provider === "inpost" ? "InPost" : "DPD";
}

function toPublic(shipment: Shipment): PublicShipment {
  return {
    id: shipment.id,
    orderId: shipment.orderId,
    orderNumber: shipment.orderNumber,
    provider: shipment.provider,
    service: shipment.service,
    serviceLabel: shipment.serviceLabel,
    status: shipment.status,
    mode: shipment.mode,
    trackingNumber: shipment.trackingNumber,
    carrier: shipment.carrier,
    cost: shipment.cost,
    currency: shipment.currency,
    error: shipment.error,
    events: shipment.events.slice(-12),
    createdAt: shipment.createdAt,
    updatedAt: shipment.updatedAt,
    lastSyncAt: shipment.lastSyncAt,
    labelAvailable: Boolean(shipment.labelBase64),
    labelUrl: `/api/shipments/${shipment.id}/label`,
  };
}

export function listShipments(): PublicShipment[] {
  return (getDb().shipments ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toPublic);
}

export function getShipmentsForOrder(orderId: string): PublicShipment[] {
  return (getDb().shipments ?? [])
    .filter((shipment) => shipment.orderId === orderId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toPublic);
}

export function getShipment(id: string): Shipment | undefined {
  return (getDb().shipments ?? []).find((shipment) => shipment.id === id);
}

function defaultParcel(order: Order): ShippingParcel {
  const items = order.items.reduce((sum, item) => sum + item.qty, 0);
  return {
    lengthCm: 40,
    widthCm: 30,
    heightCm: 20,
    weightKg: Math.min(31.5, Math.max(1, items * 2.2)),
  };
}

function cleanParcel(input: Partial<ShippingParcel> | undefined, fallback: ShippingParcel): ShippingParcel {
  return {
    lengthCm: Math.min(200, Math.max(5, Number(input?.lengthCm) || fallback.lengthCm)),
    widthCm: Math.min(200, Math.max(5, Number(input?.widthCm) || fallback.widthCm)),
    heightCm: Math.min(200, Math.max(2, Number(input?.heightCm) || fallback.heightCm)),
    weightKg: Math.min(31.5, Math.max(0.1, Number(input?.weightKg) || fallback.weightKg)),
  };
}

function trackingPrefix(provider: ShipmentProvider) {
  if (provider === "inpost") return "DEMO-INP";
  if (provider === "dpd") return "DEMO-DPD";
  return "DEMO-PK";
}

function demoTracking(provider: ShipmentProvider) {
  const digits = String(Date.now()).slice(-9);
  return `${trackingPrefix(provider)}-${digits}`;
}

function nextDemoStatus(status: ShipmentStatus): ShipmentStatus | null {
  if (status === "label_ready" || status === "created") return "in_transit";
  if (status === "in_transit") return "delivered";
  return null;
}

function syncOrderAfterShipment(order: Order, shipment: Shipment) {
  order.shipping.tracking = shipment.trackingNumber ?? order.shipping.tracking;
  order.shipping.carrier = shipment.carrier ?? order.shipping.carrier;
  if (shipment.trackingNumber) {
    const already = order.timeline.some((entry) => entry.label.includes(shipment.trackingNumber!));
    if (!already) {
      order.timeline.push({
        at: new Date().toISOString(),
        label: `Przesyłka ${shipment.carrier ?? providerName(shipment.provider)} utworzona — ${shipment.trackingNumber}`,
        by: "Panel wysyłki",
      });
    }
  }
}

export async function createShipment(input: {
  orderId: string;
  provider?: ShipmentProvider;
  service?: string;
  parcel?: Partial<ShippingParcel>;
  targetPoint?: string;
}): Promise<CreateShipmentResult> {
  const db = getDb();
  const order = db.orders.find((entry) => entry.id === input.orderId);
  if (!order) return { ok: false, error: "Zamówienie nie istnieje." };
  if (order.shipping.method === "pickup") {
    return { ok: false, error: "To zamówienie jest na odbiór osobisty — nie tworzy przesyłki." };
  }
  if (["new", "cancelled", "returned"].includes(order.status)) {
    return { ok: false, error: "Przesyłkę można utworzyć dopiero po opłaceniu zamówienia." };
  }

  const activeStatuses: ShipmentStatus[] = ["created", "label_ready", "in_transit", "delivered"];
  if ((db.shipments ?? []).some((shipment) => shipment.orderId === order.id && activeStatuses.includes(shipment.status))) {
    return { ok: false, error: "To zamówienie ma już aktywne przesyłki. Odśwież tracking lub użyj istniejącej etykiety." };
  }

  const provider = input.provider ?? defaultProviderForOrder(order);
  if (!provider) return { ok: false, error: "Brak przewoźnika dla tego zamówienia." };
  const config = getShippingProvider(provider);
  const serviceId = input.service || defaultServiceForOrder(order, provider);
  const service = config.services.find((entry) => entry.id === serviceId);
  if (!service) return { ok: false, error: "Wybrana usługa nie jest dostępna u tego przewoźnika." };

  const parcel = cleanParcel(input.parcel, defaultParcel(order));
  const targetPoint = input.targetPoint?.trim() || order.shipping.address.locker || "";
  if (provider === "inpost" && serviceId.includes("locker") && !targetPoint) {
    return { ok: false, error: "Przesyłka do Paczkomatu wymaga kodu punktu (np. KRW01M)." };
  }

  const now = new Date().toISOString();
  const id = `sh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  if (config.mode === "live") {
    try {
      const result = await createProviderShipment({
        order,
        config,
        service: serviceId,
        parcel,
        targetPoint: targetPoint || undefined,
      });
      const events: ShipmentEvent[] = [
        { at: now, status: "created", label: `Przesyłka utworzona w ${config.name}` },
        ...(result.labelBase64 ? [{ at: now, status: "label_ready" as const, label: "Etykieta pobrana z API" }] : []),
      ];
      const shipment: Shipment = {
        id,
        orderId: order.id,
        orderNumber: order.number,
        provider,
        service: serviceId,
        serviceLabel: service.label,
        status: "label_ready",
        mode: "live",
        trackingNumber: result.trackingNumber,
        carrier: result.carrier ?? service.carrier,
        labelBase64: result.labelBase64,
        labelMime: result.labelMime,
        providerOrderId: result.providerOrderId,
        providerSessionId: result.providerSessionId,
        cost: result.cost,
        currency: result.currency,
        error: result.warning,
        events,
        createdAt: now,
        updatedAt: now,
        lastSyncAt: now,
      };
      await persistShipment(shipment, order, config);
      return { ok: true, shipment: toPublic(shipment) };
    } catch (error) {
      const message = error instanceof Error ? error.message : "API przewoźnika zwróciło błąd.";
      const shipment: Shipment = {
        id,
        orderId: order.id,
        orderNumber: order.number,
        provider,
        service: serviceId,
        serviceLabel: service.label,
        status: "error",
        mode: "live",
        error: message,
        events: [{ at: now, status: "error", label: message }],
        createdAt: now,
        updatedAt: now,
      };
      await saveErrorShipment(shipment, order);
      return { ok: false, error: message, shipment: toPublic(shipment) };
    }
  }

  const trackingNumber = demoTracking(provider);
  const label = buildDemoLabel({ provider, trackingNumber, order, serviceLabel: service.label });
  const shipment: Shipment = {
    id,
    orderId: order.id,
    orderNumber: order.number,
    provider,
    service: serviceId,
    serviceLabel: service.label,
    status: "label_ready",
    mode: "demo",
    trackingNumber,
    carrier: service.carrier,
    labelBase64: label.base64,
    labelMime: label.mime,
    events: [
      { at: now, status: "created", label: `Przesyłka demonstracyjna utworzona w ${config.name}` },
      { at: now, status: "label_ready", label: "Wygenerowano testową etykietę SVG" },
    ],
    createdAt: now,
    updatedAt: now,
    lastSyncAt: now,
  };
  await persistShipment(shipment, order, config);
  return { ok: true, shipment: toPublic(shipment) };
}

async function persistShipment(shipment: Shipment, order: Order, config: ShippingProviderRuntime) {
  await mutate((db) => {
    db.shipments = db.shipments ?? [];
    db.shipments.unshift(shipment);
    const target = db.orders.find((entry) => entry.id === order.id);
    if (target) syncOrderAfterShipment(target, shipment);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: shipment.createdAt,
      actor: "Panel wysyłki",
      action: shipment.status === "error" ? "Błąd tworzenia przesyłki" : "Utworzenie przesyłki",
      entity: order.number,
      detail: `${config.name} · ${shipment.serviceLabel} · ${shipment.trackingNumber ?? "brak trackingu"} · tryb ${shipment.mode}`,
      channel: "inventory",
    });
  });
}

async function saveErrorShipment(shipment: Shipment, order: Order) {
  await mutate((db) => {
    db.shipments = db.shipments ?? [];
    db.shipments.unshift(shipment);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: shipment.createdAt,
      actor: "Panel wysyłki",
      action: "Błąd tworzenia przesyłki",
      entity: order.number,
      detail: `${shipment.provider} · ${shipment.error ?? "błąd"}`.slice(0, 300),
      channel: "inventory",
    });
  });
}

export async function refreshShipment(id: string): Promise<CreateShipmentResult> {
  const shipment = getShipment(id);
  if (!shipment) return { ok: false, error: "Przesyłka nie istnieje." };
  if (!["created", "label_ready", "in_transit"].includes(shipment.status)) {
    return { ok: false, error: "Ta przesyłka jest już zamknięta." };
  }

  try {
    if (shipment.mode === "demo") {
      const next = nextDemoStatus(shipment.status);
      if (!next) return { ok: true, shipment: toPublic(shipment) };
      const updated = await mutate((db) => {
        const target = (db.shipments ?? []).find((entry) => entry.id === id);
        if (!target) return null;
        const at = new Date().toISOString();
        target.status = next;
        target.updatedAt = at;
        target.lastSyncAt = at;
        target.events.push({
          at,
          status: next,
          label: next === "in_transit" ? "Przesyłka w drodze (demo)" : "Przesyłka dostarczona (demo)",
        });
        const order = db.orders.find((entry) => entry.id === target.orderId);
        if (order) {
          if (next === "in_transit" && order.status !== "delivered") {
            order.status = "shipped";
            order.timeline.push({ at, label: `Przesyłka w drodze — ${target.trackingNumber ?? target.id}`, by: "Panel wysyłki (demo)" });
          }
          if (next === "delivered") {
            order.status = "delivered";
            order.timeline.push({ at, label: "Potwierdzono dostawę (demo)", by: "Panel wysyłki (demo)" });
          }
        }
        db.audit.unshift({
          id: `a_${Date.now()}`,
          at,
          actor: "Panel wysyłki",
          action: "Odświeżenie trackingu",
          entity: target.orderNumber,
          detail: `${target.provider} · ${next} · tryb demo`,
          channel: "inventory",
        });
        return target;
      });
      if (!updated) return { ok: false, error: "Nie udało się zapisać statusu." };
      return { ok: true, shipment: toPublic(updated) };
    }

    const config = getShippingProvider(shipment.provider);
    const status = await fetchShipmentStatus(config, shipment);
    if (!status) {
      return { ok: false, error: "Ten przewoźnik nie ma jeszcze adaptera statusów. Tracking uzupełnij ręcznie." };
    }
    const code = status.code.toUpperCase();
    const delivered = code === "D" || code === "DELIVERED" || code === "DOSTARCZONA";
    const transit = code === "WP" || code === "IN_TRANSIT" || code === "W DRODZE" || (!delivered && Boolean(status.label));
    const next: ShipmentStatus = delivered ? "delivered" : transit ? "in_transit" : shipment.status;
    const updated = await mutate((db) => {
      const target = (db.shipments ?? []).find((entry) => entry.id === id);
      if (!target) return null;
      const at = new Date().toISOString();
      target.status = next;
      target.updatedAt = at;
      target.lastSyncAt = at;
      target.events.push({
        at,
        status: next,
        label: status.label,
        location: "location" in status ? status.location : undefined,
      });
      const order = db.orders.find((entry) => entry.id === target.orderId);
      if (order) {
        if (next === "delivered") order.status = "delivered";
        else if (next === "in_transit" && order.status !== "delivered") order.status = "shipped";
        order.timeline.push({ at, label: `${status.provider}: ${status.label}`, by: "Tracking API" });
      }
      db.audit.unshift({
        id: `a_${Date.now()}`,
        at,
        actor: "Panel wysyłki",
        action: "Odświeżenie trackingu",
        entity: target.orderNumber,
        detail: `${status.provider} · ${status.code || next} · ${status.label}`,
        channel: "inventory",
      });
      return target;
    });
    if (!updated) return { ok: false, error: "Nie udało się zapisać statusu." };
    return { ok: true, shipment: toPublic(updated) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Nie udało się odświeżyć trackingu." };
  }
}

export function getShipmentLabel(id: string) {
  const shipment = getShipment(id);
  if (!shipment?.labelBase64) return null;
  return {
    base64: shipment.labelBase64,
    mime: shipment.labelMime ?? "application/pdf",
    filename: `etykieta-${shipment.provider}-${shipment.orderNumber.replaceAll("/", "-")}.${shipment.labelMime?.includes("svg") ? "svg" : "pdf"}`,
  };
}
