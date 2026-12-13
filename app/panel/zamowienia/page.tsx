import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { fetchOrdersPage, orderStatusLabel, ordersApiReady } from "@/lib/shoper/orders";
import { formatDateTime, formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Zamówienia",
  description: "Zamówienia pobrane bezpośrednio z API Shopera.",
};

const PAGE_SIZE = 50;

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PanelOrdersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawPage = Number(Array.isArray(params.page) ? params.page[0] : params.page ?? 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  if (!ordersApiReady()) {
    return (
      <div className="mx-auto max-w-[1180px] px-5 py-8">
        <PageHeader eyebrow="Sprzedaż" title="Zamówienia" description="Brak tokenu API Shopera." />
        <Panel>
          <p className="text-[12.5px] text-steel">
            Uzupełnij <code className="font-mono">SHOPER_TOKEN</code> w <code className="font-mono">.env.local</code>, aby pobierać zamówienia.
          </p>
        </Panel>
      </div>
    );
  }

  let data: Awaited<ReturnType<typeof fetchOrdersPage>> | null = null;
  let error: string | null = null;
  try {
    data = await fetchOrdersPage(page, PAGE_SIZE);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "Nie udało się pobrać zamówień.";
  }

  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const items = data?.items ?? [];

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-8">
      <PageHeader
        eyebrow="Sprzedaż"
        title="Zamówienia"
        description={`${total.toLocaleString("pl-PL")} zamówień w sklepie Shoper · dane pobierane na żywo z API (cache 5 min).`}
      />

      <Panel padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-ink/6 text-[10px] uppercase tracking-[0.08em] text-steel">
                <th className="px-4 py-2.5 font-medium">Nr</th>
                <th className="px-3 py-2.5 font-medium">Data</th>
                <th className="px-3 py-2.5 font-medium">E-mail</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 text-right font-medium">Poz.</th>
                <th className="px-3 py-2.5 text-right font-medium">Zapłacono</th>
                <th className="px-4 py-2.5 text-right font-medium">Wartość</th>
              </tr>
            </thead>
            <tbody>
              {items.map((order) => (
                <tr key={order.id} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02]">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-ink">#{order.id}</td>
                  <td className="px-3 py-2.5 text-steel">{formatDateTime(order.date.replace(" ", "T"))}</td>
                  <td className="max-w-[240px] truncate px-3 py-2.5 text-steel">{order.email || "—"}</td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 text-[10.5px] text-ink">
                      {orderStatusLabel(order.statusId)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-[11px] text-steel">{order.productsCount}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-[11px] text-steel">{formatPLN(order.paid)}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-[11px] text-ink">{formatPLN(order.sum)}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[12px] text-steel">
                    {error ?? "Brak zamówień."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-4 flex items-center justify-between text-[12px] text-steel">
        <span>
          Strona {page} z {pages}
        </span>
        <div className="flex gap-2">
          <Link
            href={page <= 1 ? "/panel/zamowienia" : `/panel/zamowienia?page=${page - 1}`}
            aria-disabled={page <= 1}
            className={
              page <= 1
                ? "pointer-events-none rounded-lg border border-ink/10 px-3 py-1.5 opacity-40"
                : "rounded-lg border border-ink/10 px-3 py-1.5 hover:bg-ink/5"
            }
          >
            Poprzednia
          </Link>
          <Link
            href={`/panel/zamowienia?page=${page + 1}`}
            aria-disabled={page >= pages}
            className={
              page >= pages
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
