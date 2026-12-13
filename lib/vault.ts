import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const KEY_FILE = path.join(process.cwd(), "data", ".vault-key");
const PREFIX = "enc:v1:";

let cachedKey: Buffer | null = null;

function loadKey(): Buffer {
  if (cachedKey) return cachedKey;

  const fromEnv = process.env.INTEGRATION_ENCRYPTION_KEY?.trim();
  if (fromEnv) {
    const buffer = /^[0-9a-f]{64}$/i.test(fromEnv) ? Buffer.from(fromEnv, "hex") : Buffer.from(fromEnv, "base64");
    if (buffer.length === 32) {
      cachedKey = buffer;
      return cachedKey;
    }
    throw new Error("INTEGRATION_ENCRYPTION_KEY musi mieć 32 bajty (hex 64 znaki lub base64).");
  }

  fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true });
  if (fs.existsSync(KEY_FILE)) {
    const raw = fs.readFileSync(KEY_FILE, "utf8").trim();
    const buffer = Buffer.from(raw, "hex");
    if (buffer.length === 32) {
      cachedKey = buffer;
      return cachedKey;
    }
  }

  const generated = crypto.randomBytes(32);
  fs.writeFileSync(KEY_FILE, generated.toString("hex"), { mode: 0o600 });
  cachedKey = generated;
  return cachedKey;
}

/**
 * Sekrety integracji nie są zwracane przez API ani renderowane w panelu.
 * W demo szyfrujemy je lokalnym kluczem z data/.vault-key (lub env).
 * W produkcji użyj KMS/secret managera — to jest warstwa demonstracyjna.
 */
export function encryptSecret(value: string): string {
  if (!value) return "";
  const key = loadKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload?: string | null): string | null {
  if (!payload || !payload.startsWith(PREFIX)) return null;
  try {
    const [, , ivHex, tagHex, dataHex] = payload.split(":");
    if (!ivHex || !tagHex || !dataHex) return null;
    const key = loadKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    return Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export function isEncrypted(value?: string | null) {
  return Boolean(value?.startsWith(PREFIX));
}

export function maskSecret(value?: string | null, visible = 4) {
  if (!value) return "";
  if (value.length <= visible * 2) return "••••••••";
  return `${"•".repeat(8)}${value.slice(-visible)}`;
}

export function vaultKeyPath() {
  return KEY_FILE;
}
