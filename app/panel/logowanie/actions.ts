"use server";

import { redirect } from "next/navigation";
import type { AuthFormState } from "@/lib/auth-form-types";
import { hashPassword, panelPasswordProblem, verifyPassword } from "@/lib/auth";
import { safePanelNextPath } from "@/lib/auth-redirect";
import { clearPanelSessionCookie, setPanelSessionCookie } from "@/lib/auth-server";
import { updateAuthProfile } from "@/lib/auth-store";

const LOGIN_FAILURE_DELAY_MS = 350;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readPassword(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

/** Pierwsze uruchomienie: utworzenie hasła administratora. */
export async function setupPassword(_previous: AuthFormState | undefined, formData: FormData): Promise<AuthFormState> {
  const password = readPassword(formData, "password");
  const confirm = readPassword(formData, "confirm");
  const problem = panelPasswordProblem(password);
  if (problem) return { error: problem };
  if (password !== confirm) return { error: "Hasła nie są identyczne." };

  const result = await updateAuthProfile((profile) => {
    if (profile.passwordHash) {
      return { ok: false as const, error: "Hasło administratora jest już ustawione. Zaloguj się." };
    }
    const now = new Date().toISOString();
    profile.passwordHash = hashPassword(password);
    profile.passwordVersion += 1;
    profile.passwordUpdatedAt = now;
    profile.lastLoginAt = now;
    return { ok: true as const, profile };
  });

  if (!result.ok) return { error: result.error };
  await setPanelSessionCookie(result.profile);
  redirect(safePanelNextPath(formData.get("next")));
}

/** Logowanie istniejącym hasłem. */
export async function login(_previous: AuthFormState | undefined, formData: FormData): Promise<AuthFormState> {
  const password = readPassword(formData, "password");
  const result = await updateAuthProfile((profile) => {
    if (!profile.passwordHash) {
      return { ok: false as const, error: "Najpierw utwórz hasło administratora." };
    }
    if (!verifyPassword(password, profile.passwordHash)) {
      return { ok: false as const, error: "Nieprawidłowe hasło." };
    }
    profile.lastLoginAt = new Date().toISOString();
    return { ok: true as const, profile };
  });

  if (!result.ok) {
    await delay(LOGIN_FAILURE_DELAY_MS);
    return { error: result.error };
  }

  await setPanelSessionCookie(result.profile);
  redirect(safePanelNextPath(formData.get("next")));
}

export async function logout(): Promise<void> {
  await clearPanelSessionCookie();
  redirect("/panel/logowanie");
}
