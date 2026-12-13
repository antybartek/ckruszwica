"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { SHIPPING_OPTIONS, PAYMENT_OPTIONS } from "@/lib/catalog";
import { FREE_SHIPPING_THRESHOLD, cartSubtotal, useCart } from "@/lib/cart";
import { Checkbox, Input, Textarea } from "@/components/ui/form";
import { cn, formatPLN } from "@/lib/utils";

const PAYMENT_ICONS: Record<string, typeof CreditCard> = {
  blik: CreditCard,
  p24: Cloud,
  payu: CreditCard,
  paypal: CreditCard,
  transfer: Store,
};

const SHIPPING_ICONS: Record<string, typeof Truck> = {
  "inpost-locker": Package,
  "dpd-courier": Truck,
  "dhl-courier": Truck,
  pickup: MapPin,
};

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  nip: string;
  street: string;
  postalCode: string;
  city: string;
  locker: string;
  shippingMethod: (typeof SHIPPING_OPTIONS)[number]["id"];
  paymentMethod: (typeof PAYMENT_OPTIONS)[number]["id"];
  notes: string;
  accept: boolean;
}

const initialState: FormState = {
  name: "",
  email: "",
  phone: "",
  company: "",
  nip: "",
  street: "",
  postalCode: "",
  city: "",
  locker: "",
  shippingMethod: "inpost-locker",
  paymentMethod: "blik",
  notes: "",
  accept: false,
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function CheckoutForm() {
  const router = useRouter();
  const lines = useCart((state) => state.lines);
  const clear = useCart((state) => state.clear);
  const [mounted, setMounted] = useState(false);
  const [values, setValues] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<{ id: string; number: string } | null>(null);

  useEffect(() => setMounted(true), []);

  const subtotal = cartSubtotal(lines);
  const shipping = SHIPPING_OPTIONS.find((option) => option.id === values.shippingMethod) ?? SHIPPING_OPTIONS[0];
  const shippingCost = shipping.price > 0 && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : shipping.price;
  const total = subtotal + shippingCost;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setServerError(null);
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (values.name.trim().length < 3) next.name = "Podaj imię i nazwisko.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Podaj poprawny adres e-mail.";
    if (values.phone.replace(/\D/g, "").length < 9) next.phone = "Podaj numer telefonu (min. 9 cyfr).";
    if (values.street.trim().length < 3) next.street = "Podaj ulicę i numer.";
    if (!/^\d{2}-\d{3}$/.test(values.postalCode.trim())) next.postalCode = "Format kodu: 00-000.";
    if (values.city.trim().length < 2) next.city = "Podaj miejscowość.";
    if (values.shippingMethod === "inpost-locker" && values.locker.trim().length < 3) {
      next.locker = "Podaj kod Paczkomatu lub wskaż punkt w polu uwag.";
    }
    if (!values.accept) next.accept = "Potwierdź akceptację warunków zamówienia.";
    return next;
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      window.setTimeout(() => document.getElementById("checkout-error-summary")?.focus(), 0);
      return;
    }
    if (!lines.length) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((line) => ({ productId: line.productId, qty: line.qty })),
          customer: {
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            ...(values.company.trim() ? { company: values.company.trim() } : {}),
            ...(values.nip.trim() ? { nip: values.nip.trim() } : {}),
          },
          address: {
            street: values.street.trim(),
            postalCode: values.postalCode.trim(),
            city: values.city.trim(),
            ...(values.shippingMethod === "inpost-locker" ? { locker: values.locker.trim() } : {}),
          },
          shippingMethod: values.shippingMethod,
          paymentMethod: values.paymentMethod,
          notes: values.notes.trim() || undefined,
        }),
      });
      const data = (await response.json()) as {
        order?: { id: string; number: string };
        error?: string;
      };
      if (!response.ok || !data.order) {
        setServerError(data.error ?? "Nie udało się złożyć zamówienia. Spróbuj ponownie lub zadzwoń do nas.");
        setSubmitting(false);
        return;
      }
      setPlaced({ id: data.order.id, number: data.order.number });
      clear();
      router.push(`/zamowienie/${data.order.id}`);
    } catch {
      setServerError("Brak połączenia z serwerem. Spróbuj ponownie za chwilę.");
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="container-x py-16">
        <div className="h-8 w-48 animate-pulse rounded-full bg-ink/10" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="h-[480px] animate-pulse rounded-2xl bg-ink/[0.06]" />
          <div className="h-[320px] animate-pulse rounded-2xl bg-ink/[0.06]" />
        </div>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-xl rounded-3xl border border-ink/10 bg-white/80 p-8 text-center md:p-12">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-moss-soft text-moss">
            <CheckCircle2 className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.04em]">Zamówienie przyjęte</h1>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-steel">Numer {placed.number}</p>
          <p className="mt-4 text-[13.5px] leading-relaxed text-steel">
            Rezerwujemy egzemplarze i przekierowujemy Cię do potwierdzenia. Jeśli strona się nie otworzy,{" "}
            <Link href={`/zamowienie/${placed.id}`} className="font-semibold text-ink underline underline-offset-4">
              przejdź do zamówienia ręcznie
            </Link>
            .
          </p>
          <Loader2 className="mx-auto mt-6 size-5 animate-spin text-accent" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-dashed border-ink/15 bg-white/50 px-8 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-2xl border border-ink/10 bg-paper">
            <ShoppingBag className="size-6 text-steel" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.035em]">Nie ma czego zamawiać</h1>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-steel">
            Koszyk jest pusty. Dodaj konkretny egzemplarz z katalogu — złożenie zamówienia zarezerwuje go na 30 minut.
          </p>
          <Link
            href="/czesci"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark"
          >
            Przejdź do katalogu
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, message]) => Boolean(message));

  return (
    <form id="checkout-form" onSubmit={submit} noValidate className="pb-16">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <p className="u-eyebrow text-steel">Krok 3 z 3 — dane i płatność</p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.05em]">
              Zamówienie
            </h1>
          </div>
          <Link href="/koszyk" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-steel hover:text-ink">
            <ChevronRight className="size-3.5 rotate-180" aria-hidden="true" />
            Wróć do koszyka
          </Link>
        </div>

        {errorList.length > 0 && (
          <div
            id="checkout-error-summary"
            tabIndex={-1}
            role="alert"
            className="mt-5 rounded-2xl border border-rust/25 bg-rust-soft/60 px-4 py-3 text-[12px] text-rust"
          >
            <p className="font-semibold">Uzupełnij wymagane pola:</p>
            <ul className="mt-1 list-inside list-disc">
              {errorList.map(([key, message]) => (
                <li key={key}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        {serverError && (
          <div role="alert" className="mt-5 rounded-2xl border border-rust/25 bg-rust-soft/60 px-4 py-3 text-[12px] font-medium text-rust">
            {serverError}
          </div>
        )}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-10">
          <div className="space-y-5">
            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6" aria-labelledby="checkout-contact">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="checkout-contact" className="font-display text-[18px] font-semibold tracking-[-0.025em]">
                  Dane kontaktowe
                </h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-steel">01</span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input
                    name="name"
                    value={values.name}
                    onChange={(event) => set("name", event.target.value)}
                    placeholder="Imię i nazwisko"
                    aria-label="Imię i nazwisko"
                    aria-invalid={Boolean(errors.name)}
                    autoComplete="name"
                  />
                  {errors.name && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.name}</p>}
                </div>
                <div>
                  <Input
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={(event) => set("email", event.target.value)}
                    placeholder="Adres e-mail"
                    aria-label="Adres e-mail"
                    aria-invalid={Boolean(errors.email)}
                    autoComplete="email"
                  />
                  {errors.email && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.email}</p>}
                </div>
                <div>
                  <Input
                    name="phone"
                    type="tel"
                    value={values.phone}
                    onChange={(event) => set("phone", event.target.value)}
                    placeholder="Telefon"
                    aria-label="Telefon"
                    aria-invalid={Boolean(errors.phone)}
                    autoComplete="tel"
                  />
                  {errors.phone && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.phone}</p>}
                </div>
                <div>
                  <Input
                    name="company"
                    value={values.company}
                    onChange={(event) => set("company", event.target.value)}
                    placeholder="Firma (opcjonalnie)"
                    aria-label="Firma, opcjonalnie"
                    autoComplete="organization"
                  />
                </div>
                <div>
                  <Input
                    name="nip"
                    value={values.nip}
                    onChange={(event) => set("nip", event.target.value)}
                    placeholder="NIP (opcjonalnie)"
                    aria-label="NIP, opcjonalnie"
                    inputMode="numeric"
                  />
                </div>
              </div>
              <p className="mt-3 text-[10.5px] leading-snug text-steel">
                Dane wykorzystujemy wyłącznie do realizacji zamówienia i kontaktu w jego sprawie.
              </p>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6" aria-labelledby="checkout-address">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="checkout-address" className="font-display text-[18px] font-semibold tracking-[-0.025em]">
                  Adres dostawy
                </h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-steel">02</span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-6">
                <div className="sm:col-span-4">
                  <Input
                    name="street"
                    value={values.street}
                    onChange={(event) => set("street", event.target.value)}
                    placeholder="Ulica i numer"
                    aria-label="Ulica i numer"
                    aria-invalid={Boolean(errors.street)}
                    autoComplete="street-address"
                  />
                  {errors.street && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.street}</p>}
                </div>
                <div className="sm:col-span-2">
                  <Input
                    name="postalCode"
                    value={values.postalCode}
                    onChange={(event) => set("postalCode", event.target.value)}
                    placeholder="Kod pocztowy"
                    aria-label="Kod pocztowy"
                    aria-invalid={Boolean(errors.postalCode)}
                    autoComplete="postal-code"
                    inputMode="numeric"
                  />
                  {errors.postalCode && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.postalCode}</p>}
                </div>
                <div className="sm:col-span-3">
                  <Input
                    name="city"
                    value={values.city}
                    onChange={(event) => set("city", event.target.value)}
                    placeholder="Miejscowość"
                    aria-label="Miejscowość"
                    aria-invalid={Boolean(errors.city)}
                    autoComplete="address-level2"
                  />
                  {errors.city && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.city}</p>}
                </div>
                {values.shippingMethod === "inpost-locker" && (
                  <div className="sm:col-span-3">
                    <Input
                      name="locker"
                      value={values.locker}
                      onChange={(event) => set("locker", event.target.value)}
                      placeholder="Kod Paczkomatu, np. KRW01M"
                      aria-label="Kod Paczkomatu"
                      aria-invalid={Boolean(errors.locker)}
                    />
                    {errors.locker && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.locker}</p>}
                  </div>
                )}
              </div>
              {values.shippingMethod === "pickup" && (
                <p className="mt-3 rounded-xl bg-paper-2/80 px-3.5 py-2.5 text-[11.5px] leading-snug text-steel">
                  Odbiór osobisty: ul. Goplańska 18, 88-150 Kruszwica. Adres podajemy do dokumentu sprzedaży.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6" aria-labelledby="checkout-shipping">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="checkout-shipping" className="font-display text-[18px] font-semibold tracking-[-0.025em]">
                  Dostawa
                </h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-steel">03</span>
              </div>
              <fieldset className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <legend className="sr-only">Wybierz metodę dostawy</legend>
                {SHIPPING_OPTIONS.map((option) => {
                  const Icon = SHIPPING_ICONS[option.id] ?? Truck;
                  const checked = values.shippingMethod === option.id;
                  const optionCost = option.price > 0 && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : option.price;
                  return (
                    <label key={option.id} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={option.id}
                        checked={checked}
                        onChange={() => set("shippingMethod", option.id)}
                        className="peer sr-only"
                      />
                      <span
                        className={cn(
                          "flex h-full items-start gap-3 rounded-xl border p-3.5 transition-colors",
                          checked ? "border-ink bg-paper" : "border-ink/10 bg-white/50 hover:border-ink/25",
                          "peer-focus-visible:ring-2 peer-focus-visible:ring-accent",
                        )}
                      >
                        <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border", checked ? "border-ink bg-ink text-paper" : "border-ink/10 bg-paper text-ink")}>
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-[12.5px] font-semibold leading-tight">{option.label}</span>
                            <span className={cn("shrink-0 font-mono text-[11px] tabular-nums", optionCost === 0 && "font-semibold text-moss")}>
                              {optionCost === 0 ? (option.price === 0 ? "0 zł" : "Gratis") : formatPLN(optionCost, { decimals: true })}
                            </span>
                          </span>
                          <span className="mt-1 block text-[10.5px] leading-snug text-steel">{option.description}</span>
                        </span>
                        {checked && <Check className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              <p className="mt-3 text-[10.5px] leading-snug text-steel">
                Cennik przewoźnika. Darmowa dostawa od 299 zł dotyczy InPost, DPD i DHL. Odbiór osobisty jest zawsze bezpłatny.
              </p>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 md:p-6" aria-labelledby="checkout-payment">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="checkout-payment" className="font-display text-[18px] font-semibold tracking-[-0.025em]">
                  Płatność
                </h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-steel">04</span>
              </div>
              <fieldset className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <legend className="sr-only">Wybierz metodę płatności</legend>
                {PAYMENT_OPTIONS.map((option) => {
                  const Icon = PAYMENT_ICONS[option.id] ?? CreditCard;
                  const checked = values.paymentMethod === option.id;
                  return (
                    <label key={option.id} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.id}
                        checked={checked}
                        onChange={() => set("paymentMethod", option.id)}
                        className="peer sr-only"
                      />
                      <span
                        className={cn(
                          "flex items-center gap-3 rounded-xl border p-3.5 transition-colors",
                          checked ? "border-ink bg-paper" : "border-ink/10 bg-white/50 hover:border-ink/25",
                          "peer-focus-visible:ring-2 peer-focus-visible:ring-accent",
                        )}
                      >
                        <Icon className={cn("size-4 shrink-0", checked ? "text-accent" : "text-steel")} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-semibold leading-tight">{option.label}</span>
                          <span className="mt-0.5 block text-[10.5px] text-steel">{option.description}</span>
                        </span>
                        <span className="rounded-md border border-ink/10 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-steel">
                          {option.badge}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              <div className="mt-4">
                <label htmlFor="checkout-notes" className="u-label mb-1.5 block text-steel">
                  Uwagi do zamówienia (opcjonalnie)
                </label>
                <Textarea
                  id="checkout-notes"
                  name="notes"
                  value={values.notes}
                  onChange={(event) => set("notes", event.target.value)}
                  placeholder="Np. numer VIN, preferowany termin odbioru, numer bramy…"
                  className="min-h-[84px] text-[12.5px]"
                />
              </div>
              <label className="mt-4 flex cursor-pointer items-start gap-2.5">
                <Checkbox
                  checked={values.accept}
                  onChange={(event) => set("accept", event.target.checked)}
                  className="mt-0.5"
                  aria-invalid={Boolean(errors.accept)}
                />
                <span className="text-[11.5px] leading-snug text-steel">
                  Akceptuję warunki zamówienia i zasady zwrotu. Potwierdzam, że dane są poprawne.
                </span>
              </label>
              {errors.accept && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.accept}</p>}
              <Link
                href="/dostawa-i-zwroty"
                className="mt-2 inline-flex text-[10.5px] font-semibold text-steel underline decoration-ink/20 underline-offset-4 hover:text-ink"
              >
                Zasady dostawy, płatności i zwrotów
              </Link>
            </section>
          </div>

          <aside className="lg:sticky lg:top-[92px]">
            <div className="rounded-2xl border border-ink/10 bg-white/80 p-5">
              <div className="flex items-baseline justify-between gap-3 border-b border-ink/8 pb-4">
                <h2 className="font-display text-[17px] font-semibold tracking-[-0.025em]">Podsumowanie</h2>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
                  {lines.reduce((sum, line) => sum + line.qty, 0)} szt.
                </span>
              </div>
              <ul className="max-h-[280px] divide-y divide-ink/6 overflow-y-auto scrollbar-thin">
                {lines.map((line) => (
                  <li key={line.productId} className="flex items-center gap-3 py-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={line.image}
                      alt=""
                      className="studio size-12 shrink-0 rounded-lg border border-ink/8 object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold leading-tight">{line.title}</p>
                      <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-steel">
                        {line.qty} × {formatPLN(line.price)} • OEM {line.oem}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums">{formatPLN(line.price * line.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-2 border-t border-ink/8 pt-4 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="text-steel">Części</span>
                  <span className="tabular-nums">{formatPLN(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-steel">Dostawa — {shipping.label}</span>
                  <span className="tabular-nums">{shippingCost === 0 ? "0 zł" : formatPLN(shippingCost, { decimals: true })}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-ink/8 pt-3">
                  <span className="font-semibold">Do zapłaty</span>
                  <span className="font-display text-[24px] font-semibold tracking-[-0.04em] tabular-nums">{formatPLN(total, { decimals: !Number.isInteger(total) })}</span>
                </div>
                <p className="text-[10px] text-steel">Cena brutto. Faktura na życzenie — dopisz NIP w danych.</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Składam zamówienie…
                  </>
                ) : (
                  <>
                    <Lock className="size-4" aria-hidden="true" />
                    Złóż zamówienie
                  </>
                )}
              </button>
              <ul className="mt-4 space-y-2 text-[10.5px] text-steel">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-3.5 text-moss" aria-hidden="true" />
                  Gwarancja rozruchowa 12 miesięcy
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="size-3.5 text-ink" aria-hidden="true" />
                  Nadanie w ciągu 24 h od płatności
                </li>
                <li className="flex items-center gap-2">
                  <Store className="size-3.5 text-ink" aria-hidden="true" />
                  Możliwy odbiór osobisty w Kruszwicy
                </li>
              </ul>
            </div>
            <p className="mt-3 px-2 text-[10px] leading-relaxed text-steel">
              Płatność zostanie potwierdzona przez operatora. Rezerwacja egzemplarza trwa 30 minut od złożenia
              zamówienia.
            </p>
          </aside>
        </div>
      </div>
    </form>
  );
}
