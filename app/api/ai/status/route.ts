import { NextResponse } from "next/server";
import { getDeepSeekRuntimeConfig } from "@/lib/ai/credentials";

export async function GET() {
  const config = getDeepSeekRuntimeConfig();
  return NextResponse.json({
    mode: config.apiKey ? "live" : "demo",
    configured: Boolean(config.apiKey),
    provider: "DeepSeek",
    model: config.model,
    baseUrl: config.baseUrl,
    source: config.source ?? "none",
    vision: "demo",
    visionNote:
      "DeepSeek API obsługuje tekst i rozumowanie, nie obrazy. Warstwa vision jest wymiennym adapterem — w produkcji podłącz osobny model OCR/vision (np. GPT-4o).",
  });
}
