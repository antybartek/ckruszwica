import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type AttentionTone = "danger" | "warning" | "info";

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  href: string;
  cta: string;
  tone: AttentionTone;
  icon: ReactNode;
}

const TONE_STYLES: Record<AttentionTone, { icon: string; dot: string }> = {
  danger: { icon: "bg-rust-soft text-rust", dot: "bg-rust" },
  warning: { icon: "bg-amber-soft text-amber", dot: "bg-amber" },
  info: { icon: "bg-ocean-soft text-ocean", dot: "bg-ocean" },
};

export function AttentionList({ items }: { items: AttentionItem[] }) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink/12 bg-white/40 px-4 py-10 text-center">
        <p className="text-[13px] font-semibold text-ink">Brak pilnych zadań</p>
        <p className="mt-1 text-[11.5px] text-steel">Wszystkie produkty, rezerwacje i synchronizacje są pod kontrolą.</p>
      </div>
    );
  }

  return (
    <ul className="-mx-2 divide-y divide-ink/5">
      {items.map((item) => {
        const tone = TONE_STYLES[item.tone];
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              className="group flex items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-ink/[0.025]"
            >
              <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", tone.icon)}>{item.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className={cn("size-1.5 shrink-0 rounded-full", tone.dot)} aria-hidden="true" />
                  <span className="truncate text-[12.5px] font-semibold text-ink">{item.title}</span>
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-steel">{item.detail}</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-accent-dark">
                  {item.cta}
                  <ChevronRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
