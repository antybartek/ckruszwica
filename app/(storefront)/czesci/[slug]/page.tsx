import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Info,
  MapPin,
  Phone,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { availableCount, availableUnits, getProductBySlug, getRelatedProducts } from "@/lib/db";
import { CATEGORY_MAP, CONDITION_LABEL, GRADE_LABEL } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { AddToCart } from "@/components/storefront/add-to-cart";
import { ProductCard } from "@/components/storefront/product-card";
import { SITE_URL, STORE } from "@/components/storefront/site";
import { formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || product.status !== "active" || !product.channels.store) {
    return { title: "Część nie znaleziona" };
  }
  const title = `${product.shortTitle} — OEM ${product.oem}`;
  return {
    title,
    description: product.seo.description,
    alternates: { canonical: `/czesci/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description: product.seo.description,
      images: [{ url: product.images[0], alt: `${product.title} — wizualizacja` }],
    },
    keywords: product.seo.keywords,
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product || product.status !== "active" || !product.channels.store) notFound();

  const available = availableCount(product);
  const units = availableUnits(product);
  const related = getRelatedProducts(product, 4);
  const category = CATEGORY_MAP[product.category];
  const savings = product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : null;
  const savingsValue = product.compareAtPrice ? product.compareAtPrice - product.price : null;
  const paragraphs = product.description.split("\n\n").filter(Boolean);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/czesci/${product.slug}#product`,
    name: product.title,
    sku: product.sku,
    mpn: product.oem,
    description: product.seo.description,
    image: [`${SITE_URL}${product.images[0]}`],
    category: category.label,
    brand: { "@type": "Brand", name: product.partBrand },
    itemCondition: product.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/czesci/${product.slug}`,
      priceCurrency: "PLN",
      price: product.price,
      availability: available > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: product.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
      seller: { "@type": "AutoPartsStore", name: STORE.name },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Strona główna", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Części", item: `${SITE_URL}/czesci` },
      {
        "@type": "ListItem",
        position: 3,
        name: category.label,
        item: `${SITE_URL}/czesci?category=${category.key}`,
      },
      { "@type": "ListItem", position: 4, name: product.shortTitle, item: `${SITE_URL}/czesci/${product.slug}` },
    ],
  };

  return (
    <div className="bg-paper pb-20">
      <div className="container-x pt-5">
        <nav
          aria-label="Ścieżka nawigacji"
          className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-steel"
        >
          <Link href="/" className="transition-colors hover:text-ink">
            Strona główna
          </Link>
          <ChevronRight className="size-3 shrink-0" aria-hidden="true" />
          <Link href="/czesci" className="transition-colors hover:text-ink">
            Części
          </Link>
          <ChevronRight className="size-3 shrink-0" aria-hidden="true" />
          <Link href={`/czesci?category=${category.key}`} className="transition-colors hover:text-ink">
            {category.label}
          </Link>
          <ChevronRight className="size-3 shrink-0" aria-hidden="true" />
          <span className="max-w-[220px] truncate text-ink">{product.shortTitle}</span>
        </nav>
      </div>

      <div className="container-x mt-7">
        {available === 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber/25 bg-amber-soft/70 px-4 py-3 text-[12px] text-amber">
            <p className="flex items-center gap-2">
              <Info className="size-4 shrink-0" aria-hidden="true" />
              Ten egzemplarz jest chwilowo niedostępny. Pokażemy podobne części albo sprawdzimy dostępność na zamówienie.
            </p>
            <Link href="/kontakt" className="font-semibold underline underline-offset-4">
              Zapytaj o podobną
            </Link>
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[1.04fr_.96fr] lg:gap-12">
          <div>
            <div className="relative overflow-hidden rounded-3xl border border-ink/10">
              <div className="studio relative aspect-[4/3]">
                <div className="grid-lines-dark absolute inset-0 opacity-40" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0]}
                  alt={`${product.title} — wizualizacja poglądowa`}
                  fetchPriority="high"
                  className="relative h-full w-full object-contain p-5 sm:p-8"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <Badge tone={product.conditionGrade === "A" ? "success" : product.conditionGrade === "B" ? "warning" : "neutral"} dot>
                    {GRADE_LABEL[product.conditionGrade]}
                  </Badge>
                  {product.side && <Badge tone="paper">Strona: {product.side}</Badge>}
                </div>
                <span className="absolute bottom-4 right-4 font-mono text-[8px] uppercase tracking-[0.14em] text-ink/35">
                  Wizualizacja poglądowa
                </span>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-snug text-steel">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              To wizualizacja poglądowa kategorii. Sprzedajemy konkretny egzemplarz — jego numer, stan i ślady
              użytkowania znajdziesz w raporcie poniżej.
            </p>

          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="u-label text-steel">{category.label}</span>
              <span className="text-steel-light" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">{product.sku}</span>
              {product.ai.oemVerified && (
                <Badge tone="success" className="ml-auto" dot>
                  OEM zweryfikowany
                </Badge>
              )}
            </div>

            <h1 className="mt-4 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-ink/8 py-3">
              <div>
                <p className="u-label text-steel">Numer OEM</p>
                <p className="mt-1 font-mono text-[15px] font-semibold tracking-[0.02em] text-ink">{product.oem}</p>
              </div>
              {product.oemAlt.length > 0 && (
                <div className="min-w-0">
                  <p className="u-label text-steel">Numery zamienne</p>
                  <p className="mt-1 truncate font-mono text-[11px] text-steel">{product.oemAlt.join(" · ")}</p>
                </div>
              )}
              <div className="ml-auto text-right">
                <p className="u-label text-steel">Dawca</p>
                <p className="mt-1 text-[11.5px] font-semibold text-ink">
                  {product.donor ? `${product.donor.make} ${product.donor.model}` : product.partBrand}
                </p>
              </div>
            </div>

            <p className="mt-5 text-[13px] leading-relaxed text-steel">{product.shortDescription}</p>

            <div className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-2">
              <p className="font-display text-[clamp(2.2rem,4.5vw,3rem)] font-semibold leading-none tracking-[-0.05em]">
                {formatPLN(product.price)}
              </p>
              {product.compareAtPrice && (
                <div className="pb-1">
                  <p className="text-[12px] text-steel">
                    zamiast <span className="line-through">{formatPLN(product.compareAtPrice)}</span>
                  </p>
                  {savings !== null && savingsValue !== null && (
                    <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-accent-dark">
                      −{savings}% • oszczędzasz {formatPLN(savingsValue)}
                    </p>
                  )}
                </div>
              )}
              <div className="ml-auto pb-1 text-right">
                {available > 0 ? (
                  <p className="flex items-center justify-end gap-1.5 text-[11.5px] font-semibold text-moss">
                    <span className="size-1.5 rounded-full bg-moss" aria-hidden="true" />
                    {available === 1 ? "Dostępna" : "Dostępne"}: {available} szt.
                  </p>
                ) : (
                  <p className="flex items-center justify-end gap-1.5 text-[11.5px] font-semibold text-amber">
                    <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
                    Chwilowo niedostępna
                  </p>
                )}
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">cena brutto</p>
              </div>
            </div>

            <div className="mt-6">
              {available > 0 ? (
                <AddToCart
                  item={{
                    productId: product.id,
                    slug: product.slug,
                    title: product.shortTitle,
                    price: product.price,
                    image: product.images[0],
                    sku: product.sku,
                    oem: product.oem,
                  }}
                  maxQty={available}
                  withQuantity
                />
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Link href="/kontakt" className={buttonStyles({ size: "lg" })}>
                    Zapytaj o dostępność
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <a href={STORE.phoneHref} className={buttonStyles({ variant: "outline", size: "lg" })}>
                    <Phone className="size-4" aria-hidden="true" />
                    {STORE.phone}
                  </a>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { icon: Truck, label: "Wysyłka 24 h", text: "InPost / DPD / DHL" },
                { icon: ShieldCheck, label: "Gwarancja", text: `${Math.round(product.warrantyDays / 30)} miesięcy` },
                { icon: MapPin, label: "Odbiór", text: `Kruszwica, ${STORE.street}` },
                { icon: RotateCcw, label: "Zwrot", text: "14 dni na decyzję" },
              ].map(({ icon: Icon, label, text }) => (
                <div key={label} className="rounded-xl border border-ink/8 bg-white/65 p-3">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  <p className="mt-2 text-[11px] font-semibold leading-tight">{label}</p>
                  <p className="mt-0.5 text-[9.5px] leading-snug text-steel">{text}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-ink/10 bg-white/65 p-4">
              <div className="flex items-center gap-2">
                <ScanLine className="size-4 text-accent" aria-hidden="true" />
                <p className="text-[12px] font-semibold">Zanim zapłacisz — sprawdź numer</p>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-steel">
                Dopasowanie potwierdzamy numerem OEM, nie tylko modelem auta. Jeśli nie masz pewności — zadzwoń,
                sprawdzimy numer przy Tobie.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={STORE.phoneHref}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[11px] font-semibold text-paper"
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  {STORE.phone}
                </a>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/12 px-3.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-steel">
                  pon.–pt. 8–17
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report */}
      <div className="container-x mt-10">
        <div className="rounded-3xl border border-ink/10 bg-white/70 p-5 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 pb-4">
            <div>
              <p className="u-eyebrow flex items-center gap-2.5 text-steel">
                <span className="inline-block h-px w-6 bg-accent" aria-hidden="true" />
                Raport egzemplarza
              </p>
              <h2 className="mt-2 font-display text-[22px] font-semibold tracking-[-0.035em]">Co dokładnie kupujesz</h2>
            </div>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
              Nr egz.: {units.map((unit) => unit.code).join(" · ") || "—"}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Stan", value: GRADE_LABEL[product.conditionGrade] },
              { label: "Rodzaj", value: CONDITION_LABEL[product.condition] ?? "Używana" },
              { label: "Strona", value: product.side ?? "—" },
              { label: "Kolor", value: product.color ?? "—" },
              { label: "Lokalizacja", value: product.location },
              { label: "Dostępność", value: available > 0 ? `${available} szt.` : "sprzedana" },
            ].map((row) => (
              <div key={row.label}>
                <dt className="u-label text-steel">{row.label}</dt>
                <dd className="mt-1.5 text-[12.5px] font-semibold leading-tight">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-xl bg-paper-2/70 px-4 py-3.5">
            <p className="u-label text-steel">Uwagi o stanie</p>
            {product.damageNotes.length > 0 ? (
              <ul className="mt-2 space-y-1.5">
                {product.damageNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2 text-[11.5px] leading-snug text-ink/80">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    {note}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[11.5px] text-steel">Brak uwag — egzemplarz kompletny i gotowy do montażu.</p>
            )}
          </div>
        </div>
      </div>

      {/* Fitment */}
      <div className="container-x mt-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.04em]">Kompatybilność</h2>
            <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-steel">
              Wersje, z którymi ta część była montowana fabrycznie. Tabela ma charakter informacyjny — przed zakupem
              potwierdź numer OEM lub zadzwoń.
            </p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="bg-paper-2/80">
                      {["Marka", "Model", "Lata", "Silnik"].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-4 py-2.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-steel"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/6 bg-white/60">
                    {product.fitment.map((fitment, index) => (
                      <tr key={`${fitment.model}-${index}`} className="text-[12px]">
                        <td className="px-4 py-2.5 font-semibold">{fitment.make}</td>
                        <td className="px-4 py-2.5">{fitment.model}</td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-steel">{fitment.years}</td>
                        <td className="px-4 py-2.5 text-steel">{fitment.engine ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-2.5 flex items-start gap-2 text-[10px] leading-snug text-steel">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Dopasowanie może zależeć od wyposażenia, roku produkcji i wersji rynku. Jeśli część nie pasuje, masz
              14 dni na zwrot — szczegóły znajdziesz w dziale dostawa i zwroty.
            </p>
            <div className="mt-6 rounded-2xl border border-ink/10 bg-white/65 p-4">
              <p className="text-[12px] font-semibold">Nie masz pewności?</p>
              <p className="mt-1 text-[11px] leading-relaxed text-steel">
                Podaj nam VIN albo numer OEM — sprawdzimy dopasowanie w katalogu producenta. Robimy to codziennie,
                bez opłat.
              </p>
              <a
                href={STORE.phoneHref}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[11px] font-semibold text-paper"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                {STORE.phone}
              </a>
            </div>
          </div>

          <aside>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.04em]">Specyfikacja</h2>
            <dl className="mt-4 divide-y divide-ink/8 rounded-2xl border border-ink/10 bg-white/60">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <dt className="text-[10.5px] uppercase tracking-[0.04em] text-steel">{spec.label}</dt>
                  <dd className="text-right text-[11.5px] font-medium leading-snug">{spec.value}</dd>
                </div>
              ))}
              {product.donor && (
                <div className="flex items-start justify-between gap-4 px-4 py-2.5">
                  <dt className="text-[10.5px] uppercase tracking-[0.04em] text-steel">Dawca</dt>
                  <dd className="text-right text-[11.5px] font-medium leading-snug">
                    {product.donor.make} {product.donor.model} ({product.donor.years})
                  </dd>
                </div>
              )}
            </dl>
            {product.donor?.vin && (
              <p className="mt-2 px-1 font-mono text-[9px] uppercase tracking-[0.1em] text-steel">
                VIN dawcy: {product.donor.vin.slice(0, 8)}••••••
              </p>
            )}
          </aside>
        </div>
      </div>

      {/* Description & why */}
      <div className="container-x mt-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <div>
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.04em]">Opis części</h2>
            <div className="mt-4 space-y-4">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="max-w-2xl text-[13px] leading-[1.8] text-ink/80">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
            <p className="u-eyebrow text-steel">Dlaczego ta część</p>
            <div className="mt-4 space-y-4">
              {[
                {
                  icon: ScanLine,
                  title: "Numer OEM sprawdzony",
                  text: product.ai.oemVerified
                    ? `Numer ${product.oem} potwierdzony w katalogu producenta.`
                    : "Numer do potwierdzenia — zadzwoń przed zakupem.",
                },
                {
                  icon: ShieldCheck,
                  title: "Gwarancja rozruchowa",
                  text: `${Math.round(product.warrantyDays / 30)} miesięcy na działanie części. Bez drobnego druku.`,
                },
                {
                  icon: Check,
                  title: "Jeden egzemplarz, jeden opis",
                  text: `Sprzedajemy dokładnie ten numer: ${units.map((unit) => unit.code).join(", ") || "—"}.`,
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-ink">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold leading-tight">{title}</p>
                    <p className="mt-1 text-[10.5px] leading-snug text-steel">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="container-x mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-8">
            <div>
              <p className="u-eyebrow text-steel">Podobne egzemplarze</p>
              <h2 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.04em]">Może zainteresuje Cię też</h2>
            </div>
            <Link href="/czesci" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-steel hover:text-ink">
              Cały katalog
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
    </div>
  );
}
