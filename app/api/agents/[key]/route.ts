import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";
import type { AgentKey } from "@/lib/types";

const KEYS: AgentKey[] = ["product", "pricing", "inventory", "commerce", "fulfillment", "marketing"];
const AUTONOMY = ["manual", "assisted", "auto"] as const;
type Autonomy = (typeof AUTONOMY)[number];

export async function PATCH(request: Request, context: { params: Promise<{ key: string }> }) {
  try {
    const { key } = await context.params;
    if (!KEYS.includes(key as AgentKey)) {
      return NextResponse.json({ error: "Nieznany agent." }, { status: 404 });
    }

    const body = (await request.json()) as { enabled?: unknown; autonomy?: unknown };
    const hasEnabled = body.enabled !== undefined;
    const hasAutonomy = body.autonomy !== undefined;
    if (!hasEnabled && !hasAutonomy) {
      return NextResponse.json({ error: "Brak zmian do zapisania." }, { status: 400 });
    }
    if (hasEnabled && typeof body.enabled !== "boolean") {
      return NextResponse.json({ error: "Pole enabled musi być wartością logiczną." }, { status: 400 });
    }
    if (hasAutonomy && (typeof body.autonomy !== "string" || !AUTONOMY.includes(body.autonomy as Autonomy))) {
      return NextResponse.json({ error: "Autonomia musi być jedną z: manual, assisted, auto." }, { status: 400 });
    }

    const result = await mutate((db) => {
      const agent = db.agents.find((item) => item.key === key);
      if (!agent) return null;

      const changes: string[] = [];
      if (hasEnabled && agent.enabled !== body.enabled) {
        agent.enabled = body.enabled as boolean;
        changes.push(`status: ${agent.enabled ? "włączony" : "wyłączony"}`);
      }
      if (hasAutonomy && agent.autonomy !== body.autonomy) {
        agent.autonomy = body.autonomy as Autonomy;
        changes.push(`autonomia: ${agent.autonomy}`);
      }

      if (changes.length > 0) {
        db.audit.unshift({
          id: `a_${Date.now()}`,
          at: new Date().toISOString(),
          actor: "Panel",
          action: "Konfiguracja agenta",
          entity: agent.name,
          detail: changes.join(" · "),
          channel: "inventory",
        });
      }

      return { agent, changes, persisted: changes.length > 0 };
    });

    if (!result) return NextResponse.json({ error: "Agent nie istnieje." }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się zapisać konfiguracji agenta." },
      { status: 500 },
    );
  }
}
