import { getDb, mutate } from "./db";
import { getDeepSeekRuntimeConfig } from "./ai/credentials";
import { INTEGRATION_CATEGORY_LABEL, INTEGRATION_PRESETS } from "./integration-presets";
import type {
  Integration,
  IntegrationAuthType,
  IntegrationCategory,
  IntegrationCredential,
  IntegrationStatus,
  IntegrationTestResult,
} from "./types";
import { slugify } from "./utils";
import { decryptSecret, encryptSecret } from "./vault";
import { getShippingProvider } from "./shipping/config";
import { testShippingConnection } from "./shipping/providers";

export interface PublicCredential {
  key: string;
  label: string;
  secret: boolean;
  required: boolean;
  hasValue: boolean;
  value?: string;
  hint?: string;
}

export interface PublicIntegration {
  key: string;
  name: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  description: string;
  baseUrl?: string;
  docsUrl?: string;
  webhookUrl?: string;
  authType: IntegrationAuthType;
  environment: "sandbox" | "production";
  scopes: string[];
  active: boolean;
  source: "preset" | "custom";
  provider?: string;
  syncIntervalMin?: number;
  notes?: string;
  credentials: PublicCredential[];
  testEndpoint?: string;
  testMethod?: "GET" | "HEAD" | "POST";
  lastTest?: IntegrationTestResult;
  lastSync?: string;
  envManaged: boolean;
  secretCount: number;
  updatedAt?: string;
}

export interface IntegrationInput {
  key?: string;
  name: string;
  provider?: string;
  category: IntegrationCategory;
  description?: string;
  baseUrl?: string;
  docsUrl?: string;
  webhookUrl?: string;
  authType?: IntegrationAuthType;
  environment?: "sandbox" | "production";
  scopes?: string[] | string;
  active?: boolean;
  syncIntervalMin?: number;
  notes?: string;
  credentials?: {
    key: string;
    label: string;
    secret: boolean;
    required?: boolean;
    value?: string;
    hasValue?: boolean;
  }[];
  testEndpoint?: string;
  testMethod?: "GET" | "HEAD" | "POST";
}

const CATEGORIES: IntegrationCategory[] = [
  "marketplace",
  "payments",
  "shipping",
  "ai",
  "marketing",
  "accounting",
  "webhook",
  "custom",
];

const AUTH_TYPES: IntegrationAuthType[] = ["none", "bearer", "api-key", "basic", "oauth2", "webhook", "body"];

function normalizeScopes(scopes?: string[] | string) {
  if (!scopes) return [];
  if (Array.isArray(scopes)) return scopes.map((scope) => scope.trim()).filter(Boolean).slice(0, 40);
  return scopes
    .split(",")
    .map((scope) => scope.trim())
    .filter(Boolean)
    .slice(0, 40);
}

function effectiveStatus(integration: Integration): IntegrationStatus {
  if (integration.key === "deepseek") {
    const config = getDeepSeekRuntimeConfig();
    if (!config.apiKey) return "disconnected";
    if (integration.lastTest?.ok) return "connected";
    if (integration.lastTest && !integration.lastTest.ok) return "error";
    return "configured";
  }
  // „Połączone” może oznaczać wyłącznie wynik udanego testu, nigdy sam wpis w seedzie.
  if (integration.status === "connected" && !integration.lastTest) return "configured";
  return integration.status;
}

export function toPublicIntegration(integration: Integration): PublicIntegration {
  const preset = INTEGRATION_PRESETS.find((item) => item.key === integration.key);
  const credentialSource = Array.isArray(integration.credentials)
    ? integration.credentials
    : (preset?.credentials ?? []).map((field) => ({
          key: field.key,
          label: field.label,
          secret: field.secret,
          required: field.required,
          value: field.defaultValue,
        }));

  const credentials = credentialSource.map<PublicCredential>((field) => {
    const secretValue = field.secret ? integration.secrets?.[field.key] : undefined;
    const hasValue = field.secret ? Boolean(secretValue) : Boolean(field.value?.trim());
    return {
      key: field.key,
      label: field.label,
      secret: field.secret,
      required: Boolean(field.required),
      hasValue,
      value: field.secret ? undefined : field.value,
      hint: field.secret && hasValue ? "••••••••" : undefined,
    };
  });

  return {
    key: integration.key,
    name: integration.name,
    category: integration.category,
    status: effectiveStatus(integration),
    description: integration.description,
    baseUrl: integration.baseUrl || preset?.baseUrl,
    docsUrl: integration.docsUrl || preset?.docsUrl,
    webhookUrl: integration.webhookUrl || preset?.webhookUrl,
    authType: integration.authType ?? preset?.authType ?? "none",
    environment: integration.environment ?? preset?.environment ?? "production",
    scopes: integration.scopes ?? preset?.scopes ?? [],
    active: integration.active ?? true,
    source: integration.source ?? "preset",
    provider: integration.provider,
    syncIntervalMin: integration.syncIntervalMin,
    notes: integration.notes || preset?.notes,
    credentials,
    testEndpoint: integration.testEndpoint || preset?.testEndpoint,
    testMethod: integration.testMethod ?? preset?.testMethod ?? "GET",
    lastTest: integration.lastTest,
    lastSync: integration.lastSync,
    envManaged: integration.key === "deepseek" && Boolean(process.env.DEEPSEEK_API_KEY?.trim()),
    secretCount: Object.keys(integration.secrets ?? {}).length,
    updatedAt: integration.updatedAt,
  };
}

export function listPublicIntegrations(): PublicIntegration[] {
  return getDb()
    .integrations.slice()
    .sort((a, b) => {
      const order = { connected: 0, configured: 1, error: 2, disconnected: 3 };
      return order[effectiveStatus(a)] - order[effectiveStatus(b)] || a.name.localeCompare(b.name, "pl");
    })
    .map(toPublicIntegration);
}

export function getRawIntegration(key: string) {
  return getDb().integrations.find((integration) => integration.key === key);
}

function credentialValue(integration: Integration, keys: string[]) {
  for (const key of keys) {
    const field = integration.credentials?.find(
      (item) => item.key === key || item.key.toLowerCase() === key.toLowerCase(),
    );
    if (!field) continue;
    if (field.secret) {
      const decrypted = decryptSecret(integration.secrets?.[key]);
      if (decrypted) return decrypted;
    } else if (field.value?.trim()) {
      return field.value.trim();
    }
  }
  return "";
}

function requirePublicUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Test endpoint musi być poprawnym adresem URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Test endpoint musi używać HTTP(S).");
  }
  const host = url.hostname.toLowerCase();
  const privateHost =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".local") ||
    /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  if (privateHost && process.env.ALLOW_PRIVATE_TEST_URLS !== "true") {
    throw new Error(
      "Test endpoint wskazuje adres prywatny. Ustaw ALLOW_PRIVATE_TEST_URLS=true tylko w zaufanym środowisku.",
    );
  }
  return url;
}

function authHeaders(integration: Integration): Record<string, string> {
  const headers: Record<string, string> = {};
  const auth = integration.authType ?? "none";
  if (auth === "bearer") {
    const token = credentialValue(integration, ["accessToken", "token", "apiKey", "bearerToken"]);
    if (token) headers.Authorization = `Bearer ${token}`;
  } else if (auth === "api-key") {
    const key = credentialValue(integration, ["apiKey", "api-key", "key"]);
    if (key) headers["X-API-Key"] = key;
  } else if (auth === "basic") {
    const login = credentialValue(integration, ["login", "clientId", "username", "merchantId"]);
    const password = credentialValue(integration, ["password", "clientSecret", "apiKey", "token"]);
    if (login && password) {
      headers.Authorization = `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`;
    }
  }
  return headers;
}

async function testDeepSeek(integration: Integration): Promise<IntegrationTestResult> {
  const config = getDeepSeekRuntimeConfig();
  const started = Date.now();
  if (!config.apiKey) {
    return {
      at: new Date().toISOString(),
      ok: false,
      latencyMs: 0,
      message: "Brak klucza API. Zapisz klucz w polu „API key” albo ustaw DEEPSEEK_API_KEY.",
      mode: "demo",
    };
  }

  try {
    const response = await fetch(`${config.baseUrl}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${config.apiKey}` },
      signal: AbortSignal.timeout(8000),
    });
    const latencyMs = Date.now() - started;
    if (!response.ok) {
      return {
        at: new Date().toISOString(),
        ok: false,
        latencyMs,
        statusCode: response.status,
        message:
          response.status === 401 || response.status === 403
            ? "DeepSeek odrzucił klucz (401/403). Sprawdź, czy klucz jest aktywny."
            : `DeepSeek odpowiedział HTTP ${response.status}.`,
        mode: "live",
      };
    }
    return {
      at: new Date().toISOString(),
      ok: true,
      latencyMs,
      statusCode: response.status,
      message: `Połączenie z DeepSeek działa (${config.model}, ${config.baseUrl}).`,
      mode: "live",
    };
  } catch (error) {
    return {
      at: new Date().toISOString(),
      ok: false,
      latencyMs: Date.now() - started,
      message: error instanceof Error ? `Błąd połączenia: ${error.message}` : "Nie udało się połączyć z DeepSeek.",
      mode: "live",
    };
  }
}

async function testHttpEndpoint(integration: Integration): Promise<IntegrationTestResult> {
  const endpoint = integration.testEndpoint?.trim();
  if (!endpoint) {
    return {
      at: new Date().toISOString(),
      ok: true,
      latencyMs: 0,
      message:
        "Konfiguracja zapisana. Ten dostawca nie ma wbudowanego testu live — dodaj „Test endpoint”, aby sprawdzić połączenie realnym żądaniem.",
      mode: "demo",
    };
  }

  const started = Date.now();
  try {
    const url = requirePublicUrl(endpoint);
    const response = await fetch(url, {
      method: integration.testMethod ?? "GET",
      headers: {
        Accept: "application/json",
        ...authHeaders(integration),
      },
      signal: AbortSignal.timeout(8000),
      redirect: "manual",
    });
    const latencyMs = Date.now() - started;
    return {
      at: new Date().toISOString(),
      ok: response.status < 400,
      latencyMs,
      statusCode: response.status,
      message: response.ok
        ? `Test live zakończony: HTTP ${response.status}.`
        : `Endpoint odpowiedział HTTP ${response.status}. Sprawdź URL i dane uwierzytelnienia.`,
      mode: "live",
    };
  } catch (error) {
    return {
      at: new Date().toISOString(),
      ok: false,
      latencyMs: Date.now() - started,
      message: error instanceof Error ? `Test nieudany: ${error.message}` : "Test nieudany.",
      mode: "live",
    };
  }
}

export async function testIntegration(key: string): Promise<{ integration: PublicIntegration; test: IntegrationTestResult }> {
  const raw = getRawIntegration(key);
  if (!raw) throw new Error("Integracja nie istnieje.");

  const shippingProviders = ["polkurier", "inpost", "dpd"] as const;
  let test: IntegrationTestResult;
  if (key === "deepseek") {
    test = await testDeepSeek(raw);
  } else if (shippingProviders.includes(key as (typeof shippingProviders)[number])) {
    const shippingTest = await testShippingConnection(
      getShippingProvider(key as (typeof shippingProviders)[number]),
    );
    test = {
      at: new Date().toISOString(),
      ok: shippingTest.ok,
      latencyMs: shippingTest.latencyMs,
      message: shippingTest.message,
      mode: shippingTest.mode,
    };
  } else {
    test = await testHttpEndpoint(raw);
  }

  const saved = await mutate((db) => {
    const integration = db.integrations.find((item) => item.key === key);
    if (!integration) return null;
    integration.lastTest = test;
    if (test.ok && test.mode === "live") {
      integration.status = "connected";
      integration.lastSync = test.at;
    } else if (test.mode === "live" && !test.ok) {
      integration.status = "error";
    } else if (test.mode === "demo" && !test.ok) {
      integration.status = "disconnected";
    } else if (integration.status === "connected") {
      integration.status = "configured";
    }
    if (key === "deepseek" && !getDeepSeekRuntimeConfig().apiKey) integration.status = "disconnected";
    integration.updatedAt = test.at;
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: test.at,
      actor: "Panel integracji",
      action: "Test połączenia",
      entity: integration.name,
      detail: `${test.mode === "live" ? "live" : "demo"} · ${test.ok ? "OK" : "błąd"} · ${test.message}`.slice(0, 300),
      channel: "inventory",
    });
    return integration;
  });

  if (!saved) throw new Error("Integracja nie istnieje.");
  return { integration: toPublicIntegration(saved), test };
}

function sanitizeInput(input: IntegrationInput) {
  if (!input.name?.trim() || input.name.trim().length < 2) throw new Error("Nazwa integracji jest wymagana.");
  if (!CATEGORIES.includes(input.category)) throw new Error("Nieprawidłowa kategoria integracji.");
  const authType = input.authType ?? "none";
  if (!AUTH_TYPES.includes(authType)) throw new Error("Nieprawidłowy typ uwierzytelnienia.");
  if (input.baseUrl?.trim()) {
    try {
      new URL(input.baseUrl.trim());
    } catch {
      throw new Error("Base URL jest nieprawidłowy.");
    }
  }
  if (input.webhookUrl?.trim() && !input.webhookUrl.trim().startsWith("/") && !/^https?:\/\//.test(input.webhookUrl.trim())) {
    throw new Error("Webhook URL musi być ścieżką (/api/…) albo pełnym adresem HTTP(S).");
  }
  const normalizeCredentialKey = (value: string) =>
    value.trim().replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 48) || "field";
  const credentials = (input.credentials ?? [])
    .map((field) => ({
      key: normalizeCredentialKey(field.key || field.label),
      label: field.label?.trim() || field.key,
      secret: Boolean(field.secret),
      required: Boolean(field.required),
      value: field.value ?? "",
    }))
    .filter((field) => field.label)
    .slice(0, 20);
  const seen = new Set<string>();
  const unique = credentials.filter((field) => {
    if (seen.has(field.key)) return false;
    seen.add(field.key);
    return true;
  });
  return {
    name: input.name.trim(),
    category: input.category,
    description: input.description?.trim() || INTEGRATION_CATEGORY_LABEL[input.category],
    baseUrl: input.baseUrl?.trim() || undefined,
    docsUrl: input.docsUrl?.trim() || undefined,
    webhookUrl: input.webhookUrl?.trim() || undefined,
    authType,
    environment: input.environment === "sandbox" ? ("sandbox" as const) : ("production" as const),
    scopes: normalizeScopes(input.scopes),
    active: input.active ?? true,
    syncIntervalMin:
      typeof input.syncIntervalMin === "number" && input.syncIntervalMin >= 5
        ? Math.min(1440, Math.round(input.syncIntervalMin))
        : undefined,
    notes: input.notes?.trim() || undefined,
    credentials: unique,
    testEndpoint: input.testEndpoint?.trim() || undefined,
    testMethod: input.testMethod ?? "GET",
    provider: input.provider?.trim() || input.key?.trim() || undefined,
  };
}

export async function createIntegration(input: IntegrationInput): Promise<PublicIntegration> {
  const data = sanitizeInput(input);
  const saved = await mutate((db) => {
    const providerKey =
      data.provider && data.provider !== "custom" && data.provider !== "webhook" ? data.provider : data.name;
    let key = slugify(input.key?.trim() || providerKey || data.name) || `integration-${Date.now()}`;
    if (data.provider === "deepseek" || key === "deepseek") {
      if (db.integrations.some((item) => item.key === "deepseek")) {
        throw new Error("Integracja DeepSeek już istnieje — otwórz ją i edytuj, aby zmienić klucz lub model.");
      }
      key = "deepseek";
    } else {
      let suffix = 2;
      const baseKey = key;
      while (db.integrations.some((item) => item.key === key)) {
        key = `${baseKey}-${suffix}`;
        suffix += 1;
      }
    }

    const secrets: Record<string, string> = {};
    const credentials: IntegrationCredential[] = data.credentials.map((field) => {
      if (field.secret) {
        if (field.value?.trim()) secrets[field.key] = encryptSecret(field.value.trim());
        return { key: field.key, label: field.label, secret: true, required: field.required };
      }
      return { key: field.key, label: field.label, secret: false, required: field.required, value: field.value?.trim() || "" };
    });

    const now = new Date().toISOString();
    const integration: Integration = {
      key,
      name: data.name,
      category: data.category,
      status: "configured",
      description: data.description,
      baseUrl: data.baseUrl,
      docsUrl: data.docsUrl,
      webhookUrl: data.webhookUrl,
      authType: data.authType,
      environment: data.environment,
      scopes: data.scopes,
      active: data.active,
      source: "custom",
      provider: data.provider,
      syncIntervalMin: data.syncIntervalMin,
      notes: data.notes,
      credentials,
      secrets,
      testEndpoint: data.testEndpoint,
      testMethod: data.testMethod,
      createdAt: now,
      updatedAt: now,
    };
    db.integrations.push(integration);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: now,
      actor: "Panel integracji",
      action: "Dodanie integracji",
      entity: integration.name,
      detail: `${INTEGRATION_CATEGORY_LABEL[integration.category]} · ${integration.authType} · ${integration.baseUrl ?? "bez base URL"}`,
      channel: "inventory",
    });
    return integration;
  });

  return toPublicIntegration(saved);
}

export async function updateIntegration(key: string, input: Partial<IntegrationInput>): Promise<PublicIntegration> {
  const current = getRawIntegration(key);
  if (!current) throw new Error("Integracja nie istnieje.");

  const merged: IntegrationInput = {
    name: input.name ?? current.name,
    category: input.category ?? current.category,
    description: input.description ?? current.description,
    baseUrl: input.baseUrl ?? current.baseUrl,
    docsUrl: input.docsUrl ?? current.docsUrl,
    webhookUrl: input.webhookUrl ?? current.webhookUrl,
    authType: input.authType ?? current.authType ?? "none",
    environment: input.environment ?? current.environment ?? "production",
    scopes: input.scopes ?? current.scopes,
    active: input.active ?? current.active ?? true,
    syncIntervalMin: input.syncIntervalMin ?? current.syncIntervalMin,
    notes: input.notes ?? current.notes,
    credentials:
      input.credentials?.map((field) => ({
        ...field,
        value: field.value ?? "",
        hasValue: field.hasValue ?? false,
      })) ??
      (current.credentials ?? []).map((field) => ({
        key: field.key,
        label: field.label,
        secret: field.secret,
        required: field.required,
        value: field.secret ? "" : field.value ?? "",
        hasValue: field.secret ? Boolean(current.secrets?.[field.key]) : Boolean(field.value),
      })),
    testEndpoint: input.testEndpoint ?? current.testEndpoint,
    testMethod: input.testMethod ?? current.testMethod ?? "GET",
    provider: input.provider ?? current.provider,
  };
  const data = sanitizeInput(merged);

  const saved = await mutate((db) => {
    const integration = db.integrations.find((item) => item.key === key);
    if (!integration) return null;

    const configChanged =
      integration.baseUrl !== data.baseUrl ||
      integration.authType !== data.authType ||
      integration.testEndpoint !== data.testEndpoint ||
      JSON.stringify(integration.scopes ?? []) !== JSON.stringify(data.scopes) ||
      (input.credentials ?? []).some((field) => field.secret && field.value?.trim());

    const nextSecrets: Record<string, string> = { ...(integration.secrets ?? {}) };
    const credentials: IntegrationCredential[] = data.credentials.map((field) => {
      if (field.secret) {
        if (field.value?.trim()) nextSecrets[field.key] = encryptSecret(field.value.trim());
        return { key: field.key, label: field.label, secret: true, required: field.required };
      }
      delete nextSecrets[field.key];
      return { key: field.key, label: field.label, secret: false, required: field.required, value: field.value?.trim() || "" };
    });
    for (const secretKey of Object.keys(nextSecrets)) {
      if (!data.credentials.some((field) => field.key === secretKey && field.secret)) delete nextSecrets[secretKey];
    }

    Object.assign(integration, {
      name: data.name,
      category: data.category,
      description: data.description,
      baseUrl: data.baseUrl,
      docsUrl: data.docsUrl,
      webhookUrl: data.webhookUrl,
      authType: data.authType,
      environment: data.environment,
      scopes: data.scopes,
      active: data.active,
      syncIntervalMin: data.syncIntervalMin,
      notes: data.notes,
      credentials,
      secrets: nextSecrets,
      testEndpoint: data.testEndpoint,
      testMethod: data.testMethod,
      provider: data.provider,
      source: integration.source ?? "preset",
      updatedAt: new Date().toISOString(),
    });

    if (configChanged) {
      integration.status = "configured";
      integration.lastTest = undefined;
    }

    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Panel integracji",
      action: "Edycja integracji",
      entity: integration.name,
      detail: configChanged ? "Zmieniono konfigurację — wymagany ponowny test" : "Zaktualizowano metadane",
      channel: "inventory",
    });
    return integration;
  });

  if (!saved) throw new Error("Integracja nie istnieje.");
  return toPublicIntegration(saved);
}

export async function setIntegrationActive(key: string, active: boolean): Promise<PublicIntegration> {
  const saved = await mutate((db) => {
    const integration = db.integrations.find((item) => item.key === key);
    if (!integration) return null;
    integration.active = active;
    integration.updatedAt = new Date().toISOString();
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: integration.updatedAt,
      actor: "Panel integracji",
      action: active ? "Aktywacja integracji" : "Dezaktywacja integracji",
      entity: integration.name,
      detail: active ? "Połączenie włączone" : "Połączenie wyłączone",
      channel: "inventory",
    });
    return integration;
  });
  if (!saved) throw new Error("Integracja nie istnieje.");
  return toPublicIntegration(saved);
}

export async function deleteIntegration(key: string): Promise<void> {
  await mutate((db) => {
    const integration = db.integrations.find((item) => item.key === key);
    if (!integration) throw new Error("Integracja nie istnieje.");
    db.integrations = db.integrations.filter((item) => item.key !== key);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: new Date().toISOString(),
      actor: "Panel integracji",
      action: "Usunięcie integracji",
      entity: integration.name,
      detail: "Konfiguracja i sekrety usunięte z bazy demo",
      channel: "inventory",
    });
  });
}
