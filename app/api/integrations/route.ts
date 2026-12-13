import { NextResponse } from "next/server";
import {
  createIntegration,
  getRawIntegration,
  listPublicIntegrations,
  updateIntegration,
  type IntegrationInput,
} from "@/lib/integrations";

export async function GET() {
  return NextResponse.json({ integrations: listPublicIntegrations() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as IntegrationInput;
    // DeepSeek jest jednym, globalnym połączeniem agentów — dodanie z szablonu
    // aktualizuje istniejący wpis zamiast tworzyć duplikat.
    if (body.provider === "deepseek" && getRawIntegration("deepseek")) {
      const integration = await updateIntegration("deepseek", body);
      return NextResponse.json({ integration });
    }
    const integration = await createIntegration(body);
    return NextResponse.json({ integration }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się dodać integracji." },
      { status: 400 },
    );
  }
}
