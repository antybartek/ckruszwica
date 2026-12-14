import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  PANEL_SESSION_COOKIE,
  PANEL_SESSION_TTL_SECONDS,
  createPanelSessionToken,
  sessionMatchesProfile,
  verifyPanelSessionToken,
  type PanelSessionPayload,
} from "./auth";
import { getAuthProfile } from "./auth-store";
import type { PanelProfile } from "./types";

export async function readPanelSession(): Promise<PanelSessionPayload | null> {
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  return verifyPanelSessionToken(token);
}

/**
 * Twarda weryfikacja po stronie serwera (proxy robi tylko optymistyczną).
 * Sprawdza podpis, czas życia i wersję hasła z bazy — zmiana hasła od razu
 * unieważnia wcześniejsze sesje.
 */
export async function requirePanelSession(): Promise<{ profile: PanelProfile; session: PanelSessionPayload }> {
  const profile = getAuthProfile();
  const session = await readPanelSession();
  if (!session || !sessionMatchesProfile(session, profile)) redirect("/panel/logowanie");
  return { profile, session };
}

async function requestUsesHttps(): Promise<boolean> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  const origin = requestHeaders.get("origin");
  if (origin) return origin.startsWith("https://");
  return false;
}

export async function setPanelSessionCookie(profile: PanelProfile): Promise<void> {
  const store = await cookies();
  store.set(PANEL_SESSION_COOKIE, createPanelSessionToken(profile), {
    httpOnly: true,
    sameSite: "lax",
    secure: await requestUsesHttps(),
    path: "/",
    maxAge: PANEL_SESSION_TTL_SECONDS,
  });
}

export async function clearPanelSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(PANEL_SESSION_COOKIE);
}
