"use client";

import { useActionState } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { changePassword } from "@/app/panel/profil/actions";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/form";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);

  return (
    <form action={action} className="space-y-4">
      <Field label="Obecne hasło" htmlFor="current-password" required>
        <PasswordInput
          id="current-password"
          name="current"
          autoComplete="current-password"
          placeholder="Wpisz obecne hasło"
          required
        />
      </Field>

      <Field
        label="Nowe hasło"
        htmlFor="new-password"
        hint="Co najmniej 8 znaków, w tym co najmniej jedna litera i jedna cyfra."
        required
      >
        <PasswordInput
          id="new-password"
          name="next"
          autoComplete="new-password"
          minLength={8}
          maxLength={200}
          placeholder="Wpisz nowe hasło"
          required
        />
      </Field>

      <Field label="Powtórz nowe hasło" htmlFor="confirm-password" required>
        <PasswordInput
          id="confirm-password"
          name="confirm"
          autoComplete="new-password"
          minLength={8}
          maxLength={200}
          placeholder="Powtórz nowe hasło"
          required
        />
      </Field>

      {state?.error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rust/20 bg-rust-soft/50 px-3 py-2.5 text-[11.5px] leading-relaxed text-rust"
        >
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      )}
      {state?.success && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-moss/20 bg-moss-soft/50 px-3 py-2.5 text-[11.5px] leading-relaxed text-moss"
        >
          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {state.success}
        </p>
      )}

      <Button type="submit" loading={pending}>
        Zmień hasło
      </Button>
    </form>
  );
}
