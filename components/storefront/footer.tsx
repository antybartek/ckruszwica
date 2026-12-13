import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { OPENING_HOURS, STORE } from "./site";

const CATALOG_LINKS = [
  { href: "/czesci", label: "Wszystkie części" },
  { href: "/czesci?category=reflektory", label: "Reflektory" },
  { href: "/czesci?category=lampy-tylne", label: "Lampy tylne" },
  { href: "/czesci?category=alternatory", label: "Alternatory" },
  { href: "/czesci?category=turbo", label: "Turbosprężarki" },
] as const;

const STORE_LINKS = [
  { href: "/o-nas", label: "O nas" },
  { href: "/dostawa-i-zwroty", label: "Jak kupujemy" },
  { href: "/platforma", label: "Platforma PartsFlow" },
  { href: "/dostawa-i-zwroty#zwroty", label: "Dostawa i zwroty" },
  { href: "/kontakt", label: "Kontakt" },
  { href: "/dostawa-i-zwroty#informacje-prawne", label: "Informacje prawne" },
] as const;

const PAYMENTS = ["BLIK", "Przelewy24", "PayU", "PayPal", "Przelew"] as const;
const SHIPPING = ["InPost", "DPD", "DHL", "Odbiór osobisty"] as const;

export function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-ink text-paper">
      <div className="grid-lines absolute inset-0 opacity-50" aria-hidden="true" />
      <div
        className="absolute -right-32 top-0 size-[420px] rounded-full bg-accent/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="container-x relative">
        <div className="grid gap-12 border-b border-white/10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
          <div className="lg:col-span-4">
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-paper/55">
              Używane, oryginalne części samochodowe z konkretnych egzemplarzy. Numer OEM sprawdzony,
              stan opisany uczciwie, gwarancja 12 miesięcy.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {PAYMENTS.map((method) => (
                <span
                  key={method}
                  className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/60"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <nav aria-label="Katalog" className="lg:col-span-2">
            <p className="u-label mb-4 text-paper/35">Katalog</p>
            <ul className="space-y-2.5">
              {CATALOG_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[12.5px] text-paper/65 transition-colors hover:text-paper"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Sklep" className="lg:col-span-2">
            <p className="u-label mb-4 text-paper/35">Sklep</p>
            <ul className="space-y-2.5">
              {STORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[12.5px] text-paper/65 transition-colors hover:text-paper"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="u-label mb-4 text-paper/35">Kontakt i magazyn</p>
            <ul className="space-y-3.5 text-[12.5px] text-paper/65">
              <li>
                <a
                  href={STORE.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-2.5 transition-colors hover:text-paper"
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>
                    {STORE.street}
                    <br />
                    {STORE.postalCode} {STORE.city}
                  </span>
                  <ArrowUpRight className="mt-0.5 size-3.5 opacity-0 transition-opacity group-hover:opacity-70" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href={STORE.phoneHref} className="flex items-center gap-2.5 transition-colors hover:text-paper">
                  <Phone className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {STORE.phone}
                </a>
              </li>
              <li>
                <a href={STORE.emailHref} className="flex items-center gap-2.5 transition-colors hover:text-paper">
                  <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {STORE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {OPENING_HOURS[0].days}: {OPENING_HOURS[0].hours}
                  <br />
                  {OPENING_HOURS[1].days}: {OPENING_HOURS[1].hours}
                </span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {SHIPPING.map((method) => (
                <span
                  key={method}
                  className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/60"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="relative border-b border-white/10 py-8">
          <p
            className="select-none font-display text-[clamp(2.5rem,8vw,8rem)] font-semibold leading-[0.82] tracking-[-0.06em] text-paper/[0.11]"
            aria-hidden="true"
          >
            CZĘŚCI
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> </span>
            KRUSZWICA
          </p>
        </div>

        <div className="flex flex-col gap-3 py-6 text-[10.5px] text-paper/45 md:flex-row md:items-center md:justify-between">
          <p>
            © 2026 {STORE.name} • NIP {STORE.nip} • Wszystkie ceny brutto w PLN.
          </p>
          <p className="font-mono uppercase tracking-[0.12em]">Części z historią. Opisane po ludzku.</p>
        </div>
      </div>
    </footer>
  );
}
