import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Truck,
} from "lucide-react";
import { getOrderById } from "@/lib/db";
import { ORDER_STATUS_LABEL } from "@/lib/catalog";
import { PaymentPanel } from "@/components/storefront/payment-panel";
import { STORE } from "@/components/storefront/site";
import { formatDate, formatDateTime, formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const order = getOrderById(id);
  return {
    title: order ? `Zamówienie ${order.number}` : "Zamówienie",
    robots: { index: false, follow: false },
  };
}

const STATUS_TONE: Record<string, string> = {
  new: "bg-amber-soft text-amber",
  paid: "bg-moss-soft text-moss",
  packing: "bg-ocean-soft text-ocean",
  shipped: "bg-ocean-soft text-ocean",
  delivered: "bg-moss-soft text-moss",
  cancelled: "bg-rust-soft text-rust",
  returned: "bg-rust-soft text-rust",
};

export default async function OrderConfirmationPage({ params }: PageProps) {
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) notFound();

  const itemsTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const statusLabel = ORDER_STATUS_LABEL[order.status] ?? order.status;
  const statusTone = STATUS_TONE[order.status] ?? "bg-ink/[0.06] text-steel";

  return (
    <div className="bg-paper pb-20">
      <div className="border-b border-line bg-paper-2/40">
        <div className="container-x py-10 md:py-14">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="u-eyebrow flex items-center gap-2.5 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                Potwierdzenie zamówienia
              </p>
              <h1 className="mt-3 flex flex-wrap items-center gap-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
                <CheckCircle2 className="size-8 text-moss md:size-10" aria-hidden="true" />
                Dziękujemy.
              </h1>
              <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-steel">
                Zamówienie zostało przyjęte, a egzemplarze zostały zarezerwowane na 30 minut. Poniżej znajdziesz pełne podsumowanie —
                dane kontaktowe zapisaliśmy do obsługi zamówienia.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] ${statusTone}`}>
                <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                {statusLabel}
              </span>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">{order.number}</p>
              <p className="text-[10.5px] text-steel">{formatDateTime(order.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="space-y-5">
          <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6" aria-labelledby="order-items">
            <div className="flex items-baseline justify-between gap-3 border-b border-ink/8 pb-3">
              <h2 id="order-items" className="font-display text-[18px] font-semibold tracking-[-0.025em]">
                Twoje części
              </h2>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
                {order.items.reduce((sum, item) => sum + item.qty, 0)} szt.
              </span>
            </div>
            <ul className="divide-y divide-ink/6">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-4 py-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt=""
                    className="studio size-16 shrink-0 rounded-xl border border-ink/8 object-contain p-1.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold leading-snug">{item.title}</p>
                    <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">
                      {item.sku} • OEM {item.oem} • {item.qty} szt.
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-[12px] tabular-nums">{formatPLN(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-2 space-y-2 border-t border-ink/8 pt-4 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-steel">Części</span>
                <span className="tabular-nums">{formatPLN(itemsTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-steel">Dostawa — {order.shipping.label}</span>
                <span className="tabular-nums">
                  {order.shipping.cost === 0 ? "0 zł" : formatPLN(order.shipping.cost, { decimals: true })}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink/8 pt-3">
                <span className="font-semibold">Do zapłaty</span>
                <span className="font-display text-[24px] font-semibold tracking-[-0.04em] tabular-nums">
                  {formatPLN(order.total, { decimals: !Number.isInteger(order.total) })}
                </span>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5" aria-labelledby="order-customer">
              <h2 id="order-customer" className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em]">
                <Mail className="size-4 text-accent" aria-hidden="true" />
                Dane zamawiającego
              </h2>
              <dl className="mt-3 space-y-1.5 text-[11.5px] leading-snug text-steel">
                <div className="flex justify-between gap-3">
                  <dt>Imię i nazwisko</dt>
                  <dd className="text-right font-medium text-ink">{order.customer.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>E-mail</dt>
                  <dd className="truncate text-right font-medium text-ink">{order.customer.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Telefon</dt>
                  <dd className="text-right font-medium text-ink">{order.customer.phone}</dd>
                </div>
                {order.customer.company && (
                  <div className="flex justify-between gap-3">
                    <dt>Firma</dt>
                    <dd className="text-right font-medium text-ink">{order.customer.company}</dd>
                  </div>
                )}
                {order.customer.nip && (
                  <div className="flex justify-between gap-3">
                    <dt>NIP</dt>
                    <dd className="text-right font-mono text-[10.5px] font-medium text-ink">{order.customer.nip}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5" aria-labelledby="order-shipping">
              <h2 id="order-shipping" className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em]">
                <MapPin className="size-4 text-accent" aria-hidden="true" />
                Dostawa
              </h2>
              <p className="mt-3 text-[11.5px] font-medium leading-snug">{order.shipping.label}</p>
              <address className="mt-1.5 text-[11.5px] not-italic leading-relaxed text-steel">
                {order.customer.name}
                <br />
                {order.shipping.address.street}
                <br />
                {order.shipping.address.postalCode} {order.shipping.address.city}
                {order.shipping.address.locker && (
                  <>
                    <br />
                    Paczkomat: <span className="font-mono text-[10.5px] text-ink">{order.shipping.address.locker}</span>
                  </>
                )}
              </address>
              {order.shipping.tracking && (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                  Śledzenie: {order.shipping.tracking}
                </p>
              )}
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-steel">
                <Truck className="size-3.5" aria-hidden="true" />
                {order.shipping.carrier ?? "Przewoźnik"} • nadanie do 24 h
              </p>
            </section>
          </div>

          <section className="rounded-2xl border border-ink/10 bg-white/75 p-5" aria-labelledby="order-payment">
            <h2 id="order-payment" className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em]">
              <CreditCard className="size-4 text-accent" aria-hidden="true" />
              Płatność
            </h2>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <span className="text-steel">Metoda</span>
              <span className="font-medium text-ink">{order.payment.label}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
              <span className="text-steel">Status</span>
              <span className={order.payment.status === "paid" ? "font-semibold text-moss" : "font-semibold text-amber"}>
                {order.payment.status === "paid" ? "Opłacone" : order.payment.status === "refunded" ? "Zwrócone" : "Oczekuje"}
              </span>
            </div>
            {order.notes && (
              <p className="mt-3 rounded-xl bg-paper-2/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-steel">
                Uwagi: <span className="text-ink">{order.notes}</span>
              </p>
            )}
            <div className="mt-4">
              <PaymentPanel
                orderId={order.id}
                method={order.payment.label}
                status={order.payment.status}
                provider={order.payment.providerId}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-white/75 p-5" aria-labelledby="order-timeline">
            <h2 id="order-timeline" className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.02em]">
              <Clock className="size-4 text-accent" aria-hidden="true" />
              Przebieg zamówienia
            </h2>
            <ol className="mt-4 space-y-4">
              {order.timeline.map((entry, index) => (
                <li key={`${entry.at}-${index}`} className="relative flex gap-3">
                  <span className="relative mt-1 flex size-2.5 shrink-0 items-center justify-center">
                    <span className={`size-2 rounded-full ${index === order.timeline.length - 1 ? "bg-accent" : "bg-ink/25"}`} />
                    {index < order.timeline.length - 1 && (
                      <span className="absolute left-1/2 top-2.5 h-9 w-px -translate-x-1/2 bg-ink/10" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold leading-tight">{entry.label}</p>
                    <p className="mt-0.5 text-[10px] text-steel">
                      {formatDate(entry.at)} • {entry.by}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[92px]">
          <div className="rounded-2xl border border-ink/10 bg-white/80 p-5">
            <div className="flex items-center gap-2">
              <PackageCheck className="size-4 text-accent" aria-hidden="true" />
              <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Co dalej?</p>
            </div>
            <ol className="mt-4 space-y-3 text-[11.5px] leading-snug text-steel">
              <li className="flex gap-2.5">
                <span className="font-mono text-[10px] text-accent">01</span>
                Rezerwujemy wybrane egzemplarze na 30 minut od złożenia zamówienia.
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-[10px] text-accent">02</span>
                Po potwierdzeniu płatności pakujemy część i nadajemy przesyłkę w 24 h.
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-[10px] text-accent">03</span>
                Numer śledzenia pojawi się przy zamówieniu — wyślemy go też e-mailem.
              </li>
            </ol>
            <div className="mt-5 border-t border-ink/8 pt-4 text-[11px] text-steel">
              <p className="flex items-center gap-2">
                <Phone className="size-3.5 text-accent" aria-hidden="true" />
                <a href={STORE.phoneHref} className="font-semibold text-ink">
                  {STORE.phone}
                </a>
              </p>
              <p className="mt-2 flex items-center gap-2">
                <Mail className="size-3.5 text-accent" aria-hidden="true" />
                <a href={STORE.emailHref} className="font-semibold text-ink">
                  {STORE.email}
                </a>
              </p>
              <p className="mt-2 flex items-start gap-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                {STORE.street}, {STORE.postalCode} {STORE.city}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-paper-2/60 p-5">
            <p className="font-display text-[14px] font-semibold">Potrzebujesz faktury?</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-steel">
              Napisz numer NIP na adres {STORE.email} — wystawimy fakturę do tego zamówienia.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href="/czesci"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-dark"
            >
              Wróć do katalogu
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/dostawa-i-zwroty"
              className="inline-flex h-10 items-center justify-center rounded-full border border-ink/15 text-[11.5px] font-semibold text-ink"
            >
              Dostawa, zwroty i reklamacje
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
