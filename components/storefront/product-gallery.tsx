"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minus, PackageSearch, Plus, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const drag = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);

  const count = images.length;
  const current = images[active];

  const next = useCallback(() => setActive((index) => (count ? (index + 1) % count : 0)), [count]);
  const prev = useCallback(() => setActive((index) => (count ? (index - 1 + count) % count : 0)), [count]);

  const reset = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const changeZoom = useCallback((target: number) => {
    const value = clamp(target, MIN_ZOOM, MAX_ZOOM);
    setZoom(value);
    if (value === 1) setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    reset();
  }, [active, reset]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "+" || event.key === "=") changeZoom(zoom + 0.5);
      if (event.key === "-") changeZoom(zoom - 0.5);
      if (event.key === "0") reset();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, next, prev, changeZoom, reset, zoom]);

  // Zoom kółkiem myszy / trackpadem — do punktu pod kursorem.
  useEffect(() => {
    const node = overlayRef.current;
    if (!open || !node) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      const cx = event.clientX - rect.left - rect.width / 2;
      const cy = event.clientY - rect.top - rect.height / 2;
      const factor = Math.exp(-event.deltaY * 0.0015);
      const nextZoom = clamp(zoom * factor, MIN_ZOOM, MAX_ZOOM);
      const ratio = nextZoom / zoom;
      setPan((current) => ({
        x: cx - (cx - current.x) * ratio,
        y: cy - (cy - current.y) * ratio,
      }));
      setZoom(nextZoom);
      if (nextZoom === 1) setPan({ x: 0, y: 0 });
    };

    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [open, zoom]);

  const onPointerDown = (event: React.PointerEvent) => {
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      drag.current = null;
      return;
    }
    setDragging(zoom > 1);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const nextZoom = clamp(pinch.current.zoom * (distance / Math.max(pinch.current.distance, 1)), MIN_ZOOM, MAX_ZOOM);
      setZoom(nextZoom);
      if (nextZoom === 1) setPan({ x: 0, y: 0 });
      return;
    }

    if (drag.current && zoom > 1) {
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.current.moved = true;
      setPan({ x: drag.current.panX + dx, y: drag.current.panY + dy });
    } else if (drag.current) {
      const dx = event.clientX - drag.current.x;
      if (Math.abs(dx) > 10) drag.current.moved = true;
    }
  };

  const onPointerUp = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;

    const state = drag.current;
    drag.current = null;
    setDragging(false);
    if (!state) return;

    // Swipe (bez zoomu) przełącza zdjęcia; przy powiększeniu przesuwamy kadr.
    if (!state.moved) return;
    if (zoom === 1) {
      const delta = event.clientX - state.x;
      if (Math.abs(delta) >= 45) {
        if (delta < 0) next();
        else prev();
      }
    }
  };

  const onDoubleClick = () => {
    if (zoom > 1) reset();
    else changeZoom(2.5);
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
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria: ${alt}`}
          className="fixed inset-0 z-[120] flex touch-none flex-col bg-ink/95 backdrop-blur-sm"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={onDoubleClick}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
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

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-3 pb-2 sm:px-14">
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
              draggable={false}
              onClick={(event) => event.stopPropagation()}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transition: dragging ? "none" : "transform 120ms ease-out",
                cursor: zoom > 1 ? "grab" : "zoom-in",
              }}
              className="max-h-[74vh] w-auto max-w-full select-none rounded-lg object-contain"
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

            <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 text-center text-[10.5px] text-paper/45">
              Kółko myszy / dwa palce = powiększenie · dwuklik = 250% · przy zoomie przeciągaj, aby przesuwać
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pb-4">
            <button
              type="button"
              onClick={() => changeZoom(zoom - 0.5)}
              aria-label="Pomniejsz"
              disabled={zoom <= MIN_ZOOM}
              className="grid size-10 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/20 disabled:opacity-30"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-[4.5rem] text-center font-mono text-[11px] text-paper/70">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => changeZoom(zoom + 0.5)}
              aria-label="Powiększ"
              disabled={zoom >= MAX_ZOOM}
              className="grid size-10 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/20 disabled:opacity-30"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={reset}
              aria-label="Przywróć rozmiar"
              className="grid size-10 place-items-center rounded-full bg-white/10 text-paper transition hover:bg-white/20"
            >
              <Maximize2 className="size-4" aria-hidden="true" />
            </button>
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
