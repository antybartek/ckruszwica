import { NextResponse } from "next/server";
import { createOrder, getDb, type CreateOrderInput } from "@/lib/db";
import { PAYMENT_OPTIONS, SHIPPING_OPTIONS } from "@/lib/catalog";
import type { PaymentMethod, ShippingMethod } from "@/lib/types";

export async function GET() {
  const db = getDb();
  return NextResponse.json({ orders: db.orders });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderInput & { items?: { productId?: string; qty?: number }[] };

    if (!body.customer?.name || !body.customer?.email || !body.customer?.phone) {
      return NextResponse.json({ error: "Uzupełnij dane kontaktowe." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customer.email)) {
      return NextResponse.json({ error: "Nieprawidłowy adres e-mail." }, { status: 400 });
    }
    if (!body.address?.street || !body.address?.postalCode || !body.address?.city) {
      return NextResponse.json({ error: "Uzupełnij adres dostawy." }, { status: 400 });
    }
    if (!SHIPPING_OPTIONS.some((option) => option.id === body.shippingMethod)) {
      return NextResponse.json({ error: "Nieprawidłowa metoda dostawy." }, { status: 400 });
    }
    if (!PAYMENT_OPTIONS.some((option) => option.id === body.paymentMethod)) {
      return NextResponse.json({ error: "Nieprawidłowa metoda płatności." }, { status: 400 });
    }
    const items = (body.items ?? [])
      .filter((item) => item && typeof item.productId === "string" && Number(item.qty) > 0)
      .map((item) => ({ productId: item.productId!, qty: Math.min(10, Math.max(1, Math.round(Number(item.qty)))) }));
    if (!items.length) return NextResponse.json({ error: "Koszyk jest pusty." }, { status: 400 });

    const result = await createOrder({
      items,
      customer: body.customer,
      address: body.address,
      shippingMethod: body.shippingMethod as ShippingMethod,
      paymentMethod: body.paymentMethod as PaymentMethod,
      notes: body.notes,
    });

    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Nie udało się złożyć zamówienia." }, { status: 500 });
  }
}
