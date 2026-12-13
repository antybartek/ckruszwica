import { NextResponse } from "next/server";
import { refreshShipment } from "@/lib/shipping/service";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const result = await refreshShipment(id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ shipment: result.shipment });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się odświeżyć trackingu." },
      { status: 500 },
    );
  }
}
