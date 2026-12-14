import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  KeyRound,
  PackageCheck,
  RefreshCw,
  Truck,
  Zap,
} from "lucide-react";
import { PageHeader, Panel, KpiCard } from "@/components/dashboard/ui";
import { OrderStatusBadge } from "@/components/dashboard/status";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getDb } from "@/lib/db";
import { getShippingProviderConfigs } from "@/lib/shipping/config";
import { listShipments, type PublicShipment } from "@/lib/shipping/service";
import { formatDateTime, money } from "@/components/dashboard/ops/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wysyłki",
  description: "Polkurier, InPost ShipX i DPD — etykiety, tracking i statusy przesyłek.",
};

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

export default function ShippingPage() {
  const db = getDb();
  const providers = getShippingProviderConfigs();
  const shipments = listShipments();
  const live = shipments.filter((shipment) => shipment.mode === "live").length;
  const labels = shipments.filter((shipment) => shipment.labelAvailable).length;
  const inTransit = shipments.filter((shipment) => shipment.status === "in_transit").length;
  const delivered = shipments.filter((shipment) => shipment.status === "delivered").length;

  const activeShipmentOrders = new Set(
    shipments.filter((shipment) => ["created", "label_ready", "in_transit"].includes(shipment.status)).map((shipment) => shipment.orderId),
  );
  const toShip = db.orders
    .filter((order) => ["paid", "packing"].includes(order.status) && !activeShipmentOrders.has(order.id))
    .slice(0, 6);

  return (
    <div>
      <PageHeader
        eyebrow="Fulfillment / przewoźnicy"
        title="Wysyłki"
        description="Polkurier, InPost ShipX i DPD w jednym miejscu: dane API, gotowość, etykiety, tracking i statusy. Bez danych dostępowych tworzymy etykietę demo."
        actions={
          <>
            <Link href="/panel/ustawienia#integracje" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <KeyRound className="size-3.5" />
              Dane API
            </Link>
            <Link href="/panel/zamowienia" className={buttonStyles({ size: "sm", className: "h-9 gap-1.5" })}>
              <PackageCheck className="size-3.5" />
              Zamówienia
            </Link>
          </>
        }
      />

      <div className="mb-4 grid gap-2.5 md:grid-cols-3">
        {providers.map((provider) => (
          <article key={provider.key} className="rounded-2xl border border-ink/8 bg-white/80 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-ink text-paper">
                  <Truck className="size-4" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold">{provider.name}</p>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">
                    {provider.environment === "sandbox" ? "sandbox" : "produkcja"} · {provider.services.length} usług
                  </p>
                </div>
              </div>
              <Badge tone={provider.mode === "live" ? "success" : "warning"} dot>
                {provider.mode === "live" ? "live" : "demo"}
              </Badge>
            </div>
            <p className="mt-2 truncate font-mono text-[9.5px] text-steel" title={provider.baseUrl}>
              {provider.baseUrl}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge tone={provider.ready ? "success" : "neutral"}>{provider.ready ? "Dane kompletne" : "Brak danych"}</Badge>
              {provider.source === "env" && <Badge tone="info">ENV</Badge>}
              {provider.lastTest && (
                <Badge tone={provider.lastTest.ok ? "success" : "danger"}>test {provider.lastTest.ok ? "OK" : "błąd"}</Badge>
              )}
            </div>
            {!provider.ready && (
              <p className="mt-2 text-[10px] leading-relaxed text-amber">
                Brakuje: {provider.missing.join(", ") || "konfiguracji"}. Etykieta będzie demo.
              </p>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-ink/6 pt-2">
              <span className="text-[9.5px] text-steel">Etykiety, tracking i statusy</span>
              <Link href="/panel/ustawienia#integracje" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent">
                Konfiguruj
                <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <KpiCard label="Przesyłki" value={shipments.length} icon={<Truck className="size-4" />} footnote={`${live} live · ${shipments.length - live} demo`} />
        <KpiCard label="Etykiety gotowe" value={labels} icon={<FileText className="size-4" />} footnote="do pobrania w panelu" />
        <KpiCard label="W drodze" value={inTransit} icon={<RefreshCw className="size-4" />} footnote="tracking do odświeżenia" tone={inTransit > 0 ? "accent" : "default"} />
        <KpiCard label="Dostarczone" value={delivered} icon={<CheckCircle2 className="size-4" />} footnote="status z API lub demo" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Przesyłki"
          subtitle="Etykiety, tracking i tryb pracy"
          action={<Badge tone="neutral">{shipments.length} rekordów</Badge>}
          padded={false}
        >
          {shipments.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-ink/[0.05] text-steel">
                <Truck className="size-5" />
              </span>
              <p className="mt-3 font-display text-[16px] font-semibold">Nie ma jeszcze przesyłek</p>
              <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-steel">
                Otwórz opłacone zamówienie i użyj panelu „Wysyłka”, aby utworzyć etykietę przez Polkurier, InPost lub DPD.
              </p>
              <Link href="/panel/zamowienia" className={buttonStyles({ size: "sm", className: "mt-4 gap-1.5" })}>
                Przejdź do zamówień
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-ink/8 bg-paper/40">
                    {["Zamówienie", "Przewoźnik", "Tracking", "Status", "Tryb", "Etykieta", ""].map((label) => (
                      <th key={label} className="u-label px-3 py-2.5 text-[9px] text-steel-light">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shipments.map((shipment) => (
                    <tr key={shipment.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.015]">
                      <td className="px-3 py-2.5">
                        <Link href={`/panel/zamowienia/${shipment.orderId}`} className="font-mono text-[10.5px] font-semibold hover:text-accent">
                          {shipment.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-[9px] text-steel">{formatDateTime(shipment.createdAt)}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[10.5px] font-semibold capitalize">{shipment.provider}</p>
                        <p className="text-[9px] text-steel">{shipment.serviceLabel}</p>
                      </td>
                      <td className="max-w-[150px] px-3 py-2.5">
                        <p className="truncate font-mono text-[10px]" title={shipment.trackingNumber}>
                          {shipment.trackingNumber ?? "—"}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge tone={STATUS_TONE[shipment.status] ?? "neutral"}>
                          {STATUS_LABEL[shipment.status] ?? shipment.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge tone={shipment.mode === "live" ? "success" : "warning"}>{shipment.mode}</Badge>
                      </td>
                      <td className="px-3 py-2.5">
                        {shipment.labelAvailable ? (
                          <a href={shipment.labelUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent">
                            <FileText className="size-3" />
                            {shipment.mode === "demo" ? "SVG" : "PDF"}
                          </a>
                        ) : (
                          <span className="text-[9.5px] text-steel">brak</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Link href={`/panel/zamowienia/${shipment.orderId}#wysylka`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-steel hover:text-ink">
                          Otwórz
                          <ArrowRight className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="Do nadania" subtitle="Opłacone lub pakowane, bez aktywnej przesyłki" action={<Badge tone={toShip.length ? "accent" : "success"}>{toShip.length}</Badge>}>
            {toShip.length === 0 ? (
              <p className="flex items-center gap-2 text-[11px] text-steel">
                <CheckCircle2 className="size-3.5 text-moss" />
                Wszystkie opłacone zamówienia mają przesyłkę.
              </p>
            ) : (
              <ul className="space-y-2">
                {toShip.map((order) => (
                  <li key={order.id} className="rounded-xl border border-ink/8 bg-white/60 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/panel/zamowienia/${order.id}#wysylka`} className="font-mono text-[10.5px] font-semibold hover:text-accent">
                          {order.number}
                        </Link>
                        <p className="truncate text-[9.5px] text-steel">
                          {order.customer.name} · {order.shipping.label}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[9.5px] text-steel">{money(order.total)}</span>
                      <Link href={`/panel/zamowienia/${order.id}#wysylka`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent">
                        Nadaj
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Jak to działa" subtitle="Jedna warstwa, trzech przewoźników">
            <ol className="space-y-2.5">
              {[
                { icon: KeyRound, title: "Dane API w Integracjach", text: "Polkurier: login + token. InPost: Organization ID + token. DPD: login, hasło, Master FID." },
                { icon: Truck, title: "Etykieta z panelu zamówienia", text: "Wybór usługi, gabarytów i Paczkomatu. W trybie live etykieta pochodzi z API przewoźnika; bez danych — demo SVG." },
                { icon: Zap, title: "Tracking i statusy", text: "Polkurier i InPost odświeżają status przez API. DPD na tym etapie generuje etykietę; tracking uzupełniaj ręcznie." },
              ].map((entry, index) => (
                <li key={entry.title} className="flex items-start gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-paper text-steel">
                    <entry.icon className="size-3.5" />
                  </span>
                  <div>
                    <p className="text-[10.5px] font-semibold">
                      {String(index + 1).padStart(2, "0")} · {entry.title}
                    </p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-steel">{entry.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-3 rounded-lg border border-amber/20 bg-amber-soft/40 px-2.5 py-2 text-[9.5px] leading-relaxed text-amber">
              Demo nie udaje realnej wysyłki: etykieta demo ma nadruk „NIE DO WYSYŁKI”. Live uruchamia się po uzupełnieniu danych API.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
