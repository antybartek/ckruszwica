import { NextResponse } from "next/server";
import { updatePostStatus } from "@/lib/db";
import type { SocialPost } from "@/lib/types";

const STATUSES: SocialPost["status"][] = ["draft", "scheduled", "published", "failed"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: SocialPost["status"] };
    if (!body.status || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Nieprawidłowy status." }, { status: 400 });
    }
    const post = await updatePostStatus(id, body.status);
    if (!post) return NextResponse.json({ error: "Post nie istnieje" }, { status: 404 });
    return NextResponse.json({ post });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Błąd aktualizacji posta" }, { status: 500 });
  }
}
