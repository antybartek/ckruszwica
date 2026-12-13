import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "dark" | "outline" | "paper";

const tones: Record<Tone, string> = {
  neutral: "bg-ink/[0.06] text-steel",
  accent: "bg-accent-soft text-accent-dark",
  success: "bg-moss-soft text-moss",
  warning: "bg-amber-soft text-amber",
  danger: "bg-rust-soft text-rust",
  info: "bg-ocean-soft text-ocean",
  dark: "bg-ink text-paper",
  outline: "border border-ink/15 text-ink",
  paper: "bg-paper text-ink",
};

export function Badge({
  tone = "neutral",
  className,
  children,
  dot = false,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] leading-none",
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
      {children}
    </span>
  );
}
