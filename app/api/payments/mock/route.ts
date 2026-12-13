import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/db";

/**
 * Symulowany webhook operatora płatności.
 * W produkcji: weryfikacja podpisu, kwoty i statusu po stronie providera (P24/PayPal),
 * a nie zaufanie do powrotu klienta na stronę podziękowania.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { orderId?: string; provider?: string; demo?: boolean };
    if (!body.orderId) return NextResponse.json({ error: "Brak orderId" }, { status: 400 });
    if (!body.demo) {
      return NextResponse.json({ error: "Brak potwierdzenia demo. W produkcji wymagany podpis webhooka." }, { status: 400 });
    }
    const result = await confirmPayment(body.orderId);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ ok: true, order: result.order, verifiedBy: "server-webhook-demo" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Błąd płatności" }, { status: 500 });
  }
}
