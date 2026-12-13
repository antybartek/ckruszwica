"use client";

import { useState } from "react";
import { Check, Copy, Download, FileText } from "lucide-react";
import { COPY_GROUPS } from "@/lib/platform/marketing";
import { cn } from "@/lib/utils";

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function CopyLibrary() {
  const [active, setActive] = useState(COPY_GROUPS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const group = COPY_GROUPS.find((item) => item.id === active) ?? COPY_GROUPS[0];

  const copy = async (id: string, text: string) => {
    const ok = await writeClipboard(text);
    if (!ok) return;
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Grupy tekstów">
          {COPY_GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active === item.id}
              onClick={() => setActive(item.id)}
              className={cn(
                "h-9 rounded-full border px-3.5 text-[11px] font-semibold transition-colors",
                active === item.id ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white/50 text-steel hover:border-ink/30 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <a
          href="/marketing/promo-teksty.md"
          download
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink/35 hover:bg-ink/[0.04]"
        >
          <Download className="size-3.5" aria-hidden="true" />
          Pobierz wszystkie (.md)
        </a>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-ink/[0.04] px-4 py-3">
        <FileText className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <p className="text-[11.5px] leading-relaxed text-steel">
          <span className="font-semibold text-ink">{group.label}:</span> {group.description}
        </p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {group.items.map((item) => {
          const overLimit = item.limit ? item.body.length > item.limit : false;
          return (
            <article key={item.id} className="flex flex-col rounded-2xl border border-ink/10 bg-white/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[12.5px] font-semibold text-ink">{item.title}</h3>
                  {item.meta && <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-steel">{item.meta}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => copy(item.id, item.body)}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[10px] font-semibold transition-colors",
                    copiedId === item.id ? "bg-moss text-white" : "bg-ink text-paper hover:bg-ink-2",
                  )}
                >
                  {copiedId === item.id ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
                  {copiedId === item.id ? "Skopiowano" : "Kopiuj"}
                </button>
              </div>

              <p className={cn("mt-3 flex-1 whitespace-pre-line text-[11.5px] leading-relaxed text-ink/80", item.body.length > 650 && "max-h-[360px] overflow-y-auto scrollbar-thin pr-1")}>
                {item.body}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-ink/6 pt-2">
                <span className="font-mono text-[8.5px] text-steel">{item.body.length} znaków</span>
                {item.limit && (
                  <span className={cn("font-mono text-[8.5px] font-semibold", overLimit ? "text-rust" : "text-moss")}>
                    limit {item.limit} · {overLimit ? `+${item.body.length - item.limit}` : "OK"}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
