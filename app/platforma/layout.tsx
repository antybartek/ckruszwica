import type { Metadata } from "next";
import { PlatformFooter, PlatformHeader } from "@/components/platform/chrome";
import { PLATFORM } from "@/lib/platform/config";

export const metadata: Metadata = {
  title: {
    default: "PartsFlow — jeden system zamiast pięciu",
    template: "%s · PartsFlow",
  },
  description:
    "PartsFlow łączy stronę, aplikację AI do produktów, synchronizację sprzedaży, faktury i KSeF w jeden panel dla sprzedawców części. 500 zł/mies. Bez prowizji od sprzedaży.",
  keywords: [
    "platforma dla sprzedawców części",
    "BaseLinker alternatywa",
    "Shoper alternatywa",
    "AI opisy produktów",
    "sprzedaż części Allegro OLX Otomoto",
    "multichannel automotive",
  ],
  openGraph: {
    type: "website",
    locale: "pl_PL",
    siteName: PLATFORM.name,
    title: "PartsFlow — jeden system zamiast pięciu",
    description:
      "Dodaj część raz. AI czyta OEM, uzupełnia formularze, przygotowuje zdjęcia i publikuje na 4 kanałach. 500 zł/mies.",
    images: [{ url: "/marketing/og-platforma.png", width: 1200, height: 628, alt: "PartsFlow — jeden system zamiast pięciu" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PartsFlow — jeden system zamiast pięciu",
    description: "AI + sklep + marketplace + social w jednym panelu. 500 zł/mies.",
    images: ["/marketing/og-platforma.png"],
  },
  robots: { index: true, follow: true },
};

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pf-theme min-h-screen bg-ink text-paper">
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-paper px-5 py-3 text-[13px] font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Przejdź do treści
      </a>
      <PlatformHeader />
      <main id="main">{children}</main>
      <PlatformFooter />
    </div>
  );
}
