import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline" | "ghost" | "soft" | "light" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-45 select-none active:scale-[.985]";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-white shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_10px_24px_-12px_rgba(255,77,20,.8)] hover:bg-accent-dark",
  dark: "bg-ink text-paper hover:bg-ink-2 shadow-[0_1px_0_rgba(255,255,255,.12)_inset]",
  outline: "border border-ink/15 bg-transparent text-ink hover:border-ink/30 hover:bg-ink/[0.035]",
  ghost: "text-ink hover:bg-ink/[0.055]",
  soft: "bg-paper-2 text-ink hover:bg-paper-3",
  light: "bg-paper text-ink hover:bg-white",
  danger: "bg-rust text-white hover:bg-[#9f2f1c]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[12.5px]",
  md: "h-11 px-5 text-[13.5px]",
  lg: "h-[52px] px-7 text-[15px]",
  icon: "size-11 p-0",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={buttonStyles({ variant, size, className })} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
