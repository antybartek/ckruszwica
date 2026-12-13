import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Check,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  FileCheck2,
  Globe2,
  Quote,
  Rocket,
  Server,
  Image as ImageIcon,
  Layers,
  LockKeyhole,
  Megaphone,
  PackageCheck,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Wand2,
  Zap,
} from "lucide-react";
import { CostCalculator } from "@/components/platform/cost-calculator";
import { PlatformCta, SectionHeading } from "@/components/platform/chrome";
import { CurrentStores } from "@/components/platform/current-stores";
import { FlowDemo } from "@/components/platform/flow-demo";
import { HeroConsole } from "@/components/platform/hero-console";
import { MiniEditor } from "@/components/platform/mini-editor";
import {
  AUDIENCES,
  CHANNELS,
  COURIER_PROVIDERS,
  INTEGRATION_STRIP,
  PACKAGE_PILLARS,
  PAYMENT_PROVIDERS,
  PLAN_FEATURES,
  PLAN_LIMITS,
  PLANS,
  PLATFORM,
  SELF_NOTE,
} from "@/lib/platform/config";

/* -------------------------------------------------------------------------- */
/*  Hero                                                                      */
/* -------------------------------------------------------------------------- */

export function PlatformHero() {
  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-ink">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-0 size-[560px] rounded-full bg-accent/[0.08] blur-[140px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 bottom-0 size-[420px] rounded-full bg-signal/[0.05] blur-[120px]" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-[1480px] items-center gap-12 px-5 pb-16 pt-12 md:px-8 md:pb-20 md:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 xl:px-12">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-paper/55">
              <span className="size-1.5 animate-pulse-soft rounded-full bg-signal" aria-hidden="true" />
              Demo end-to-end · v1.0
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.08] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-accent">
              BaseLinker + Shoper + AI
            </span>
          </div>

          <h1 className="mt-7 text-[clamp(2.9rem,6.4vw,5.6rem)] font-semibold leading-[0.9] tracking-[-0.06em] text-paper">
            Dodaj część raz.
            <br />
            <span className="text-accent">Sprzedawaj wszędzie.</span>
          </h1>

          <p className="mt-6 max-w-[34rem] text-[15px] leading-relaxed text-paper/60 md:text-[16px]">
            AI czyta numer OEM, uzupełnia formularze, usuwa tło ze zdjęć i pisze opis. Publikacja na Allegro, Otomoto,
            OLX i w Twoim sklepie jednym kliknięciem. Po sprzedaży stany synchronizują się same.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <PlatformCta href="#flow" size="lg" icon>
              Zobacz flow w 90 sekund
            </PlatformCta>
            <PlatformCta href="/panel" variant="ghostDark" size="lg">
              Wypróbuj panel demo
            </PlatformCta>
          </div>

          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-paper/40">
            <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> wdrożenie w cenie</span>
            <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> migracja danych</span>
            <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> wsparcie po polsku</span>
          </p>
          <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-paper/35">
            500 zł/mies. · 3 000 zł/rok · 9 000 zł SELF · 0% prowizji
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["Strona internetowa", "Aplikacja AI", "Synchronizacja", "Faktury i KSeF"].map((item) => (
              <span key={item} className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-paper/45">
                {item}
              </span>
            ))}
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-2 gap-y-4 border-t border-white/10 pt-5 sm:grid-cols-4">
            {[
              ["4", "kanały sprzedaży"],
              ["3", "płatności"],
              ["3", "kurierów"],
              ["0%", "prowizji"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="font-display text-[24px] font-semibold tracking-[-0.04em] text-paper">{value}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-paper/35">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative lg:pl-2">
          <HeroConsole />
        </div>
      </div>

      <IntegrationMarquee />
    </section>
  );
}

function IntegrationMarquee() {
  return (
    <div className="relative border-t border-white/8 bg-white/[0.02] py-3.5">
      <div
        className="flex overflow-hidden"
        style={{ maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)" }}
      >
        <div className="flex w-max animate-marquee items-center gap-2 hover:[animation-play-state:paused]">
          {[...INTEGRATION_STRIP, ...INTEGRATION_STRIP].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-white/8 bg-white/[0.025] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/40"
            >
              <span className="size-1 rounded-full bg-accent/70" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Problem                                                                   */
/* -------------------------------------------------------------------------- */

const PROBLEM_ROWS = [
  ["6 logowań do 6 systemów", "Jeden panel"],
  ["Ta sama oferta pisana 4 razy", "Jedna publikacja na 4 kanały"],
  ["Excel jako źródło prawdy o stanie", "Jedna baza stanów i rezerwacji"],
  ["Post na social „kiedyś tam”", "Post powstaje z produktu"],
  ["3 043 zł/mies. za miks narzędzi", "500 zł/mies. za całość"],
];

export function ProblemSection() {
  return (
    <section className="relative overflow-hidden bg-paper py-20 text-ink md:py-28">
      <div className="grid-lines-dark pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="u-eyebrow mb-4 flex items-center gap-2 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              DZIŚ / PRZED PARTSFLOW
            </p>
            <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              Pięć narzędzi.
              <br />
              Cztery źródła prawdy.
              <br />
              <span className="text-steel">Jedna sobota na poprawki.</span>
            </h2>
            <p className="mt-5 max-w-md text-[14px] leading-relaxed text-steel">
              Nie chodzi o to, że tamte narzędzia są złe. Chodzi o to, że żadne z nich nie wie, co zrobiło drugie.
              Numer OEM żyje w jednym systemie, stan w drugim, opis w trzecim, a post w czyjejś głowie.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {["ręczne przepisywanie", "rozjazdy stanów", "utracone zamówienia", "praca po godzinach"].map((label) => (
                <span key={label} className="rounded-full border border-rust/20 bg-rust-soft/60 px-3 py-1.5 text-[10.5px] font-medium text-rust">
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white/65">
            <div className="grid grid-cols-[1.15fr_0.85fr] border-b border-ink/8 bg-ink/[0.035] px-4 py-2.5">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-steel">Dziś</span>
              <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-moss">Z PartsFlow</span>
            </div>
            {PROBLEM_ROWS.map(([before, after], index) => (
              <div key={String(before)} className={`grid grid-cols-[1.15fr_0.85fr] gap-3 px-4 py-3.5 ${index !== PROBLEM_ROWS.length - 1 ? "border-b border-ink/6" : ""}`}>
                <span className="flex items-start gap-2 text-[11.5px] leading-snug text-steel">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-rust/60" aria-hidden="true" />
                  {before}
                </span>
                <span className="flex items-start gap-2 text-[11.5px] font-medium leading-snug text-ink">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-moss" aria-hidden="true" />
                  {after}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3 text-paper">
              <span className="text-[11px] text-paper/55">Efekt: mniej klikania, więcej sprzedaży.</span>
              <span className="rounded-full bg-signal px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-ink">1 system</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Jeden pakiet = cztery systemy                                             */
/* -------------------------------------------------------------------------- */

const PILLAR_ICONS = [Globe2, Wand2, RefreshCw, FileCheck2];

export function PackagePillarsSection() {
  return (
    <section id="pakiet" className="scroll-mt-24 border-y border-ink/8 bg-paper-2 py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="JEDEN PAKIET / CZTERY SYSTEMY"
          title={
            <>
              Nie kupujesz pięciu narzędzi.
              <br />
              <span className="text-steel">Kupujesz jeden organizm.</span>
            </>
          }
          description="Strona, aplikacja do produktu, synchronizacja i back office. Wszystko w jednej cenie, na jednej bazie danych i z jednym loginem."
          action={<PlatformCta href="/platforma#cennik" variant="ghostLight" size="sm" icon>Zobacz, co jest w środku</PlatformCta>}
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {PACKAGE_PILLARS.map((pillar, index) => {
            const Icon = PILLAR_ICONS[index] ?? Globe2;
            return (
              <article key={pillar.number} className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white/70 p-5 md:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent">{pillar.number} / W CENIE</p>
                    <h3 className="mt-2 font-display text-[24px] font-semibold leading-none tracking-[-0.04em]">{pillar.title}</h3>
                    <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel">{pillar.short}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-paper">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-4 max-w-xl text-[12px] leading-relaxed text-steel">{pillar.description}</p>
                <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                  {pillar.points.map((point) => (
                    <li key={point} className="flex items-center gap-1.5 text-[10.5px] text-ink/75">
                      <Check className="size-3 text-moss" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                {index === 3 && (
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-soft px-2.5 py-1.5 text-[9.5px] font-medium text-amber">
                    <FileCheck2 className="size-3.5" aria-hidden="true" />
                    Faktury i KSeF są częścią pakietu, nie dodatkiem.
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink px-5 py-4 text-paper">
          <p className="flex items-center gap-2 text-[12px]">
            <Check className="size-3.5 text-signal" aria-hidden="true" />
            Jedna baza produktów, stanów i zamówień. Jedna faktura. Jeden panel.
          </p>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/40">od 500 zł/mies. · bez prowizji</p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dla kogo                                                                  */
/* -------------------------------------------------------------------------- */

export function AudienceSection() {
  return (
    <section id="dla-kogo" className="scroll-mt-24 bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="DLA KOGO / MIGRACJA I START"
          title={
            <>
              Migrujesz z innego systemu
              <br />
              <span className="text-steel">albo zaczynasz od zera.</span>
            </>
          }
          description="PartsFlow jest zbudowany dla sprzedawców części, którzy nie chcą już sklejać pięciu narzędzi. Importujemy dane albo stawiamy sklep od pierwszej części."
        />

        <div className="mt-10 grid gap-3 lg:grid-cols-2">
          {AUDIENCES.map((audience, index) => {
            const dark = index === 0;
            const Icon = index === 0 ? ArrowLeftRight : Rocket;
            return (
              <article
                key={audience.id}
                className={
                  dark
                    ? "relative overflow-hidden rounded-2xl border border-white/10 bg-ink p-6 text-paper md:p-8"
                    : "rounded-2xl border border-ink/10 bg-white/70 p-6 text-ink md:p-8"
                }
              >
                {dark && <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />}
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className={dark ? "grid size-10 place-items-center rounded-xl bg-signal text-ink" : "grid size-10 place-items-center rounded-xl bg-ink text-paper"}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className={dark ? "font-mono text-[8px] uppercase tracking-[0.14em] text-paper/35" : "font-mono text-[8px] uppercase tracking-[0.14em] text-steel"}>
                      {index === 0 ? "MIGRACJA" : "START"}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[25px] font-semibold leading-tight tracking-[-0.04em]">{audience.title}</h3>
                  <p className={dark ? "mt-3 text-[12.5px] leading-relaxed text-paper/60" : "mt-3 text-[12.5px] leading-relaxed text-steel"}>{audience.description}</p>
                  <ul className="mt-5 grid gap-1.5 sm:grid-cols-2">
                    {audience.points.map((point) => (
                      <li key={point} className={dark ? "flex items-center gap-1.5 text-[10.5px] text-paper/70" : "flex items-center gap-1.5 text-[10.5px] text-ink/75"}>
                        <Check className={dark ? "size-3 text-signal" : "size-3 text-moss"} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/platforma/start"
                    className={dark ? "mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-signal px-4 text-[11.5px] font-semibold text-ink" : "mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-[11.5px] font-semibold text-white"}
                  >
                    {index === 0 ? "Zaplanuj migrację" : "Zamów start"}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Moduły                                                                    */
/* -------------------------------------------------------------------------- */

export function ModulesSection() {
  return (
    <section id="moduly" className="scroll-mt-24 border-y border-ink/8 bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="MODUŁY / JEDEN PAKIET"
          title={
            <>
              Wszystko, co robi pięć narzędzi.
              <br />
              <span className="text-steel">W jednym miejscu i jednej cenie.</span>
            </>
          }
          description="Sklep, marketplace, AI, zdjęcia, social, płatności, kurierzy i magazyn. Nie sprzedajemy funkcji po kawałku — każdy plan ma cały pakiet."
          action={<PlatformCta href="/platforma/start" variant="ghostLight" size="sm" icon>Zobacz, co dostajesz</PlatformCta>}
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {CHANNELS.map((channel) => (
            <article key={channel.key} className="group flex flex-col rounded-2xl border border-ink/10 bg-white/75 p-4 transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-lg font-mono text-[11px] font-bold" style={{ backgroundColor: channel.color, color: channel.ink }}>
                  {channel.short}
                </span>
                <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.1em] text-moss">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  gotowe
                </span>
              </div>
              <h3 className="mt-4 font-display text-[19px] font-semibold tracking-[-0.035em]">{channel.name}</h3>
              <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">{channel.role}</p>
              <p className="mt-2 flex-1 text-[11.5px] leading-relaxed text-steel">{channel.detail}</p>
              <p className="mt-4 border-t border-ink/6 pt-2.5 font-mono text-[8.5px] leading-relaxed text-steel">{channel.example}</p>
            </article>
          ))}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <article className="rounded-2xl border border-ink/10 bg-white/75 p-5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-accent-dark"><CreditCard className="size-4" aria-hidden="true" /></span>
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.03em]">Płatności</h3>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-steel">Płatność potwierdza webhook operatora, nie powrót klienta. BLIK, karta, przelew i PayPal w jednym checkoutcie.</p>
            <div className="mt-3 space-y-1.5">
              {PAYMENT_PROVIDERS.map((provider) => (
                <div key={provider.id} className="flex items-center gap-2 rounded-lg bg-ink/[0.035] px-2.5 py-1.5">
                  <span className="grid size-6 place-items-center rounded-md font-mono text-[7.5px] font-bold text-white" style={{ backgroundColor: provider.color }}>{provider.short}</span>
                  <span className="text-[10.5px] font-semibold">{provider.name}</span>
                  <span className="ml-auto font-mono text-[8px] text-steel">{provider.methods.join(" · ")}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl border border-ink/10 bg-white/75 p-5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-ocean-soft text-ocean"><Truck className="size-4" aria-hidden="true" /></span>
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.03em]">Kurierzy</h3>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-steel">Etykieta powstaje po opłaceniu. Tracking wraca do klienta i do panelu, niezależnie od kanału sprzedaży.</p>
            <div className="mt-3 space-y-1.5">
              {COURIER_PROVIDERS.map((provider) => (
                <div key={provider.id} className="flex items-center gap-2 rounded-lg bg-ink/[0.035] px-2.5 py-1.5">
                  <span className="grid size-6 place-items-center rounded-md font-mono text-[7.5px] font-bold" style={{ backgroundColor: provider.color, color: provider.ink }}>{provider.short.slice(0, 2)}</span>
                  <span className="text-[10.5px] font-semibold">{provider.name}</span>
                  <span className="ml-auto font-mono text-[8px] text-steel">{provider.methods.join(" · ")}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink p-5 text-paper">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-signal/10 text-signal"><ShieldCheck className="size-4" aria-hidden="true" /></span>
                <h3 className="font-display text-[17px] font-semibold tracking-[-0.03em]">AI z hamulcem</h3>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-paper/55">AI rekomenduje, backend egzekwuje. Żaden numer OEM nie trafia na ofertę bez trafienia w katalog.</p>
              <ul className="mt-3 space-y-2 text-[10.5px] text-paper/65">
                {[
                  "OEM tylko z katalogu, nie ze zgadywania",
                  "Pewność < 80% → decyzja człowieka",
                  "Każda zmiana ceny i stanu w audycie",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 size-3 shrink-0 text-signal" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/panel/agenci" className="mt-4 inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-signal/70 hover:text-signal">
                Zobacz agentów w demo
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ImageIcon, title: "Studio zdjęć", text: "Tło, cień, kadr, ostrość i packa czterech formatów z jednego zdjęcia." },
            { icon: Megaphone, title: "Social", text: "Grafika i caption na FB, IG i TikTok. Publikacja teraz albo w harmonogramie." },
            { icon: BoxesIcon, title: "Magazyn", text: "Jednosztukowe egzemplarze, rezerwacje 30 min i blokada podwójnej sprzedaży." },
            { icon: FileCheck2, title: "Faktury i KSeF", text: "Faktura po opłaceniu zamówienia, numer KSeF i eksport dla księgowości." },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 rounded-xl border border-ink/8 bg-white/50 px-4 py-3.5">
              <item.icon className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-[11.5px] font-semibold">{item.title}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-steel">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BoxesIcon({ className }: { className?: string }) {
  return <Layers className={className} aria-hidden="true" />;
}

/* -------------------------------------------------------------------------- */
/*  Szablony / edytor                                                         */
/* -------------------------------------------------------------------------- */

export function TemplatesSection() {
  return (
    <section className="bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="WYGLĄD / EDYTOR"
          title={
            <>
              Sklep, który wygląda
              <br />
              <span className="text-steel">jak Twój warsztat, nie jak szablon.</span>
            </>
          }
          description="Dwanaście gotowych kierunków — od edytorskiego katalogu po gęsty marketplace. Zmieniasz układ, kolor i typografię bez programisty."
          action={<PlatformCta href="/platforma/szablony" variant="ghostLight" size="sm" icon>Zobacz wszystkie 12</PlatformCta>}
        />
        <div className="mt-10">
          <MiniEditor />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/8 bg-white/45 px-4 py-3">
          <p className="flex items-center gap-2 text-[11px] text-steel">
            <Wand2 className="size-3.5 text-accent" aria-hidden="true" />
            W edytorze: palety, typografia, zaokrąglenia, gęstość, hero, karty, sekcje, treść i podgląd mobile.
          </p>
          <Link href="/platforma/edytor" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink underline-offset-2 hover:underline">
            Otwórz pełny edytor
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Aktualne sklepy                                                           */
/* -------------------------------------------------------------------------- */

export function CurrentStoresSection() {
  return (
    <section id="sklepy" className="relative scroll-mt-24 overflow-hidden border-y border-white/8 bg-ink py-20 text-paper md:py-28">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-0 size-[420px] rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="AKTUALNE SKLEPY / 12"
          title={
            <>
              Zobacz, jak wyglądają
              <br />
              <span className="text-paper/45">sklepy na PartsFlow.</span>
            </>
          }
          description="Nie tylko inne kolory. Inny układ, inna hierarchia, inna typografia. Trzy z dwunastu sklepów demo — każdy otworzysz w edytorze."
          tone="dark"
          action={<PlatformCta href="/platforma/sklepy" variant="ghostDark" size="sm" icon>Wszystkie 12 sklepów</PlatformCta>}
        />
        <div className="mt-10">
          <CurrentStores limit={3} columns={3} />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="flex items-center gap-2 text-[10.5px] text-paper/45">
            <Check className="size-3.5 text-signal" aria-hidden="true" />
            Sklepy demo. Twoje dane, domena i kolorystyka wchodzą po wdrożeniu.
          </p>
          <Link href="/platforma/edytor" className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-signal/80 hover:text-signal">
            Otwórz edytor
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cennik                                                                    */
/* -------------------------------------------------------------------------- */

export function PricingSection() {
  return (
    <section id="cennik" className="scroll-mt-24 border-y border-ink/8 bg-paper-2 py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="CENNIK / JEDEN PAKIET"
          title={
            <>
              Jeden pakiet.
              <br />
              <span className="text-steel">Trzy sposoby płatności.</span>
            </>
          }
          description="Nie sprzedajemy funkcji po kawałku. Wszystko, co widziałeś wyżej, jest w każdej opcji. Różni się tylko model płatności."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={
                plan.highlight
                  ? "relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink p-6 text-paper shadow-pop"
                  : "relative flex flex-col rounded-3xl border border-ink/10 bg-white/70 p-6 text-ink"
              }
            >
              {plan.highlight && <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />}
              {plan.highlight && <div className="pointer-events-none absolute -right-20 top-0 size-56 rounded-full bg-accent/15 blur-[80px]" aria-hidden="true" />}
              <div className="relative flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <p className={plan.highlight ? "font-mono text-[9px] uppercase tracking-[0.16em] text-paper/45" : "font-mono text-[9px] uppercase tracking-[0.16em] text-steel"}>{plan.name}</p>
                  {plan.badge && (
                    <span className={plan.highlight ? "rounded-full bg-signal px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-ink" : "rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-accent-dark"}>
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-end gap-2">
                  <p className={plan.highlight ? "font-display text-[44px] font-semibold leading-none tracking-[-0.055em] text-paper" : "font-display text-[44px] font-semibold leading-none tracking-[-0.055em] text-ink"}>
                    {plan.priceLabel} zł
                  </p>
                  <p className={plan.highlight ? "pb-1 text-[11px] text-paper/45" : "pb-1 text-[11px] text-steel"}>
                    {plan.id === "monthly" ? "/ mies." : plan.id === "annual" ? "/ rok" : "raz"}
                  </p>
                </div>
                <p className={plan.highlight ? "mt-1 text-[11px] text-paper/50" : "mt-1 text-[11px] text-steel"}>{plan.unit} · {plan.equivalent}</p>

                <p className={plan.highlight ? "mt-4 flex-1 text-[11.5px] leading-relaxed text-paper/55" : "mt-4 flex-1 text-[11.5px] leading-relaxed text-steel"}>{plan.note}</p>

                <div className={plan.highlight ? "mt-5 border-t border-white/10 pt-4" : "mt-5 border-t border-ink/8 pt-4"}>
                  <Link
                    href={`/platforma/start?plan=${plan.id}`}
                    className={
                      plan.highlight
                        ? "flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-dark"
                        : "flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-[12.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
                    }
                  >
                    {plan.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <p className={plan.highlight ? "mt-2 text-center font-mono text-[8px] uppercase tracking-[0.1em] text-paper/30" : "mt-2 text-center font-mono text-[8px] uppercase tracking-[0.1em] text-steel"}>
                    Wdrożenie w cenie · faktura VAT
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-start gap-4 rounded-2xl border border-amber/25 bg-amber-soft/60 px-5 py-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber text-white">
            <Server className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-ink">SELF — 9 000 zł jednorazowo, ale serwer po Twojej stronie.</p>
            <p className="mt-1 max-w-3xl text-[10.5px] leading-relaxed text-steel">{SELF_NOTE}</p>
          </div>
          <PlatformCta href="/platforma/start?plan=lifetime" variant="ghostLight" size="sm">
            Kup SELF
          </PlatformCta>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl border border-ink/10 bg-white/65 p-5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">W każdym planie</p>
            <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {PLAN_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-[11px] leading-snug text-ink/80">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-moss" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-paper/40">Limity — jawnie</p>
            <div className="mt-3 space-y-2">
              {PLAN_LIMITS.map((limit) => (
                <div key={limit.label} className="flex items-center justify-between border-b border-white/8 pb-1.5 text-[11px] last:border-0 last:pb-0">
                  <span className="text-paper/50">{limit.label}</span>
                  <span className="font-semibold">{limit.value}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[9px] leading-relaxed text-paper/35">Ceny netto. Do każdego planu doliczamy VAT. Płatność: P24, PayU, PayPal albo przelew.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PAYMENT_PROVIDERS.map((provider) => (
                <span key={provider.id} className="rounded-full border border-white/12 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-paper/45">{provider.name}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Koszt                                                                     */
/* -------------------------------------------------------------------------- */

export function CostSection() {
  return (
    <section id="koszt" className="scroll-mt-24 bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="KOSZT / 3 000+ ZŁ MIESIĘCZNIE"
          title={
            <>
              Ten sam efekt.
              <br />
              <span className="text-steel">Trzy tysiące mniej.</span>
            </>
          }
          description="Policz uczciwie: BaseLinker, Shoper, generator opisów, foto AI, social scheduler, fakturowanie i człowiek, który to wdroży. To nie 500 zł. To 3 043 zł miesięcznie."
          action={<PlatformCta href="/platforma/start" size="sm" icon>Przejdź na jeden pakiet</PlatformCta>}
        />

        <div className="mt-10">
          <CostCalculator />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { value: "3 043 zł", label: "typowy miks narzędzi / mies.", tone: "text-rust" },
            { value: "2 543 zł", label: "różnica na rzecz PartsFlow / mies.", tone: "text-ink" },
            { value: "30 516 zł", label: "oszczędności w skali roku", tone: "text-moss" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-ink/10 bg-white/65 px-4 py-4">
              <p className={`font-display text-[30px] font-semibold leading-none tracking-[-0.045em] ${stat.tone}`}>{stat.value}</p>
              <p className="mt-1.5 font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.1em] text-steel">{stat.label}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 max-w-4xl text-[10.5px] leading-relaxed text-steel">
          Założenie: sklep z ok. 1–5 tys. zamówień miesięcznie, 4 kanały, 1 osoba do obsługi. Same abonamenty to ok. 1 643 zł/mies.
          Realny koszt właściciela rośnie, gdy doliczysz wdrożenie, poprawki i czas na przepisywanie — i wtedy przekracza 3 000 zł.
          PartsFlow nie ukrywa, że część z tych narzędzi da się kupić taniej osobno. Płacisz za to, że się nie rozjeżdżają.
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Historia Rafała                                                            */
/* -------------------------------------------------------------------------- */

export function RafalStory() {
  return (
    <section id="rafal" className="scroll-mt-24 bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="u-eyebrow mb-4 flex items-center gap-2 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              CASE STUDY / RAFAŁ Z BYDGOSZCZY
            </p>
            <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
              3 000 zł miesięcznie.
              <br />
              <span className="text-accent">Dziś 3 000 zł rocznie.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-steel">
              Rafał handluje częściami od ośmiu lat. Za synchronizację Allegro i OLX, prymitywną stronę oraz kogoś,
              kto to „ogarniał po godzinach”, płacił około 3 000 zł miesięcznie. Po wdrożeniu PartsFlow ma jeden panel,
              jeden stan i jeden rachunek: 3 000 zł za rok.
            </p>

            <div className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-5">
              <Quote className="size-5 text-accent" aria-hidden="true" />
              <p className="mt-2 font-display text-[18px] font-medium leading-snug tracking-[-0.02em]">
                „Nie potrzebowałem kolejnego systemu. Potrzebowałem, żeby ktoś w końcu policzył, ile mnie kosztuje chaos.”
              </p>
              <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel">Rafał · sprzedawca części, Bydgoszcz</p>
            </div>

            <p className="mt-4 text-[9.5px] leading-relaxed text-steel">
              Przykład wdrożenia na podstawie rozmów z pilotem. Imię zmienione na prośbę właściciela; kwoty zaokrąglone.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
            <div className="grid sm:grid-cols-2">
              <div className="border-b border-ink/8 p-5 sm:border-b-0 sm:border-r">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-rust">Wcześniej / miks</p>
                <p className="mt-2 font-display text-[34px] font-semibold leading-none tracking-[-0.05em] text-rust">3 000 zł</p>
                <p className="mt-1 text-[10.5px] text-steel">/ mies. × 12 = 36 000 zł / rok</p>
                <ul className="mt-4 space-y-2">
                  {[
                    "synchronizacja i integracje",
                    "prymitywna strona",
                    "ktoś do poprawek po godzinach",
                    "Excel i ręczne stany",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[10.5px] text-steel">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rust" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-moss">Dziś / PartsFlow</p>
                <p className="mt-2 font-display text-[34px] font-semibold leading-none tracking-[-0.05em] text-moss">3 000 zł</p>
                <p className="mt-1 text-[10.5px] text-steel">/ rok · plan roczny</p>
                <ul className="mt-4 space-y-2">
                  {[
                    "sklep + 4 kanały w jednym",
                    "AI, zdjęcia i opisy",
                    "synchronizacja stanów",
                    "faktury, KSeF i etykiety",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[10.5px] text-ink/75">
                      <Check className="mt-0.5 size-3 shrink-0 text-moss" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-4 text-paper">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-paper/40">Zostaje w kieszeni</p>
                <p className="mt-0.5 font-display text-[26px] font-semibold leading-none tracking-[-0.04em] text-signal">33 000 zł / rok</p>
              </div>
              <Link href="/platforma#koszt" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-signal px-3.5 text-[11px] font-semibold text-ink">
                Policz swój stack
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pilot                                                                     */
/* -------------------------------------------------------------------------- */

export function PilotSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/8 bg-ink py-20 text-paper md:py-28">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 top-0 size-[480px] rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-[1480px] gap-12 px-5 md:px-8 lg:grid-cols-[0.95fr_1.05fr] xl:px-12">
        <div>
          <p className="u-eyebrow mb-4 flex items-center gap-2 text-paper/45">
            <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
            PILOT / CZĘŚCI KRUSZWICA
          </p>
          <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Zbudowane na prawdziwym sklepie.
            <br />
            <span className="text-paper/45">Nie na slajdach.</span>
          </h2>
          <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-paper/55">
            PartsFlow wyrósł z panelu, magazynu jednosztukowego i agentów AI dla Części Kruszwica. Ten sam kod,
            który widzisz w demo, obsługuje dziś produkt, zamówienie, płatność i publikację.
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-[11.5px] font-semibold text-paper/80 transition-colors hover:border-white/35 hover:text-paper">
              Otwórz sklep demo
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/panel" className="inline-flex h-10 items-center gap-2 rounded-full bg-paper px-4 text-[11.5px] font-semibold text-ink transition-colors hover:bg-white">
              Otwórz panel demo
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-4 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/30">Dane w demo są przykładowe. Metryki poniżej pochodzą z bazy demo.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 self-center">
          {[
            ["27", "produktów w katalogu", "z 28 egzemplarzami"],
            ["24", "aktywne oferty", "sklep + Allegro"],
            ["14", "zamówienia w demo", "14 dni historii"],
            ["62%", "sprzedaży z Allegro", "reszta ze sklepu"],
          ].map(([value, label, note]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <p className="font-display text-[40px] font-semibold leading-none tracking-[-0.05em] text-paper">{value}</p>
              <p className="mt-2 text-[11px] font-medium text-paper/65">{label}</p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-paper/30">{note}</p>
            </div>
          ))}
          <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[0.035] p-5">
            <p className="text-[14px] leading-relaxed text-paper/75">
              „Nie potrzebowaliśmy kolejnego narzędzia. Potrzebowaliśmy jednego miejsca, w którym część, zdjęcie, opis,
              oferta i stan są tą samą rzeczą.”
            </p>
            <p className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/35">Ewa Zawadzka · właścicielka, Części Kruszwica</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Materiały                                                                 */
/* -------------------------------------------------------------------------- */

export function MaterialsTeaser() {
  const posters = [
    { src: "/marketing/poster-hero.png", label: "Feed 1:1", title: "Dodaj raz. Sprzedaj wszędzie." },
    { src: "/marketing/poster-koszty.png", label: "Feed 4:5", title: "3 043 zł vs 500 zł" },
    { src: "/marketing/poster-story.png", label: "Story 9:16", title: "Zdjęcie → oferta w 90 s" },
  ];
  return (
    <section className="bg-paper py-20 text-ink md:py-28">
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="MATERIAŁY / GOTOWE DO PUBLIKACJI"
          title={
            <>
              Teksty i grafiki,
              <br />
              <span className="text-steel">które nie wymagają briefu.</span>
            </>
          }
          description="Gotowe posty, nagłówki Google, scenariusze TikTok, maile i siedem grafik PNG. Wszystko w tonie, który mówi konkretem."
          action={<PlatformCta href="/platforma/materialy" variant="ghostLight" size="sm" icon>Otwórz media kit</PlatformCta>}
        />
        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          {posters.map((poster) => (
            <Link key={poster.src} href="/platforma/materialy" className="group overflow-hidden rounded-2xl border border-ink/10 bg-white/60">
              <div className="overflow-hidden bg-ink">
                <img src={poster.src} alt={poster.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" style={{ aspectRatio: poster.label === "Story 9:16" ? "3 / 4" : "1 / 1" }} />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <span className="truncate text-[11px] font-semibold">{poster.title}</span>
                <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">{poster.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  FAQ                                                                       */
/* -------------------------------------------------------------------------- */

const FAQ = [
  {
    q: "Czy PartsFlow zastępuje BaseLinker i Shoper?",
    a: "Łączy ich funkcje w jednym systemie: sprzedaż wielokanałową, sklep, stany i zamówienia. Produkty i zamówienia importujemy w ramach wdrożenia. Jeśli zostajesz przy którymś z narzędzi, potrafimy pracować obok — ale wtedy płacisz za dwa systemy.",
  },
  {
    q: "Skąd AI bierze numer OEM?",
    a: "Z tabliczki znamionowej, naklejki i zdjęcia — a potem weryfikuje go w katalogu. Numer musi trafić do bazy. Przy pewności poniżej 80% produkt trafia do człowieka, nie do publikacji. AI nie wymyśla OEM-u.",
  },
  {
    q: "Czy AI naprawdę usuwa tło i poprawia zdjęcia?",
    a: "Warstwa zdjęciowa to wymienny adapter vision. W demo pokazujemy efekt i kontrakt; w produkcji podłączasz model (np. GPT-4o, Gemini) albo zewnętrzny serwis. DeepSeek odpowiada za tekst i rozumowanie, nie za obrazy.",
  },
  {
    q: "Jakie są limity AI?",
    a: "W każdym planie 1 000 analiz AI miesięcznie. To zwykle wystarcza na 300–600 produktów z weryfikacją. Powyżej limitu rozliczamy po koszcie dostawcy albo wchodzisz w pakiet wyższy — bez automatycznego „nieskończonego” AI.",
  },
  {
    q: "Czy płatności i kurierzy są prawdziwe?",
    a: "Panel demo symuluje webhooki i etykiety, ale pokazuje właściwe granice: płatność potwierdza operator, nie powrót klienta; etykieta powstaje po opłaceniu. W produkcji podłączasz własne umowy P24/PayU/PayPal oraz InPost/DPD/DHL.",
  },
  {
    q: "Co dokładnie dostaję w SELF za 9 000 zł?",
    a: "Licencję SELF na stałe, aktualizacje i 12 miesięcy wsparcia. Serwer i hosting są po Twojej stronie — zwykle 50–150 zł/mies. Dostarczamy obraz Dockera, backup i instrukcję wdrożenia. Limit AI zostaje ten sam (1 000 analiz/mies.).",
  },
  {
    q: "Jestem nowym handlarzem. Od czego zacząć?",
    a: "Od jednej części i jednego szablonu. Zakładasz sklep, dodajesz produkt z telefonu, AI przygotowuje formularz i opis, a Ty publikujesz go w sklepie i na marketplace. Płatności oraz kurierów podłączamy w ramach wdrożenia — nie musisz mieć działu IT.",
  },
  {
    q: "Ile trwa wdrożenie?",
    a: "Demo dostajesz od razu. Pełne wdrożenie z importem, domeną, płatnościami, kurierami i szablonem to zwykle 3–10 dni roboczych. Migracja do 10 000 produktów jest w cenie planu.",
  },
  {
    q: "Czy pobieracie prowizję od sprzedaży?",
    a: "Nie. Płacisz za platformę, nie od obrotu. Prowizje pobierają wyłącznie marketplace’y i operatorzy płatności — na własnych zasadach.",
  },
];

export function FaqSection() {
  return (
    <section className="border-t border-ink/8 bg-paper-2 py-20 text-ink md:py-28">
      <div className="mx-auto grid w-full max-w-[1480px] gap-10 px-5 md:px-8 lg:grid-cols-[0.7fr_1.3fr] xl:px-12">
        <div>
          <p className="u-eyebrow mb-4 flex items-center gap-2 text-steel">
            <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
            FAQ / BEZ OWIJANIA
          </p>
          <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
            Pytania, które
            <br />
            <span className="text-steel">zadaje każdy sprzedawca.</span>
          </h2>
          <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-steel">
            Nie ma Twojego pytania? Napisz na{" "}
            <a href={`mailto:${PLATFORM.email}`} className="font-semibold text-ink underline-offset-2 hover:underline">
              {PLATFORM.email}
            </a>
            . Odpowiadamy konkretem, nie broszurą.
          </p>
        </div>
        <div className="divide-y divide-ink/8 border-y border-ink/8">
          {FAQ.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[12.5px] font-semibold marker:hidden">
                {item.q}
                <span className="grid size-6 shrink-0 place-items-center rounded-full border border-ink/15 text-steel transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-4 pr-8 text-[11.5px] leading-relaxed text-steel">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Final CTA                                                                 */
/* -------------------------------------------------------------------------- */

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-paper md:py-28">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/2 top-0 size-[600px] -translate-x-1/2 rounded-full bg-accent/[0.12] blur-[140px]" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl px-5 text-center md:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-paper/50">
          <Zap className="size-3 text-signal" aria-hidden="true" />
          Wdrożenie w cenie · faktura VAT
        </span>
        <h2 className="mt-6 text-[clamp(2.3rem,5vw,4.2rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
          Zacznij od jednej części.
          <br />
          <span className="text-accent">Reszta zrobi się sama.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[14px] leading-relaxed text-paper/55">
          Dodaj produkt w demo, zobacz flow i sprawdź, czy ten model pasuje do Twojego sklepu. Wdrożenie robimy na Twoich danych,
          z migracją, domeną i szkoleniem.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PlatformCta href="/platforma/start" size="lg" icon>
            Zamów wdrożenie
          </PlatformCta>
          <PlatformCta href="/panel/produkty/nowy" variant="ghostDark" size="lg">
            Dodaj produkt w demo
          </PlatformCta>
        </div>
        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-paper/35">
          <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> 500 zł/mies.</span>
          <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> 3 000 zł/rok</span>
          <span className="flex items-center gap-1.5"><Check className="size-3 text-signal" /> 9 000 zł SELF + serwer</span>
        </p>
      </div>
    </section>
  );
}
