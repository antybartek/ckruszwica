import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-2xl border border-ink/8 bg-white/80 shadow-[0_1px_2px_rgba(11,14,18,.03)]", className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-start justify-between gap-4 border-b border-ink/6 px-5 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-5 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  action,
  className,
  dark,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={cn("u-eyebrow mb-3 flex items-center gap-2", dark ? "text-paper/50" : "text-steel")}>
            <span className="inline-block h-px w-6 bg-accent" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2 className={cn("text-[clamp(1.7rem,3vw,2.6rem)] font-semibold leading-[1.05]", dark ? "text-paper" : "text-ink")}>
          {title}
        </h2>
        {description && <p className={cn("mt-3 max-w-xl text-sm leading-relaxed", dark ? "text-paper/60" : "text-steel")}>{description}</p>}
      </div>
      {action}
    </div>
  );
}
