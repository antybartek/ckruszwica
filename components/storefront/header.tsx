"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, Menu, Phone, ShoppingBag } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Sheet } from "@/components/ui/overlay";
import { cartCount, useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { OPENING_HOURS, STORE } from "./site";
import { SearchBar } from "./search-bar";

const NAV = [
  { href: "/czesci", label: "Części" },
  { href: "/sklep", label: "Katalog" },
  { href: "/czesci#marki", label: "Marki" },
  { href: "/dostawa-i-zwroty", label: "Jak kupujemy" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const count = useCart((state) => cartCount(state.lines));
  const openCart = useCart((state) => state.open);

  useEffect(() => setMounted(true), []);

  const isActive = (href: string) => {
    if (href === "/czesci") return pathname === "/czesci" || pathname.startsWith("/czesci/");
    if (href.startsWith("/czesci#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-ink/8 bg-paper/95 backdrop-blur-md">
        <div className="container-x flex h-16 items-center gap-3 md:h-[68px] md:gap-5">
          <Logo />

          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Nawigacja główna">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3 py-2 text-[13px] font-semibold transition-colors",
                  isActive(item.href) ? "text-ink" : "text-steel hover:text-ink",
                )}
              >
                {item.label}
                {isActive(item.href) && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-accent" aria-hidden="true" />
                )}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden w-[230px] md:block xl:w-[300px]">
            <SearchBar variant="header" />
          </div>

          <a
            href={STORE.phoneHref}
            className="hidden items-center gap-2 text-[12.5px] font-semibold text-ink transition-colors hover:text-accent-dark xl:flex"
          >
            <span className="grid size-9 place-items-center rounded-full border border-ink/10">
              <Phone className="size-3.5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="u-label !text-[8.5px] text-steel">Zadzwoń</span>
              <span>{STORE.phone}</span>
            </span>
          </a>

          <button
            type="button"
            onClick={openCart}
            aria-label={mounted ? `Otwórz koszyk, ${count} szt.` : "Otwórz koszyk"}
            className="relative grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/60 text-ink transition-colors hover:border-ink/25 hover:bg-white"
          >
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            {mounted && count > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 py-0.5 font-mono text-[10px] font-bold leading-none text-white shadow-sm">
                {count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-white/60 text-ink transition-colors hover:border-ink/25 hover:bg-white lg:hidden"
            aria-label="Otwórz menu"
            aria-expanded={menuOpen}
          >
            <Menu className="size-[18px]" aria-hidden="true" />
          </button>
        </div>
      </header>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} side="left" title="Menu sklepu" className="w-full sm:w-[400px]">
        <div className="flex h-full flex-col overflow-y-auto scrollbar-thin">
          <div className="border-b border-ink/8 px-5 pb-6 pt-6">
            <Logo />
          </div>

          <div className="px-5 py-5">
            <SearchBar variant="mobile" onNavigate={() => setMenuOpen(false)} />
          </div>

          <nav className="px-3" aria-label="Nawigacja mobilna">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-3.5 font-display text-[19px] font-semibold tracking-[-0.035em] transition-colors",
                  isActive(item.href) ? "bg-ink text-paper" : "text-ink hover:bg-ink/[0.05]",
                )}
              >
                {item.label}
                <span className={cn("font-mono text-[10px]", isActive(item.href) ? "text-paper/40" : "text-steel-light")} aria-hidden="true">
                  0{NAV.indexOf(item) + 1}
                </span>
              </Link>
            ))}
            <Link
              href="/o-nas"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-xl px-3 py-3.5 font-display text-[19px] font-semibold tracking-[-0.035em] text-ink transition-colors hover:bg-ink/[0.05]"
            >
              O nas
              <span className="font-mono text-[10px] text-steel-light" aria-hidden="true">
                05
              </span>
            </Link>
          </nav>

          <div className="mt-auto border-t border-ink/8 px-5 py-6">
            <div className="space-y-3 text-[12.5px] text-steel">
              <a href={STORE.phoneHref} className="flex items-center gap-2.5 font-semibold text-ink">
                <Phone className="size-4 text-accent" aria-hidden="true" />
                {STORE.phone}
              </a>
              <a href={STORE.emailHref} className="flex items-center gap-2.5">
                <Mail className="size-4" aria-hidden="true" />
                {STORE.email}
              </a>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div>
                  {OPENING_HOURS.map((entry) => (
                    <p key={entry.days} className="flex justify-between gap-4">
                      <span>{entry.days}</span>
                      <span className="font-mono text-[11px] text-ink">{entry.hours}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/czesci"
              onClick={() => setMenuOpen(false)}
              className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-white"
            >
              Przeglądaj katalog
            </Link>
          </div>
        </div>
      </Sheet>
    </>
  );
}
