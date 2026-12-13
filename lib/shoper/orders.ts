const SHOP = (process.env.SHOPER_SHOP_URL || "https://czesci-kruszwica.pl").replace(/\/+$/, "");
const TOKEN = process.env.SHOPER_TOKEN || "";
const BASE = `${SHOP}/webapi/rest`;
const CACHE_MS = 5 * 60_000;

export interface ShoperOrder {
  id: string;
  code: string;
  date: string;
  statusId: string;
  sum: number;
  paid: number;
  email: string;
  productsCount: number;
  shippingCost: number;
  isPaid: boolean;
  currency: string;
}

interface OrdersCache {
  at: number;
  page: number;
  items: ShoperOrder[];
  total: number;
  pages: number;
}

const globalCache = globalThis as unknown as {
  __shoperOrders?: Map<string, OrdersCache>;
  __shoperDigest?: { at: number; value: OrdersDigest };
};

function cacheMap() {
  if (!globalCache.__shoperOrders) globalCache.__shoperOrders = new Map();
  return globalCache.__shoperOrders;
}

export function ordersApiReady() {
  return Boolean(TOKEN);
}

function toOrder(row: Record<string, unknown>): ShoperOrder {
  return {
    id: String(row.order_id ?? ""),
    code: String(row.code ?? ""),
    date: String(row.date ?? ""),
    statusId: String(row.status_id ?? ""),
    sum: Number(row.sum ?? 0),
    paid: Number(row.paid ?? 0),
    email: String(row.email ?? ""),
    productsCount: Number(row.total_products ?? 0),
    shippingCost: Number(row.shipping_cost ?? 0),
    isPaid: row.is_paid === "1" || row.is_paid === 1,
    currency: String(row.currency_id ?? "PLN"),
  };
}

async function api(path: string, params: Record<string, string | number>) {
  const url = new URL(BASE + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/json", "User-Agent": "czesci-kruszwica/1.0" },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Shoper ${path}: HTTP ${response.status}`);
  return (await response.json()) as { count: string; pages: number; page: number; list: Record<string, unknown>[] };
}

export async function fetchOrdersPage(page = 1, limit = 50) {
  const key = `${page}:${limit}`;
  const cached = cacheMap().get(key);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached;

  const data = await api("/orders", { limit, page, order: "order_id DESC" });
  const result: OrdersCache = {
    at: Date.now(),
    page,
    items: data.list.map(toOrder),
    total: Number(data.count ?? 0),
    pages: Number(data.pages ?? 1),
  };
  cacheMap().set(key, result);
  return result;
}

export interface OrdersDigest {
  total: number;
  recent: ShoperOrder[];
  revenue30: number;
  count30: number;
  revenueTotal: number;
  byStatus: { statusId: string; count: number; value: number }[];
  fetched: number;
}

/** Zbiera ostatnie zamowienia (do 20 stron) i liczy podsumowanie 30 dni. */
export async function fetchOrdersDigest(): Promise<OrdersDigest> {
  const cachedDigest = globalCache.__shoperDigest;
  if (cachedDigest && Date.now() - cachedDigest.at < CACHE_MS) return cachedDigest.value;

  const limit = 50;
  const cutoff = Date.now() - 30 * 86_400_000;
  const orders: ShoperOrder[] = [];
  let total = 0;
  let pages = 1;

  for (let page = 1; page <= 20; page += 1) {
    const data = await fetchOrdersPage(page, limit);
    total = data.total;
    pages = data.pages;
    orders.push(...data.items);
    const oldest = data.items[data.items.length - 1];
    if (data.items.length < limit) break;
    if (oldest && new Date(oldest.date.replace(" ", "T")).getTime() < cutoff) break;
    if (page >= pages) break;
  }

  const in30 = orders.filter((order) => new Date(order.date.replace(" ", "T")).getTime() >= cutoff);
  const byStatus = new Map<string, { count: number; value: number }>();
  for (const order of orders) {
    const entry = byStatus.get(order.statusId) ?? { count: 0, value: 0 };
    entry.count += 1;
    entry.value += order.sum;
    byStatus.set(order.statusId, entry);
  }

  const digest: OrdersDigest = {
    total,
    recent: orders.slice(0, 10),
    revenue30: in30.reduce((sum, order) => sum + order.sum, 0),
    count30: in30.length,
    revenueTotal: orders.reduce((sum, order) => sum + order.sum, 0),
    byStatus: [...byStatus.entries()]
      .map(([statusId, entry]) => ({ statusId, ...entry }))
      .sort((a, b) => b.count - a.count),
    fetched: orders.length,
  };

  globalCache.__shoperDigest = { at: Date.now(), value: digest };
  return digest;
}

const STATUS_LABEL: Record<string, string> = {
  "1": "Nowe",
  "2": "W realizacji",
  "3": "Wysłane",
  "4": "Zrealizowane",
  "5": "Anulowane",
  "6": "Zwrócone",
  "7": "Oczekuje na płatność",
  "8": "Przyjęte",
  "9": "Spakowane",
};

export function orderStatusLabel(statusId: string) {
  return STATUS_LABEL[statusId] ?? `Status ${statusId}`;
}
