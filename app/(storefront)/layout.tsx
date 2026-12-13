import { CartDrawer } from "@/components/storefront/cart-drawer";
import { Footer } from "@/components/storefront/footer";
import { Header } from "@/components/storefront/header";
import { ANNOUNCEMENTS, OPENING_HOURS, SITE_URL, STORE } from "@/components/storefront/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["AutoPartsStore", "LocalBusiness"],
  "@id": `${SITE_URL}/#store`,
  name: STORE.name,
  legalName: STORE.legalName,
  url: SITE_URL,
  image: `${SITE_URL}/products/reflektor.svg`,
  logo: `${SITE_URL}/icon.svg`,
  telephone: STORE.phone,
  email: STORE.email,
  taxID: STORE.nip,
  priceRange: "$$",
  currenciesAccepted: "PLN",
  paymentAccepted: "BLIK, Przelewy24, PayU, PayPal, przelew bankowy",
  address: {
    "@type": "PostalAddress",
    streetAddress: STORE.street,
    postalCode: STORE.postalCode,
    addressLocality: STORE.city,
    addressRegion: "kujawsko-pomorskie",
    addressCountry: "PL",
  },
  areaServed: [
    { "@type": "City", name: "Kruszwica" },
    { "@type": "City", name: "Inowrocław" },
    { "@type": "City", name: "Bydgoszcz" },
    { "@type": "City", name: "Toruń" },
  ],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "08:00",
      closes: "13:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Używane części samochodowe OEM",
    itemListElement: [
      "Reflektory",
      "Lampy tylne",
      "Alternatory",
      "Rozruszniki",
      "Zderzaki",
      "Lusterka",
      "Turbosprężarki",
      "Elektronika",
      "Zawieszenie",
      "Chłodnice",
    ].map((name) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Product", name },
    })),
  },
};

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-[13px] font-semibold text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Przejdź do treści
      </a>

      <div className="relative overflow-hidden bg-ink text-paper">
        <div className="container-x flex h-9 items-center justify-center gap-x-5 gap-y-1 overflow-hidden sm:justify-between">
          {ANNOUNCEMENTS.map((item, index) => (
            <span
              key={item}
              className={[
                "items-center gap-2 whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-paper/65",
                ["flex", "flex", "hidden sm:flex", "hidden lg:flex", "hidden xl:flex"][index] ?? "hidden",
              ].join(" ")}
            >
              <span className="size-1 rounded-full bg-signal" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
        <p className="sr-only">
          {ANNOUNCEMENTS.join(" • ")}. Godziny otwarcia: {OPENING_HOURS[0].days} {OPENING_HOURS[0].hours},{" "}
          {OPENING_HOURS[1].days} {OPENING_HOURS[1].hours}.
        </p>
      </div>

      <Header />

      <main id="main" className="flex-1">
        {children}
      </main>

      <Footer />
      <CartDrawer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
