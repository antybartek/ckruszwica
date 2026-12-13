import type { Metadata } from "next";
import {
  AudienceSection,
  CostSection,
  CurrentStoresSection,
  FaqSection,
  FinalCta,
  MaterialsTeaser,
  ModulesSection,
  PackagePillarsSection,
  PilotSection,
  PlatformHero,
  PricingSection,
  ProblemSection,
  RafalStory,
  TemplatesSection,
} from "@/components/platform/landing";
import { FlowDemo } from "@/components/platform/flow-demo";
import { PLATFORM, PLANS } from "@/lib/platform/config";

export const metadata: Metadata = {
  title: { absolute: "PartsFlow — dodaj część raz, sprzedawaj wszędzie" },
  description:
    "Platforma dla sprzedawców części: AI czyta OEM, uzupełnia formularze, robi zdjęcia i publikuje na Allegro, Otomoto, OLX i w sklepie. 500 zł/mies., 3 000 zł/rok lub 9 000 zł SELF (+ serwer).",
  alternates: { canonical: "/platforma" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: PLATFORM.name,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Jeden system dla sprzedawców części: sklep, marketplace, AI do opisów i zdjęć, social media oraz synchronizacja stanów.",
  url: PLATFORM.url,
  offers: PLANS.map((plan) => ({
    "@type": "Offer",
    name: plan.name,
    price: plan.price,
    priceCurrency: "PLN",
    availability: "https://schema.org/InStock",
    url: `${PLATFORM.url}/start?plan=${plan.id}`,
  })),
  featureList: [
    "AI odczyt OEM i uzupełnianie formularzy",
    "Publikacja na Allegro, Otomoto, OLX i w sklepie",
    "Usuwanie tła i poprawa jakości zdjęć",
    "Posty social z produktu",
    "Płatności Przelewy24, PayU, PayPal",
    "Kurierzy InPost, DPD, DHL",
    "Edytor wyglądu sklepu i 12 szablonów",
    "Faktury, KSeF i raporty sprzedaży",
  ],
};

export default function PlatformPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PlatformHero />
      <ProblemSection />
      <PackagePillarsSection />
      <FlowDemo />
      <ModulesSection />
      <AudienceSection />
      <TemplatesSection />
      <CurrentStoresSection />
      <PricingSection />
      <CostSection />
      <RafalStory />
      <PilotSection />
      <MaterialsTeaser />
      <FaqSection />
      <FinalCta />
    </>
  );
}
