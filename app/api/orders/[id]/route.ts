import { NextResponse } from "next/server";
import { getOrderById, updateOrderStatus } from "@/lib/db";
import type { OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["new", "paid", "packing", "shipped", "delivered", "cancelled", "returned"];

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = getOrderById(id);
  if (!order) return NextResponse.json({ error: "Zamówienie nie istnieje" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: OrderStatus; tracking?: string };
    if (!body.status || !STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Nieprawidłowy status." }, { status: 400 });
    }
    const order = await updateOrderStatus(id, body.status, body.tracking);
    if (!order) return NextResponse.json({ error: "Zamówienie nie istnieje" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się zmienić statusu." }, { status: 500 });
  }
}
