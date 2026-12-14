import { NextResponse, type NextRequest } from "next/server";
import { PANEL_SESSION_COOKIE, sessionMatchesProfile, verifyPanelSessionToken } from "@/lib/auth";
import { readPanelProfileFromDisk } from "@/lib/auth-proxy";

/**
 * Brama panelu: sprawdza podpis sesji i wersję hasła z bazy. To optymistyczna
 * warstwa — layout panelu i serwerowe akcje wykonują dodatkową, twardą
 * weryfikację. Dzięki sprawdzaniu wersji hasła zmiana hasła unieważnia
 * wcześniejsze ciasteczka również na API.
 */
function isPublicApi(request: NextRequest): boolean {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/api/search") return true;
  if (pathname === "/api/webhooks" || pathname.startsWith("/api/webhooks/")) return true;
  if (pathname === "/api/payments/mock") return true;
  // Storefront składa zamówienie publicznie; odczyt i zmiana zamówień są w panelu.
  if (pathname === "/api/orders" && request.method === "POST") return true;
  return false;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPanel = pathname === "/panel" || pathname.startsWith("/panel/");
  const isApi = pathname.startsWith("/api/");
  if (!isPanel && !isApi) return NextResponse.next();

  // Strona logowania musi być publiczna, inaczej nie da się ustawić/zgłosić hasła.
  if (pathname === "/panel/logowanie") return NextResponse.next();
  if (isApi && isPublicApi(request)) return NextResponse.next();

  const profile = readPanelProfileFromDisk();
  const session = verifyPanelSessionToken(request.cookies.get(PANEL_SESSION_COOKIE)?.value);

  if (!session || !sessionMatchesProfile(session, profile)) {
    if (isApi) {
      return NextResponse.json({ error: "Brak autoryzacji. Zaloguj się do panelu." }, { status: 401 });
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/panel/logowanie";
    loginUrl.search = "";
    const target = `${pathname}${search}`;
    if (target && target !== "/panel") loginUrl.searchParams.set("next", target);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/panel", "/panel/:path*", "/api/:path*"],
};
