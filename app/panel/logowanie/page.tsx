import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/misc";
import { sessionMatchesProfile } from "@/lib/auth";
import { safePanelNextPath } from "@/lib/auth-redirect";
import { readPanelSession } from "@/lib/auth-server";
import { getAuthProfile } from "@/lib/auth-store";

export const metadata: Metadata = {
  title: "Logowanie do panelu",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const SECURITY_POINTS = [
  "Hasło liczy się na serwerze i trafia do bazy wyłącznie jako hash scrypt z losową solą.",
  "Sesja to podpisane HMAC-em ciasteczko HttpOnly, ważne 12 godzin.",
  "Zmiana hasła od razu unieważnia wcześniejsze sesje.",
];

export default async function PanelLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const nextValue = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = safePanelNextPath(nextValue);

  const profile = getAuthProfile();
  const session = await readPanelSession();
  if (session && sessionMatchesProfile(session, profile)) redirect(nextPath);

  const configured = Boolean(profile.passwordHash);

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-accent/20 blur-[130px]" />
        <div className="absolute -bottom-52 -right-32 size-[560px] rounded-full bg-ocean/25 blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <section className="max-w-xl">
          <Logo variant="light" href="/" />

          <p className="u-label mt-10 flex items-center gap-2.5 text-paper/45">
            <span className="h-px w-7 bg-accent" aria-hidden="true" />
            Panel administratora
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,5.4vw,4.2rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
            Części. Magazyn. Sprzedaż. <span className="text-accent">Jeden dostęp.</span>
          </h1>
          <p className="mt-5 max-w-md text-[13px] leading-relaxed text-paper/55">
            Panel operacyjny Części Kruszwica zawiera katalog, magazyn, zamówienia, integracje i klucze API. Wejście
            wymaga hasła administratora powiązanego z profilem.
          </p>

          <ul className="mt-8 space-y-3">
            {SECURITY_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-paper/60">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-signal" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-8 inline-flex items-start gap-2 rounded-xl border border-white/8 bg-white/[0.035] px-3.5 py-3 text-[10.5px] leading-relaxed text-paper/40">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-paper/50" aria-hidden="true" />
            To warstwa demo dla jednego profilu administratora. W produkcji podłącz Auth.js/OIDC, role wielu
            użytkowników i rate limiting logowania.
          </div>
        </section>

        <section className="relative rounded-3xl border border-white/10 bg-white/[0.035] p-5 shadow-2xl backdrop-blur-xl sm:p-7">
          <div className="flex items-center gap-3">
            <Avatar name={profile.name} className="size-10 bg-accent text-white" />
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-paper">{profile.name}</p>
              <p className="truncate text-[10.5px] text-paper/40">
                {profile.company} · {profile.role.toLowerCase()}
              </p>
            </div>
            <span className="ml-auto shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/50">
              {configured ? "konto chronione" : "brak hasła"}
            </span>
          </div>

          <div className="mt-6 border-t border-white/8 pt-6">
            <p className="u-label text-paper/35">{configured ? "Logowanie" : "Pierwsze uruchomienie"}</p>
            <h2 className="mt-2 font-display text-[24px] font-semibold tracking-[-0.03em]">
              {configured ? "Zaloguj się do panelu" : "Utwórz hasło do profilu"}
            </h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-paper/45">
              {configured
                ? "Wpisz hasło administratora, żeby przejść do panelu operacyjnego."
                : "Panel nie ma jeszcze hasła. Ustaw je teraz: co najmniej 8 znaków, w tym litera i cyfra. Zapisz je w bezpiecznym miejscu — nie da się go odczytać z bazy."}
            </p>

            <div className="mt-5">
              <LoginForm
                mode={configured ? "login" : "setup"}
                nextPath={nextPath}
                profileName={profile.name}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
