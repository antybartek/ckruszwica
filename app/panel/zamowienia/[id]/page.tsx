import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
} from "lucide-react";
import { InlineAlert, MetricRow, PageHeader, Panel, Thumb } from "@/components/dashboard/ui";
import { OrderStatusBadge } from "@/components/dashboard/status";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getDb, getOrderById } from "@/lib/db";
import { formatDateTime, money } from "@/components/dashboard/ops/format";
import { OrderActions } from "@/components/dashboard/ops/order-actions";
import { ShippingPanel } from "@/components/dashboard/ops/shipping-panel";
import { defaultProviderForOrder, getShippingProviderConfigs } from "@/lib/shipping/config";
import { getShipmentsForOrder } from "@/lib/shipping/service";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const order = getOrderById(id);
  return { title: order ? `Zamówienie ${order.number}` : "Zamówienie" };
}

const PAYMENT_LABEL = {
  paid: "Opłacone",
  pending: "Oczekuje na płatność",
  refunded: "Zwrócone",
} as const;

const PAYMENT_TONE = {
  paid: "success",
  pending: "warning",
  refunded: "neutral",
} as const;

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) notFound();

  const db = getDb();
  const shipments = getShipmentsForOrder(order.id);
  const shippingProviders = getShippingProviderConfigs();
  const shippingProvider = defaultProviderForOrder(order);
  const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0);
  const itemsTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const itemRows = order.items.map((item) => {
    const product = db.products.find((entry) => entry.id === item.productId);
    const units = product?.units.filter((unit) => item.unitIds.includes(unit.id)) ?? [];
    return {
      ...item,
      unitCodes: units.map((unit) => `${unit.code} (${unit.conditionGrade})`),
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow={`Zamówienie · ${order.channel === "allegro" ? "Allegro" : "Sklep online"}`}
        title={order.number}
        description={`Złożone ${formatDateTime(order.createdAt)} · ${order.customer.name} · ${order.customer.email}`}
        actions={
          <>
            <Link
              href="/panel/zamowienia"
              className={buttonStyles({ variant: "ghost", size: "sm", className: "h-9 gap-1.5 text-steel" })}
            >
              <ArrowLeft className="size-3.5" />
              Wszystkie zamówienia
            </Link>
            <OrderStatusBadge status={order.status} />
          </>
        }
      />

      {order.status === "new" && (
        <div className="mb-4">
          <InlineAlert tone="warning" title="Zamówienie oczekuje na potwierdzenie płatności">
            W docelowym przepływie egzemplarze są blokowane na 30 minut. Po potwierdzeniu webhooka status zmieni się na
            „opłacone”, a pakowanie stanie się dostępne. Panel nie potwierdza płatności ręcznie. Uwaga: w danych demo
            blokada magazynowa może być nieaktywna — magazyn flaguje takie przypadki osobno.
          </InlineAlert>
        </div>
      )}
      {order.status === "cancelled" && (
        <div className="mb-4">
          <InlineAlert tone="danger" title="Zamówienie anulowane">
            Egzemplarze wróciły do puli magazynu. Płatność po stronie operatora wymaga osobnego refunda — demo go nie
            wykonuje.
          </InlineAlert>
        </div>
      )}
      {order.status === "returned" && (
        <div className="mb-4">
          <InlineAlert tone="info" title="Zwrot przyjęty">
            Zamówienie zamknięte statusem zwrotu. API nie zmienia automatycznie stanu egzemplarzy — przed ponowną
            publikacją sprawdź część i skoryguj dostępność w magazynie.
          </InlineAlert>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <div className="space-y-4">
          <Panel
            title="Pozycje zamówienia"
            subtitle={`${order.items.length} ${order.items.length === 1 ? "pozycja" : "pozycje"} · ${order.items.reduce((sum, item) => sum + item.qty, 0)} szt.`}
            action={<Badge tone={order.channel === "allegro" ? "info" : "neutral"}>{order.channel === "allegro" ? "Allegro" : "Sklep"}</Badge>}
          >
            <div className="space-y-3">
              {itemRows.map((item) => (
                <div key={`${item.productId}-${item.sku}`} className="flex gap-3 border-b border-ink/5 pb-3 last:border-0 last:pb-0">
                  <Thumb src={item.image} alt={item.title} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold leading-snug">{item.title}</p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-steel">
                          {item.sku} · OEM {item.oem}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[13px] font-semibold tabular-nums">{money(item.price)}</p>
                        <p className="font-mono text-[10px] text-steel">
                          {item.qty} × {money(item.price)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-ink/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-steel">
                        <Package className="size-2.5" />
                        jednostki:
                      </span>
                      {item.unitCodes.length > 0 ? (
                        item.unitCodes.map((code) => (
                          <span key={code} className="rounded-md border border-ink/10 bg-white px-1.5 py-0.5 font-mono text-[9.5px] text-ink">
                            {code}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-steel">brak powiązanych egzemplarzy</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-ink/8 pt-3">
              <MetricRow label="Wartość części" value={money(itemsTotal)} />
              <MetricRow label={`Dostawa — ${order.shipping.label}`} value={order.shipping.cost === 0 ? "gratis" : money(order.shipping.cost)} />
              <div className="flex items-center justify-between gap-4 pt-2">
                <span className="text-[12px] font-semibold text-ink">Razem</span>
                <span className="font-display text-lg font-semibold tabular-nums text-ink">{money(order.total)}</span>
              </div>
            </div>
          </Panel>

          <Panel
            title="Timeline zamówienia"
            subtitle="Każde zdarzenie zapisane po stronie serwera"
            action={<Badge tone="neutral">{order.timeline.length} zdarzeń</Badge>}
          >
            <ol className="relative space-y-4 border-l border-ink/10 pl-4">
              {order.timeline.map((entry, index) => {
                const latest = index === order.timeline.length - 1;
                return (
                  <li key={`${entry.at}-${entry.label}`} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[22.5px] top-0.5 grid size-3.5 place-items-center rounded-full border-2 border-white",
                        latest ? "bg-accent" : "bg-ink/20",
                      )}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className={cn("text-[12px] font-semibold", latest ? "text-ink" : "text-ink/80")}>{entry.label}</p>
                      <time className="font-mono text-[9.5px] tabular-nums text-steel">{formatDateTime(entry.at)}</time>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-steel">{entry.by}</p>
                  </li>
                );
              })}
            </ol>
          </Panel>

          <Panel title="Uwagi do zamówienia" subtitle="Wiadomość od klienta lub notatka obsługi">
            {order.notes ? (
              <p className="rounded-xl border border-amber/20 bg-amber-soft/40 px-3.5 py-3 text-[12px] leading-relaxed text-ink/80">
                {order.notes}
              </p>
            ) : (
              <p className="text-[12px] text-steel">Brak uwag do tego zamówienia.</p>
            )}
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-paper/50 px-3 py-2 text-[10.5px] leading-relaxed text-steel">
              <FileText className="mt-0.5 size-3.5 shrink-0" />
              Edycja uwag nie jest dostępna w API zamówień — ten panel pokazuje dane zapisane przy składaniu zamówienia.
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <ShippingPanel
            order={{
              id: order.id,
              number: order.number,
              status: order.status,
              shippingMethod: order.shipping.method,
              shippingLabel: order.shipping.label,
              customerName: order.customer.name,
              phone: order.customer.phone,
              email: order.customer.email,
              address: {
                street: order.shipping.address.street,
                postalCode: order.shipping.address.postalCode,
                city: order.shipping.address.city,
                locker: order.shipping.address.locker,
              },
              itemsCount,
            }}
            providers={shippingProviders}
            shipments={shipments}
            defaultProvider={shippingProvider}
          />

          <OrderActions
            orderId={order.id}
            orderNumber={order.number}
            status={order.status}
            tracking={order.shipping.tracking}
          />

          <Panel title="Klient" action={<User className="size-3.5 text-steel" />}>
            <p className="text-[13px] font-semibold">{order.customer.name}</p>
            <div className="mt-2 space-y-1.5 text-[11.5px] text-steel">
              <a href={`mailto:${order.customer.email}`} className="flex items-center gap-2 hover:text-ink">
                <Mail className="size-3.5" />
                {order.customer.email}
              </a>
              <a href={`tel:${order.customer.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-ink">
                <Phone className="size-3.5" />
                {order.customer.phone}
              </a>
              {order.customer.company && (
                <p className="flex items-center gap-2">
                  <Building2 className="size-3.5" />
                  {order.customer.company}
                  {order.customer.nip && <span className="font-mono text-[10px]">NIP {order.customer.nip}</span>}
                </p>
              )}
            </div>
          </Panel>

          <Panel title="Dostawa" action={<Truck className="size-3.5 text-steel" />}>
            <p className="text-[12.5px] font-semibold">{order.shipping.label}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-steel">
              koszt: {order.shipping.cost === 0 ? "gratis" : money(order.shipping.cost)}
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-ink/8 bg-paper/50 px-3 py-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-steel" />
              <div className="text-[11.5px] leading-relaxed">
                <p className="font-medium">{order.customer.name}</p>
                <p className="text-steel">{order.shipping.address.street}</p>
                <p className="text-steel">
                  {order.shipping.address.postalCode} {order.shipping.address.city}
                </p>
                {order.shipping.address.locker && (
                  <p className="mt-1 font-mono text-[10px] text-steel">Paczkomat: {order.shipping.address.locker}</p>
                )}
              </div>
            </div>
            <div className="mt-3">
              <MetricRow label="Przewoźnik" value={order.shipping.carrier ?? "—"} />
              <MetricRow
                label="Tracking"
                value={
                  order.shipping.tracking ? (
                    <span className="font-mono text-[11px]">{order.shipping.tracking}</span>
                  ) : (
                    <span className="text-steel">brak</span>
                  )
                }
              />
              <MetricRow
                label="Etykieta"
                value={
                  shipments.some((shipment) => shipment.labelAvailable) ? (
                    <span className="text-[10px] font-semibold text-moss">dostępna w panelu wysyłki</span>
                  ) : (
                    <span className="text-[10px] font-normal text-steel">brak</span>
                  )
                }
              />
            </div>
          </Panel>

          <Panel title="Płatność" action={<CreditCard className="size-3.5 text-steel" />}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold">{order.payment.label}</span>
              <Badge tone={PAYMENT_TONE[order.payment.status]}>{PAYMENT_LABEL[order.payment.status]}</Badge>
            </div>
            <div className="mt-2">
              <MetricRow label="Metoda" value={order.payment.method.toUpperCase()} />
              <MetricRow
                label="ID operatora"
                value={<span className="font-mono text-[10px]">{order.payment.providerId ?? "—"}</span>}
              />
              <MetricRow label="Kwota" value={money(order.total, true)} accent />
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-steel">
              <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-moss" />
              Status płatności pochodzi z webhooka operatora. Panel nie może go zmienić ręcznie.
            </p>
          </Panel>

          <Panel title="Faktura" action={<FileText className="size-3.5 text-steel" />}>
            {order.invoice ? (
              <div>
                <p className="font-mono text-[12px] font-semibold">{order.invoice.number}</p>
                <p className="mt-0.5 text-[10.5px] text-steel">wystawiona {formatDateTime(order.invoice.issuedAt)}</p>
                {order.invoice.ksefId && <p className="mt-1 font-mono text-[9.5px] text-steel">KSeF: {order.invoice.ksefId}</p>}
              </div>
            ) : (
              <p className="text-[11.5px] leading-relaxed text-steel">
                Faktura zostanie wystawiona automatycznie po potwierdzeniu płatności. Numer KSeF pojawi się w tym miejscu.
              </p>
            )}
          </Panel>

          <div className="rounded-2xl border border-dashed border-ink/15 bg-white/40 p-4">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold text-steel">
              <Clock className="size-3.5" />
              Dane demo
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-steel">
              Zamówienie zapisane w lokalnej bazie <span className="font-mono">data/db.json</span>. Zmiany statusu są
              trwałe do momentu przywrócenia danych demo w ustawieniach.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
