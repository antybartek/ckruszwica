import { NextResponse } from "next/server";
import { testIntegration } from "@/lib/integrations";

export async function POST(_request: Request, context: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await context.params;
    const result = await testIntegration(key);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Test połączenia nie powiódł się." },
      { status: 400 },
    );
  }
}
