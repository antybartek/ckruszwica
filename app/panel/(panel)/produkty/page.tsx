import type { Metadata } from "next";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { buttonStyles } from "@/components/ui/button";
import { displayCode, loadShoperMeta, queryShoperCatalog } from "@/lib/shoper/catalog";
import { formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produkty",
  description: "Katalog produktów pobrany z Shopera — stan, cena i kategoria.",
};

const PAGE_SIZE = 50;

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PanelProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = (single(params.q) ?? "").trim().slice(0, 60);
  const pageParam = Number(single(params.page) ?? 1);
  const stockOnly = single(params.dostepne) === "1";

  const meta = loadShoperMeta();
  const categoryNames = new Map((meta?.categories ?? []).map((row) => [row.id, row.name]));
  const result = queryShoperCatalog({ q, page: Number.isFinite(pageParam) ? pageParam : 1, pageSize: PAGE_SIZE, stockOnly });

  const href = (nextPage: number) => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (stockOnly) search.set("dostepne", "1");
    if (nextPage > 1) search.set("page", String(nextPage));
    const query = search.toString();
    return query ? `/panel/produkty?${query}` : "/panel/produkty";
  };

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8">
      <PageHeader
        eyebrow="Katalog Shoper"
        title="Produkty"
        description={`${result.total.toLocaleString("pl-PL")} produktów spełnia filtry. Dane pochodzą z importu API Shopera.`}
        actions={
          <Link href="/panel/produkty/nowy" className={buttonStyles({ size: "sm", className: "gap-1.5" })}>
            <Sparkles className="size-3.5" aria-hidden="true" /> Dodaj produkt (AI)
          </Link>
        }
      />

      <form action="/panel/produkty" className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel" aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Nazwa, kod, OEM, marka…"
            className="h-10 w-full rounded-xl border border-ink/10 bg-white pl-9 pr-3 text-[12.5px] outline-none focus:border-ink/25"
          />
        </label>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-ink/10 bg-white px-3 text-[12px] text-steel">
          <input type="checkbox" name="dostepne" value="1" defaultChecked={stockOnly} className="size-3.5" />
          Tylko dostępne
        </label>
        <button type="submit" className="h-10 rounded-xl bg-ink px-4 text-[12px] font-semibold text-paper">
          Filtruj
        </button>
      </form>

      <Panel padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-ink/6 text-[10px] uppercase tracking-[0.08em] text-steel">
                <th className="px-4 py-2.5 font-medium">Produkt</th>
                <th className="px-3 py-2.5 font-medium">Kod</th>
                <th className="px-3 py-2.5 font-medium">Kategoria</th>
                <th className="px-3 py-2.5 text-right font-medium">Stan</th>
                <th className="px-4 py-2.5 text-right font-medium">Cena</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((product) => (
                <tr key={product.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                  <td className="max-w-[420px] px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {product.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.img} alt="" loading="lazy" className="size-9 shrink-0 rounded-lg border border-ink/8 object-cover" />
                      ) : (
                        <span className="size-9 shrink-0 rounded-lg border border-ink/8 bg-paper-2" />
                      )}
                      <Link href={`/sklep/${product.id}`} className="block truncate text-ink hover:underline">
                        {product.name}
                      </Link>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-steel">{displayCode(product.code) || "—"}</td>
                  <td className="px-3 py-2.5 text-steel">{categoryNames.get(product.category) ?? "—"}</td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={
                        product.stock > 0
                          ? "rounded-full bg-moss-soft px-2 py-0.5 font-mono text-[10.5px] text-moss"
                          : "rounded-full bg-ink/[0.06] px-2 py-0.5 font-mono text-[10.5px] text-steel"
                      }
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-ink">{formatPLN(product.price)}</td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[12px] text-steel">
                    Brak produktów dla tych filtrów.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-4 flex items-center justify-between text-[12px] text-steel">
        <span>
          Strona {result.page} z {result.pages} · {result.total.toLocaleString("pl-PL")} produktów
        </span>
        <div className="flex gap-2">
          <Link
            href={href(result.page - 1)}
            aria-disabled={result.page <= 1}
            className={
              result.page <= 1
                ? "pointer-events-none rounded-lg border border-ink/10 px-3 py-1.5 opacity-40"
                : "rounded-lg border border-ink/10 px-3 py-1.5 hover:bg-ink/5"
            }
          >
            Poprzednia
          </Link>
          <Link
            href={href(result.page + 1)}
            aria-disabled={result.page >= result.pages}
            className={
              result.page >= result.pages
                ? "pointer-events-none rounded-lg border border-ink/10 px-3 py-1.5 opacity-40"
                : "rounded-lg border border-ink/10 px-3 py-1.5 hover:bg-ink/5"
            }
          >
            Następna
          </Link>
        </div>
      </div>
    </div>
  );
}
