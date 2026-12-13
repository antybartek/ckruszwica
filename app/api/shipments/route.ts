import { NextResponse } from "next/server";
import { createShipment, listShipments, getShipmentsForOrder } from "@/lib/shipping/service";
import type { ShipmentProvider } from "@/lib/types";

const PROVIDERS: ShipmentProvider[] = ["polkurier", "inpost", "dpd"];

export async function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId");
  return NextResponse.json({ shipments: orderId ? getShipmentsForOrder(orderId) : listShipments() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderId?: string;
      provider?: ShipmentProvider;
      service?: string;
      parcel?: { lengthCm?: number; widthCm?: number; heightCm?: number; weightKg?: number };
      targetPoint?: string;
    };
    if (!body.orderId) return NextResponse.json({ error: "Brak orderId." }, { status: 400 });
    if (body.provider && !PROVIDERS.includes(body.provider)) {
      return NextResponse.json({ error: "Nieobsługiwany przewoźnik." }, { status: 400 });
    }
    const result = await createShipment({
      orderId: body.orderId,
      provider: body.provider,
      service: body.service,
      parcel: body.parcel,
      targetPoint: body.targetPoint,
    });
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, shipment: result.shipment },
        { status: result.shipment?.mode === "live" && result.shipment.status === "error" ? 502 : 409 },
      );
    }
    return NextResponse.json({ shipment: result.shipment }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Nie udało się utworzyć przesyłki." },
      { status: 500 },
    );
  }
}
