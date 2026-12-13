import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Download, FileText, Palette, Type, X } from "lucide-react";
import { PlatformCta } from "@/components/platform/chrome";
import { CopyLibrary } from "@/components/platform/copy-library";
import { BRAND_COLORS, POSTERS, TONE_OF_VOICE } from "@/lib/platform/marketing";

export const metadata: Metadata = {
  title: "Materiały promocyjne",
  description:
    "Gotowe grafiki PNG i teksty promocyjne PartsFlow: posty Meta, nagłówki Google, scenariusze TikTok, maile i bannery. Do pobrania i wklejenia.",
  alternates: { canonical: "/platforma/materialy" },
  openGraph: {
    title: "Materiały promocyjne · PartsFlow",
    description: "Siedem grafik i biblioteka tekstów: Meta, Google, TikTok, LinkedIn, e-mail, bannery, case study.",
    images: [{ url: "/marketing/og-platforma.png", width: 1200, height: 628, alt: "PartsFlow — materiały promocyjne" }],
  },
};

export default function MaterialsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8 bg-ink py-14 text-paper md:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 top-0 size-[420px] rounded-full bg-accent/10 blur-[110px]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <Link href="/platforma" className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40 hover:text-paper/70">
            <ArrowLeft className="size-3" aria-hidden="true" />
            Platforma
          </Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="u-eyebrow mb-4 flex items-center gap-2 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                MEDIA KIT / GOTOWE DO PUBLIKACJI
              </p>
              <h1 className="text-[clamp(2.6rem,5.4vw,4.6rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                Teksty i grafiki,
                <br />
                <span className="text-accent">które mówią konkretem.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-paper/55">
                Siedem grafik PNG w formatach feed, story i OG. Do tego biblioteka tekstów: Meta Ads, Google, TikTok,
                LinkedIn, e-mail i bannery. Wszystko w jednym tonie — bez „rewolucyjnych AI”.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <PlatformCta href="/marketing/promo-teksty.md" variant="light" size="md" icon>
                  Pobierz teksty (.md)
                </PlatformCta>
                <PlatformCta href="#grafiki" variant="ghostDark" size="md">
                  Zobacz grafiki
                </PlatformCta>
              </div>
            </div>

            <div className="flex items-end gap-2">
              {POSTERS.slice(0, 3).map((poster, index) => (
                <div
                  key={poster.id}
                  className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]"
                  style={{ width: index === 0 ? "38%" : index === 1 ? "32%" : "24%" }}
                >
                  <img
                    src={poster.file}
                    alt={poster.title}
                    className="w-full object-cover"
                    style={{ aspectRatio: `${poster.width} / ${poster.height}` }}
                  />
                  <p className="truncate px-2 py-1.5 font-mono text-[7px] uppercase tracking-[0.08em] text-paper/40">{poster.ratio}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="grafiki" className="scroll-mt-24 bg-paper py-16 text-ink md:py-20">
        <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="u-eyebrow mb-3 flex items-center gap-2 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                GRAFIKI / 7 PLIKÓW
              </p>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[0.98] tracking-[-0.045em]">Feed, story i OG.</h2>
              <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-steel">Pobierz PNG i wrzuć do Meta, Instagrama, LinkedIna albo na stronę. Bez warunków licencyjnych w demo.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 px-3 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">
              <Download className="size-3" aria-hidden="true" />
              PNG · 1080 px+
            </span>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POSTERS.map((poster) => (
              <article key={poster.id} className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/65">
                <div className="flex aspect-[4/5] items-center justify-center bg-[#E4E7F3] p-3">
                  <img src={poster.file} alt={poster.title} className="max-h-full max-w-full rounded-md border border-ink/10 object-contain shadow-[0_16px_40px_-24px_rgba(11,14,18,.45)] transition-transform duration-500 group-hover:scale-[1.015]" />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-steel">{poster.ratio} · {poster.width}×{poster.height}</span>
                    <a href={poster.file} download className="inline-flex h-7 items-center gap-1 rounded-full bg-ink px-2.5 text-[9.5px] font-semibold text-paper hover:bg-ink-2">
                      <Download className="size-2.5" aria-hidden="true" />
                      Pobierz
                    </a>
                  </div>
                  <h3 className="mt-2 font-display text-[16px] font-semibold leading-tight tracking-[-0.03em]">{poster.title}</h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-steel">{poster.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink/8 bg-paper-2 py-16 text-ink md:py-20">
        <div className="mx-auto grid w-full max-w-[1480px] gap-4 px-5 md:px-8 lg:grid-cols-3 xl:px-12">
          <div className="rounded-2xl border border-ink/10 bg-white/65 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
              <Palette className="size-3.5 text-accent" aria-hidden="true" />
              Kolory
            </p>
            <div className="mt-3 space-y-2">
              {BRAND_COLORS.map((color) => (
                <div key={color.hex} className="flex items-center gap-2.5">
                  <span className="size-7 shrink-0 rounded-md border border-ink/10" style={{ backgroundColor: color.hex }} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-semibold">{color.name}</span>
                    <span className="block font-mono text-[8px] uppercase tracking-[0.06em] text-steel">{color.role}</span>
                  </span>
                  <span className="font-mono text-[8.5px] text-steel">{color.hex}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white/65 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
              <Type className="size-3.5 text-accent" aria-hidden="true" />
              Typografia
            </p>
            <div className="mt-3 space-y-3">
              <div>
                <p className="font-display text-[26px] font-semibold leading-none tracking-[-0.05em]">Bricolage Grotesque</p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Nagłówki · 600 · tracking −0.06em</p>
              </div>
              <div>
                <p className="font-sans text-[20px] font-medium leading-none">Instrument Sans</p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Treść · 400–600</p>
              </div>
              <div>
                <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.14em]">IBM Plex Mono</p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Etykiety, OEM, ceny, statusy</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white/65 p-5">
            <p className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
              <FileText className="size-3.5 text-accent" aria-hidden="true" />
              Ton głosu
            </p>
            <ul className="mt-3 space-y-1.5">
              {TONE_OF_VOICE.yes.map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-[10px] leading-snug text-ink/75">
                  <Check className="mt-0.5 size-3 shrink-0 text-moss" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <ul className="mt-2 space-y-1.5">
              {TONE_OF_VOICE.no.map((item) => (
                <li key={item} className="flex items-start gap-1.5 text-[10px] leading-snug text-steel">
                  <X className="mt-0.5 size-3 shrink-0 text-rust" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 text-ink md:py-20">
        <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="u-eyebrow mb-3 flex items-center gap-2 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                TEKSTY / BIBLIOTEKA
              </p>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[0.98] tracking-[-0.045em]">Skopiuj. Wklej. Opublikuj.</h2>
              <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-steel">Każdy tekst jest gotowy do użycia. Liczniki znaków pilnują limitów Google.</p>
            </div>
            <Link href="/platforma/start" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-[11.5px] font-semibold text-paper">
              Zamów wdrożenie
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-7">
            <CopyLibrary />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/8 bg-ink py-14 text-paper">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-5 px-5 md:px-8 xl:px-12">
          <div>
            <p className="font-display text-[24px] font-semibold tracking-[-0.04em]">Brakuje Ci formatu?</p>
            <p className="mt-1 text-[12px] text-paper/50">Dorobimy grafikę pod Twoją kampanię. Napisz na hello@partsflow.pl.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/marketing/promo-teksty.md" download className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[11.5px] font-semibold text-paper/80 hover:border-white/35 hover:text-paper">
              <Download className="size-3.5" aria-hidden="true" />
              Teksty .md
            </a>
            <Link href="/platforma" className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[11.5px] font-semibold text-white">
              Wróć na platformę
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
