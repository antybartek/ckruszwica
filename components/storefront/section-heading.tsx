import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  dark = false,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6 md:gap-10", className)}>
      <div className="max-w-3xl">
        {eyebrow && (
          <p className={cn("u-eyebrow mb-4 flex items-center gap-2.5", dark ? "text-paper/45" : "text-steel")}>
            <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "text-[clamp(1.85rem,3.6vw,3.15rem)] font-semibold leading-[1.02] tracking-[-0.045em]",
            dark ? "text-paper" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn("mt-4 max-w-xl text-[13.5px] leading-relaxed md:text-sm", dark ? "text-paper/55" : "text-steel")}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
