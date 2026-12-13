import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { StartCheckout } from "@/components/platform/start-checkout";
import { planById } from "@/lib/platform/config";

export const metadata: Metadata = {
  title: "Zamów wdrożenie",
  description:
    "Zamów wdrożenie PartsFlow. Migracja, domena i szkolenie w cenie. Płatność przez Przelewy24, PayU lub PayPal.",
  alternates: { canonical: "/platforma/start" },
  robots: { index: false, follow: false },
};

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.plan) ? params.plan[0] : params.plan;
  const plan = planById(raw);

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8 bg-ink py-12 text-paper md:py-16">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 size-[420px] rounded-full bg-accent/10 blur-[110px]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1280px] px-5 md:px-8 xl:px-12">
          <Link href="/platforma" className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40 hover:text-paper/70">
            <ArrowLeft className="size-3" aria-hidden="true" />
            Platforma
          </Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="u-eyebrow mb-3 flex items-center gap-2 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                START / WDROŻENIE
              </p>
              <h1 className="text-[clamp(2.2rem,4.8vw,3.9rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                Zacznij od jednej części.
                <br />
                <span className="text-accent">Wdrożenie 3–10 dni.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-paper/55">
                Konto demo, panel i wdrożenie na Twoich danych po pierwszej rozmowie. Płatność wybierasz teraz,
                a fakturę wystawiamy po potwierdzeniu zakresu wdrożenia.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {[
                { icon: ShieldCheck, label: "Wdrożenie 3–10 dni" },
                { icon: CreditCard, label: "P24 · PayU · PayPal" },
                { icon: Truck, label: "InPost · DPD · DHL" },
                { icon: Check, label: "0% prowizji" },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-paper/45">
                  <item.icon className="size-3 text-signal" aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#EEF1F8] py-10 text-ink md:py-14">
        <div className="mx-auto w-full max-w-[1280px] px-5 md:px-8 xl:px-12">
          <StartCheckout initialPlan={plan.id} />
          <p className="mt-5 text-center font-mono text-[8px] uppercase tracking-[0.12em] text-steel">
            Demo · formularz nie wysyła danych · płatność nie jest pobierana · wybrany plan: {plan.name}
          </p>
        </div>
      </section>
    </>
  );
}
