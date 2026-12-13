import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Boxes,
  CircleAlert,
  Lock,
  PackageSearch,
  RefreshCw,
  ShieldCheck,
  Timer,
  Wallet,
  Workflow,
  Zap,
} from "lucide-react";
import { KpiCard, PageHeader, Panel, InlineAlert } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { availableCount, getDb, reservedCount } from "@/lib/db";
import { formatDateTime, money } from "@/components/dashboard/ops/format";
import { ChannelMatrix, SyncLog, type ChannelMatrixRow, type SyncEventRow } from "@/components/dashboard/ops/warehouse-sync";
import { WarehouseUnits, type WarehouseUnitRow } from "@/components/dashboard/ops/warehouse-units";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Magazyn",
  description: "Egzemplarze, rezerwacje i synchronizacja stanów między sklepem, Allegro i social media.",
};

const DAY = 86_400_000;

export default function WarehousePage() {
  const db = getDb();
  const now = Date.now();
  const products = db.products;
  const activeProducts = products.filter((product) => product.status === "active");
  const openOrders = db.orders.filter((order) =>
    ["new", "paid", "packing", "shipped"].includes(order.status),
  );
  const ordersById = new Map(db.orders.map((order) => [order.id, order]));
  const openOrderByUnit = new Map<string, (typeof openOrders)[number]>();
  for (const order of openOrders) {
    for (const item of order.items) {
      for (const unitId of item.unitIds) {
        if (!openOrderByUnit.has(unitId)) openOrderByUnit.set(unitId, order);
      }
    }
  }

  const unitRows: WarehouseUnitRow[] = [];
  for (const product of products) {
    for (const unit of product.units) {
      const reservedActive =
        unit.status === "reserved" &&
        Boolean(unit.reservedUntil) &&
        new Date(unit.reservedUntil as string).getTime() > now;
      const expiredReservation =
        unit.status === "reserved" && Boolean(unit.reservedUntil) && !reservedActive;
      const status: WarehouseUnitRow["status"] =
        unit.status === "reserved" && !reservedActive && unit.reservedUntil ? "available" : unit.status;
      const linkedOrder = unit.reservedFor ? ordersById.get(unit.reservedFor) : undefined;
      const assignedOrder = openOrderByUnit.get(unit.id);
      const displayOrder = linkedOrder ?? (assignedOrder && status === "available" ? assignedOrder : undefined);
      unitRows.push({
        id: unit.id,
        code: unit.code,
        productId: product.id,
        sku: product.sku,
        productTitle: product.shortTitle,
        location: unit.location,
        status,
        expiredReservation,
        conditionGrade: unit.conditionGrade,
        cost: unit.cost,
        acquiredAt: unit.acquiredAt,
        reservedFor: displayOrder?.id,
        reservedForNumber: displayOrder?.number,
        reservedUntil: reservedActive ? unit.reservedUntil : undefined,
      });
    }
  }

  const availableUnits = unitRows.filter((unit) => unit.status === "available").length;
  const reservedUnits = unitRows.filter((unit) => unit.status === "reserved").length;
  const stockValue = unitRows
    .filter((unit) => unit.status !== "sold")
    .reduce((sum, unit) => sum + unit.cost, 0);

  const recentlyOrdered = new Set(
    db.orders
      .filter((order) => now - new Date(order.createdAt).getTime() <= 30 * DAY && order.status !== "cancelled")
      .flatMap((order) => order.items.map((item) => item.productId)),
  );
  const slowUnits = unitRows.filter(
    (unit) => unit.status === "available" && !recentlyOrdered.has(unit.productId),
  ).length;

  const channelRows: ChannelMatrixRow[] = activeProducts.map((product) => {
    const available = availableCount(product);
    const reserved = reservedCount(product);
    const issues: ChannelMatrixRow["issues"] = [];
    const anyChannel = product.channels.store || product.channels.allegro || product.channels.social;
    if (available === 0 && anyChannel) {
      issues.push({
        tone: "danger",
        label: "do zamknięcia",
        hint: "Stan 0 szt. przy aktywnym kanale — oferta powinna zostać wycofana.",
      });
    }
    if (available > 0 && product.channels.allegro && !product.allegroOfferId) {
      issues.push({
        tone: "warning",
        label: "brak oferty Allegro",
        hint: "Kanał Allegro aktywny, ale produkt nie ma identyfikatora oferty.",
      });
    }
    if (available > 0 && !product.channels.store) {
      issues.push({
        tone: "warning",
        label: "poza sklepem",
        hint: "Egzemplarze dostępne, ale kanał sklepu jest wyłączony.",
      });
    }
    if (available > 0 && !product.channels.allegro && reserved > 0) {
      issues.push({
        tone: "warning",
        label: "rezerwacja poza Allegro",
        hint: "Rezerwacja blokuje stan, a oferta Allegro jest nieaktywna.",
      });
    }
    return {
      id: product.id,
      sku: product.sku,
      title: product.shortTitle,
      image: product.images[0],
      available,
      store: product.channels.store,
      allegro: product.channels.allegro,
      social: product.channels.social,
      allegroOfferId: product.allegroOfferId,
      issues,
    };
  });

  const discrepancyCount = channelRows.filter((row) => row.issues.length > 0).length;
  const orphanUnits = unitRows.filter((unit) => unit.status === "available" && unit.reservedForNumber).length;

  const syncRows: SyncEventRow[] = db.syncEvents.slice(0, 24).map((event) => ({
    id: event.id,
    at: event.at,
    channel: event.channel,
    type: event.type,
    sku: event.sku,
    message: event.message,
    status: event.status,
  }));

  const locations = Array.from(new Set(unitRows.map((unit) => unit.location))).sort((a, b) => a.localeCompare(b, "pl"));
  const lastSync = db.syncEvents.reduce<(typeof db.syncEvents)[number] | undefined>(
    (latest, event) => (!latest || new Date(event.at).getTime() > new Date(latest.at).getTime() ? event : latest),
    undefined,
  );

  return (
    <div>
      <PageHeader
        eyebrow="Magazyn i kanały"
        title="Magazyn"
        description="Jedno źródło prawdy dla egzemplarzy, rezerwacji i stanów publikowanych w sklepie oraz na Allegro. Każdy ruch zapisuje zdarzenie synchronizacji."
        actions={
          <>
            <Link href="/panel/ceny" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <Wallet className="size-3.5" />
              Wycena magazynu
            </Link>
            <Link href="/panel/agenci" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Workflow className="size-3.5" />
              Agenci AI
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Dostępne egzemplarze"
          value={availableUnits}
          icon={<Boxes className="size-4" />}
          footnote={`${products.length} produktów w rejestrze`}
        />
        <KpiCard
          label="Zarezerwowane"
          value={reservedUnits}
          icon={<Timer className="size-4" />}
          footnote={reservedUnits === 0 ? "Brak aktywnych blokad w danych demo" : "Blokada 30 min przy checkout"}
          tone={reservedUnits > 0 ? "accent" : "default"}
        />
        <KpiCard
          label="Wartość magazynu"
          value={money(stockValue)}
          icon={<Wallet className="size-4" />}
          footnote="Suma kosztów egzemplarzy w stanie innym niż sprzedany"
          tone="dark"
        />
        <KpiCard
          label="Bez ruchu 30 dni"
          value={slowUnits}
          icon={<PackageSearch className="size-4" />}
          footnote="Dostępne sztuki bez zamówienia w ostatnich 30 dniach"
          tone={slowUnits > 0 ? "accent" : "default"}
        />
      </div>

      {discrepancyCount > 0 && (
        <InlineAlert
          tone="warning"
          title={`${discrepancyCount} ofert wymaga decyzji kanałowej`}
          action={
            <Link
              href="/panel/agenci"
              className={buttonStyles({ variant: "outline", size: "sm", className: "h-8 border-amber/30 bg-white/70 text-[11.5px] text-amber" })}
            >
              Commerce AI
              <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          Macierz poniżej pokazuje, gdzie sklep i Allegro nie zgadzają się ze stanem magazynowym. Pozycje „do
          zamknięcia” mają zerowy stan przy aktywnym kanale — to najczęstsze źródło reklamacji.
        </InlineAlert>
      )}

      {orphanUnits > 0 && (
        <div className="mt-3">
          <InlineAlert tone="info" title={`${orphanUnits} egzemplarzy wskazanych w zamówieniach bez blokady rezerwacji`}>
            To celowo pokazana niespójność danych demo: zamówienie wskazuje egzemplarz, ale w bazie ma on status
            „dostępny”. W produkcji checkout zakłada rezerwację transakcyjną na 30 minut, więc ten stan nie występuje.
          </InlineAlert>
        </div>
      )}

      <div className="mt-4">
        <Panel
          title="Macierz kanałów"
          subtitle="Stan sklepu, oferty Allegro i social media dla aktywnych produktów"
          action={
            <Badge tone={discrepancyCount > 0 ? "warning" : "success"}>
              {discrepancyCount > 0 ? `${discrepancyCount} rozbieżności` : "wszystko spójne"}
            </Badge>
          }
        >
          <ChannelMatrix rows={channelRows} />
        </Panel>
      </div>

      <div className="mt-4">
        <Panel
          title="Egzemplarze w magazynie"
          subtitle="Każda sztuka osobno — kod, lokalizacja, koszt i rezerwacja"
          action={
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-steel">{unitRows.length} egzemplarzy</span>
          }
        >
          <WarehouseUnits units={unitRows} locations={locations} />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Log synchronizacji"
          subtitle="Zdarzenia kanałów i magazynu — od najnowszych"
          action={<Badge tone="neutral">ostatnie {syncRows.length}</Badge>}
        >
          <SyncLog events={syncRows} />
        </Panel>

        <div className="space-y-4">
          <Panel title="Jak to działa" subtitle="Trzy warstwy, które chronią przed podwójną sprzedażą">
            <div className="space-y-3">
              <ArchitectureStep
                icon={<Lock className="size-4" />}
                title="Rezerwacja transakcyjna"
                badge="DB"
                badgeTone="dark"
                text="Checkout blokuje konkretne egzemplarze na 30 minut w jednej transakcji. Stan 1 → 0 jest atomowy, więc dwa koszyki nie kupią tej samej sztuki."
              />
              <div className="ml-[19px] h-4 border-l border-dashed border-ink/20" aria-hidden="true" />
              <ArchitectureStep
                icon={<Zap className="size-4" />}
                title="Webhook + kolejka"
                badge="async"
                badgeTone="accent"
                text="Płatność potwierdza webhook operatora, a nie powrót klienta na stronę. Zdarzenia kanałów trafiają do kolejki i są ponawiane z backoffem."
              />
              <div className="ml-[19px] h-4 border-l border-dashed border-ink/20" aria-hidden="true" />
              <ArchitectureStep
                icon={<RefreshCw className="size-4" />}
                title="Reconcile co 5 minut"
                badge="cron"
                badgeTone="info"
                text="Agent Inventory Sync porównuje bazę, sklep i Allegro. Rozbieżność staje się zdarzeniem w logu — zamiast cichej sprzedaży bez towaru."
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-ink/6 pt-4 text-center">
              {[
                { title: "1. Blokada", caption: "egzemplarz + zamówienie" },
                { title: "2. Zdarzenie", caption: "webhook / kolejka" },
                { title: "3. Uzgodnienie", caption: "reconcile kanałów" },
              ].map((step, index) => (
                <div key={step.title} className="relative rounded-xl border border-ink/8 bg-paper/50 px-2 py-2.5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-steel">{step.title}</p>
                  <p className="mt-1 text-[10px] leading-snug text-ink/70">{step.caption}</p>
                  {index < 2 && (
                    <ArrowRight className="absolute -right-[13px] top-1/2 z-10 size-3.5 -translate-y-1/2 text-steel-light" />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[9.5px] leading-relaxed text-steel">
              Demo odwzorowuje rezerwację transakcyjną i reconcile. Kolejka z backoffem oraz webhooki kanałów to
              architektura docelowa — w tym repozytorium nie ma ich implementacji.
            </p>
          </Panel>

          <Panel title="Zasady magazynu" subtitle="Guardrails po stronie backendu">
            <ul className="space-y-2.5">
              {[
                "Egzemplarz może być w jednym zamówieniu — blokada jest transakcyjna.",
                "Rezerwacja wygasa po 30 min i wraca do puli bez ręcznej akcji.",
                "Anulowanie zamówienia zwalnia przypisane egzemplarze.",
                "Kanały dostają stan po zapisie w bazie, nigdy przed nim.",
                "Każda korekta i zmiana statusu trafia do audytu.",
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-steel">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" />
                  {rule}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-1.5 border-t border-ink/6 pt-3 text-[10px] text-steel">
              <CircleAlert className="size-3 shrink-0" />
              Stan liczony z egzemplarzy, nie z pola „quantity”.
            </div>
          </Panel>
        </div>
      </div>

      <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
        Ostatnia synchronizacja: {lastSync ? formatDateTime(lastSync.at) : "brak zdarzeń"} · źródło: db.json
      </p>
    </div>
  );
}

function ArchitectureStep({
  icon,
  title,
  badge,
  badgeTone,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  badge: string;
  badgeTone: "dark" | "accent" | "info";
  text: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ink/8 bg-white text-steel">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[12.5px] font-semibold">{title}</p>
          <Badge tone={badgeTone} className="px-1.5 py-0.5 text-[8.5px]">
            {badge}
          </Badge>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-steel">{text}</p>
      </div>
    </div>
  );
}
