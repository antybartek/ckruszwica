"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Download, Eye, Pencil, Package, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { ProductStatusBadge, Channels, AiStateBadge, ConfidenceDots, StockBadge } from "@/components/dashboard/status";
import { Thumb } from "@/components/dashboard/ui";
import type { Channels as ChannelsType, ProductStatus } from "@/lib/types";
import { formatPLN } from "@/lib/utils";

export interface ProductRow {
  id: string;
  sku: string;
  slug: string;
  title: string;
  shortTitle: string;
  oem: string;
  categoryLabel: string;
  donorLabel: string;
  grade: string;
  available: number;
  reserved: number;
  price: number;
  channels: ChannelsType;
  aiState: "verified" | "to-verify" | "conflict";
  aiConfidence: number;
  status: ProductStatus;
  image: string;
}

export function ProductTable({ rows, categoryLabel }: { rows: ProductRow[]; categoryLabel?: string }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visibleIds = useMemo(() => new Set(rows.map((row) => row.id)), [rows]);

  useEffect(() => {
    setSelected((previous) => {
      const next = new Set([...previous].filter((id) => visibleIds.has(id)));
      return next.size === previous.size ? previous : next;
    });
  }, [visibleIds]);

  const selectedRows = rows.filter((row) => selected.has(row.id));
  const allSelected = rows.length > 0 && selectedRows.length === rows.length;

  const toggle = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (event: ChangeEvent<HTMLInputElement>) => {
    setSelected(event.target.checked ? new Set(rows.map((row) => row.id)) : new Set());
  };

  const exportCsv = () => {
    if (!selectedRows.length) return;
    const header = [
      "SKU",
      "Tytuł",
      "OEM",
      "Kategoria",
      "Dawca",
      "Stan (grade)",
      "Dostępne",
      "Zarezerwowane",
      "Cena PLN",
      "Sklep",
      "Allegro",
      "Social",
      "Status",
      "Pewność AI",
    ];
    const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const lines = [
      header.map(escape).join(";"),
      ...selectedRows.map((row) =>
        [
          row.sku,
          row.title,
          row.oem,
          row.categoryLabel,
          row.donorLabel,
          row.grade,
          row.available,
          row.reserved,
          row.price,
          row.channels.store ? "tak" : "nie",
          row.channels.allegro ? "tak" : "nie",
          row.channels.social ? "tak" : "nie",
          row.status,
          `${row.aiConfidence}%`,
        ]
          .map(escape)
          .join(";"),
      ),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `produkty-kruszwica-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (!rows.length) {
    return (
      <EmptyState
        icon={<Package className="size-5" />}
        title="Brak produktów dla tych filtrów"
        description="Zmień zapytanie lub wyczyść filtry, aby zobaczyć pełną listę produktów. Nowe pozycje możesz dodać przez kreator AI."
        action={
          <Link href="/panel/produkty/nowy" className={buttonStyles({ size: "md" })}>
            Dodaj produkt
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 shadow-soft">
          <span className="inline-flex items-center gap-2 text-[12px] font-semibold">
            <ShieldCheck className="size-4 text-moss" />
            {selectedRows.length} zaznaczonych
          </span>
          <Button size="sm" className="h-8 gap-1.5 px-3 text-[11.5px]" onClick={exportCsv}>
            <Download className="size-3.5" />
            Eksport CSV
          </Button>
          <span className="text-[10.5px] leading-snug text-steel">
            Operacje zbiorcze poza eksportem CSV nie są podłączone do API — nic nie zmieniono.
          </span>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="ml-auto text-[11px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline"
          >
            Wyczyść zaznaczenie
          </button>
        </div>
      )}

      <div className="hidden overflow-x-auto rounded-2xl border border-ink/8 bg-white/80 md:block">
        <table className="w-full min-w-[1100px] text-left">
          <thead>
            <tr className="border-b border-ink/6 bg-paper/30">
              <th className="w-10 px-4 py-2.5">
                <Checkbox checked={allSelected} onChange={toggleAll} aria-label="Zaznacz wszystkie produkty" />
              </th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Produkt</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Kategoria</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Dawca</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Stan</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Dostępność</th>
              <th className="u-label px-2 py-2.5 text-right text-[9.5px] text-steel-light">Cena</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Kanały</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">AI</th>
              <th className="u-label px-2 py-2.5 text-[9.5px] text-steel-light">Status</th>
              <th className="u-label px-4 py-2.5 text-right text-[9.5px] text-steel-light">Akcje</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {rows.map((row) => (
              <tr key={row.id} className="group transition-colors hover:bg-ink/[0.02]">
                <td className="px-4 py-3 align-top">
                  <Checkbox
                    checked={selected.has(row.id)}
                    onChange={() => toggle(row.id)}
                    aria-label={`Zaznacz ${row.sku}`}
                  />
                </td>
                <td className="px-2 py-3">
                  <div className="flex items-center gap-2.5">
                    <Thumb src={row.image} alt={row.shortTitle} size="md" />
                    <div className="min-w-0">
                      <Link
                        href={`/panel/produkty/${row.id}`}
                        className="block max-w-[280px] truncate text-[12.5px] font-semibold leading-snug hover:text-accent-dark"
                        title={row.title}
                      >
                        {row.shortTitle}
                      </Link>
                      <p className="mt-0.5 font-mono text-[9.5px] text-steel-light">
                        {row.sku} · OEM {row.oem}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-2 py-3 text-[11.5px] text-steel">{row.categoryLabel}</td>
                <td className="px-2 py-3">
                  <p className="max-w-[130px] truncate text-[11.5px] text-steel">{row.donorLabel}</p>
                </td>
                <td className="px-2 py-3">
                  <span className="inline-flex size-6 items-center justify-center rounded-md border border-ink/12 font-mono text-[10px] font-bold">
                    {row.grade}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <div className="flex flex-col items-start gap-1">
                    <StockBadge available={row.available} reserved={row.reserved} />
                    <span className="font-mono text-[9px] text-steel-light">
                      {row.available} dost. · {row.reserved} rez.
                    </span>
                  </div>
                </td>
                <td className="px-2 py-3 text-right text-[12px] font-semibold tabular-nums">{formatPLN(row.price)}</td>
                <td className="px-2 py-3">
                  <Channels channels={row.channels} />
                </td>
                <td className="px-2 py-3">
                  <div className="flex flex-col items-start gap-1">
                    <AiStateBadge state={row.aiState} confidence={row.aiConfidence} />
                    <ConfidenceDots value={row.aiConfidence} />
                  </div>
                </td>
                <td className="px-2 py-3">
                  <ProductStatusBadge status={row.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/panel/produkty/${row.id}`}
                      className={buttonStyles({ variant: "outline", size: "sm", className: "h-7 gap-1 px-2.5 text-[10.5px]" })}
                    >
                      <Pencil className="size-3" />
                      Edytuj
                    </Link>
                    <Link
                      href={`/sklep?q=${encodeURIComponent(row.sku)}`}
                      className={buttonStyles({ variant: "ghost", size: "sm", className: "h-7 gap-1 px-2 text-[10.5px]" })}
                    >
                      <Eye className="size-3" />
                      Podgląd
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2.5 md:hidden">
        {rows.map((row) => (
          <article key={row.id} className="rounded-2xl border border-ink/8 bg-white/85 p-3.5">
            <div className="flex items-start gap-3">
              <Checkbox
                checked={selected.has(row.id)}
                onChange={() => toggle(row.id)}
                aria-label={`Zaznacz ${row.sku}`}
                className="mt-1"
              />
              <Thumb src={row.image} alt={row.shortTitle} size="md" />
              <div className="min-w-0 flex-1">
                <Link href={`/panel/produkty/${row.id}`} className="block text-[13px] font-semibold leading-snug">
                  {row.shortTitle}
                </Link>
                <p className="mt-1 font-mono text-[9.5px] text-steel-light">
                  {row.sku} · OEM {row.oem}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <ProductStatusBadge status={row.status} />
                  <StockBadge available={row.available} reserved={row.reserved} />
                </div>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-ink/6 pt-3 text-[11px]">
              <div>
                <dt className="u-label text-[8px] text-steel-light">Kategoria</dt>
                <dd className="mt-0.5 text-steel">{row.categoryLabel}</dd>
              </div>
              <div>
                <dt className="u-label text-[8px] text-steel-light">Dawca</dt>
                <dd className="mt-0.5 truncate text-steel">{row.donorLabel}</dd>
              </div>
              <div>
                <dt className="u-label text-[8px] text-steel-light">Stan</dt>
                <dd className="mt-0.5 text-steel">
                  Grade {row.grade} · {row.available} dost. / {row.reserved} rez.
                </dd>
              </div>
              <div>
                <dt className="u-label text-[8px] text-steel-light">Cena</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{formatPLN(row.price)}</dd>
              </div>
              <div>
                <dt className="u-label text-[8px] text-steel-light">Kanały</dt>
                <dd className="mt-1">
                  <Channels channels={row.channels} />
                </dd>
              </div>
              <div>
                <dt className="u-label text-[8px] text-steel-light">AI</dt>
                <dd className="mt-1 flex flex-col items-start gap-1">
                  <AiStateBadge state={row.aiState} confidence={row.aiConfidence} />
                  <ConfidenceDots value={row.aiConfidence} />
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center gap-2">
              <Link
                href={`/panel/produkty/${row.id}`}
                className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 flex-1 gap-1 text-[11px]" })}
              >
                <Pencil className="size-3" />
                Edytuj
              </Link>
              <Link
                href={`/sklep?q=${encodeURIComponent(row.sku)}`}
                className={buttonStyles({ variant: "ghost", size: "sm", className: "h-8 flex-1 gap-1 text-[11px]" })}
              >
                <Eye className="size-3" />
                Podgląd
              </Link>
            </div>
          </article>
        ))}
      </div>

      <p className="px-1 text-[10px] text-steel-light">
        Zaznacz produkty, aby wyeksportować wybrane wiersze do CSV (średnik jako separator, kodowanie UTF-8 z BOM).
        {categoryLabel ? ` Filtr kategorii: ${categoryLabel}.` : ""}
      </p>
    </div>
  );
}
