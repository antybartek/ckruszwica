import { NextResponse } from "next/server";
import { runAgent } from "@/lib/ai/agents";
import type { AgentKey } from "@/lib/types";

const KEYS: AgentKey[] = ["product", "pricing", "inventory", "commerce", "fulfillment", "marketing"];

export async function POST(request: Request) {
  try {
    const { agent, trigger } = (await request.json()) as { agent?: AgentKey; trigger?: string };
    if (!agent || !KEYS.includes(agent)) return NextResponse.json({ error: "Nieznany agent" }, { status: 400 });
    const run = await runAgent(agent, trigger);
    return NextResponse.json({ run });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Agent nie został uruchomiony" }, { status: 500 });
  }
}
