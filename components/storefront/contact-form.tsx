"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Mail, Phone } from "lucide-react";
import { Input, Select, Textarea } from "@/components/ui/form";
import { STORE } from "./site";

const TOPICS = ["Konkretna część / numer OEM", "Dopasowanie do auta", "Zamówienie i dostawa", "Zwrot lub reklamacja", "Współpraca"] as const;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 3) next.name = "Podaj imię i nazwisko.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Podaj poprawny adres e-mail.";
    if (message.trim().length < 10) next.message = "Napisz kilka słów — min. 10 znaków.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const subject = `Zapytanie: ${topic}`;
    const body = `Imię i nazwisko: ${name}\nE-mail: ${email}\nTelefon: ${phone || "—"}\n\n${message}`;
    setSent(true);
    window.location.href = `mailto:${STORE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  if (sent) {
    return (
      <div className="rounded-3xl border border-moss/25 bg-moss-soft/50 p-7 md:p-9">
        <span className="grid size-12 place-items-center rounded-full bg-moss text-white">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold tracking-[-0.035em] text-moss">
          Wiadomość przygotowana
        </h2>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-moss/90">
          Otworzyliśmy Twój program pocztowy z gotową treścią. Jeśli okno się nie pojawiło, napisz bezpośrednio na adres
          poniżej — odpowiadamy w ciągu 24 h w dni robocze.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={STORE.emailHref}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[12.5px] font-semibold text-paper"
          >
            <Mail className="size-4" aria-hidden="true" />
            {STORE.email}
          </a>
          <a
            href={STORE.phoneHref}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-[12.5px] font-semibold text-ink"
          >
            <Phone className="size-4" aria-hidden="true" />
            {STORE.phone}
          </a>
        </div>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-moss underline underline-offset-4"
        >
          Wypełnij formularz ponownie
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-3xl border border-ink/10 bg-white/80 p-6 md:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[20px] font-semibold tracking-[-0.03em]">Napisz do nas</h2>
        <span className="u-label text-steel">Odpowiedź w 24 h</span>
      </div>
      <p className="mt-1.5 text-[11.5px] leading-relaxed text-steel">
        Podaj numer OEM albo model auta — łatwiej i szybciej odpowiemy.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-1">
          <label htmlFor="contact-name" className="u-label mb-1.5 block text-steel">
            Imię i nazwisko
          </label>
          <Input
            id="contact-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((current) => ({ ...current, name: "" }));
            }}
            placeholder="Jan Kowalski"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.name}</p>}
        </div>
        <div className="sm:col-span-1">
          <label htmlFor="contact-email" className="u-label mb-1.5 block text-steel">
            Adres e-mail
          </label>
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: "" }));
            }}
            placeholder="jan@example.pl"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="contact-phone" className="u-label mb-1.5 block text-steel">
            Telefon (opcjonalnie)
          </label>
          <Input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+48 600 000 000"
            autoComplete="tel"
          />
        </div>
        <div>
          <label htmlFor="contact-topic" className="u-label mb-1.5 block text-steel">
            Temat
          </label>
          <Select id="contact-topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="u-label mb-1.5 block text-steel">
            Wiadomość
          </label>
          <Textarea
            id="contact-message"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setErrors((current) => ({ ...current, message: "" }));
            }}
            placeholder="Np. szukam reflektora lewego do Golfa VII, OEM 5G1941005. Czy jest dostępny?"
            className="min-h-[132px]"
            aria-invalid={Boolean(errors.message)}
          />
          {errors.message && <p className="mt-1.5 text-[11px] font-medium text-rust">{errors.message}</p>}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[13px] font-semibold text-white transition-colors hover:bg-accent-dark"
        >
          Wyślij wiadomość
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <p className="max-w-[280px] text-[10px] leading-snug text-steel">
          Formularz przygotuje wiadomość w Twoim programie pocztowym. Nie zapisujemy danych w sklepie.
        </p>
      </div>
    </form>
  );
}
