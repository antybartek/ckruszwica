import { ArrowUpRight, Check, CheckCircle2, CreditCard, Megaphone, ScanLine, Sparkles, Truck } from "lucide-react";
import { CHANNELS } from "@/lib/platform/config";

/** Statyczna makieta „product studio” do hero. Reszta flow jest interaktywna niżej. */
export function HeroConsole() {
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      <div className="pointer-events-none absolute -inset-10 rounded-full bg-accent/[0.13] blur-[90px]" aria-hidden="true" />

      <div className="relative rounded-[24px] border border-white/12 bg-[#0C1124]/95 p-2.5 shadow-[0_40px_120px_-30px_rgba(0,0,0,.9)] backdrop-blur">
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="flex gap-1" aria-hidden="true">
            <span className="size-1.5 rounded-full bg-white/25" />
            <span className="size-1.5 rounded-full bg-white/25" />
            <span className="size-1.5 rounded-full bg-accent" />
          </span>
          <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-paper/40">Product studio / 1428</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-signal/10 px-2 py-1 font-mono text-[7.5px] font-semibold uppercase tracking-[0.1em] text-signal">
            <span className="size-1 animate-pulse-soft rounded-full bg-signal" aria-hidden="true" />
            AI online
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-[1.03fr_0.97fr]">
          <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2">
            <div className="relative overflow-hidden rounded-lg bg-paper-2">
              <img src="/products/reflektor.svg" alt="Reflektor w studio produktowym" className="h-full w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
              <div className="absolute inset-x-[20%] top-[26%] h-[38%] rounded border border-signal/75" aria-hidden="true">
                <span className="absolute -top-4 left-0 rounded-sm bg-signal px-1 py-0.5 font-mono text-[6.5px] font-bold text-ink">OEM 5Q1941005</span>
              </div>
              <span className="absolute inset-x-0 top-[26%] h-px animate-pulse-soft bg-signal/90 shadow-[0_0_14px_3px_rgba(200,240,90,.45)]" aria-hidden="true" />
              <span className="absolute left-2 top-2 rounded-full bg-ink/75 px-1.5 py-0.5 font-mono text-[6.5px] uppercase tracking-[0.1em] text-paper backdrop-blur">
                Zdjęcie 1 / 6
              </span>
              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-moss px-1.5 py-1 font-mono text-[6.5px] font-semibold uppercase tracking-[0.08em] text-white">
                <Check className="size-2" aria-hidden="true" />
                Tło usunięte
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1">
              {["/products/turbo.svg", "/products/alternator.svg", "/products/wtryskiwacz.svg", "/products/lusterko.svg"].map((src) => (
                <span key={src} className="overflow-hidden rounded border border-white/10 bg-white/5">
                  <img src={src} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: "1 / 1" }} />
                </span>
              ))}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2 py-1.5">
              <ScanLine className="size-3 text-accent" aria-hidden="true" />
              <span className="font-mono text-[6.5px] uppercase tracking-[0.1em] text-paper/45">OCR tabliczki · 96%</span>
              <span className="ml-auto font-mono text-[6.5px] text-signal">OK</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-paper/45">
                  <Sparkles className="size-3 text-accent" aria-hidden="true" />
                  AI analysis
                </span>
                <span className="rounded-full bg-signal/10 px-1.5 py-0.5 font-mono text-[6.5px] font-semibold text-signal">27/27</span>
              </div>
              <div className="mt-2 space-y-1">
                {[
                  ["Marka / model", "VW Golf VII"],
                  ["Numer OEM", "5Q1941005"],
                  ["Stan", "A · bardzo dobry"],
                  ["Cena", "429 zł"],
                  ["Gwarancja", "12 miesięcy"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-2 border-b border-white/6 py-1 last:border-0">
                    <span className="text-[7px] uppercase tracking-[0.08em] text-paper/35">{label}</span>
                    <span className="flex items-center gap-1 text-[8px] font-medium text-paper/85">
                      {value}
                      <Check className="size-2 text-signal" aria-hidden="true" />
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-full rounded-full bg-signal" />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-paper/45">Kanały</span>
                <span className="font-mono text-[6.5px] text-signal">4/4 gotowe</span>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                {CHANNELS.map((channel) => (
                  <span key={channel.key} className="flex items-center gap-1.5 rounded-md border border-white/8 bg-white/[0.03] px-1.5 py-1">
                    <span className="grid size-3.5 place-items-center rounded-sm font-mono text-[5.5px] font-bold" style={{ backgroundColor: channel.color, color: channel.ink }} aria-hidden="true">
                      {channel.short}
                    </span>
                    <span className="truncate text-[7.5px] text-paper/65">{channel.name}</span>
                    <CheckCircle2 className="ml-auto size-2.5 shrink-0 text-signal" aria-hidden="true" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-2.5 py-2">
          <span className="flex items-center gap-1 font-mono text-[6.5px] uppercase tracking-[0.1em] text-paper/40">
            <CreditCard className="size-2.5 text-accent" aria-hidden="true" />
            P24
          </span>
          <span className="flex items-center gap-1 font-mono text-[6.5px] uppercase tracking-[0.1em] text-paper/40">
            <Truck className="size-2.5 text-accent" aria-hidden="true" />
            InPost
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:block" aria-hidden="true" />
          <span className="flex items-center gap-1.5 text-[7.5px] text-paper/55">
            <span className="size-1 rounded-full bg-signal" aria-hidden="true" />
            Zamówienie CK/2026/1842 zsynchronizowane
          </span>
          <span className="ml-auto flex items-center gap-1 rounded-full bg-accent px-1.5 py-1 font-mono text-[6.5px] font-semibold uppercase tracking-[0.08em] text-white">
            <Megaphone className="size-2.5" aria-hidden="true" />
            Post 18:30
          </span>
        </div>
      </div>

      <div className="absolute -right-3 -top-5 hidden items-center gap-2 rounded-xl border border-white/12 bg-[#121830]/95 px-3 py-2 shadow-xl backdrop-blur sm:flex">
        <span className="grid size-7 place-items-center rounded-full bg-moss/15 text-signal">
          <Check className="size-3.5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[7px] uppercase tracking-[0.12em] text-paper/35">OEM zweryfikowany</p>
          <p className="text-[10px] font-semibold text-paper">5Q1941005 · 96%</p>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-white/12 bg-[#121830]/95 px-3 py-2 shadow-xl backdrop-blur sm:flex">
        <span className="grid size-7 place-items-center rounded-full bg-accent/15 text-accent">
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[7px] uppercase tracking-[0.12em] text-paper/35">Czas do publikacji</p>
          <p className="text-[10px] font-semibold text-paper">38 sekund · 4 kanały</p>
        </div>
      </div>
    </div>
  );
}
