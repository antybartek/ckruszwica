"use client";

import { cn } from "@/lib/utils";

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  size = "md",
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200 disabled:opacity-40",
        size === "sm" ? "h-5 w-9 border-transparent" : "h-6 w-11 border-transparent",
        checked ? "bg-ink" : "bg-ink/15",
        className,
      )}
    >
      <span
        className={cn(
          "inline-block rounded-full bg-white shadow-sm transition-transform duration-200",
          size === "sm" ? "size-3.5 translate-x-[3px]" : "size-[18px] translate-x-[3px]",
          checked && (size === "sm" ? "translate-x-[19px]" : "translate-x-[23px]"),
        )}
      />
    </button>
  );
}

export function Progress({ value, className, tone = "accent" }: { value: number; className?: string; tone?: "accent" | "ink" | "success" | "warning" }) {
  const colors = {
    accent: "bg-accent",
    ink: "bg-ink",
    success: "bg-moss",
    warning: "bg-amber",
  };
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.08]", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all duration-500", colors[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton-shimmer relative overflow-hidden rounded-lg bg-ink/[0.07]", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-white/40 px-6 py-14 text-center", className)}>
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-ink/[0.05] text-steel">{icon}</div>}
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {description && <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-steel">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const letters = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper", className)} aria-hidden="true">
      {letters}
    </span>
  );
}
