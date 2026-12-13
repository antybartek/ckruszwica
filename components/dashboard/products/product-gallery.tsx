"use client";

import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const src = images[active] ?? images[0] ?? "/products/inne.svg";

  return (
    <div className="space-y-2.5">
      <div className="studio relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={title} className="size-full object-contain p-6" />
        <span className="absolute left-3 top-3 rounded-full border border-ink/10 bg-white/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-steel">
          {images.length > 1 ? `Zdjęcie ${active + 1} / ${images.length}` : "Wizualizacja katalogowa"}
        </span>
        <span className="absolute bottom-3 right-3 rounded-md bg-ink/70 px-2 py-1 font-mono text-[9px] text-paper">
          {title.slice(0, 42)}
        </span>
      </div>

      <div className="flex items-start gap-2 overflow-x-auto">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Pokaż zdjęcie ${index + 1}`}
            aria-pressed={index === active}
            className={cn(
              "size-14 shrink-0 overflow-hidden rounded-xl border bg-paper-2 transition-all",
              index === active ? "border-accent ring-2 ring-accent/20" : "border-ink/10 opacity-75 hover:opacity-100",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" className="size-full object-cover" />
          </button>
        ))}
        {images.length <= 1 && (
          <div className="flex min-h-14 flex-1 items-center gap-2 rounded-xl border border-dashed border-ink/15 bg-white/40 px-3 py-2 text-[10px] leading-snug text-steel">
            <ImageIcon className="size-4 shrink-0 text-steel-light" />
            Wizualizacja katalogowa. Zdjęcia egzemplarza podłączysz w module magazynu.
          </div>
        )}
      </div>
    </div>
  );
}
