"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { PlatformMark, PlatformWordmark } from "@/components/platform/brand-mark";
import { NAV, PLATFORM } from "@/lib/platform/config";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Logo                                                                      */
/* -------------------------------------------------------------------------- */

export function PlatformLogo({
  variant = "dark",
  href = "/platforma",
  compact = false,
  className,
}: {
  variant?: "dark" | "light";
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5 no-underline", className)} aria-label="PartsFlow — strona główna">
      <PlatformMark variant={variant} />
      {!compact && <PlatformWordmark variant={variant} />}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Przyciski                                                                 */
/* -------------------------------------------------------------------------- */

const CTA = {
  primary:
    "bg-accent text-white shadow-[0_1px_0_rgba(255,255,255,.25)_inset,0_12px_30px_-14px_rgba(108,77,255,.9)] hover:bg-accent-dark",
  dark: "bg-ink text-paper hover:bg-ink-2",
  light: "bg-paper text-ink hover:bg-white",
  ghostDark: "border border-white/20 text-paper hover:border-white/40 hover:bg-white/[0.06]",
  ghostLight: "border border-ink/15 text-ink hover:border-ink/35 hover:bg-ink/[0.04]",
} as const;

export function PlatformCta({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  icon = false,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof CTA;
  size?: "sm" | "md" | "lg";
  className?: string;
  icon?: boolean;
  external?: boolean;
}) {
  const sizes = {
    sm: "h-9 px-4 text-[12px]",
    md: "h-11 px-5 text-[13px]",
    lg: "h-[54px] px-7 text-[14.5px]",
  };
  const cls = cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 active:scale-[.985]",
    CTA[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {children}
      {icon && <ArrowUpRight className="size-4" aria-hidden="true" />}
    </>
  );
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Nagłówek                                                                  */
/* -------------------------------------------------------------------------- */

export function PlatformHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-[60] border-b border-white/8 bg-ink/88 text-paper backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] w-full max-w-[1480px] items-center gap-6 px-5 md:px-8 xl:px-12">
        <PlatformLogo variant="light" />

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Nawigacja PartsFlow">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-colors",
                isActive(item.href) ? "bg-white/[0.08] text-paper" : "text-paper/55 hover:bg-white/[0.045] hover:text-paper",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/panel"
            className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-4 text-[12.5px] font-semibold text-paper/80 transition-colors hover:border-white/35 hover:text-paper sm:inline-flex"
          >
            Demo panelu
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          <PlatformCta href="/platforma/start" size="sm" className="hidden sm:inline-flex">
            Zamów wdrożenie
          </PlatformCta>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-white/15 text-paper lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Zamknij menu" : "Otwórz menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/8 bg-ink px-5 pb-5 pt-3 lg:hidden">
          <nav className="grid gap-1" aria-label="Nawigacja mobilna PartsFlow">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 font-display text-[18px] font-semibold tracking-[-0.03em] text-paper/85 hover:bg-white/[0.05]"
              >
                {item.label}
                <ArrowUpRight className="size-4 text-paper/30" aria-hidden="true" />
              </Link>
            ))}
            <Link
              href="/panel"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-between rounded-xl border border-white/12 px-3 py-3 text-[13px] font-semibold text-paper"
            >
              Otwórz demo panelu
              <ArrowUpRight className="size-4 text-accent" aria-hidden="true" />
            </Link>
            <Link
              href="/platforma/start"
              onClick={() => setOpen(false)}
              className="mt-1 flex h-11 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-white"
            >
              Zamów wdrożenie
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stopka                                                                    */
/* -------------------------------------------------------------------------- */

const FOOTER_LINKS = [
  { href: "/platforma#flow", label: "Flow produktu" },
  { href: "/platforma#moduly", label: "Moduły" },
  { href: "/platforma/szablony", label: "Szablony" },
  { href: "/platforma/sklepy", label: "Aktualne sklepy" },
  { href: "/platforma/edytor", label: "Edytor wyglądu" },
  { href: "/platforma#cennik", label: "Cennik" },
  { href: "/platforma/materialy", label: "Materiały promocyjne" },
] as const;

export function PlatformFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/8 bg-ink text-paper">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 top-0 size-[420px] rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1480px] px-5 py-14 md:px-8 xl:px-12">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <PlatformLogo variant="light" />
            <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-paper/55">
              Jeden system dla sprzedawców części: sklep, marketplace, AI, zdjęcia, social i synchronizacja stanów.
              Zbudowany na sklepie Części Kruszwica, nie na slajdach.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["P24", "PayU", "PayPal", "InPost", "DPD", "DHL"].map((label) => (
                <span key={label} className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-paper/55">
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="u-label mb-4 text-paper/35">Platforma</p>
            <ul className="space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[12.5px] text-paper/65 transition-colors hover:text-paper">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="u-label mb-4 text-paper/35">Demo</p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="text-[12.5px] text-paper/65 transition-colors hover:text-paper">
                  Sklep Części Kruszwica
                </Link>
              </li>
              <li>
                <Link href="/panel" className="text-[12.5px] text-paper/65 transition-colors hover:text-paper">
                  Panel operacyjny
                </Link>
              </li>
              <li>
                <Link href="/panel/produkty/nowy" className="text-[12.5px] text-paper/65 transition-colors hover:text-paper">
                  Kreator AI
                </Link>
              </li>
              <li>
                <Link href="/panel/marketing/szablony" className="text-[12.5px] text-paper/65 transition-colors hover:text-paper">
                  Szablony social
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="u-label mb-4 text-paper/35">Kontakt</p>
            <ul className="space-y-2.5 text-[12.5px] text-paper/65">
              <li>
                <a href={`mailto:${PLATFORM.email}`} className="transition-colors hover:text-paper">
                  {PLATFORM.email}
                </a>
              </li>
              <li>
                <Link href="/platforma/start" className="transition-colors hover:text-paper">
                  Zamów wdrożenie
                </Link>
              </li>
              <li>
                <Link href="/platforma/materialy" className="transition-colors hover:text-paper">
                  Media kit
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-6 text-[10.5px] text-paper/40 md:flex-row md:items-center md:justify-between">
          <p>
            © {PLATFORM.since}–2026 {PLATFORM.name}. Ceny netto w PLN. Demo produktu — płatności i publikacje w panelu są symulowane.
          </p>
          <p className="font-mono uppercase tracking-[0.14em]">Jeden produkt. Wszystkie kanały. Jedna prawda o stanie.</p>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pomocnicze sekcje                                                         */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div className="max-w-3xl">
        <p className={cn("u-eyebrow mb-4 flex items-center gap-2", tone === "dark" ? "text-paper/45" : "text-steel")}>
          <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className={cn("text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[0.98]", tone === "dark" ? "text-paper" : "text-ink")}>
          {title}
        </h2>
        {description && (
          <p className={cn("mt-5 max-w-2xl text-[14px] leading-relaxed", tone === "dark" ? "text-paper/60" : "text-steel")}>{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Dot({ className }: { className?: string }) {
  return <span className={cn("inline-block size-1.5 rounded-full bg-current", className)} aria-hidden="true" />;
}
