import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grain relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 text-paper">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute -left-40 top-1/3 size-[480px] rounded-full bg-accent/20 blur-[120px]" aria-hidden="true" />
      <div className="relative flex max-w-lg flex-col items-center text-center">
        <Logo variant="light" />
        <p className="u-label mt-16 text-accent">Błąd 404</p>
        <h1 className="mt-4 text-5xl font-semibold leading-[0.95] tracking-[-0.05em] sm:text-6xl">
          Ta część
          <br />
          już odjechała.
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/60">
          Strona, której szukasz, nie istnieje albo oferta została zakończona. Sprawdź aktualne części w katalogu.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/czesci" className={buttonStyles({ size: "lg" })}>
            Przeglądaj katalog
          </Link>
          <Link href="/" className={buttonStyles({ variant: "ghost", size: "lg", className: "text-paper hover:bg-white/10" })}>
            Strona główna
          </Link>
        </div>
      </div>
    </main>
  );
}
