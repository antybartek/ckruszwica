import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { PanelProfile } from "./types";

/**
 * Proste, samodzielne uwierzytelnianie administratora panelu (bez zewnętrznej
 * biblioteki). Hasło jest hashowane scrypt z losową solą, a sesja to podpisany
 * HMAC-em token w ciasteczku HttpOnly. Wersja hasła w tokenie unieważnia stare
 * sesje po zmianie hasła.
 *
 * To warstwa demo dla jednego profilu. Produkcyjnie: Auth.js / OIDC, trwałe
 * sesje w bazie, rate limiting i role wielu użytkowników.
 */

export const PANEL_SESSION_COOKIE = "ck_panel_session";
export const PANEL_SESSION_TTL_SECONDS = 60 * 60 * 12;
export const PANEL_PASSWORD_MIN_LENGTH = 8;
export const PANEL_PROFILE_ID = "admin";

const SECRET_FILE = path.join(process.cwd(), "data", ".session-secret");

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_MAX_MEMORY = 64 * 1024 * 1024;

let cachedSecret: Buffer | null = null;

export function defaultPanelProfile(now = new Date()): PanelProfile {
  return {
    id: PANEL_PROFILE_ID,
    name: "Rafał Radomski",
    role: "Administrator",
    company: "Auto-Maja",
    passwordHash: null,
    passwordVersion: 0,
    passwordUpdatedAt: null,
    lastLoginAt: null,
    createdAt: now.toISOString(),
  };
}

/** Uzupełnia brakujące pola starszym danym z `data/db.json`. */
export function normalizePanelProfile(input: Partial<PanelProfile> | null | undefined): PanelProfile {
  const fallback = defaultPanelProfile();
  return {
    id: typeof input?.id === "string" && input.id ? input.id : fallback.id,
    name: typeof input?.name === "string" && input.name ? input.name : fallback.name,
    role: typeof input?.role === "string" && input.role ? input.role : fallback.role,
    company: typeof input?.company === "string" && input.company ? input.company : fallback.company,
    passwordHash: typeof input?.passwordHash === "string" && input.passwordHash ? input.passwordHash : null,
    passwordVersion:
      typeof input?.passwordVersion === "number" && Number.isInteger(input.passwordVersion) && input.passwordVersion >= 0
        ? input.passwordVersion
        : 0,
    passwordUpdatedAt: typeof input?.passwordUpdatedAt === "string" ? input.passwordUpdatedAt : null,
    lastLoginAt: typeof input?.lastLoginAt === "string" ? input.lastLoginAt : null,
    createdAt: typeof input?.createdAt === "string" ? input.createdAt : fallback.createdAt,
  };
}

export function panelPasswordProblem(password: string): string | null {
  if (typeof password !== "string" || password.length === 0) return "Podaj hasło.";
  if (password.length < PANEL_PASSWORD_MIN_LENGTH) {
    return `Hasło musi mieć co najmniej ${PANEL_PASSWORD_MIN_LENGTH} znaków.`;
  }
  if (password.length > 200) return "Hasło może mieć najwyżej 200 znaków.";
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return "Hasło musi zawierać co najmniej jedną literę i jedną cyfrę.";
  return null;
}

/** Format: scrypt$N$r$p$sól$hash (base64url). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password.normalize("NFKC"), salt, SCRYPT_KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAX_MEMORY,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (
    !Number.isInteger(N) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    N < 2 ||
    N > 1_048_576 ||
    r < 1 ||
    r > 32 ||
    p < 1 ||
    p > 16
  ) {
    return false;
  }
  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(parts[4], "base64url");
    expected = Buffer.from(parts[5], "base64url");
  } catch {
    return false;
  }
  if (salt.length < 8 || expected.length !== SCRYPT_KEY_LENGTH) return false;
  try {
    const actual = crypto.scryptSync(password.normalize("NFKC"), salt, expected.length, {
      N,
      r,
      p,
      maxmem: SCRYPT_MAX_MEMORY,
    });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export interface PanelSessionPayload {
  sub: string;
  ver: number;
  iat: number;
  exp: number;
}

function sessionSecret(): Buffer {
  if (cachedSecret) return cachedSecret;

  const fromEnv = process.env.PANEL_SESSION_SECRET?.trim();
  if (fromEnv) {
    // Dowolny sekret z env — rozciągamy do 32 bajtów klucza HMAC.
    cachedSecret = crypto.createHash("sha256").update(fromEnv, "utf8").digest();
    return cachedSecret;
  }

  fs.mkdirSync(path.dirname(SECRET_FILE), { recursive: true });
  try {
    const raw = fs.readFileSync(SECRET_FILE, "utf8").trim();
    const existing = Buffer.from(raw, "hex");
    if (existing.length === 32) {
      cachedSecret = existing;
      return cachedSecret;
    }
  } catch {
    // Brak pliku — wygenerujemy nowy poniżej.
  }

  const generated = crypto.randomBytes(32);
  fs.writeFileSync(SECRET_FILE, generated.toString("hex"), { mode: 0o600 });
  cachedSecret = generated;
  return cachedSecret;
}

function sign(body: string): string {
  return crypto.createHmac("sha256", sessionSecret()).update(body).digest("base64url");
}

export function createPanelSessionToken(profile: Pick<PanelProfile, "id" | "passwordVersion">, now = Date.now()): string {
  const iat = Math.floor(now / 1000);
  const payload: PanelSessionPayload = {
    sub: profile.id,
    ver: profile.passwordVersion,
    iat,
    exp: iat + PANEL_SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyPanelSessionToken(token: string | null | undefined, now = Date.now()): PanelSessionPayload | null {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;

  const expected = sign(body);
  const left = Buffer.from(signature, "utf8");
  const right = Buffer.from(expected, "utf8");
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<PanelSessionPayload>;
    if (typeof payload.sub !== "string" || typeof payload.ver !== "number") return null;
    if (typeof payload.exp !== "number" || payload.exp * 1000 <= now) return null;
    return { sub: payload.sub, ver: payload.ver, iat: Number(payload.iat) || 0, exp: payload.exp };
  } catch {
    return null;
  }
}

export function sessionMatchesProfile(session: PanelSessionPayload | null, profile: PanelProfile): boolean {
  return Boolean(
    session &&
      profile.passwordHash &&
      session.sub === profile.id &&
      session.ver === profile.passwordVersion &&
      session.exp * 1000 > Date.now(),
  );
}
