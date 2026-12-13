import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, MapPin, Phone, ScanLine, ShieldCheck, Truck } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { STORE } from "@/components/storefront/site";

export const metadata: Metadata = {
  title: "O nas — magazyn części w Kruszwicy",
  description:
    "Części Kruszwica: używane, oryginalne części samochodowe z konkretnych egzemplarzy. Weryfikacja OEM, uczciwy opis stanu i gwarancja 12 miesięcy.",
  alternates: { canonical: "/o-nas" },
};

const VALUES = [
  {
    icon: ScanLine,
    title: "Numer OEM przede wszystkim",
    text: "Zanim część trafi do katalogu, sprawdzamy numer w katalogu producenta. Jeśli nie jesteśmy pewni — nie zgadujemy. Szukamy dalej albo mówimy wprost, że numer wymaga potwierdzenia.",
  },
  {
    icon: Check,
    title: "Opis egzemplarza, nie modelu",
    text: "Dwa reflektory tego samego modelu mogą mieć zupełnie inny stan. Dlatego opisujemy każdą sztukę osobno: rysy, zaczepy, kolor, kompletność. To, co widzisz w raporcie, jest w paczce.",
  },
  {
    icon: ShieldCheck,
    title: "Odpowiedzialność za część",
    text: "Dajemy 12 miesięcy gwarancji rozruchowej i 14 dni na zwrot. Jeśli część nie pasuje, nie zostawiamy Cię z problemem — pomagamy znaleźć właściwą.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper">
      <section className="border-b border-line">
        <div className="container-x grid gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-16">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              O nas
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
              Części z Kruszwicy.
              <span className="block text-steel">Opisane po ludzku.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[14px] leading-relaxed text-steel">
              Prowadzimy magazyn używanych, oryginalnych części samochodowych. Pracujemy z konkretnymi egzemplarzami:
              każda część ma swojego dawcę, numer OEM i stan, który da się opisać. Nie sprzedajemy „czegoś z półki” —
              sprzedajemy dokładnie tę sztukę, którą widzisz w katalogu.
            </p>
            <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-steel">
              Najczęściej trafiają do nas auta z rozbiórki, które są zbyt dobre, żeby iść na złom. Wyciągamy z nich to,
              co ma jeszcze życie: reflektory, alternatory, turbosprężarki, zawieszenie. Resztę oddajemy do recyklingu.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/czesci" className={buttonStyles({ size: "lg" })}>
                Zobacz katalog
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href={STORE.phoneHref} className={buttonStyles({ variant: "outline", size: "lg" })}>
                <Phone className="size-4" aria-hidden="true" />
                {STORE.phone}
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="studio relative overflow-hidden rounded-3xl border border-ink/10">
              <div className="grid-lines-dark absolute inset-0 opacity-40" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/products/reflektor.svg"
                alt="Reflektor przedni LED — wizualizacja części z magazynu"
                className="relative w-full"
              />
              <span className="absolute bottom-4 right-5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink/35">
                Magazyn • Kruszwica
              </span>
            </div>
            <div className="absolute -bottom-5 left-4 max-w-[250px] rounded-2xl border border-ink/10 bg-paper px-4 py-3 shadow-lift md:-left-6">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-steel">Odbiór osobisty</p>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug">
                {STORE.street}, {STORE.postalCode} {STORE.city}
              </p>
              <p className="mt-1 text-[10px] text-steel">pon.–pt. 8:00–17:00 • sob. 8:00–13:00</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper py-14 md:py-20">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Nasze podejście
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              Używana część nie musi oznaczać ryzyka.
            </h2>
            <p className="mt-4 text-[13px] leading-relaxed text-steel">
              Ryzyko bierze się z niewiedzy: nie wiadomo, z jakiego auta część pochodzi, jaki ma numer i co jest z nią
              nie tak. My tę niewiedzę redukujemy do minimum — na tyle, na ile pozwala uczciwy opis.
            </p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-ink/10 bg-white/70 p-6">
                <span className="grid size-10 place-items-center rounded-full bg-paper-2 text-ink">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-[16px] font-semibold tracking-[-0.025em]">{title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-steel">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Magazyn
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              Możesz przyjechać
              <br />
              i zobaczyć część.
            </h2>
            <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-steel">
              Magazyn jest w Kruszwicy, przy ul. Goplańskiej. Jeśli chcesz obejrzeć egzemplarz przed zakupem — zadzwoń
              wcześniej, odłożymy go i pokażemy na miejscu. Przy okazji sprawdzisz numer OEM w swoim aucie.
            </p>
            <ul className="mt-6 space-y-3 text-[12px] text-steel">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {STORE.street}, {STORE.postalCode} {STORE.city}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <a href={STORE.phoneHref} className="font-semibold text-ink">
                  {STORE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Wysyłka InPost, DPD i DHL — nadanie w ciągu 24 h od płatności.</span>
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={STORE.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonStyles({ variant: "dark", size: "md" })}
              >
                <MapPin className="size-4" aria-hidden="true" />
                Otwórz w Google Maps
              </a>
              <Link href="/kontakt" className={buttonStyles({ variant: "outline", size: "md" })}>
                Napisz do nas
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { src: "/products/alternator.svg", label: "Alternatory" },
              { src: "/products/turbo.svg", label: "Turbosprężarki" },
              { src: "/products/zawieszenie.svg", label: "Zawieszenie" },
              { src: "/products/lampa-tylna.svg", label: "Lampy tylne" },
            ].map((item) => (
              <div key={item.src} className="studio relative overflow-hidden rounded-2xl border border-ink/8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt={`${item.label} — wizualizacja`} loading="lazy" className="aspect-[4/3] w-full object-contain p-4" />
                <span className="absolute bottom-2.5 left-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink/45">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2/50 py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
              Czego u nas nie znajdziesz
            </h2>
            <ul className="mt-5 space-y-3 text-[12.5px] leading-relaxed text-steel">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                Podróbek i części nieoryginalnych opisywanych jako OEM. Numer musi się zgadzać z katalogiem.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                Zbiorczych opisów typu „stan bardzo dobry” bez konkretów. U nas stan to usterki i ślady, nie hasło.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                Obietnicy, że mamy każdą część. Części, których nie ma, sprowadzamy na zamówienie — ale mówimy o tym
                wprost.
              </li>
            </ul>
          </div>
          <div className="flex flex-col justify-between rounded-3xl border border-ink/10 bg-white/70 p-6 md:p-8">
            <div>
              <p className="u-eyebrow text-steel">Porozmawiajmy</p>
              <p className="mt-3 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-tight tracking-[-0.035em]">
                Masz numer OEM? Sprawdzimy dostępność od razu.
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-steel">
                Telefon jest najszybszy. Jeśli wolisz pisać — wyślij numer części i model auta, odpowiemy w ciągu 24 h.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href={STORE.phoneHref} className={buttonStyles({ size: "md" })}>
                <Phone className="size-4" aria-hidden="true" />
                {STORE.phone}
              </a>
              <Link href="/kontakt" className={buttonStyles({ variant: "outline", size: "md" })}>
                Formularz kontaktowy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
