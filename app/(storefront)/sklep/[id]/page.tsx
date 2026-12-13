import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, PackageSearch } from "lucide-react";
import { getShoperProduct, loadShoperMeta } from "@/lib/shoper/catalog";
import { formatPLN } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getShoperProduct(id);
  if (!product) return { title: "Produkt nie znaleziony" };
  return {
    title: `${product.name} — ${formatPLN(product.price)}`,
    description: product.desc.slice(0, 160),
  };
}

export default async function ShoperProductPage({ params }: PageProps) {
  const { id } = await params;
  const product = getShoperProduct(id);
  if (!product) notFound();

  const meta = loadShoperMeta();
  const categoryNames = (meta?.categories ?? [])
    .filter((category) => product.categories.includes(category.id))
    .map((category) => category.name);
  const attributes = Object.entries(product.attrs).filter(([, value]) => value);

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-24 pt-10">
      <Link href="/sklep" className="inline-flex items-center gap-1.5 text-[12px] text-steel hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Wróć do katalogu
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[1.05fr_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink/8 bg-ink/[0.04]">
          {product.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.img} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-steel-light">
              <PackageSearch className="h-12 w-12" aria-hidden="true" />
            </div>
          )}
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-steel">
            {categoryNames[0] ?? "Katalog Shoper"}
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-semibold text-ink">{formatPLN(product.price)}</span>
            <span
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
                product.stock > 0 ? "bg-emerald-600/10 text-emerald-700" : "bg-ink/8 text-steel"
              }`}
            >
              {product.stock > 0 ? `${product.stock} szt. dostępne` : "niedostępny"}
            </span>
          </div>

          <dl className="mt-6 divide-y divide-ink/8 rounded-2xl border border-ink/8 bg-white/70">
            {product.code && (
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-[12px] text-steel">Kod / SKU</dt>
                <dd className="font-mono text-[12px] text-ink">{product.code}</dd>
              </div>
            )}
            {product.ean && (
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-[12px] text-steel">EAN</dt>
                <dd className="font-mono text-[12px] text-ink">{product.ean}</dd>
              </div>
            )}
            {product.producer && (
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-[12px] text-steel">Producent</dt>
                <dd className="text-[12px] text-ink">{product.producer}</dd>
              </div>
            )}
            {attributes.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-[12px] text-steel">{name}</dt>
                <dd className="text-right text-[12px] text-ink">{value}</dd>
              </div>
            ))}
          </dl>

          {product.url && (
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink underline-offset-4 hover:underline"
            >
              Zobacz w sklepie Shoper <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {product.desc && (
        <section className="mt-10 max-w-3xl">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-steel">Opis</h2>
          <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/85">{product.desc}</p>
        </section>
      )}
    </main>
  );
}
