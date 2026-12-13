import type { Metadata } from "next";
import Link from "next/link";
import { Filter, Plus, X } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { CATEGORIES, CATEGORY_MAP, STATUS_LABEL } from "@/lib/catalog";
import { availableCount, getDb, reservedCount } from "@/lib/db";
import { matchesQuery } from "@/lib/search";
import type { CategoryKey, ProductStatus } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/ui";
import { ProductTable, type ProductRow } from "@/components/dashboard/products/product-table";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produkty",
  description: "Lista produktów, dostępność magazynowa, kanały publikacji i statusy AI.",
};

const PAGE_SIZE = 50;

const STATUS_VALUES: ProductStatus[] = ["draft", "review", "active", "sold", "archived"];
const CHANNEL_VALUES = ["store", "allegro", "social"] as const;
type ChannelValue = (typeof CHANNEL_VALUES)[number];
const SORT_VALUES = ["newest", "price-asc", "price-desc", "stock"] as const;
type SortValue = (typeof SORT_VALUES)[number];

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseStatus(value: string | undefined): ProductStatus | "all" {
  return value && STATUS_VALUES.includes(value as ProductStatus) ? (value as ProductStatus) : "all";
}

function parseCategory(value: string | undefined): CategoryKey | "all" {
  return value && CATEGORIES.some((category) => category.key === value) ? (value as CategoryKey) : "all";
}

function parseChannel(value: string | undefined): ChannelValue | "all" {
  return value && CHANNEL_VALUES.includes(value as ChannelValue) ? (value as ChannelValue) : "all";
}

function parseSort(value: string | undefined): SortValue {
  return value && SORT_VALUES.includes(value as SortValue) ? (value as SortValue) : "newest";
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = (first(params.q) ?? "").trim().slice(0, 80);
  const status = parseStatus(first(params.status));
  const category = parseCategory(first(params.category));
  const channel = parseChannel(first(params.channel));
  const sort = parseSort(first(params.sort));

  const db = getDb();

  let filtered = db.products.filter((product) => (q ? matchesQuery(product, q) : true));
  if (status !== "all") filtered = filtered.filter((product) => product.status === status);
  if (category !== "all") filtered = filtered.filter((product) => product.category === category);
  if (channel !== "all") filtered = filtered.filter((product) => product.channels[channel]);

  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "stock":
        return availableCount(b) - availableCount(a) || b.stats.views - a.stats.views;
      default:
        return +new Date(b.createdAt) - +new Date(a.createdAt);
    }
  });

  const shown = filtered.slice(0, PAGE_SIZE);
  const rows: ProductRow[] = shown.map((product) => ({
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    shortTitle: product.shortTitle,
    oem: product.oem,
    categoryLabel: CATEGORY_MAP[product.category].label,
    donorLabel: product.donor ? `${product.donor.make} ${product.donor.model}` : "—",
    grade: product.conditionGrade,
    available: availableCount(product),
    reserved: reservedCount(product),
    price: product.price,
    channels: product.channels,
    aiState: product.ai.state,
    aiConfidence: product.ai.confidence,
    status: product.status,
    image: product.images[0] ?? CATEGORY_MAP[product.category].art,
  }));

  const totalUnits = db.products.reduce((sum, product) => sum + availableCount(product), 0);
  const reviewCount = db.products.filter((product) => product.status === "review").length;

  const hrefFor = (overrides: Partial<Record<"q" | "status" | "category" | "channel" | "sort", string | undefined>>) => {
    const next = new URLSearchParams();
    const values = { q, status, category, channel, sort, ...overrides };
    if (values.q) next.set("q", values.q);
    if (values.status && values.status !== "all") next.set("status", values.status);
    if (values.category && values.category !== "all") next.set("category", values.category);
    if (values.channel && values.channel !== "all") next.set("channel", values.channel);
    if (values.sort && values.sort !== "newest") next.set("sort", values.sort);
    const query = next.toString();
    return query ? `/panel/produkty?${query}` : "/panel/produkty";
  };

  const chips: { label: string; href: string; key: string }[] = [];
  if (q) chips.push({ key: "q", label: `Szukaj: „${q}”`, href: hrefFor({ q: undefined }) });
  if (status !== "all") chips.push({ key: "status", label: `Status: ${STATUS_LABEL[status]}`, href: hrefFor({ status: undefined }) });
  if (category !== "all")
    chips.push({ key: "category", label: `Kategoria: ${CATEGORY_MAP[category].label}`, href: hrefFor({ category: undefined }) });
  if (channel !== "all")
    chips.push({
      key: "channel",
      label: `Kanał: ${channel === "store" ? "Sklep" : channel === "allegro" ? "Allegro" : "Social media"}`,
      href: hrefFor({ channel: undefined }),
    });
  if (sort !== "newest") {
    const sortLabel = SORT_VALUES.includes(sort)
      ? { newest: "Najnowsze", "price-asc": "Cena rosnąco", "price-desc": "Cena malejąco", stock: "Dostępność" }[sort]
      : sort;
    chips.push({ key: "sort", label: `Sortowanie: ${sortLabel}`, href: hrefFor({ sort: undefined }) });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Katalog i magazyn"
        title="Produkty"
        description={`${filtered.length} z ${db.products.length} produktów · ${totalUnits} dostępnych egzemplarzy · ${reviewCount} do weryfikacji. Dostępność liczona z egzemplarzy magazynowych, nie z pola opisu.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/panel/magazyn" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5 px-3.5 text-[12px]" })}>
              Magazyn
            </Link>
            <Link href="/panel/produkty/nowy" className={buttonStyles({ size: "sm", className: "h-9 gap-1.5 px-4 text-[12px]" })}>
              <Plus className="size-3.5" />
              Dodaj produkt
            </Link>
          </div>
        }
      />

      <form
        action="/panel/produkty"
        method="get"
        className="rounded-2xl border border-ink/8 bg-white/80 p-3 sm:p-4"
        aria-label="Filtry produktów"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))_auto]">
          <div className="col-span-2 lg:col-span-1">
            <label htmlFor="products-q" className="u-label mb-1 block text-[8.5px] text-steel-light">
              Szukaj
            </label>
            <Input id="products-q" name="q" defaultValue={q} placeholder="Tytuł, SKU, OEM, dawca…" className="h-10 text-[12.5px]" />
          </div>
          <div>
            <label htmlFor="products-status" className="u-label mb-1 block text-[8.5px] text-steel-light">
              Status
            </label>
            <Select id="products-status" name="status" defaultValue={status} className="h-10 text-[12.5px]">
              <option value="all">Wszystkie</option>
              {STATUS_VALUES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABEL[value]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="products-category" className="u-label mb-1 block text-[8.5px] text-steel-light">
              Kategoria
            </label>
            <Select id="products-category" name="category" defaultValue={category} className="h-10 text-[12.5px]">
              <option value="all">Wszystkie</option>
              {CATEGORIES.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="products-channel" className="u-label mb-1 block text-[8.5px] text-steel-light">
              Kanał
            </label>
            <Select id="products-channel" name="channel" defaultValue={channel} className="h-10 text-[12.5px]">
              <option value="all">Wszystkie</option>
              <option value="store">Sklep</option>
              <option value="allegro">Allegro</option>
              <option value="social">Social media</option>
            </Select>
          </div>
          <div>
            <label htmlFor="products-sort" className="u-label mb-1 block text-[8.5px] text-steel-light">
              Sortowanie
            </label>
            <Select id="products-sort" name="sort" defaultValue={sort} className="h-10 text-[12.5px]">
              <option value="newest">Najnowsze</option>
              <option value="price-asc">Cena rosnąco</option>
              <option value="price-desc">Cena malejąco</option>
              <option value="stock">Dostępność</option>
            </Select>
          </div>
          <div className="col-span-2 flex items-end gap-2 lg:col-span-1">
            <button type="submit" className={buttonStyles({ variant: "dark", size: "sm", className: "h-10 flex-1 gap-1.5 px-3.5 text-[12px]" })}>
              <Filter className="size-3.5" />
              Filtruj
            </button>
            <Link
              href="/panel/produkty"
              className={buttonStyles({ variant: "ghost", size: "sm", className: "h-10 px-3 text-[12px]" })}
              aria-label="Wyczyść filtry"
            >
              Wyczyść
            </Link>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-ink/6 pt-3">
            <span className="u-label mr-1 text-[8.5px] text-steel-light">Aktywne filtry</span>
            {chips.map((chip) => (
              <Link
                key={chip.key}
                href={chip.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-paper-2/60 px-2.5 py-1 text-[10.5px] font-medium text-ink transition-colors hover:border-ink/25 hover:bg-paper-2"
              >
                {chip.label}
                <X className="size-3 text-steel" />
              </Link>
            ))}
            <Link href="/panel/produkty" className="ml-1 text-[10.5px] font-semibold text-steel underline-offset-2 hover:text-ink hover:underline">
              Wyczyść wszystko
            </Link>
          </div>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-[11px] text-steel">
          Pokazano <span className="font-semibold text-ink">{rows.length}</span> z {filtered.length}
          {filtered.length > PAGE_SIZE && ` (limit ${PAGE_SIZE} na stronę)`}
          <span className="text-steel-light"> · sortowanie: {sort === "newest" ? "najnowsze" : sort === "stock" ? "dostępność" : sort === "price-asc" ? "cena rosnąco" : "cena malejąco"}</span>
        </p>
        <p className="text-[10px] text-steel-light">Ceny netto jak w panelu · dostępność z egzemplarzy magazynowych</p>
      </div>

      <ProductTable rows={rows} categoryLabel={category !== "all" ? CATEGORY_MAP[category].label : undefined} />
    </div>
  );
}
