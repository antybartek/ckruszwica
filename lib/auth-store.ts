import { defaultPanelProfile, normalizePanelProfile } from "./auth";
import { getDb, mutate } from "./db";
import type { PanelProfile } from "./types";

/**
 * Odczyt i zapis profilu administratora w `data/db.json`. Zapis idzie przez
 * kolejkę `mutate()`, tak jak pozostałe dane, żeby nie ścigać się z resztą API.
 */
export function getAuthProfile(): PanelProfile {
  return normalizePanelProfile(getDb().auth?.profile);
}

export function updateAuthProfile<T>(fn: (profile: PanelProfile) => T): Promise<T> {
  return mutate((db) => {
    const current = db.auth?.profile ? normalizePanelProfile(db.auth.profile) : defaultPanelProfile();
    db.auth = { profile: current };
    return fn(current);
  });
}
