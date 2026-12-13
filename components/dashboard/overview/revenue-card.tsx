"use client";

import { useMemo, useState } from "react";
import { BarChart } from "@/components/dashboard/charts";
import { Panel } from "@/components/dashboard/ui";
import { Segmented } from "@/components/ui/tabs";
import { formatPLN } from "@/lib/utils";

export interface RevenuePoint {
  label: string;
  value: number;
  fullLabel?: string;
}

export interface RevenueSeries {
  points: RevenuePoint[];
  orders: number;
  paidOrders: number;
}

export function RevenueCard({
  series14,
  series30,
  className,
}: {
  series14: RevenueSeries;
  series30: RevenueSeries;
  className?: string;
}) {
  const [range, setRange] = useState<"14" | "30">("14");
  const series = range === "14" ? series14 : series30;

  const summary = useMemo(() => {
    const total = series.points.reduce((sum, point) => sum + point.value, 0);
    const best = series.points.reduce(
      (current, point) => (point.value > current.value ? point : current),
      series.points[0] ?? { label: "—", value: 0 },
    );
    return {
      total,
      average: series.points.length ? total / series.points.length : 0,
      best,
    };
  }, [series]);

  return (
    <Panel
      title="Przychód"
      subtitle="Tylko zamówienia opłacone — bez anulowanych i zwrotów"
      className={className}
      action={
        <Segmented
          options={[
            { id: "14", label: "14 dni" },
            { id: "30", label: "30 dni" },
          ]}
          value={range}
          onChange={(value) => setRange(value === "30" ? "30" : "14")}
          className="min-w-[148px]"
        />
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="u-label text-steel">Suma w okresie</p>
          <p className="mt-1.5 font-display text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
            {formatPLN(summary.total)}
          </p>
        </div>
        <p className="text-right text-[11px] leading-relaxed text-steel">
          {series.orders} zamówień w okresie
          <br />
          <span className="text-steel-light">{series.paidOrders} opłaconych</span>
        </p>
      </div>

      <BarChart
        data={series.points.map((point) => ({ label: point.label, value: point.value }))}
        height={186}
        className="mt-5"
        valueFormatter={(value) => formatPLN(value)}
      />

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/6 pt-3.5 sm:grid-cols-3">
        <Summary label="Najlepszy dzień" value={summary.best.fullLabel ?? summary.best.label} hint={formatPLN(summary.best.value)} />
        <Summary label="Średnio / dzień" value={formatPLN(summary.average)} hint="wartość opłaconych zamówień" />
        <Summary
          label="Średnia wartość zamówienia"
          value={formatPLN(series.paidOrders ? summary.total / series.paidOrders : 0)}
          hint={`${series.paidOrders} opłaconych`}
          className="col-span-2 sm:col-span-1"
        />
      </div>
    </Panel>
  );
}

function Summary({ label, value, hint, className }: { label: string; value: string; hint: string; className?: string }) {
  return (
    <div className={className}>
      <p className="u-label text-[8.5px] text-steel-light">{label}</p>
      <p className="mt-1 text-[13px] font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-steel-light">{hint}</p>
    </div>
  );
}
