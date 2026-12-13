"use client";

import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/8 bg-white">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt={alt} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-steel-light">
            <PackageSearch className="size-12" aria-hidden="true" />
          </div>
        )}
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] text-paper">
            {active + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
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
    </div>
  );
}
