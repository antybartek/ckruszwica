import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Copy,
  Download,
  Fingerprint,
  Layers,
  Megaphone,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { availableCount, getStoreProducts } from "@/lib/db";
import { SOCIAL_FORMATS, SOCIAL_TEMPLATES, createSocialProduct } from "@/lib/social-templates";
import type { Product } from "@/lib/types";
import { TemplateGallery } from "@/components/marketing/social-templates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Szablony social",
  description:
    "Biblioteka gotowych szablonów graficznych i tekstowych do social mediów Części Kruszwica, oparta na realnych produktach z magazynu.",
};

const PREFERRED_IDS = [
  "p_au000509", // wtryskiwacz, 4 szt.
  "p_vw000701", // turbo, cena porównawcza
  "p_vw000125", // reflektor
  "p_au000811", // zawieszenie, 2 szt.
  "p_bm000410", // lusterko
  "p_pe000219", // chłodnica
];

/**
 * Dobór produktów do prezentacji: wielosztukowy wtryskiwacz, produkt z ceną
 * porównawczą, ostatnia sztuka i różne kategorie. Wszystko z realnego magazynu.
 */
function pickShowcaseProducts(products: Product[], limit = 6) {
  const picked: Product[] = [];
  const byId = new Map(products.map((product) => [product.id, product]));
  const has = (id: string) => picked.some((product) => product.id === id);

  for (const id of PREFERRED_IDS) {
    const product = byId.get(id);
    if (product && !has(product.id) && picked.length < limit) picked.push(product);
  }

  const categories = new Set(picked.map((product) => product.category));

  if (!picked.some((product) => availableCount(product) > 1)) {
    const multi = products.find((product) => availableCount(product) > 1 && !has(product.id));
    if (multi) {
      picked.push(multi);
      categories.add(multi.category);
    }
  }

  for (const product of products) {
    if (picked.length >= limit) break;
    if (has(product.id) || categories.has(product.category)) continue;
    picked.push(product);
    categories.add(product.category);
  }

  for (const product of products) {
    if (picked.length >= limit) break;
    if (!has(product.id)) picked.push(product);
  }

  return picked.slice(0, limit);
}

export default function SocialTemplatesPage() {
  const storeProducts = getStoreProducts();
  const showcase = pickShowcaseProducts(storeProducts, 6).map(createSocialProduct);
  const multiUnit = showcase.filter((product) => product.available > 1).length;
  const formatList = Object.values(SOCIAL_FORMATS);

  return (
    <div>
      <PageHeader
        eyebrow="Marketing / biblioteka"
        title="Szablony social"
        description="Gotowe układy graficzne i warianty tekstu do Facebooka, Instagrama, TikToka, Pinterest i Google. Każdy podgląd powstaje na bazie realnego egzemplarza z magazynu, a nie wymyślonego produktu."
        actions={
          <>
            <Link
              href="/panel/marketing"
              className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}
            >
              <ArrowLeft className="size-3.5" />
              Wróć do marketingu
            </Link>
            <Link
              href="/panel/marketing"
              className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}
            >
              <Megaphone className="size-3.5" />
              Generator AI
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Fact label="Produkty w podglądzie" value={`${showcase.length}`} note={`z ${storeProducts.length} dostępnych w sklepie`} />
        <Fact label="Szablony" value={`${SOCIAL_TEMPLATES.length}`} note="scenariuszy gotowych do użycia" />
        <Fact label="Formaty" value={`${formatList.length}`} note={formatList.map((format) => format.short).join(" · ")} />
        <Fact label="Wielosztukowe" value={`${multiUnit}`} note="m.in. wtryskiwacz — 4 osobne egzemplarze" />
      </div>

      <TemplateGallery products={showcase} />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Jak używać"
          subtitle="Cztery kroki od magazynu do publikacji"
          action={<Badge tone="neutral">bez auto-publish</Badge>}
        >
          <ol className="space-y-3">
            <Step
              number="01"
              title="Wybierz produkt z magazynu"
              text="Lista pokazuje wyłącznie aktywne produkty dostępne w sklepie. Cena, OEM, stan i liczba sztuk pochodzą z bazy — nie przepisuj ich ręcznie."
            />
            <Step
              number="02"
              title="Dopasuj format i kanał"
              text="Kwadrat pod feed, pion pod Instagram i Pinterest, story pod relacje i TikToka, poziom 1.91:1 pod Meta Ads i Google. Kanał zmienia wariant captionu."
            />
            <Step
              number="03"
              title="Skopiuj caption albo pobierz SVG"
              text="„Kopiuj caption” wrzuca do schowka treść, CTA i hashtagi. „Pobierz SVG” generuje prawdziwy plik z osadzoną wizualizacją produktu — gotowy do dalszej edycji w Figmie lub konwersji do PNG."
            />
            <Step
              number="04"
              title="Sprawdź dane przed publikacją"
              text="Cena, numer OEM i dostępność zmieniają się niezależnie od grafiki. Po sprzedaży ostatniej sztuki wycofaj post lub zaktualizuj go o brak dostępności."
            />
          </ol>
        </Panel>

        <Panel
          title="Zasady"
          subtitle="Czego biblioteka pilnuje automatycznie"
          action={<Badge tone="success">guardrails</Badge>}
        >
          <ul className="space-y-3">
            <Rule
              icon={<Ban className="size-3.5" />}
              title="Nie publikuj 250 identycznych postów"
              text="Limit Marketing AI to 3 posty dziennie. Jeden egzemplarz to jedna historia — powtarzalność psuje zasięg i zaufanie."
            />
            <Rule
              icon={<Fingerprint className="size-3.5" />}
              title="OEM tylko po weryfikacji"
              text="„OEM zweryfikowany” pojawia się wyłącznie wtedy, gdy produkt ma ai.oemVerified. W przeciwnym razie treść mówi „OEM do weryfikacji”."
            />
            <Rule
              icon={<ShieldCheck className="size-3.5" />}
              title="Bez wymyślania zgodności"
              text="Lista dopasowań pochodzi z pola fitment konkretnego produktu. Nie dopisujemy modeli, roczników ani wersji silnika „na wyczucie”."
            />
            <Rule
              icon={<BadgeCheck className="size-3.5" />}
              title="Tylko to, co jest w danych"
              text="Gwarancja pokazuje się tylko przy warrantyDays > 0. Darmowa dostawa — tylko przy cenie od 299 zł. Stan jest zawsze A/B/C, nigdy „idealny”."
            />
            <Rule
              icon={<Copy className="size-3.5" />}
              title="CTA prowadzi do karty produktu"
              text="Każdy wariant kończy się adresem czesci-kruszwica.pl. Social ma prowadzić do opisu egzemplarza, a nie zastępować go skrótem."
            />
          </ul>
        </Panel>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/60 px-4 py-3">
        <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-steel">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-accent" />
          Podglądy korzystają wyłącznie z lokalnych wizualizacji <span className="font-mono">/products/*.svg</span>. Żadne
          zdjęcia zewnętrzne nie są pobierane.
        </p>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-steel-light">
          <span className="inline-flex items-center gap-1">
            <Layers className="size-3" />
            {SOCIAL_TEMPLATES.length} szablonów
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="size-3" />
            eksport SVG
          </span>
          <span className="inline-flex items-center gap-1">
            <Phone className="size-3" />
            +48 52 351 22 10
          </span>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl border border-ink/8 bg-white/75 px-3 py-2.5">
      <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.13em] text-steel">{label}</p>
      <p className="mt-1 truncate font-display text-[15px] font-semibold leading-none tracking-[-0.02em]">{value}</p>
      <p className="mt-1 truncate text-[9.5px] text-steel">{note}</p>
    </div>
  );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink font-mono text-[9px] font-bold text-paper">
        {number}
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-steel">{text}</p>
      </div>
    </li>
  );
}

function Rule({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-paper-2 text-accent-dark">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-steel">{text}</p>
      </div>
    </li>
  );
}
