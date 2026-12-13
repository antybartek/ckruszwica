import { NextResponse } from "next/server";
import {
  deleteIntegration,
  setIntegrationActive,
  updateIntegration,
  type IntegrationInput,
} from "@/lib/integrations";

export async function PATCH(request: Request, context: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await context.params;
    const body = (await request.json()) as Partial<IntegrationInput> & { active?: boolean };
    const keys = Object.keys(body);
    if (keys.length === 1 && keys[0] === "active") {
      if (typeof body.active !== "boolean") {
        return NextResponse.json({ error: "Pole active musi być wartością logiczną." }, { status: 400 });
      }
      return NextResponse.json({ integration: await setIntegrationActive(key, body.active) });
    }
    const integration = await updateIntegration(key, body);
    return NextResponse.json({ integration });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się zapisać integracji." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await context.params;
    await deleteIntegration(key);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się usunąć integracji." },
      { status: 400 },
    );
  }
}
