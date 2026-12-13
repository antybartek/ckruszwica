import { NextResponse } from "next/server";
import { getShipmentLabel } from "@/lib/shipping/service";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const label = getShipmentLabel(id);
  if (!label) return NextResponse.json({ error: "Etykieta nie jest dostępna." }, { status: 404 });
  const buffer = Buffer.from(label.base64, "base64");
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": label.mime,
      "Content-Disposition": `inline; filename="${label.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
