"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, CreditCard, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { PAYMENT_PROVIDERS, PLANS, SELF_NOTE, type PlanId } from "@/lib/platform/config";
import { cn } from "@/lib/utils";

export function StartCheckout({ initialPlan }: { initialPlan: PlanId }) {
  const [planId, setPlanId] = useState<PlanId>(initialPlan);
  const [payment, setPayment] = useState("p24");
  const [form, setForm] = useState({ name: "", email: "", store: "", nip: "", domain: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const plan = PLANS.find((item) => item.id === planId) ?? PLANS[1];

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  };

  const submit = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "Podaj imię i nazwisko.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Podaj poprawny e-mail.";
    if (form.store.trim().length < 2) next.store = "Podaj nazwę sklepu.";
    if (!consent) next.consent = "Zaakceptuj regulamin, żeby kontynuować.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(true);
    }, 1200);
  };

  if (done) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-ink/10 bg-white/75 p-8 text-center md:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-moss-soft text-moss">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-[30px] font-semibold leading-tight tracking-[-0.04em]">Konto demo gotowe.</h2>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-steel">
          To demonstracja. Nie pobraliśmy płatności i nie wysłaliśmy maila. W prawdziwym wdrożeniu tutaj zaczyna się wdrożenie,
          a płatność przechodzi przez {PAYMENT_PROVIDERS.find((item) => item.id === payment)?.name ?? "Przelewy24"}.
        </p>
        <div className="mx-auto mt-5 max-w-sm rounded-xl bg-ink/[0.045] px-4 py-3 text-left">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel">Wybrany plan</p>
          <p className="mt-1 text-[14px] font-semibold">{plan.name} · {plan.priceLabel} zł</p>
          <p className="text-[11px] text-steel">{plan.equivalent}</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/panel" className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[13px] font-semibold text-white">
            Otwórz demo panelu
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/platforma/edytor" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-[13px] font-semibold text-ink">
            Otwórz edytor wyglądu
          </Link>
        </div>
        <p className="mt-5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel">Demo · płatność niepobrana · dane nieopuszczające przeglądarki</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-4">
        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">1</span>
            <p className="text-[13px] font-semibold">Wybierz plan</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {PLANS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPlanId(item.id)}
                aria-pressed={planId === item.id}
                className={cn(
                  "rounded-xl border p-3 text-left transition-colors",
                  planId === item.id ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white/60 text-ink hover:border-ink/30",
                )}
              >
                <p className={cn("text-[10.5px] font-semibold", planId === item.id ? "text-paper/60" : "text-steel")}>{item.name}</p>
                <p className="mt-1 font-display text-[18px] font-semibold tracking-[-0.03em]">{item.priceLabel} zł</p>
                <p className={cn("mt-0.5 text-[9px]", planId === item.id ? "text-paper/40" : "text-steel")}>{item.unit.replace("netto / ", "")}</p>
                {planId === item.id && <Check className="mt-2 size-3.5 text-signal" aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">2</span>
            <p className="text-[13px] font-semibold">Dane sklepu</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Imię i nazwisko" required htmlFor="start-name" error={errors.name}>
              <Input id="start-name" value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Ewa Zawadzka" />
            </Field>
            <Field label="E-mail" required htmlFor="start-email" error={errors.email}>
              <Input id="start-email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="ewa@twojsklep.pl" />
            </Field>
            <Field label="Nazwa sklepu" required htmlFor="start-store" error={errors.store}>
              <Input id="start-store" value={form.store} onChange={(event) => update("store", event.target.value)} placeholder="Części Kruszwica" />
            </Field>
            <Field label="NIP" htmlFor="start-nip" hint="Opcjonalnie — do faktury">
              <Input id="start-nip" value={form.nip} onChange={(event) => update("nip", event.target.value)} placeholder="557-123-45-67" />
            </Field>
            <Field label="Domena" htmlFor="start-domain" hint="Możesz podpiąć później" className="sm:col-span-2">
              <Input id="start-domain" value={form.domain} onChange={(event) => update("domain", event.target.value)} placeholder="czesci-kruszwica.pl" />
            </Field>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">3</span>
            <p className="text-[13px] font-semibold">Płatność po wdrożeniu</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {PAYMENT_PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                type="button"
                onClick={() => setPayment(provider.id)}
                aria-pressed={payment === provider.id}
                className={cn(
                  "flex items-center gap-2 rounded-xl border p-3 text-left transition-colors",
                  payment === provider.id ? "border-ink bg-white shadow-sm" : "border-ink/12 bg-white/50 hover:border-ink/30",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg font-mono text-[9px] font-bold text-white" style={{ backgroundColor: provider.color }}>
                  {provider.short}
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold">{provider.name}</span>
                  <span className="block truncate text-[8.5px] text-steel">{provider.methods.join(" · ")}</span>
                </span>
                {payment === provider.id && <Check className="ml-auto size-3.5 shrink-0 text-moss" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-ink/[0.04] px-3 py-2.5">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-steel" aria-hidden="true" />
            <p className="text-[10px] leading-snug text-steel">Karty i dane płatnicze obsługuje operator. PartsFlow nie przechowuje numerów kart.</p>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-ink text-paper">
          <div className="border-b border-white/5 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40">Podsumowanie</p>
            <p className="mt-2 font-display text-[24px] font-semibold tracking-[-0.04em]">{plan.name}</p>
            <p className="text-[12px] text-paper/50">{plan.equivalent}</p>
          </div>
          <div className="space-y-2.5 p-5 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-paper/50">Dziś</span>
              <span className="font-semibold text-signal">0 zł</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-paper/50">Po potwierdzeniu wdrożenia</span>
              <span className="font-semibold">{plan.priceLabel} zł</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-paper/50">Prowizja od sprzedaży</span>
              <span className="font-semibold">0%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-paper/50">Wdrożenie</span>
              <span className="font-semibold">w cenie</span>
            </div>
            {plan.id === "lifetime" && (
              <div className="flex items-center justify-between">
                <span className="text-paper/50">Serwer / hosting</span>
                <span className="font-semibold text-paper/70">od 50 zł/mies.</span>
              </div>
            )}
            {plan.id === "lifetime" && (
              <p className="rounded-lg border border-amber/25 bg-amber-soft/10 px-2.5 py-2 text-[9px] leading-relaxed text-amber">
                {SELF_NOTE}
              </p>
            )}
            <div className="border-t border-white/10 pt-3">
              <p className="flex items-center gap-1.5 text-[10px] text-paper/45">
                <ShieldCheck className="size-3.5 text-signal" aria-hidden="true" />
                Wdrożenie 3–10 dni. Płatność po potwierdzeniu zakresu.
              </p>
            </div>
          </div>
          <div className="p-5 pt-0">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 size-3.5 accent-[var(--color-accent)]" />
              <span className="text-[10px] leading-snug text-paper/50">
                Akceptuję regulamin i politykę prywatności. Wiem, że to demo i nie zostanę obciążony.
              </span>
            </label>
            {errors.consent && <p className="mt-1 text-[10px] text-rust">{errors.consent}</p>}

            <Button onClick={submit} loading={submitting} size="lg" className="mt-4 w-full">
              {submitting ? "Wysyłam zgłoszenie…" : "Zamów wdrożenie"}
            </Button>
            <p className="mt-2 text-center font-mono text-[8px] uppercase tracking-[0.12em] text-paper/30">
              {submitting ? <Loader2 className="mx-auto size-3 animate-spin" aria-hidden="true" /> : "Wdrożenie · faktura VAT"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-ink/10 bg-white/50 px-3 py-2.5">
          <CreditCard className="size-3.5 text-steel" aria-hidden="true" />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-steel">P24 · PayU · PayPal · przelew</span>
        </div>
      </aside>
    </div>
  );
}
