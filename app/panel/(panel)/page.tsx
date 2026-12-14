import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Boxes, PackageCheck, ReceiptText, ShoppingBag } from "lucide-react";
import { KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { buttonStyles } from "@/components/ui/button";
import { catalogStats, categoryFacets, loadShoperMeta, queryShoperCatalog } from "@/lib/shoper/catalog";
import { fetchOrdersDigest, orderStatusLabel, ordersApiReady, type OrdersDigest } from "@/lib/shoper/orders";
import { formatDateTime, formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Przegląd",
  description: "Realne dane sklepu: katalog Shoper, stany i zamówienia.",
};

export default async function OverviewPage() {
  const stats = catalogStats();
  const meta = loadShoperMeta();
  const facets = categoryFacets(meta, 8);
  const newest = queryShoperCatalog({ page: 1, pageSize: 5, sort: "newest" }).items;

  let digest: OrdersDigest | null = null;
  let ordersError: string | null = null;
  try {
    if (ordersApiReady()) digest = await fetchOrdersDigest();
  } catch {
    ordersError = "Nie udało się pobrać zamówień z API Shopera.";
  }

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8">
      <PageHeader
        eyebrow="Panel operacyjny"
        title="Przegląd"
        description="Wszystkie liczby pochodzą wprost z API Shopera — katalog, stany magazynowe i zamówienia. Dane odświeżane są co kilka minut."
        actions={
          <Link href="/sklep" className={buttonStyles({ size: "sm", className: "gap-1.5" })}>
            Otwórz sklep <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Produkty w katalogu"
          value={stats.active.toLocaleString("pl-PL")}
          icon={<Boxes className="size-4" aria-hidden="true" />}
          footnote={`${stats.total.toLocaleString("pl-PL")} rekordów w imporcie`}
          href="/panel/produkty"
        />
        <KpiCard
          label="Dostępne od ręki"
          value={stats.inStock.toLocaleString("pl-PL")}
          icon={<PackageCheck className="size-4" aria-hidden="true" />}
          footnote="Stan > 0 w magazynie Shopera"
          href="/panel/magazyn"
        />
        <KpiCard
          label="Zamówienia"
          value={(digest?.total ?? 0).toLocaleString("pl-PL")}
          icon={<ShoppingBag className="size-4" aria-hidden="true" />}
          footnote={digest ? `${digest.count30} w ostatnich 30 dniach` : ordersError ?? "Brak dostępu do zamówień"}
          href="/panel/zamowienia"
        />
        <KpiCard
          label="Sprzedaż 30 dni"
          value={formatPLN(digest?.revenue30 ?? 0)}
          icon={<ReceiptText className="size-4" aria-hidden="true" />}
          tone="dark"
          footnote={digest ? `z ${digest.count30} zamówień (API Shoper)` : "—"}
          href="/panel/sprzedaz"
        />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Ostatnie zamówienia"
          subtitle="Na żywo z API Shopera, sortowane po numerze"
          action={
            <Link href="/panel/zamowienia" className="text-[11.5px] font-semibold text-accent hover:underline">
              Wszystkie
            </Link>
          }
          padded={false}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-ink/6 text-[10px] uppercase tracking-[0.08em] text-steel">
                  <th className="px-4 py-2.5 font-medium">Nr</th>
                  <th className="px-3 py-2.5 font-medium">Data</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Kwota</th>
                </tr>
              </thead>
              <tbody>
                {(digest?.recent ?? []).map((order) => (
                  <tr key={order.id} className="border-b border-ink/5 last:border-0">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-ink">#{order.id}</td>
                    <td className="px-3 py-2.5 text-steel">{formatDateTime(order.date.replace(" ", "T"))}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-ink">
                        {orderStatusLabel(order.statusId)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[11px] text-ink">{formatPLN(order.sum)}</td>
                  </tr>
                ))}
                {!digest?.recent?.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-[12px] text-steel">
                      {ordersError ?? "Brak zamówień do wyświetlenia."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Największe kategorie" subtitle="Liczba produktów w katalogu">
          <ul className="divide-y divide-ink/6">
            {facets.map((facet) => (
              <li key={facet.id} className="flex items-center justify-between gap-3 py-2">
                <Link href={`/sklep?kategoria=${facet.id}`} className="min-w-0 truncate text-[12px] text-ink hover:underline">
                  {facet.name}
                </Link>
                <span className="font-mono text-[11px] text-steel">{facet.count.toLocaleString("pl-PL")}</span>
              </li>
            ))}
            {facets.length === 0 && <li className="py-3 text-[12px] text-steel">Brak danych katalogu.</li>}
          </ul>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel
          title="Ostatnio dodane produkty"
          subtitle="Katalog Shoper"
          action={
            <Link href="/panel/produkty" className="text-[11.5px] font-semibold text-accent hover:underline">
              Katalog
            </Link>
          }
          padded={false}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-ink/6 text-[10px] uppercase tracking-[0.08em] text-steel">
                  <th className="px-4 py-2.5 font-medium">Produkt</th>
                  <th className="px-3 py-2.5 font-medium">Kod</th>
                  <th className="px-3 py-2.5 text-right font-medium">Stan</th>
                  <th className="px-4 py-2.5 text-right font-medium">Cena</th>
                </tr>
              </thead>
              <tbody>
                {newest.map((product) => (
                  <tr key={product.id} className="border-b border-ink/5 last:border-0">
                    <td className="max-w-[420px] px-4 py-2.5">
                      <Link href={`/sklep/${product.id}`} className="block truncate text-ink hover:underline">
                        {product.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-steel">{product.code || "—"}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-[11px] text-steel">{product.stock}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[11px] text-ink">{formatPLN(product.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <p className="mt-4 text-[11px] text-steel">
        Źródło: {meta?.shop ?? "Shoper"} · katalog {stats.total.toLocaleString("pl-PL")} rekordów · zamówienia{" "}
        {digest ? digest.total.toLocaleString("pl-PL") : "niedostępne"}
      </p>
    </div>
  );
}
