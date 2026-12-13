import { getDb } from "../db";
import type { Integration } from "../types";
import { decryptSecret } from "../vault";

export interface DeepSeekRuntimeConfig {
  apiKey: string | null;
  model: string;
  baseUrl: string;
  source: "env" | "dashboard" | null;
}

function nonSecretValue(integration: Integration | undefined, key: string) {
  return integration?.credentials?.find((field) => field.key === key)?.value?.trim() || "";
}

/**
 * Klucz DeepSeek może pochodzić z env (priorytet) albo z panelu integracji.
 * Wartości zapisane w panelu są odszyfrowywane tylko po stronie serwera.
 */
export function getDeepSeekRuntimeConfig(): DeepSeekRuntimeConfig {
  const envKey = process.env.DEEPSEEK_API_KEY?.trim() || "";
  const db = getDb();
  const integration = db.integrations.find((item) => item.key === "deepseek");
  const storedKey = integration?.secrets?.apiKey ? decryptSecret(integration.secrets.apiKey) : null;

  const apiKey = envKey || storedKey || null;
  const model = process.env.DEEPSEEK_MODEL?.trim() || nonSecretValue(integration, "model") || "deepseek-chat";
  const baseUrl =
    process.env.DEEPSEEK_BASE_URL?.trim() || integration?.baseUrl?.trim() || "https://api.deepseek.com";

  return {
    apiKey,
    model,
    baseUrl: baseUrl.replace(/\/+$/, ""),
    source: envKey ? "env" : storedKey ? "dashboard" : null,
  };
}
