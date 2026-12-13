import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  PackageCheck,
  Phone,
  ScanLine,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { CATEGORIES } from "@/lib/catalog";
import { categoryCollages, categoryFacets, catalogStats, displayCode, loadShoperMeta, queryShoperCatalog } from "@/lib/shoper/catalog";
import { SHOPER_CATEGORY_BY_KEY } from "@/lib/shoper/links";
import { buttonStyles } from "@/components/ui/button";
import { CategoryGrid } from "@/components/storefront/category-grid";
import { ReviewCard } from "@/components/storefront/review-card";
import { SearchBar } from "@/components/storefront/search-bar";
import { SectionHeading } from "@/components/storefront/section-heading";
import { TrustStrip } from "@/components/storefront/trust-strip";
import { piecesLabel, STORE } from "@/components/storefront/site";
import { formatPLN } from "@/lib/utils";
import { VehicleFinder } from "@/components/storefront/vehicle-finder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Używane części samochodowe — OEM zweryfikowany",
  description:
    "Oryginalne używane części samochodowe z Kruszwicy: reflektory, alternatory, turbosprężarki, zawieszenie. Numer OEM sprawdzony, stan opisany egzemplarz po egzemplarzu, gwarancja 12 miesięcy i wysyłka 24 h.",
  alternates: { canonical: "/" },
};

const REVIEWS = [
  {
    quote:
      "Reflektor do Golfa przyszedł dokładnie taki, jak w opisie. Numer OEM się zgadzał, a drobne rysy na kloszu były uczciwie pokazane. Montaż zajął pół godziny.",
    name: "Marek W.",
    city: "Inowrocław",
    car: "Volkswagen Golf VII",
    rating: 5,
  },
  {
    quote:
      "Potrzebowałam alternatora na cito. Zadzwoniłam, pan sprawdził dostępność przy mnie i wysłał tego samego dnia. Działa bez zarzutu, gwarancja też się zgadza.",
    name: "Anna K.",
    city: "Bydgoszcz",
    car: "Volkswagen Passat B8",
    rating: 5,
  },
  {
    quote:
      "Lampa tylna do Octavii opisana co do jednego zaczepu. Jeden był pęknięty i wiedziałem o tym przed zakupem. Wolę tak, niż dowiadywać się po rozpakowaniu.",
    name: "Tomasz R.",
    city: "Toruń",
    car: "Skoda Octavia III",
    rating: 4,
  },
];

const STEPS = [
  {
    number: "01",
    title: "Szukasz",
    text: "Po numerze OEM, nazwie albo aucie, z którego pochodzi część. Filtry zawężają katalog do konkretnej marki, modelu i strony montażu.",
  },
  {
    number: "02",
    title: "Sprawdzamy OEM i stan",
    text: "Potwierdzamy numer w katalogu producenta i opisujemy każdy egzemplarz: stan, stronę montażu, kolor, ślady użytkowania. Bez zbiorczych opisów.",
  },
  {
    number: "03",
    title: "Wysyłamy w 24 h",
    text: "Pakujemy część bezpiecznie i nadajemy InPost, DPD lub DHL. Możesz też odebrać osobiście w Kruszwicy — od poniedziałku do soboty.",
  },
];

export default function HomePage() {
  const { items: featured } = queryShoperCatalog({ page: 1, pageSize: 8, sort: "newest" });
  const stats = catalogStats();
  const meta = loadShoperMeta();
  const facets = categoryFacets(meta, 500);
  const collages = categoryCollages(meta, 4);
  const facetCount = new Map(facets.map((facet) => [facet.id, facet.count]));
  const categoryCounts = Object.fromEntries(
    CATEGORIES.map((category) => {
      const mapped = SHOPER_CATEGORY_BY_KEY[category.key];
      return [category.key, mapped ? facetCount.get(mapped.id) ?? 0 : 0];
    }),
  ) as Record<string, number>;
  const unitsAvailable = stats.inStock;

  return (
    <>
      {/* 1 — Hero */}
      <section className="grain relative overflow-hidden bg-ink text-paper">
        <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          className="absolute -left-40 top-0 size-[520px] rounded-full bg-accent/20 blur-[140px]"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-20 right-0 size-[360px] rounded-full bg-signal/[0.07] blur-[120px]"
          aria-hidden="true"
        />

        <div className="container-x relative grid gap-12 pb-16 pt-12 md:pb-24 md:pt-16 lg:grid-cols-[1.04fr_.96fr] lg:items-center lg:gap-14 lg:pb-28 lg:pt-20">
          <div className="max-w-2xl">
            <p className="u-eyebrow flex items-center gap-3 text-paper/55">
              <span className="inline-block h-px w-8 bg-accent" aria-hidden="true" />
              Używane części OEM • Kruszwica
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.55rem,6vw,5.1rem)] font-semibold leading-[0.93] tracking-[-0.055em]">
              Każda część ma swoją historię.
              <span className="mt-2 block text-paper/55">My znamy każdą z nich.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-paper/60 md:text-[15px]">
              Reflektory, alternatory, turbosprężarki i zawieszenie z konkretnych aut. Sprawdzamy numer OEM,
              opisujemy stan egzemplarza i wysyłamy w 24 h. Bez zgadywania, czy będzie pasować.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/sklep" className={buttonStyles({ size: "lg", className: "group" })}>
                Przeglądaj części
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <a
                href="#szukaj-oem"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/15 text-paper hover:border-white/35 hover:bg-white/[0.06]",
                })}
              >
                <ScanLine className="size-4" aria-hidden="true" />
                Sprawdź po numerze OEM
              </a>
            </div>

            <div id="szukaj-oem" className="mt-8 max-w-xl scroll-mt-28">
              <p className="u-label mb-2 block text-paper/50">Numer OEM, nazwa części lub model auta</p>
              <SearchBar variant="hero" />
              <p className="mt-2.5 flex items-center gap-2 text-[10.5px] text-paper/50">
                <span className="size-1 rounded-full bg-signal" aria-hidden="true" />
                Min. 2 znaki. Podpowiedzi pojawiają się na żywo.
              </p>
            </div>

            <ul className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-2.5 text-[11.5px] text-paper/60 sm:grid-cols-4">
              {["OEM zweryfikowany", "Opis egzemplarza", "Gwarancja 12 mies.", "Wysyłka 24 h"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-7 font-mono text-[9.5px] uppercase tracking-[0.14em] text-paper/45">
              {piecesLabel(stats.active)} w katalogu • {unitsAvailable} egzemplarzy • 11 kategorii
            </p>
          </div>

          <div className="group relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div
              className="absolute inset-8 rounded-full bg-accent/25 blur-[90px] transition-opacity duration-700 group-hover:opacity-90"
              aria-hidden="true"
            />
            <div className="relative rounded-[2.2rem] border border-white/10 bg-white/[0.035] p-2.5">
              <div className="relative overflow-hidden rounded-[1.7rem] bg-paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero/reflektor.jpg"
                  alt="Reflektor przedni VW Tiguan I 5N1941032AB — egzemplarz z magazynu w Kruszwicy"
                  fetchPriority="high"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-[1.1s] ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 right-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/60 backdrop-blur">
                  Reflektor VW Tiguan • 5N1941032AB
                </span>
              </div>
            </div>

            <div className="absolute left-1 top-5 flex items-center gap-2.5 rounded-xl border border-ink/8 bg-paper/95 px-3 py-2 shadow-lift md:-left-6 md:top-9">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-moss-soft text-moss">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-mono text-[7.5px] uppercase tracking-[0.14em] text-steel">
                  OEM zweryfikowany
                </span>
                <span className="mt-0.5 block text-[11px] font-semibold text-ink">5N1941032AB</span>
              </span>
            </div>

            <div className="absolute -right-1 top-1/3 flex items-center gap-2.5 rounded-xl border border-ink/8 bg-paper/95 px-3 py-2 shadow-lift md:-right-6">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-dark">
                <PackageCheck className="size-3.5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-mono text-[7.5px] uppercase tracking-[0.14em] text-steel">Dostępność</span>
                <span className="mt-0.5 block text-[11px] font-semibold text-ink">1 szt. — ten egzemplarz</span>
              </span>
            </div>

            <div className="absolute -bottom-4 left-3 flex items-center gap-2.5 rounded-xl border border-ink/8 bg-paper/95 px-3 py-2 shadow-lift md:-left-5 md:bottom-10">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper">
                <Truck className="size-3.5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-mono text-[7.5px] uppercase tracking-[0.14em] text-steel">Wysyłka</span>
                <span className="mt-0.5 block text-[11px] font-semibold text-ink">24 h • InPost / DPD / DHL</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2 — Trust pillars */}
      <TrustStrip />

      {/* 3 — Vehicle finder */}
      <section className="border-b border-line bg-paper">
        <div className="container-x grid gap-8 py-14 md:py-20 lg:grid-cols-[.92fr_1.08fr] lg:items-center lg:gap-16">
          <SectionHeading
            eyebrow="Dobór części"
            title={
              <>
                Znajdź część
                <br />
                do swojego auta.
              </>
            }
            description="Wybierz markę, model i rocznik. Pokażemy egzemplarze z magazynu, które pochodzą z tego samego modelu — a dopasowanie zawsze możesz potwierdzić numerem OEM."
          />
          <VehicleFinder />
        </div>
      </section>

      {/* 4 — Categories */}
      <section className="bg-paper py-16 md:py-24" id="kategorie">
        <div className="container-x">
          <SectionHeading
            eyebrow="Katalog"
            title={
              <>
                Od reflektora
                <br />
                po zawieszenie.
              </>
            }
            description="Jedenaście układów, jedna zasada: każdy egzemplarz jest sprawdzony i opisany osobno. Wybierz kategorię albo od razu przejdź do wszystkich części."
            action={
              <Link
                href="/sklep"
                className={buttonStyles({ variant: "outline", size: "md", className: "group" })}
              >
                Cały katalog
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 md:mt-12">
            <CategoryGrid counts={categoryCounts} images={collages} />
          </div>
        </div>
      </section>

      {/* 5 — Featured products */}
      <section className="border-y border-line bg-paper-2/40 py-16 md:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Wybrane z magazynu"
            title={
              <>
                Egzemplarze, które warto
                <br />
                zobaczyć bliżej.
              </>
            }
            description="Sortowane po zainteresowaniu klientów. Każda karta prowadzi do pełnego raportu egzemplarza: numeru OEM, stanu i historii dawcy."
            action={
              <Link
                href="/sklep"
                className={buttonStyles({ variant: "dark", size: "md", className: "group" })}
              >
                Zobacz wszystkie
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 grid grid-cols-2 gap-3 md:mt-12 md:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {featured.map((product) => (
              <Link
                key={product.id}
                href={`/sklep/${product.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white/80 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ink/[0.04]">
                  {product.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.img}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-steel-light">
                      <PackageCheck className="size-7" aria-hidden="true" />
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-paper/90 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink">
                    {product.stock > 0 ? `${product.stock} szt.` : "niedostępny"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">{product.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-steel">
                    {displayCode(product.code) ? `Kod ${displayCode(product.code)}` : "brak kodu"}
                  </p>
                  <p className="mt-auto pt-2 text-[15px] font-semibold text-ink">{formatPLN(product.price)}</p>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-8 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-steel">
            {piecesLabel(stats.active)} dostępnych w sklepie • aktualizowane na bieżąco
          </p>
        </div>
      </section>

      {/* 6 — How it works */}
      <section className="bg-paper py-16 md:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Jak to działa"
            title="Trzy kroki. Zero domysłów."
            description="Kupujesz konkretny egzemplarz, nie losową część z magazynu. Proces jest krótki, bo po drodze nie ma niepotrzebnych ogniw."
          />
          <ol className="mt-10 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
            {STEPS.map((step, index) => (
              <li key={step.number} className="relative border-t border-ink/15 pt-6">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-accent">{step.number}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-steel-light">
                    {index === STEPS.length - 1 ? "Wysyłka" : index === 0 ? "Wybór" : "Weryfikacja"}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[21px] font-semibold leading-tight tracking-[-0.035em]">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-sm text-[12.5px] leading-relaxed text-steel">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7 — Why us */}
      <section className="grain relative overflow-hidden border-y border-line bg-paper-2/50">
        <div className="container-x relative grid gap-10 py-16 md:py-24 lg:grid-cols-[1.1fr_.9fr] lg:gap-20">
          <div>
            <p className="u-eyebrow flex items-center gap-2.5 text-steel">
              <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
              Dlaczego my
            </p>
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(1.9rem,3.5vw,3.1rem)] font-semibold leading-[1.03] tracking-[-0.05em]">
              Nie sprzedajemy „części z ogłoszenia”.
              <span className="text-steel"> Sprzedajemy konkretny egzemplarz, który przeszedł przez czyjeś ręce.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[13.5px] leading-relaxed text-steel">
              Rozbiórka to nie magazyn anonimowych pudeł. Każda część ma dawcę, numer OEM i stan, który da się opisać.
              Robimy to po ludzku: mówimy o rysach, brakach i naprawach, zamiast pisać „stan bardzo dobry” i liczyć,
              że nikt nie zapyta.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/o-nas" className={buttonStyles({ variant: "dark", size: "md" })}>
                Poznaj nasz magazyn
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href={STORE.phoneHref}
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                <Phone className="size-4" aria-hidden="true" />
                {STORE.phone}
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 self-center md:gap-4">
            {[
              { value: "12 mies.", label: "gwarancji rozruchowej na każdą część" },
              { value: "24 h", label: "na nadanie przesyłki po potwierdzeniu płatności" },
              { value: "100%", label: "egzemplarzy z indywidualnym opisem stanu" },
              { value: "1:1", label: "opis do numeru egzemplarza — nie do modelu" },
            ].map((stat, index) => (
              <div
                key={stat.value}
                className={`rounded-2xl border border-ink/8 p-5 ${index === 0 ? "bg-ink text-paper" : "bg-white/70"}`}
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.05em]">
                    {stat.value}
                  </span>
                  <span className={`mt-2 block text-[10.5px] leading-snug ${index === 0 ? "text-paper/55" : "text-steel"}`}>
                    {stat.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 8 — Reviews */}
      <section className="bg-paper py-16 md:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Opinie"
            title="Klienci wracają po konkretny numer."
            description="Kilka opinii z naszej skrzynki. Nie zbieramy ich hurtowo — trafiają do nas po prostu po zakupie."
          />
          <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3">
            {REVIEWS.map((review) => (
              <ReviewCard key={review.name} {...review} />
            ))}
          </div>
          <p className="mt-6 text-[10.5px] text-steel">
            Opinie z naszej skrzynki. Imiona skrócone, miejscowości zgodnie z relacją.
          </p>
        </div>
      </section>

      {/* 9 — CTA */}
      <section className="grain relative overflow-hidden bg-ink py-16 text-paper md:py-24">
        <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="absolute -right-20 top-0 size-[420px] rounded-full bg-accent/20 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:gap-16">
            <div>
              <p className="u-eyebrow flex items-center gap-2.5 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                Nie wiesz, czy pasuje?
              </p>
              <h2 className="mt-5 max-w-2xl font-display text-[clamp(2.1rem,4.5vw,3.8rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
                Zadzwoń. Sprawdzimy
                <br />
                numer przy Tobie.
              </h2>
              <p className="mt-5 max-w-lg text-[13.5px] leading-relaxed text-paper/55">
                Podaj numer OEM albo VIN — powiemy, czy mamy część, jaka jest jej historia i czy na pewno pasuje do
                Twojego auta. Bez formularzy i bez czekania na e-mail.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href={STORE.phoneHref}
                className="inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-accent px-6 text-[14px] font-semibold text-white transition-colors hover:bg-accent-dark"
              >
                <Phone className="size-4" aria-hidden="true" />
                {STORE.phone}
              </a>
              <a
                href={STORE.emailHref}
                className="inline-flex h-[54px] items-center justify-center gap-2.5 rounded-full border border-white/15 px-6 text-[13.5px] font-semibold text-paper transition-colors hover:border-white/35 hover:bg-white/[0.06]"
              >
                <Mail className="size-4" aria-hidden="true" />
                {STORE.email}
              </a>
              <p className="mt-1 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-paper/35">
                Pon.–pt. 8:00–17:00 • sob. 8:00–13:00
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
