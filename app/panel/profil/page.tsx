import type { Metadata } from "next";
import { KeyRound, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { logout } from "@/app/panel/logowanie/actions";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { formatDateTime } from "@/components/dashboard/ops/format";
import { InlineAlert, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { requirePanelSession } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Profil i hasło",
  description: "Profil administratora panelu Części Kruszwica i zmiana hasła logowania.",
};

export const dynamic = "force-dynamic";

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/6 py-2.5 last:border-b-0">
      <dt className="text-[10.5px] text-steel">{label}</dt>
      <dd className="text-right text-[11px] font-medium text-ink">{children}</dd>
    </div>
  );
}

export default async function ProfilePage() {
  const { profile } = await requirePanelSession();

  return (
    <div>
      <PageHeader
        eyebrow="Konto"
        title="Profil administratora"
        description="Dane profilu logowania do panelu operacyjnego oraz zmiana hasła. Konto jest jedno — bez ról i wielu użytkowników."
        actions={
          <form action={logout}>
            <button type="submit" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <LogOut className="size-3.5" aria-hidden="true" />
              Wyloguj
            </button>
          </form>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel
          title="Profil"
          subtitle="Konto dostępu do panelu"
          action={
            <Badge tone="dark" dot>
              {profile.role}
            </Badge>
          }
        >
          <div className="flex items-center gap-3">
            <Avatar name={profile.name} className="size-11 bg-accent text-white" />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold">{profile.name}</p>
              <p className="truncate text-[11px] text-steel">
                {profile.company} · {profile.role.toLowerCase()}
              </p>
            </div>
          </div>

          <dl className="mt-4">
            <DetailRow label="Identyfikator">
              <span className="font-mono text-[10.5px]">{profile.id}</span>
            </DetailRow>
            <DetailRow label="Hasło">
              {profile.passwordHash ? (
                <span className="inline-flex items-center gap-1.5 text-moss">
                  <KeyRound className="size-3" aria-hidden="true" />
                  ustawione (hash scrypt)
                </span>
              ) : (
                "brak"
              )}
            </DetailRow>
            <DetailRow label="Ostatnia zmiana hasła">
              {profile.passwordUpdatedAt ? formatDateTime(profile.passwordUpdatedAt) : "—"}
            </DetailRow>
            <DetailRow label="Ostatnie logowanie">
              {profile.lastLoginAt ? formatDateTime(profile.lastLoginAt) : "—"}
            </DetailRow>
            <DetailRow label="Profil utworzony">{formatDateTime(profile.createdAt)}</DetailRow>
          </dl>

          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-paper/50 px-2.5 py-2 text-[10px] leading-relaxed text-steel">
            <UserRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Hasła nie da się odczytać z bazy. Jeśli je zgubisz, wyczyść pole <span className="font-mono">passwordHash</span>{" "}
            w <span className="font-mono">data/db.json</span> i ustaw nowe na ekranie logowania.
          </p>
        </Panel>

        <Panel
          title="Hasło"
          subtitle="Zmiana hasła logowania do panelu"
          action={
            <Badge tone={profile.passwordHash ? "success" : "warning"} dot>
              {profile.passwordHash ? "zabezpieczone" : "brak hasła"}
            </Badge>
          }
        >
          <ChangePasswordForm />

          <div className="mt-4 flex items-start gap-2 border-t border-ink/6 pt-3 text-[10.5px] leading-relaxed text-steel">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-moss" aria-hidden="true" />
            <div>
              Po zmianie hasła wszystkie wcześniejsze sesje przestają działać — ta przeglądarka dostaje nowe
              ciasteczko. Sesja wygasa automatycznie po 12 godzinach.
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <InlineAlert tone="info" title="To jedno konto demo, nie system ról">
          Logowanie chroni panel i jego API jednym hasłem administratora. Podgląd ról w „Integracjach” to nadal
          statyczna demonstracja — produkcyjnie potrzebne są Auth.js/OIDC, osobne konta, uprawnienia i audyt aktora.
        </InlineAlert>
      </div>
    </div>
  );
}
