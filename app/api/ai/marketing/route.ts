import { NextResponse } from "next/server";
import { generatePost } from "@/lib/ai/marketing";
import { createSocialPost, getProductById } from "@/lib/db";
import type { SocialChannel } from "@/lib/types";

const CHANNELS: SocialChannel[] = ["facebook", "instagram", "tiktok", "pinterest", "google"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { productId?: string; channel?: SocialChannel; save?: boolean };
    if (!body.productId) return NextResponse.json({ error: "Brak productId" }, { status: 400 });
    if (!body.channel || !CHANNELS.includes(body.channel)) {
      return NextResponse.json({ error: "Nieobsługiwany kanał" }, { status: 400 });
    }
    const product = getProductById(body.productId);
    if (!product) return NextResponse.json({ error: "Produkt nie istnieje" }, { status: 404 });
    const post = await generatePost(product, body.channel);
    if (body.save) {
      await createSocialPost({
        productId: product.id,
        channel: post.channel,
        caption: post.caption,
        hashtags: post.hashtags,
        scheduledAt: post.suggestedAt,
        status: "draft",
      });
    }
    return NextResponse.json({ post });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Błąd generowania treści" }, { status: 500 });
  }
}
