export type CategoryKey =
  | "reflektory"
  | "lampy-tylne"
  | "alternatory"
  | "rozruszniki"
  | "zderzaki"
  | "lusterka"
  | "turbo"
  | "elektronika"
  | "zawieszenie"
  | "chlodnice"
  | "inne";

export type ProductStatus = "draft" | "review" | "active" | "sold" | "archived";
export type UnitStatus = "available" | "reserved" | "sold" | "quarantine";
export type Condition = "used" | "new" | "refurbished";
export type ConditionGrade = "A" | "B" | "C";

export interface Category {
  key: CategoryKey;
  label: string;
  blurb: string;
  art: string;
}

export interface VehicleFitment {
  make: string;
  model: string;
  years: string;
  engine?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface DonorVehicle {
  make: string;
  model: string;
  generation: string;
  years: string;
  engine: string;
  vin?: string;
}

export interface InventoryUnit {
  id: string;
  code: string;
  location: string;
  status: UnitStatus;
  conditionGrade: ConditionGrade;
  cost: number;
  acquiredAt: string;
  donorVin?: string;
  reservedFor?: string;
  reservedUntil?: string;
  soldAt?: string;
}

export interface AIInsight {
  confidence: number;
  oemVerified: boolean;
  state: "verified" | "to-verify" | "conflict";
  notes: string[];
  analyzedAt?: string;
}

export interface Channels {
  store: boolean;
  allegro: boolean;
  social: boolean;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: CategoryKey;
  allegroCategoryPath?: string;
  oem: string;
  oemAlt: string[];
  brand: string;
  partBrand: string;
  donor: DonorVehicle | null;
  condition: Condition;
  conditionGrade: ConditionGrade;
  side: "lewa" | "prawa" | "przód" | "tył" | null;
  color: string | null;
  price: number;
  compareAtPrice: number | null;
  units: InventoryUnit[];
  location: string;
  images: string[];
  shortDescription: string;
  description: string;
  specs: ProductSpec[];
  fitment: VehicleFitment[];
  status: ProductStatus;
  channels: Channels;
  allegroOfferId?: string;
  publishedAt?: string;
  soldAt?: string;
  ai: AIInsight;
  stats: { views: number; watchers: number; sold30d: number };
  createdAt: string;
  warrantyDays: number;
  weightKg: number;
  damageNotes: string[];
  seo: { title: string; description: string; keywords: string[] };
}

export interface Address {
  street: string;
  postalCode: string;
  city: string;
  locker?: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  company?: string;
  nip?: string;
}

export type ShippingMethod = "inpost-locker" | "dpd-courier" | "dhl-courier" | "pickup";
export type PaymentMethod = "blik" | "p24" | "payu" | "paypal" | "transfer" | "allegro-finance";

export interface OrderItem {
  productId: string;
  sku: string;
  title: string;
  oem: string;
  price: number;
  qty: number;
  unitIds: string[];
  image: string;
}

export type OrderStatus =
  | "new"
  | "paid"
  | "packing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export interface OrderTimelineEntry {
  at: string;
  label: string;
  by: string;
}

export interface Order {
  id: string;
  number: string;
  channel: "store" | "allegro";
  createdAt: string;
  customer: Customer;
  items: OrderItem[];
  shipping: {
    method: ShippingMethod;
    label: string;
    cost: number;
    address: Address;
    tracking?: string;
    carrier?: string;
  };
  payment: {
    method: PaymentMethod;
    label: string;
    status: "pending" | "paid" | "refunded";
    providerId?: string;
  };
  status: OrderStatus;
  total: number;
  notes?: string;
  timeline: OrderTimelineEntry[];
  invoice?: { number: string; issuedAt: string; ksefId?: string };
}

export interface SyncEvent {
  id: string;
  at: string;
  channel: "store" | "allegro" | "social" | "inventory";
  type: "stock" | "price" | "publish" | "unpublish" | "reservation" | "invoice" | "error";
  productId?: string;
  sku?: string;
  message: string;
  status: "success" | "pending" | "failed" | "retry";
}

export type ShipmentProvider = "polkurier" | "inpost" | "dpd";

export type ShipmentStatus =
  | "created"
  | "label_ready"
  | "in_transit"
  | "delivered"
  | "error"
  | "cancelled";

export interface ShipmentEvent {
  at: string;
  status: ShipmentStatus;
  label: string;
  location?: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  provider: ShipmentProvider;
  service: string;
  serviceLabel: string;
  status: ShipmentStatus;
  mode: "live" | "demo";
  trackingNumber?: string;
  carrier?: string;
  labelBase64?: string;
  labelMime?: string;
  providerOrderId?: string;
  providerSessionId?: string;
  cost?: number;
  currency?: string;
  error?: string;
  events: ShipmentEvent[];
  createdAt: string;
  updatedAt: string;
  lastSyncAt?: string;
}

export type SocialChannel = "facebook" | "instagram" | "tiktok" | "pinterest" | "google";

export interface SocialPost {
  id: string;
  productId: string;
  sku: string;
  channel: SocialChannel;
  caption: string;
  hashtags: string[];
  image: string;
  status: "draft" | "scheduled" | "published" | "failed";
  scheduledAt: string;
  publishedAt?: string;
  metrics?: { reach: number; clicks: number; likes: number; orders: number };
}

export interface PriceRule {
  id: string;
  label: string;
  value: number;
  unit: "pln" | "percent" | "days";
  active: boolean;
}

export interface PriceAnalysis {
  productId: string;
  market: { seller: string; price: number; condition: ConditionGrade; shipping: number }[];
  suggestedPrice: number;
  minPrice: number;
  marginPercent: number;
  confidence: number;
  rationale: string[];
  updatedAt: string;
  source?: "deepseek" | "rules";
}

export type AgentKey = "product" | "pricing" | "inventory" | "commerce" | "fulfillment" | "marketing";

export interface AgentConfig {
  key: AgentKey;
  name: string;
  role: string;
  model: string;
  autonomy: "manual" | "assisted" | "auto";
  enabled: boolean;
  tools: string[];
  guardrails: string[];
  lastRunAt?: string;
  stats: { runs: number; successRate: number; savedMinutes: number };
}

export interface AgentRun {
  id: string;
  agent: AgentKey;
  startedAt: string;
  finishedAt?: string;
  status: "running" | "success" | "failed";
  trigger: string;
  summary: string;
  steps: { at: string; label: string; detail?: string; status: "ok" | "warn" | "error" }[];
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
  channel?: string;
}

export type IntegrationCategory =
  | "marketplace"
  | "payments"
  | "shipping"
  | "ai"
  | "marketing"
  | "accounting"
  | "webhook"
  | "custom";

export type IntegrationAuthType = "none" | "bearer" | "api-key" | "basic" | "oauth2" | "webhook" | "body";

export type IntegrationStatus = "connected" | "configured" | "disconnected" | "error";

export interface IntegrationCredential {
  key: string;
  label: string;
  secret: boolean;
  required?: boolean;
  value?: string;
}

export interface IntegrationTestResult {
  at: string;
  ok: boolean;
  latencyMs: number;
  message: string;
  mode: "live" | "demo" | "local";
  statusCode?: number;
}

export interface Integration {
  key: string;
  name: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  description: string;
  env?: string;
  lastSync?: string;
  provider?: string;
  baseUrl?: string;
  docsUrl?: string;
  webhookUrl?: string;
  authType?: IntegrationAuthType;
  environment?: "sandbox" | "production";
  scopes?: string[];
  active?: boolean;
  source?: "preset" | "custom";
  syncIntervalMin?: number;
  notes?: string;
  credentials?: IntegrationCredential[];
  /** Wyłącznie po stronie serwera: zaszyfrowane wartości pól oznaczonych jako secret. */
  secrets?: Record<string, string>;
  testEndpoint?: string;
  testMethod?: "GET" | "HEAD" | "POST";
  lastTest?: IntegrationTestResult;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Profil administratora panelu. Jedno konto demo — bez ról i wielu użytkowników.
 * Hasło trzymamy wyłącznie jako hash scrypt; wartość jawna nigdy nie trafia do bazy.
 */
export interface PanelProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  passwordHash: string | null;
  passwordVersion: number;
  passwordUpdatedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuthState {
  profile: PanelProfile;
}

export interface Database {
  version: number;
  auth: AuthState;
  products: Product[];
  orders: Order[];
  syncEvents: SyncEvent[];
  posts: SocialPost[];
  pricing: PriceAnalysis[];
  priceRules: PriceRule[];
  agents: AgentConfig[];
  agentRuns: AgentRun[];
  shipments: Shipment[];
  audit: AuditEntry[];
  integrations: Integration[];
  counters: { product: number; order: number; post: number };
}
