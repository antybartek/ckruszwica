import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CreditCard, MapPin, PackageCheck, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, PAYMENT_OPTIONS, SHIPPING_OPTIONS } from "@/lib/catalog";
import { buttonStyles } from "@/components/ui/button";
import { STORE } from "@/components/storefront/site";
import { formatPLN } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dostawa, płatności i zwroty",
  description:
    "Dostawa InPost, DPD i DHL, płatności BLIK, Przelewy24, PayU, PayPal i przelew. Zwroty 14 dni, gwarancja 12 miesięcy i procedura reklamacji w Częściach Kruszwica.",
  alternates: { canonical: "/dostawa-i-zwroty" },
};

const RETURN_STEPS = [
  {
    number: "01",
    title: "Napisz lub zadzwoń",
    text: "Poinformuj nas o odstąpieniu od umowy w ciągu 14 dni od otrzymania paczki. Podaj numer zamówienia i numer egzemplarza.",
  },
  {
    number: "02",
    title: "Zapakuj część",
    text: "Część powinna wrócić kompletna i nieuszkodzona przez montaż, najlepiej w oryginalnym opakowaniu ochronnym.",
  },
  {
    number: "03",
    title: "Wyślij paczkę",
    text: "Nadaj zwrot InPost, DPD lub DHL na adres magazynu. Koszt zwrotu ponosi klient, chyba że część była niezgodna z opisem.",
  },
  {
    number: "04",
    title: "Zwrot pieniędzy",
    text: "Po sprawdzeniu części zwracamy płatność tą samą metodą, w ciągu 14 dni od otrzymania zwrotu. Potwierdzenie wyślemy e-mailem.",
  },
];

const COMPLAINT_STEPS = [
  "Zgłoś usterkę telefonicznie lub e-mailem — podaj numer zamówienia, numer egzemplarza i krótki opis problemu.",
  "Dołącz zdjęcia lub krótki film pokazujący problem. To przyspiesza ocenę, ale nie jest warunkiem zgłoszenia.",
  "Odpowiadamy w ciągu 14 dni od zgłoszenia. Część może zostać poproszona o zwrot do magazynu — wtedy pokrywamy koszt przesyłki.",
  "Po uznaniu reklamacji wymieniamy część na sprawną (jeśli mamy egzemplarz), obniżamy cenę albo zwracamy pieniądze.",
];

export default function DeliveryPage() {
  return (
    <div className="bg-paper pb-20">
      <section className="border-b border-line">
        <div className="container-x py-14 md:py-20">
          <p className="u-eyebrow flex items-center gap-2.5 text-steel">
            <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
            Jak kupujemy
          </p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
            <div>
              <h1 className="max-w-2xl font-display text-[clamp(2.4rem,5.5vw,4.6rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
                Dostawa, płatności,
                <br />
                <span className="text-steel">zwroty i reklamacje.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[13.5px] leading-relaxed text-steel">
                Wszystko, co warto wiedzieć przed zakupem i po nim. Jeśli czegoś tu brakuje — zadzwoń, wyjaśnimy
                telefonicznie. Bez regulaminowych labiryntów.
              </p>
            </div>
            <nav aria-label="Sekcje informacji" className="flex flex-wrap gap-2">
              {[
                { href: "#dostawa", label: "Dostawa" },
                { href: "#platnosci", label: "Płatności" },
                { href: "#zwroty", label: "Zwroty" },
                { href: "#reklamacje", label: "Reklamacje" },
                { href: "#informacje-prawne", label: "Informacje prawne" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-ink/12 px-3.5 py-2 text-[11px] font-semibold text-steel transition-colors hover:border-ink/30 hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section id="dostawa" className="scroll-mt-24 border-b border-line py-14 md:py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="u-eyebrow flex items-center gap-2.5 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                Dostawa
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                Wysyłka w 24 h od potwierdzenia płatności.
              </h2>
              <p className="mt-3 text-[12.5px] leading-relaxed text-steel">
                Pakujemy części tak, żeby dojechały bez uszkodzeń: folia, wypełnienie i sztywne opakowanie. Śledzenie
                przesyłki dostaniesz e-mailem.
              </p>
            </div>
            <p className="rounded-full border border-ink/12 bg-white/60 px-4 py-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
              Odbiór osobisty: 0 zł
            </p>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {SHIPPING_OPTIONS.map((option) => {
              const Icon = option.id === "pickup" ? MapPin : Truck;
              return (
                <div key={option.id} className="flex h-full flex-col rounded-2xl border border-ink/10 bg-white/70 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-9 place-items-center rounded-full bg-paper-2 text-ink">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums">
                      {option.price === 0 ? "0 zł" : formatPLN(option.price, { decimals: true })}
                    </span>
                  </div>
                  <p className="mt-4 font-display text-[14.5px] font-semibold tracking-[-0.02em]">{option.label}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-steel">{option.description}</p>
                  <p className="mt-auto pt-4 font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel/80">
                    {option.carrier}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/20 bg-accent-soft/40 px-4 py-3.5">
            <Truck className="size-4 shrink-0 text-accent" aria-hidden="true" />
            <p className="text-[11.5px] leading-relaxed text-ink/80">
              <strong className="font-semibold">Darmowa dostawa od {formatPLN(FREE_SHIPPING_THRESHOLD)}.</strong> Próg liczymy od sumy
              części i stosujemy do InPost, DPD i DHL. Odbiór osobisty w Kruszwicy jest zawsze bezpłatny.
            </p>
          </div>
        </div>
      </section>

      <section id="platnosci" className="scroll-mt-24 border-b border-line bg-paper-2/40 py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Płatności
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              Płacisz tak,
              <br />
              jak Ci wygodnie.
            </h2>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-steel">
              Płatność online obsługuje operator (Przelewy24, PayU lub PayPal). Status zamówienia zmienia się po
              potwierdzeniu transakcji przez operatora — nie po samym powrocie na stronę sklepu.
            </p>
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 p-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
              <p className="text-[11px] leading-relaxed text-steel">
                Nie przechowujemy danych kart płatniczych. Całą transakcję realizuje operator płatności.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((option) => (
              <div key={option.id} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper-2">
                  <CreditCard className="size-4 text-ink" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold leading-tight">{option.label}</p>
                  <p className="mt-1 text-[10.5px] leading-snug text-steel">{option.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="zwroty" className="scroll-mt-24 border-b border-line py-14 md:py-20">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-start lg:gap-16">
            <div>
              <p className="u-eyebrow flex items-center gap-2.5 text-steel">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                Zwroty
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                14 dni na decyzję.
              </h2>
              <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-steel">
                Kupujesz na odległość, więc masz prawo odstąpić od umowy w ciągu 14 dni od otrzymania przesyłki. Nie
                musisz podawać przyczyny — wystarczy, że część wróci do nas w stanie pozwalającym ją sprzedać ponownie.
              </p>
              <ul className="mt-5 space-y-2 text-[11.5px] text-steel">
                {[
                  "Zwrot obejmuje cenę części i koszt najtańszej dostępnej dostawy.",
                  "Koszt odesłania paczki ponosi klient, chyba że część była niezgodna z opisem.",
                  "Pieniądze zwracamy tą samą metodą płatności, w ciągu 14 dni od otrzymania zwrotu.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-moss" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-2xl border border-ink/10 bg-white/70 p-4">
                <p className="text-[11px] leading-relaxed text-steel">
                  Chcesz zwrócić część? Napisz na{" "}
                  <a href={STORE.emailHref} className="font-semibold text-ink underline underline-offset-4">
                    {STORE.email}
                  </a>{" "}
                  z numerem zamówienia. Odpowiemy z adresem i instrukcją pakowania.
                </p>
              </div>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2">
              {RETURN_STEPS.map((step) => (
                <li key={step.number} className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-accent">{step.number}</span>
                    <RotateCcw className="size-4 text-steel" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-display text-[15px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-steel">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="reklamacje" className="scroll-mt-24 border-b border-line bg-paper-2/40 py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Gwarancja i reklamacje
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              12 miesięcy
              <br />
              gwarancji rozruchowej.
            </h2>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-steel">
              Gwarancja obejmuje prawidłowe działanie części w normalnych warunkach eksploatacji. Nie obejmuje
              uszkodzeń powstałych przy montażu, zużycia elementów eksploatacyjnych ani skutków nieprawidłowego
              podłączenia.
            </p>
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white/70 p-4">
              <PackageCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <p className="text-[11px] leading-relaxed text-steel">
                Zachowaj potwierdzenie zamówienia i numer egzemplarza — to wystarczy, żeby zgłosić reklamację. Nie
                wymagamy oryginalnego pudełka, ale zabezpiecz część na czas transportu.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-[18px] font-semibold tracking-[-0.025em]">Jak zgłosić reklamację</h3>
            <ol className="mt-4 space-y-3">
              {COMPLAINT_STEPS.map((step, index) => (
                <li key={step} className="flex gap-3 rounded-xl border border-ink/8 bg-white/60 p-3.5">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-[10px] font-semibold text-paper">
                    {index + 1}
                  </span>
                  <p className="text-[11.5px] leading-relaxed text-steel">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a href={STORE.phoneHref} className={buttonStyles({ size: "md" })}>
                <Phone className="size-4" aria-hidden="true" />
                {STORE.phone}
              </a>
              <a href={STORE.emailHref} className={buttonStyles({ variant: "outline", size: "md" })}>
                {STORE.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="informacje-prawne" className="scroll-mt-24 py-14 md:py-20">
        <div className="container-x">
          <div className="rounded-3xl border border-ink/10 bg-white/70 p-6 md:p-8">
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Informacje prawne
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,2.8vw,2.2rem)] font-semibold tracking-[-0.04em]">
              Sprzedawca i podstawy zakupu
            </h2>
            <div className="mt-5 grid gap-6 md:grid-cols-3">
              <div>
                <p className="u-label text-steel">Sprzedawca</p>
                <p className="mt-1.5 text-[12px] leading-relaxed">
                  {STORE.name}
                  <br />
                  {STORE.street}
                  <br />
                  {STORE.postalCode} {STORE.city}
                  <br />
                  NIP: <span className="font-mono text-[11px]">{STORE.nip}</span>
                </p>
              </div>
              <div>
                <p className="u-label text-steel">Kontakt</p>
                <p className="mt-1.5 text-[12px] leading-relaxed">
                  Telefon: {STORE.phone}
                  <br />
                  E-mail: {STORE.email}
                  <br />
                  Godziny: pon.–pt. 8–17, sob. 8–13
                </p>
              </div>
              <div>
                <p className="u-label text-steel">Twoje prawa</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-steel">
                  Prawo odstąpienia od umowy w ciągu 14 dni, gwarancja 12 miesięcy, możliwość zgłoszenia reklamacji
                  telefonicznie lub e-mailem. Spory konsumenckie można kierować do właściwego sądu lub do
                  Wojewódzkiego Inspektora Inspekcji Handlowej.
                </p>
              </div>
            </div>
            <p className="mt-6 border-t border-ink/8 pt-4 text-[10.5px] leading-relaxed text-steel">
              Pełny regulamin sprzedaży i polityka prywatności są dostępne w sklepie stacjonarnym oraz na życzenie —
              wyślemy je e-mailem. Dane osobowe przetwarzamy wyłącznie w celu realizacji zamówienia i kontaktu w jego
              sprawie.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line pt-12">
        <div className="container-x flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-[13px] leading-relaxed text-steel">
            Nadal nie wiesz, którą metodę wybrać? Zadzwoń — doradzimy przy konkretnym zamówieniu.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a href={STORE.phoneHref} className={buttonStyles({ size: "md" })}>
              <Phone className="size-4" aria-hidden="true" />
              {STORE.phone}
            </a>
            <Link href="/czesci" className={buttonStyles({ variant: "outline", size: "md" })}>
              Wróć do katalogu
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
