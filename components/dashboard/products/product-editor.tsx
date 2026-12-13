"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Boxes, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Switch } from "@/components/ui/misc";
import { InlineAlert, Panel } from "@/components/dashboard/ui";
import { GRADE_OPTIONS, SIDE_OPTIONS, type SideValue } from "./wizard-types";
import { FitmentEditor, NoteListEditor, SpecEditor } from "./spec-editor";
import { CATEGORY_MAP } from "@/lib/catalog";
import type { Channels, ConditionGrade, Product, ProductSpec, VehicleFitment } from "@/lib/types";

interface FormState {
  title: string;
  shortTitle: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  conditionGrade: ConditionGrade;
  side: SideValue;
  color: string;
  location: string;
  specs: ProductSpec[];
  fitment: VehicleFitment[];
  damageNotes: string[];
  channels: Channels;
}

function toForm(product: Product): FormState {
  return {
    title: product.title,
    shortTitle: product.shortTitle,
    shortDescription: product.shortDescription,
    description: product.description,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice !== null ? String(product.compareAtPrice) : "",
    conditionGrade: product.conditionGrade,
    side: product.side ?? "",
    color: product.color ?? "",
    location: product.location,
    specs: product.specs.map((spec) => ({ ...spec })),
    fitment: product.fitment.map((fit) => ({ ...fit })),
    damageNotes: [...product.damageNotes],
    channels: { ...product.channels },
  };
}

export function ProductEditor({ product, available }: { product: Product; available: number }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toForm(product));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  const update = (patch: Partial<FormState>) => setForm((previous) => ({ ...previous, ...patch }));

  const save = async () => {
    setMessage(null);
    const title = form.title.trim();
    if (!title) {
      setMessage({ tone: "danger", text: "Tytuł nie może być pusty." });
      return;
    }
    const price = Number(form.price.replace(",", "."));
    if (!Number.isFinite(price) || price <= 0) {
      setMessage({ tone: "danger", text: "Cena musi być liczbą większą od zera." });
      return;
    }
    const compareRaw = form.compareAtPrice.trim();
    const compare = compareRaw ? Number(compareRaw.replace(",", ".")) : null;
    if (compareRaw && (compare === null || !Number.isFinite(compare) || compare <= 0)) {
      setMessage({ tone: "danger", text: "Cena przekreślona musi być poprawną liczbą większą od zera." });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          shortTitle: form.shortTitle.trim() || title,
          shortDescription: form.shortDescription,
          description: form.description,
          price: Math.round(price),
          compareAtPrice: compare !== null && Number.isFinite(compare) ? Math.round(compare) : null,
          conditionGrade: form.conditionGrade,
          side: form.side || null,
          color: form.color || null,
          location: form.location,
          specs: form.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
          fitment: form.fitment.filter((fit) => fit.make.trim() && fit.model.trim()),
          damageNotes: form.damageNotes.filter((note) => note.trim()),
          channels: form.channels,
        }),
      });
      const body = (await response.json().catch(() => null)) as { product?: Product; error?: string } | null;
      if (!response.ok || !body?.product) throw new Error(body?.error ?? "Nie udało się zapisać zmian.");
      setForm(toForm(body.product));
      setMessage({ tone: "success", text: "Zapisano zmiany. Produkt zaktualizowany w panelu." });
      router.refresh();
    } catch (reason) {
      setMessage({ tone: "danger", text: reason instanceof Error ? reason.message : "Nie udało się zapisać zmian." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Panel title="Dane produktu" subtitle="Zmiany zapisują się przez PATCH i trafiają do audytu">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Tytuł" required className="sm:col-span-2">
            <Input value={form.title} onChange={(event) => update({ title: event.target.value })} disabled={saving} />
          </Field>
          <Field label="Krótki tytuł">
            <Input value={form.shortTitle} onChange={(event) => update({ shortTitle: event.target.value })} disabled={saving} />
          </Field>
          <Field label="Kategoria" hint="Kategoria jest powiązana z katalogiem — zmiana przez dodanie nowej pozycji">
            <Input value={CATEGORY_MAP[product.category].label} disabled className="text-[12px]" />
          </Field>

          <Field label="Cena (PLN)" required>
            <Input
              value={form.price}
              onChange={(event) => update({ price: event.target.value })}
              inputMode="decimal"
              className="font-mono font-semibold"
              disabled={saving}
            />
          </Field>
          <Field label="Cena przekreślona">
            <Input
              value={form.compareAtPrice}
              onChange={(event) => update({ compareAtPrice: event.target.value })}
              inputMode="decimal"
              className="font-mono"
              disabled={saving}
            />
          </Field>

          <Field label="Ocena stanu">
            <Select
              value={form.conditionGrade}
              onChange={(event) => update({ conditionGrade: event.target.value as ConditionGrade })}
              disabled={saving}
            >
              {GRADE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Strona montażu">
            <Select value={form.side} onChange={(event) => update({ side: event.target.value as SideValue })} disabled={saving}>
              {SIDE_OPTIONS.map((option) => (
                <option key={option.value || "none"} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Kolor">
            <Input value={form.color} onChange={(event) => update({ color: event.target.value })} disabled={saving} />
          </Field>
          <Field label="Lokalizacja magazynowa">
            <Input value={form.location} onChange={(event) => update({ location: event.target.value })} disabled={saving} />
          </Field>

          <Field label="Krótki opis" className="sm:col-span-2">
            <Input value={form.shortDescription} onChange={(event) => update({ shortDescription: event.target.value })} disabled={saving} />
          </Field>
          <Field label="Pełny opis" className="sm:col-span-2">
            <Textarea
              value={form.description}
              onChange={(event) => update({ description: event.target.value })}
              className="min-h-[180px] text-[12.5px] leading-relaxed"
              disabled={saving}
            />
          </Field>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-ink/8 bg-paper/50 px-3 py-2.5 text-[10.5px] text-steel">
          <Boxes className="mt-0.5 size-3.5 shrink-0" />
          <p>
            Dostępność z magazynu: <span className="font-semibold text-ink">{available} szt.</span> Nie jest edytowana w
            tym formularzu.{" "}
            <Link href="/panel/magazyn" className="font-semibold text-ink underline-offset-2 hover:underline">
              Przejdź do magazynu
            </Link>
            .
          </p>
        </div>
      </Panel>

      <Panel title="Specyfikacje" subtitle="Parametry widoczne na karcie produktu">
        <SpecEditor value={form.specs} onChange={(specs) => update({ specs })} disabled={saving} />
      </Panel>

      <Panel title="Kompatybilność" subtitle="Tylko potwierdzone dopasowania pojazdów">
        <FitmentEditor value={form.fitment} onChange={(fitment) => update({ fitment })} disabled={saving} />
      </Panel>

      <Panel title="Uwagi o stanie" subtitle="Uczciwy opis wad i kompletności">
        <NoteListEditor value={form.damageNotes} onChange={(damageNotes) => update({ damageNotes })} disabled={saving} />
      </Panel>

      <Panel title="Kanały sprzedaży" subtitle="Kanały, w których produkt może być widoczny">
        <div className="space-y-2">
          <ChannelRow
            label="Sklep online"
            description="Storefront czesci-kruszwica.pl"
            checked={form.channels.store}
            onChange={(checked) => update({ channels: { ...form.channels, store: checked } })}
            disabled={saving}
          />
          <ChannelRow
            label="Allegro"
            description="Oferta zarządzana przez Commerce AI"
            checked={form.channels.allegro}
            onChange={(checked) => update({ channels: { ...form.channels, allegro: checked } })}
            disabled={saving}
          />
          <ChannelRow
            label="Social media"
            description="Harmonogram Marketing AI"
            checked={form.channels.social}
            onChange={(checked) => update({ channels: { ...form.channels, social: checked } })}
            disabled={saving}
          />
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-steel-light">
          Zmiana kanałów nie zmienia statusu produktu. Publikacja i wycofanie są osobnymi akcjami w nagłówku.
        </p>
      </Panel>

      {message && (
        <InlineAlert tone={message.tone === "success" ? "success" : "danger"} title={message.tone === "success" ? "Zapisano" : "Błąd zapisu"}>
          {message.text}
        </InlineAlert>
      )}

      <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ink/12 bg-[#f7f5ef]/95 p-3 shadow-lift backdrop-blur">
        <div className="flex items-center gap-2">
          <span className={`size-1.5 rounded-full ${message?.tone === "success" ? "bg-moss" : message?.tone === "danger" ? "bg-rust" : "bg-ink/20"}`} />
          <p className="text-[10.5px] text-steel">
            {message?.text ?? "Zmiany zatwierdza pracownik — zapis nie publikuje produktu automatycznie."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setForm(toForm(product));
              setMessage(null);
            }}
            disabled={saving}
            className="h-9 gap-1.5 px-3 text-[11.5px]"
          >
            <RotateCcw className="size-3.5" />
            Przywróć
          </Button>
          <Button size="sm" onClick={() => void save()} loading={saving} className="h-9 gap-1.5 px-4 text-[12px]">
            {!saving && <Save className="size-3.5" />}
            Zapisz zmiany
          </Button>
        </div>
      </div>
    </div>
  );
}

function ChannelRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/8 bg-paper/30 px-3 py-2.5">
      <div>
        <p className="text-[11.5px] font-semibold">{label}</p>
        <p className="mt-0.5 text-[10px] text-steel">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={label} disabled={disabled} size="sm" />
    </div>
  );
}
