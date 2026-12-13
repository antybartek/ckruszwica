"use client";

import { ArrowLeft, Eye, Image as ImageIcon, Save, Send, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Progress, Switch } from "@/components/ui/misc";
import { Channels } from "@/components/dashboard/status";
import { InlineAlert, Thumb } from "@/components/dashboard/ui";
import { CATEGORIES } from "@/lib/catalog";
import { formatPLN } from "@/lib/utils";
import { FitmentEditor, NoteListEditor, SpecEditor } from "./spec-editor";
import { GRADE_OPTIONS, SIDE_OPTIONS, type PublishDraft } from "./wizard-types";
import type { CategoryKey } from "@/lib/types";

export function WizardStepPublish({
  draft,
  onChange,
  onCreate,
  creating,
  error,
  confidence,
  imageSrc,
  onBack,
}: {
  draft: PublishDraft;
  onChange: (patch: Partial<PublishDraft>) => void;
  onCreate: (publish: boolean) => void;
  creating: boolean;
  error: string | null;
  confidence: number;
  imageSrc: string;
  onBack: () => void;
}) {
  const numericPrice = Number(draft.price.replace(",", "."));
  const numericCompare = Number(draft.compareAtPrice.replace(",", "."));
  const activeChannels = Number(draft.channels.store) + Number(draft.channels.allegro) + Number(draft.channels.social);

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <InlineAlert tone="info" title="Zatwierdzenie pracownika jest obowiązkowe">
            AI przygotowało propozycję treści i ceny. Sprawdź numer OEM, stan i kompatybilność, zanim opublikujesz
            ofertę. System nie decyduje o zgodności części bez weryfikacji.
          </InlineAlert>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Dane podstawowe</h2>
            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
              <Field label="Tytuł" required className="sm:col-span-2">
                <Input value={draft.title} onChange={(event) => onChange({ title: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Krótki tytuł" hint="Używany na kartach i listach">
                <Input value={draft.shortTitle} onChange={(event) => onChange({ shortTitle: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Kategoria" required>
                <Select
                  value={draft.category}
                  onChange={(event) => onChange({ category: event.target.value as CategoryKey })}
                  disabled={creating}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.key} value={category.key}>
                      {category.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Numer OEM" required hint="Wymagany przez API — weryfikacja po stronie pracownika">
                <Input
                  value={draft.oem}
                  onChange={(event) => onChange({ oem: event.target.value.toUpperCase() })}
                  className="font-mono"
                  disabled={creating}
                />
              </Field>
              <Field label="Marka pojazdu">
                <Input value={draft.brand} onChange={(event) => onChange({ brand: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Producent części">
                <Input value={draft.partBrand} onChange={(event) => onChange({ partBrand: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Ocena stanu">
                <Select
                  value={draft.conditionGrade}
                  onChange={(event) => onChange({ conditionGrade: event.target.value as PublishDraft["conditionGrade"] })}
                  disabled={creating}
                >
                  {GRADE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Strona montażu">
                <Select
                  value={draft.side}
                  onChange={(event) => onChange({ side: event.target.value as PublishDraft["side"] })}
                  disabled={creating}
                >
                  {SIDE_OPTIONS.map((option) => (
                    <option key={option.value || "none"} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Kolor">
                <Input value={draft.color} onChange={(event) => onChange({ color: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Lokalizacja magazynowa">
                <Input value={draft.location} onChange={(event) => onChange({ location: event.target.value })} disabled={creating} />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Opis sprzedażowy</h2>
            <div className="mt-3 space-y-3.5">
              <Field label="Krótki opis" hint="Jedno zdanie do listy produktów i meta opisu">
                <Input value={draft.shortDescription} onChange={(event) => onChange({ shortDescription: event.target.value })} disabled={creating} />
              </Field>
              <Field label="Pełny opis" hint="3–4 akapity. Nie obiecuj stanu idealnego.">
                <Textarea
                  value={draft.description}
                  onChange={(event) => onChange({ description: event.target.value })}
                  className="min-h-[190px] text-[12.5px] leading-relaxed"
                  disabled={creating}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Specyfikacje</h2>
            <div className="mt-3">
              <SpecEditor value={draft.specs} onChange={(specs) => onChange({ specs })} disabled={creating} />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Kompatybilność pojazdów</h2>
            <p className="mt-0.5 text-[10.5px] text-steel">Tylko dane potwierdzone katalogiem OEM — nie zgaduj.</p>
            <div className="mt-3">
              <FitmentEditor value={draft.fitment} onChange={(fitment) => onChange({ fitment })} disabled={creating} />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Uwagi o stanie</h2>
            <div className="mt-3">
              <NoteListEditor value={draft.damageNotes} onChange={(damageNotes) => onChange({ damageNotes })} disabled={creating} />
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Cena</h2>
            <div className="mt-3 space-y-3.5">
              <Field label="Cena sprzedaży (PLN)" required hint="Sugestia AI — decyzja należy do Ciebie">
                <Input
                  value={draft.price}
                  onChange={(event) => onChange({ price: event.target.value })}
                  inputMode="decimal"
                  className="h-11 font-mono text-[15px] font-semibold"
                  disabled={creating}
                />
              </Field>
              <Field label="Cena przekreślona (opcjonalnie)" hint="Pokazywana jako cena regularna">
                <Input
                  value={draft.compareAtPrice}
                  onChange={(event) => onChange({ compareAtPrice: event.target.value })}
                  inputMode="decimal"
                  className="font-mono"
                  disabled={creating}
                />
              </Field>
              <div className="rounded-xl border border-ink/8 bg-paper/40 px-3 py-2.5">
                <p className="u-label text-[8.5px] text-steel-light">Cena końcowa</p>
                <p className="mt-1 font-display text-[22px] font-semibold tabular-nums">
                  {Number.isFinite(numericPrice) && numericPrice > 0 ? formatPLN(numericPrice) : "—"}
                </p>
                {Number.isFinite(numericCompare) && numericCompare > numericPrice && numericPrice > 0 && (
                  <p className="mt-1 text-[10px] text-steel">
                    Przekreślona: <span className="line-through">{formatPLN(numericCompare)}</span> · rabat{" "}
                    {Math.round((1 - numericPrice / numericCompare) * 100)}%
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Kanały publikacji</h2>
            <p className="mt-0.5 text-[10.5px] text-steel">Zapis jako szkic nie włącza żadnego kanału.</p>
            <div className="mt-3 space-y-2">
              <ChannelRow
                label="Sklep online"
                description="Storefront czesci-kruszwica.pl"
                checked={draft.channels.store}
                onChange={(checked) => onChange({ channels: { ...draft.channels, store: checked } })}
                disabled={creating}
              />
              <ChannelRow
                label="Allegro"
                description="Oferta przez Commerce AI"
                checked={draft.channels.allegro}
                onChange={(checked) => onChange({ channels: { ...draft.channels, allegro: checked } })}
                disabled={creating}
              />
              <ChannelRow
                label="Social media"
                description="Harmonogram Marketing AI"
                checked={draft.channels.social}
                onChange={(checked) => onChange({ channels: { ...draft.channels, social: checked } })}
                disabled={creating}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <h2 className="font-display text-[14px] font-semibold tracking-[-0.02em]">Podsumowanie</h2>
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-3">
                {imageSrc ? (
                  <Thumb src={imageSrc} alt="Wizualizacja produktu" size="lg" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-xl border border-ink/10 bg-paper-2 text-steel-light">
                    <ImageIcon className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-semibold">{draft.shortTitle || "Nowy produkt"}</p>
                  <p className="mt-0.5 text-[10px] text-steel">Wizualizacja: {imageSrc ? "katalogowa" : "brak"}</p>
                  <div className="mt-1.5">
                    <Channels channels={draft.channels} />
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-steel">Pewność AI</span>
                  <span className="font-semibold tabular-nums">{confidence}%</span>
                </div>
                <Progress value={confidence} className="mt-1.5" tone={confidence >= 80 ? "success" : "warning"} />
              </div>
              <dl className="grid grid-cols-2 gap-2 border-t border-ink/6 pt-3 text-[10.5px]">
                <div>
                  <dt className="u-label text-[8px] text-steel-light">Kanały</dt>
                  <dd className="mt-0.5 text-steel">{activeChannels} z 3</dd>
                </div>
                <div>
                  <dt className="u-label text-[8px] text-steel-light">Specyfikacje</dt>
                  <dd className="mt-0.5 text-steel">{draft.specs.filter((spec) => spec.label && spec.value).length} poz.</dd>
                </div>
                <div>
                  <dt className="u-label text-[8px] text-steel-light">Kompatybilność</dt>
                  <dd className="mt-0.5 text-steel">{draft.fitment.length} pojazdów</dd>
                </div>
                <div>
                  <dt className="u-label text-[8px] text-steel-light">Uwagi</dt>
                  <dd className="mt-0.5 text-steel">{draft.damageNotes.filter(Boolean).length} poz.</dd>
                </div>
              </dl>
            </div>
          </section>

          <div className="rounded-2xl border border-amber/25 bg-amber-soft/40 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber">
              <ShieldAlert className="size-3.5" />
              Weryfikacja przed publikacją
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-amber/90">
              Sprawdź OEM w katalogu producenta i stan egzemplarza. AI nie ponosi odpowiedzialności za błędną
              kompatybilność — zatwierdza pracownik.
            </p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-3 z-20 rounded-2xl border border-ink/12 bg-[#f7f5ef]/95 p-3 shadow-lift backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              disabled={creating}
              className="grid size-9 place-items-center rounded-full text-steel transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-40"
              aria-label="Wróć do analizy"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold">
                {draft.title || "Nowy produkt"} {draft.oem && <span className="font-mono text-steel">· OEM {draft.oem}</span>}
              </p>
              <p className="mt-0.5 text-[10px] text-steel">
                {Number.isFinite(numericPrice) && numericPrice > 0 ? formatPLN(numericPrice) : "Uzupełnij cenę"} ·{" "}
                {activeChannels} kanały · {confidence}% pewności AI
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onCreate(false)} disabled={creating} className="h-10 gap-1.5 px-4 text-[12px]">
              <Save className="size-3.5" />
              Zapisz jako szkic
            </Button>
            <Button size="sm" onClick={() => onCreate(true)} loading={creating} className="h-10 gap-1.5 px-5 text-[12.5px]">
              {!creating && <Send className="size-3.5" />}
              Opublikuj produkt
            </Button>
          </div>
        </div>
        {error && <p className="mt-2 rounded-lg bg-rust-soft px-3 py-2 text-[11px] font-medium text-rust">{error}</p>}
        <p className="mt-1.5 flex items-center gap-1.5 text-[9.5px] text-steel-light">
          <Eye className="size-3" />
          Publikacja trafia do wybranych kanałów. Szkic pozostaje widoczny tylko w panelu i wymaga weryfikacji.
        </p>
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
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold">{label}</p>
        <p className="mt-0.5 text-[10px] text-steel">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={label} disabled={disabled} size="sm" />
    </div>
  );
}
