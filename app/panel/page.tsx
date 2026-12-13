import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  ChevronRight,
  Clock3,
  Megaphone,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Donut } from "@/components/dashboard/charts";
import { AgentQueue } from "@/components/dashboard/overview/agent-queue";
import { AttentionList, type AttentionItem } from "@/components/dashboard/overview/attention-list";
import { RevenueCard, type RevenuePoint, type RevenueSeries } from "@/components/dashboard/overview/revenue-card";
import { OrderStatusBadge, StockBadge } from "@/components/dashboard/status";
import { KpiCard, PageHeader, Panel, Thumb } from "@/components/dashboard/ui";
import { CATEGORY_MAP } from "@/lib/catalog";
import { availableCount, getDb, reservedCount } from "@/lib/db";
import type { Order } from "@/lib/types";
import { formatPLN, formatDate, relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Przegląd",
  description: "Stan sklepu, magazynu i agentów AI Części Kruszwica.",
};

const DAY = 86_400_000;

const isRevenueOrder = (order: Order) =>
  order.payment.status === "paid" && order.status !== "cancelled" && order.status !== "returned";

function percentChange(current: number, previous: number): number | undefined {
  if (!previous || previous <= 0) return undefined;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function plural(count: number, one: string, few: string, many: string) {
  if (count === 1) return one;
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
  return many;
}

export default function OverviewPage() {
  const db = getDb();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const dayOffset = (iso: string) => {
    const date = new Date(iso);
    date.setHours(0, 0, 0, 0);
    return Math.round((startOfToday.getTime() - date.getTime()) / DAY);
  };
  const inWindow = (iso: string, from: number, to: number) => {
    const offset = dayOffset(iso);
    return offset >= from && offset < to;
  };

  const revenueOrders = db.orders.filter(isRevenueOrder);
  const ordersIn = (from: number, to: number) => db.orders.filter((order) => inWindow(order.createdAt, from, to));
  const revenueIn = (from: number, to: number) =>
    revenueOrders.filter((order) => inWindow(order.createdAt, from, to)).reduce((sum, order) => sum + order.total, 0);
  const unitsIn = (from: number, to: number) =>
    revenueOrders
      .filter((order) => inWindow(order.createdAt, from, to))
      .reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.qty, 0), 0);

  const revenue30 = revenueIn(0, 30);
  const revenuePrev30 = revenueIn(30, 60);
  const revenue7 = revenueIn(0, 7);
  const revenuePrev7 = revenueIn(7, 14);
  const orders30 = ordersIn(0, 30).length;
  const ordersPrev30 = ordersIn(30, 60).length;
  const orders7 = ordersIn(0, 7).length;
  const ordersPrev7 = ordersIn(7, 14).length;
  const paidOrders30 = ordersIn(0, 30).filter(isRevenueOrder).length;
  const newOrders = db.orders.filter((order) => order.status === "new").length;
  const soldUnits30 = unitsIn(0, 30);
  const soldUnitsPrev30 = unitsIn(30, 60);
  const soldUnits7 = unitsIn(0, 7);
  const soldUnitsPrev7 = unitsIn(7, 14);

  // Preferowane porównanie 30/30. Dane demo sięgają 26 dni wstecz, więc gdy poprzedni
  // okres jest pusty, pokazujemy uczciwie porównanie tydzień do tygodnia.
  const revenueChange30 = percentChange(revenue30, revenuePrev30);
  const revenueChange = revenueChange30 ?? percentChange(revenue7, revenuePrev7);
  const revenueChangeLabel = revenueChange30 !== undefined ? "vs poprzednie 30 dni" : revenueChange !== undefined ? "tydzień do tygodnia" : undefined;
  const ordersChange30 = percentChange(orders30, ordersPrev30);
  const ordersChange = ordersChange30 ?? percentChange(orders7, ordersPrev7);
  const ordersChangeLabel = ordersChange30 !== undefined ? "vs poprzednie 30 dni" : ordersChange !== undefined ? "tydzień do tygodnia" : undefined;
  const soldChange30 = percentChange(soldUnits30, soldUnitsPrev30);
  const soldChange = soldChange30 ?? percentChange(soldUnits7, soldUnitsPrev7);
  const soldChangeLabel = soldChange30 !== undefined ? "vs poprzednie 30 dni" : soldChange !== undefined ? "tydzień do tygodnia" : undefined;

  const buildRevenueSeries = (days: number): RevenueSeries => {
    const values = new Array<number>(days).fill(0);
    let ordersCount = 0;
    let paidOrders = 0;
    for (const order of db.orders) {
      const offset = dayOffset(order.createdAt);
      if (offset < 0 || offset >= days) continue;
      ordersCount += 1;
      if (!isRevenueOrder(order)) continue;
      paidOrders += 1;
      values[days - 1 - offset] += order.total;
    }
    const points: RevenuePoint[] = values.map((value, index) => {
      const offset = days - 1 - index;
      const date = new Date(startOfToday.getTime() - offset * DAY);
      const fullLabel = `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
      const showLabel = days <= 14 || offset % 5 === 0 || index === days - 1;
      return {
        label: showLabel ? (days <= 14 ? fullLabel : `${date.getDate()}`) : "",
        fullLabel,
        value: Math.round(value),
      };
    });
    return { points, orders: ordersCount, paidOrders };
  };

  function bucket<T extends { createdAt: string }>(days: number, items: T[], valueOf: (item: T) => number) {
    const values = new Array<number>(days).fill(0);
    for (const item of items) {
      const offset = dayOffset(item.createdAt);
      if (offset < 0 || offset >= days) continue;
      values[days - 1 - offset] += valueOf(item);
    }
    return values;
  }

  const revenueSpark = buildRevenueSeries(14).points.map((point) => point.value);
  const ordersSpark = bucket(14, db.orders, () => 1);
  const soldSpark = bucket(14, revenueOrders, (order) => order.items.reduce((sum, item) => sum + item.qty, 0));

  const activeProducts = db.products.filter((product) => product.status === "active");
  const storeOffers = activeProducts.filter((product) => product.channels.store).length;
  const allegroOffers = activeProducts.filter((product) => product.channels.allegro).length;
  const sellableProducts = activeProducts.filter((product) => availableCount(product) > 0);
  const inventoryValue = sellableProducts.reduce((sum, product) => sum + product.price * availableCount(product), 0);
  const availableUnits = activeProducts.reduce((sum, product) => sum + availableCount(product), 0);
  const reservedUnits = activeProducts.reduce((sum, product) => sum + reservedCount(product), 0);

  const sales30 = revenueOrders.filter((order) => inWindow(order.createdAt, 0, 30));
  const storeRevenue = sales30.filter((order) => order.channel === "store").reduce((sum, order) => sum + order.total, 0);
  const allegroRevenue = sales30.filter((order) => order.channel === "allegro").reduce((sum, order) => sum + order.total, 0);
  const channelTotal = storeRevenue + allegroRevenue;

  const recentOrders = [...db.orders]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 5);

  const topProducts = [...db.products]
    .filter((product) => availableCount(product) > 0)
    .sort((a, b) => b.stats.views - a.stats.views)
    .slice(0, 5);

  const reviewCount = db.products.filter((product) => product.status === "review").length;
  const draftCount = db.products.filter((product) => product.status === "draft").length;
  const syncIssues = db.syncEvents.filter((event) => event.status === "failed" || event.status === "retry");
  const retryCount = db.syncEvents.filter((event) => event.status === "retry").length;
  const failedCount = db.syncEvents.filter((event) => event.status === "failed").length;
  const lastSync = db.syncEvents
    .filter((event) => event.status === "success")
    .reduce<string | undefined>((latest, event) => (!latest || event.at > latest ? event.at : latest), undefined);

  const expiringUnits = db.products
    .flatMap((product) =>
      product.units
        .filter((unit) => unit.status === "reserved" && unit.reservedUntil)
        .map((unit) => ({
          productId: product.id,
          sku: product.sku,
          code: unit.code,
          reservedUntil: unit.reservedUntil as string,
        })),
    )
    .filter((unit) => {
      const until = new Date(unit.reservedUntil).getTime();
      return until > Date.now() && until - Date.now() <= 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => +new Date(a.reservedUntil) - +new Date(b.reservedUntil));

  const soldRecently = new Set(
    revenueOrders
      .filter((order) => inWindow(order.createdAt, 0, 14))
      .flatMap((order) => order.items.map((item) => item.productId)),
  );
  const staleProducts = activeProducts.filter(
    (product) => availableCount(product) > 0 && !soldRecently.has(product.id),
  );

  const attention: AttentionItem[] = [];
  if (syncIssues.length) {
    attention.push({
      id: "sync",
      tone: "danger",
      icon: <AlertTriangle className="size-4" />,
      title: `${syncIssues.length} ${plural(syncIssues.length, "zdarzenie synchronizacji", "zdarzenia synchronizacji", "zdarzeń synchronizacji")} do sprawdzenia`,
      detail:
        syncIssues[0]?.message ??
        `${failedCount} błędów i ${retryCount} ponownych prób w kolejkach kanałów.`,
      href: "/panel/ustawienia",
      cta: "Otwórz integracje",
    });
  }
  if (reviewCount) {
    attention.push({
      id: "review",
      tone: "warning",
      icon: <Package className="size-4" />,
      title: `${reviewCount} ${plural(reviewCount, "produkt czeka", "produkty czekają", "produktów czeka")} na weryfikację`,
      detail: "Szkice i pozycje „do weryfikacji” wymagają potwierdzenia OEM oraz danych dawcy.",
      href: "/panel/produkty?status=review",
      cta: "Przejdź do produktów",
    });
  }
  if (draftCount) {
    attention.push({
      id: "draft",
      tone: "info",
      icon: <PackageCheck className="size-4" />,
      title: `${draftCount} ${plural(draftCount, "szkic bez publikacji", "szkice bez publikacji", "szkiców bez publikacji")}`,
      detail: "Uzupełnij kanały i opublikuj ofertę, aby produkt trafił do sklepu.",
      href: "/panel/produkty?status=draft",
      cta: "Przejdź do szkiców",
    });
  }
  if (expiringUnits.length) {
    const soonest = expiringUnits[0];
    const minutes = Math.max(1, Math.round((new Date(soonest.reservedUntil).getTime() - Date.now()) / 60_000));
    attention.push({
      id: "reservations",
      tone: "warning",
      icon: <Clock3 className="size-4" />,
      title: `${expiringUnits.length} ${plural(expiringUnits.length, "rezerwacja wygasa", "rezerwacje wygasają", "rezerwacji wygasa")} w ciągu 24 h`,
      detail: `Najbliżej: ${soonest.code} (${soonest.sku}) — za ok. ${minutes} min.`,
      href: "/panel/magazyn",
      cta: "Sprawdź magazyn",
    });
  }
  if (staleProducts.length) {
    attention.push({
      id: "stale",
      tone: "info",
      icon: <TrendingUp className="size-4" />,
      title: `${staleProducts.length} ${plural(staleProducts.length, "oferta bez sprzedaży", "oferty bez sprzedaży", "ofert bez sprzedaży")} od 14 dni`,
      detail: "Kandydaci do korekty ceny lub odświeżenia treści — decyzja po analizie Pricing AI.",
      href: "/panel/ceny",
      cta: "Zobacz rekomendacje cen",
    });
  }

  const systemOk = syncIssues.length === 0;
  const dateLabel = new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={dateLabel}
        title="Przegląd"
        description="Stan sprzedaży, magazynu i pracy agentów AI. Liczby pochodzą z lokalnej bazy demo i odświeżają się przy każdym wejściu."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                systemOk
                  ? "inline-flex items-center gap-2 rounded-full border border-moss/20 bg-moss-soft px-3 py-1.5 text-[11px] font-semibold text-moss"
                  : "inline-flex items-center gap-2 rounded-full border border-amber/25 bg-amber-soft px-3 py-1.5 text-[11px] font-semibold text-amber"
              }
            >
              <span className={systemOk ? "size-1.5 rounded-full bg-moss" : "size-1.5 rounded-full bg-amber"} />
              {systemOk
                ? "Wszystkie kanały zsynchronizowane"
                : `${failedCount + retryCount} ${plural(failedCount + retryCount, "zdarzenie synchronizacji", "zdarzenia synchronizacji", "zdarzeń synchronizacji")} do sprawdzenia`}
            </span>
            {lastSync && (
              <span className="hidden text-[10px] text-steel-light sm:inline">Ostatnia synchronizacja: {relativeTime(lastSync)}</span>
            )}
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="Przychód 30 dni"
          value={formatPLN(revenue30)}
          change={revenueChange}
          changeLabel={revenueChangeLabel}
          footnote={`${paidOrders30} opłaconych zamówień`}
          icon={<Wallet className="size-4" />}
          sparkline={revenueSpark}
          href="/panel/sprzedaz"
        />
        <KpiCard
          label="Zamówienia 30 dni"
          value={orders30}
          change={ordersChange}
          changeLabel={ordersChangeLabel}
          footnote={`${newOrders} nowych do obsługi`}
          icon={<ShoppingBag className="size-4" />}
          sparkline={ordersSpark}
          href="/panel/zamowienia"
        />
        <KpiCard
          label="Aktywne oferty"
          value={activeProducts.length}
          footnote={`${storeOffers} w sklepie · ${allegroOffers} na Allegro`}
          icon={<PackageCheck className="size-4" />}
          href="/panel/produkty?status=active"
        />
        <KpiCard
          label="Wartość magazynu"
          value={formatPLN(inventoryValue)}
          footnote={`${availableUnits} dostępnych egz. w ${sellableProducts.length} ofertach`}
          icon={<Boxes className="size-4" />}
          href="/panel/magazyn"
        />
        <KpiCard
          label="Sprzedane egzemplarze"
          value={soldUnits30}
          change={soldChange}
          changeLabel={soldChangeLabel}
          footnote="na podstawie pozycji opłaconych zamówień"
          icon={<BadgeCheck className="size-4" />}
          sparkline={soldSpark}
          href="/panel/zamowienia"
        />
      </div>

      <p className="text-[10.5px] leading-relaxed text-steel-light">
        Przychód liczony wyłącznie z zamówień opłaconych (bez anulowanych i zwrotów). Zmiany procentowe: ostatnie 30 dni do
        poprzednich 30 dni; gdy poprzedni okres jest pusty — ostatni tydzień do poprzedniego tygodnia. Rezerwacje
        ({reservedUnits} szt.) nie są wliczane do wartości magazynu.
      </p>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <RevenueCard series14={buildRevenueSeries(14)} series30={buildRevenueSeries(30)} />

        <div className="flex flex-col gap-5">
          <Panel title="Sprzedaż według kanału" subtitle="Ostatnie 30 dni, tylko opłacone zamówienia">
            <Donut
              size={132}
              centerValue={formatPLN(channelTotal)}
              centerLabel="30 dni"
              segments={[
                { label: "Sklep", value: storeRevenue, color: "#0B0E12" },
                { label: "Allegro", value: allegroRevenue, color: "#FF4D14" },
              ]}
            />
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/6 pt-3">
              <div>
                <p className="u-label text-[9.5px] text-steel-light">Sklep</p>
                <p className="mt-1 text-[13px] font-semibold tabular-nums">{formatPLN(storeRevenue)}</p>
              </div>
              <div>
                <p className="u-label text-[9.5px] text-steel-light">Allegro</p>
                <p className="mt-1 text-[13px] font-semibold tabular-nums">{formatPLN(allegroRevenue)}</p>
              </div>
            </div>
          </Panel>

          <Panel title="Szybkie akcje" action={<span className="font-mono text-[9px] uppercase tracking-wider text-steel-light">3 skróty</span>}>
            <div className="space-y-2">
              <QuickAction href="/panel/produkty/nowy" icon={<Plus className="size-4" />} title="Dodaj produkt" subtitle="Kreator AI: zdjęcia, OEM, opis" accent />
              <QuickAction href="/panel/zamowienia?status=new" icon={<ShoppingBag className="size-4" />} title="Nowe zamówienia" subtitle={`${newOrders} do potwierdzenia i pakowania`} />
              <QuickAction href="/panel/magazyn" icon={<Boxes className="size-4" />} title="Magazyn" subtitle={`${reservedUnits} zarezerwowanych egzemplarzy`} />
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Panel
          title="Ostatnie zamówienia"
          subtitle="5 najnowszych z obu kanałów"
          action={
            <Link href="/panel/zamowienia" className={buttonStyles({ variant: "ghost", size: "sm", className: "h-8 gap-1 px-2 text-[11.5px]" })}>
              Wszystkie
              <ChevronRight className="size-3.5" />
            </Link>
          }
          bodyClassName="p-0 sm:p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-ink/6">
                  <th className="u-label px-4 py-2.5 text-[9.5px] text-steel-light sm:px-5">Numer</th>
                  <th className="u-label px-3 py-2.5 text-[9.5px] text-steel-light">Klient</th>
                  <th className="u-label px-3 py-2.5 text-[9.5px] text-steel-light">Kanał</th>
                  <th className="u-label px-3 py-2.5 text-right text-[9.5px] text-steel-light">Kwota</th>
                  <th className="u-label px-3 py-2.5 text-[9.5px] text-steel-light">Status</th>
                  <th className="px-4 py-2.5 sm:px-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-ink/[0.02]">
                    <td className="px-4 py-3 sm:px-5">
                      <Link href={`/panel/zamowienia/${order.id}`} className="font-mono text-[11px] font-semibold text-ink hover:text-accent-dark">
                        {order.number}
                      </Link>
                      <p className="mt-0.5 text-[9.5px] text-steel-light">{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="max-w-[150px] truncate text-[12px] font-medium">{order.customer.name}</p>
                      <p className="max-w-[150px] truncate text-[9.5px] text-steel-light">{order.customer.email}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={order.channel === "allegro" ? "accent" : "neutral"}>
                        {order.channel === "allegro" ? "Allegro" : "Sklep"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right text-[12px] font-semibold tabular-nums">{formatPLN(order.total)}</td>
                    <td className="px-3 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <Link
                        href={`/panel/zamowienia/${order.id}`}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-steel transition-colors hover:text-ink"
                      >
                        Zobacz
                        <ArrowUpRight className="size-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Wymaga uwagi"
          subtitle={attention.length ? `${attention.length} ${plural(attention.length, "obszar do decyzji", "obszary do decyzji", "obszarów do decyzji")}` : "Brak pilnych zadań"}
          bodyClassName="p-3 sm:p-4"
        >
          <AttentionList items={attention.slice(0, 5)} />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Kolejka AI / agenci"
          subtitle="Status 6 agentów operacyjnych"
          action={
            <Link href="/panel/agenci" className={buttonStyles({ variant: "ghost", size: "sm", className: "h-8 gap-1 px-2 text-[11.5px]" })}>
              Zarządzaj
              <ChevronRight className="size-3.5" />
            </Link>
          }
        >
          <AgentQueue agents={db.agents} runs={db.agentRuns.slice(0, 16)} />
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-ink/8 bg-paper/60 px-3 py-2">
            <RefreshCw className="size-3.5 text-steel" />
            <p className="text-[10.5px] text-steel">
              Agenci pracują w trybie asystowanym — publikacja i zmiany cen wymagają akceptacji pracownika.
            </p>
          </div>
        </Panel>

        <Panel
          title="Top produkty"
          subtitle="Najczęściej oglądane, dostępne od ręki"
          action={
            <Link href="/panel/produkty?sort=stock" className={buttonStyles({ variant: "ghost", size: "sm", className: "h-8 gap-1 px-2 text-[11.5px]" })}>
              Wszystkie
              <ChevronRight className="size-3.5" />
            </Link>
          }
          bodyClassName="p-0 sm:p-0"
        >
          <ul className="divide-y divide-ink/5">
            {topProducts.map((product) => {
              const available = availableCount(product);
              return (
                <li key={product.id}>
                  <Link
                    href={`/panel/produkty/${product.id}`}
                    className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-ink/[0.02] sm:px-5"
                  >
                    <Thumb src={product.images[0]} alt={product.shortTitle} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold group-hover:text-accent-dark">{product.shortTitle}</p>
                      <p className="mt-0.5 truncate font-mono text-[9.5px] text-steel-light">
                        {product.sku} · {product.oem}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[9.5px] text-steel">
                        <span>{CATEGORY_MAP[product.category].label}</span>
                        <span className="text-ink/15">•</span>
                        <span>{product.stats.views.toLocaleString("pl-PL")} wyświetleń</span>
                        <span className="text-ink/15">•</span>
                        <span>stan {product.conditionGrade}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <p className="text-[12.5px] font-semibold tabular-nums">{formatPLN(product.price)}</p>
                      <StockBadge available={available} reserved={reservedCount(product)} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/50 px-4 py-3 text-[10.5px] text-steel">
        <span className="flex items-center gap-2">
          <Store className="size-3.5 text-steel-light" />
          Dane demo: {db.products.length} produktów, {db.orders.length} zamówień i pełna historia synchronizacji.
        </span>
        <span className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-wider text-steel-light">
          <Megaphone className="size-3.5" />
          Social media: {db.posts.filter((post) => post.status === "scheduled").length} zaplanowanych publikacji
        </span>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  subtitle,
  accent,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-ink/8 bg-white/60 px-3 py-2.5 transition-colors hover:border-ink/20 hover:bg-white"
    >
      <span
        className={
          accent
            ? "grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-dark"
            : "grid size-8 shrink-0 place-items-center rounded-lg bg-ink/[0.05] text-ink"
        }
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-semibold leading-none">{title}</span>
        <span className="mt-1 block truncate text-[10px] leading-none text-steel">{subtitle}</span>
      </span>
      <ArrowUpRight className="size-3.5 text-steel-light transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
