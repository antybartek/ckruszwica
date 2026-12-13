import { getDb } from "../db";
import type { Integration, Order, ShipmentProvider } from "../types";
import { decryptSecret } from "../vault";

export interface ShippingService {
  id: string;
  label: string;
  carrier: string;
  description: string;
}

export interface ShippingProviderPublic {
  key: ShipmentProvider;
  name: string;
  mode: "live" | "demo";
  active: boolean;
  ready: boolean;
  source: "panel" | "env" | null;
  missing: string[];
  baseUrl: string;
  environment: "sandbox" | "production";
  services: ShippingService[];
  lastTest?: { at: string; ok: boolean; message: string };
}

export interface ShippingProviderRuntime extends ShippingProviderPublic {
  login?: string;
  token?: string;
  password?: string;
  organizationId?: string;
  masterFid?: string;
  sender: {
    company: string;
    person: string;
    street: string;
    houseNumber: string;
    flatNumber: string;
    postalCode: string;
    city: string;
    phone: string;
    email: string;
    country: string;
  };
}

interface ProviderDefinition {
  key: ShipmentProvider;
  name: string;
  integrationKey: string;
  baseUrl: string;
  sandboxUrl: string;
  services: ShippingService[];
  required: { key: string; label: string }[];
  env: { login?: string; token?: string; password?: string; organizationId?: string; masterFid?: string; baseUrl?: string };
}

const DEFINITIONS: ProviderDefinition[] = [
  {
    key: "polkurier",
    name: "Polkurier",
    integrationKey: "polkurier",
    baseUrl: "https://api.polkurier.pl",
    sandboxUrl: "https://api-sandbox.polkurier.pl",
    required: [
      { key: "login", label: "Login konta" },
      { key: "token", label: "Token API" },
    ],
    env: {
      login: process.env.POLKURIER_LOGIN,
      token: process.env.POLKURIER_TOKEN,
      baseUrl: process.env.POLKURIER_BASE_URL,
    },
    services: [
      { id: "INPOST_PACZKOMAT", label: "InPost Paczkomat", carrier: "InPost", description: "Paczkomat przez Polkurier" },
      { id: "DPD", label: "DPD Kurier", carrier: "DPD", description: "Kurier DPD przez Polkurier" },
      { id: "DPD_PICKUP", label: "DPD Pickup", carrier: "DPD", description: "Punkt DPD przez Polkurier" },
      { id: "DHL", label: "DHL Kurier", carrier: "DHL", description: "Kurier DHL przez Polkurier" },
    ],
  },
  {
    key: "inpost",
    name: "InPost ShipX",
    integrationKey: "inpost",
    baseUrl: "https://api-shipx-pl.easypack24.net",
    sandboxUrl: "https://sandbox-api-shipx-pl.easypack24.net",
    required: [
      { key: "organizationId", label: "Organization ID" },
      { key: "token", label: "Token ShipX" },
    ],
    env: {
      token: process.env.INPOST_TOKEN,
      organizationId: process.env.INPOST_ORGANIZATION_ID,
      baseUrl: process.env.INPOST_BASE_URL,
    },
    services: [
      { id: "inpost_locker_standard", label: "Paczkomat standard", carrier: "InPost", description: "Przesyłka do Paczkomatu" },
      { id: "inpost_courier_standard", label: "Kurier standard", carrier: "InPost", description: "Przesyłka pod adres" },
      { id: "inpost_courier_palette", label: "Kurier paleta", carrier: "InPost", description: "Większe gabaryty" },
    ],
  },
  {
    key: "dpd",
    name: "DPD Poland",
    integrationKey: "dpd",
    baseUrl: "https://dpdservices.dpd.com.pl",
    sandboxUrl: "https://dpdservicesdemo.dpd.com.pl",
    required: [
      { key: "login", label: "Login DPD" },
      { key: "password", label: "Hasło DPD" },
      { key: "masterFid", label: "Master FID" },
    ],
    env: {
      login: process.env.DPD_LOGIN,
      password: process.env.DPD_PASSWORD,
      masterFid: process.env.DPD_MASTER_FID,
      baseUrl: process.env.DPD_BASE_URL,
    },
    services: [
      { id: "DPD_CLASSIC", label: "DPD Classic", carrier: "DPD", description: "Kurier krajowy DPD" },
      { id: "DPD_NEXT_DAY", label: "DPD Next Day", carrier: "DPD", description: "Dostawa następnego dnia" },
      { id: "DPD_PICKUP", label: "DPD Pickup", carrier: "DPD", description: "Punkt DPD Pickup" },
    ],
  },
];

function integrationFor(key: string): Integration | undefined {
  return getDb().integrations.find((integration) => integration.key === key);
}

function readCredential(integration: Integration | undefined, keys: string[]): string {
  if (!integration) return "";
  for (const key of keys) {
    const field = integration.credentials?.find(
      (entry) => entry.key === key || entry.key.toLowerCase() === key.toLowerCase(),
    );
    if (!field) continue;
    if (field.secret) {
      const decrypted = decryptSecret(integration.secrets?.[field.key]);
      if (decrypted) return decrypted;
    } else if (field.value?.trim()) {
      return field.value.trim();
    }
  }
  return "";
}

function senderFrom(integration: Integration | undefined) {
  const value = (keys: string[], fallback: string) => readCredential(integration, keys) || fallback;
  return {
    company: value(["senderCompany", "company"], "Części Kruszwica"),
    person: value(["senderName", "person"], "Magazyn Części Kruszwica"),
    street: value(["senderStreet", "street"], "Goplańska"),
    houseNumber: value(["senderHouseNumber", "houseNumber"], "18"),
    flatNumber: value(["senderFlatNumber"], ""),
    postalCode: value(["senderPostalCode", "postalCode"], "88-150"),
    city: value(["senderCity", "city"], "Kruszwica"),
    phone: value(["senderPhone", "phone"], "+48523512210"),
    email: value(["senderEmail", "email"], "sklep@czesci-kruszwica.pl"),
    country: "PL",
  };
}

function configFor(definition: ProviderDefinition): ShippingProviderRuntime {
  const integration = integrationFor(definition.integrationKey);
  const env = definition.env;
  const login = readCredential(integration, ["login", "accountId"]) || env.login || "";
  const token = readCredential(integration, ["token", "apiKey"]) || env.token || "";
  const password = readCredential(integration, ["password"]) || env.password || "";
  const organizationId = readCredential(integration, ["organizationId", "organization_id"]) || env.organizationId || "";
  const masterFid = readCredential(integration, ["masterFid", "master_fid", "fid"]) || env.masterFid || "";

  const missing = definition.required
    .filter((field) => {
      if (field.key === "login") return !login;
      if (field.key === "token") return !token;
      if (field.key === "password") return !password;
      if (field.key === "organizationId") return !organizationId;
      if (field.key === "masterFid") return !masterFid;
      return true;
    })
    .map((field) => field.label);

  const hasIntegrationCredentials = Boolean(login || token || password || organizationId || masterFid);
  const source: "panel" | "env" | null = hasIntegrationCredentials
    ? "panel"
    : env.login || env.token || env.password || env.organizationId || env.masterFid
      ? "env"
      : null;

  const environment = integration?.environment ?? "sandbox";
  const baseUrl =
    env.baseUrl ||
    integration?.baseUrl?.replace(/\/+$/, "") ||
    (environment === "sandbox" ? definition.sandboxUrl : definition.baseUrl);

  const active = integration?.active ?? true;
  const ready = active && missing.length === 0;
  const live = ready && process.env.SHIPPING_FORCE_DEMO !== "true";

  return {
    key: definition.key,
    name: definition.name,
    mode: live ? "live" : "demo",
    active,
    ready,
    source,
    missing,
    baseUrl,
    environment,
    services: definition.services,
    lastTest: integration?.lastTest
      ? { at: integration.lastTest.at, ok: integration.lastTest.ok, message: integration.lastTest.message }
      : undefined,
    login: login || undefined,
    token: token || undefined,
    password: password || undefined,
    organizationId: organizationId || undefined,
    masterFid: masterFid || undefined,
    sender: senderFrom(integration),
  };
}

export function getShippingProviderConfigs(): ShippingProviderPublic[] {
  return DEFINITIONS.map((definition) => {
    const config = configFor(definition);
    return {
      key: config.key,
      name: config.name,
      mode: config.mode,
      active: config.active,
      ready: config.ready,
      source: config.source,
      missing: config.missing,
      baseUrl: config.baseUrl,
      environment: config.environment,
      services: config.services,
      lastTest: config.lastTest,
    };
  });
}

export function getShippingProvider(provider: ShipmentProvider): ShippingProviderRuntime {
  const definition = DEFINITIONS.find((item) => item.key === provider);
  if (!definition) throw new Error("Nieznany przewoźnik.");
  return configFor(definition);
}

export function defaultProviderForOrder(order: Order): ShipmentProvider | null {
  if (order.shipping.method === "pickup") return null;
  if (order.shipping.method === "inpost-locker") return "inpost";
  if (order.shipping.method === "dpd-courier") return "dpd";
  return "polkurier";
}

export function defaultServiceForOrder(order: Order, provider: ShipmentProvider): string {
  if (provider === "inpost") {
    return order.shipping.method === "inpost-locker" ? "inpost_locker_standard" : "inpost_courier_standard";
  }
  if (provider === "dpd") return "DPD_CLASSIC";
  if (order.shipping.method === "inpost-locker") return "INPOST_PACZKOMAT";
  if (order.shipping.method === "dhl-courier") return "DHL";
  return "DPD";
}
