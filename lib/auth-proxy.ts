import fs from "node:fs";
import path from "node:path";
import { normalizePanelProfile } from "./auth";
import type { PanelProfile } from "./types";

/**
 * Lekki odczyt profilu dla `proxy.ts`: czyta tylko pole `auth` z bazy, bez
 * importowania warstwy domenowej i seeda. Pozwala sprawdzić wersję hasła
 * (unieważnienie starych sesji) przy każde żądaniu do panelu/API.
 */
export function readPanelProfileFromDisk(): PanelProfile {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "data", "db.json"), "utf8");
    const parsed = JSON.parse(raw) as { auth?: { profile?: Partial<PanelProfile> | null } };
    return normalizePanelProfile(parsed.auth?.profile);
  } catch {
    return normalizePanelProfile(null);
  }
}
