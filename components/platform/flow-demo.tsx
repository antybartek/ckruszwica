"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  Megaphone,
  PackageCheck,
  Pause,
  PenLine,
  Play,
  Plus,
  RefreshCw,
  ScanLine,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { SectionHeading } from "@/components/platform/chrome";
import { CHANNELS } from "@/lib/platform/config";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "add",
    number: "01",
    title: "Dodaj produkt",
    short: "1–8 zdjęć + trzy fakty",
    icon: Plus,
    description:
      "Wrzucasz zdjęcia z magazynu i wpisujesz tylko to, co wiesz: marka, model, cena. Reszta pól może zostać pusta — od tego jest AI.",
    bullets: ["Zdjęcia z telefonu wystarczą", "Pola opcjonalne, nie obowiązkowe", "Zapisuje się jako szkic"],
  },
  {
    id: "scan",
    number: "02",
    title: "AI czyta produkt",
    short: "OCR tabliczki i numeru OEM",
    icon: ScanLine,
    description:
      "Model vision odczytuje tabliczkę znamionową, numer OEM i cechy części. Wynik nie jest prawdą objawioną — trafia do weryfikacji z katalogiem.",
    bullets: ["OCR tabliczki i naklejek", "Rozpoznanie kategorii i strony", "Konflikt = decyzja człowieka"],
  },
  {
    id: "form",
    number: "03",
    title: "Formularze gotowe",
    short: "OEM uzupełnia wszystko",
    icon: ListChecks,
    description:
      "Numer OEM jest kluczem. System dopasowuje kompatybilność, atrybuty, tytuł i parametry dla każdego kanału osobno — bez przepisywania.",
    bullets: ["27/27 pól w tym przykładzie", "Kompatybilność po modelu i latach", "Osobne wymagania kanałów"],
  },
  {
    id: "copy",
    number: "04",
    title: "Opis i SEO",
    short: "Ton marki + wersje kanałowe",
    icon: PenLine,
    description:
      "AI pisze opis w Twoim tonie: konkretny, z parametrami, bez „lalek”. Przygotowuje też krótsze wersje pod limity Allegro, OLX i Otomoto.",
    bullets: ["Opis + tytuł + słowa kluczowe", "Wersje pod limity znaków", "SEO score i ostrzeżenia"],
  },
  {
    id: "photo",
    number: "05",
    title: "Studio zdjęć",
    short: "Tło, cień, jakość, formaty",
    icon: ImageIcon,
    description:
      "Usuwamy tło, dodajemy cień, prostujemy kadr i poprawiamy jakość. Jedno zdjęcie zamienia się w packę formatów gotową na każdy kanał.",
    bullets: ["Tło i cień w jednym kroku", "Upscale i korekta ostrości", "1:1, 4:5, 9:16, 1.91:1"],
  },
  {
    id: "publish",
    number: "06",
    title: "Publikacja",
    short: "Allegro, Otomoto, OLX, sklep",
    icon: Send,
    description:
      "Jedno kliknięcie, cztery miejsca. Każda oferta ma własne atrybuty i limity, ale wspólny stan i wspólną cenę bazową.",
    bullets: ["Cztery kanały, jedna akcja", "Walidacja przed publikacją", "Wspólny stan i cena"],
  },
  {
    id: "social",
    number: "07",
    title: "Post social",
    short: "Grafika + caption na FB/IG",
    icon: Megaphone,
    description:
      "Z tego samego produktu powstaje post: grafika 1:1, 4:5 i 9:16 plus caption pod platformę. Możesz opublikować od razu albo zaplanować.",
    bullets: ["Trzy formaty grafiki", "Caption per platforma", "Harmonogram i akceptacja"],
  },
  {
    id: "sync",
    number: "08",
    title: "Sprzedaż i sync",
    short: "Zamówienie → stan → etykieta",
    icon: RefreshCw,
    description:
      "Zamówienie z dowolnego kanału trafia do jednej kolejki. Płatność, stan, oferta, etykieta i faktura aktualizują się w tej samej sekwencji.",
    bullets: ["P24, PayU, PayPal", "InPost, DPD, DHL", "Stan 1 → 0 na wszystkich kanałach"],
  },
] as const;

export function FlowDemo() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = STEPS[active];

  useEffect(() => {
    if (!playing) return;
    if (active >= STEPS.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setActive((value) => value + 1), 4600);
    return () => clearTimeout(timer);
  }, [playing, active]);

  const go = (index: number) => {
    setPlaying(false);
    setActive(index);
  };

  return (
    <section id="flow" className="relative scroll-mt-24 overflow-hidden border-y border-white/8 bg-ink py-20 text-paper md:py-28">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-10 size-[520px] rounded-full bg-accent/[0.09] blur-[130px]" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
        <SectionHeading
          eyebrow="FLOW / 8 KROKÓW"
          title={
            <>
              Od zdjęcia do sprzedaży.
              <br />
              <span className="text-paper/45">Osiem kroków, które dzieją się raz.</span>
            </>
          }
          description="Kliknij krok albo odtwórz całość. Po prawej widać dokładnie to, co dzieje się w panelu — bez slajdów i bez obietnic."
          tone="dark"
          action={
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-[12.5px] font-semibold text-paper transition-colors hover:border-white/40 hover:bg-white/[0.06]"
            >
              {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {playing ? "Zatrzymaj" : "Odtwórz flow"}
            </button>
          }
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.82fr_1.35fr] lg:gap-8">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
            {STEPS.map((item, index) => {
              const isActive = index === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(index)}
                  aria-pressed={isActive}
                  className={cn(
                    "group min-w-[190px] shrink-0 rounded-xl border px-3.5 py-3 text-left transition-all lg:flex lg:w-full lg:items-center lg:gap-3 lg:px-4",
                    isActive
                      ? "border-accent/50 bg-accent/[0.09]"
                      : "border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.045]",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[10px] font-semibold tracking-[0.12em]",
                      isActive ? "text-accent" : "text-paper/30 group-hover:text-paper/50",
                    )}
                  >
                    {item.number}
                  </span>
                  <span className="mt-1 block flex-1 lg:mt-0">
                    <span className={cn("block text-[13px] font-semibold", isActive ? "text-paper" : "text-paper/75")}>{item.title}</span>
                    <span className="mt-0.5 block text-[10.5px] leading-snug text-paper/35">{item.short}</span>
                  </span>
                  <item.icon className={cn("hidden size-4 shrink-0 lg:block", isActive ? "text-accent" : "text-paper/25")} aria-hidden="true" />
                </button>
              );
            })}
            <div className="hidden lg:block">
              <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/35">
                  <ShieldCheck className="size-3.5 text-signal" aria-hidden="true" />
                  Niezmiennik systemu
                </p>
                <p className="mt-2 text-[11.5px] leading-relaxed text-paper/55">
                  AI rekomenduje. Backend egzekwuje. Numer OEM musi trafić do katalogu, a każda zmiana ceny i stanu ma wpis w audycie.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/12 bg-paper text-ink shadow-[0_40px_100px_-40px_rgba(0,0,0,.8)]">
            <div className="flex flex-wrap items-center gap-3 border-b border-ink/8 bg-white/60 px-4 py-3">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-2 rounded-full bg-[#ff5f57]" />
                <span className="size-2 rounded-full bg-[#febc2e]" />
                <span className="size-2 rounded-full bg-[#28c840]" />
              </span>
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
                Product studio · krok {step.number}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.1em] text-moss">
                <span className="size-1.5 rounded-full bg-moss" aria-hidden="true" />
                Demo live
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-ink/6 px-4 py-2.5">
              <p className="truncate text-[12.5px] font-semibold" aria-live="polite">
                {step.title}
              </p>
              <div className="flex flex-1 items-center gap-1.5">
                {STEPS.map((item, index) => (
                  <span
                    key={item.id}
                    className={cn("h-1 flex-1 rounded-full transition-colors", index <= active ? "bg-accent" : "bg-ink/10")}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <div key={step.id} className="min-h-[400px] animate-fade-up p-4 sm:p-5">
              <StepPreview id={step.id} />
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-ink/8 bg-white/55 px-4 py-3">
              <ul className="flex flex-1 flex-wrap gap-x-4 gap-y-1">
                {step.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-center gap-1.5 text-[10.5px] text-steel">
                    <Check className="size-3 text-moss" aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => go((active + 1) % STEPS.length)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[11px] font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                {active === STEPS.length - 1 ? "Od początku" : "Dalej"}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-[12.5px] leading-relaxed text-paper/45">
          {step.description}
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Podglądy kroków                                                           */
/* -------------------------------------------------------------------------- */

function StepPreview({ id }: { id: (typeof STEPS)[number]["id"] }) {
  switch (id) {
    case "add":
      return <AddPreview />;
    case "scan":
      return <ScanPreview />;
    case "form":
      return <FormPreview />;
    case "copy":
      return <CopyPreview />;
    case "photo":
      return <PhotoPreview />;
    case "publish":
      return <PublishPreview />;
    case "social":
      return <SocialPreview />;
    case "sync":
      return <SyncPreview />;
    default:
      return null;
  }
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-ink/10 bg-white/75 p-3.5", className)}>{children}</div>;
}

function AddPreview() {
  return (
    <div className="grid gap-3 sm:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-xl border border-dashed border-ink/20 bg-white/60 p-3">
        <div className="relative overflow-hidden rounded-lg bg-paper-3">
          <img src="/products/reflektor.svg" alt="Reflektor na zdjęciu z magazynu" className="h-full w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
          <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-paper backdrop-blur">
            Zdjęcie 1 z 6
          </span>
          <span className="absolute bottom-2 right-2 grid size-7 place-items-center rounded-full bg-accent text-white shadow-sm">
            <Plus className="size-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {["/products/turbo.svg", "/products/alternator.svg", "/products/wtryskiwacz.svg", "/products/lusterko.svg"].map((src) => (
            <span key={src} className="overflow-hidden rounded-md border border-ink/8 bg-paper">
              <img src={src} alt="" className="h-full w-full object-cover" style={{ aspectRatio: "1 / 1" }} />
            </span>
          ))}
        </div>
        <p className="mt-2 text-center font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">Przeciągnij zdjęcia albo zrób je telefonem</p>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold">Nowy produkt</p>
          <span className="rounded-full bg-ink/[0.06] px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Szkic</span>
        </div>
        {[
          { label: "Marka", value: "Volkswagen" },
          { label: "Model", value: "Golf VII" },
          { label: "Cena", value: "429 zł" },
        ].map((field) => (
          <label key={field.label} className="block">
            <span className="mb-1 block text-[9.5px] font-semibold uppercase tracking-[0.08em] text-steel">{field.label}</span>
            <span className="flex h-8 items-center rounded-lg border border-ink/12 bg-white px-2.5 text-[11px]">{field.value}</span>
          </label>
        ))}
        <div className="rounded-lg border border-dashed border-ink/15 bg-paper/60 px-2.5 py-2 text-[10px] leading-snug text-steel">
          OEM, stan, opis i pozostałe 24 pola uzupełni AI. Ty tylko zatwierdzasz.
        </div>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 text-[10.5px] font-semibold text-white">
          Analizuj z AI
          <Sparkles className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function ScanPreview() {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
      <div className="relative overflow-hidden rounded-xl border border-ink/10 bg-ink">
        <img src="/products/reflektor.svg" alt="Odczyt tabliczki znamionowej reflektora" className="h-full w-full object-cover opacity-90" style={{ aspectRatio: "4 / 3" }} />
        <span className="absolute inset-x-[18%] top-[22%] h-[42%] rounded-md border-2 border-signal/80" aria-hidden="true">
          <span className="absolute -top-5 left-0 rounded-sm bg-signal px-1.5 py-0.5 font-mono text-[7.5px] font-bold text-ink">TABLICZKA / OEM</span>
        </span>
        <span className="absolute inset-x-0 top-[22%] h-px animate-pulse-soft bg-signal shadow-[0_0_18px_4px_rgba(200,240,90,.55)]" aria-hidden="true" />
        <span className="absolute bottom-2 left-2 rounded-full bg-ink/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-signal backdrop-blur">
          OCR · 96% pewności
        </span>
      </div>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
          <ScanLine className="size-3.5 text-accent" aria-hidden="true" />
          Co odczytało AI
        </p>
        {[
          { label: "Numer OEM", value: "5Q1941005", ok: true },
          { label: "Część", value: "Reflektor LED, lewy", ok: true },
          { label: "Pojazd", value: "VW Golf VII 2012–2019", ok: true },
          { label: "Katalog", value: "Trafienie 1:1", ok: true },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2 rounded-lg border border-ink/8 bg-white px-2.5 py-2">
            <span className="text-[9px] uppercase tracking-[0.08em] text-steel">{row.label}</span>
            <span className="flex items-center gap-1.5 text-[10.5px] font-semibold">
              {row.value}
              <CheckCircle2 className="size-3.5 text-moss" aria-hidden="true" />
            </span>
          </div>
        ))}
        <div className="rounded-lg bg-amber-soft px-2.5 py-2 text-[9.5px] leading-snug text-amber">
          Konflikt? System zatrzyma publikację i poprosi człowieka o decyzję. AI nie wymyśla numeru.
        </div>
      </div>
    </div>
  );
}

function FormPreview() {
  const fields = [
    ["Tytuł", "Reflektor LED lewy VW Golf VII"],
    ["Numer OEM", "5Q1941005"],
    ["Stan", "A — bardzo dobry"],
    ["Strona", "Lewa"],
    ["Gwarancja", "12 miesięcy"],
    ["Wysyłka", "24 h"],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-[1.05fr_0.95fr]">
      <Panel>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold">Formularz produktu</p>
          <span className="rounded-full bg-moss-soft px-2 py-1 font-mono text-[8px] uppercase tracking-[0.08em] text-moss">27/27 pól</span>
        </div>
        <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-ink/8 bg-paper/55 px-2 py-1.5">
              <p className="text-[7.5px] uppercase tracking-[0.1em] text-steel">{label}</p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[9.5px] font-semibold">
                {value}
                <Check className="size-2.5 shrink-0 text-moss" aria-hidden="true" />
              </p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[9px] text-steel">Pozostałe 21 pól: kompatybilność, wymiary, waga, SEO, kanały.</p>
      </Panel>

      <div className="space-y-2">
        <Panel>
          <p className="text-[10px] font-semibold">Kompatybilność</p>
          <div className="mt-2 space-y-1.5">
            {[
              ["VW Golf VII", "2012–2019"],
              ["VW Golf VII Variant", "2013–2020"],
              ["Seat Leon III", "2012–2020"],
            ].map(([model, years]) => (
              <div key={model} className="flex items-center justify-between gap-2 rounded-md bg-paper/70 px-2 py-1.5">
                <span className="text-[9.5px] font-semibold">{model}</span>
                <span className="font-mono text-[8px] text-steel">{years}</span>
              </div>
            ))}
          </div>
        </Panel>
        <div className="rounded-xl border border-moss/20 bg-moss-soft px-3 py-2.5 text-[9.5px] leading-snug text-moss">
          <span className="font-semibold">Ten sam OEM, cztery formularze.</span> AI zna limity Allegro, OLX, Otomoto i sklepu, więc nie kopiuje pól bez sensu.
        </div>
      </div>
    </div>
  );
}

function CopyPreview() {
  const versions = [
    { label: "Sklep", chars: "1 240", text: "Reflektor LED lewy do VW Golfa VII. Numer OEM 5Q1941005, stan A. Kompletny, sprawdzony, z gwarancją 12 miesięcy. Wysyłka 24 h." },
    { label: "Allegro", chars: "780", text: "Reflektor LED lewy VW Golf VII 5Q1941005. Stan A, kompletny. Gwarancja 12 mies. Wysyłka 24 h." },
    { label: "OLX", chars: "310", text: "Reflektor LED lewy VW Golf VII, OEM 5Q1941005, stan A. Odbiór Kruszwica lub wysyłka." },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-[1.05fr_0.95fr]">
      <Panel>
        <div className="flex items-center gap-1.5 rounded-full bg-ink/[0.05] p-0.5">
          {versions.map((version, index) => (
            <span key={version.label} className={cn("rounded-full px-2.5 py-1 text-[9px] font-semibold", index === 0 ? "bg-white shadow-sm" : "text-steel")}>
              {version.label}
            </span>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] font-semibold">Reflektor LED lewy VW Golf VII</p>
        <p className="mt-1.5 text-[10px] leading-relaxed text-steel">{versions[0].text}</p>
        <p className="mt-2 text-[10px] leading-relaxed text-steel">
          Kompletny egzemplarz z konkretnego auta. Numer OEM zweryfikowany w katalogu. Zdjęcia przedstawiają sprzedawaną sztukę.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1">
          {["#reflektor", "#VWGolf7", "#OEM", "#5Q1941005"].map((tag) => (
            <span key={tag} className="rounded-full bg-ink/[0.05] px-2 py-0.5 font-mono text-[8px] text-steel">
              {tag}
            </span>
          ))}
        </div>
      </Panel>
      <div className="space-y-2">
        <Panel>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold">SEO</p>
            <span className="font-mono text-[10px] font-bold text-moss">92/100</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full w-[92%] rounded-full bg-moss" />
          </div>
          <ul className="mt-2 space-y-1 text-[9px] text-steel">
            <li className="flex items-center gap-1.5"><Check className="size-2.5 text-moss" /> Fraza „reflektor Golf VII” w tytule</li>
            <li className="flex items-center gap-1.5"><Check className="size-2.5 text-moss" /> Numer OEM w pierwszym akapicie</li>
            <li className="flex items-center gap-1.5"><Check className="size-2.5 text-moss" /> Meta description 148 znaków</li>
          </ul>
        </Panel>
        <div className="rounded-xl border border-ink/10 bg-white/75 p-3">
          <p className="text-[9px] uppercase tracking-[0.1em] text-steel">Długość per kanał</p>
          <div className="mt-2 space-y-1.5">
            {versions.map((version) => (
              <div key={version.label} className="flex items-center justify-between text-[9px]">
                <span className="font-semibold">{version.label}</span>
                <span className="font-mono text-steel">{version.chars} znaków</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PhotoPreview() {
  const [value, setValue] = useState(52);
  return (
    <div className="grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
      <div>
        <div className="relative overflow-hidden rounded-xl border border-ink/10 bg-[#D9DDEA]">
          <img
            src="/products/reflektor.svg"
            alt="Zdjęcie przed i po obróbce"
            className="h-full w-full object-cover"
            style={{ aspectRatio: "4 / 3", filter: "saturate(.72) contrast(.92)" }}
          />
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 0 0 ${value}%)`, background: "radial-gradient(ellipse 90% 80% at 50% 35%, #fff 0%, #EEF1F8 60%, #DDE2EF 100%)" }}
          >
            <img src="/products/reflektor.svg" alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ mixBlendMode: "multiply", filter: "saturate(1.08) contrast(1.05)" }} />
            <span className="absolute right-3 top-3 rounded-full bg-ink px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-paper">Po · 2×</span>
          </div>
          <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink backdrop-blur">Przed</span>
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink/50 to-transparent" aria-hidden="true" />
        </div>
        <label className="mt-2 block">
          <span className="sr-only">Porównanie przed i po</span>
          <input
            type="range"
            min={0}
            max={100}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
            className="h-1.5 w-full cursor-ew-resize appearance-none rounded-full bg-ink/15 accent-[var(--color-accent)]"
          />
        </label>
        <p className="mt-1 text-center font-mono text-[8px] uppercase tracking-[0.12em] text-steel">Przeciągnij, żeby porównać</p>
      </div>

      <div className="space-y-2">
        {[
          ["Tło", "usunięte", true],
          ["Cień", "dodany", true],
          ["Kadr", "wyprostowany", true],
          ["Jakość", "2× upscale", true],
        ].map(([label, valueLabel, done]) => (
          <div key={String(label)} className="flex items-center justify-between gap-2 rounded-lg border border-ink/8 bg-white px-2.5 py-2">
            <span className="text-[9.5px] font-semibold">{label}</span>
            <span className="flex items-center gap-1.5 text-[9px] text-steel">
              {valueLabel}
              {done && <Check className="size-3 text-moss" aria-hidden="true" />}
            </span>
          </div>
        ))}
        <div className="rounded-xl border border-ink/10 bg-white/75 p-3">
          <p className="text-[9px] uppercase tracking-[0.1em] text-steel">Packa formatów</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {["1:1", "4:5", "9:16", "1.91"].map((ratio) => (
              <span key={ratio} className="grid place-items-center rounded-md bg-paper-2 py-2 font-mono text-[8px] font-semibold text-ink">
                {ratio}
              </span>
            ))}
          </div>
        </div>
        <p className="text-[9px] leading-snug text-steel">Jedno zdjęcie źródłowe, cztery kadry gotowe do publikacji.</p>
      </div>
    </div>
  );
}

function PublishPreview() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/10 bg-white/75 px-3 py-2.5">
        <div>
          <p className="text-[11px] font-semibold">Publikacja produktu</p>
          <p className="text-[9px] text-steel">Reflektor LED lewy · OEM 5Q1941005</p>
        </div>
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-accent px-3 text-[9.5px] font-semibold text-white">
          <Send className="size-3" aria-hidden="true" />
          Publikuj 4/4
        </span>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {CHANNELS.map((channel) => (
          <div key={channel.key} className="flex items-center gap-2.5 rounded-lg border border-ink/8 bg-white px-2.5 py-2">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-md font-mono text-[9px] font-bold"
              style={{ backgroundColor: channel.color, color: channel.ink }}
              aria-hidden="true"
            >
              {channel.short}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold">{channel.name}</p>
              <p className="truncate text-[8.5px] text-steel">{channel.example}</p>
            </div>
            <span className="hidden items-center gap-1 font-mono text-[8px] uppercase tracking-[0.08em] text-moss sm:flex">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Gotowe
            </span>
            <span className="relative h-4 w-7 rounded-full bg-moss">
              <span className="absolute right-0.5 top-0.5 size-3 rounded-full bg-white shadow-sm" />
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between rounded-lg bg-moss-soft px-3 py-2 text-[9px] text-moss">
        <span className="flex items-center gap-1.5">
          <Check className="size-3" aria-hidden="true" />
          Wspólny stan: 1 szt. · walidacja przeszła
        </span>
        <span className="font-mono">38 s</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {[
          ["4", "oferty gotowe"],
          ["1", "wspólny stan"],
          ["0", "ręcznych kopiowań"],
        ].map(([value, label]) => (
          <div key={label} className="rounded-lg border border-ink/8 bg-white px-2 py-2 text-center">
            <p className="font-display text-[17px] font-semibold leading-none text-ink">{value}</p>
            <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.08em] text-steel">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[8.5px] leading-snug text-steel">Zmiana ceny w panelu aktualizuje wszystkie cztery oferty. Nie ma „wersji prawdy” w arkuszu.</p>
    </div>
  );
}

function SocialPreview() {
  return (
    <div className="grid gap-3 sm:grid-cols-[0.9fr_1.1fr]">
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-ink text-paper">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <span className="grid size-6 place-items-center rounded-full bg-accent text-[8px] font-bold text-white">CK</span>
          <div className="min-w-0 flex-1">
            <p className="text-[9.5px] font-semibold">czesci_kruszwica</p>
            <p className="text-[7.5px] text-paper/40">Kruszwica · sponsorowane</p>
          </div>
          <span className="font-mono text-[8px] text-paper/35">1:1</span>
        </div>
        <div className="relative bg-paper-2">
          <img src="/products/reflektor.svg" alt="" className="h-full w-full object-cover" style={{ aspectRatio: "1 / 1" }} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent p-3 pt-8">
            <p className="font-mono text-[7px] uppercase tracking-[0.14em] text-signal">Nowa dostawa / OEM</p>
            <p className="mt-1 font-display text-[15px] font-semibold leading-tight">Reflektor LED lewy<br />VW Golf VII</p>
            <p className="mt-1 text-[9px] text-paper/65">OEM 5Q1941005 · stan A · 429 zł</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex gap-1">
          {["1:1", "4:5", "9:16"].map((ratio, index) => (
            <span key={ratio} className={cn("rounded-full px-2 py-1 font-mono text-[8px] font-semibold", index === 0 ? "bg-ink text-paper" : "bg-ink/[0.06] text-steel")}>
              {ratio}
            </span>
          ))}
          <span className="ml-auto rounded-full bg-moss-soft px-2 py-1 font-mono text-[8px] font-semibold text-moss">3/3 gotowe</span>
        </div>
        <Panel>
          <p className="text-[8px] uppercase tracking-[0.1em] text-steel">Caption / Instagram</p>
          <p className="mt-1.5 text-[9.5px] leading-relaxed">
            Nowa dostawa: reflektor LED lewy do VW Golfa VII. Numer OEM 5Q1941005 sprawdzony w katalogu. Stan A, kompletny, z gwarancją 12 miesięcy. Jedna sztuka — 429 zł.
          </p>
          <p className="mt-1.5 font-mono text-[8px] text-steel">#reflektor #golf7 #oem #kruszwica</p>
        </Panel>
        <div className="flex items-center justify-between rounded-lg border border-ink/8 bg-white px-2.5 py-2">
          <span className="flex items-center gap-1.5 text-[9px] text-steel">
            <Megaphone className="size-3 text-accent" aria-hidden="true" />
            Publikacja: dziś 18:30
          </span>
          <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-ink">Facebook · Instagram</span>
        </div>
      </div>
    </div>
  );
}

function SyncPreview() {
  return (
    <div className="grid gap-3 sm:grid-cols-[1.05fr_0.95fr]">
      <Panel>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-steel">Zamówienie CK/2026/1842</p>
            <p className="mt-1 text-[12px] font-semibold">Anna Wiśniewska</p>
            <p className="text-[9px] text-steel">Allegro · 1 szt. · 429 zł</p>
          </div>
          <span className="rounded-full bg-moss-soft px-2 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-moss">Opłacone</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2 py-1 text-[8.5px] font-semibold">
            <CreditCard className="size-3 text-accent" aria-hidden="true" />
            Przelewy24
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2 py-1 text-[8.5px] font-semibold">
            <Truck className="size-3 text-accent" aria-hidden="true" />
            InPost Paczkomat
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2 py-1 text-[8.5px] font-semibold">
            <PackageCheck className="size-3 text-moss" aria-hidden="true" />
            Etykieta gotowa
          </span>
        </div>
        <div className="mt-2.5 space-y-1.5 border-t border-ink/8 pt-2">
          {[
            ["Płatność potwierdzona", "P24 webhook", true],
            ["Rezerwacja zwolniona", "magazyn", true],
            ["Etykieta wygenerowana", "InPost", true],
            ["Faktura + KSeF", "wystawiona", true],
          ].map(([label, detail, done]) => (
            <div key={String(label)} className="flex items-center gap-2 text-[9px]">
              {done ? <CheckCircle2 className="size-3.5 text-moss" aria-hidden="true" /> : <Loader2 className="size-3.5 animate-spin text-amber" aria-hidden="true" />}
              <span className="flex-1 font-medium">{label}</span>
              <span className="font-mono text-[8px] text-steel">{detail}</span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="space-y-2">
        <Panel>
          <p className="text-[9px] uppercase tracking-[0.1em] text-steel">Stan po sprzedaży</p>
          <div className="mt-2 space-y-1.5">
            {CHANNELS.map((channel) => (
              <div key={channel.key} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded font-mono text-[7px] font-bold" style={{ backgroundColor: channel.color, color: channel.ink }} aria-hidden="true">
                  {channel.short}
                </span>
                <span className="flex-1 text-[9px] font-medium">{channel.name}</span>
                <span className="font-mono text-[9px] text-steel line-through">1</span>
                <ArrowRight className="size-2.5 text-steel" aria-hidden="true" />
                <span className="rounded bg-rust-soft px-1.5 py-0.5 font-mono text-[8px] font-bold text-rust">0</span>
              </div>
            ))}
          </div>
        </Panel>
        <div className="rounded-xl border border-moss/20 bg-moss-soft px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[9.5px] font-semibold text-moss">
            <RefreshCw className="size-3" aria-hidden="true" />
            Synchronizacja zakończona
          </p>
          <p className="mt-1 text-[8.5px] leading-snug text-moss/80">Oferta wygaszona na Allegro, stan 0 na OLX i Otomoto, sklep aktualny. Bez ręcznej roboty.</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            ["0", "na magazynie"],
            ["3", "kanały wygaszone"],
            ["1", "etykieta"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-lg border border-ink/8 bg-white px-2 py-2 text-center">
              <p className="font-display text-[16px] font-semibold leading-none">{value}</p>
              <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.08em] text-steel">{label}</p>
            </div>
          ))}
        </div>
        <p className="text-[8.5px] leading-snug text-steel">Zamówienie z Allegro, sklepu, OLX i Otomoto wchodzi do tej samej kolejki i tej samej bazy stanów.</p>
      </div>
    </div>
  );
}
