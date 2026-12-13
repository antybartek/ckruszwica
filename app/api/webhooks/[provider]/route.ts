import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";

/**
 * Demonstracyjny odbiornik webhooków dla skonfigurowanych integracji.
 * Przyjmuje zdarzenie, zapisuje je w logu synchronizacji i audycie.
 * W produkcji: weryfikacja podpisu dostawcy, idempotency key, kolejka i retry.
 */
export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const receivedAt = new Date().toISOString();
  const raw = await request.text();
  if (raw.length > 128_000) {
    return NextResponse.json({ error: "Payload przekracza 128 KB." }, { status: 413 });
  }

  let payload: unknown = raw;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    // Zostawiamy surowy tekst — webhook może przyjść w innym formacie.
  }

  const signature =
    request.headers.get("x-signature") ||
    request.headers.get("x-hub-signature-256") ||
    request.headers.get("stripe-signature") ||
    "";

  await mutate((db) => {
    const integration = db.integrations.find(
      (item) => item.webhookUrl === `/api/webhooks/${provider}` || item.key === provider,
    );
    db.syncEvents.unshift({
      id: `se_wh_${Date.now()}`,
      at: receivedAt,
      channel: "inventory",
      type: "stock",
      sku: integration?.name,
      message: `Webhook ${provider}: odebrano zdarzenie${signature ? " z podpisem" : " bez podpisu"} (${raw.length} B)`,
      status: "success",
    });
    db.audit.unshift({
      id: `a_wh_${Date.now()}`,
      at: receivedAt,
      actor: `Webhook ${provider}`,
      action: "Odebranie zdarzenia",
      entity: integration?.name ?? provider,
      detail: signature ? "Podpis obecny — w demo nie jest weryfikowany" : "Brak podpisu — demo przyjmuje zdarzenie",
      channel: "inventory",
    });
  });

  return NextResponse.json(
    {
      ok: true,
      provider,
      receivedAt,
      signaturePresent: Boolean(signature),
      verified: false,
      note: "Demo: zdarzenie zapisane w logu. Produkcja wymaga weryfikacji podpisu i idempotencji.",
      payloadType: typeof payload,
    },
    { status: 202 },
  );
}

export async function GET(_request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  return NextResponse.json({
    ok: true,
    endpoint: `/api/webhooks/${provider}`,
    method: "POST",
    note: "Odbiornik demo. Użyj POST z JSON; podpis nie jest weryfikowany.",
  });
}
