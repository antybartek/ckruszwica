import fs from "node:fs";
import path from "node:path";
import { CATEGORY_MAP, FREE_SHIPPING_THRESHOLD, PAYMENT_OPTIONS, SHIPPING_OPTIONS } from "./catalog";
import { defaultPanelProfile, normalizePanelProfile } from "./auth";
import { createSeedDatabase } from "./seed";
import type {
  AIInsight,
  Channels,
  ConditionGrade,
  Customer,
  Database,
  InventoryUnit,
  Order,
  OrderStatus,
  PaymentMethod,
  PriceAnalysis,
  Product,
  ProductSpec,
  ShippingMethod,
  SocialChannel,
  SocialPost,
  VehicleFitment,
} from "./types";
import { slugify } from "./utils";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "db.json");

function seed(): Database {
  const db = createSeedDatabase();
  persist(db);
  return db;
}

function persist(db: Database) {
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${dbPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, dbPath);
}

export function getDb(): Database {
  try {
    if (!fs.existsSync(dbPath)) return seed();
    const raw = fs.readFileSync(dbPath, "utf8");
    const parsed = JSON.parse(raw) as Database;
    if (!parsed || !parsed.version || !Array.isArray(parsed.products)) return seed();
    if (!Array.isArray(parsed.shipments)) parsed.shipments = [];
    // Starsze pliki bazy nie mają profilu administratora — dokładamy go bez
    // nadpisywania istniejącego hasła.
    if (!parsed.auth || !parsed.auth.profile) {
      parsed.auth = { profile: normalizePanelProfile(parsed.auth?.profile ?? defaultPanelProfile()) };
    } else {
      parsed.auth.profile = normalizePanelProfile(parsed.auth.profile);
    }
    return parsed;
  } catch {
    return seed();
  }
}

let queue: Promise<unknown> = Promise.resolve();

export function mutate<T>(fn: (db: Database) => T): Promise<T> {
  const run = queue.then(() => {
    const db = getDb();
    const result = fn(db);
    persist(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function resetDb() {
  // Reset danych biznesowych nie może kasować konfiguracji połączeń i sekretów.
  // Integracje (w tym dodane w panelu) są konfiguracją systemu, nie danymi demo.
  let preservedIntegrations: Database["integrations"] | null = null;
  let preservedAuth: Database["auth"] | null = null;
  try {
    if (fs.existsSync(dbPath)) {
      const current = JSON.parse(fs.readFileSync(dbPath, "utf8")) as Database;
      if (Array.isArray(current.integrations)) preservedIntegrations = current.integrations;
      if (current.auth?.profile) preservedAuth = { profile: normalizePanelProfile(current.auth.profile) };
    }
  } catch {
    preservedIntegrations = null;
    preservedAuth = null;
  }
  const db = createSeedDatabase();
  if (preservedIntegrations) db.integrations = preservedIntegrations;
  // Hasło i profil to konfiguracja dostępu, nie dane demo — reset ich nie kasuje.
  if (preservedAuth) db.auth = preservedAuth;
  persist(db);
  return db;
}

/* ------------------------------- Inventory -------------------------------- */

export function isUnitAvailable(unit: InventoryUnit) {
  if (unit.status === "available") return true;
  if (unit.status === "reserved" && unit.reservedUntil) {
    return new Date(unit.reservedUntil).getTime() < Date.now();
  }
  return false;
}

export function availableUnits(product: Product) {
  return product.units.filter(isUnitAvailable);
}

export function availableCount(product: Product) {
  return availableUnits(product).length;
}

export function reservedCount(product: Product) {
  return product.units.filter(
    (unit) => unit.status === "reserved" && unit.reservedUntil && new Date(unit.reservedUntil).getTime() > Date.now(),
  ).length;
}

/* -------------------------------- Queries --------------------------------- */

export function getActiveProducts() {
  return getDb().products.filter((p) => p.status === "active");
}

export function getStoreProducts() {
  return getActiveProducts().filter((p) => p.channels.store && availableCount(p) > 0);
}

export function getProductBySlug(slug: string) {
  return getDb().products.find((p) => p.slug === slug);
}

export function getProductById(id: string) {
  return getDb().products.find((p) => p.id === id);
}

export function getRelatedProducts(product: Product, limit = 4) {
  return getDb()
    .products.filter(
      (p) =>
        p.id !== product.id &&
        p.status === "active" &&
        p.channels.store &&
        availableCount(p) > 0 &&
        (p.category === product.category || p.brand === product.brand),
    )
    .slice(0, limit);
}

export function getOrderById(id: string) {
  return getDb().orders.find((o) => o.id === id || o.number === id);
}

export function getOrderByNumber(number: string) {
  return getDb().orders.find((o) => o.number === number);
}

/* --------------------------------- Orders --------------------------------- */

export interface CheckoutItem {
  productId: string;
  qty: number;
}

export interface CreateOrderInput {
  items: CheckoutItem[];
  customer: Customer;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  address: { street: string; postalCode: string; city: string; locker?: string };
  notes?: string;
}

const paymentLabel = (method: PaymentMethod) =>
  PAYMENT_OPTIONS.find((p) => p.id === method)?.label ?? "Płatność online";

const shippingOption = (method: ShippingMethod) =>
  SHIPPING_OPTIONS.find((s) => s.id === method) ?? SHIPPING_OPTIONS[0];

export async function createOrder(input: CreateOrderInput): Promise<{ ok: true; order: Order } | { ok: false; error: string }> {
  return mutate((db) => {
    if (!input.items.length) return { ok: false as const, error: "Koszyk jest pusty." };

    const reserved: { product: Product; units: InventoryUnit[] }[] = [];
    for (const item of input.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) return { ok: false as const, error: "Produkt nie istnieje." };
      if (product.status !== "active") return { ok: false as const, error: `Produkt ${product.sku} nie jest dostępny w sprzedaży.` };
      const units = availableUnits(product);
      if (units.length < item.qty) {
        return {
          ok: false as const,
          error: `Niewystarczająca dostępność: ${product.shortTitle} (dostępne: ${units.length} szt.).`,
        };
      }
      reserved.push({ product, units: units.slice(0, item.qty) });
    }

    const counter = db.counters.order;
    const orderId = `o_${counter}`;
    const number = `CK/2026/${counter}`;
    const expires = new Date(Date.now() + 30 * 60_000).toISOString();

    for (const { units } of reserved) {
      for (const unit of units) {
        unit.status = "reserved";
        unit.reservedFor = orderId;
        unit.reservedUntil = expires;
      }
    }

    const opt = shippingOption(input.shippingMethod);
    const items = reserved.map(({ product, units }) => ({
      productId: product.id,
      sku: product.sku,
      title: product.shortTitle,
      oem: product.oem,
      price: product.price,
      qty: units.length,
      unitIds: units.map((u) => u.id),
      image: product.images[0],
    }));
    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingCost = opt.price > 0 && itemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : opt.price;
    const now = new Date().toISOString();

    const order: Order = {
      id: orderId,
      number,
      channel: "store",
      createdAt: now,
      customer: input.customer,
      items,
      shipping: {
        method: input.shippingMethod,
        label: opt.label,
        cost: shippingCost,
        address: input.address,
        carrier: opt.carrier,
      },
      payment: {
        method: input.paymentMethod,
        label: paymentLabel(input.paymentMethod),
        status: "pending",
        providerId: `demo_${counter}`,
      },
      status: "new",
      total: Math.round((itemsTotal + shippingCost) * 100) / 100,
      notes: input.notes,
      timeline: [{ at: now, label: "Zamówienie złożone", by: "Sklep" }],
    };

    db.orders.unshift(order);
    db.counters.order += 1;

    for (const { product, units } of reserved) {
      db.syncEvents.unshift({
        id: `se_${Date.now()}_${product.id}`,
        at: now,
        channel: "inventory",
        type: "reservation",
        productId: product.id,
        sku: product.sku,
        message: `Rezerwacja ${units.length} szt. (${units.map((u) => u.code).join(", ")}) na 30 min dla ${number}`,
        status: "success",
      });
    }
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Storefront",
      action: "Nowe zamówienie",
      entity: number,
      detail: `Rezerwacja magazynowa na 30 min, kwota ${order.total.toFixed(2)} zł`,
      channel: "store",
    });

    return { ok: true as const, order };
  });
}

export async function confirmPayment(orderId: string): Promise<{ ok: boolean; order?: Order; error?: string }> {
  return mutate((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: "Zamówienie nie istnieje." };
    if (order.payment.status === "paid") return { ok: true, order };
    if (order.status === "cancelled") return { ok: false, error: "Zamówienie zostało anulowane." };

    const now = new Date().toISOString();
    order.payment.status = "paid";
    order.status = "paid";
    order.timeline.push({ at: now, label: `Płatność potwierdzona (${order.payment.label})`, by: "Webhook operatora" });

    // Demo faktury i KSeF: numer i identyfikator są symulowane, ale przepływ
    // (płatność -> faktura -> KSeF -> timeline/audyt) jest prawdziwy.
    if (!order.invoice) {
      const sequence = order.number.split("/").pop() ?? `${Date.now()}`;
      order.invoice = {
        number: `FV/2026/${sequence}`,
        issuedAt: now,
        ksefId: `KSEF-DEMO-${Date.now().toString(36).toUpperCase()}`,
      };
      order.timeline.push({ at: now, label: "Faktura wystawiona i przekazana do KSeF (demo)", by: "Fulfillment AI" });
      db.audit.unshift({
        id: `a_invoice_${Date.now()}`,
        at: now,
        actor: "Fulfillment AI",
        action: "Faktura i KSeF",
        entity: order.number,
        detail: `${order.invoice.number} · ${order.invoice.ksefId}`,
        channel: "store",
      });
      db.syncEvents.unshift({
        id: `se_invoice_${Date.now()}`,
        at: now,
        channel: "store",
        type: "invoice",
        productId: order.items[0]?.productId,
        sku: order.items[0]?.sku,
        message: `Faktura ${order.invoice.number} wystawiona; KSeF: ${order.invoice.ksefId}`,
        status: "success",
      });
    }

    for (const item of order.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) continue;
      for (const unitId of item.unitIds) {
        const unit = product.units.find((u) => u.id === unitId);
        if (unit) {
          unit.status = "sold";
          unit.soldAt = now;
          delete unit.reservedFor;
          delete unit.reservedUntil;
        }
      }
      const available = availableCount(product);
      db.syncEvents.unshift({
        id: `se_pay_${Date.now()}_${product.id}`,
        at: now,
        channel: "allegro",
        type: "stock",
        productId: product.id,
        sku: product.sku,
        message:
          available === 0
            ? `Allegro: dostępność 0 — oferta zakończona automatycznie`
            : `Allegro: dostępność zaktualizowana do ${available} szt.`,
        status: "success",
      });
      db.syncEvents.unshift({
        id: `se_store_${Date.now()}_${product.id}`,
        at: now,
        channel: "store",
        type: "stock",
        productId: product.id,
        sku: product.sku,
        message: available === 0 ? "Storefront: produkt oznaczony jako wyprzedany" : `Storefront: dostępność ${available} szt.`,
        status: "success",
      });
    }

    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Fulfillment AI",
      action: "Potwierdzenie płatności",
      entity: order.number,
      detail: `Weryfikacja webhooka ${order.payment.label}, status: opłacone`,
      channel: "store",
    });

    return { ok: true, order };
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, tracking?: string) {
  return mutate((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return null;
    const now = new Date().toISOString();
    order.status = status;
    const labels: Record<string, string> = {
      new: "Przywrócono status nowe",
      paid: "Oznaczono jako opłacone",
      packing: "Przekazano do pakowania",
      shipped: "Przesyłka nadana",
      delivered: "Potwierdzono dostawę",
      cancelled: "Zamówienie anulowane",
      returned: "Zwrot przyjęty",
    };
    if (tracking) order.shipping.tracking = tracking;
    order.timeline.push({ at: now, label: labels[status] ?? status, by: "Panel Części Kruszwica" });
    if (status === "cancelled") {
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.productId);
        if (!product) continue;
        for (const unitId of item.unitIds) {
          const unit = product.units.find((u) => u.id === unitId);
          if (unit && unit.status !== "sold") {
            unit.status = "available";
            delete unit.reservedFor;
            delete unit.reservedUntil;
          }
        }
      }
    }
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Panel",
      action: "Zmiana statusu zamówienia",
      entity: order.number,
      detail: labels[status] ?? status,
      channel: order.channel,
    });
    return order;
  });
}

/* -------------------------------- Products -------------------------------- */

const SKU_PREFIX: Record<string, string> = {
  Volkswagen: "VW",
  Audi: "AU",
  Skoda: "SK",
  BMW: "BM",
  Opel: "OP",
  Ford: "FO",
  Renault: "RE",
  Peugeot: "PE",
  Citroën: "CI",
  Toyota: "TO",
  "Mercedes-Benz": "MB",
  Seat: "SE",
  "Do uzupełnienia": "UN",
};

export interface NewProductInput {
  title: string;
  shortTitle?: string;
  category: Product["category"];
  allegroCategoryPath?: string;
  oem: string;
  oemAlt?: string[];
  brand: string;
  partBrand?: string;
  donor?: Product["donor"];
  condition?: Product["condition"];
  conditionGrade: ConditionGrade;
  side?: Product["side"];
  color?: string | null;
  price: number;
  compareAtPrice?: number | null;
  location?: string;
  description?: string;
  shortDescription?: string;
  specs?: ProductSpec[];
  fitment?: VehicleFitment[];
  damageNotes?: string[];
  images?: string[];
  status?: Product["status"];
  channels?: Channels;
  ai?: AIInsight;
  weightKg?: number;
}

export async function createProduct(input: NewProductInput): Promise<Product> {
  return mutate((db) => {
    const prefix = SKU_PREFIX[input.brand] ?? input.brand.slice(0, 2).toUpperCase();
    const sku = `${prefix}-${String(db.counters.product).padStart(6, "0")}`;
    db.counters.product += 1;
    const id = `p_${sku.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    const catArt = CATEGORY_MAP[input.category].art;
    const now = new Date().toISOString();
    const units: InventoryUnit[] = [1].map((index) => ({
      id: `${sku}-U${index}`,
      code: `${sku}-A`,
      location: input.location ?? "Nowe przyjęcie",
      status: "available",
      conditionGrade: input.conditionGrade,
      cost: Math.round(input.price * 0.5),
      acquiredAt: now,
    }));
    const product: Product = {
      id,
      sku,
      slug: slugify(`${input.shortTitle ?? input.title} ${input.oem} ${sku}`),
      title: input.title,
      shortTitle: input.shortTitle ?? input.title,
      category: input.category,
      allegroCategoryPath: input.allegroCategoryPath,
      oem: input.oem,
      oemAlt: input.oemAlt ?? [],
      brand: input.brand,
      partBrand: input.partBrand ?? input.brand,
      donor: input.donor ?? null,
      condition: input.condition ?? "used",
      conditionGrade: input.conditionGrade,
      side: input.side ?? null,
      color: input.color ?? null,
      price: input.price,
      compareAtPrice: input.compareAtPrice ?? null,
      units,
      location: input.location ?? "Nowe przyjęcie",
      images: input.images?.length ? input.images : [catArt],
      shortDescription: input.shortDescription ?? `${input.brand} • OEM ${input.oem}`,
      description: input.description ?? "",
      specs: input.specs ?? [],
      fitment: input.fitment ?? [],
      status: input.status ?? "review",
      channels: input.channels ?? { store: false, allegro: false, social: false },
      ai:
        input.ai ??
        ({
          confidence: 90,
          oemVerified: false,
          state: "to-verify",
          notes: ["Produkt dodany ręcznie — do weryfikacji"],
        } satisfies AIInsight),
      stats: { views: 0, watchers: 0, sold30d: 0 },
      createdAt: now,
      warrantyDays: 365,
      weightKg: input.weightKg ?? 2,
      damageNotes: input.damageNotes ?? [],
      seo: {
        title: `${input.shortTitle ?? input.title} — OEM ${input.oem} | Części Kruszwica`,
        description: input.shortDescription ?? `${input.title}, OEM ${input.oem}.`,
        keywords: [input.brand.toLowerCase(), input.category, input.oem.toLowerCase()],
      },
    };
    db.products.unshift(product);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Panel",
      action: "Dodanie produktu",
      entity: sku,
      detail: `Utworzono produkt „${product.shortTitle}” ze statusem ${product.status}`,
      channel: "store",
    });
    if (product.status === "active") {
      db.syncEvents.unshift({
        id: `se_${Date.now()}`,
        at: now,
        channel: "store",
        type: "publish",
        productId: product.id,
        sku,
        message: "Storefront: nowy produkt opublikowany",
        status: "success",
      });
    }
    return product;
  });
}

export async function updateProduct(id: string, patch: Partial<Product>) {
  return mutate((db) => {
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    const beforePrice = product.price;
    Object.assign(product, patch);
    product.slug = `${slugify(product.title)}-${product.sku.toLowerCase()}`;
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Panel",
      action: "Edycja produktu",
      entity: product.sku,
      detail:
        patch.price !== undefined && patch.price !== beforePrice
          ? `Zmiana ceny ${beforePrice} zł → ${patch.price} zł`
          : "Aktualizacja danych produktu",
      channel: "store",
    });
    return product;
  });
}

export async function setProductStatus(id: string, status: Product["status"], channels?: Channels) {
  return mutate((db) => {
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    product.status = status;
    if (status === "active") {
      product.channels = channels ?? { store: true, allegro: true, social: true };
      if (!product.publishedAt) product.publishedAt = new Date().toISOString();
    } else {
      product.channels = channels ?? { store: false, allegro: false, social: false };
    }
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Panel",
      action: status === "active" ? "Publikacja produktu" : "Zmiana statusu",
      entity: product.sku,
      detail: `Status: ${status}; kanały: ${Object.entries(product.channels)
        .filter(([, value]) => value)
        .map(([key]) => key)
        .join(", ") || "brak"}`,
      channel: "store",
    });
    if (status === "active") {
      const now = new Date().toISOString();
      const active = Object.entries(product.channels).filter(([, v]) => v).map(([k]) => k);
      for (const channel of active) {
        db.syncEvents.unshift({
          id: `se_${Date.now()}_${channel}`,
          at: now,
          channel: channel === "allegro" ? "allegro" : channel === "social" ? "social" : "store",
          type: "publish",
          productId: product.id,
          sku: product.sku,
          message:
            channel === "allegro"
              ? `Allegro: oferta ${product.allegroOfferId ?? `ALG-${product.sku}`} aktywowana`
              : channel === "social"
                ? "Marketing: posty dodane do harmonogramu"
                : "Storefront: produkt opublikowany",
          status: channel === "social" ? "pending" : "success",
        });
      }
    }
    return product;
  });
}

export async function applyPrice(productId: string, price: number) {
  return mutate((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) return null;
    const before = product.price;
    product.price = price;
    const analysis = db.pricing.find((p) => p.productId === productId);
    if (analysis) analysis.updatedAt = new Date().toISOString();
    const now = new Date().toISOString();
    db.syncEvents.unshift({
      id: `se_${Date.now()}`,
      at: now,
      channel: "allegro",
      type: "price",
      productId,
      sku: product.sku,
      message: `Allegro: cena zaktualizowana ${before} zł → ${price} zł (Pricing AI)`,
      status: "success",
    });
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Pricing AI",
      action: "Zmiana ceny",
      entity: product.sku,
      detail: `${before} zł → ${price} zł`,
      channel: "allegro",
    });
    return product;
  });
}

/* --------------------------------- Social --------------------------------- */

export async function createSocialPost(input: {
  productId: string;
  channel: SocialChannel;
  caption: string;
  hashtags: string[];
  scheduledAt?: string;
  status?: SocialPost["status"];
}): Promise<SocialPost> {
  return mutate((db) => {
    const product = db.products.find((p) => p.id === input.productId);
    const post: SocialPost = {
      id: `sp_${db.counters.post}`,
      productId: input.productId,
      sku: product?.sku ?? "",
      channel: input.channel,
      caption: input.caption,
      hashtags: input.hashtags,
      image: product?.images[0] ?? "/products/art-other.svg",
      status: input.status ?? "draft",
      scheduledAt: input.scheduledAt ?? new Date(Date.now() + 86400000).toISOString(),
    };
    db.counters.post += 1;
    db.posts.unshift(post);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Marketing AI",
      action: "Nowy post",
      entity: post.sku,
      detail: `${input.channel} — ${post.status}`,
      channel: "social",
    });
    return post;
  });
}

/* -------------------------------- Pricing --------------------------------- */

export function getPricingAnalysis(productId: string): PriceAnalysis | undefined {
  return getDb().pricing.find((p) => p.productId === productId);
}

/* -------------------------------- Utility --------------------------------- */

export function productImagesForCategory(category: Product["category"]) {
  return `/products/art-${category}.svg`;
}

export function publicProduct(product: Product) {
  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    shortTitle: product.shortTitle,
    category: product.category,
    oem: product.oem,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    image: product.images[0],
    conditionGrade: product.conditionGrade,
    brand: product.brand,
    donor: product.donor,
    shortDescription: product.shortDescription,
    fitment: product.fitment,
    available: availableCount(product),
    side: product.side,
    color: product.color,
    specs: product.specs,
    warrantyDays: product.warrantyDays,
  };
}

export async function updatePostStatus(id: string, status: SocialPost["status"]) {
  return mutate((db) => {
    const post = db.posts.find((item) => item.id === id);
    if (!post) return null;
    post.status = status;
    if (status === "published") post.publishedAt = new Date().toISOString();
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Marketing AI",
      action: status === "published" ? "Publikacja posta" : "Zmiana statusu posta",
      entity: post.sku || post.id,
      detail: `${post.channel}: ${status}`,
      channel: "social",
    });
    return post;
  });
}
