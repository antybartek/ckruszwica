"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Database, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlay";
import { formatDateTime } from "./format";
import { useToast } from "./toast";

export function DemoReset() {
  const router = useRouter();
  const { show, node } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; at: string } | null>(null);

  async function reset() {
    setLoading(true);
    try {
      const response = await fetch("/api/demo/reset", { method: "POST" });
      const data = (await response.json()) as { ok?: boolean; message?: string; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się przywrócić danych demo.");
      const at = new Date().toISOString();
      setResult({ message: data.message ?? "Dane demo zostały przywrócone.", at });
      setOpen(false);
      show("Dane demo przywrócone. Wszystkie moduły widzą teraz stan początkowy.");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nie udało się przywrócić danych demo.";
      show(message, "error");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {node}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/8 bg-white/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-rust-soft text-rust">
            <Database className="size-4" />
          </span>
          <div>
            <p className="text-[12px] font-semibold">Przywróć dane demo</p>
            <p className="mt-0.5 max-w-lg text-[10.5px] leading-relaxed text-steel">
              Reset nadpisuje <span className="font-mono">data/db.json</span> danymi startowymi: produktami, zamówieniami,
              postami, agentami i audytem. Zmiany wykonane w panelu (ceny, statusy, konfiguracja agentów) zostaną utracone.
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} className="h-9 gap-1.5">
          <RotateCcw className="size-3.5" />
          Przywróć dane demo
        </Button>
      </div>

      {result && (
        <div className="mt-2 flex items-start gap-2 rounded-lg border border-moss/20 bg-moss-soft/50 px-3 py-2 text-[10.5px] leading-relaxed text-moss">
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
          <span>
            {result.message} Wykonano {formatDateTime(result.at)}. Odświeżono dane panelu.
          </span>
        </div>
      )}

      <Dialog open={open} onClose={() => (loading ? undefined : setOpen(false))} title="Przywróć dane demo" className="max-w-md">
        <div className="p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-rust-soft text-rust">
            <AlertTriangle className="size-5" />
          </span>
          <h2 className="mt-3 font-display text-lg font-semibold">Przywrócić dane demo?</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-steel">
            Ta operacja jest nieodwracalna. Wszystkie produkty, zamówienia, ceny, posty, konfiguracja agentów i audyt
            wrócą do stanu z <span className="font-mono">lib/seed.ts</span>.
          </p>
          <ul className="mt-3 space-y-1 rounded-lg border border-ink/8 bg-paper/60 px-3 py-2 text-[10.5px] text-steel">
            <li>· utracisz ręczne zmiany cen i statusów zamówień,</li>
            <li>· wrócą startowe rezerwacje, posty i uruchomienia agentów,</li>
            <li>· audyt zostanie zastąpiony wpisami z seeda.</li>
          </ul>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)} disabled={loading}>
              Anuluj
            </Button>
            <Button variant="danger" size="sm" onClick={reset} loading={loading}>
              Tak, przywróć dane
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
