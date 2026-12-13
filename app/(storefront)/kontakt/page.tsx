import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone, Receipt } from "lucide-react";
import { ContactForm } from "@/components/storefront/contact-form";
import { OPENING_HOURS, STORE } from "@/components/storefront/site";

export const metadata: Metadata = {
  title: "Kontakt — Części Kruszwica",
  description:
    "Skontaktuj się z Częściami Kruszwica: telefon +48 52 351 22 10, e-mail sklep@czesci-kruszwica.pl. Magazyn przy ul. Goplańskiej 18 w Kruszwicy.",
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  return (
    <div className="bg-paper pb-20">
      <section className="border-b border-line">
        <div className="container-x grid gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:gap-16">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Kontakt
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
              Porozmawiajmy
              <br />
              o numerze.
            </h1>
            <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-steel">
              Najszybciej sprawdzimy dostępność przez telefon — wystarczy numer OEM albo VIN. Możesz też napisać:
              odpowiadamy w ciągu 24 h w dni robocze. Jeśli chcesz obejrzeć część na miejscu, zadzwoń przed przyjazdem.
            </p>

            <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
              <a
                href={STORE.phoneHref}
                className="group flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 transition-colors hover:border-ink/25"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-mono text-[8.5px] uppercase tracking-[0.14em] text-steel">Telefon</span>
                  <span className="mt-1 block font-display text-[16px] font-semibold tracking-[-0.02em]">
                    {STORE.phone}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-steel">pon.–pt. 8–17, sob. 8–13</span>
                </span>
              </a>
              <a
                href={STORE.emailHref}
                className="group flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 transition-colors hover:border-ink/25"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[8.5px] uppercase tracking-[0.14em] text-steel">E-mail</span>
                  <span className="mt-1 block truncate font-display text-[14px] font-semibold tracking-[-0.02em]">
                    {STORE.email}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-steel">odpowiedź w 24 h</span>
                </span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-white/75 p-6 md:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="u-label text-steel">Magazyn i biuro</p>
                <p className="mt-2 font-display text-[20px] font-semibold leading-tight tracking-[-0.03em]">
                  {STORE.street}
                  <br />
                  {STORE.postalCode} {STORE.city}
                </p>
              </div>
              <a
                href={STORE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 px-3 py-1.5 text-[10.5px] font-semibold text-ink transition-colors hover:border-ink/30"
              >
                Mapa
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5 rounded-2xl bg-ink p-5 text-paper">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-accent" aria-hidden="true" />
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-paper/50">Jak dojechać</p>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-paper/65">
                Jesteśmy przy ul. Goplańskiej w Kruszwicy. Przed magazynem jest miejsce do zaparkowania. Przyjedź z numerem OEM albo dokumentem auta — sprawdzimy dopasowanie na miejscu.
              </p>
              <a
                href={STORE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[11.5px] font-semibold text-white"
              >
                Otwórz w Google Maps
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5">
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                <Clock className="size-3.5" aria-hidden="true" />
                Godziny otwarcia
              </p>
              <dl className="mt-2 divide-y divide-ink/8">
                {OPENING_HOURS.map((entry) => (
                  <div key={entry.days} className="flex items-center justify-between gap-4 py-1.5 text-[11.5px]">
                    <dt className="text-steel">{entry.days}</dt>
                    <dd className="font-mono text-[10.5px] text-ink">{entry.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-4 flex items-start gap-2 border-t border-ink/8 pt-4 text-[10.5px] leading-relaxed text-steel">
              <Receipt className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Sprzedawca: {STORE.name}, NIP {STORE.nip}. Faktury wystawiamy na życzenie — podaj NIP przy zamówieniu
                lub mailem.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <ContactForm />

          <aside className="space-y-4">
            <div className="rounded-2xl border border-ink/10 bg-paper-2/60 p-5">
              <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Zanim napiszesz</p>
              <ul className="mt-3 space-y-2.5 text-[11.5px] leading-relaxed text-steel">
                <li>Podaj numer OEM, jeśli go znasz — to najszybsza droga do konkretnej odpowiedzi.</li>
                <li>Możesz też podać markę, model, rocznik i silnik auta.</li>
                <li>W sprawie zamówienia dopisz numer zamówienia z potwierdzenia.</li>
                <li>Sprawy pilne najlepiej załatwić telefonicznie — odbieramy w godzinach pracy.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white/75 p-5">
              <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Dane sprzedawcy</p>
              <dl className="mt-3 space-y-2 text-[11px] leading-snug">
                <div className="flex justify-between gap-3">
                  <dt className="text-steel">Nazwa</dt>
                  <dd className="text-right font-medium">{STORE.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel">Adres</dt>
                  <dd className="text-right font-medium">
                    {STORE.street}, {STORE.postalCode} {STORE.city}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel">NIP</dt>
                  <dd className="text-right font-mono text-[10.5px] font-medium">{STORE.nip}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel">Telefon</dt>
                  <dd className="text-right font-medium">{STORE.phone}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-steel">E-mail</dt>
                  <dd className="text-right font-medium">{STORE.email}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-paper/40">Najszybciej</p>
              <p className="mt-2 font-display text-[18px] font-semibold tracking-[-0.03em]">Zadzwoń i sprawdź numer</p>
              <a
                href={STORE.phoneHref}
                className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[11.5px] font-semibold text-white"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                {STORE.phone}
              </a>
            </div>

            <Link
              href="/dostawa-i-zwroty"
              className="inline-flex items-center gap-1.5 px-1 text-[11.5px] font-semibold text-steel underline decoration-ink/20 underline-offset-4 hover:text-ink"
            >
              Dostawa, zwroty i reklamacje
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
