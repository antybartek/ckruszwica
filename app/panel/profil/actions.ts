"use server";

import type { AuthFormState } from "@/lib/auth-form-types";
import { hashPassword, panelPasswordProblem, verifyPassword } from "@/lib/auth";
import { requirePanelSession, setPanelSessionCookie } from "@/lib/auth-server";
import { updateAuthProfile } from "@/lib/auth-store";

export async function changePassword(_previous: AuthFormState | undefined, formData: FormData): Promise<AuthFormState> {
  const { profile } = await requirePanelSession();

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!current) return { error: "Podaj obecne hasło." };

  const problem = panelPasswordProblem(next);
  if (problem) return { error: problem };
  if (next !== confirm) return { error: "Nowe hasła nie są identyczne." };

  const result = await updateAuthProfile((stored) => {
    if (stored.passwordVersion !== profile.passwordVersion) {
      return { ok: false as const, error: "Sesja wygasła. Zaloguj się ponownie." };
    }
    if (!stored.passwordHash || !verifyPassword(current, stored.passwordHash)) {
      return { ok: false as const, error: "Obecne hasło jest nieprawidłowe." };
    }
    if (verifyPassword(next, stored.passwordHash)) {
      return { ok: false as const, error: "Nowe hasło musi różnić się od obecnego." };
    }
    stored.passwordHash = hashPassword(next);
    stored.passwordVersion += 1;
    stored.passwordUpdatedAt = new Date().toISOString();
    return { ok: true as const, profile: stored };
  });

  if (!result.ok) return { error: result.error };

  await setPanelSessionCookie(result.profile);
  return { success: "Hasło zostało zmienione. Wszystkie starsze sesje są nieaktualne." };
}
