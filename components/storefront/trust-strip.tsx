import { STORE } from "./site";
import { MapPin, PackageCheck, ScanLine, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    icon: PackageCheck,
    title: "Wysyłka 24 h",
    text: "Nadanie w ciągu 24 h od potwierdzenia płatności.",
  },
  {
    icon: ShieldCheck,
    title: "Gwarancja 12 miesięcy",
    text: "Rozruchowa, na każdą sprzedaną część.",
  },
  {
    icon: ScanLine,
    title: "OEM zweryfikowany",
    text: "Numer potwierdzony w katalogu producenta.",
  },
  {
    icon: MapPin,
    title: "Odbiór w Kruszwicy",
    text: `Ul. ${STORE.street}, pon.–pt. 8–16, sob. 8–13.`,
  },
] as const;

export function TrustStrip({ className = "" }: { className?: string }) {
  return (
    <section className={`border-y border-line bg-paper-2/60 ${className}`} aria-label="Nasze gwarancje">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-9 md:grid-cols-4 md:py-11">
        {PILLARS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 bg-paper text-ink">
              <Icon className="size-[17px]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-[14px] font-semibold leading-tight tracking-[-0.02em]">{title}</p>
              <p className="mt-1.5 text-[11.5px] leading-snug text-steel">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
