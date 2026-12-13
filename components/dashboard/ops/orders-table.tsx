"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronRight, Package, Search, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/misc";
import { OrderStatusBadge } from "@/components/dashboard/status";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatDateTime, money } from "./format";

export interface OrderListRow {
  id: string;
  number: string;
  customer: string;
  email: string;
  channel: "store" | "allegro";
  itemCount: number;
  itemSummary: string;
  total: number;
  paymentStatus: "pending" | "paid" | "refunded";
  paymentLabel: string;
  shippingLabel: string;
  status: OrderStatus;
  createdAt: string;
  searchText: string;
}

const STATUS_FILTERS: { id: string; label: string }[] = [
  { id: "all", label: "Wszystkie statusy" },
  { id: "new", label: "Nowe" },
  { id: "paid", label: "Opłacone" },
  { id: "packing", label: "W pakowaniu" },
  { id: "shipped", label: "Wysłane" },
  { id: "delivered", label: "Dostarczone" },
  { id: "cancelled", label: "Anulowane" },
  { id: "returned", label: "Zwroty" },
];

const PAYMENT_TONE: Record<OrderListRow["paymentStatus"], "success" | "warning" | "neutral"> = {
  paid: "success",
  pending: "warning",
  refunded: "neutral",
};

const PAYMENT_LABEL: Record<OrderListRow["paymentStatus"], string> = {
  paid: "Opłacone",
  pending: "Oczekuje",
  refunded: "Zwrot",
};

export function OrdersTable({ orders, initialQuery = "" }: { orders: OrderListRow[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [channel, setChannel] = useState("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) return false;
      if (channel !== "all" && order.channel !== channel) return false;
      if (!needle) return true;
      return order.searchText.toLowerCase().includes(needle);
    });
  }, [orders, query, status, channel]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-steel-light" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Numer, klient, SKU…"
            aria-label="Szukaj zamówienia"
            className="h-9 w-full rounded-lg border border-ink/12 bg-white pl-9 pr-3 text-[12px] outline-none transition-colors placeholder:text-steel-light focus:border-ink/30"
          />
        </div>
        <div className="w-[166px]">
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filtr statusu zamówienia"
            className="h-9 rounded-lg text-[12px]"
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[136px]">
          <Select
            value={channel}
            onChange={(event) => setChannel(event.target.value)}
            aria-label="Filtr kanału zamówienia"
            className="h-9 rounded-lg text-[12px]"
          >
            <option value="all">Wszystkie kanały</option>
            <option value="store">Sklep</option>
            <option value="allegro">Allegro</option>
          </Select>
        </div>
        {(query || status !== "all" || channel !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setChannel("all");
            }}
            className="text-[11.5px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline"
          >
            Wyczyść
          </button>
        )}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-steel">
          {filtered.length} z {orders.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-5" />}
          title="Brak zamówień dla tych filtrów"
          description="Zmień status, kanał lub frazę wyszukiwania. Zamówienia demo obejmują 14 ostatnich zamówień z obu kanałów."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <>
          <div className="mt-3 hidden overflow-x-auto xl:block">
            <table className="w-full min-w-[1080px] border-collapse">
              <thead>
                <tr className="border-b border-ink/8 text-left">
                  {["Numer", "Klient", "Kanał", "Pozycje", "Kwota", "Płatność", "Dostawa", "Status", "Data", ""].map(
                    (label) => (
                      <th
                        key={label}
                        className="whitespace-nowrap px-2 py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-steel first:pl-0 last:pr-0"
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="group border-b border-ink/5 transition-colors last:border-0 hover:bg-ink/[0.02]">
                    <td className="px-2 py-2.5 pl-0">
                      <Link
                        href={`/panel/zamowienia/${order.id}`}
                        className="font-mono text-[11px] font-semibold underline-offset-2 hover:text-accent hover:underline"
                      >
                        {order.number}
                      </Link>
                    </td>
                    <td className="max-w-[210px] px-2 py-2.5">
                      <p className="truncate text-[12px] font-medium">{order.customer}</p>
                      <p className="truncate text-[10px] text-steel">{order.email}</p>
                    </td>
                    <td className="px-2 py-2.5">
                      <Badge tone={order.channel === "allegro" ? "info" : "neutral"}>
                        {order.channel === "allegro" ? "Allegro" : "Sklep"}
                      </Badge>
                    </td>
                    <td className="max-w-[190px] px-2 py-2.5">
                      <p className="truncate text-[11.5px]" title={order.itemSummary}>
                        {order.itemSummary}
                      </p>
                      <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">
                        {order.itemCount} {order.itemCount === 1 ? "pozycja" : "pozycje"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 font-mono text-[11.5px] font-semibold tabular-nums">
                      {money(order.total)}
                    </td>
                    <td className="px-2 py-2.5">
                      <Badge tone={PAYMENT_TONE[order.paymentStatus]}>{PAYMENT_LABEL[order.paymentStatus]}</Badge>
                      <p className="mt-0.5 text-[9.5px] text-steel">{order.paymentLabel}</p>
                    </td>
                    <td className="max-w-[130px] px-2 py-2.5">
                      <p className="truncate text-[11px] text-steel">{order.shippingLabel}</p>
                    </td>
                    <td className="px-2 py-2.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-2 py-2.5 text-[10.5px] text-steel">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-2 py-2.5 pr-0 text-right">
                      <Link
                        href={`/panel/zamowienia/${order.id}`}
                        className="inline-grid size-7 place-items-center rounded-md text-steel opacity-0 transition-all hover:bg-ink/5 hover:text-ink group-hover:opacity-100"
                        aria-label={`Otwórz zamówienie ${order.number}`}
                      >
                        <ChevronRight className="size-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:hidden">
            {filtered.map((order) => (
              <Link
                key={order.id}
                href={`/panel/zamowienia/${order.id}`}
                className="group rounded-xl border border-ink/8 bg-white/70 p-3 transition-colors hover:border-ink/20"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold">{order.number}</p>
                    <p className="mt-0.5 truncate text-[12px] font-medium">{order.customer}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="mt-2 line-clamp-1 text-[11px] text-steel">
                  {order.itemSummary} · {order.itemCount} szt.
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 border-t border-ink/5 pt-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">
                    <Package className="size-3" />
                    {order.channel === "allegro" ? "Allegro" : "Sklep"} · {order.shippingLabel}
                  </span>
                  <span className="font-mono text-[12px] font-semibold tabular-nums">{money(order.total)}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className={cn("text-[10px]", "text-steel")}>{formatDateTime(order.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink">
                    Szczegóły
                    <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
