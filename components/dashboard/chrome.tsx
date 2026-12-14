"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  BadgePercent,
  Bot,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  Megaphone,
  Menu,
  Package,
  Plug,
  Sparkles,
  Search,
  ShoppingBag,
  Store,
  TrendingUp,
  Truck,
  X,
  Bell,
  CircleHelp,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/misc";
import { buttonStyles } from "@/components/ui/button";

const NAV = [
  {
    label: "Pulpit",
    items: [
      { href: "/panel", label: "Przegląd", icon: LayoutDashboard, exact: true },
      { href: "/panel/produkty", label: "Produkty", icon: Package, badgeKey: "products" as const },
      { href: "/panel/produkty/nowy", label: "Dodaj produkt (AI)", icon: Sparkles },
      { href: "/panel/magazyn", label: "Magazyn", icon: Boxes, badgeKey: "warehouse" as const },
    ],
  },
  {
    label: "Sprzedaż",
    items: [
      { href: "/panel/sprzedaz", label: "Sprzedaż", icon: TrendingUp },
      { href: "/panel/zamowienia", label: "Zamówienia", icon: ShoppingBag, badgeKey: "orders" as const },
      { href: "/panel/wysylki", label: "Wysyłki", icon: Truck },
      { href: "/panel/ceny", label: "Ceny i marże", icon: BadgePercent },
      { href: "/panel/marketing", label: "Marketing", icon: Megaphone },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/panel/agenci", label: "Agenci AI", icon: Bot, badgeKey: "agents" as const },
      { href: "/panel/shoper", label: "Katalog Shoper", icon: Store },
      { href: "/panel/ustawienia", label: "Integracje", icon: Plug },
      { href: "/panel/profil", label: "Profil i hasło", icon: UserRound },
    ],
  },
];

export interface DashboardCounts {
  products: number;
  orders: number;
  warehouse: number;
  agents: number;
  aiMode: "live" | "demo";
}

export interface ChromeProfile {
  name: string;
  role: string;
  company: string;
}

export function DashboardChrome({
  children,
  counts,
  profile,
}: {
  children: React.ReactNode;
  counts: DashboardCounts;
  profile: ChromeProfile;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-paper">
      <div className="flex h-[68px] items-center justify-between px-5">
        <Logo variant="light" href="/panel" />
        <button className="lg:hidden text-paper/60 hover:text-paper" onClick={() => setMobileOpen(false)} aria-label="Zamknij menu">
          <X className="size-5" />
        </button>
      </div>

      <div className="px-4 pb-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5 transition-colors hover:bg-white/[0.07]"
        >
          <span className="grid size-7 place-items-center rounded-lg bg-white/10">
            <Store className="size-3.5 text-paper/80" />
          </span>
          <span className="flex-1">
            <span className="block text-[11.5px] font-semibold leading-none text-paper">Sklep online</span>
            <span className="mt-1 block text-[10px] leading-none text-paper/40">czesci-kruszwica.pl</span>
          </span>
          <ArrowUpRight className="size-3.5 text-paper/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="u-label mb-2 px-3 text-[9px] text-paper/30">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active(item.href, "exact" in item ? item.exact : false);
                const badge = item.badgeKey ? counts[item.badgeKey] : undefined;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "group relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors",
                      isActive ? "bg-white/[0.09] text-paper" : "text-paper/55 hover:bg-white/[0.045] hover:text-paper/85",
                    )}
                  >
                    {isActive && <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-accent" />}
                    <item.icon className={cn("size-4", isActive ? "text-accent" : "text-paper/35 group-hover:text-paper/60")} />
                    <span className="flex-1">{item.label}</span>
                    {badge !== undefined && badge > 0 && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums leading-none",
                          item.badgeKey === "orders" ? "bg-accent text-white" : "bg-white/10 text-paper/60",
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/8 p-3">
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-white/[0.03] px-2.5 py-2">
          <span className={cn("size-2 rounded-full", counts.aiMode === "live" ? "bg-signal" : "bg-amber")} />
          <span className="flex-1 text-[10.5px] font-medium text-paper/60">
            {counts.aiMode === "live" ? "DeepSeek połączony" : "Tryb demo AI"}
          </span>
          <Link href="/panel/agenci" className="text-[10px] text-paper/35 underline-offset-2 hover:text-paper/70 hover:underline">
            szczegóły
          </Link>
        </div>
        <Link
          href="/panel/profil"
          className="group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-white/[0.05]"
        >
          <Avatar name={profile.name} className="size-8 bg-accent text-white" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-semibold text-paper">{profile.name}</p>
            <p className="truncate text-[10px] text-paper/35">
              {profile.company} · {profile.role.toLowerCase()}
            </p>
          </div>
          <ChevronRight className="size-3.5 text-paper/25 transition-transform group-hover:translate-x-0.5 group-hover:text-paper/60" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Zamknij menu" />
          <div className="absolute inset-y-0 left-0 w-[280px] shadow-pop">{sidebar}</div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-ink/7 bg-[#f7f5ef]/85 backdrop-blur-xl">
          <div className="flex h-[64px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button className="grid size-9 place-items-center rounded-lg text-ink hover:bg-ink/5 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Otwórz menu">
              <Menu className="size-5" />
            </button>
            <Logo compact href="/panel" className="lg:hidden" />
            <Breadcrumb pathname={pathname} />

            <div className="ml-auto flex items-center gap-2">
              <form action="/panel/produkty" className="relative hidden md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
                <input
                  name="q"
                  placeholder="Szukaj SKU, OEM, produktu…"
                  className="h-9 w-[228px] rounded-full border border-ink/10 bg-white/60 pl-9 pr-14 text-[12px] outline-none transition-all placeholder:text-steel-light focus:w-[290px] focus:border-ink/25 focus:bg-white"
                />
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-ink/10 bg-paper px-1.5 py-0.5 font-mono text-[9px] text-steel">⌘K</kbd>
              </form>

              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen((value) => !value)}
                  className="relative grid size-9 place-items-center rounded-full text-steel transition-colors hover:bg-ink/5 hover:text-ink"
                  aria-label="Powiadomienia"
                >
                  <Bell className="size-4" />
                  <span className="absolute right-2 top-1.5 size-1.5 rounded-full bg-accent ring-2 ring-[#f7f5ef]" />
                </button>
                {notificationsOpen && (
                  <>
                    <button className="fixed inset-0 z-10 cursor-default" onClick={() => setNotificationsOpen(false)} aria-label="Zamknij" />
                    <div className="absolute right-0 top-11 z-20 w-[320px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-lift">
                      <div className="flex items-center justify-between border-b border-ink/6 px-4 py-3">
                        <p className="text-[12px] font-semibold">Powiadomienia</p>
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[9px] font-bold text-accent-dark">3 nowe</span>
                      </div>
                      <div className="divide-y divide-ink/5">
                        {[
                          { icon: ShoppingBag, text: "Nowe zamówienie CK/2026/1842", meta: "2 min temu · 429 zł", tone: "bg-ocean-soft text-ocean" },
                          { icon: Boxes, text: "Rezerwacja VW-000125 wygasa za 18 min", meta: "Magazyn · pilne", tone: "bg-amber-soft text-amber" },
                          { icon: Bot, text: "Product AI: 1 produkt do weryfikacji OEM", meta: "TO-000118 · 12 min temu", tone: "bg-accent-soft text-accent-dark" },
                        ].map((item) => (
                          <div key={item.text} className="flex gap-3 px-4 py-3">
                            <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", item.tone)}>
                              <item.icon className="size-3.5" />
                            </span>
                            <div>
                              <p className="text-[11.5px] font-medium leading-snug">{item.text}</p>
                              <p className="mt-0.5 text-[10px] text-steel">{item.meta}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button className="hidden size-9 place-items-center rounded-full text-steel transition-colors hover:bg-ink/5 hover:text-ink sm:grid" aria-label="Pomoc">
                <CircleHelp className="size-4" />
              </button>

              <Link href="/panel/shoper" className="hidden h-9 items-center gap-1.5 rounded-xl border border-ink/10 px-3 text-[12px] text-steel transition hover:text-ink md:inline-flex">
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Katalog Shoper
              </Link>
              <Link href="/panel/produkty/nowy" className={buttonStyles({ size: "sm", className: "ml-1 h-9 gap-1.5 px-4" })}>
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dodaj produkt</span>
                <span className="sm:hidden">Dodaj</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>

        <footer className="border-t border-ink/6 px-4 py-4 text-[10px] text-steel sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Części Kruszwica · panel operacyjny</span>
            <span className="font-mono">Shoper API · dane na żywo</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Breadcrumb({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  const map: Record<string, string> = {
    panel: "Panel",
    produkty: "Produkty",
    nowy: "Nowy produkt",
    magazyn: "Magazyn",
    sprzedaz: "Sprzedaż",
    zamowienia: "Zamówienia",
    wysylki: "Wysyłki",
    ceny: "Ceny i marże",
    marketing: "Marketing",
    szablony: "Szablony social",
    agenci: "Agenci AI",
    ustawienia: "Integracje",
  };
  return (
    <div className="hidden min-w-0 items-center gap-1.5 text-[11.5px] sm:flex">
      <Link href="/panel" className="hidden text-steel transition-colors hover:text-ink sm:inline">
        Panel
      </Link>
      {segments.slice(1).map((segment, index) => {
        const href = `/${segments.slice(0, index + 2).join("/")}`;
        const isLast = index === segments.length - 2;
        const label =
          map[segment] ??
          (segment.startsWith("o_")
            ? "Szczegóły zamówienia"
            : /^p_([a-z]{2})(\d+)$/.test(segment)
              ? `${segment.slice(2, 4).toUpperCase()}-${segment.slice(4)}`
              : decodeURIComponent(segment));
        return (
          <span key={href} className="flex min-w-0 items-center gap-1.5">
            <ChevronRight className="hidden size-3 text-ink/20 sm:block" />
            {isLast ? (
              <span className="truncate font-semibold text-ink">{label}</span>
            ) : (
              <Link href={href} className="hidden truncate text-steel hover:text-ink sm:inline">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </div>
  );
}
