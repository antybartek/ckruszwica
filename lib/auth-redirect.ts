const LOCAL_ORIGIN = "http://panel.local";

/**
 * Po zalogowaniu wolno wrócić wyłącznie na ścieżkę panelu. Blokuje otwarte
 * przekierowania (`//evil`, pełne URL-e) i pętlę z powrotem na logowanie.
 */
export function safePanelNextPath(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) return "/panel";
  if (!value.startsWith("/") || value.startsWith("//")) return "/panel";
  try {
    const url = new URL(value, LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return "/panel";
    if (url.pathname.startsWith("/panel/logowanie") || !url.pathname.startsWith("/panel")) return "/panel";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/panel";
  }
}
