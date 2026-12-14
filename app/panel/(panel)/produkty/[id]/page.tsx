import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Boxes, Clock3, Eye, History, Package, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Progress } from "@/components/ui/misc";
import { AiStateBadge, Channels, ConfidenceDots, ProductStatusBadge, StockBadge } from "@/components/dashboard/status";
import { MetricRow, PageHeader, Panel } from "@/components/dashboard/ui";
import { ProductActions } from "@/components/dashboard/products/product-actions";
import { ProductEditor } from "@/components/dashboard/products/product-editor";
import { ProductGallery } from "@/components/dashboard/products/product-gallery";
import { CATEGORY_MAP } from "@/lib/catalog";
import { availableCount, getDb, getProductById, reservedCount } from "@/lib/db";
import type { SyncEvent, UnitStatus } from "@/lib/types";
import { formatDate, formatDateTime, formatNumber, formatPLN, relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);
  return { title: product ? product.shortTitle : "Produkt" };
}

const UNIT_LABEL: Record<UnitStatus, string> = {
  available: "Dostępny",
  reserved: "Zarezerwowany",
  sold: "Sprzedany",
  quarantine: "Kwarantanna",
};

const UNIT_TONE: Record<UnitStatus, "success" | "warning" | "neutral" | "danger"> = {
  available: "success",
  reserved: "warning",
  sold: "neutral",
  quarantine: "danger",
};

const SYNC_TONE: Record<SyncEvent["status"], "success" | "info" | "danger" | "warning"> = {
  success: "success",
  pending: "info",
  failed: "danger",
  retry: "warning",
};

const SYNC_LABEL: Record<SyncEvent["status"], string> = {
  success: "OK",
  pending: "Oczekuje",
  failed: "Błąd",
  retry: "Ponowna próba",
};

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  const db = getDb();
  const available = availableCount(product);
  const reserved = reservedCount(product);
  const category = CATEGORY_MAP[product.category];
  const donor = product.donor
    ? `${product.donor.make} ${product.donor.model}${product.donor.years ? ` (${product.donor.years})` : ""}`
    : "Brak danych dawcy";

  const syncEvents = db.syncEvents
    .filter((event) => event.productId === product.id || event.sku === product.sku)
    .slice(0, 6);
  const audit = db.audit
    .filter((entry) => entry.entity === product.sku || entry.entity === product.id || entry.entity.startsWith(product.sku))
    .slice(0, 5);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`${category.label} · ${product.sku}`}
        title={product.title}
        description={`${product.shortTitle} · OEM ${product.oem} · ${donor}`}
        actions={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <ProductStatusBadge status={product.status} />
            <Link
              href={`/sklep?q=${encodeURIComponent(product.sku ?? product.slug)}`}
              className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5 px-3.5 text-[11.5px]" })}
            >
              <Eye className="size-3.5" />
              Podgląd w sklepie
              <ArrowUpRight className="size-3" />
            </Link>
            <ProductActions
              productId={product.id}
              status={product.status}
              channels={product.channels}
              slug={product.slug}
              sku={product.sku}
            />
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-ink/8 bg-white/60 px-3.5 py-2.5 text-[10.5px] text-steel">
        <span className="font-mono text-[10px] font-semibold text-ink">{product.sku}</span>
        <span className="font-mono text-[10px]">OEM {product.oem}</span>
        <span className="flex items-center gap-1.5">
          Kanały:
          <Channels channels={product.channels} />
        </span>
        <span className="flex items-center gap-1.5">
          Dostępność:
          <StockBadge available={available} reserved={reserved} />
        </span>
        <span className="flex items-center gap-1.5">
          <Boxes className="size-3" />
          {product.location}
        </span>
        <span className="ml-auto text-[9.5px] text-steel-light">W panelu od {formatDate(product.createdAt)}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-ink/8 bg-white/80 p-3 sm:p-4">
            <ProductGallery images={product.images} title={product.shortTitle} />
          </div>

          <ProductEditor product={product} available={available} />
        </div>

        <aside className="min-w-0 space-y-5">
          <Panel
            title="AI insight"
            subtitle="Product AI — weryfikacja i pewność"
            action={<AiStateBadge state={product.ai.state} confidence={product.ai.confidence} />}
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="u-label text-[8.5px] text-steel-light">Pewność analizy</p>
                <p className="mt-1 font-display text-[26px] font-semibold leading-none tabular-nums">{product.ai.confidence}%</p>
              </div>
              <ConfidenceDots value={product.ai.confidence} />
            </div>
            <Progress
              value={product.ai.confidence}
              className="mt-2.5"
              tone={product.ai.confidence >= 80 ? "success" : "warning"}
            />

            <div className="mt-3">
              <MetricRow
                label="OEM zweryfikowany"
                value={
                  <span className={product.ai.oemVerified ? "text-moss" : "text-amber"}>
                    {product.ai.oemVerified ? "Tak" : "Nie — do weryfikacji"}
                  </span>
                }
              />
              <MetricRow label="Stan danych" value={product.ai.state === "verified" ? "Zweryfikowane" : product.ai.state === "conflict" ? "Konflikt" : "Do weryfikacji"} />
              {product.ai.analyzedAt && <MetricRow label="Ostatnia analiza" value={relativeTime(product.ai.analyzedAt)} />}
            </div>

            {product.ai.notes.length > 0 && (
              <div className="mt-3 rounded-xl border border-ink/8 bg-paper/50 px-3 py-2.5">
                <p className="u-label text-[9px] text-steel-light">Notatki agenta</p>
                <ul className="mt-1.5 space-y-1.5">
                  {product.ai.notes.slice(0, 4).map((note, index) => (
                    <li key={index} className="flex items-start gap-1.5 text-[10px] leading-relaxed text-steel">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-amber" />
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-xl border border-ink/8 bg-white/50 px-3 py-2 text-[10px] leading-relaxed text-steel">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" />
              AI nie decyduje o zgodności. Weryfikacja OEM i stanu należy do pracownika przed publikacją.
            </div>
          </Panel>

          <Panel
            title="Egzemplarze magazynowe"
            subtitle={`${product.units.length} szt. · dostępne: ${available} · zarezerwowane: ${reserved}`}
            action={
              <Link href="/panel/magazyn" className={buttonStyles({ variant: "ghost", size: "sm", className: "h-7 gap-1 px-2 text-[10.5px]" })}>
                Magazyn
                <ArrowUpRight className="size-3" />
              </Link>
            }
            bodyClassName="p-0 sm:p-0"
          >
            {product.units.length === 0 ? (
              <p className="px-4 py-5 text-[11.5px] text-steel">Brak egzemplarzy przypisanych do produktu.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[430px] text-left">
                  <thead>
                    <tr className="border-b border-ink/6">
                      <th className="u-label px-4 py-2 text-[9px] text-steel-light">Kod</th>
                      <th className="u-label px-2 py-2 text-[9px] text-steel-light">Lokalizacja</th>
                      <th className="u-label px-2 py-2 text-[9px] text-steel-light">Status</th>
                      <th className="u-label px-2 py-2 text-[9px] text-steel-light">Grade</th>
                      <th className="u-label px-4 py-2 text-right text-[9px] text-steel-light">Koszt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/5">
                    {product.units.map((unit) => {
                      const expired =
                        unit.status === "reserved" && unit.reservedUntil
                          ? new Date(unit.reservedUntil).getTime() < Date.now()
                          : false;
                      const effective: UnitStatus = expired ? "available" : unit.status;
                      return (
                        <tr key={unit.id} className="transition-colors hover:bg-ink/[0.02]">
                          <td className="px-4 py-2.5 font-mono text-[10px] font-semibold">{unit.code}</td>
                          <td className="px-2 py-2.5 text-[10.5px] text-steel">{unit.location}</td>
                          <td className="px-2 py-2.5">
                            <Badge tone={UNIT_TONE[effective]}>{UNIT_LABEL[effective]}</Badge>
                            {unit.status === "reserved" && unit.reservedUntil && !expired && (
                              <p className="mt-1 flex items-center gap-1 text-[8.5px] text-steel-light">
                                <Clock3 className="size-2.5" />
                                do {formatDateTime(unit.reservedUntil)}
                              </p>
                            )}
                          </td>
                          <td className="px-2 py-2.5">
                            <span className="inline-flex size-5 items-center justify-center rounded-md border border-ink/12 font-mono text-[9px] font-bold">
                              {unit.conditionGrade}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right text-[10.5px] tabular-nums text-steel">{formatPLN(unit.cost)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Kanały i identyfikatory" subtitle="Gdzie produkt jest widoczny">
            <MetricRow label="Oferta Allegro" value={<span className="font-mono text-[10.5px]">{product.allegroOfferId ?? "—"}</span>} />
            <MetricRow label="Slug sklepu" value={<span className="font-mono text-[9.5px]">{product.slug}</span>} />
            <MetricRow label="Publikacja" value={product.publishedAt ? formatDate(product.publishedAt) : "—"} />
            <MetricRow label="Gwarancja" value={`${product.warrantyDays} dni`} />
            <MetricRow label="Waga" value={`${product.weightKg} kg`} />
            <MetricRow label="Cena ofertowa" value={formatPLN(product.price)} accent />
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-ink/8 bg-paper/40 px-3 py-2">
              <span className="text-[10.5px] text-steel">Aktywne kanały</span>
              <Channels channels={product.channels} />
            </div>
          </Panel>

          <Panel title="Metryki" subtitle="Ostatnie 30 dni i stan katalogu">
            <MetricRow label="Wyświetlenia" value={formatNumber(product.stats.views)} />
            <MetricRow label="Obserwujący" value={formatNumber(product.stats.watchers)} />
            <MetricRow label="Sprzedane (30 dni)" value={formatNumber(product.stats.sold30d)} />
            <MetricRow label="Egzemplarze" value={product.units.length} />
            <MetricRow label="Dostępne" value={available} accent />
            <MetricRow label="Zarezerwowane" value={reserved} />
          </Panel>

          <Panel
            title="Audyt i synchronizacja"
            subtitle={`Synchronizacja: ${syncEvents.length} · audyt: ${audit.length}`}
            bodyClassName="p-0 sm:p-0"
          >
            <div>
              <div className="flex items-center gap-2 border-b border-ink/6 px-4 py-2">
                <RefreshCw className="size-3 text-steel" />
                <p className="u-label text-[8.5px] text-steel-light">Synchronizacja kanałów</p>
              </div>
              {syncEvents.length === 0 ? (
                <p className="px-4 py-3 text-[11px] text-steel">Brak zdarzeń synchronizacji dla tego produktu.</p>
              ) : (
                <ul className="divide-y divide-ink/5">
                  {syncEvents.map((event) => (
                    <li key={event.id} className="px-4 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Badge tone={SYNC_TONE[event.status]} className="px-1.5 py-0.5 text-[8.5px]">
                            {SYNC_LABEL[event.status]}
                          </Badge>
                          <span className="font-mono text-[8.5px] uppercase tracking-wider text-steel-light">{event.channel}</span>
                        </div>
                        <span className="text-[9px] text-steel-light">{relativeTime(event.at)}</span>
                      </div>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-steel">{event.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-ink/6">
              <div className="flex items-center gap-2 border-b border-ink/6 px-4 py-2">
                <History className="size-3 text-steel" />
                <p className="u-label text-[8.5px] text-steel-light">Audyt</p>
              </div>
              {audit.length === 0 ? (
                <p className="px-4 py-3 text-[11px] text-steel">Brak wpisów audytu dla tego produktu.</p>
              ) : (
                <ul className="divide-y divide-ink/5">
                  {audit.map((entry) => (
                    <li key={entry.id} className="px-4 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10.5px] font-semibold">{entry.action}</p>
                        <span className="text-[9px] text-steel-light">{relativeTime(entry.at)}</span>
                      </div>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-steel">{entry.detail}</p>
                      <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-wider text-steel-light">{entry.actor}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Panel>

          <div className="flex items-start gap-2 rounded-xl border border-ink/8 bg-white/50 px-3.5 py-3 text-[10px] leading-relaxed text-steel">
            <Package className="mt-0.5 size-3.5 shrink-0 text-steel-light" />
            <p>
              Pliki produktu i rezerwacje są zarządzane poza tym ekranem. Dostępność ({available} szt.) liczona jest z
              egzemplarzy magazynowych, a nie z pola opisu.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
