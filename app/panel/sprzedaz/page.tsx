import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  CircleDollarSign,
  Eye,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { Donut } from "@/components/dashboard/charts";
import { SalesBarChart } from "@/components/dashboard/sales/sales-chart";
import { OrderStatusBadge } from "@/components/dashboard/status";
import { KpiCard, PageHeader, Panel, Thumb } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getDb } from "@/lib/db";
import { buildSalesAnalytics, parseSalesPeriod, salesPeriodLabel, type SalesPeriodDays } from "@/lib/sales-analytics";
import { cn, formatDate, formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sprzedaż",
  description: "Przychód, marża, kanały, bestsellery i klienci — analityka sprzedaży Części Kruszwica.",
};

const PERIODS: SalesPeriodDays[] = [7, 30, 90];

function pct(value: number) {
  return `${value.toFixed(1).replace(".", ",")}%`;
}

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const params = await searchParams;
  const period = parseSalesPeriod(params.period);
  const db = getDb();
  const data = buildSalesAnalytics(db, period);
  const { summary, channels, payments, topProducts, categories, statuses, customers } = data;

  const bestChannel = channels.reduce((current, channel) => (channel.revenue > current.revenue ? channel : current), channels[0]);
  const bestCategory = categories[0];
  const bestMarginProduct = [...topProducts].sort((a, b) => b.margin - a.margin)[0];
  const chartData = data.series.map((point) => ({ label: point.label, value: point.value }));
  const previousTotal = data.previousSeries.reduce((sum, value) => sum + value, 0);
  const previousAverage = previousTotal / period;
  const averageDay = summary.revenue / period;
  const changeLabelFor = (change: number | undefined) => (change === undefined ? undefined : `vs ${data.previousLabel}`);

  return (
    <div>
      <PageHeader
        eyebrow="Sprzedaż / wyniki"
        title="Sprzedaż"
        description="Przychód liczony z opłaconych zamówień, bez anulowanych i zwrotów. Marża liczona na częściach — koszt egzemplarza z magazynu, nie z cennika."
        actions={
          <>
            <div className="inline-flex h-9 items-center rounded-full border border-ink/10 bg-white/70 p-0.5">
              {PERIODS.map((value) => (
                <Link
                  key={value}
                  href={`/panel/sprzedaz?period=${value}`}
                  aria-current={period === value ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full px-3 text-[10.5px] font-semibold transition-colors",
                    period === value ? "bg-ink text-paper" : "text-steel hover:text-ink",
                  )}
                >
                  {salesPeriodLabel(value)}
                </Link>
              ))}
            </div>
            <Link href="/panel/zamowienia" className={buttonStyles({ size: "sm", className: "h-9 gap-1.5" })}>
              <ShoppingBag className="size-3.5" />
              Zamówienia
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label={`Przychód · ${data.periodLabel}`}
          value={formatPLN(summary.revenue)}
          change={summary.revenueChange}
          changeLabel={changeLabelFor(summary.revenueChange)}
          icon={<Wallet className="size-4" />}
          sparkline={data.sparks.revenue}
          footnote={`${summary.orders} opłaconych zamówień · ${summary.allOrders} złożonych`}
        />
        <KpiCard
          label="Marża brutto"
          value={formatPLN(summary.margin)}
          change={summary.marginChange}
          changeLabel={changeLabelFor(summary.marginChange)}
          icon={<BadgePercent className="size-4" />}
          sparkline={data.sparks.margin}
          tone="accent"
          footnote={`${pct(summary.marginPct)} na częściach · koszt ${formatPLN(summary.cost)}`}
        />
        <KpiCard
          label="Zamówienia"
          value={summary.orders}
          change={summary.ordersChange}
          changeLabel={changeLabelFor(summary.ordersChange)}
          icon={<Receipt className="size-4" />}
          sparkline={data.sparks.orders}
          footnote={`${pct(summary.paidRate)} opłaconych · ${summary.newOrders} nowych`}
        />
        <KpiCard
          label="Średnia wartość zamówienia"
          value={formatPLN(summary.aov)}
          change={summary.aovChange}
          changeLabel={changeLabelFor(summary.aovChange)}
          icon={<CircleDollarSign className="size-4" />}
          footnote={`${summary.units} sprzedanych egzemplarzy`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <Panel
          title="Przychód w czasie"
          subtitle="Opłacone zamówienia, wartość brutto z dostawą"
          action={<Badge tone="neutral">{data.periodLabel}</Badge>}
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="u-label text-steel">Suma w okresie</p>
              <p className="mt-1.5 font-display text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {formatPLN(summary.revenue)}
              </p>
            </div>
            <div className="text-right text-[10.5px] leading-relaxed text-steel">
              średnio <span className="font-semibold text-ink">{formatPLN(averageDay)}</span> / dzień
              <br />
              <span className="text-steel-light">poprzedni okres: {formatPLN(previousTotal)}</span>
            </div>
          </div>
          <SalesBarChart data={chartData} height={190} className="mt-4" />
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/6 pt-3.5 sm:grid-cols-3">
            <Summary label="Najlepszy dzień" value={data.bestDay?.label ?? "—"} hint={formatPLN(data.bestDay?.value ?? 0)} />
            <Summary label="Średnia / dzień" value={formatPLN(averageDay)} hint="wartość opłaconych zamówień" />
            <Summary
              label="Poprzedni okres"
              value={formatPLN(previousTotal)}
              hint={`średnio ${formatPLN(previousAverage)} / dzień`}
              className="col-span-2 sm:col-span-1"
            />
          </div>
        </Panel>

        <Panel title="Kanały sprzedaży" subtitle="Udział w przychodzie">
          <Donut
            size={138}
            centerValue={formatPLN(summary.revenue)}
            centerLabel={data.periodLabel}
            segments={channels.map((channel) => ({ label: channel.label, value: channel.revenue, color: channel.color }))}
          />
          <div className="mt-3 space-y-2 border-t border-ink/6 pt-3">
            {channels.map((channel) => (
              <div key={channel.key} className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: channel.color }} />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold">{channel.label}</p>
                    <p className="text-[9.5px] text-steel">
                      {channel.orders} zamówień · {pct(channel.share)}
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-[11.5px] font-semibold tabular-nums">{formatPLN(channel.revenue)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-ink/6 pt-3">
            <div className="flex items-center justify-between">
              <p className="u-label text-[8.5px] text-steel">Metody płatności</p>
              <span className="font-mono text-[8.5px] text-steel-light">{payments.length}</span>
            </div>
            <div className="mt-2 space-y-1.5">
              {payments.slice(0, 4).map((payment) => (
                <div key={payment.key}>
                  <div className="flex items-center justify-between gap-2 text-[9.5px]">
                    <span className="text-steel">{payment.label}</span>
                    <span className="font-mono font-semibold">{pct(payment.share)}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink/[0.06]">
                    <div className="h-full rounded-full bg-ink/55" style={{ width: `${Math.max(2, payment.share)}%` }} />
                  </div>
                </div>
              ))}
              {payments.length === 0 && <p className="text-[10px] text-steel">Brak opłaconych zamówień w tym okresie.</p>}
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Top produkty"
          subtitle="Przychód, egzemplarze i marża na częściach"
          action={<Badge tone="accent">{topProducts.length} pozycji</Badge>}
          bodyClassName="p-0 sm:p-0"
        >
          {topProducts.length === 0 ? (
            <EmptySales text="Brak sprzedaży w wybranym okresie." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="border-b border-ink/6 bg-paper/30">
                    {["Produkt", "Szt.", "Przychód", "Marża", "Udział"].map((label, index) => (
                      <th
                        key={label}
                        className={cn("u-label px-3 py-2.5 text-[8.5px] text-steel-light", index === 0 && "pl-4 sm:pl-5", index > 1 && "text-right")}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {topProducts.map((product) => (
                    <tr key={product.id} className="transition-colors hover:bg-ink/[0.015]">
                      <td className="max-w-[270px] px-3 py-2.5 pl-4 sm:pl-5">
                        <div className="flex items-center gap-2.5">
                          <Thumb src={product.image} alt={product.title} size="sm" />
                          <div className="min-w-0">
                            <Link href={`/panel/produkty/${product.id}`} className="block truncate text-[11px] font-semibold hover:text-accent-dark">
                              {product.title}
                            </Link>
                            <p className="font-mono text-[9px] text-steel">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[10.5px] tabular-nums">{product.units}</td>
                      <td className="px-3 py-2.5 text-right text-[10.5px] font-semibold tabular-nums">{formatPLN(product.revenue)}</td>
                      <td className="px-3 py-2.5 text-right">
                        <p className={cn("text-[10.5px] font-semibold tabular-nums", product.marginPct < 25 ? "text-amber" : "text-moss")}>
                          {formatPLN(product.margin)}
                        </p>
                        <p className="text-[8.5px] text-steel">{pct(product.marginPct)}</p>
                      </td>
                      <td className="px-3 py-2.5 pr-4 text-right sm:pr-5">
                        <div className="ml-auto w-16">
                          <div className="h-1 overflow-hidden rounded-full bg-ink/[0.06]">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(3, product.share)}%` }} />
                          </div>
                          <p className="mt-1 font-mono text-[8px] text-steel">{pct(product.share)}</p>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="space-y-4">
          <Panel title="Kategorie" subtitle="Co generuje przychód i marżę">
            {categories.length === 0 ? (
              <EmptySales text="Brak sprzedanych kategorii." />
            ) : (
              <div className="space-y-3">
                {categories.slice(0, 6).map((category) => (
                  <div key={category.key}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10.5px] font-semibold">{category.label}</p>
                      <p className="font-mono text-[9px] text-steel">
                        {formatPLN(category.revenue)} · {pct(category.share)}
                      </p>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                      <div className="h-full rounded-full bg-ink" style={{ width: `${Math.max(3, category.share)}%` }} />
                    </div>
                    <p className="mt-0.5 text-[8.5px] text-steel-light">
                      {category.units} szt. · marża {formatPLN(category.margin)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Najlepsze dni" subtitle="Szczyt sprzedaży w okresie" action={<TrendingUp className="size-3.5 text-steel" />}>
            <div className="space-y-2">
              {[...data.series]
                .sort((a, b) => b.value - a.value)
                .slice(0, 3)
                .map((point, index) => (
                  <div key={point.fullLabel} className="flex items-center gap-2.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink/[0.05] font-mono text-[8.5px] font-semibold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[10.5px] text-steel">{point.fullLabel}</span>
                    <span className="font-mono text-[10px] font-semibold">{formatPLN(point.value)}</span>
                  </div>
                ))}
            </div>
            <div className="mt-3 rounded-xl bg-accent-soft/50 px-3 py-2.5">
              <p className="text-[9.5px] font-semibold text-accent-dark">Wniosek</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-ink/70">
                {bestCategory ? `${bestCategory.label} to ${pct(bestCategory.share)} przychodu części.` : "Brak danych o kategoriach."}{" "}
                {bestChannel && bestChannel.revenue > 0 ? `${bestChannel.label} odpowiada za ${pct(bestChannel.share)} sprzedaży.` : ""}
              </p>
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Statusy zamówień" subtitle="Wszystkie zamówienia w okresie" action={<Badge tone="neutral">{summary.allOrders}</Badge>}>
          <div className="mb-4 grid grid-cols-3 gap-2">
            <MiniMetric label="Skuteczność" value={pct(summary.paidRate)} />
            <MiniMetric label="Anulowane" value={pct(summary.cancelRate)} />
            <MiniMetric label="Zwroty" value={pct(summary.returnRate)} />
          </div>
          <div className="space-y-2">
            {statuses.map((entry) => (
              <div key={entry.status} className="flex items-center gap-2">
                <div className="w-[92px] shrink-0">
                  <OrderStatusBadge status={entry.status} />
                </div>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.06]">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      entry.status === "cancelled" || entry.status === "returned" ? "bg-rust" : entry.status === "new" ? "bg-ocean" : "bg-ink",
                    )}
                    style={{ width: `${Math.max(2, entry.share)}%` }}
                  />
                </div>
                <span className="w-7 text-right font-mono text-[9.5px] font-semibold">{entry.count}</span>
              </div>
            ))}
            {statuses.length === 0 && <EmptySales text="Brak zamówień w tym okresie." />}
          </div>
        </Panel>

        <Panel title="Klienci" subtitle="Nowi, powracający i najlepsi" action={<Users className="size-3.5 text-steel" />}>
          <div className="grid grid-cols-3 gap-2">
            <MiniMetric label="Klienci" value={customers.total} />
            <MiniMetric label="Nowi" value={customers.newCount} />
            <MiniMetric label="Powracający" value={customers.repeatCount} />
          </div>
          <div className="mt-4 border-t border-ink/6 pt-3">
            <p className="u-label text-[8.5px] text-steel">Najlepsi klienci</p>
            <ul className="mt-2 space-y-2">
              {customers.top.map((customer) => (
                <li key={customer.email} className="flex items-center gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[9px] font-semibold text-paper">
                    {customer.name
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-semibold">{customer.name}</p>
                    <p className="truncate text-[8.5px] text-steel">{customer.orders} zamówień · {customer.email}</p>
                  </div>
                  <p className="shrink-0 font-mono text-[10px] font-semibold">{formatPLN(customer.revenue)}</p>
                </li>
              ))}
              {customers.top.length === 0 && <li className="text-[10px] text-steel">Brak klientów w okresie.</li>}
            </ul>
          </div>
          {bestMarginProduct && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-paper/70 px-3 py-2">
              <BadgePercent className="size-3.5 shrink-0 text-moss" />
              <p className="text-[9.5px] leading-relaxed text-steel">
                Największa marża: <span className="font-semibold text-ink">{bestMarginProduct.title}</span> ·{" "}
                {formatPLN(bestMarginProduct.margin)}
              </p>
            </div>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-4"
        title="Ostatnie sprzedaże"
        subtitle="Opłacone zamówienia w wybranym okresie"
        action={
          <Link href="/panel/zamowienia" className={buttonStyles({ variant: "ghost", size: "sm", className: "h-8 gap-1 px-2 text-[11px]" })}>
            Wszystkie
            <ArrowRight className="size-3.5" />
          </Link>
        }
        bodyClassName="p-0 sm:p-0"
      >
        {data.recentOrders.length === 0 ? (
          <EmptySales text="Brak opłaconych zamówień w tym okresie." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-ink/6 bg-paper/30">
                  {["Zamówienie", "Klient", "Kanał", "Pozycje", "Wartość", "Status", "Data"].map((label, index) => (
                    <th key={label} className={cn("u-label px-3 py-2.5 text-[8.5px] text-steel-light", index === 0 && "pl-4 sm:pl-5", index === 4 && "text-right")}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-ink/[0.015]">
                    <td className="px-3 py-2.5 pl-4 sm:pl-5">
                      <Link href={`/panel/zamowienia/${order.id}`} className="font-mono text-[10.5px] font-semibold hover:text-accent-dark">
                        {order.number}
                      </Link>
                    </td>
                    <td className="max-w-[180px] px-3 py-2.5">
                      <p className="truncate text-[10.5px] font-medium">{order.customer.name}</p>
                      <p className="truncate text-[8.5px] text-steel">{order.customer.email}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge tone={order.channel === "allegro" ? "accent" : "neutral"}>{order.channel === "allegro" ? "Allegro" : "Sklep"}</Badge>
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-steel">
                      {order.items.reduce((sum, item) => sum + item.qty, 0)} szt.
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[10.5px] font-semibold tabular-nums">{formatPLN(order.total)}</td>
                    <td className="px-3 py-2.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-2.5 pr-4 text-[9.5px] text-steel sm:pr-5">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-ink/12 bg-white/40 px-4 py-3">
        <p className="flex items-center gap-2 text-[10px] text-steel">
          <Eye className="size-3.5" />
          Marża: koszt egzemplarza z magazynu (fallback: 55% ceny, gdy brak kosztu). Przychód zawiera dostawę.
        </p>
        <Link href="/panel/wysylki" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink hover:text-accent">
          Przejdź do wysyłek
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}

function Summary({ label, value, hint, className }: { label: string; value: string; hint: string; className?: string }) {
  return (
    <div className={className}>
      <p className="u-label text-[8.5px] text-steel-light">{label}</p>
      <p className="mt-1 text-[12.5px] font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 truncate text-[9.5px] text-steel-light">{hint}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-ink/7 bg-paper/50 px-2.5 py-2">
      <p className="u-label text-[8px] text-steel-light">{label}</p>
      <p className="mt-1 font-display text-[17px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{value}</p>
    </div>
  );
}

function EmptySales({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="grid size-10 place-items-center rounded-2xl bg-ink/[0.05] text-steel">
        <ShoppingBag className="size-4" />
      </span>
      <p className="mt-2 text-[11px] text-steel">{text}</p>
    </div>
  );
}
