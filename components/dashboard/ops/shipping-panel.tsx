"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Loader2,
  PackageCheck,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Panel } from "@/components/dashboard/ui";
import { formatDateTime } from "@/components/dashboard/ops/format";
import { useToast } from "@/components/dashboard/ops/toast";
import type { ShippingProviderPublic } from "@/lib/shipping/config";
import type { PublicShipment } from "@/lib/shipping/service";
import type { ShipmentProvider, ShippingMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ShippingPanelOrder {
  id: string;
  number: string;
  status: string;
  shippingMethod: ShippingMethod;
  shippingLabel: string;
  customerName: string;
  phone: string;
  email: string;
  address: { street: string; postalCode: string; city: string; locker?: string };
  itemsCount: number;
}

function serviceFor(provider: ShipmentProvider, method: ShippingMethod): string {
  if (provider === "inpost") return method === "inpost-locker" ? "inpost_locker_standard" : "inpost_courier_standard";
  if (provider === "dpd") return "DPD_CLASSIC";
  if (method === "inpost-locker") return "INPOST_PACZKOMAT";
  if (method === "dhl-courier") return "DHL";
  return "DPD";
}

const STATUS_LABEL: Record<string, string> = {
  created: "Utworzona",
  label_ready: "Etykieta gotowa",
  in_transit: "W drodze",
  delivered: "Dostarczona",
  error: "Błąd",
  cancelled: "Anulowana",
};

const STATUS_TONE: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  created: "info",
  label_ready: "success",
  in_transit: "warning",
  delivered: "success",
  error: "danger",
  cancelled: "neutral",
};

export function ShippingPanel({
  order,
  providers,
  shipments,
  defaultProvider,
}: {
  order: ShippingPanelOrder;
  providers: ShippingProviderPublic[];
  shipments: PublicShipment[];
  defaultProvider: ShipmentProvider | null;
}) {
  const router = useRouter();
  const { show, node } = useToast();
  const [providerKey, setProviderKey] = useState<ShipmentProvider>(defaultProvider ?? "polkurier");
  const [service, setService] = useState(() => serviceFor(defaultProvider ?? "polkurier", order.shippingMethod));
  const [targetPoint, setTargetPoint] = useState(order.address.locker ?? "");
  const [lengthCm, setLengthCm] = useState("40");
  const [widthCm, setWidthCm] = useState("30");
  const [heightCm, setHeightCm] = useState("20");
  const [weightKg, setWeightKg] = useState(String(Math.min(31.5, Math.max(1, order.itemsCount * 2.2))));
  const [creating, setCreating] = useState(false);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const provider = providers.find((entry) => entry.key === providerKey) ?? providers[0];
  const activeShipment = shipments.find((shipment) => ["created", "label_ready", "in_transit"].includes(shipment.status));
  const latestShipment = shipments[0];
  const displayShipment = latestShipment && latestShipment.status !== "error" ? latestShipment : null;
  const canCreate = ["paid", "packing"].includes(order.status) && !activeShipment && !displayShipment && order.shippingMethod !== "pickup";
  const isLocker = order.shippingMethod === "inpost-locker" || service.includes("locker");
  const ready = provider?.ready;

  useEffect(() => {
    if (!provider) return;
    const exists = provider.services.some((entry) => entry.id === service);
    if (!exists) setService(serviceFor(provider.key, order.shippingMethod));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerKey]);

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          provider: provider.key,
          service,
          targetPoint: isLocker ? targetPoint.trim() : undefined,
          parcel: {
            lengthCm: Number(lengthCm),
            widthCm: Number(widthCm),
            heightCm: Number(heightCm),
            weightKg: Number(weightKg),
          },
        }),
      });
      const data = (await response.json()) as { shipment?: PublicShipment; error?: string };
      if (!response.ok) {
        setError(data.error ?? "Nie udało się utworzyć przesyłki.");
        if (data.shipment) router.refresh();
        return;
      }
      show(
        data.shipment?.mode === "live"
          ? "Przesyłka utworzona przez API przewoźnika."
          : "Przesyłka demo utworzona. Etykieta jest testowa.",
        data.shipment?.mode === "live" ? "success" : "info",
      );
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Nie udało się utworzyć przesyłki.");
    } finally {
      setCreating(false);
    }
  }

  async function refresh(id: string) {
    setRefreshing(id);
    setError(null);
    try {
      const response = await fetch(`/api/shipments/${encodeURIComponent(id)}/refresh`, { method: "POST" });
      const data = (await response.json()) as { shipment?: PublicShipment; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się odświeżyć trackingu.");
      show(`Tracking: ${data.shipment ? STATUS_LABEL[data.shipment.status] ?? data.shipment.status : "zaktualizowany"}.`, "success");
      router.refresh();
    } catch (reason) {
      show(reason instanceof Error ? reason.message : "Nie udało się odświeżyć trackingu.", "error");
    } finally {
      setRefreshing(null);
    }
  }

  return (
    <Panel
      title="Wysyłka"
      subtitle="Polkurier · InPost ShipX · DPD — etykieta, tracking i statusy"
      action={
        <Badge tone={displayShipment ? "success" : latestShipment?.status === "error" ? "danger" : "neutral"} dot={Boolean(displayShipment)}>
          {displayShipment ? STATUS_LABEL[displayShipment.status] ?? displayShipment.status : latestShipment?.status === "error" ? "błąd przesyłki" : "brak przesyłki"}
        </Badge>
      }
      className="scroll-mt-24"
    >
      <div id="wysylka" className="scroll-mt-24">
        {node}

        {order.status === "new" && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber/20 bg-amber-soft/50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            Przesyłkę można utworzyć po potwierdzeniu płatności. Panel nie zmienia statusu płatności ręcznie.
          </div>
        )}
        {order.shippingMethod === "pickup" && (
          <div className="mb-3 rounded-xl border border-ocean/20 bg-ocean-soft/40 px-3 py-2.5 text-[10.5px] leading-relaxed text-ocean">
            To zamówienie jest na odbiór osobisty — etykieta nie jest potrzebna.
          </div>
        )}

        {displayShipment ? (
          <div className="rounded-xl border border-moss/20 bg-moss-soft/30 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={displayShipment.mode === "live" ? "success" : "warning"}>
                    {displayShipment.mode === "live" ? "LIVE" : "DEMO"}
                  </Badge>
                  <span className="text-[12px] font-semibold">{displayShipment.serviceLabel}</span>
                  <Badge tone={STATUS_TONE[displayShipment.status] ?? "neutral"}>
                    {STATUS_LABEL[displayShipment.status] ?? displayShipment.status}
                  </Badge>
                </div>
                <p className="mt-1.5 font-mono text-[12px] font-semibold">
                  {displayShipment.trackingNumber ?? "brak numeru trackingu"}
                </p>
                <p className="mt-0.5 text-[10px] text-steel">
                  {displayShipment.provider} · utworzona {formatDateTime(displayShipment.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {displayShipment.labelAvailable && (
                  <a
                    href={displayShipment.labelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-ink/12 bg-white px-2.5 text-[10px] font-semibold hover:border-ink/30"
                  >
                    <FileText className="size-3" />
                    Etykieta {displayShipment.mode === "demo" ? "demo" : "PDF"}
                  </a>
                )}
                {["created", "label_ready", "in_transit"].includes(displayShipment.status) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 px-2.5 text-[10px]"
                    onClick={() => void refresh(displayShipment.id)}
                    disabled={refreshing === displayShipment.id}
                  >
                    {refreshing === displayShipment.id ? <Loader2 className="size-3 animate-spin" /> : <RefreshCw className="size-3" />}
                    Odśwież tracking
                  </Button>
                )}
              </div>
            </div>
            {displayShipment.error && (
              <p className="mt-2 text-[10px] leading-relaxed text-rust">{displayShipment.error}</p>
            )}
            {displayShipment.events.length > 0 && (
              <ol className="mt-2.5 space-y-1 border-t border-moss/15 pt-2">
                {displayShipment.events.slice(-3).map((event) => (
                  <li key={`${event.at}-${event.label}`} className="flex items-start gap-1.5 text-[9.5px] leading-snug text-steel">
                    <span className="mt-1 size-1 shrink-0 rounded-full bg-moss" />
                    <span className="font-mono text-[8.5px] text-steel-light">{formatDateTime(event.at)}</span>
                    <span>{event.label}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-1.5">
              {providers.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setProviderKey(entry.key)}
                  className={cn(
                    "rounded-xl border p-2.5 text-left transition-colors",
                    providerKey === entry.key ? "border-ink bg-ink text-paper" : "border-ink/10 bg-white/60 hover:border-ink/25",
                  )}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold">{entry.name}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 font-mono text-[7.5px] font-bold uppercase tracking-[0.08em]",
                        entry.mode === "live"
                          ? providerKey === entry.key
                            ? "bg-signal text-ink"
                            : "bg-moss-soft text-moss"
                          : providerKey === entry.key
                            ? "bg-amber/20 text-paper"
                            : "bg-amber-soft text-amber",
                      )}
                    >
                      {entry.mode}
                    </span>
                  </span>
                  <span className={cn("mt-1 block font-mono text-[8px] uppercase tracking-[0.08em]", providerKey === entry.key ? "text-paper/45" : "text-steel")}>
                    {entry.ready ? "gotowy" : "brak danych API"}
                  </span>
                </button>
              ))}
            </div>

            {provider && !provider.ready && (
              <p className="mt-2 rounded-lg border border-amber/20 bg-amber-soft/40 px-2.5 py-2 text-[10px] leading-relaxed text-amber">
                Brakuje: {provider.missing.join(", ")}. Utworzysz przesyłkę demo; pełne API po uzupełnieniu danych w{" "}
                <a href="/panel/ustawienia#integracje" className="font-semibold underline underline-offset-2">
                  Integracjach
                </a>
                .
              </p>
            )}
            {provider?.mode === "live" && (
              <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-moss-soft/40 px-2.5 py-2 text-[10px] text-moss">
                <Zap className="size-3" />
                Tryb live — etykieta i tracking zostaną pobrane z API {provider.name}.
              </p>
            )}

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Field label="Usługa" htmlFor="shipping-service">
                <Select
                  id="shipping-service"
                  value={service}
                  onChange={(event) => setService(event.target.value)}
                  className="h-10 text-[12px]"
                >
                  {(provider?.services ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Paczkomat / punkt" htmlFor="shipping-point" hint={isLocker ? "Wymagany dla Paczkomatu." : "Opcjonalnie."}>
                <Input
                  id="shipping-point"
                  value={targetPoint}
                  onChange={(event) => setTargetPoint(event.target.value.toUpperCase())}
                  placeholder="np. KRW01M"
                  className="h-10 font-mono text-[12px]"
                />
              </Field>
            </div>

            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[
                { id: "length", label: "Dł. cm", value: lengthCm, set: setLengthCm },
                { id: "width", label: "Szer. cm", value: widthCm, set: setWidthCm },
                { id: "height", label: "Wys. cm", value: heightCm, set: setHeightCm },
                { id: "weight", label: "Kg", value: weightKg, set: setWeightKg },
              ].map((field) => (
                <Field key={field.id} label={field.label} htmlFor={`shipping-${field.id}`}>
                  <Input
                    id={`shipping-${field.id}`}
                    value={field.value}
                    onChange={(event) => field.set(event.target.value.replace(/[^\d.,]/g, "").replace(",", "."))}
                    inputMode="decimal"
                    className="h-9 px-2 text-[11px]"
                  />
                </Field>
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-2 rounded-lg bg-rust-soft px-2.5 py-2 text-[10.5px] leading-relaxed text-rust">
                {error}
              </p>
            )}

            <Button
              type="button"
              size="sm"
              className="mt-3 h-9 w-full gap-1.5 text-[11px]"
              onClick={() => void create()}
              disabled={creating || !canCreate || !provider}
            >
              {creating ? <Loader2 className="size-3.5 animate-spin" /> : <PackageCheck className="size-3.5" />}
              {creating ? "Tworzę przesyłkę…" : `Utwórz przesyłkę ${provider?.name ?? ""}`}
            </Button>
            {!canCreate && !displayShipment && (
              <p className="mt-1.5 text-center text-[9.5px] text-steel">
                {order.status === "new" ? "Najpierw opłać zamówienie." : "Zamówienie nie jest w statusie do wysyłki."}
              </p>
            )}
          </>
        )}

        {shipments.length > 1 && (
          <div className="mt-3 border-t border-ink/6 pt-2">
            <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Historia przesyłek</p>
            <ul className="mt-1 space-y-1">
              {shipments.filter((shipment) => shipment.id !== displayShipment?.id).map((shipment) => (
                <li key={shipment.id} className="flex items-center justify-between gap-2 text-[9.5px] text-steel">
                  <span className="truncate">
                    {shipment.provider} · {shipment.serviceLabel} · {shipment.trackingNumber ?? "—"}
                  </span>
                  <Badge tone={STATUS_TONE[shipment.status] ?? "neutral"}>{STATUS_LABEL[shipment.status] ?? shipment.status}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3 flex items-start gap-1.5 text-[9px] leading-relaxed text-steel">
          <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-moss" />
          <span>
            {provider?.mode === "live"
              ? "Dane są wysyłane bezpośrednio do API przewoźnika. Etykieta i tracking pochodzą z jego odpowiedzi."
              : "Tryb demo: etykieta SVG jest testowa i oznaczona „NIE DO WYSYŁKI”. Po dodaniu danych API zmieni się na live."}
          </span>
        </div>
      </div>
    </Panel>
  );
}
