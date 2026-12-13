import { NextResponse } from "next/server";
import { resetDb } from "@/lib/db";

export async function POST() {
  // Endpoint wyłącznie dla wersji demo. W realnym wdrożeniu należy go usunąć
  // albo zabezpieczyć rolą administratora (DISABLE_DEMO_RESET=true).
  if (process.env.DISABLE_DEMO_RESET === "true") {
    return NextResponse.json({ error: "Reset danych demo jest wyłączony." }, { status: 403 });
  }
  resetDb();
  return NextResponse.json({ ok: true, message: "Dane demo zostały przywrócone. Konfiguracje integracji pozostały bez zmian." });
}
