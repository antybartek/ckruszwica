"use client";

import { BarChart } from "@/components/dashboard/charts";
import { formatPLN } from "@/lib/utils";

export function SalesBarChart({
  data,
  height = 190,
  className,
}: {
  data: { label: string; value: number }[];
  height?: number;
  className?: string;
}) {
  return (
    <BarChart
      data={data}
      height={height}
      className={className}
      valueFormatter={(value) => formatPLN(value)}
    />
  );
}
