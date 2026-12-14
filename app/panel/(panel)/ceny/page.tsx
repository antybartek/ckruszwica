import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowDownRight,
  BadgePercent,
  CalendarDays,
  Percent,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { InlineAlert, KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getDb, availableCount } from "@/lib/db";
import { priceGuardrails } from "@/lib/ai/pricing";
import { money, percent } from "@/components/dashboard/ops/format";
import { PricingWorkbench, type PricingRow } from "@/components/dashboard/ops/pricing-workbench";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ceny i marże",
  description: "Reguły cenowe, analizy konkurencji i rekomendacje Pricing AI z egzekwowaniem limitów.",
};

export default function PricingPage() {
  const db = getDb();
  const activeProducts = db.products.filter((product) => product.status === "active");
  const guardrails = priceGuardrails();

  const rows: PricingRow[] = activeProducts.map((product) => {
    const analysis = db.pricing.find((entry) => entry.productId === product.id);
    const cost =
      product.units.find((unit) => unit.status === "available")?.cost ??
      product.units[0]?.cost ??
      Math.round(product.price * 0.52);
    const prices = analysis?.market.map((offer) => offer.price).sort((a, b) => a - b) ?? [];
    const median = prices.length
      ? prices[Math.floor(prices.length / 2)]
      : Math.round(product.price * 0.97);
    return {
      id: product.id,
      sku: product.sku,
      title: product.shortTitle,
      image: product.images[0],
      price: product.price,
      available: availableCount(product),
      grade: product.conditionGrade,
      cost,
      analysis: analysis
        ? {
            suggestedPrice: analysis.suggestedPrice,
            minPrice: analysis.minPrice,
            marginPercent: analysis.marginPercent,
            confidence: analysis.confidence,
            rationale: analysis.rationale,
            source: analysis.source ?? "rules",
            updatedAt: analysis.updatedAt,
            median,
            offers: analysis.market,
          }
        : null,
    };
  });

  const analyzed = rows.filter((row) => row.analysis);
  const averageMargin = analyzed.length
    ? Math.round(analyzed.reduce((sum, row) => sum + (row.analysis?.marginPercent ?? 0), 0) / analyzed.length)
    : 0;
  const needsChange = analyzed.filter((row) => row.analysis && row.analysis.suggestedPrice !== row.price);
  const potentialRevenue = analyzed.reduce((sum, row) => sum + (row.analysis?.suggestedPrice ?? 0) * row.available, 0);
  const currentRevenue = analyzed.reduce((sum, row) => sum + row.price * row.available, 0);
  const offersCount = analyzed.reduce((sum, row) => sum + (row.analysis?.offers.length ?? 0), 0);
  const revenueDelta = potentialRevenue - currentRevenue;

  const ruleIcons = [Percent, ArrowDownRight, Wallet, Truck, CalendarDays];
  const ruleValues = db.priceRules.map((rule, index) => ({
    ...rule,
    icon: ruleIcons[index % ruleIcons.length],
    display: rule.unit === "percent" ? percent(rule.value) : rule.unit === "pln" ? money(rule.value) : `${rule.value} dni`,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Pricing AI"
        title="Ceny i marże"
        description="Agent analizuje oferty konkurencji i proponuje cenę. Silnik reguł przycina rekomendację, panel blokuje zejście poniżej ceny minimalnej, a każda zmiana trafia do audytu."
        actions={
          <>
            <Link href="/panel/magazyn" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <Wallet className="size-3.5" />
              Magazyn
            </Link>
            <Link href="/panel/agenci" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Sparkles className="size-3.5" />
              Pricing AI
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Średnia marża"
          value={percent(averageMargin)}
          icon={<TrendingUp className="size-4" />}
          footnote={`z ${analyzed.length} analiz cenowych`}
        />
        <KpiCard
          label="Produkty z rekomendacją"
          value={analyzed.length}
          icon={<BadgePercent className="size-4" />}
          footnote={
            needsChange.length > 0
              ? `${needsChange.length} wymaga zmiany ceny`
              : "rekomendacje równe obecnym cenom"
          }
          tone={needsChange.length > 0 ? "accent" : "default"}
        />
        <KpiCard
          label="Potencjalny przychód"
          value={money(potentialRevenue)}
          icon={<Wallet className="size-4" />}
          footnote={
            revenueDelta === 0
              ? "przy obecnych stanach i rekomendacjach"
              : `${revenueDelta > 0 ? "+" : "−"}${money(Math.abs(revenueDelta))} względem obecnego cennika`
          }
          tone="dark"
        />
        <KpiCard
          label="Przeanalizowane oferty"
          value={offersCount}
          icon={<Sparkles className="size-4" />}
          footnote={`w ${analyzed.length} analizach konkurencji`}
        />
      </div>

      <div className="mb-4">
        <Panel
          title="Reguły cenowe właściciela"
          subtitle="Aktywne limity z db.priceRules — zgodne z progami, których pilnuje silnik rekomendacji"
          action={<Badge tone="success">{ruleValues.filter((rule) => rule.active).length} aktywnych</Badge>}
        >
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
            {ruleValues.map((rule) => {
              const Icon = rule.icon;
              return (
                <div key={rule.id} className="rounded-xl border border-ink/8 bg-paper/40 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="grid size-7 place-items-center rounded-lg bg-white text-steel">
                      <Icon className="size-3.5" />
                    </span>
                    <span
                      className={`font-mono text-[8.5px] font-bold uppercase tracking-[0.1em] ${rule.active ? "text-moss" : "text-steel-light"}`}
                    >
                      {rule.active ? "aktywna" : "wyłączona"}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-[16px] font-semibold leading-none tabular-nums">{rule.display}</p>
                  <p className="mt-1 text-[10px] leading-snug text-steel">{rule.label}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-3 grid gap-2 border-t border-ink/6 pt-3 sm:grid-cols-3">
            <Guardrail label="Minimalna marża" value={percent(guardrails.minMarginPercent)} />
            <Guardrail label="Maks. obniżka od mediany" value={percent(guardrails.maxUndercutPercent)} />
            <Guardrail label="Limit zmian na produkt" value={`${guardrails.maxChangesPer24h} / 24 h`} />
          </div>
          <p className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-steel">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" />
            {guardrails.note}
          </p>
        </Panel>
      </div>

      <div className="mb-4">
        <InlineAlert tone="info" title="AI rekomenduje, backend egzekwuje">
          Rekomendacja wychodzi z silnika reguł lub DeepSeek, ale zawsze jest przycinana do przedziału ceny minimalnej i
          maksymalnej. Zastosowanie ceny to osobna akcja <span className="font-mono text-[11px]">POST /api/products/[id]/price</span>{" "}
          — zapisuje nową cenę i wpis w audycie. Panel nie pozwala zastosować ceny poniżej wyliczonego minimum.
        </InlineAlert>
      </div>

      <Panel
        title="Analizy cenowe"
        subtitle="Mediana rynku, rekomendacja i marża dla aktywnych produktów"
        action={<span className="font-mono text-[10px] uppercase tracking-[0.12em] text-steel">{activeProducts.length} aktywnych produktów</span>}
      >
        <PricingWorkbench rows={rows} />
      </Panel>

      <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
        Zapytania: POST /api/ai/pricing · zapis: /api/ai/pricing/save · zmiana ceny: /api/products/[id]/price
      </p>
    </div>
  );
}

function Guardrail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-ink/8 bg-white/70 px-2.5 py-2">
      <span className="text-[10.5px] text-steel">{label}</span>
      <span className="font-mono text-[11px] font-semibold tabular-nums">{value}</span>
    </div>
  );
}
