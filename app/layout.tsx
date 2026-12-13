import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/sora";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:4310"),
  title: {
    default: "Części Kruszwica — używane części samochodowe z gwarancją",
    template: "%s | Części Kruszwica",
  },
  description:
    "Oryginalne używane części samochodowe z Kruszwicy. Reflektory, alternatory, turbosprężarki i więcej. OEM zweryfikowany, gwarancja 12 miesięcy, wysyłka 24 h.",
  keywords: [
    "używane części samochodowe",
    "części Kruszwica",
    "reflektory używane",
    "alternatory",
    "turbosprężarki",
    "części OEM",
  ],
  authors: [{ name: "Części Kruszwica" }],
  openGraph: {
    type: "website",
    locale: "pl_PL",
    siteName: "Części Kruszwica",
    title: "Części Kruszwica — każda część ma swoją historię",
    description:
      "Oryginalne używane części samochodowe. Weryfikacja OEM, stan opisany uczciwie, gwarancja 12 miesięcy i wysyłka w 24 h.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B0E12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
