import type { Order } from "../types";
import type { ShippingProviderRuntime } from "./config";

export interface ShippingParcel {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
}

export interface ProviderShipmentResult {
  trackingNumber?: string;
  labelBase64?: string;
  labelMime?: string;
  providerOrderId?: string;
  providerSessionId?: string;
  cost?: number;
  currency?: string;
  carrier?: string;
  warning?: string;
  rawStatus?: string;
}

export interface CreateProviderShipmentInput {
  order: Order;
  config: ShippingProviderRuntime;
  service: string;
  parcel: ShippingParcel;
  targetPoint?: string;
}

export interface ShippingConnectionTest {
  ok: boolean;
  latencyMs: number;
  message: string;
  mode: "live" | "demo";
}

function splitStreet(street: string) {
  const match = street.trim().match(/^(.*?)\s+(\d+[A-Za-z]?)(?:\s*\/\s*(\d+))?$/);
  if (!match) return { street: street.trim(), houseNumber: "1", flatNumber: "" };
  return { street: match[1], houseNumber: match[2], flatNumber: match[3] ?? "" };
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: parts[0] };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

function receiver(order: Order) {
  const name = splitName(order.customer.name);
  const street = splitStreet(order.shipping.address.street);
  return {
    ...name,
    ...street,
    postalCode: order.shipping.address.postalCode,
    city: order.shipping.address.city,
    phone: order.customer.phone,
    email: order.customer.email,
    company: order.customer.company,
  };
}

async function fetchJson(
  url: string,
  init: RequestInit,
  timeoutMs = 20_000,
): Promise<{ response: Response; data: unknown; text: string }> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  return { response, data, text };
}

function errorMessage(data: unknown, fallback: string) {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    for (const key of ["message", "error", "detail", "error_description"]) {
      if (typeof record[key] === "string" && record[key]) return String(record[key]);
    }
    if (Array.isArray(record.errors) && record.errors[0] && typeof record.errors[0] === "object") {
      const first = record.errors[0] as Record<string, unknown>;
      if (typeof first.message === "string") return first.message;
    }
  }
  return fallback;
}

function jsonHeaders(extra: Record<string, string> = {}) {
  return { "Content-Type": "application/json", Accept: "application/json", ...extra };
}

/* -------------------------------- Polkurier -------------------------------- */

async function polkurierCall(config: ShippingProviderRuntime, method: string, data: Record<string, unknown>) {
  const base = config.baseUrl.replace(/\/+$/, "");
  const { response, data: body, text } = await fetchJson(`${base}/`, {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({
      authorization: { login: config.login, token: config.token },
      apimethod: method,
      data,
    }),
  });
  const record = (body ?? {}) as Record<string, unknown>;
  if (!response.ok || record.status === "error") {
    throw new Error(`Polkurier ${method}: ${errorMessage(record, `HTTP ${response.status} ${text.slice(0, 180)}`)}`);
  }
  return (record.response ?? {}) as Record<string, unknown>;
}

export async function createPolkurierShipment(input: CreateProviderShipmentInput): Promise<ProviderShipmentResult> {
  const { order, config, parcel, service, targetPoint } = input;
  const recipient = receiver(order);
  const orderData = {
    shipmenttype: "box",
    courier: service,
    description: `Zamówienie ${order.number}`,
    sender: {
      company: config.sender.company,
      person: config.sender.person,
      street: config.sender.street,
      housenumber: config.sender.houseNumber,
      flatnumber: config.sender.flatNumber || undefined,
      postcode: config.sender.postalCode,
      city: config.sender.city,
      email: config.sender.email,
      phone: config.sender.phone,
      country: "PL",
    },
    recipient: {
      company: recipient.company,
      person: order.customer.name,
      street: recipient.street,
      housenumber: recipient.houseNumber,
      flatnumber: recipient.flatNumber || undefined,
      postcode: recipient.postalCode,
      city: recipient.city,
      email: recipient.email,
      phone: recipient.phone,
      country: "PL",
      ...(targetPoint ? { point_id: targetPoint } : {}),
    },
    packs: [
      {
        length: parcel.lengthCm,
        width: parcel.widthCm,
        height: parcel.heightCm,
        weight: parcel.weightKg,
        amount: 1,
        type: "ST",
      },
    ],
    pickup: { nocourierorder: true },
    external_application_id: "czesci-kruszwica",
    external_order_id: order.id.slice(0, 50),
    external_order_number: order.number.slice(0, 50),
  };

  const created = await polkurierCall(config, "create_order", orderData);
  const providerOrderId = String(created.order_number ?? "");
  const labels = Array.isArray(created.label)
    ? created.label
    : typeof created.label === "string" && created.label
      ? [created.label]
      : [];
  const trackingNumber = labels[0] ? String(labels[0]) : undefined;
  let labelBase64: string | undefined;
  let warning: string | undefined;

  if (providerOrderId) {
    try {
      const label = await polkurierCall(config, "get_label", { orderno: [providerOrderId] });
      if (typeof label.file === "string" && label.file) labelBase64 = label.file;
    } catch (error) {
      warning = error instanceof Error ? error.message : "Nie udało się pobrać etykiety Polkurier.";
    }
  }

  return {
    trackingNumber,
    labelBase64,
    labelMime: labelBase64 ? "application/pdf" : undefined,
    providerOrderId: providerOrderId || undefined,
    cost: Number(created.price_gross) || undefined,
    currency: "PLN",
    carrier: service === "INPOST_PACZKOMAT" ? "InPost" : service === "DHL" ? "DHL" : "DPD",
    warning,
    rawStatus: typeof created.status === "string" ? created.status : undefined,
  };
}

async function polkurierStatus(config: ShippingProviderRuntime, orderNumber: string) {
  const status = await polkurierCall(config, "get_status", { orderno: orderNumber });
  return {
    code: typeof status.status_code === "string" ? status.status_code : "",
    label: typeof status.status === "string" ? status.status : "Zmiana statusu",
    deliveredAt: typeof status.delivered_date === "string" ? status.delivered_date : undefined,
    trackingUrl: typeof status.url === "string" ? status.url : undefined,
  };
}

/* ---------------------------------- InPost --------------------------------- */

async function inpostRequest(
  config: ShippingProviderRuntime,
  path: string,
  init: RequestInit = {},
) {
  const base = config.baseUrl.replace(/\/+$/, "");
  const { response, data, text } = await fetchJson(`${base}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`InPost HTTP ${response.status}: ${errorMessage(data, text.slice(0, 180))}`);
  }
  return { response, data };
}

export async function createInPostShipment(input: CreateProviderShipmentInput): Promise<ProviderShipmentResult> {
  const { order, config, parcel, service, targetPoint } = input;
  const recipient = receiver(order);
  const organization = config.organizationId;
  if (!organization) throw new Error("Brak Organization ID InPost.");

  const locker = service.includes("locker");
  const template = parcel.weightKg > 15 ? "large" : parcel.weightKg > 5 ? "medium" : "small";
  const body = {
    service,
    reference: order.number,
    comments: `Zamówienie ${order.number}`,
    sender: {
      company_name: config.sender.company,
      first_name: config.sender.person.split(" ")[0],
      last_name: config.sender.person.split(" ").slice(1).join(" ") || "Kruszwica",
      email: config.sender.email,
      phone: config.sender.phone,
      address: {
        street: config.sender.street,
        building_number: config.sender.houseNumber,
        flat_number: config.sender.flatNumber || undefined,
        city: config.sender.city,
        post_code: config.sender.postalCode,
        country_code: "PL",
      },
    },
    receiver: {
      company_name: recipient.company,
      first_name: recipient.first,
      last_name: recipient.last,
      email: recipient.email,
      phone: recipient.phone,
      address: {
        street: recipient.street,
        building_number: recipient.houseNumber,
        flat_number: recipient.flatNumber || undefined,
        city: recipient.city,
        post_code: recipient.postalCode,
        country_code: "PL",
      },
    },
    parcels: locker
      ? [{ template }]
      : [
          {
            dimensions: {
              length: Math.round(parcel.lengthCm * 10),
              width: Math.round(parcel.widthCm * 10),
              height: Math.round(parcel.heightCm * 10),
              unit: "mm",
            },
            weight: { amount: parcel.weightKg, unit: "kg" },
          },
        ],
    custom_attributes: targetPoint ? { target_point: targetPoint } : {},
  };

  const created = await inpostRequest(config, `/v1/organizations/${encodeURIComponent(organization)}/shipments`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  const shipment = (created.data ?? {}) as Record<string, unknown>;
  const id = shipment.id != null ? String(shipment.id) : "";
  if (!id) throw new Error("InPost nie zwrócił identyfikatora przesyłki.");

  const offers = Array.isArray(shipment.offers) ? shipment.offers : [];
  const offer = offers.find(
    (entry) => entry && typeof entry === "object" && String((entry as Record<string, unknown>).status ?? "") !== "rejected",
  ) as Record<string, unknown> | undefined;

  if (offer?.id) {
    await inpostRequest(config, `/v1/organizations/${encodeURIComponent(organization)}/shipments/${id}/buy`, {
      method: "POST",
      body: JSON.stringify({ offer_id: offer.id }),
    });
  }

  let current = shipment;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 600 : 1200));
    const fetched = await inpostRequest(
      config,
      `/v1/organizations/${encodeURIComponent(organization)}/shipments/${id}`,
    );
    current = (fetched.data ?? {}) as Record<string, unknown>;
    const parcels = Array.isArray(current.parcels) ? current.parcels : [];
    const tracking =
      (typeof current.tracking_number === "string" && current.tracking_number) ||
      (parcels[0] && typeof parcels[0] === "object"
        ? String((parcels[0] as Record<string, unknown>).tracking_number ?? "")
        : "");
    if (tracking) break;
  }

  const parcels = Array.isArray(current.parcels) ? current.parcels : [];
  const trackingNumber =
    (typeof current.tracking_number === "string" && current.tracking_number) ||
    (parcels[0] && typeof parcels[0] === "object"
      ? String((parcels[0] as Record<string, unknown>).tracking_number ?? "")
      : "") ||
    undefined;

  let labelBase64: string | undefined;
  let warning: string | undefined;
  try {
    const labelResponse = await fetch(
      `${config.baseUrl.replace(/\/+$/, "")}/v1/organizations/${encodeURIComponent(organization)}/shipments/${id}/label?format=Pdf`,
      {
        headers: { Authorization: `Bearer ${config.token}`, Accept: "application/pdf, application/json" },
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (labelResponse.ok) {
      const contentType = labelResponse.headers.get("content-type") ?? "";
      if (contentType.includes("json")) {
        const data = (await labelResponse.json()) as Record<string, unknown>;
        const encoded = typeof data.file === "string" ? data.file : typeof data.label === "string" ? data.label : "";
        if (encoded) labelBase64 = encoded;
      } else {
        labelBase64 = Buffer.from(await labelResponse.arrayBuffer()).toString("base64");
      }
    } else {
      warning = `InPost: etykieta HTTP ${labelResponse.status}`;
    }
  } catch (error) {
    warning = error instanceof Error ? `InPost: ${error.message}` : "InPost: nie udało się pobrać etykiety.";
  }

  return {
    trackingNumber,
    labelBase64,
    labelMime: labelBase64 ? "application/pdf" : undefined,
    providerOrderId: id,
    carrier: "InPost",
    warning,
    rawStatus: typeof current.status === "string" ? current.status : undefined,
  };
}

async function inpostTracking(config: ShippingProviderRuntime, trackingNumber: string) {
  const base = config.baseUrl.replace(/\/+$/, "");
  const { response, data } = await fetchJson(`${base}/v1/tracking/${encodeURIComponent(trackingNumber)}`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`InPost tracking HTTP ${response.status}`);
  const record = (data ?? {}) as Record<string, unknown>;
  const details = Array.isArray(record.trackingDetails) ? record.trackingDetails : [];
  const last = details[details.length - 1] as Record<string, unknown> | undefined;
  const status = typeof record.status === "string" ? record.status : typeof last?.status === "string" ? String(last.status) : "";
  return {
    code: status,
    label: typeof last?.description === "string" ? last.description : status || "Zmiana statusu",
    location: typeof last?.location === "string" ? last.location : undefined,
  };
}

/* ----------------------------------- DPD ---------------------------------- */

export async function createDPDShipment(input: CreateProviderShipmentInput): Promise<ProviderShipmentResult> {
  const { order, config, parcel, service } = input;
  const recipient = receiver(order);
  const base = config.baseUrl.replace(/\/+$/, "");
  const base64Auth = Buffer.from(`${config.login}:${config.password}`).toString("base64");
  const body = {
    generationPolicy: "ALL_OR_NOTHING",
    packages: [
      {
        sender: {
          name: config.sender.company,
          address: `${config.sender.street} ${config.sender.houseNumber}`,
          city: config.sender.city,
          postalCode: config.sender.postalCode,
          countryCode: "PL",
          phone: config.sender.phone,
          email: config.sender.email,
        },
        receiver: {
          name: order.customer.name,
          address: `${recipient.street} ${recipient.houseNumber}${recipient.flatNumber ? `/${recipient.flatNumber}` : ""}`,
          city: recipient.city,
          postalCode: recipient.postalCode,
          countryCode: "PL",
          phone: recipient.phone,
          email: recipient.email,
        },
        payerFID: Number(config.masterFid) || config.masterFid,
        parcels: [
          {
            weight: Math.max(0.1, parcel.weightKg),
            sizeX: Math.max(1, parcel.widthCm),
            sizeY: Math.max(1, parcel.lengthCm),
            sizeZ: Math.max(1, parcel.heightCm),
          },
        ],
        reference: order.number,
        content: `Części samochodowe — ${order.number}`,
        services: service === "DPD_PICKUP" ? ["PICKUP"] : [],
      },
    ],
  };

  const { response, data, text } = await fetchJson(`${base}/public/shipment/v1/generateShipment`, {
    method: "POST",
    headers: jsonHeaders({
      Authorization: `Basic ${base64Auth}`,
      "x-dpd-fid": String(config.masterFid),
    }),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`DPD HTTP ${response.status}: ${errorMessage(data, text.slice(0, 180))}`);
  }
  const record = (data ?? {}) as Record<string, unknown>;
  const packages = Array.isArray(record.packages) ? record.packages : [];
  const firstPackage = packages[0] as Record<string, unknown> | undefined;
  const parcels = firstPackage && Array.isArray(firstPackage.parcels) ? firstPackage.parcels : [];
  const firstParcel = parcels[0] as Record<string, unknown> | undefined;
  const trackingNumber =
    (typeof firstParcel?.waybill === "string" && firstParcel.waybill) ||
    (typeof record.waybill === "string" && record.waybill) ||
    (Array.isArray(record.waybills) && typeof record.waybills[0] === "string" ? String(record.waybills[0]) : "") ||
    undefined;
  const documentData =
    (typeof record.documentData === "string" && record.documentData) ||
    (typeof record.label === "string" && record.label) ||
    (typeof record.document === "string" && record.document) ||
    undefined;

  if (!trackingNumber && !documentData) {
    throw new Error("DPD przyjął żądanie, ale nie zwrócił numeru listu ani etykiety. Sprawdź odpowiedź API i konfigurację FID.");
  }

  return {
    trackingNumber,
    labelBase64: documentData,
    labelMime: documentData ? "application/pdf" : undefined,
    providerSessionId: typeof record.sessionId === "string" ? record.sessionId : undefined,
    carrier: "DPD",
    rawStatus: typeof record.status === "string" ? record.status : undefined,
  };
}

/* ---------------------------------- health --------------------------------- */

export async function testShippingConnection(config: ShippingProviderRuntime): Promise<ShippingConnectionTest> {
  const started = Date.now();
  if (!config.ready) {
    return {
      ok: false,
      latencyMs: 0,
      message: `Brak konfiguracji: ${config.missing.join(", ")}.`,
      mode: "demo",
    };
  }

  try {
    if (config.key === "polkurier") {
      const data = await polkurierCall(config, "test_auth_api", {});
      return {
        ok: Boolean(data.authorization),
        latencyMs: Date.now() - started,
        message: data.authorization ? "Polkurier: autoryzacja OK." : "Polkurier: autoryzacja odrzucona.",
        mode: "live",
      };
    }
    if (config.key === "inpost") {
      const organization = config.organizationId;
      if (!organization) throw new Error("Brak Organization ID.");
      await inpostRequest(config, `/v1/organizations/${encodeURIComponent(organization)}`);
      return { ok: true, latencyMs: Date.now() - started, message: "InPost: autoryzacja i organizacja OK.", mode: "live" };
    }
    return {
      ok: true,
      latencyMs: Date.now() - started,
      message: "DPD: konfiguracja kompletna. Pełny test wykonuje się przy generowaniu pierwszej etykiety.",
      mode: "demo",
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      message: error instanceof Error ? error.message : "Test połączenia nie powiódł się.",
      mode: "live",
    };
  }
}

/* -------------------------------- dispatch -------------------------------- */

export async function createProviderShipment(input: CreateProviderShipmentInput): Promise<ProviderShipmentResult> {
  if (input.config.key === "polkurier") return createPolkurierShipment(input);
  if (input.config.key === "inpost") return createInPostShipment(input);
  if (input.config.key === "dpd") return createDPDShipment(input);
  throw new Error("Nieznany przewoźnik.");
}

export async function fetchShipmentStatus(
  config: ShippingProviderRuntime,
  shipment: { trackingNumber?: string; providerOrderId?: string },
) {
  if (config.key === "polkurier" && shipment.providerOrderId) {
    return { ...(await polkurierStatus(config, shipment.providerOrderId)), provider: "Polkurier" as const };
  }
  if (config.key === "inpost" && shipment.trackingNumber) {
    return { ...(await inpostTracking(config, shipment.trackingNumber)), provider: "InPost" as const };
  }
  return null;
}
