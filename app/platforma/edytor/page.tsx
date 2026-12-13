import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, Code2, Eye, Save } from "lucide-react";
import { ThemeEditor } from "@/components/platform/theme-editor";
import { themeById } from "@/lib/platform/templates";

export const metadata: Metadata = {
  title: "Edytor wyglądu",
  description:
    "Edytor sklepu PartsFlow: zmień szablon, paletę, typografię, zaokrąglenia i układ hero. Podgląd desktop i mobile na żywo, bez kodu.",
  alternates: { canonical: "/platforma/edytor" },
};

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.szablon) ? params.szablon[0] : params.szablon;
  const initial = themeById(raw).id;

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8 bg-ink py-12 text-paper md:py-16">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-0 size-[380px] rounded-full bg-accent/10 blur-[100px]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-[1480px] px-5 md:px-8 xl:px-12">
          <Link href="/platforma/szablony" className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/40 hover:text-paper/70">
            <ArrowLeft className="size-3" aria-hidden="true" />
            Szablony
          </Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="u-eyebrow mb-3 flex items-center gap-2 text-paper/45">
                <span className="inline-block h-px w-7 bg-accent" aria-hidden="true" />
                EDYTOR / PODGLĄD NA ŻYWO
              </p>
              <h1 className="text-[clamp(2.2rem,4.6vw,3.8rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
                Edytor, który nie wymaga briefu.
              </h1>
              <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-paper/55">
                Wybierz szablon, zmień paletę, typografię i układ. Wszystko widzisz od razu — także na telefonie.
                To działające demo edytora, nie zrzut ekranu.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { icon: Eye, label: "Podgląd live" },
                { icon: Code2, label: "Bez kodu" },
                { icon: Save, label: "Zapis w przeglądarce" },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
                  <item.icon className="size-3 text-signal" aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#EEF1F8] py-6 text-ink md:py-8">
        <div className="mx-auto w-full max-w-[1580px] px-3 md:px-6 xl:px-8">
          <ThemeEditor initialTemplate={initial} />
        </div>
      </section>

      <section className="border-t border-ink/8 bg-paper py-12 text-ink">
        <div className="mx-auto grid w-full max-w-[1480px] gap-4 px-5 md:grid-cols-3 md:px-8 xl:px-12">
          {[
            ["01", "Wybierz kierunek", "Dwanaście szablonów. Każdy ma inny układ, proporcje i sposób pokazania produktu — nie tylko inny kolor."],
            ["02", "Dopasuj do marki", "Paleta, akcent, krój, zaokrąglenia, gęstość i układ hero. Bez CSS-a."],
            ["03", "Zapisz i publikuj", "W demo zapisujesz konfigurację w przeglądarce. W produkcji zmiana wchodzi na sklep z historią wersji."],
          ].map(([number, title, text]) => (
            <div key={number} className="flex gap-3 rounded-xl border border-ink/8 bg-white/50 p-4">
              <span className="font-mono text-[10px] font-semibold text-accent">{number}</span>
              <div>
                <p className="flex items-center gap-1.5 text-[12px] font-semibold">
                  <Check className="size-3.5 text-moss" aria-hidden="true" />
                  {title}
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-steel">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
