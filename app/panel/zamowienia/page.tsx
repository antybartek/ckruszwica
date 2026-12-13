import Link from "next/link";
import type { Metadata } from "next";
import { CreditCard, Package, ShoppingBag, Truck, Wallet } from "lucide-react";
import { InlineAlert, KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { buttonStyles } from "@/components/ui/button";
import { getDb } from "@/lib/db";
import { OrdersTable, type OrderListRow } from "@/components/dashboard/ops/orders-table";
import { money } from "@/components/dashboard/ops/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Zamówienia",
  description: "Lista zamówień ze sklepu i Allegro z filtrami, statusami i szczegółami realizacji.",
};

const DAY = 86_400_000;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const db = getDb();
  const now = Date.now();

  const newOrders = db.orders.filter((order) => order.status === "new");
  const toShip = db.orders.filter((order) => order.status === "paid" || order.status === "packing");
  const paid30 = db.orders.filter(
    (order) =>
      order.payment.status === "paid" && now - new Date(order.createdAt).getTime() <= 30 * DAY,
  );
  const revenue = db.orders
    .filter((order) => order.status !== "cancelled" && order.status !== "returned")
    .reduce((sum, order) => sum + order.total, 0);

  const rows: OrderListRow[] = db.orders.map((order) => ({
    id: order.id,
    number: order.number,
    customer: order.customer.name,
    email: order.customer.email,
    channel: order.channel,
    itemCount: order.items.reduce((sum, item) => sum + item.qty, 0),
    itemSummary: order.items.map((item) => item.title).join(", "),
    total: order.total,
    paymentStatus: order.payment.status,
    paymentLabel: order.payment.label,
    shippingLabel: order.shipping.label,
    status: order.status,
    createdAt: order.createdAt,
    searchText: [
      order.number,
      order.customer.name,
      order.customer.email,
      order.customer.phone,
      order.customer.company ?? "",
      ...order.items.map((item) => `${item.sku} ${item.title} ${item.oem}`),
    ].join(" "),
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Sprzedaż i realizacja"
        title="Zamówienia"
        description="Zamówienia ze sklepu i Allegro w jednym miejscu. Status realizacji zmieniasz ręcznie, płatność potwierdza wyłącznie webhook operatora."
        actions={
          <>
            <Link href="/panel/magazyn" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <Package className="size-3.5" />
              Magazyn
            </Link>
            <Link href="/panel/agenci" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Truck className="size-3.5" />
              Fulfillment AI
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Nowe zamówienia"
          value={newOrders.length}
          icon={<ShoppingBag className="size-4" />}
          footnote={newOrders.length ? money(newOrders.reduce((sum, order) => sum + order.total, 0)) : "Brak nowych"}
          tone={newOrders.length ? "accent" : "default"}
        />
        <KpiCard
          label="Do wysyłki"
          value={toShip.length}
          icon={<Package className="size-4" />}
          footnote={`${money(toShip.reduce((sum, order) => sum + order.total, 0))} do zrealizowania`}
        />
        <KpiCard
          label="Opłacone 30 dni"
          value={paid30.length}
          icon={<CreditCard className="size-4" />}
          footnote={`${money(paid30.reduce((sum, order) => sum + order.total, 0))} potwierdzone webhookiem`}
        />
        <KpiCard
          label="Wartość zamówień"
          value={money(revenue)}
          icon={<Wallet className="size-4" />}
          footnote="Bez anulowanych i zwrotów"
          tone="dark"
        />
      </div>

      <div className="mb-4">
        <InlineAlert tone="info" title="Płatność to nie status realizacji">
          Panel zmienia wyłącznie status pakowania, wysyłki, dostawy, anulowania i zwrotu. Zmiana na „opłacone” nie
          potwierdza płatności — robi to webhook operatora (P24 / PayPal / Allegro Finance). Dlatego przycisk „Oznacz
          jako opłacone” nie istnieje.
        </InlineAlert>
      </div>

      <Panel
        title="Wszystkie zamówienia"
        subtitle="Filtruj po statusie, kanale i treści (numer, klient, SKU)"
        action={<span className="font-mono text-[10px] uppercase tracking-[0.12em] text-steel">źródło: db.json</span>}
      >
        <OrdersTable orders={rows} initialQuery={q ?? ""} />
      </Panel>
    </div>
  );
}
