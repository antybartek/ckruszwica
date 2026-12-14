import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const ROOT = path.join(process.cwd(), "data", "uploads");

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

/**
 * Serwuje pliki wgrane przez kreator (data/uploads/...).
 * Nie da się ich oddać z public/, bo Next nie serwuje plików dodanych po buildzie.
 */
export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await context.params;
  if (!segments?.length || segments.some((segment) => !/^[a-zA-Z0-9._-]+$/.test(segment))) {
    return new NextResponse("Not found", { status: 404 });
  }

  const file = path.join(ROOT, ...segments);
  if (!file.startsWith(ROOT + path.sep)) return new NextResponse("Not found", { status: 404 });

  try {
    const data = await fs.readFile(file);
    const type = TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
    return new NextResponse(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
