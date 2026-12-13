import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LayoutTemplate } from "lucide-react";
import { PlatformCta } from "@/components/platform/chrome";
import { CurrentStores } from "@/components/platform/current-stores";
import { STORE_THEMES } from "@/lib/platform/templates";

export const metadata: Metadata = {
  title: "Aktualne sklepy",
  description:
    "Sklepy demo na PartsFlow: dwanaście sklepów w pięciu układach i różnych stylach — edytorski, katalogowy, marketplace, butikowy i techniczny. Zobacz, jak mogą wyglądać Twoje części.",
  alternates: { canonical: "/platforma/sklepy" },
  openGraph: {
    title: "Aktualne sklepy · PartsFlow",
    description: "Dwanaście sklepów, dwanaście układów. Nie tylko inne kolory.",
    images: [{ url: "/marketing/poster-szablony.png", width: 1080, height: 1080, alt: "Sklepy PartsFlow" }],
  },
};

export default function StoresPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8 bg-ink py-14 text-paper md:py-20">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 size-[460px] rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <Link href="/platforma" className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40 hover:text-paper/70">
            <ArrowLeft className="size-3" aria-hidden="true" />
            Platforma
          </Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="u-eyebrow mb-4 flex items-center gap-2 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                AKTUALNE SKLEPY / {STORE_THEMES.length} SKLEPÓW · 5 UKŁADÓW
              </p>
              <h1 className="text-[clamp(2.7rem,5.6vw,4.8rem)] font-semibold leading-[0.92] tracking-[-0.06em]">
                Dwanaście sklepów.
                <br />
                <span className="text-signal">Dwanaście charakterów.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[14px] leading-relaxed text-paper/55">
                To nie warianty tego samego szablonu w innych kolorach. Inny układ, inna hierarchia, inna typografia:
                edytorski katalog, gęsty marketplace, tabela magazynowa i butikowy sklep premium.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <PlatformCta href="/platforma/edytor" size="md" icon>
                  Otwórz edytor
                </PlatformCta>
                <PlatformCta href="/platforma/szablony" variant="ghostDark" size="md">
                  Filtruj szablony
                </PlatformCta>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STORE_THEMES.slice(6, 12).map((theme) => (
                <div key={theme.id} className="rounded-xl border p-3" style={{ backgroundColor: theme.tokens.bg, borderColor: theme.tokens.line }}>
                  <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg font-display text-[12px] font-semibold" style={{ backgroundColor: theme.tokens.accent, color: theme.tokens.accentInk }}>
                    {theme.content.storeName.slice(0, 1)}
                  </span>
                  <p className="mt-2 truncate text-center text-[9.5px] font-semibold" style={{ color: theme.tokens.ink }}>
                    {theme.name}
                  </p>
                  <p className="mt-0.5 text-center font-mono text-[6.5px] uppercase tracking-[0.08em]" style={{ color: theme.tokens.muted }}>{theme.tokens.layout}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-5">
            <p className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/35">
              <LayoutTemplate className="size-3.5 text-signal" aria-hidden="true" />
              Podglądy działają na tym samym komponencie co sklep demo
            </p>
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/25">Dane demo · nie są to prawdziwi klienci</p>
          </div>
        </div>
      </section>

      <section className="bg-paper py-14 text-ink md:py-20">
        <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="u-eyebrow mb-3 flex items-center gap-2 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                SKLEPY DEMO
              </p>
              <h2 className="text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[0.98] tracking-[-0.045em]">Każdy z innym układem.</h2>
              <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-steel">
                Kliknij „Otwórz w edytorze”, żeby zmienić układ, typografię, paletę i treść. Wszystkie sklepy są w cenie każdego planu.
              </p>
            </div>
            <Link href="/platforma/start" className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[11.5px] font-semibold text-paper">
              Zamów wdrożenie
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            <CurrentStores />
          </div>
        </div>
      </section>
    </>
  );
}
