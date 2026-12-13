"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive, Check, EyeOff, Link2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/misc";
import { Dialog } from "@/components/ui/overlay";
import { Channels } from "@/components/dashboard/status";
import type { Channels as ChannelsType, ProductStatus } from "@/lib/types";

type DialogKind = "publish" | "withdraw" | "archive";

export function ProductActions({
  productId,
  status,
  channels,
  slug,
  sku,
}: {
  productId: string;
  status: ProductStatus;
  channels: ChannelsType;
  slug: string;
  sku: string;
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [pending, setPending] = useState<DialogKind | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [publishChannels, setPublishChannels] = useState<ChannelsType>(() => {
    const anyEnabled = channels.store || channels.allegro || channels.social;
    return anyEnabled ? { ...channels } : { store: true, allegro: false, social: false };
  });

  const setStatus = async (kind: DialogKind) => {
    setPending(kind);
    setMessage(null);
    try {
      const body: { status: ProductStatus; channels?: ChannelsType } =
        kind === "publish"
          ? { status: "active", channels: publishChannels }
          : kind === "archive"
            ? { status: "archived" }
            : { status: "draft" };
      const response = await fetch(`/api/products/${productId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(payload?.error ?? "Nie udało się zmienić statusu.");
      setMessage({
        tone: "success",
        text:
          kind === "publish"
            ? "Produkt opublikowany w wybranych kanałach."
            : kind === "archive"
              ? "Produkt przeniesiony do archiwum."
              : "Produkt wycofany z publikacji.",
      });
      setDialog(null);
      router.refresh();
    } catch (reason) {
      setMessage({ tone: "danger", text: reason instanceof Error ? reason.message : "Nie udało się zmienić statusu." });
    } finally {
      setPending(null);
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/sklep?q=${encodeURIComponent(slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setMessage({ tone: "success", text: "Link do sklepu skopiowany." });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setMessage({ tone: "danger", text: `Skopiuj ręcznie: ${url}` });
    }
  };

  const openPublish = () => {
    const anyEnabled = channels.store || channels.allegro || channels.social;
    setPublishChannels(anyEnabled ? { ...channels } : { store: true, allegro: false, social: false });
    setDialog("publish");
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void copyLink()}
          className="h-9 gap-1.5 px-3 text-[11.5px]"
          aria-label={`Kopiuj link do produktu ${sku}`}
        >
          {copied ? <Check className="size-3.5 text-moss" /> : <Link2 className="size-3.5" />}
          {copied ? "Skopiowano" : "Kopiuj link"}
        </Button>

        {status === "active" ? (
          <Button variant="outline" size="sm" onClick={() => setDialog("withdraw")} className="h-9 gap-1.5 px-3.5 text-[11.5px]">
            <EyeOff className="size-3.5" />
            Wycofaj
          </Button>
        ) : (
          <Button size="sm" onClick={openPublish} className="h-9 gap-1.5 px-4 text-[11.5px]">
            <Send className="size-3.5" />
            Publikuj
          </Button>
        )}

        {status !== "archived" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDialog("archive")}
            className="h-9 gap-1.5 px-3 text-[11.5px] text-steel"
          >
            <Archive className="size-3.5" />
            Archiwizuj
          </Button>
        )}
      </div>

      {message && (
        <p
          role="status"
          className={`max-w-[340px] text-right text-[10px] leading-snug ${message.tone === "success" ? "text-moss" : "text-rust"}`}
        >
          {message.text}
        </p>
      )}

      <Dialog open={dialog === "publish"} onClose={() => setDialog(null)} title="Publikacja produktu">
        <div className="p-6">
          <p className="u-label mb-2 text-[9px] text-steel">Publikacja</p>
          <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em]">Opublikuj {sku}</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-steel">
            Produkt otrzyma status „aktywny” i będzie widoczny w wybranych kanałach. Operacja jest zapisana w audycie i
            wysyła zdarzenia synchronizacji.
          </p>

          <div className="mt-4 space-y-2">
            <ChannelToggle
              label="Sklep online"
              description="Storefront czesci-kruszwica.pl"
              checked={publishChannels.store}
              onChange={(checked) => setPublishChannels((previous) => ({ ...previous, store: checked }))}
            />
            <ChannelToggle
              label="Allegro"
              description="Oferta utrzymywana przez Commerce AI"
              checked={publishChannels.allegro}
              onChange={(checked) => setPublishChannels((previous) => ({ ...previous, allegro: checked }))}
            />
            <ChannelToggle
              label="Social media"
              description="Posty dodane do harmonogramu Marketing AI"
              checked={publishChannels.social}
              onChange={(checked) => setPublishChannels((previous) => ({ ...previous, social: checked }))}
            />
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl border border-ink/8 bg-paper/50 px-3 py-2">
            <span className="text-[10.5px] text-steel">Wybrane kanały:</span>
            <Channels channels={publishChannels} />
          </div>

          {status === "archived" && (
            <p className="mt-3 text-[10.5px] leading-relaxed text-amber">
              Produkt jest zarchiwizowany — publikacja przywróci go do aktywnego katalogu.
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDialog(null)} disabled={pending !== null} className="h-9 px-3 text-[12px]">
              Anuluj
            </Button>
            <Button
              size="sm"
              onClick={() => void setStatus("publish")}
              loading={pending === "publish"}
              className="h-9 gap-1.5 px-4 text-[12px]"
            >
              {pending !== "publish" && <Send className="size-3.5" />}
              Opublikuj
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={dialog === "withdraw"} onClose={() => setDialog(null)} title="Wycofanie produktu">
        <div className="p-6">
          <p className="u-label mb-2 text-[9px] text-steel">Wycofanie</p>
          <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em]">Wycofać {sku} z publikacji?</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-steel">
            Produkt wróci do statusu „szkic”, a wszystkie kanały zostaną wyłączone. Historia, egzemplarze magazynowe i
            audyt pozostaną bez zmian.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDialog(null)} disabled={pending !== null} className="h-9 px-3 text-[12px]">
              Anuluj
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void setStatus("withdraw")}
              loading={pending === "withdraw"}
              className="h-9 gap-1.5 px-4 text-[12px]"
            >
              {pending !== "withdraw" && <EyeOff className="size-3.5" />}
              Wycofaj
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={dialog === "archive"} onClose={() => setDialog(null)} title="Archiwizacja produktu">
        <div className="p-6">
          <p className="u-label mb-2 text-[9px] text-steel">Archiwizacja</p>
          <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em]">Zarchiwizować {sku}?</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-steel">
            Produkt zniknie ze sklepu i kanałów sprzedaży. Dane pozostaną w archiwum panelu i będzie można je przywrócić
            przez ponowną publikację.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDialog(null)} disabled={pending !== null} className="h-9 px-3 text-[12px]">
              Anuluj
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => void setStatus("archive")}
              loading={pending === "archive"}
              className="h-9 gap-1.5 px-4 text-[12px]"
            >
              <Archive className="size-3.5" />
              Zarchiwizuj
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function ChannelToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/8 bg-paper/30 px-3 py-2.5">
      <div>
        <p className="text-[11.5px] font-semibold">{label}</p>
        <p className="mt-0.5 text-[10px] text-steel">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={label} size="sm" />
    </div>
  );
}
