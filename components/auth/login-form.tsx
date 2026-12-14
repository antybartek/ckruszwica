"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, CircleAlert, LockKeyhole } from "lucide-react";
import { login, setupPassword } from "@/app/panel/logowanie/actions";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";

export function LoginForm({
  mode,
  nextPath,
  profileName,
}: {
  mode: "login" | "setup";
  nextPath: string;
  profileName: string;
}) {
  const setup = mode === "setup";
  const [state, formAction, pending] = useActionState(setup ? setupPassword : login, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      {/* Pomaga menedżerom haseł powiązać wpis z jednym profilem panelu. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        defaultValue={profileName}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />

      <div>
        <label htmlFor="panel-password" className="mb-1.5 block text-[11.5px] font-semibold text-paper/70">
          Hasło
        </label>
        <PasswordInput
          id="panel-password"
          name="password"
          tone="dark"
          autoComplete={setup ? "new-password" : "current-password"}
          minLength={setup ? 8 : undefined}
          maxLength={200}
          placeholder={setup ? "Wpisz nowe hasło" : "Wpisz hasło administratora"}
          required
          autoFocus
        />
      </div>

      {setup && (
        <div>
          <label htmlFor="panel-password-confirm" className="mb-1.5 block text-[11.5px] font-semibold text-paper/70">
            Powtórz hasło
          </label>
          <PasswordInput
            id="panel-password-confirm"
            name="confirm"
            tone="dark"
            autoComplete="new-password"
            minLength={8}
            maxLength={200}
            placeholder="Powtórz nowe hasło"
            required
          />
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rust/40 bg-rust/20 px-3 py-2.5 text-[11.5px] leading-relaxed text-[#ffd6cc]"
        >
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {setup ? "Utwórz hasło i zaloguj" : "Zaloguj się"}
      </Button>

      <div className="flex items-center justify-between gap-3 pt-1 text-[10.5px] text-paper/40">
        <span className="inline-flex items-center gap-1.5">
          <LockKeyhole className="size-3" aria-hidden="true" />
          Hasło scrypt · sesja HttpOnly
        </span>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-paper/50 underline-offset-4 transition-colors hover:text-paper hover:underline"
        >
          <ArrowLeft className="size-3" aria-hidden="true" />
          Wróć do sklepu
        </Link>
      </div>
    </form>
  );
}
