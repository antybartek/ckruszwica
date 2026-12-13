import { CATEGORY_MAP } from "./catalog";
import type { Database, Order, OrderStatus, PaymentMethod, Product } from "./types";

const DAY = 86_400_000;

export type SalesPeriodDays = 7 | 30 | 90;

export function parseSalesPeriod(value?: string): SalesPeriodDays {
  return value === "7" ? 7 : value === "90" ? 90 : 30;
}

export function salesPeriodLabel(days: SalesPeriodDays) {
  return days === 7 ? "7 dni" : days === 90 ? "90 dni" : "30 dni";
}

export function isRevenueOrder(order: Order) {
  return order.payment.status === "paid" && order.status !== "cancelled" && order.status !== "returned";
}

function percentChange(current: number, previous: number): number | undefined {
  if (!previous || previous <= 0) return undefined;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

function ddmm(date: Date) {
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function productUnitCost(product: Product | undefined) {
  if (!product) return 0;
  const costs = product.units.map((unit) => unit.cost).filter((cost) => Number.isFinite(cost) && cost > 0);
  if (!costs.length) return product.price * 0.55;
  return costs.reduce((sum, cost) => sum + cost, 0) / costs.length;
}

function itemCost(db: Database, order: Order, item: Order["items"][number]) {
  const product = db.products.find((entry) => entry.id === item.productId);
  if (item.unitIds.length) {
    const units = product?.units.filter((unit) => item.unitIds.includes(unit.id)) ?? [];
    const known = units.reduce((sum, unit) => sum + unit.cost, 0);
    if (known > 0) return known;
  }
  return productUnitCost(product) * item.qty;
}

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  blik: "BLIK",
  p24: "Przelewy24",
  payu: "PayU",
  paypal: "PayPal",
  transfer: "Przelew tradycyjny",
  "allegro-finance": "Allegro Finance",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Nowe",
  paid: "Opłacone",
  packing: "W pakowaniu",
  shipped: "Wysłane",
  delivered: "Dostarczone",
  returned: "Zwroty",
  cancelled: "Anulowane",
};

export interface SalesAnalytics {
  periodDays: SalesPeriodDays;
  periodLabel: string;
  previousLabel: string;
  summary: {
    revenue: number;
    previousRevenue: number;
    revenueChange?: number;
    orders: number;
    previousOrders: number;
    ordersChange?: number;
    aov: number;
    previousAov: number;
    aovChange?: number;
    margin: number;
    previousMargin: number;
    marginChange?: number;
    marginPct: number;
    partsRevenue: number;
    cost: number;
    units: number;
    previousUnits: number;
    unitsChange?: number;
    allOrders: number;
    paidRate: number;
    cancelRate: number;
    returnRate: number;
    newOrders: number;
  };
  sparks: { revenue: number[]; orders: number[]; units: number[]; margin: number[] };
  series: { label: string; value: number; fullLabel: string }[];
  previousSeries: number[];
  channels: { key: "store" | "allegro"; label: string; revenue: number; orders: number; share: number; color: string }[];
  payments: { key: PaymentMethod; label: string; revenue: number; count: number; share: number }[];
  topProducts: {
    id: string;
    title: string;
    sku: string;
    image: string;
    units: number;
    revenue: number;
    cost: number;
    margin: number;
    marginPct: number;
    share: number;
  }[];
  categories: { key: string; label: string; revenue: number; units: number; margin: number; share: number }[];
  statuses: { status: OrderStatus; label: string; count: number; share: number }[];
  customers: {
    total: number;
    newCount: number;
    repeatCount: number;
    top: { name: string; email: string; orders: number; revenue: number }[];
  };
  bestDay: { label: string; value: number } | null;
  recentOrders: Order[];
}

export function buildSalesAnalytics(db: Database, days: SalesPeriodDays, now = new Date()): SalesAnalytics {
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);
  const dayOffset = (iso: string) => {
    const date = new Date(iso);
    date.setHours(0, 0, 0, 0);
    return Math.round((startToday.getTime() - date.getTime()) / DAY);
  };
  const inWindow = (order: Order, from: number, to: number) => {
    const offset = dayOffset(order.createdAt);
    return offset >= from && offset < to;
  };

  const currentOrders = db.orders.filter((order) => inWindow(order, 0, days));
  const previousPeriodOrders = db.orders.filter((order) => inWindow(order, days, days * 2));
  const revenueOrders = currentOrders.filter(isRevenueOrder);
  const previousRevenueOrders = previousPeriodOrders.filter(isRevenueOrder);

  const revenue = revenueOrders.reduce((sum, order) => sum + order.total, 0);
  const previousRevenue = previousRevenueOrders.reduce((sum, order) => sum + order.total, 0);
  const partsRevenue = revenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.price * item.qty, 0),
    0,
  );
  const cost = revenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + itemCost(db, order, item), 0),
    0,
  );
  const previousCost = previousRevenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + itemCost(db, order, item), 0),
    0,
  );
  const previousPartsRevenue = previousRevenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.price * item.qty, 0),
    0,
  );
  const margin = partsRevenue - cost;
  const previousMargin = previousPartsRevenue - previousCost;
  const units = revenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.qty, 0),
    0,
  );
  const previousUnits = previousRevenueOrders.reduce(
    (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.qty, 0),
    0,
  );
  const orders = revenueOrders.length;
  const previousOrderCount = previousRevenueOrders.length;
  const aov = orders ? revenue / orders : 0;
  const previousAov = previousOrderCount ? previousRevenue / previousOrderCount : 0;
  const cancelled = currentOrders.filter((order) => order.status === "cancelled").length;
  const returned = currentOrders.filter((order) => order.status === "returned").length;
  const newOrders = currentOrders.filter((order) => order.status === "new").length;

  // Serie dzienne (90 dni agregujemy tygodniowo, żeby wykres pozostał czytelny).
  const weekly = days === 90;
  const bucketDays = weekly ? 7 : 1;
  const bucketCount = Math.ceil(days / bucketDays);
  const bucketValues = new Array<number>(bucketCount).fill(0);
  const bucketOrders = new Array<number>(bucketCount).fill(0);
  const previousBucketValues = new Array<number>(bucketCount).fill(0);

  for (const order of revenueOrders) {
    const index = days - 1 - dayOffset(order.createdAt);
    if (index < 0 || index >= days) continue;
    const bucket = Math.floor(index / bucketDays);
    bucketValues[bucket] += order.total;
    bucketOrders[bucket] += 1;
  }
  for (const order of previousRevenueOrders) {
    const index = days * 2 - 1 - dayOffset(order.createdAt);
    if (index < 0 || index >= days) continue;
    const bucket = Math.floor(index / bucketDays);
    previousBucketValues[bucket] += order.total;
  }

  const series = bucketValues.map((value, index) => {
    const start = new Date(startToday.getTime() - (days - 1 - index * bucketDays) * DAY);
    const end = new Date(start.getTime() + (bucketDays - 1) * DAY);
    const label = weekly || days <= 7 ? ddmm(start) : index % 5 === 0 || index === bucketCount - 1 ? String(start.getDate()) : "";
    return {
      label,
      value: Math.round(value),
      fullLabel: bucketDays > 1 ? `${ddmm(start)}–${ddmm(end)}` : ddmm(start),
    };
  });
  const best = series.reduce<{ label: string; value: number } | null>(
    (current, point) => (!current || point.value > current.value ? { label: point.fullLabel, value: point.value } : current),
    null,
  );

  const sparkValues = (length: number, selector: (order: Order) => number) => {
    const values = new Array<number>(length).fill(0);
    for (const order of revenueOrders) {
      const offset = dayOffset(order.createdAt);
      if (offset >= 0 && offset < length) values[length - 1 - offset] += selector(order);
    }
    return values;
  };
  const sparks = {
    revenue: sparkValues(14, (order) => order.total),
    orders: sparkValues(14, () => 1),
    units: sparkValues(14, (order) => order.items.reduce((sum, item) => sum + item.qty, 0)),
    margin: sparkValues(
      14,
      (order) => order.items.reduce((sum, item) => sum + item.price * item.qty, 0) - order.items.reduce((sum, item) => sum + itemCost(db, order, item), 0),
    ),
  };

  const channelStats = (["store", "allegro"] as const).map((key) => {
    const relevant = revenueOrders.filter((order) => order.channel === key);
    const value = relevant.reduce((sum, order) => sum + order.total, 0);
    return {
      key,
      label: key === "store" ? "Sklep online" : "Allegro",
      revenue: value,
      orders: relevant.length,
      share: revenue ? (value / revenue) * 100 : 0,
      color: key === "store" ? "#0B0E12" : "#FF4D14",
    };
  });

  const paymentMap = new Map<PaymentMethod, { revenue: number; count: number }>();
  for (const order of revenueOrders) {
    const entry = paymentMap.get(order.payment.method) ?? { revenue: 0, count: 0 };
    entry.revenue += order.total;
    entry.count += 1;
    paymentMap.set(order.payment.method, entry);
  }
  const payments = [...paymentMap.entries()]
    .map(([key, value]) => ({ key, label: PAYMENT_LABEL[key], ...value, share: revenue ? (value.revenue / revenue) * 100 : 0 }))
    .sort((a, b) => b.revenue - a.revenue);

  const productMap = new Map<
    string,
    { id: string; title: string; sku: string; image: string; units: number; revenue: number; cost: number }
  >();
  for (const order of revenueOrders) {
    for (const item of order.items) {
      const product = db.products.find((entry) => entry.id === item.productId);
      const entry = productMap.get(item.productId) ?? {
        id: item.productId,
        title: item.title,
        sku: item.sku,
        image: item.image || product?.images[0] || "/products/reflektor.svg",
        units: 0,
        revenue: 0,
        cost: 0,
      };
      entry.units += item.qty;
      entry.revenue += item.price * item.qty;
      entry.cost += itemCost(db, order, item);
      productMap.set(item.productId, entry);
    }
  }
  const topProducts = [...productMap.values()]
    .map((entry) => ({
      ...entry,
      margin: entry.revenue - entry.cost,
      marginPct: entry.revenue ? ((entry.revenue - entry.cost) / entry.revenue) * 100 : 0,
      share: partsRevenue ? (entry.revenue / partsRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 7);

  const categoryMap = new Map<string, { revenue: number; units: number; cost: number }>();
  for (const order of revenueOrders) {
    for (const item of order.items) {
      const product = db.products.find((entry) => entry.id === item.productId);
      const key = product?.category ?? "inne";
      const entry = categoryMap.get(key) ?? { revenue: 0, units: 0, cost: 0 };
      entry.revenue += item.price * item.qty;
      entry.units += item.qty;
      entry.cost += itemCost(db, order, item);
      categoryMap.set(key, entry);
    }
  }
  const categories = [...categoryMap.entries()]
    .map(([key, value]) => ({
      key,
      label: CATEGORY_MAP[key as keyof typeof CATEGORY_MAP]?.label ?? "Inne",
      revenue: value.revenue,
      units: value.units,
      margin: value.revenue - value.cost,
      share: partsRevenue ? (value.revenue / partsRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const statuses = (Object.keys(STATUS_LABEL) as OrderStatus[])
    .map((status) => {
      const count = currentOrders.filter((order) => order.status === status).length;
      return { status, label: STATUS_LABEL[status], count, share: currentOrders.length ? (count / currentOrders.length) * 100 : 0 };
    })
    .filter((entry) => entry.count > 0);

  const customerMap = new Map<string, { name: string; email: string; orders: number; revenue: number }>();
  for (const order of revenueOrders) {
    const entry = customerMap.get(order.customer.email) ?? {
      name: order.customer.name,
      email: order.customer.email,
      orders: 0,
      revenue: 0,
    };
    entry.orders += 1;
    entry.revenue += order.total;
    customerMap.set(order.customer.email, entry);
  }
  const previousCustomers = new Set(
    db.orders
      .filter((order) => isRevenueOrder(order) && dayOffset(order.createdAt) >= days)
      .map((order) => order.customer.email),
  );
  const newCustomers = [...customerMap.keys()].filter((email) => !previousCustomers.has(email)).length;
  const repeatCustomers = [...customerMap.values()].filter((entry) => entry.orders > 1).length;

  const recentOrders = [...revenueOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 7);

  return {
    periodDays: days,
    periodLabel: salesPeriodLabel(days),
    previousLabel: `poprzednie ${salesPeriodLabel(days)}`,
    summary: {
      revenue,
      previousRevenue,
      revenueChange: percentChange(revenue, previousRevenue),
      orders,
      previousOrders: previousOrderCount,
      ordersChange: percentChange(orders, previousOrderCount),
      aov,
      previousAov,
      aovChange: percentChange(aov, previousAov),
      margin,
      previousMargin,
      marginChange: percentChange(margin, previousMargin),
      marginPct: partsRevenue ? (margin / partsRevenue) * 100 : 0,
      partsRevenue,
      cost,
      units,
      previousUnits,
      unitsChange: percentChange(units, previousUnits),
      allOrders: currentOrders.length,
      paidRate: currentOrders.length ? (orders / currentOrders.length) * 100 : 0,
      cancelRate: currentOrders.length ? (cancelled / currentOrders.length) * 100 : 0,
      returnRate: currentOrders.length ? (returned / currentOrders.length) * 100 : 0,
      newOrders,
    },
    sparks,
    series,
    previousSeries: previousBucketValues.map((value) => Math.round(value)),
    channels: channelStats,
    payments,
    topProducts,
    categories,
    statuses,
    customers: {
      total: customerMap.size,
      newCount: newCustomers,
      repeatCount: repeatCustomers,
      top: [...customerMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 4),
    },
    bestDay: best,
    recentOrders,
  };
}
