import { getDeepSeekRuntimeConfig } from "./credentials";

export const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL?.trim() || "https://api.deepseek.com";
export const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

export function deepseekConfigured() {
  return Boolean(getDeepSeekRuntimeConfig().apiKey);
}

export function aiMode() {
  return deepseekConfigured() ? ("live" as const) : ("demo" as const);
}

export interface DeepSeekResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  latencyMs: number;
  model: string;
}

function extractJson(text: string) {
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) throw new Error("Brak obiektu JSON w odpowiedzi modelu.");
  return JSON.parse(cleaned.slice(start, end + 1)) as unknown;
}

export async function deepseekJSON<T>({
  system,
  user,
  temperature = 0.25,
  maxTokens = 2400,
  timeoutMs = 28_000,
}: {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<DeepSeekResult<T>> {
  const started = Date.now();
  const config = getDeepSeekRuntimeConfig();
  if (!config.apiKey) {
    return {
      ok: false,
      error: "Brak klucza DeepSeek — dodaj go w panelu Integracje lub ustaw DEEPSEEK_API_KEY.",
      latencyMs: 0,
      model: config.model,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return {
        ok: false,
        error: `DeepSeek API ${response.status}: ${body.slice(0, 240)}`,
        latencyMs: Date.now() - started,
        model: config.model,
      };
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens: number; completion_tokens: number };
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return { ok: false, error: "Pusta odpowiedź modelu.", latencyMs: Date.now() - started, model: config.model };
    }
    const data = extractJson(content) as T;
    return { ok: true, data, latencyMs: Date.now() - started, model: config.model };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nieznany błąd";
    return {
      ok: false,
      error: message.includes("aborted") ? "Przekroczono czas oczekiwania na DeepSeek (28 s)." : message,
      latencyMs: Date.now() - started,
      model: config.model,
    };
  } finally {
    clearTimeout(timeout);
  }
}
