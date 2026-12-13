import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReviewCard({
  quote,
  name,
  city,
  car,
  rating,
  className,
}: {
  quote: string;
  name: string;
  city: string;
  car: string;
  rating: number;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col rounded-2xl border border-ink/8 bg-white/75 p-6 md:p-7",
        className,
      )}
    >
      <div
        className="flex items-center gap-0.5"
        role="img"
        aria-label={`Ocena ${rating} na 5`}
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn("size-3.5", index < rating ? "fill-accent text-accent" : "fill-ink/10 text-ink/10")}
            aria-hidden="true"
          />
        ))}
      </div>
      <blockquote className="mt-5 flex-1 text-[13.5px] leading-relaxed text-ink/85">„{quote}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/8 pt-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-display text-[12px] font-semibold text-paper">
          {name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold leading-tight text-ink">
            {name} <span className="font-normal text-steel">• {city}</span>
          </p>
          <p className="mt-0.5 truncate font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">{car}</p>
        </div>
      </figcaption>
    </figure>
  );
}
