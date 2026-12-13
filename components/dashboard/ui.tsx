import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline } from "./charts";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="u-label mb-2 flex items-center gap-2 text-steel">
          <span className="h-px w-5 bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>}
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.04em] sm:text-[30px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-steel">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  change,
  changeLabel,
  icon,
  sparkline,
  footnote,
  tone = "default",
  href,
}: {
  label: string;
  value: ReactNode;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  sparkline?: number[];
  footnote?: string;
  tone?: "default" | "accent" | "dark";
  href?: string;
}) {
  const positive = (change ?? 0) >= 0;
  const content = (
    <div
      className={cn(
        "group relative h-full overflow-hidden rounded-2xl border p-4 transition-all sm:p-5",
        tone === "dark"
          ? "border-ink bg-ink text-paper"
          : tone === "accent"
            ? "border-accent/20 bg-accent-soft/60"
            : "border-ink/8 bg-white/80 hover:border-ink/15 hover:shadow-soft",
        href && "hover:-translate-y-0.5",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cn("text-[11.5px] font-medium", tone === "dark" ? "text-paper/55" : "text-steel")}>{label}</p>
        {icon && (
          <span
            className={cn(
              "grid size-8 place-items-center rounded-xl",
              tone === "dark" ? "bg-white/10 text-paper/80" : tone === "accent" ? "bg-white/80 text-accent-dark" : "bg-ink/[0.045] text-steel",
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p className={cn("mt-2.5 font-display text-[27px] font-semibold leading-none tracking-[-0.04em] tabular-nums", tone === "dark" ? "text-paper" : "text-ink")}>
        {value}
      </p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          {change !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold",
                tone === "dark"
                  ? "bg-white/10 text-paper/70"
                  : positive
                    ? "bg-moss-soft text-moss"
                    : "bg-rust-soft text-rust",
              )}
            >
              {positive ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {positive ? "+" : ""}
              {change}%
            </span>
          )}
          {changeLabel && <span className={cn("ml-1.5 text-[10px]", tone === "dark" ? "text-paper/40" : "text-steel-light")}>{changeLabel}</span>}
          {footnote && <p className={cn("mt-1.5 max-w-[15rem] text-[10.5px] leading-snug", tone === "dark" ? "text-paper/40" : "text-steel")}>{footnote}</p>}
        </div>
        {sparkline && <Sparkline data={sparkline} className="h-8 w-20 shrink-0" stroke={tone === "dark" ? "#C8F05A" : "#FF4D14"} />}
      </div>
    </div>
  );
  return href ? <Link href={href} className="block h-full">{content}</Link> : content;
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
  padded = true,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-ink/8 bg-white/80", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/6 px-4 py-3.5 sm:px-5">
          <div>
            {title && <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[11px] text-steel">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={cn(padded && "p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Thumb({
  src,
  alt,
  className,
  size = "md",
}: {
  src: string;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "size-9 rounded-lg", md: "size-12 rounded-xl", lg: "size-16 rounded-xl" };
  return (
    <span className={cn("relative inline-block shrink-0 overflow-hidden border border-ink/8 bg-paper-2", sizes[size], className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="size-full object-cover" loading="lazy" />
    </span>
  );
}

export function MetricRow({ label, value, accent }: { label: string; value: ReactNode; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink/5 py-2 text-[12px] last:border-0">
      <span className="text-steel">{label}</span>
      <span className={cn("font-semibold tabular-nums", accent ? "text-accent" : "text-ink")}>{value}</span>
    </div>
  );
}

export function InlineAlert({
  tone = "warning",
  title,
  children,
  action,
}: {
  tone?: "warning" | "info" | "danger" | "success";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const styles = {
    warning: "border-amber/25 bg-amber-soft/60 text-amber",
    info: "border-ocean/20 bg-ocean-soft/50 text-ocean",
    danger: "border-rust/20 bg-rust-soft/50 text-rust",
    success: "border-moss/20 bg-moss-soft/50 text-moss",
  };
  return (
    <div className={cn("flex flex-wrap items-start gap-3 rounded-xl border px-3.5 py-3", styles[tone])}>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold">{title}</p>
        {children && <div className="mt-1 text-[11.5px] leading-relaxed opacity-80">{children}</div>}
      </div>
      {action}
    </div>
  );
}
