import type { IntegrationAuthType, IntegrationCategory } from "./types";

export const INTEGRATION_CATEGORY_LABEL: Record<IntegrationCategory, string> = {
  marketplace: "Marketplace",
  payments: "Płatności",
  shipping: "Wysyłka",
  ai: "AI",
  marketing: "Marketing",
  accounting: "Księgowość",
  webhook: "Webhooki",
  custom: "Własne API",
};

export const INTEGRATION_AUTH_LABEL: Record<IntegrationAuthType, string> = {
  none: "Brak / podpis webhooka",
  bearer: "Bearer token",
  "api-key": "API key (nagłówek)",
  basic: "Basic auth",
  oauth2: "OAuth 2.0",
  webhook: "Webhook (podpisany)",
  body: "Login + token (JSON)",
};

export interface CredentialPreset {
  key: string;
  label: string;
  secret: boolean;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
}

export interface IntegrationPreset {
  key: string;
  name: string;
  category: IntegrationCategory;
  description: string;
  baseUrl?: string;
  docsUrl?: string;
  authType: IntegrationAuthType;
  environment: "sandbox" | "production";
  scopes?: string[];
  credentials: CredentialPreset[];
  webhookUrl?: string;
  testEndpoint?: string;
  testMethod?: "GET" | "HEAD" | "POST";
  notes?: string;
}

export const INTEGRATION_PRESETS: IntegrationPreset[] = [
  {
    key: "deepseek",
    name: "DeepSeek API",
    category: "ai",
    description: "Rozumowanie, opisy, wycena i treści marketingowe dla agentów.",
    baseUrl: "https://api.deepseek.com",
    docsUrl: "https://api-docs.deepseek.com",
    authType: "bearer",
    environment: "production",
    testEndpoint: "https://api.deepseek.com/models",
    testMethod: "GET",
    credentials: [
      { key: "apiKey", label: "API key", secret: true, required: true, placeholder: "sk-…" },
      { key: "model", label: "Model", secret: false, defaultValue: "deepseek-chat", placeholder: "deepseek-chat" },
    ],
    notes: "DeepSeek obsługuje tekst, nie obrazy. Vision adapter jest osobną integracją.",
  },
  {
    key: "allegro",
    name: "Allegro REST API",
    category: "marketplace",
    description: "Oferty, zamówienia, zwroty i synchronizacja stanów.",
    baseUrl: "https://api.allegro.pl.allegrosandbox.pl",
    docsUrl: "https://developer.allegro.pl",
    authType: "oauth2",
    environment: "sandbox",
    scopes: ["offers:read", "offers:write", "orders:read", "billing:read"],
    credentials: [
      { key: "clientId", label: "Client ID", secret: false, required: true },
      { key: "clientSecret", label: "Client secret", secret: true, required: true },
      { key: "redirectUri", label: "Redirect URI", secret: false, placeholder: "https://…/api/integrations/allegro/callback" },
    ],
    notes: "Dostęp do produkcji wymaga przejścia procedury aplikacji w Allegro Developer Portal.",
  },
  {
    key: "otomoto",
    name: "Otomoto API",
    category: "marketplace",
    description: "Ogłoszenia części i pojazdów, kompatybilność, odświeżanie i zapytania klientów.",
    baseUrl: "https://api.otomoto.pl",
    docsUrl: "https://developer.otomoto.pl",
    authType: "oauth2",
    environment: "production",
    scopes: ["offers:read", "offers:write", "leads:read"],
    credentials: [
      { key: "clientId", label: "Client ID", secret: false, required: true },
      { key: "clientSecret", label: "Client secret", secret: true, required: true },
      { key: "accountId", label: "ID konta dealerskiego", secret: false },
    ],
    notes: "Dostęp do API wymaga konta dealerskiego i akceptacji regulaminu Otomoto. Brak publicznego sandboxa.",
  },
  {
    key: "olx",
    name: "OLX API",
    category: "marketplace",
    description: "Ogłoszenia lokalne, wiadomości i status ofert.",
    baseUrl: "https://api.olx.pl",
    docsUrl: "https://developer.olx.pl",
    authType: "oauth2",
    environment: "production",
    scopes: ["offers:read", "offers:write", "messages:read"],
    credentials: [
      { key: "clientId", label: "Client ID", secret: false, required: true },
      { key: "clientSecret", label: "Client secret", secret: true, required: true },
      { key: "userId", label: "ID użytkownika OLX", secret: false },
    ],
    notes: "OLX nie udostępnia sandboxa. Test live możliwy po zatwierdzeniu aplikacji przez OLX.",
  },
  {
    key: "p24",
    name: "Przelewy24",
    category: "payments",
    description: "BLIK, karty i przelewy online w sklepie.",
    baseUrl: "https://sandbox.przelewy24.pl",
    docsUrl: "https://developers.przelewy24.pl",
    authType: "basic",
    environment: "sandbox",
    credentials: [
      { key: "merchantId", label: "Merchant ID", secret: false, required: true },
      { key: "posId", label: "POS ID", secret: false, required: true },
      { key: "apiKey", label: "API key", secret: true, required: true },
      { key: "crc", label: "CRC", secret: true, required: true },
    ],
    notes: "Płatność potwierdzana wyłącznie zweryfikowanym webhookiem operatora.",
  },
  {
    key: "payu",
    name: "PayU",
    category: "payments",
    description: "BLIK, karty i raty w sklepie. OAuth 2.0 i webhooki statusu.",
    baseUrl: "https://secure.snd.payu.com",
    docsUrl: "https://developers.payu.com",
    authType: "oauth2",
    environment: "sandbox",
    scopes: ["payments:write", "payments:read"],
    credentials: [
      { key: "clientId", label: "Client ID (POS)", secret: false, required: true },
      { key: "clientSecret", label: "Client secret", secret: true, required: true },
      { key: "posId", label: "POS ID", secret: false, required: true },
      { key: "secondKey", label: "Drugi klucz (webhook)", secret: true },
    ],
    notes: "Sandbox: secure.snd.payu.com. Płatność potwierdzana wyłącznie zweryfikowanym webhookiem.",
  },
  {
    key: "paypal",
    name: "PayPal REST",
    category: "payments",
    description: "Płatności międzynarodowe i karty przez PayPal.",
    baseUrl: "https://api-m.sandbox.paypal.com",
    docsUrl: "https://developer.paypal.com/api/rest/",
    authType: "oauth2",
    environment: "sandbox",
    credentials: [
      { key: "clientId", label: "Client ID", secret: false, required: true },
      { key: "clientSecret", label: "Client secret", secret: true, required: true },
      { key: "webhookId", label: "Webhook ID", secret: false },
    ],
  },
  {
    key: "polkurier",
    name: "Polkurier API",
    category: "shipping",
    description: "Broker przesyłek DPD, InPost, DHL i innych — wycena, zlecenia, etykiety i tracking.",
    baseUrl: "https://api-sandbox.polkurier.pl",
    docsUrl: "https://www.polkurier.pl/integracje",
    authType: "body",
    environment: "sandbox",
    credentials: [
      { key: "login", label: "Login konta Polkurier", secret: false, required: true },
      { key: "token", label: "Token API", secret: true, required: true },
      { key: "senderCompany", label: "Nadawca — firma", secret: false, defaultValue: "Części Kruszwica" },
      { key: "senderName", label: "Nadawca — osoba", secret: false, defaultValue: "Magazyn Części Kruszwica" },
      { key: "senderStreet", label: "Nadawca — ulica", secret: false, defaultValue: "Goplańska" },
      { key: "senderHouseNumber", label: "Nadawca — numer", secret: false, defaultValue: "18" },
      { key: "senderPostalCode", label: "Nadawca — kod pocztowy", secret: false, defaultValue: "88-150" },
      { key: "senderCity", label: "Nadawca — miasto", secret: false, defaultValue: "Kruszwica" },
      { key: "senderPhone", label: "Nadawca — telefon", secret: false, defaultValue: "+48523512210" },
      { key: "senderEmail", label: "Nadawca — e-mail", secret: false, defaultValue: "sklep@czesci-kruszwica.pl" },
    ],
    notes: "Autoryzacja login + token jest przekazywana w treści JSON, nie w nagłówku. Sandbox: api-sandbox.polkurier.pl.",
  },
  {
    key: "inpost",
    name: "InPost ShipX",
    category: "shipping",
    description: "Paczkomaty, etykiety i tracking przesyłek.",
    baseUrl: "https://sandbox-api-shipx-pl.easypack24.net",
    docsUrl: "https://docs.inpost.pl",
    authType: "bearer",
    environment: "sandbox",
    credentials: [
      { key: "organizationId", label: "Organization ID", secret: false, required: true },
      { key: "token", label: "Bearer token", secret: true, required: true },
      { key: "senderCompany", label: "Nadawca — firma", secret: false, defaultValue: "Części Kruszwica" },
      { key: "senderName", label: "Nadawca — osoba", secret: false, defaultValue: "Magazyn Części Kruszwica" },
      { key: "senderStreet", label: "Nadawca — ulica", secret: false, defaultValue: "Goplańska" },
      { key: "senderHouseNumber", label: "Nadawca — numer", secret: false, defaultValue: "18" },
      { key: "senderPostalCode", label: "Nadawca — kod pocztowy", secret: false, defaultValue: "88-150" },
      { key: "senderCity", label: "Nadawca — miasto", secret: false, defaultValue: "Kruszwica" },
      { key: "senderPhone", label: "Nadawca — telefon", secret: false, defaultValue: "+48523512210" },
      { key: "senderEmail", label: "Nadawca — e-mail", secret: false, defaultValue: "sklep@czesci-kruszwica.pl" },
    ],
    webhookUrl: "/api/webhooks/inpost",
  },
  {
    key: "dpd",
    name: "DPD Poland",
    category: "shipping",
    description: "Kurier krajowy i etykiety PDF.",
    baseUrl: "https://dpdservicesdemo.dpd.com.pl",
    docsUrl: "https://dpd.com.pl",
    authType: "basic",
    environment: "sandbox",
    credentials: [
      { key: "login", label: "Login DPD", secret: false, required: true },
      { key: "password", label: "Hasło DPD", secret: true, required: true },
      { key: "masterFid", label: "Master FID", secret: false, required: true },
      { key: "senderCompany", label: "Nadawca — firma", secret: false, defaultValue: "Części Kruszwica" },
      { key: "senderName", label: "Nadawca — osoba", secret: false, defaultValue: "Magazyn Części Kruszwica" },
      { key: "senderStreet", label: "Nadawca — ulica", secret: false, defaultValue: "Goplańska" },
      { key: "senderHouseNumber", label: "Nadawca — numer", secret: false, defaultValue: "18" },
      { key: "senderPostalCode", label: "Nadawca — kod pocztowy", secret: false, defaultValue: "88-150" },
      { key: "senderCity", label: "Nadawca — miasto", secret: false, defaultValue: "Kruszwica" },
      { key: "senderPhone", label: "Nadawca — telefon", secret: false, defaultValue: "+48523512210" },
      { key: "senderEmail", label: "Nadawca — e-mail", secret: false, defaultValue: "sklep@czesci-kruszwica.pl" },
    ],
  },
  {
    key: "dhl",
    name: "DHL Parcel",
    category: "shipping",
    description: "Kurier krajowy i międzynarodowy.",
    baseUrl: "https://api.dhl.com",
    docsUrl: "https://developer.dhl.com",
    authType: "api-key",
    environment: "sandbox",
    credentials: [
      { key: "username", label: "Username", secret: false, required: true },
      { key: "password", label: "Password", secret: true, required: true },
      { key: "accountNumber", label: "Account number", secret: false },
    ],
  },
  {
    key: "gls",
    name: "GLS Poland",
    category: "shipping",
    description: "Kurier i etykiety GLS.",
    baseUrl: "https://api.gls-poland.com",
    docsUrl: "https://gls-group.com",
    authType: "basic",
    environment: "production",
    credentials: [
      { key: "clientNumber", label: "Client number", secret: false, required: true },
      { key: "username", label: "Username", secret: false, required: true },
      { key: "password", label: "Password", secret: true, required: true },
    ],
  },
  {
    key: "meta",
    name: "Meta Graph API",
    category: "marketing",
    description: "Facebook Pages i Instagram Graph — publikacja treści.",
    baseUrl: "https://graph.facebook.com",
    docsUrl: "https://developers.facebook.com/docs/graph-api",
    authType: "bearer",
    environment: "production",
    scopes: ["pages_manage_posts", "instagram_content_publish", "pages_read_engagement"],
    credentials: [
      { key: "accessToken", label: "Access token", secret: true, required: true },
      { key: "appSecret", label: "App secret", secret: true },
      { key: "pageId", label: "Page ID", secret: false },
      { key: "instagramId", label: "Instagram Business ID", secret: false },
    ],
    webhookUrl: "/api/webhooks/meta",
  },
  {
    key: "tiktok",
    name: "TikTok Content Posting",
    category: "marketing",
    description: "Publikacja krótkich filmów produktowych.",
    baseUrl: "https://open.tiktokapis.com",
    docsUrl: "https://developers.tiktok.com",
    authType: "bearer",
    environment: "production",
    scopes: ["video.publish", "video.list"],
    credentials: [
      { key: "accessToken", label: "Access token", secret: true, required: true },
      { key: "advertiserId", label: "Advertiser ID", secret: false },
    ],
  },
  {
    key: "google-merchant",
    name: "Google Merchant Center",
    category: "marketing",
    description: "Feed produktowy i dane do Shopping.",
    baseUrl: "https://shoppingcontent.googleapis.com",
    docsUrl: "https://developers.google.com/shopping-content",
    authType: "oauth2",
    environment: "production",
    credentials: [
      { key: "merchantId", label: "Merchant ID", secret: false, required: true },
      { key: "serviceAccountJson", label: "Service account JSON", secret: true, required: true },
      { key: "dataSourceId", label: "Data source ID", secret: false },
    ],
  },
  {
    key: "ksef",
    name: "KSeF",
    category: "accounting",
    description: "Faktury ustrukturyzowane Krajowego Systemu e-Faktur.",
    baseUrl: "https://api.ksef.mf.gov.pl",
    docsUrl: "https://ksef.mf.gov.pl",
    authType: "bearer",
    environment: "production",
    credentials: [
      { key: "nip", label: "NIP sprzedawcy", secret: false, required: true },
      { key: "token", label: "Token KSeF", secret: true, required: true },
    ],
  },
  {
    key: "resend",
    name: "E-mail / Resend",
    category: "custom",
    description: "Potwierdzenia zamówień, powiadomienia i faktury.",
    baseUrl: "https://api.resend.com",
    docsUrl: "https://resend.com/docs",
    authType: "bearer",
    environment: "production",
    credentials: [
      { key: "apiKey", label: "API key", secret: true, required: true },
      { key: "from", label: "Nadawca", secret: false, placeholder: "sklep@czesci-kruszwica.pl" },
    ],
  },
  {
    key: "webhook",
    name: "Własny webhook",
    category: "webhook",
    description: "Odbieranie lub wysyłanie zdarzeń do zewnętrznego systemu.",
    authType: "webhook",
    environment: "production",
    credentials: [
      { key: "signingSecret", label: "Sekret podpisu", secret: true, placeholder: "whsec_…" },
      { key: "events", label: "Zdarzenia (po przecinku)", secret: false, placeholder: "order.created, stock.changed" },
    ],
    webhookUrl: "/api/webhooks/custom",
  },
];

export const CUSTOM_PRESET: IntegrationPreset = {
  key: "custom",
  name: "Własne API",
  category: "custom",
  description: "Dowolne API REST, które chcesz podłączyć do systemu.",
  authType: "bearer",
  environment: "production",
  credentials: [{ key: "apiKey", label: "API key / token", secret: true, placeholder: "token lub klucz" }],
};

export function getPreset(key: string): IntegrationPreset | undefined {
  return INTEGRATION_PRESETS.find((preset) => preset.key === key);
}

export function presetToFormDefaults(preset: IntegrationPreset) {
  return {
    provider: preset.key,
    name: preset.name,
    category: preset.category,
    description: preset.description,
    baseUrl: preset.baseUrl ?? "",
    docsUrl: preset.docsUrl ?? "",
    webhookUrl: preset.webhookUrl ?? "",
    authType: preset.authType,
    environment: preset.environment,
    scopes: (preset.scopes ?? []).join(", "),
    testEndpoint: preset.testEndpoint ?? "",
    testMethod: preset.testMethod ?? "GET",
    notes: preset.notes ?? "",
    credentials: preset.credentials.map((field) => ({
      key: field.key,
      label: field.label,
      secret: field.secret,
      required: Boolean(field.required),
      value: field.defaultValue ?? "",
      hasValue: false,
    })),
  };
}
