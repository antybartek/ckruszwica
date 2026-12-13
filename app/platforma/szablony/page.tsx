import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, MousePointerClick, Palette, Smartphone } from "lucide-react";
import { PlatformCta } from "@/components/platform/chrome";
import { TemplateGallery, TemplateTrust } from "@/components/platform/template-gallery";
import { themeById } from "@/lib/platform/templates";

export const metadata: Metadata = {
  title: "Szablony sklepu",
  description:
    "Dwanaście gotowych szablonów sklepu dla sprzedawców części: edytorskie, katalogowe, marketplace, butikowe i techniczne. Każdy edytowalny bez kodu, z podglądem na żywo.",
  alternates: { canonical: "/platforma/szablony" },
  openGraph: {
    title: "Szablony sklepu · PartsFlow",
    description: "Dwanaście kierunków wizualnych i edytor, w którym zmienisz układ, kolor i typografię w trzy minuty.",
    images: [{ url: "/marketing/poster-szablony.png", width: 1080, height: 1080, alt: "Szablony sklepu PartsFlow" }],
  },
};

export default function TemplatesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8 bg-ink py-14 text-paper md:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-0 size-[420px] rounded-full bg-accent/10 blur-[110px]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <Link href="/platforma" className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40 hover:text-paper/70">
            <ArrowLeft className="size-3" aria-hidden="true" />
            Platforma
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="u-eyebrow mb-4 flex items-center gap-2 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                WYGLĄD / 12 SZABLONÓW
              </p>
              <h1 className="text-[clamp(2.6rem,5.6vw,4.8rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                Dwanaście gotowych sklepów.
                <br />
                <span className="text-accent">Jeden edytor.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-paper/55">
                Zacznij od kierunku, który pasuje do Twojego magazynu — nie od pustej strony. Zmień kolory, typografię,
                promień i układ hero. Bez programisty i bez tygodni oczekiwania.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <PlatformCta href="/platforma/edytor" size="md" icon>
                  Otwórz edytor
                </PlatformCta>
                <PlatformCta href="/platforma#cennik" variant="ghostDark" size="md">
                  Sprawdź cennik
                </PlatformCta>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[themeById("torque"), themeById("osiedle"), themeById("aukcja")].map((theme) => (
                <div key={theme.id} className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                  <div className="flex h-20 items-end p-2" style={{ background: theme.tokens.bg }}>
                    <span className="font-display text-[11px] font-semibold leading-tight" style={{ color: theme.tokens.ink }}>
                      {theme.content.storeName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 border-t border-white/8 px-2 py-1.5">
                    <span className="size-2 rounded-full" style={{ backgroundColor: theme.tokens.accent }} />
                    <span className="truncate font-mono text-[7px] uppercase tracking-[0.08em] text-paper/40">{theme.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-5">
            <TemplateTrust />
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/30">Podglądy działają na tym samym komponencie co sklep demo</p>
          </div>
        </div>
      </section>

      <section className="bg-paper py-16 text-ink md:py-20">
        <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <TemplateGallery />
        </div>
      </section>

      <section className="border-t border-ink/8 bg-paper-2 py-16 text-ink md:py-20">
        <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Palette,
                title: "Paleta i typografia",
                text: "Pięć gotowych palet, dowolny kolor akcentu i trzy kroje. Kontrast tekstu liczy się automatycznie.",
              },
              {
                icon: MousePointerClick,
                title: "Układ bez kodu",
                text: "Hero split, center albo cover. Karty płaskie, z obrysem lub cieniem. Gęstość kompaktowa lub przestronna.",
              },
              {
                icon: Smartphone,
                title: "Mobile w tym samym oknie",
                text: "Przełączasz podgląd 390 px i widzisz, jak sklep układa się na telefonie — zanim cokolwiek opublikujesz.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-ink/10 bg-white/65 p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-accent-dark">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <h2 className="mt-3 font-display text-[17px] font-semibold tracking-[-0.03em]">{item.title}</h2>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-steel">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-ink px-5 py-5 text-paper">
            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-signal text-ink">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold">Wszystkie szablony są w cenie każdego planu.</p>
                <p className="mt-0.5 text-[11px] text-paper/50">Bez dopłat za „premium”, bez osobnej licencji na edytor.</p>
              </div>
            </div>
            <Link href="/platforma/start" className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[12px] font-semibold text-white">
              Zamów wdrożenie
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
