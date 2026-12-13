import { NextResponse } from "next/server";
import { createSocialPost } from "@/lib/db";
import type { SocialChannel } from "@/lib/types";

const CHANNELS: SocialChannel[] = ["facebook", "instagram", "tiktok", "pinterest", "google"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: string;
      channel?: SocialChannel;
      caption?: string;
      hashtags?: string[];
      scheduledAt?: string;
      status?: "draft" | "scheduled";
    };
    if (!body.productId || !body.channel || !CHANNELS.includes(body.channel) || !body.caption?.trim()) {
      return NextResponse.json({ error: "Brakuje produktu, kanału lub treści." }, { status: 400 });
    }
    const post = await createSocialPost({
      productId: body.productId,
      channel: body.channel,
      caption: body.caption.trim(),
      hashtags: Array.isArray(body.hashtags) ? body.hashtags.slice(0, 12) : [],
      scheduledAt: body.scheduledAt,
      status: body.status ?? "draft",
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się zapisać posta." }, { status: 500 });
  }
}
