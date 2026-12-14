import type { Metadata } from "next";
import Link from "next/link";
import { CircleDollarSign, Receipt, ShoppingBag, TrendingUp } from "lucide-react";
import { KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { catalogStats, categoryFacets, loadShoperMeta } from "@/lib/shoper/catalog";
import { fetchOrdersDigest, orderStatusLabel, ordersApiReady, type OrdersDigest } from "@/lib/shoper/orders";
import { formatDateTime, formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sprzedaż",
  description: "Sprzedaż liczona z zamówień Shopera.",
};

export default async function SalesPage() {
  const stats = catalogStats();
  const facets = categoryFacets(loadShoperMeta(), 6);

  let digest: OrdersDigest | null = null;
  let error: string | null = null;
  try {
    if (ordersApiReady()) digest = await fetchOrdersDigest();
  } catch {
    error = "Nie udało się pobrać zamówień z API Shopera.";
  }

  const avgOrder = digest && digest.count30 > 0 ? digest.revenue30 / digest.count30 : 0;

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8">
      <PageHeader
        eyebrow="Sprzedaż"
        title="Sprzedaż"
        description={`Dane z ${digest ? digest.fetched.toLocaleString("pl-PL") : 0} ostatnich zamówień Shopera (API). Kwoty w PLN, bez kosztów dostawy.`}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Przychód 30 dni"
          value={formatPLN(digest?.revenue30 ?? 0)}
          icon={<CircleDollarSign className="size-4" aria-hidden="true" />}
          tone="dark"
          footnote={digest ? `${digest.count30} zamówień` : error ?? "—"}
        />
        <KpiCard
          label="Średnia wartość zamówienia"
          value={formatPLN(avgOrder)}
          icon={<TrendingUp className="size-4" aria-hidden="true" />}
          footnote="30 dni"
        />
        <KpiCard
          label="Zamówienia łącznie"
          value={(digest?.total ?? 0).toLocaleString("pl-PL")}
          icon={<ShoppingBag className="size-4" aria-hidden="true" />}
          footnote="cała historia sklepu"
          href="/panel/zamowienia"
        />
        <KpiCard
          label="Produkty dostępne"
          value={stats.inStock.toLocaleString("pl-PL")}
          icon={<Receipt className="size-4" aria-hidden="true" />}
          footnote={`z ${stats.active.toLocaleString("pl-PL")} aktywnych`}
          href="/panel/magazyn"
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Zamówienia według statusu" subtitle="Statusy z API Shopera (ostatnie pobrane strony)">
          <ul className="divide-y divide-ink/6">
            {(digest?.byStatus ?? []).map((entry) => (
              <li key={entry.statusId} className="flex items-center justify-between gap-3 py-2">
                <span className="text-[12px] text-ink">{orderStatusLabel(entry.statusId)}</span>
                <span className="flex items-center gap-3 font-mono text-[11px] text-steel">
                  <span>{entry.count}</span>
                  <span className="text-ink">{formatPLN(entry.value)}</span>
                </span>
              </li>
            ))}
            {!digest?.byStatus?.length && <li className="py-3 text-[12px] text-steel">{error ?? "Brak danych."}</li>}
          </ul>
        </Panel>

        <Panel title="Ostatnie zamówienia" subtitle="Sortowane po numerze" padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <tbody>
                {(digest?.recent ?? []).map((order) => (
                  <tr key={order.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-ink">#{order.id}</td>
                    <td className="px-3 py-2.5 text-steel">{formatDateTime(order.date.replace(" ", "T"))}</td>
                    <td className="px-3 py-2.5 text-steel">{orderStatusLabel(order.statusId)}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[11px] text-ink">{formatPLN(order.sum)}</td>
                  </tr>
                ))}
                {!digest?.recent?.length && (
                  <tr>
                    <td className="px-4 py-6 text-center text-[12px] text-steel">{error ?? "Brak zamówień."}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Kategorie z największą liczbą produktów" subtitle="Katalog Shoper">
          <div className="flex flex-wrap gap-2">
            {facets.map((facet) => (
              <Link
                key={facet.id}
                href={`/sklep?kategoria=${facet.id}`}
                className="rounded-full border border-ink/10 px-3 py-1.5 text-[11.5px] text-ink hover:bg-ink/5"
              >
                {facet.name} <span className="font-mono text-[10.5px] text-steel">{facet.count}</span>
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
