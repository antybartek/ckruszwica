"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, PackageSearch, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const swipeStart = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const count = images.length;
  const current = images[active];

  const next = useCallback(() => setActive((index) => (count ? (index + 1) % count : 0)), [count]);
  const prev = useCallback(() => setActive((index) => (count ? (index - 1 + count) % count : 0)), [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, next, prev]);

  const onTouchStart = (event: React.TouchEvent) => {
    swipeStart.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (swipeStart.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta < 0) next();
    else prev();
  };

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/8 bg-white">
        {current ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Powiększ zdjęcie"
            className="group h-full w-full cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current} alt={alt} className="h-full w-full object-contain" />
            <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1.5 text-[10.5px] font-medium text-paper opacity-0 backdrop-blur transition group-hover:opacity-100">
              <ZoomIn className="size-3.5" aria-hidden="true" /> Powiększ
            </span>
          </button>
        ) : (
          <div className="flex h-full items-center justify-center text-steel-light">
            <PackageSearch className="size-12" aria-hidden="true" />
          </div>
        )}
        {count > 1 && (
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] text-paper">
            {active + 1} / {count}
          </span>
        )}
      </div>

      {count > 1 && (
        <div className="mt-2.5 grid grid-cols-5 gap-2">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Zdjęcie ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "overflow-hidden rounded-lg border bg-white transition",
                index === active ? "border-ink ring-1 ring-ink" : "border-ink/10 hover:border-ink/30",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="aspect-square h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria: ${alt}`}
          className="fixed inset-0 z-[120] flex flex-col bg-ink/95 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="flex items-center justify-between px-4 py-3 text-paper/70">
            <span className="font-mono text-[11px]">
              {active + 1} / {count}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Zamknij"
              className="grid size-10 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/20"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-3 pb-6 sm:px-14">
            {count > 1 && (
              <button
                type="button"
                onClick={prev}
                aria-label="Poprzednie zdjęcie"
                className="absolute left-2 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/25 sm:left-5"
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current}
              alt={alt}
              className="max-h-[76vh] w-auto max-w-full rounded-lg object-contain"
            />

            {count > 1 && (
              <button
                type="button"
                onClick={next}
                aria-label="Następne zdjęcie"
                className="absolute right-2 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/25 sm:right-5"
              >
                <ChevronRight className="size-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {count > 1 && (
            <div className="flex gap-2 overflow-x-auto px-4 pb-4">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Zdjęcie ${index + 1}`}
                  className={cn(
                    "h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-white",
                    index === active ? "border-paper" : "border-white/20 opacity-60 hover:opacity-100",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
