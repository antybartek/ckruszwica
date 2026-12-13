import type { CSSProperties } from "react";
import {
  ArrowRight,
  Check,
  Menu,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { DEMO_PRODUCTS, type StoreSections, type StoreTheme, type ThemeFont, type ThemeProduct, type ThemeTokens } from "@/lib/platform/templates";
import { cn, formatPLN } from "@/lib/utils";

type Vars = CSSProperties & Record<`--sp-${string}`, string>;

const FONT_STACK: Record<ThemeFont, string> = {
  display: '"Bricolage Grotesque Variable", "Instrument Sans Variable", sans-serif',
  sans: '"Instrument Sans Variable", sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, monospace',
  sora: '"Sora Variable", sans-serif',
  manrope: '"Manrope Variable", sans-serif',
};

/** Skaluje się razem z kontenerem, ale nie schodzi poniżej czytelnego minimum. */
const f = (cqw: number, min: number) => `max(${min}px, ${cqw}cqw)`;
const pad = (cqw: number, min: number) => `max(${min}px, ${cqw}cqw)`;

const CARD_STYLE: Record<ThemeTokens["card"], CSSProperties> = {
  flat: { background: "var(--sp-surface)", border: "1px solid transparent", boxShadow: "none" },
  outline: { background: "var(--sp-surface)", border: "1px solid var(--sp-line)", boxShadow: "none" },
  shadow: { background: "var(--sp-surface)", border: "1px solid var(--sp-line)", boxShadow: "0 18px 42px -28px rgba(11,14,18,.45)" },
};

export interface StorePreviewProps {
  theme: StoreTheme;
  device?: "desktop" | "mobile";
  sections?: StoreSections;
  chrome?: boolean;
  className?: string;
  tokens?: ThemeTokens;
  content?: StoreTheme["content"];
}

export function StorePreview({
  theme,
  device = "desktop",
  sections,
  chrome = false,
  className,
  tokens: tokensOverride,
  content: contentOverride,
}: StorePreviewProps) {
  const tokens = tokensOverride ?? theme.tokens;
  const content = contentOverride ?? theme.content;
  const mobile = device === "mobile";
  const visible = sections ?? { trust: true, categories: true, reviews: true, newsletter: true };
  const compact = tokens.density === "compact";
  const layout = tokens.layout ?? "classic";

  const vars: Vars = {
    "--sp-bg": tokens.bg,
    "--sp-surface": tokens.surface,
    "--sp-ink": tokens.ink,
    "--sp-muted": tokens.muted,
    "--sp-line": tokens.line,
    "--sp-accent": tokens.accent,
    "--sp-accent-ink": tokens.accentInk,
    "--sp-soft": tokens.soft,
    "--sp-radius": `${tokens.radius}px`,
    containerType: "inline-size",
    backgroundColor: tokens.bg,
    color: tokens.ink,
    fontFamily: FONT_STACK[tokens.font],
  };

  return (
    <div className={cn("relative w-full overflow-hidden", className)} style={vars} data-store-theme={theme.id}>
      {chrome && <BrowserChrome storeName={content.storeName} dark={theme.family === "dark"} />}
      <PreviewHeader content={content} tokens={tokens} mobile={mobile} layout={layout} />
      {layout === "classic" && (
        <>
          <Hero content={content} tokens={tokens} mobile={mobile} />
          {visible.trust && <TrustStrip items={content.trust} tokens={tokens} mobile={mobile} />}
          {visible.categories && <CategoryStrip tokens={tokens} mobile={mobile} />}
          <ProductSection tokens={tokens} mobile={mobile} compact={compact} />
          {visible.reviews && <ReviewSection tokens={tokens} mobile={mobile} />}
          {visible.newsletter && <Newsletter tokens={tokens} mobile={mobile} />}
        </>
      )}
      {layout === "editorial" && <EditorialLayout content={content} tokens={tokens} mobile={mobile} compact={compact} />}
      {layout === "catalog" && <CatalogLayout content={content} tokens={tokens} mobile={mobile} visible={visible} />}
      {layout === "marketplace" && <MarketplaceLayout content={content} tokens={tokens} mobile={mobile} visible={visible} />}
      {layout === "boutique" && <BoutiqueLayout content={content} tokens={tokens} mobile={mobile} visible={visible} compact={compact} />}
      <PreviewFooter content={content} tokens={tokens} mobile={mobile} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rama przeglądarki                                                         */
/* -------------------------------------------------------------------------- */

function BrowserChrome({ storeName, dark }: { storeName: string; dark: boolean }) {
  return (
    <div
      className="flex h-8 items-center gap-2 border-b px-3"
      style={{
        backgroundColor: dark ? "#171d24" : "#EAE5DA",
        borderColor: dark ? "rgba(255,255,255,.08)" : "#D8D1C3",
      }}
    >
      <span className="flex gap-1" aria-hidden="true">
        <span className="size-2 rounded-full bg-[#ff5f57]" />
        <span className="size-2 rounded-full bg-[#febc2e]" />
        <span className="size-2 rounded-full bg-[#28c840]" />
      </span>
      <span
        className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[8px] uppercase tracking-[0.08em]"
        style={{ backgroundColor: dark ? "rgba(255,255,255,.06)" : "#F7F4EC", color: dark ? "rgba(255,255,255,.45)" : "#7A756A" }}
      >
        <ShieldCheck className="size-2.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{storeName.toLowerCase().replaceAll(" ", "-")}.partsflow.pl</span>
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Header                                                                    */
/* -------------------------------------------------------------------------- */

function PreviewHeader({
  content,
  tokens,
  mobile,
  layout,
}: {
  content: StoreTheme["content"];
  tokens: ThemeTokens;
  mobile: boolean;
  layout: ThemeTokens["layout"];
}) {
  const brand = (
    <div className="flex min-w-0 items-center" style={{ gap: pad(1.2, 6) }}>
      <span
        className="grid shrink-0 place-items-center font-semibold"
        style={{
          width: f(3.2, 24),
          height: f(3.2, 24),
          borderRadius: `${Math.min(tokens.radius, 8)}px`,
          backgroundColor: "var(--sp-accent)",
          color: "var(--sp-accent-ink)",
          fontSize: f(1.6, 12),
        }}
        aria-hidden="true"
      >
        {content.storeName.slice(0, 1)}
      </span>
      <span className="truncate font-semibold" style={{ fontSize: f(1.45, 12), letterSpacing: "-0.02em" }}>
        {content.storeName}
      </span>
    </div>
  );

  const nav = !mobile ? (
    <nav className="hidden min-w-0 items-center md:flex" style={{ gap: pad(1.5, 8) }} aria-label="Nawigacja sklepu (podgląd)">
      {content.nav.map((item) => (
        <span key={item} className="whitespace-nowrap" style={{ fontSize: f(1.15, 10), color: "var(--sp-muted)" }}>
          {item}
        </span>
      ))}
    </nav>
  ) : null;

  const cart = (
    <span
      className="grid shrink-0 place-items-center border"
      style={{
        width: f(3.1, 26),
        height: f(3.1, 26),
        borderRadius: `${Math.min(tokens.radius, 999)}px`,
        borderColor: "var(--sp-line)",
        color: "var(--sp-ink)",
      }}
      aria-hidden="true"
    >
      {mobile ? <Menu style={{ width: f(1.5, 12), height: f(1.5, 12) }} /> : <ShoppingBag style={{ width: f(1.4, 12), height: f(1.4, 12) }} />}
    </span>
  );

  const search = (wide = false) => (
    <span
      className="flex items-center border"
      style={{
        borderColor: "var(--sp-line)",
        backgroundColor: "var(--sp-surface)",
        borderRadius: `${Math.min(tokens.radius, 999)}px`,
        padding: `${pad(0.9, 5)} ${pad(1.4, 8)}`,
        gap: pad(0.8, 4),
        color: "var(--sp-muted)",
        fontSize: f(1.05, 9),
        width: wide ? "100%" : f(18, 120),
      }}
    >
      <Search style={{ width: f(1.2, 10), height: f(1.2, 10) }} aria-hidden="true" />
      Szukaj po OEM
    </span>
  );

  if (layout === "boutique") {
    return (
      <div
        className="border-b"
        style={{ borderColor: "var(--sp-line)", padding: mobile ? `${pad(4, 12)} ${pad(5, 16)}` : `${pad(2.6, 14)} ${pad(4, 20)}` }}
      >
        <div className="relative flex items-center justify-center">
          <span className="absolute left-0">{mobile ? cart : <span style={{ fontSize: f(1.05, 9), color: "var(--sp-muted)" }}>PL / PLN</span>}</span>
          {brand}
          <span className="absolute right-0">{!mobile && cart}</span>
        </div>
        {!mobile && (
          <nav className="mt-3 flex items-center justify-center" style={{ gap: pad(2.2, 12) }} aria-label="Nawigacja sklepu (podgląd)">
            {content.nav.map((item) => (
              <span key={item} style={{ fontSize: f(1.05, 9), color: "var(--sp-muted)", letterSpacing: "0.04em" }}>
                {item}
              </span>
            ))}
          </nav>
        )}
      </div>
    );
  }

  if (layout === "editorial") {
    return (
      <div className="border-b" style={{ borderColor: "var(--sp-line)" }}>
        <div
          className="flex items-center justify-between border-b font-mono uppercase"
          style={{
            borderColor: "var(--sp-line)",
            padding: `${pad(0.9, 6)} ${pad(4, 20)}`,
            color: "var(--sp-muted)",
            fontSize: f(0.7, 7.5),
            letterSpacing: "0.14em",
          }}
        >
          <span>{content.eyebrow}</span>
          <span>KATALOG / 2026</span>
        </div>
        <div className="flex items-center" style={{ padding: `${pad(2, 10)} ${pad(4, 20)}`, gap: pad(2.4, 10) }}>
          {brand}
          <span className="ml-2 flex-1">{nav}</span>
          <span className="font-mono uppercase" style={{ fontSize: f(0.8, 8), letterSpacing: "0.12em", color: "var(--sp-muted)" }}>
            INDEX 01
          </span>
          {cart}
        </div>
      </div>
    );
  }

  if (layout === "catalog") {
    return (
      <div
        className="flex items-center border-b"
        style={{ borderColor: "var(--sp-line)", padding: `${pad(2.2, 12)} ${pad(4, 20)}`, gap: pad(2, 10) }}
      >
        {brand}
        <div className="ml-4 flex-1">{!mobile && search(true)}</div>
        {cart}
      </div>
    );
  }

  if (layout === "marketplace") {
    return (
      <div className="border-b" style={{ borderColor: "var(--sp-line)" }}>
        <div className="flex items-center" style={{ padding: `${pad(2, 10)} ${pad(4, 20)}`, gap: pad(1.6, 8) }}>
          {brand}
          <span className="hidden font-mono uppercase md:inline" style={{ color: "var(--sp-muted)", fontSize: f(0.75, 7.5), letterSpacing: "0.1em" }}>
            Kruszwica
          </span>
          <div className="ml-2 flex-1">{!mobile && search(true)}</div>
          <span
            className="hidden items-center font-semibold md:inline-flex"
            style={{
              backgroundColor: "var(--sp-accent)",
              color: "var(--sp-accent-ink)",
              borderRadius: `${Math.min(tokens.radius, 999)}px`,
              padding: `${pad(0.8, 5)} ${pad(1.4, 9)}`,
              fontSize: f(1, 9),
            }}
          >
            + Sprzedaj
          </span>
          {cart}
        </div>
        {!mobile && (
          <div className="flex items-center border-t" style={{ borderColor: "var(--sp-line)", padding: `${pad(0.8, 5)} ${pad(4, 20)}`, gap: pad(1.8, 10) }}>
            {["Wszystkie", "Reflektory", "Silniki", "Zawieszenie", "Elektryka", "Inne"].map((item, index) => (
              <span key={item} style={{ fontSize: f(0.9, 8.5), color: index === 0 ? "var(--sp-ink)" : "var(--sp-muted)", fontWeight: index === 0 ? 600 : 400 }}>
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex items-center border-b"
      style={{
        borderColor: "var(--sp-line)",
        padding: mobile ? `${pad(4, 12)} ${pad(5, 16)}` : `${pad(2.2, 12)} ${pad(4, 20)}`,
        gap: pad(2.4, 10),
      }}
    >
      {brand}
      <span className="ml-2">{nav}</span>
      <div className="ml-auto flex items-center" style={{ gap: pad(1, 6) }}>
        {!mobile && search()}
        {cart}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero                                                                      */
/* -------------------------------------------------------------------------- */

function Hero({ content, tokens, mobile }: { content: StoreTheme["content"]; tokens: ThemeTokens; mobile: boolean }) {
  const eyebrow = (
    <p
      className="flex items-center font-mono font-semibold uppercase"
      style={{ fontSize: f(0.95, 9), letterSpacing: "0.18em", color: "var(--sp-accent)", gap: pad(0.8, 5) }}
    >
      <span className="inline-block h-px" style={{ width: f(2.6, 16), backgroundColor: "var(--sp-accent)" }} aria-hidden="true" />
      {content.eyebrow}
    </p>
  );

  const heading = (
    <h3
      className="font-semibold"
      style={{
        fontFamily: "inherit",
        fontSize: mobile ? f(9.4, 34) : f(5.8, 42),
        lineHeight: 0.96,
        letterSpacing: tokens.font === "mono" ? "-0.045em" : "-0.05em",
        marginTop: pad(1.6, 8),
        whiteSpace: "pre-line",
        textWrap: "balance",
      }}
    >
      {content.headline}
    </h3>
  );

  const copy = (
    <p style={{ color: "var(--sp-muted)", fontSize: mobile ? f(3.1, 12) : f(1.35, 11), lineHeight: 1.55, marginTop: pad(1.6, 8), maxWidth: "34em" }}>
      {content.sub}
    </p>
  );

  const actions = (
    <div className="flex flex-wrap items-center" style={{ gap: pad(1.2, 7), marginTop: pad(2.4, 12) }}>
      <span
        className="inline-flex items-center font-semibold"
        style={{
          backgroundColor: "var(--sp-accent)",
          color: "var(--sp-accent-ink)",
          borderRadius: `${Math.min(tokens.radius + 2, 999)}px`,
          padding: `${pad(1.15, 7)} ${pad(2.2, 12)}`,
          fontSize: f(1.2, 10.5),
          gap: pad(0.8, 4),
        }}
      >
        {content.cta}
        <ArrowRight style={{ width: f(1.2, 11), height: f(1.2, 11) }} aria-hidden="true" />
      </span>
      <span
        className="inline-flex items-center border font-semibold"
        style={{
          borderColor: "var(--sp-line)",
          color: "var(--sp-ink)",
          borderRadius: `${Math.min(tokens.radius + 2, 999)}px`,
          padding: `${pad(1.05, 6)} ${pad(2, 11)}`,
          fontSize: f(1.15, 10),
        }}
      >
        {content.secondaryCta}
      </span>
    </div>
  );

  if (tokens.hero === "cover") {
    return (
      <div className="relative overflow-hidden" style={{ borderBottom: "1px solid var(--sp-line)" }}>
        <img
          src={content.heroImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-y-0 right-0 h-full w-[62%] object-cover"
          style={{ opacity: 0.7, maskImage: "linear-gradient(90deg, transparent 0%, black 45%)", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 45%)" }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(90deg, var(--sp-bg) 22%, color-mix(in srgb, var(--sp-bg) 70%, transparent) 55%, transparent 100%)" }}
          aria-hidden="true"
        />
        <div className="relative" style={{ padding: mobile ? `${pad(7, 24)} ${pad(5, 18)}` : `${pad(5.2, 30)} ${pad(4, 22)}`, maxWidth: mobile ? "100%" : "62%" }}>
          {eyebrow}
          {heading}
          {copy}
          {actions}
        </div>
      </div>
    );
  }

  if (tokens.hero === "center") {
    return (
      <div style={{ borderBottom: "1px solid var(--sp-line)", padding: mobile ? `${pad(7, 24)} ${pad(5, 18)} 0` : `${pad(5.2, 30)} ${pad(4, 22)} 0` }}>
        <div className="mx-auto flex max-w-[46em] flex-col items-center text-center">
          {eyebrow}
          {heading}
          {copy}
          {actions}
        </div>
        <div
          className="relative mx-auto mt-8 overflow-hidden"
          style={{
            marginTop: pad(3, 16),
            borderRadius: `${Math.min(tokens.radius, 26)}px ${Math.min(tokens.radius, 26)}px 0 0`,
            backgroundColor: "var(--sp-soft)",
            border: "1px solid var(--sp-line)",
            borderBottom: "none",
            maxWidth: "70em",
          }}
        >
          <img src={content.heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: mobile ? "16 / 10" : "21 / 8" }} />
          <span
            className="absolute left-4 top-4 rounded-full border font-mono font-semibold uppercase"
            style={{
              borderColor: "var(--sp-line)",
              backgroundColor: "var(--sp-bg)",
              color: "var(--sp-ink)",
              fontSize: f(0.9, 8.5),
              letterSpacing: "0.1em",
              padding: `${pad(0.7, 4)} ${pad(1.2, 7)}`,
            }}
          >
            OEM zweryfikowany
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="grid items-center"
      style={{
        gridTemplateColumns: mobile ? "1fr" : "1.04fr .96fr",
        gap: mobile ? pad(5, 20) : pad(3.4, 18),
        borderBottom: "1px solid var(--sp-line)",
        padding: mobile ? `${pad(7, 24)} ${pad(5, 18)}` : `${pad(5, 30)} ${pad(4, 22)}`,
      }}
    >
      <div>
        {eyebrow}
        {heading}
        {copy}
        {actions}
      </div>
      <div
        className="relative overflow-hidden"
        style={{
          backgroundColor: "var(--sp-soft)",
          borderRadius: `${Math.min(tokens.radius * 1.4, 28)}px`,
          border: "1px solid var(--sp-line)",
        }}
      >
        <img src={content.heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
        <span
          className="absolute left-3 top-3 rounded-full border font-mono font-semibold uppercase"
          style={{
            borderColor: "var(--sp-line)",
            backgroundColor: "color-mix(in srgb, var(--sp-bg) 82%, transparent)",
            color: "var(--sp-ink)",
            backdropFilter: "blur(6px)",
            fontSize: f(0.82, 8),
            letterSpacing: "0.1em",
            padding: `${pad(0.6, 4)} ${pad(1.1, 6)}`,
          }}
        >
          Stan A · 1 szt.
        </span>
        <span
          className="absolute bottom-3 right-3 rounded-full font-mono font-semibold"
          style={{
            backgroundColor: "var(--sp-accent)",
            color: "var(--sp-accent-ink)",
            fontSize: f(1.1, 9.5),
            padding: `${pad(0.7, 5)} ${pad(1.3, 8)}`,
          }}
        >
          429 zł
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Trust / kategorie                                                         */
/* -------------------------------------------------------------------------- */

function TrustStrip({ items, tokens, mobile }: { items: string[]; tokens: ThemeTokens; mobile: boolean }) {
  return (
    <div
      className="flex flex-wrap items-center border-b"
      style={{
        borderColor: "var(--sp-line)",
        padding: mobile ? `${pad(3, 12)} ${pad(5, 16)}` : `${pad(1.6, 10)} ${pad(4, 20)}`,
        gap: mobile ? pad(2.5, 10) : pad(2.6, 14),
      }}
    >
      {items.map((item) => (
        <span key={item} className="flex items-center" style={{ color: "var(--sp-muted)", fontSize: f(1.05, 9.5), gap: pad(0.7, 4) }}>
          <Check style={{ width: f(1.1, 10), height: f(1.1, 10), color: "var(--sp-accent)" }} aria-hidden="true" />
          {item}
        </span>
      ))}
      {!mobile && (
        <span className="ml-auto flex items-center font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.8, 8), letterSpacing: "0.12em", gap: pad(0.6, 4) }}>
          <Truck style={{ width: f(1, 9), height: f(1, 9) }} aria-hidden="true" />
          InPost · DPD · DHL
        </span>
      )}
    </div>
  );
}

function CategoryStrip({ tokens, mobile }: { tokens: ThemeTokens; mobile: boolean }) {
  const items = ["Wszystkie", "Reflektory", "Alternatory", "Turbo", "Zawieszenie"];
  return (
    <div
      className="flex flex-wrap items-center border-b"
      style={{
        borderColor: "var(--sp-line)",
        padding: mobile ? `${pad(2.6, 10)} ${pad(5, 16)}` : `${pad(1.4, 9)} ${pad(4, 20)}`,
        gap: pad(0.9, 5),
      }}
    >
      {items.map((item, index) => (
        <span
          key={item}
          className="rounded-full border font-semibold"
          style={{
            borderColor: index === 0 ? "var(--sp-accent)" : "var(--sp-line)",
            backgroundColor: index === 0 ? "var(--sp-accent)" : "transparent",
            color: index === 0 ? "var(--sp-accent-ink)" : "var(--sp-muted)",
            fontSize: f(0.95, 8.5),
            padding: `${pad(0.6, 4)} ${pad(1.3, 8)}`,
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Produkty                                                                  */
/* -------------------------------------------------------------------------- */

function ProductSection({ tokens, mobile, compact }: { tokens: ThemeTokens; mobile: boolean; compact: boolean }) {
  return (
    <div style={{ padding: mobile ? `${pad(5, 18)} ${pad(5, 16)}` : `${pad(4, 24)} ${pad(4, 22)}` }}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono font-semibold uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.85, 8), letterSpacing: "0.16em" }}>
            Dostępne od ręki
          </p>
          <p className="mt-1 font-semibold" style={{ fontSize: f(2.1, 17), letterSpacing: "-0.035em" }}>
            Konkretne egzemplarze
          </p>
        </div>
        <span className="hidden items-center font-semibold sm:flex" style={{ color: "var(--sp-muted)", fontSize: f(0.95, 9), gap: pad(0.5, 4) }}>
          Wszystkie
          <ArrowRight style={{ width: f(0.9, 9), height: f(0.9, 9) }} aria-hidden="true" />
        </span>
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns: mobile ? "1fr" : "repeat(3, minmax(0, 1fr))",
          gap: compact ? pad(1.6, 10) : pad(2.2, 14),
          marginTop: pad(2.4, 14),
        }}
      >
        {DEMO_PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} tokens={tokens} compact={compact} />
        ))}
      </div>
    </div>
  );
}

function ProductCard({ product, tokens, compact }: { product: ThemeProduct; tokens: ThemeTokens; compact: boolean }) {
  return (
    <article
      className="overflow-hidden"
      style={{
        ...CARD_STYLE[tokens.card],
        borderRadius: `${Math.min(tokens.radius, 18)}px`,
      }}
    >
      <div className="relative" style={{ backgroundColor: "var(--sp-soft)" }}>
        <img src={product.image} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
        <span
          className="absolute left-2.5 top-2.5 rounded-full border font-mono font-semibold uppercase"
          style={{
            borderColor: "var(--sp-line)",
            backgroundColor: "color-mix(in srgb, var(--sp-bg) 82%, transparent)",
            color: "var(--sp-ink)",
            backdropFilter: "blur(6px)",
            fontSize: f(0.72, 7.5),
            letterSpacing: "0.08em",
            padding: `${pad(0.5, 3)} ${pad(0.9, 6)}`,
          }}
        >
          {product.grade}
        </span>
        <span
          className="absolute right-2.5 top-2.5 rounded-full font-mono font-semibold"
          style={{ backgroundColor: "var(--sp-ink)", color: "var(--sp-bg)", fontSize: f(0.72, 7.5), padding: `${pad(0.5, 3)} ${pad(0.9, 6)}` }}
        >
          {product.stock}
        </span>
      </div>

      <div style={{ padding: compact ? pad(1.6, 9) : pad(2, 12) }}>
        <p className="truncate font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.78, 7.5), letterSpacing: "0.1em" }}>
          OEM {product.oem}
        </p>
        <p className="mt-1 font-semibold" style={{ fontSize: f(1.3, 11), lineHeight: 1.3, letterSpacing: "-0.02em" }}>
          {product.title}
        </p>
        <p className="mt-0.5 truncate" style={{ color: "var(--sp-muted)", fontSize: f(0.95, 8.5) }}>
          {product.fit}
        </p>

        <div className="mt-2 flex items-end justify-between gap-2 border-t pt-2" style={{ borderColor: "var(--sp-line)" }}>
          <div>
            <p className="font-semibold" style={{ fontSize: f(1.8, 14), letterSpacing: "-0.03em" }}>
              {formatPLN(product.price)}
            </p>
            {product.compareAt && (
              <p style={{ color: "var(--sp-muted)", fontSize: f(0.8, 7.5) }}>
                <span className="line-through">{formatPLN(product.compareAt)}</span>
              </p>
            )}
          </div>
          <span
            className="grid place-items-center"
            style={{
              width: f(2.4, 20),
              height: f(2.4, 20),
              borderRadius: `${Math.min(tokens.radius, 999)}px`,
              backgroundColor: "var(--sp-accent)",
              color: "var(--sp-accent-ink)",
            }}
            aria-hidden="true"
          >
            <Plus style={{ width: f(1.2, 10), height: f(1.2, 10) }} />
          </span>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Opinie / newsletter / stopka                                              */
/* -------------------------------------------------------------------------- */

function ReviewSection({ tokens, mobile }: { tokens: ThemeTokens; mobile: boolean }) {
  return (
    <div
      className="border-t"
      style={{
        borderColor: "var(--sp-line)",
        padding: mobile ? `${pad(4, 16)} ${pad(5, 16)}` : `${pad(2.6, 18)} ${pad(4, 22)}`,
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-1" style={{ color: "var(--sp-accent)" }} aria-label="5 na 5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} style={{ width: f(1.1, 9), height: f(1.1, 9) }} fill="currentColor" aria-hidden="true" />
          ))}
        </div>
        <p className="max-w-[44em]" style={{ fontSize: f(1.2, 10), lineHeight: 1.5 }}>
          „Numer OEM zgadza się co do cyfry. Część przyszła w 24 h, zapakowana jak należy.”
          <span style={{ color: "var(--sp-muted)" }}> — Marek, Bydgoszcz</span>
        </p>
        <span className="flex items-center font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.75, 7), letterSpacing: "0.12em", gap: pad(0.5, 3) }}>
          <RotateCcw style={{ width: f(0.9, 8), height: f(0.9, 8) }} aria-hidden="true" />
          30 dni na zwrot
        </span>
      </div>
    </div>
  );
}

function Newsletter({ tokens, mobile }: { tokens: ThemeTokens; mobile: boolean }) {
  return (
    <div
      style={{
        margin: mobile ? `0 ${pad(5, 16)} ${pad(4, 16)}` : `0 ${pad(4, 22)} ${pad(3, 18)}`,
        backgroundColor: "var(--sp-soft)",
        borderRadius: `${Math.min(tokens.radius, 18)}px`,
        padding: mobile ? pad(3, 14) : pad(2, 14),
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: pad(1.5, 10),
        justifyContent: "space-between",
      }}
    >
      <div>
        <p className="font-semibold" style={{ fontSize: f(1.3, 11) }}>
          Nowa dostawa co tydzień
        </p>
        <p style={{ color: "var(--sp-muted)", fontSize: f(0.9, 8) }}>
          Konkretne numery, bez spamu.
        </p>
      </div>
      <div className="flex items-center" style={{ gap: pad(0.8, 4) }}>
        <span
          style={{
            backgroundColor: "var(--sp-surface)",
            border: "1px solid var(--sp-line)",
            borderRadius: `${Math.min(tokens.radius, 999)}px`,
            color: "var(--sp-muted)",
            fontSize: f(0.85, 8),
            padding: `${pad(0.8, 5)} ${pad(1.4, 9)}`,
            minWidth: f(14, 110),
          }}
        >
          twój@email.pl
        </span>
        <span
          style={{
            backgroundColor: "var(--sp-accent)",
            color: "var(--sp-accent-ink)",
            borderRadius: `${Math.min(tokens.radius, 999)}px`,
            fontSize: f(0.85, 8),
            padding: `${pad(0.8, 5)} ${pad(1.4, 9)}`,
            fontWeight: 600,
          }}
        >
          Zapisz się
        </span>
      </div>
    </div>
  );
}

function PreviewFooter({ content, tokens, mobile }: { content: StoreTheme["content"]; tokens: ThemeTokens; mobile: boolean }) {
  return (
    <div
      className="border-t"
      style={{
        borderColor: "var(--sp-line)",
        padding: mobile ? `${pad(3, 12)} ${pad(5, 16)}` : `${pad(1.8, 10)} ${pad(4, 22)}`,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: pad(1.2, 8),
      }}
    >
      <span style={{ color: "var(--sp-muted)", fontSize: f(0.8, 7.5) }}>
        © {new Date().getFullYear()} {content.storeName} · {content.footerNote}
      </span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        {["P24", "PayU", "PayPal"].map((payment) => (
          <span
            key={payment}
            className="rounded-full border font-mono"
            style={{
              borderColor: "var(--sp-line)",
              color: "var(--sp-muted)",
              fontSize: f(0.68, 6.5),
              padding: `${pad(0.4, 2)} ${pad(0.8, 5)}`,
            }}
          >
            {payment}
          </span>
        ))}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Layouty alternatywne — nie tylko kolory                                   */
/* -------------------------------------------------------------------------- */

function EditorialLayout({
  content,
  tokens,
  mobile,
  compact,
}: {
  content: StoreTheme["content"];
  tokens: ThemeTokens;
  mobile: boolean;
  compact: boolean;
}) {
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--sp-line)", padding: mobile ? `${pad(6, 20)} ${pad(4, 16)}` : `${pad(4.4, 26)} ${pad(4, 22)}` }}>
        <div className="grid items-end" style={{ gridTemplateColumns: mobile ? "1fr" : "1.15fr .85fr", gap: mobile ? pad(4, 16) : pad(3, 18) }}>
          <div>
            <p className="font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.8, 8), letterSpacing: "0.14em" }}>
              {content.eyebrow}
            </p>
            <h3
              style={{
                fontSize: mobile ? f(11, 38) : f(7.6, 48),
                lineHeight: 0.85,
                letterSpacing: "-0.06em",
                fontWeight: 600,
                marginTop: pad(2, 10),
                whiteSpace: "pre-line",
              }}
            >
              {content.headline}
            </h3>
            <p style={{ color: "var(--sp-muted)", fontSize: f(1.3, 10.5), lineHeight: 1.55, marginTop: pad(2, 10), maxWidth: "32em" }}>{content.sub}</p>
            <div className="flex flex-wrap items-center" style={{ gap: pad(1.2, 7), marginTop: pad(2.2, 10) }}>
              <span
                className="inline-flex items-center font-semibold"
                style={{
                  backgroundColor: "var(--sp-accent)",
                  color: "var(--sp-accent-ink)",
                  borderRadius: `${Math.min(tokens.radius, 999)}px`,
                  padding: `${pad(1, 7)} ${pad(2, 12)}`,
                  fontSize: f(1.15, 10),
                  gap: pad(0.7, 4),
                }}
              >
                {content.cta}
                <ArrowRight style={{ width: f(1.1, 10), height: f(1.1, 10) }} aria-hidden="true" />
              </span>
              <span className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.75, 7.5), letterSpacing: "0.12em" }}>
                {content.secondaryCta} →
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden" style={{ border: "1px solid var(--sp-line)", backgroundColor: "var(--sp-soft)", borderRadius: `${Math.min(tokens.radius, 4)}px` }}>
            <img src={content.heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: mobile ? "16 / 10" : "4 / 3", filter: tokens.layout === "editorial" ? "contrast(1.05)" : "none" }} />
            <span
              className="absolute left-3 top-3 font-mono uppercase"
              style={{
                backgroundColor: "var(--sp-bg)",
                color: "var(--sp-ink)",
                padding: `${pad(0.5, 3)} ${pad(1, 6)}`,
                fontSize: f(0.65, 7),
                letterSpacing: "0.12em",
              }}
            >
              {tokens.layout === "editorial" ? "01 / PERFORMANCE" : "01 / DROP"}
            </span>
            <span
              className="absolute bottom-0 right-0 font-display"
              style={{ color: "var(--sp-bg)", fontSize: f(8, 44), lineHeight: 0.7, opacity: 0.18, padding: pad(1, 6) }}
              aria-hidden="true"
            >
              01
            </span>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: mobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: pad(1.5, 8), marginTop: pad(3, 14), borderTop: "1px solid var(--sp-line)", paddingTop: pad(2, 10) }}>
          {["OEM zweryfikowany", "Stan A/B/C", "Wysyłka 24 h", "Gwarancja 12 mies."].map((item) => (
            <span key={item} className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.7, 7.5), letterSpacing: "0.1em" }}>
              {item}
            </span>
          ))}
        </div>
      </div>

      <div style={{ padding: mobile ? `${pad(4, 16)} ${pad(4, 16)}` : `${pad(3, 20)} ${pad(4, 22)}` }}>
        <div className="flex items-end justify-between gap-4" style={{ marginBottom: pad(2, 10) }}>
          <p className="font-display font-semibold" style={{ fontSize: f(2.2, 17), letterSpacing: "-0.04em" }}>
            Wybrane egzemplarze
          </p>
          <span className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.7, 7.5), letterSpacing: "0.12em" }}>
            01 — 03
          </span>
        </div>

        <div className="grid" style={{ gridTemplateColumns: mobile ? "1fr" : "repeat(3, minmax(0, 1fr))", gap: pad(2, 12) }}>
          {DEMO_PRODUCTS.map((product, index) => (
            <article key={product.id} style={{ borderTop: "2px solid var(--sp-ink)", paddingTop: pad(1.4, 8) }}>
              <div className="flex items-center justify-between" style={{ marginBottom: pad(1, 6) }}>
                <span className="font-mono" style={{ fontSize: f(0.75, 8), color: "var(--sp-accent)" }}>
                  0{index + 1}
                </span>
                <span className="font-mono uppercase" style={{ fontSize: f(0.65, 7), color: "var(--sp-muted)", letterSpacing: "0.08em" }}>
                  {product.stock}
                </span>
              </div>
              <div className="overflow-hidden" style={{ backgroundColor: "var(--sp-soft)", borderRadius: `${Math.min(tokens.radius, 3)}px` }}>
                <img src={product.image} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: "4 / 3" }} />
              </div>
              <p className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.7, 7), marginTop: pad(1.2, 7), letterSpacing: "0.08em" }}>
                OEM {product.oem}
              </p>
              <p className="font-semibold" style={{ fontSize: f(1.25, 11), marginTop: pad(0.4, 3), lineHeight: 1.2 }}>
                {product.title}
              </p>
              <p style={{ color: "var(--sp-muted)", fontSize: f(0.9, 8) }}>{product.fit}</p>
              <div className="flex items-center justify-between" style={{ marginTop: pad(1.2, 7), borderTop: "1px solid var(--sp-line)", paddingTop: pad(1, 6) }}>
                <span className="font-semibold" style={{ fontSize: f(1.6, 13) }}>
                  {formatPLN(product.price)}
                </span>
                <ArrowRight style={{ width: f(1.2, 10), height: f(1.2, 10), color: "var(--sp-accent)" }} aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </div>

      <div style={{ backgroundColor: "var(--sp-ink)", color: "var(--sp-bg)", padding: mobile ? pad(4, 16) : pad(3, 18), marginTop: pad(1, 8) }}>
        <p className="font-display" style={{ fontSize: mobile ? f(5.2, 22) : f(3.2, 24), lineHeight: 1, letterSpacing: "-0.04em", maxWidth: "24em" }}>
          „Numer się zgadza. Reszta to już tylko dostawa.”
        </p>
        <p className="font-mono uppercase" style={{ fontSize: f(0.7, 7), letterSpacing: "0.12em", color: "var(--sp-bg)", opacity: 0.5, marginTop: pad(1.2, 7) }}>
          {content.footerNote}
        </p>
      </div>
    </>
  );
}

function CatalogLayout({
  content,
  tokens,
  mobile,
  visible,
}: {
  content: StoreTheme["content"];
  tokens: ThemeTokens;
  mobile: boolean;
  visible: StoreSections;
}) {
  const rows = [...DEMO_PRODUCTS, ...DEMO_PRODUCTS.slice(0, 2)];
  return (
    <>
      <div style={{ borderBottom: "1px solid var(--sp-line)", padding: mobile ? `${pad(4, 16)} ${pad(4, 16)}` : `${pad(3, 18)} ${pad(4, 22)}` }}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.75, 7.5), letterSpacing: "0.14em" }}>
              {content.eyebrow}
            </p>
            <h3 style={{ fontSize: mobile ? f(8, 30) : f(4.6, 34), lineHeight: 0.9, letterSpacing: "-0.055em", fontWeight: 600, marginTop: pad(1, 5), whiteSpace: "pre-line" }}>
              {content.headline}
            </h3>
          </div>
          <div className="flex items-center" style={{ gap: pad(1.8, 10) }}>
            {[
              ["5 000", "numerów"],
              ["98%", "trafień"],
              ["24 h", "wysyłka"],
            ].map(([value, label]) => (
              <span key={label} className="text-right">
                <span className="block font-mono font-semibold" style={{ fontSize: f(1.2, 11) }}>{value}</span>
                <span className="block font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.6, 6.5), letterSpacing: "0.08em" }}>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div
          className="mt-3 flex items-center border"
          style={{
            borderColor: "var(--sp-line)",
            backgroundColor: "var(--sp-surface)",
            borderRadius: `${Math.min(tokens.radius, 999)}px`,
            padding: `${pad(0.9, 6)} ${pad(1.6, 10)}`,
            gap: pad(0.8, 5),
            maxWidth: "34em",
            color: "var(--sp-muted)",
            fontSize: f(1, 9),
          }}
        >
          <Search style={{ width: f(1.1, 10), height: f(1.1, 10) }} aria-hidden="true" />
          Wpisz numer OEM, np. 5Q1941005
          <span className="ml-auto rounded-full font-mono uppercase" style={{ backgroundColor: "var(--sp-accent)", color: "var(--sp-accent-ink)", padding: `${pad(0.4, 3)} ${pad(0.9, 6)}`, fontSize: f(0.6, 6.5), letterSpacing: "0.08em" }}>
            Szukaj
          </span>
        </div>
      </div>

      <div style={{ padding: mobile ? `${pad(3, 14)} ${pad(4, 16)}` : `${pad(2.4, 18)} ${pad(4, 22)}` }}>
        <div className="flex items-center justify-between" style={{ marginBottom: pad(1.5, 8) }}>
          <p className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.7, 7), letterSpacing: "0.12em" }}>
            Wyniki / {rows.length} pozycji
          </p>
          <span className="font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.65, 7), letterSpacing: "0.08em" }}>
            Pobierz CSV
          </span>
        </div>

        {!mobile && (
          <div className="grid font-mono uppercase" style={{ gridTemplateColumns: "1.4fr 2.2fr .7fr .7fr .8fr .9fr", gap: pad(1, 6), color: "var(--sp-muted)", fontSize: f(0.6, 6.5), letterSpacing: "0.1em", borderBottom: "1px solid var(--sp-line)", paddingBottom: pad(0.8, 5) }}>
            <span>OEM</span>
            <span>Część / pojazd</span>
            <span>Stan</span>
            <span>Szt.</span>
            <span>Cena</span>
            <span />
          </div>
        )}

        {rows.map((product, index) => (
          <div
            key={`${product.id}-${index}`}
            className="grid items-center"
            style={{
              gridTemplateColumns: mobile ? "auto 1fr auto" : "1.4fr 2.2fr .7fr .7fr .8fr .9fr",
              gap: pad(1, 6),
              borderBottom: "1px solid var(--sp-line)",
              padding: `${pad(1.1, 6)} 0`,
            }}
          >
            <div className="flex items-center" style={{ gap: pad(1, 6) }}>
              <img src={product.image} alt="" aria-hidden="true" className="shrink-0 object-cover" style={{ width: f(4.4, 34), height: f(3.4, 26), borderRadius: `${Math.min(tokens.radius, 4)}px`, backgroundColor: "var(--sp-soft)" }} />
              <span className="font-mono" style={{ fontSize: f(0.8, 8), color: "var(--sp-ink)" }}>{product.oem}</span>
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold" style={{ fontSize: f(1.05, 9.5) }}>{product.title}</p>
              <p className="truncate" style={{ color: "var(--sp-muted)", fontSize: f(0.8, 7.5) }}>{product.fit}</p>
            </div>
            <span className="font-mono" style={{ fontSize: f(0.8, 8), color: "var(--sp-accent)" }}>{product.grade}</span>
            <span className="font-mono" style={{ fontSize: f(0.8, 8) }}>{product.stock}</span>
            <span className="font-mono font-semibold" style={{ fontSize: f(1, 9.5) }}>{formatPLN(product.price)}</span>
            <span className="hidden justify-end md:flex">
              <span className="inline-flex items-center gap-1 font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.6, 6.5), letterSpacing: "0.08em" }}>
                Sprawdź
                <ArrowRight style={{ width: f(0.8, 7), height: f(0.8, 7) }} aria-hidden="true" />
              </span>
            </span>
          </div>
        ))}
      </div>

      {visible.trust && <TrustStrip items={content.trust} tokens={tokens} mobile={mobile} />}
    </>
  );
}

function MarketplaceLayout({
  content,
  tokens,
  mobile,
  visible,
}: {
  content: StoreTheme["content"];
  tokens: ThemeTokens;
  mobile: boolean;
  visible: StoreSections;
}) {
  return (
    <>
      <div style={{ backgroundColor: "var(--sp-soft)", borderBottom: "1px solid var(--sp-line)", padding: mobile ? `${pad(3, 14)} ${pad(4, 16)}` : `${pad(2.4, 14)} ${pad(4, 22)}` }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.7, 7), letterSpacing: "0.12em" }}>
              DZIŚ / 18 NOWYCH CZĘŚCI
            </p>
            <p className="font-display font-semibold" style={{ fontSize: f(2.6, 20), letterSpacing: "-0.04em", marginTop: pad(0.6, 3) }}>
              {content.headline.replace("\n", " ")}
            </p>
          </div>
          <span className="font-mono uppercase" style={{ backgroundColor: "var(--sp-ink)", color: "var(--sp-bg)", padding: `${pad(0.7, 5)} ${pad(1.2, 8)}`, fontSize: f(0.65, 7), letterSpacing: "0.1em" }}>
            {content.cta} →
          </span>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: mobile ? "1fr" : "0.28fr 0.72fr", gap: pad(2, 12), padding: mobile ? `${pad(3, 14)} ${pad(4, 16)}` : `${pad(2.6, 18)} ${pad(4, 22)}` }}>
        {!mobile && (
          <aside style={{ borderRight: "1px solid var(--sp-line)", paddingRight: pad(2, 12) }}>
            {[
              ["Kategoria", ["Reflektory", "Silniki", "Zawieszenie", "Elektryka"]],
              ["Stan", ["A", "B", "C"]],
              ["Cena", ["do 300 zł", "300–800 zł", "800 zł+"]],
            ].map(([title, items]) => (
              <div key={String(title)} style={{ marginBottom: pad(2, 10) }}>
                <p className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.65, 7), letterSpacing: "0.1em", marginBottom: pad(0.8, 5) }}>{title}</p>
                <div className="space-y-1">
                  {(items as string[]).map((item) => (
                    <p key={item} className="flex items-center gap-1.5" style={{ fontSize: f(0.85, 8), color: "var(--sp-ink)" }}>
                      <span className="inline-block size-2 border" style={{ borderColor: "var(--sp-line)" }} aria-hidden="true" />
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </aside>
        )}

        <div className="grid" style={{ gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: pad(1.5, 9) }}>
          {[...DEMO_PRODUCTS, ...DEMO_PRODUCTS.slice(0, 1)].map((product, index) => (
            <article key={`${product.id}-${index}`} className="flex overflow-hidden border" style={{ borderColor: "var(--sp-line)", backgroundColor: "var(--sp-surface)", borderRadius: `${Math.min(tokens.radius, 8)}px` }}>
              <div className="shrink-0 overflow-hidden" style={{ width: "38%", backgroundColor: "var(--sp-soft)" }}>
                <img src={product.image} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ minHeight: f(8, 64) }} />
              </div>
              <div className="min-w-0 flex-1" style={{ padding: pad(1.2, 7) }}>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.6, 6.5), letterSpacing: "0.06em" }}>{product.grade}</span>
                  <span className="font-mono" style={{ color: "var(--sp-muted)", fontSize: f(0.6, 6.5) }}>{product.stock}</span>
                </div>
                <p className="mt-1 line-clamp-2 font-semibold" style={{ fontSize: f(0.95, 9), lineHeight: 1.25 }}>{product.title}</p>
                <p className="truncate font-mono" style={{ color: "var(--sp-muted)", fontSize: f(0.65, 7) }}>{product.oem}</p>
                <div className="mt-1 flex items-end justify-between gap-1">
                  <span className="font-semibold" style={{ fontSize: f(1.2, 11) }}>{formatPLN(product.price)}</span>
                  <span className="font-mono uppercase" style={{ backgroundColor: "var(--sp-accent)", color: "var(--sp-accent-ink)", padding: `${pad(0.3, 2)} ${pad(0.7, 4)}`, fontSize: f(0.55, 6), letterSpacing: "0.06em" }}>
                    Kup
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {visible.trust && <TrustStrip items={content.trust} tokens={tokens} mobile={mobile} />}
    </>
  );
}

function BoutiqueLayout({
  content,
  tokens,
  mobile,
  visible,
  compact,
}: {
  content: StoreTheme["content"];
  tokens: ThemeTokens;
  mobile: boolean;
  visible: StoreSections;
  compact: boolean;
}) {
  return (
    <>
      <div style={{ padding: mobile ? `${pad(3, 14)} ${pad(3, 14)}` : `${pad(2.6, 18)} ${pad(3, 20)}` }}>
        <div className="relative overflow-hidden" style={{ borderRadius: `${Math.min(tokens.radius * 1.6, 36)}px`, backgroundColor: "var(--sp-soft)" }}>
          <img src={content.heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: mobile ? "4 / 5" : "16 / 8", filter: "saturate(1.04)" }} />
          <div
            className="absolute"
            style={{
              left: mobile ? pad(2, 10) : pad(3, 18),
              right: mobile ? pad(2, 10) : "auto",
              bottom: mobile ? pad(2, 10) : pad(3, 18),
              maxWidth: mobile ? "calc(100% - 20px)" : "46%",
              backgroundColor: "color-mix(in srgb, var(--sp-surface) 94%, transparent)",
              border: "1px solid var(--sp-line)",
              borderRadius: `${Math.min(tokens.radius, 24)}px`,
              padding: mobile ? pad(2, 12) : pad(2.4, 16),
              backdropFilter: "blur(12px)",
            }}
          >
            <p className="font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.65, 7), letterSpacing: "0.14em" }}>{content.eyebrow}</p>
            <h3 style={{ fontSize: mobile ? f(7, 28) : f(4.4, 34), lineHeight: 0.92, letterSpacing: "-0.05em", fontWeight: 600, marginTop: pad(1, 5), whiteSpace: "pre-line" }}>
              {content.headline}
            </h3>
            <p style={{ color: "var(--sp-muted)", fontSize: f(1, 9), lineHeight: 1.5, marginTop: pad(1, 5) }}>{content.sub}</p>
            <span
              className="inline-flex items-center font-semibold"
              style={{
                backgroundColor: "var(--sp-accent)",
                color: "var(--sp-accent-ink)",
                borderRadius: `${Math.min(tokens.radius, 999)}px`,
                padding: `${pad(0.9, 6)} ${pad(1.7, 10)}`,
                fontSize: f(1, 9),
                gap: pad(0.6, 4),
                marginTop: pad(1.4, 7),
              }}
            >
              {content.cta}
              <ArrowRight style={{ width: f(1, 9), height: f(1, 9) }} aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>

      <div style={{ padding: mobile ? `0 ${pad(3, 14)} ${pad(4, 16)}` : `0 ${pad(3, 20)} ${pad(3, 18)}` }}>
        <div className="flex items-end justify-between" style={{ marginBottom: pad(2, 10) }}>
          <p className="font-display font-semibold" style={{ fontSize: f(2.2, 17), letterSpacing: "-0.04em" }}>Wybrane dla Ciebie</p>
          <span className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.65, 7), letterSpacing: "0.1em" }}>03 / 03</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: mobile ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: pad(2, 12) }}>
          {DEMO_PRODUCTS.slice(0, 2).map((product) => (
            <article key={product.id}>
              <div className="overflow-hidden" style={{ borderRadius: `${Math.min(tokens.radius, 24)}px`, backgroundColor: "var(--sp-soft)" }}>
                <img src={product.image} alt="" aria-hidden="true" className="h-full w-full object-cover" style={{ aspectRatio: "5 / 4" }} />
              </div>
              <div className="flex items-start justify-between gap-3" style={{ marginTop: pad(1.2, 7) }}>
                <div>
                  <p className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.6, 7), letterSpacing: "0.08em" }}>OEM {product.oem}</p>
                  <p className="font-semibold" style={{ fontSize: f(1.2, 10.5), marginTop: pad(0.3, 3) }}>{product.title}</p>
                  <p style={{ color: "var(--sp-muted)", fontSize: f(0.85, 8) }}>{product.fit}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold" style={{ fontSize: f(1.5, 12) }}>{formatPLN(product.price)}</p>
                  <span className="inline-flex items-center gap-1 font-mono uppercase" style={{ color: "var(--sp-accent)", fontSize: f(0.6, 6.5), letterSpacing: "0.08em" }}>
                    Dodaj <Plus style={{ width: f(0.8, 7), height: f(0.8, 7) }} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {visible.trust && <TrustStrip items={content.trust} tokens={tokens} mobile={mobile} />}

      <div className="flex flex-wrap items-center justify-between gap-3" style={{ margin: mobile ? `0 ${pad(3, 14)} ${pad(3, 14)}` : `0 ${pad(3, 20)} ${pad(3, 18)}`, backgroundColor: "var(--sp-soft)", borderRadius: `${Math.min(tokens.radius, 24)}px`, padding: pad(2, 14) }}>
        <p className="font-display" style={{ fontSize: f(2, 16), letterSpacing: "-0.03em", maxWidth: "24em" }}>
          „{content.footerNote}”
        </p>
        <span className="font-mono uppercase" style={{ color: "var(--sp-muted)", fontSize: f(0.65, 7), letterSpacing: "0.1em" }}>
          {compact ? "Selekcja" : "Studio"} / {content.storeName}
        </span>
      </div>

      {visible.newsletter && <Newsletter tokens={tokens} mobile={mobile} />}
    </>
  );
}
