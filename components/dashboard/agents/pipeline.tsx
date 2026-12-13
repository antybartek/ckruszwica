import {
  ArrowRight,
  BadgePercent,
  Bot,
  Boxes,
  ChevronRight,
  CreditCard,
  Database,
  Megaphone,
  ScanLine,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface PipelineStep {
  title: string;
  detail: string;
  owner: "AI" | "Backend" | "AI + backend";
  icon: LucideIcon;
}

const STEPS: PipelineStep[] = [
  {
    title: "Produkt",
    detail: "Product AI czyta zdjęcia przez adapter vision, robi OCR tabliczki i weryfikuje OEM w katalogu.",
    owner: "AI",
    icon: ScanLine,
  },
  {
    title: "Wycena",
    detail: "Pricing AI proponuje cenę, silnik reguł przycina ją do marży i ceny minimalnej.",
    owner: "AI + backend",
    icon: BadgePercent,
  },
  {
    title: "Magazyn",
    detail: "Backend rezerwuje konkretny egzemplarz transakcyjnie i jest jedynym źródłem stanu.",
    owner: "Backend",
    icon: Boxes,
  },
  {
    title: "Publikacja",
    detail: "Commerce AI przygotowuje ofertę; publikacja w sklepie i na Allegro po akceptacji człowieka.",
    owner: "AI + backend",
    icon: Store,
  },
  {
    title: "Płatność",
    detail: "Webhook operatora potwierdza płatność. Panel nigdy nie zmienia statusu płatności ręcznie.",
    owner: "Backend",
    icon: CreditCard,
  },
  {
    title: "Wysyłka",
    detail: "Fulfillment AI przygotowuje etykietę i tracking dopiero po statusie „opłacone”.",
    owner: "AI + backend",
    icon: Truck,
  },
  {
    title: "Marketing",
    detail: "Marketing AI pisze treść, a harmonogram pilnuje limitu 3 postów dziennie i reguły 14 dni.",
    owner: "AI",
    icon: Megaphone,
  },
];

const OWNER_STYLE: Record<PipelineStep["owner"], string> = {
  AI: "bg-signal/15 text-signal",
  Backend: "bg-white/10 text-paper/70",
  "AI + backend": "bg-accent/20 text-[#ffb499]",
};

export function AgentPipeline() {
  return (
    <section className="grain relative overflow-hidden rounded-2xl border border-ink bg-ink p-5 text-paper">
      <div className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="u-label flex items-center gap-2 text-paper/40">
              <span className="h-px w-5 bg-accent" aria-hidden="true" />
              Pipeline operacyjny
            </p>
            <h2 className="mt-1.5 font-display text-[19px] font-semibold tracking-[-0.03em]">
              Produkt → Wycena → Magazyn → Publikacja → Płatność → Wysyłka → Marketing
            </h2>
            <p className="mt-1 text-[11px] text-paper/45">
              AI rekomenduje, backend egzekwuje. Każdy krok zostawia zdarzenie w audycie.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[9px]">
            <span className="inline-flex items-center gap-1.5 text-paper/60">
              <Bot className="size-3.5 text-signal" />
              AI rekomenduje
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper/60">
              <Database className="size-3.5 text-paper/45" />
              Backend egzekwuje
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 xl:flex-row xl:items-stretch">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-white/10 bg-white/[0.045] px-2.5 py-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="grid size-6 place-items-center rounded-md bg-white/10 text-paper/80">
                      <Icon className="size-3" />
                    </span>
                    <span className="font-mono text-[8px] tabular-nums text-paper/25">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-paper">{step.title}</p>
                  <span
                    className={`mt-1 inline-flex w-fit rounded px-1 py-0.5 font-mono text-[7px] font-bold uppercase tracking-[0.08em] ${OWNER_STYLE[step.owner]}`}
                  >
                    {step.owner}
                  </span>
                  <p className="mt-1.5 text-[9px] leading-snug text-paper/45">{step.detail}</p>
                </div>
                {index < STEPS.length - 1 && (
                  <>
                    <ChevronRight className="hidden size-3.5 shrink-0 text-paper/25 xl:block" aria-hidden="true" />
                    <ArrowRight className="size-3.5 shrink-0 rotate-90 text-paper/25 xl:hidden" aria-hidden="true" />
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/10 pt-3 text-[9.5px] text-paper/40">
          <span className="inline-flex items-center gap-1.5 text-paper/60">
            <ShieldCheck className="size-3.5 text-signal" />
            Zasada nadrzędna:
          </span>
          agent nie zapisuje stanów bezpośrednio — wywołuje te same endpointy co panel, więc walidacja i audyt są
          wspólne.
        </div>
      </div>
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-signal/10 blur-3xl" aria-hidden="true" />
    </section>
  );
}
