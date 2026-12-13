"use client";

import { usePathname } from "next/navigation";
import { Info } from "lucide-react";

const DEMO_ROUTES = ["/panel/wysylki", "/panel/ceny", "/panel/agenci", "/panel/marketing"];

/** Wyraźne oznaczenie ekranów, które nadal korzystają z danych demonstracyjnych. */
export function DemoDataBanner() {
  const pathname = usePathname();
  const isDemo = DEMO_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (!isDemo) return null;

  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-[11.5px] text-amber-900">
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>
        Ten ekran korzysta jeszcze z danych demonstracyjnych. Realne dane (katalog, stany, zamówienia, sprzedaż) są w
        zakładkach Przegląd, Produkty, Magazyn, Zamówienia, Sprzedaż i Katalog Shoper.
      </span>
    </div>
  );
}
