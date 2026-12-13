"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Info,
  Loader2,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Dialog } from "@/components/ui/overlay";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import {
  CUSTOM_PRESET,
  INTEGRATION_AUTH_LABEL,
  INTEGRATION_CATEGORY_LABEL,
  presetToFormDefaults,
  type IntegrationPreset,
} from "@/lib/integration-presets";
import type { IntegrationAuthType, IntegrationCategory } from "@/lib/types";
import type { PublicIntegration } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import { useToast, type ToastTone } from "./toast";

interface FormCredential {
  key: string;
  label: string;
  secret: boolean;
  required: boolean;
  value: string;
  hasValue: boolean;
}

interface FormState {
  provider: string;
  name: string;
  category: IntegrationCategory;
  description: string;
  baseUrl: string;
  docsUrl: string;
  webhookUrl: string;
  authType: IntegrationAuthType;
  environment: "sandbox" | "production";
  scopes: string;
  active: boolean;
  syncIntervalMin: string;
  notes: string;
  testEndpoint: string;
  testMethod: "GET" | "HEAD" | "POST";
  credentials: FormCredential[];
}

const EMPTY_FORM: FormState = {
  provider: "custom",
  name: "",
  category: "custom",
  description: "",
  baseUrl: "",
  docsUrl: "",
  webhookUrl: "",
  authType: "bearer",
  environment: "production",
  scopes: "",
  active: true,
  syncIntervalMin: "",
  notes: "",
  testEndpoint: "",
  testMethod: "GET",
  credentials: [],
};

function presetCredentials(preset: IntegrationPreset | undefined): FormCredential[] {
  return (preset?.credentials ?? []).map((field) => ({
    key: field.key,
    label: field.label,
    secret: field.secret,
    required: Boolean(field.required),
    value: field.defaultValue ?? "",
    hasValue: false,
  }));
}

function buildForm(existing: PublicIntegration | null, preset: IntegrationPreset): FormState {
  if (!existing) {
    const defaults = presetToFormDefaults(preset);
    return {
      ...EMPTY_FORM,
      ...defaults,
      category: preset.category,
      credentials: defaults.credentials as FormCredential[],
      active: true,
    };
  }

  const providerPreset = preset;
  const credentialSource =
    existing.credentials.length > 0
      ? existing.credentials.map((field) => ({
          key: field.key,
          label: field.label,
          secret: field.secret,
          required: field.required,
          value: field.secret ? "" : field.value ?? "",
          hasValue: field.hasValue,
        }))
      : presetCredentials(providerPreset);

  return {
    provider: existing.provider || existing.key,
    name: existing.name,
    category: existing.category,
    description: existing.description,
    baseUrl: existing.baseUrl || providerPreset?.baseUrl || "",
    docsUrl: existing.docsUrl || providerPreset?.docsUrl || "",
    webhookUrl: existing.webhookUrl || providerPreset?.webhookUrl || "",
    authType: existing.authType !== "none" ? existing.authType : providerPreset?.authType ?? "none",
    environment: existing.environment ?? providerPreset?.environment ?? "production",
    scopes: existing.scopes.length ? existing.scopes.join(", ") : (providerPreset?.scopes ?? []).join(", "),
    active: existing.active,
    syncIntervalMin: existing.syncIntervalMin ? String(existing.syncIntervalMin) : "",
    notes: existing.notes || providerPreset?.notes || "",
    testEndpoint: existing.testEndpoint || providerPreset?.testEndpoint || "",
    testMethod: existing.testMethod ?? providerPreset?.testMethod ?? "GET",
    credentials: credentialSource,
  };
}

export function IntegrationDialog({
  open,
  onClose,
  existing,
  presets,
  initialPresetKey = "custom",
  onSaved,
  notify,
}: {
  open: boolean;
  onClose: () => void;
  existing: PublicIntegration | null;
  presets: IntegrationPreset[];
  initialPresetKey?: string;
  onSaved: (integration: PublicIntegration) => void;
  notify?: (message: string, tone?: ToastTone) => void;
}) {
  const { show, node } = useToast();
  const push = notify ?? show;
  const isEdit = Boolean(existing);
  const [presetKey, setPresetKey] = useState(initialPresetKey);
  const [form, setForm] = useState<FormState>(() =>
    buildForm(existing, presets.find((p) => p.key === (existing?.provider || initialPresetKey)) ?? CUSTOM_PRESET),
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<"save" | "test" | null>(null);
  const [deleteArmed, setDeleteArmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const desiredKey = existing?.provider || existing?.key || initialPresetKey;
    const preset =
      presets.find((item) => item.key === desiredKey) ??
      (desiredKey === "custom" ? CUSTOM_PRESET : presets[0] ?? CUSTOM_PRESET);
    setPresetKey(desiredKey);
    setForm(buildForm(existing, preset));
    setError(null);
    setDeleteArmed(false);
  }, [open, existing, initialPresetKey, presets]);

  const categoryOptions = useMemo(
    () => Object.entries(INTEGRATION_CATEGORY_LABEL) as [IntegrationCategory, string][],
    [],
  );

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const setCredential = (index: number, patch: Partial<FormCredential>) => {
    setForm((current) => ({
      ...current,
      credentials: current.credentials.map((field, fieldIndex) =>
        fieldIndex === index ? { ...field, ...patch } : field,
      ),
    }));
  };

  const choosePreset = (key: string) => {
    const preset = presets.find((item) => item.key === key) ?? CUSTOM_PRESET;
    setPresetKey(key);
    setForm((current) => {
      const defaults = buildForm(null, preset);
      return {
        ...defaults,
        name: preset.key === "custom" ? current.name : preset.name,
        category: preset.category,
        active: current.active,
      };
    });
    setError(null);
  };

  const validate = () => {
    if (form.name.trim().length < 2) return "Podaj nazwę połączenia.";
    if (form.baseUrl.trim()) {
      try {
        new URL(form.baseUrl.trim());
      } catch {
        return "Base URL musi być poprawnym adresem (https://…).";
      }
    }
    if (
      form.webhookUrl.trim() &&
      !form.webhookUrl.trim().startsWith("/") &&
      !/^https?:\/\//.test(form.webhookUrl.trim())
    ) {
      return "Webhook URL musi być ścieżką (/api/…) albo pełnym adresem HTTP(S).";
    }
    if (form.testEndpoint.trim()) {
      try {
        new URL(form.testEndpoint.trim());
      } catch {
        return "Test endpoint musi być poprawnym adresem URL.";
      }
    }
    const missing = form.credentials.filter(
      (field) => field.required && !field.value.trim() && !field.hasValue,
    );
    if (missing.length) {
      return `Uzupełnij wymagane pola: ${missing.map((field) => field.label).join(", ")}.`;
    }
    const duplicate = form.credentials
      .map((field) => field.key.trim())
      .filter(Boolean)
      .find((key, index, all) => all.indexOf(key) !== index);
    if (duplicate) return `Pole o kluczu „${duplicate}” występuje więcej niż raz.`;
    return null;
  };

  const save = async (runTest: boolean) => {
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setSaving(runTest ? "test" : "save");
    setError(null);
    try {
      const payload = {
        name: form.name.trim(),
        provider: form.provider,
        category: form.category,
        description: form.description.trim(),
        baseUrl: form.baseUrl.trim(),
        docsUrl: form.docsUrl.trim(),
        webhookUrl: form.webhookUrl.trim(),
        authType: form.authType,
        environment: form.environment,
        scopes: form.scopes,
        active: form.active,
        syncIntervalMin: form.syncIntervalMin ? Number(form.syncIntervalMin) : undefined,
        notes: form.notes.trim(),
        testEndpoint: form.testEndpoint.trim(),
        testMethod: form.testMethod,
        credentials: form.credentials.map((field) => ({
          key: field.key.trim(),
          label: field.label.trim(),
          secret: field.secret,
          required: field.required,
          value: field.value,
          hasValue: field.hasValue,
        })),
      };
      const response = await fetch(
        isEdit ? `/api/integrations/${encodeURIComponent(existing!.key)}` : "/api/integrations",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { integration?: PublicIntegration; error?: string };
      if (!response.ok || !data.integration) throw new Error(data.error ?? "Nie udało się zapisać połączenia.");
      push(isEdit ? "Połączenie zaktualizowane." : "Połączenie dodane.", "success");

      if (runTest) {
        const testResponse = await fetch(`/api/integrations/${encodeURIComponent(data.integration.key)}/test`, {
          method: "POST",
        });
        const testData = (await testResponse.json()) as {
          test?: { ok: boolean; message: string; mode: string };
          error?: string;
        };
        if (!testResponse.ok || !testData.test) {
          push(testData.error ?? "Test nie powiódł się.", "error");
        } else {
          push(
            `${testData.test.ok ? "Test OK" : "Test nieudany"} (${testData.test.mode}): ${testData.test.message}`,
            testData.test.ok ? "success" : "error",
          );
        }
      }

      onSaved(data.integration);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Nie udało się zapisać połączenia.");
    } finally {
      setSaving(null);
    }
  };

  const remove = async () => {
    if (!existing) return;
    if (!deleteArmed) {
      setDeleteArmed(true);
      return;
    }
    setDeleting(true);
    try {
      const response = await fetch(`/api/integrations/${encodeURIComponent(existing.key)}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się usunąć połączenia.");
      push("Połączenie usunięte.", "success");
      onSaved(existing);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Nie udało się usunąć połączenia.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} wide>
      {notify ? null : node}
      <div className="px-5 pb-3 pt-5 sm:px-7 sm:pt-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="u-label text-accent">{isEdit ? "Edycja połączenia" : "Nowe połączenie"}</p>
            <h2 className="mt-1.5 font-display text-[24px] font-semibold tracking-[-0.04em]">
              {isEdit ? existing?.name : "Dodaj API lub integrację"}
            </h2>
            <p className="mt-1.5 max-w-xl text-[11.5px] leading-relaxed text-steel">
              Skonfiguruj base URL, uwierzytelnianie i sekrety. Wartości oznaczone jako sekret są szyfrowane i nigdy
              nie wracają do przeglądarki.
            </p>
          </div>
        </div>

        {!isEdit && (
          <div className="mt-4">
            <Field label="Szablon dostawcy" htmlFor="integration-preset">
              <Select
                id="integration-preset"
                value={presetKey}
                onChange={(event) => choosePreset(event.target.value)}
                className="h-10"
              >
                <option value="custom">Własne API — konfiguracja od zera</option>
                {presets.map((preset) => (
                  <option key={preset.key} value={preset.key}>
                    {preset.name} · {INTEGRATION_CATEGORY_LABEL[preset.category]}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rust/20 bg-rust-soft/60 px-3 py-2.5 text-[11.5px] leading-relaxed text-rust">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-5 space-y-5">
          <section>
            <h3 className="font-display text-[13px] font-semibold">Podstawowe</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <Field label="Nazwa połączenia" htmlFor="integration-name" required>
                <Input
                  id="integration-name"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="np. Allegro produkcja"
                  maxLength={80}
                />
              </Field>
              <Field label="Kategoria" htmlFor="integration-category">
                <Select
                  id="integration-category"
                  value={form.category}
                  onChange={(event) => setField("category", event.target.value as IntegrationCategory)}
                  className="h-11"
                >
                  {categoryOptions.map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Opis"
                htmlFor="integration-description"
                hint="Krótko: do czego służy to połączenie."
                className="sm:col-span-2"
              >
                <Input
                  id="integration-description"
                  value={form.description}
                  onChange={(event) => setField("description", event.target.value)}
                  placeholder="np. Oferty, zamówienia i zwroty"
                  maxLength={180}
                />
              </Field>
              <div className="flex flex-wrap items-end gap-5">
                <label className="flex cursor-pointer items-center gap-2 text-[12px]">
                  <Checkbox
                    checked={form.active}
                    onChange={(event) => setField("active", event.target.checked)}
                  />
                  Połączenie aktywne
                </label>
                <div>
                  <p className="mb-1.5 text-[12.5px] font-semibold">Środowisko</p>
                  <div className="flex gap-2">
                    {(["sandbox", "production"] as const).map((environment) => (
                      <button
                        key={environment}
                        type="button"
                        onClick={() => setField("environment", environment)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]",
                          form.environment === environment
                            ? "border-ink bg-ink text-paper"
                            : "border-ink/12 text-steel hover:border-ink/30",
                        )}
                      >
                        {environment === "sandbox" ? "Sandbox" : "Produkcja"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-display text-[13px] font-semibold">Połączenie</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <Field label="Base URL" htmlFor="integration-base" hint="Adres API dostawcy. Puste dla samego webhooka.">
                <Input
                  id="integration-base"
                  value={form.baseUrl}
                  onChange={(event) => setField("baseUrl", event.target.value)}
                  placeholder="https://api.dostawcy.pl"
                  className="font-mono text-[12px]"
                  inputMode="url"
                />
              </Field>
              <Field label="Dokumentacja" htmlFor="integration-docs">
                <Input
                  id="integration-docs"
                  value={form.docsUrl}
                  onChange={(event) => setField("docsUrl", event.target.value)}
                  placeholder="https://developer.dostawcy.pl"
                  className="font-mono text-[12px]"
                  inputMode="url"
                />
              </Field>
              <Field
                label="Webhook URL"
                htmlFor="integration-webhook"
                hint="Ścieżka w tej aplikacji (/api/webhooks/…) albo pełny URL zewnętrzny."
              >
                <Input
                  id="integration-webhook"
                  value={form.webhookUrl}
                  onChange={(event) => setField("webhookUrl", event.target.value)}
                  placeholder="/api/webhooks/mój-dostawca"
                  className="font-mono text-[12px]"
                />
              </Field>
              <Field label="Uwierzytelnianie" htmlFor="integration-auth">
                <Select
                  id="integration-auth"
                  value={form.authType}
                  onChange={(event) => setField("authType", event.target.value as IntegrationAuthType)}
                  className="h-11"
                >
                  {(Object.entries(INTEGRATION_AUTH_LABEL) as [IntegrationAuthType, string][]).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Test endpoint (opcjonalnie)"
                htmlFor="integration-test-endpoint"
                hint="Publiczny URL HTTPS. Używany przez przycisk „Testuj” do realnego sprawdzenia połączenia."
              >
                <Input
                  id="integration-test-endpoint"
                  value={form.testEndpoint}
                  onChange={(event) => setField("testEndpoint", event.target.value)}
                  placeholder="https://api.dostawcy.pl/health"
                  className="font-mono text-[12px]"
                  inputMode="url"
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Metoda testu" htmlFor="integration-test-method">
                  <Select
                    id="integration-test-method"
                    value={form.testMethod}
                    onChange={(event) => setField("testMethod", event.target.value as FormState["testMethod"])}
                    className="h-11"
                  >
                    <option value="GET">GET</option>
                    <option value="HEAD">HEAD</option>
                    <option value="POST">POST</option>
                  </Select>
                </Field>
                <Field label="Sync co (min)" htmlFor="integration-sync">
                  <Input
                    id="integration-sync"
                    value={form.syncIntervalMin}
                    onChange={(event) => setField("syncIntervalMin", event.target.value.replace(/\D/g, ""))}
                    placeholder="15"
                    inputMode="numeric"
                  />
                </Field>
              </div>
              <Field label="Zakresy / scopes" htmlFor="integration-scopes" className="sm:col-span-2" hint="Oddziel przecinkami. np. offers:read, orders:read">
                <Input
                  id="integration-scopes"
                  value={form.scopes}
                  onChange={(event) => setField("scopes", event.target.value)}
                  placeholder="offers:read, orders:read"
                  className="font-mono text-[12px]"
                />
              </Field>
            </div>
            {form.authType === "oauth2" && (
              <p className="mt-2 rounded-lg border border-ocean/20 bg-ocean-soft/40 px-2.5 py-2 text-[10px] leading-relaxed text-ocean">
                OAuth 2.0: tutaj zapisujesz dane aplikacji. Pełny flow autoryzacji (redirect, wymiana tokenu, odświeżanie)
                wymaga adaptera callbacku — do czasu jego dodania test live nie wykona wymiany tokenu.
              </p>
            )}
          </section>

          <section>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-[13px] font-semibold">Uwierzytelnianie i sekrety</h3>
                <p className="mt-0.5 text-[10.5px] text-steel">
                  Sekrety są szyfrowane w bazie. Zapisane wartości nie są wyświetlane — zostaw puste, aby ich nie zmieniać.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1 px-2.5 text-[10.5px]"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    credentials: [
                      ...current.credentials,
                      { key: "", label: "", secret: true, required: false, value: "", hasValue: false },
                    ],
                  }))
                }
              >
                <Plus className="size-3" />
                Pole
              </Button>
            </div>
            <div className="mt-2 space-y-2">
              {form.credentials.length === 0 && (
                <p className="rounded-lg border border-dashed border-ink/12 bg-paper/40 px-3 py-3 text-[11px] text-steel">
                  Brak pól uwierzytelniania. Dodaj pole, jeśli API wymaga klucza, tokena lub loginu.
                </p>
              )}
              {form.credentials.map((field, index) => (
                <div key={`${field.key}-${index}`} className="rounded-xl border border-ink/8 bg-paper/35 p-2.5">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Field label="Nazwa pola" htmlFor={`cred-label-${index}`}>
                      <Input
                        id={`cred-label-${index}`}
                        value={field.label}
                        onChange={(event) => setCredential(index, { label: event.target.value })}
                        placeholder="np. API key"
                        className="h-9 text-[12px]"
                      />
                    </Field>
                    <Field label="Klucz techniczny" htmlFor={`cred-key-${index}`}>
                      <Input
                        id={`cred-key-${index}`}
                        value={field.key}
                        onChange={(event) => setCredential(index, { key: event.target.value })}
                        placeholder="apiKey"
                        className="h-9 font-mono text-[11px]"
                      />
                    </Field>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Input
                      aria-label={`Wartość ${field.label || "pola"}`}
                      type={field.secret ? "password" : "text"}
                      value={field.value}
                      onChange={(event) => setCredential(index, { value: event.target.value })}
                      placeholder={
                        field.secret && field.hasValue
                          ? "•••••••• (zapisane) — zostaw puste, aby nie zmieniać"
                          : field.secret
                            ? "Wartość sekretu"
                            : "Wartość"
                      }
                      autoComplete="off"
                      className="h-9 min-w-0 flex-1 font-mono text-[11.5px]"
                    />
                    <label className="flex shrink-0 items-center gap-1.5 text-[10.5px] text-steel">
                      <Checkbox
                        checked={field.secret}
                        onChange={(event) => setCredential(index, { secret: event.target.checked })}
                      />
                      Sekret
                    </label>
                    <label className="flex shrink-0 items-center gap-1.5 text-[10.5px] text-steel">
                      <Checkbox
                        checked={field.required}
                        onChange={(event) => setCredential(index, { required: event.target.checked })}
                      />
                      Wymagane
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          credentials: current.credentials.filter((_, fieldIndex) => fieldIndex !== index),
                        }))
                      }
                      className="grid size-7 place-items-center rounded-md text-steel hover:bg-rust-soft hover:text-rust"
                      aria-label={`Usuń pole ${field.label || index + 1}`}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-display text-[13px] font-semibold">Notatki</h3>
            <Textarea
              className="mt-2 min-h-[84px] text-[12px]"
              value={form.notes}
              onChange={(event) => setField("notes", event.target.value)}
              placeholder="Procedura dostępu, wymagane zgody, ograniczenia…"
            />
          </section>
        </div>

        {form.provider === "deepseek" || existing?.key === "deepseek" ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber/20 bg-amber-soft/40 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Klucz zapisany tutaj jest używany przez agentów DeepSeek, jeśli nie ustawiono{" "}
              <code className="font-mono">DEEPSEEK_API_KEY</code> w środowisku. Env ma priorytet. Vision adapter
              pozostaje osobną integracją — DeepSeek nie analizuje obrazów.
            </span>
          </div>
        ) : null}
      </div>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-ink/8 bg-paper/95 px-5 py-3 backdrop-blur sm:px-7">
        {isEdit && (
          <Button
            type="button"
            variant={deleteArmed ? "danger" : "ghost"}
            size="sm"
            className="mr-auto gap-1.5 text-[11px]"
            onClick={remove}
            disabled={deleting}
          >
            {deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
            {deleteArmed ? "Potwierdź usunięcie" : "Usuń"}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={Boolean(saving)}>
          Anuluj
        </Button>
        <Button
          type="button"
          variant="dark"
          size="sm"
          onClick={() => void save(false)}
          disabled={Boolean(saving)}
        >
          {saving === "save" ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5" />}
          Zapisz
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => void save(true)}
          disabled={Boolean(saving)}
        >
          {saving === "test" ? <Loader2 className="size-3.5 animate-spin" /> : null}
          Zapisz i testuj
        </Button>
      </div>
    </Dialog>
  );
}
