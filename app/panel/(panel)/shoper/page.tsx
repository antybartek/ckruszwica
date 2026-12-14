import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Boxes, DatabaseZap, RefreshCw, Tags } from "lucide-react";
import { PageHeader } from "@/components/dashboard/ui";
import {
  catalogStats,
  displayCode,
  categoryFacets,
  loadShoperMeta,
  loadShoperProducts,
  shoperCatalogReady,
} from "@/lib/shoper/catalog";
import { formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shoper",
  description: "Katalog zaimportowany z Shopera: produkty, kategorie, atrybuty i stany.",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pl-PL", { dateStyle: "medium", timeStyle: "short" });
}

export default function ShoperPanelPage() {
  const ready = shoperCatalogReady();
  const meta = loadShoperMeta();
  const stats = ready ? catalogStats() : { total: 0, active: 0, inStock: 0, categories: 0 };
  const facets = ready ? categoryFacets(meta, 12) : [];
  const recent = ready
    ? loadShoperProducts()
        .filter((product) => product.active)
        .sort((a, b) => (a.added < b.added ? 1 : -1))
        .slice(0, 10)
    : [];

  const cards = [
    { label: "Produkty w katalogu", value: stats.total, icon: Boxes, hint: `${stats.active.toLocaleString("pl-PL")} aktywnych` },
    { label: "Dostępne od ręki", value: stats.inStock, icon: DatabaseZap, hint: "stan > 0" },
    { label: "Kategorie z produktami", value: stats.categories, icon: Tags, hint: `${meta?.categories.length ?? 0} węzłów w drzewie` },
    { label: "Atrybuty / producenci", value: `${meta?.attributes.length ?? 0} / ${meta?.producers.length ?? 0}`, icon: RefreshCw, hint: "pola filtrów" },
  ];

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8">
      <PageHeader
        eyebrow="Integracja"
        title="Shoper"
        description="Katalog pobrany przez REST API Shopera. Import jest wznawialny — uruchom `node scripts/shoper-import.mjs`, aby zaktualizować dane."
        actions={
          <Link
            href="/sklep"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-[12px] font-semibold text-paper"
          >
            Otwórz katalog <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {!ready && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-[13px] text-amber-900">
          Brak danych importu. Uruchom <code className="font-mono">node scripts/shoper-import.mjs</code> — pliki trafią do{" "}
          <code className="font-mono">data/shoper/</code>.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-ink/8 bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.1em] text-steel">{card.label}</p>
              <card.icon className="h-4 w-4 text-steel-light" aria-hidden="true" />
            </div>
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-tight text-ink">
              {typeof card.value === "number" ? card.value.toLocaleString("pl-PL") : card.value}
            </p>
            <p className="mt-1.5 text-[11px] text-steel">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="rounded-2xl border border-ink/8 bg-white/70 p-4">
          <h2 className="text-[13px] font-semibold text-ink">Największe kategorie</h2>
          <p className="mt-0.5 text-[11px] text-steel">Liczone po produktach aktywnych.</p>
          <ul className="mt-3 divide-y divide-ink/8">
            {facets.length === 0 && <li className="py-3 text-[12px] text-steel">Brak danych.</li>}
            {facets.map((facet) => (
              <li key={facet.id} className="flex items-center justify-between gap-3 py-2">
                <Link href={`/sklep?kategoria=${facet.id}`} className="min-w-0 truncate text-[12px] text-ink hover:underline">
                  {facet.name}
                </Link>
                <span className="font-mono text-[11px] text-steel">{facet.count.toLocaleString("pl-PL")}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-ink/8 bg-white/70 p-4">
          <h2 className="text-[13px] font-semibold text-ink">Ostatnio dodane</h2>
          <p className="mt-0.5 text-[11px] text-steel">Sortowanie po dacie dodania w Shoperze.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-ink/8 text-[10px] uppercase tracking-[0.08em] text-steel">
                  <th className="py-2 pr-3 font-medium">Produkt</th>
                  <th className="py-2 pr-3 font-medium">Kod</th>
                  <th className="py-2 pr-3 text-right font-medium">Stan</th>
                  <th className="py-2 text-right font-medium">Cena</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((product) => (
                  <tr key={product.id} className="border-b border-ink/5 last:border-0">
                    <td className="max-w-[280px] py-2 pr-3">
                      <Link href={`/sklep/${product.id}`} className="block truncate text-ink hover:underline">
                        {product.name}
                      </Link>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-steel">{displayCode(product.code) || "—"}</td>
                    <td className="py-2 pr-3 text-right font-mono text-[11px] text-steel">{product.stock}</td>
                    <td className="py-2 text-right font-mono text-[11px] text-ink">{formatPLN(product.price)}</td>
                  </tr>
                ))}
                {recent.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-3 text-[12px] text-steel">
                      Brak danych.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <p className="mt-4 text-[11px] text-steel">
        Ostatni import metadanych: {formatDate(meta?.fetchedAt)} · sklep: {meta?.shop ?? "—"}
      </p>
    </div>
  );
}
