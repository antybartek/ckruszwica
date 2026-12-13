import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Znak PartsFlow: trzy chevrony = jeden produkt i wiele kanałów.
 * Celowo inny niż tabliczka K w Częściach Kruszwica — to osobna marka SaaS.
 */
export interface PlatformMarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  size?: number;
  variant?: "dark" | "light";
}

export function PlatformMark({ size = 36, variant = "dark", className, ...props }: PlatformMarkProps) {
  const tile = variant === "dark" ? "#070B1A" : "#F3F5FB";
  const line = variant === "dark" ? "#F3F5FB" : "#070B1A";
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      role="img"
      aria-label="PartsFlow"
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    >
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill={tile} />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" fill="none" stroke={variant === "dark" ? "rgba(7,11,26,.12)" : "rgba(243,245,251,.16)"} strokeWidth="1.5" />
      <path d="M9.5 12.5L16.5 20L9.5 27.5" stroke={line} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 12.5L24.5 20L17.5 27.5" stroke={line} strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
      <path d="M25.5 12.5L32.5 20L25.5 27.5" stroke="#C8FF3D" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33.8" cy="20" r="1.8" fill="#C8FF3D" />
    </svg>
  );
}

export function PlatformWordmark({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span
        className={cn(
          "font-display text-[20px] font-semibold tracking-[-0.055em]",
          variant === "dark" ? "text-ink" : "text-paper",
        )}
      >
        Parts<span className={variant === "dark" ? "text-accent" : "text-signal"}>Flow</span>
      </span>
      <span
        className={cn(
          "mt-1 font-mono text-[7px] font-semibold uppercase tracking-[0.22em]",
          variant === "dark" ? "text-steel" : "text-paper/40",
        )}
      >
        Commerce infrastructure
      </span>
    </span>
  );
}
