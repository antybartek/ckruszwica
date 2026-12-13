"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Tabs({
  tabs,
  value,
  onChange,
  className,
  size = "md",
}: {
  tabs: { id: string; label: string; count?: number; icon?: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={cn("flex gap-1 overflow-x-auto rounded-full bg-ink/[0.045] p-1 no-scrollbar", className)} role="tablist">
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full font-semibold transition-all",
              size === "sm" ? "h-8 px-3 text-[12px]" : "h-9 px-4 text-[12.5px]",
              active ? "bg-white text-ink shadow-sm" : "text-steel hover:text-ink",
            )}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] tabular-nums", active ? "bg-ink/[0.07] text-ink" : "bg-ink/[0.05] text-steel")}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented({
  options,
  value,
  onChange,
  className,
}: {
  options: { id: string; label: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-xl border border-ink/10 bg-white/60 p-1", className)}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          className={cn(
            "flex-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors",
            value === option.id ? "bg-ink text-paper shadow-sm" : "text-steel hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
