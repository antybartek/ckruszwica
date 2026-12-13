"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  LayoutTemplate,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/dashboard/ops/toast";
import {
  buildSocialSvg,
  buildTemplateContent,
  matchTemplatesForProduct,
  SOCIAL_CHANNELS,
  SOCIAL_CHANNEL_LIST,
  SOCIAL_FORMATS,
  SOCIAL_FORMAT_LIST,
} from "@/lib/social-templates";
import type { SocialFormat, SocialProduct, SocialScenario, SocialTemplate } from "@/lib/social-templates";
import type { SocialChannel } from "@/lib/types";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Pomocnicze                                                                */
/* -------------------------------------------------------------------------- */

const q = (value: number) => `${value}cqw`;

const SCENARIO_LABEL: Record<SocialScenario, string> = {
  "new-arrival": "Nowa dostawa",
  "price-drop": "Spadek ceny",
  "last-unit": "Ostatnia sztuka",
  compatibility: "Kompatybilność / OEM",
  "story-poll": "Ankieta",
  "service-trust": "Zaufanie / serwis",
  "tiktok-hook": "TikTok hook",
  "pinterest-pin": "Pinterest pin",
  "local-ad": "Google / Meta ad",
};

function pluralTemplates(count: number) {
  if (count === 1) return "szablon";
  const mod10 = count % 10;
  const mod100 = count % 100;
  return mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14) ? "szablony" : "szablonów";
}

function channelLabels(channels: SocialChannel[]) {
  return channels.map((channel) => SOCIAL_CHANNELS[channel].short).join(" · ");
}

/* -------------------------------------------------------------------------- */
/*  Podgląd posta                                                             */
/* -------------------------------------------------------------------------- */

function PreviewBackdrop({ format }: { format: SocialFormat }) {
  return (
    <>
      <span className="pointer-events-none absolute inset-0 grid-lines-dark opacity-60" aria-hidden="true" />
      <span
        className="pointer-events-none absolute rounded-full bg-accent/10"
        style={{
          right: "-12%",
          top: "-14%",
          width: format === "landscape" ? "34%" : "46%",
          aspectRatio: "1 / 1",
          filter: `blur(${q(9)})`,
        }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-x-0 top-[12%] bg-accent/[0.055]"
        style={{ height: "2.2%" }}
        aria-hidden="true"
      />
    </>
  );
}

function PreviewBrand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center" style={{ gap: q(1.7) }}>
      <span
        inert
        className={cn(
          "pointer-events-none block shrink-0",
          "[&_a]:gap-0 [&_a>span:first-child]:size-[7.2cqw] [&_a>svg:first-child]:size-[7.2cqw] [&_a>span:first-child]:rounded-[2.1cqw] [&_a>svg:first-child]:rounded-[2.1cqw]",
        )}
      >
        <Logo compact href="/panel/marketing/szablony" variant={light ? "light" : "dark"} />
      </span>
      {!compact && (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={cn("font-mono font-semibold uppercase", light ? "text-paper/55" : "text-steel")}
            style={{ fontSize: q(1.45), letterSpacing: "0.24em" }}
          >
            Części
          </span>
          <span
            className={cn("font-display font-semibold leading-none tracking-[-0.035em]", light ? "text-paper" : "text-ink")}
            style={{ fontSize: q(2.75), marginTop: q(0.7) }}
          >
            KRUSZWICA
          </span>
        </span>
      )}
    </span>
  );
}

function PreviewEyebrow({ label, light = false }: { label: string; light?: boolean }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full font-mono font-semibold uppercase",
        light ? "bg-signal text-ink" : "bg-ink text-paper",
      )}
      style={{ fontSize: q(1.55), letterSpacing: "0.12em", padding: `${q(1)} ${q(1.9)}` }}
    >
      {label}
    </span>
  );
}

function PreviewFrame({
  template,
  product,
  channel,
  className,
  children,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel: SocialChannel;
  className?: string;
  children: React.ReactNode;
}) {
  const format = SOCIAL_FORMATS[template.format];
  return (
    <div
      role="img"
      aria-label={`Podgląd szablonu „${template.name}” (${format.label}) dla produktu ${product.shortTitle}, kanał ${SOCIAL_CHANNELS[channel].label}`}
      className={cn("relative isolate h-full w-full overflow-hidden bg-paper text-ink", className)}
      style={{ aspectRatio: format.ratio, containerType: "inline-size" }}
    >
      {children}
    </div>
  );
}

function PreviewImage({
  product,
  className,
  badges = true,
}: {
  product: SocialProduct;
  className?: string;
  badges?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative min-h-0 overflow-hidden rounded-[2.4cqw] border border-ink/10 bg-paper-2",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.image}
        alt={`${product.shortTitle} — wizualizacja produktu`}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {badges && (
        <>
          <span
            className="absolute rounded-full border border-ink/10 bg-paper/90 font-mono font-semibold uppercase text-ink backdrop-blur"
            style={{ left: q(2.3), top: q(2.3), fontSize: q(1.55), letterSpacing: "0.1em", padding: `${q(0.9)} ${q(1.7)}` }}
          >
            {product.gradeLabel.split(" — ")[0]}
          </span>
          <span
            className={cn(
              "absolute rounded-full font-mono font-semibold uppercase backdrop-blur",
              product.available === 1 ? "bg-signal text-ink" : "bg-ink text-paper",
            )}
            style={{ right: q(2.3), top: q(2.3), fontSize: q(1.55), letterSpacing: "0.1em", padding: `${q(0.9)} ${q(1.7)}` }}
          >
            {product.available} szt.
          </span>
          <span
            className="absolute rounded-full border border-ink/8 bg-paper/80 font-mono uppercase text-steel backdrop-blur"
            style={{ left: q(2.3), bottom: q(2.3), fontSize: q(1.3), letterSpacing: "0.12em", padding: `${q(0.8)} ${q(1.5)}` }}
          >
            OEM {product.oem}
          </span>
        </>
      )}
    </div>
  );
}

function PreviewPrice({
  content,
  template,
  light = false,
}: {
  content: ReturnType<typeof buildTemplateContent>;
  template: SocialTemplate;
  light?: boolean;
}) {
  const muted = light ? "text-paper/70" : "text-steel";
  return (
    <div className="flex flex-wrap items-end justify-between" style={{ gap: q(2), marginTop: q(2.2) }}>
      <div className="min-w-0">
        <p className={cn("font-mono font-semibold uppercase", muted)} style={{ fontSize: q(1.35), letterSpacing: "0.16em" }}>
          {template.scenario === "price-drop" ? "Cena po obniżce" : "Cena"}
        </p>
        <div className="flex flex-wrap items-baseline" style={{ gap: q(1.4) }}>
          <p
            className={cn("font-display font-semibold leading-none tracking-[-0.05em]", light ? "text-paper" : "text-ink")}
            style={{ fontSize: q(7.6) }}
          >
            {content.priceLabel}
          </p>
          {content.compareAt && (
            <p className={cn("line-through", muted)} style={{ fontSize: q(2.1) }}>
              {content.compareAt}
            </p>
          )}
          {content.discount && (
            <span
              className={cn(
                "rounded-full font-mono font-bold",
                light ? "bg-signal text-ink" : "bg-accent-soft text-accent-dark",
              )}
              style={{ fontSize: q(1.7), padding: `${q(0.7)} ${q(1.3)}` }}
            >
              −{content.discount}
            </span>
          )}
        </div>
      </div>
      <div className="max-w-[48%] text-right">
        <p className={cn("truncate font-mono uppercase", muted)} style={{ fontSize: q(1.3), letterSpacing: "0.08em" }}>
          OEM {content.oem}
        </p>
        <p className={cn("font-semibold", light ? "text-paper" : "text-ink")} style={{ fontSize: q(1.9), marginTop: q(0.6) }}>
          {content.available}
        </p>
        <p className={muted} style={{ fontSize: q(1.45) }}>
          {content.grade}
        </p>
      </div>
    </div>
  );
}

function PreviewCta({ content, light = false }: { content: ReturnType<typeof buildTemplateContent>; light?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-full",
        light ? "bg-paper text-ink" : "bg-ink text-paper",
      )}
      style={{ marginTop: q(2.1), padding: `${q(1.7)} ${q(2.6)}` }}
    >
      <span className="truncate font-semibold" style={{ fontSize: q(2.05) }}>
        Sprawdź dostępność
      </span>
      <span
        className={cn("shrink-0 font-mono font-semibold", light ? "text-accent-dark" : "text-signal")}
        style={{ fontSize: q(1.35) }}
      >
        {content.domain}
      </span>
    </div>
  );
}

function PreviewFooter({ content, light = false }: { content: ReturnType<typeof buildTemplateContent>; light?: boolean }) {
  return (
    <div
      className={cn("flex items-center justify-between gap-2", light ? "text-paper/55" : "text-steel")}
      style={{ marginTop: q(1.2), fontSize: q(1.2) }}
    >
      <span className="truncate">{content.address}</span>
      <span className="shrink-0 font-mono">{content.phone}</span>
    </div>
  );
}

function FitmentStrip({ content }: { content: ReturnType<typeof buildTemplateContent> }) {
  const verified = content.oemStatus === "OEM zweryfikowany";
  return (
    <div
      className="rounded-[1.8cqw] border border-ink/10 bg-white/65"
      style={{ marginTop: q(2), padding: q(2) }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono uppercase text-steel" style={{ fontSize: q(1.25), letterSpacing: "0.12em" }}>
          Dopasowanie z karty
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full font-mono font-semibold",
            verified ? "bg-moss-soft text-moss" : "bg-amber-soft text-amber",
          )}
          style={{ fontSize: q(1.25), padding: `${q(0.5)} ${q(1.1)}` }}
        >
          {content.oemStatus}
        </span>
      </div>
      <p className="mt-1 truncate font-semibold text-ink" style={{ fontSize: q(1.85) }}>
        {content.fitment.join(" · ") || "Brak danych dopasowania — potwierdź po OEM"}
      </p>
    </div>
  );
}

function TrustStrip({ content }: { content: ReturnType<typeof buildTemplateContent> }) {
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `repeat(${Math.max(1, Math.min(3, content.trust.length))}, minmax(0, 1fr))`,
        gap: q(1),
        marginTop: q(2),
      }}
    >
      {content.trust.slice(0, 3).map((item) => (
        <div
          key={item.label}
          className="rounded-[1.5cqw] border border-ink/10 bg-white/65"
          style={{ padding: q(1.4) }}
        >
          <p className="font-mono uppercase text-steel" style={{ fontSize: q(1.05), letterSpacing: "0.1em" }}>
            {item.label}
          </p>
          <p className="mt-0.5 line-clamp-2 font-semibold leading-tight text-ink" style={{ fontSize: q(1.55) }}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}

function PollSticker({ poll }: { poll: { question: string; options: [string, string] } }) {
  return (
    <div className="rounded-[2.8cqw] bg-paper text-ink" style={{ marginTop: q(2.6), padding: q(2.6) }}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono font-bold uppercase text-accent-dark" style={{ fontSize: q(1.4), letterSpacing: "0.16em" }}>
          Ankieta
        </span>
        <span className="font-mono uppercase text-steel" style={{ fontSize: q(1.15), letterSpacing: "0.1em" }}>
          Zagłosuj
        </span>
      </div>
      <p className="font-display font-semibold leading-tight tracking-[-0.02em]" style={{ fontSize: q(3), marginTop: q(0.8) }}>
        {poll.question}
      </p>
      <div className="grid grid-cols-2" style={{ gap: q(1.1), marginTop: q(1.5) }}>
        <span
          className="truncate rounded-full bg-ink text-center font-semibold text-paper"
          style={{ fontSize: q(1.75), padding: `${q(1.2)} ${q(1)}` }}
        >
          {poll.options[0]}
        </span>
        <span
          className="truncate rounded-full border border-ink/15 bg-paper-2 text-center font-semibold text-ink"
          style={{ fontSize: q(1.75), padding: `${q(1.2)} ${q(1)}` }}
        >
          {poll.options[1]}
        </span>
      </div>
    </div>
  );
}

function EditorialPreview({
  template,
  product,
  channel,
  className,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel: SocialChannel;
  className?: string;
}) {
  const content = buildTemplateContent(template, product, channel);
  const hasExtra = template.scenario === "compatibility" || template.scenario === "service-trust";
  return (
    <PreviewFrame template={template} product={product} channel={channel} className={className}>
      <PreviewBackdrop format={template.format} />
      <div className="relative z-10 flex h-full flex-col">
        <header className="flex items-start justify-between gap-2" style={{ padding: `${q(4.4)} ${q(4.8)} 0` }}>
          <PreviewBrand />
          <PreviewEyebrow label={content.eyebrow} />
        </header>

        <div className="flex min-h-0 flex-1 flex-col" style={{ padding: `${q(3.4)} ${q(4.8)} 0` }}>
          <PreviewImage product={product} className={hasExtra ? "flex-[0.78]" : "flex-1"} />

          <div style={{ paddingTop: q(2.8) }}>
            <p className="font-mono font-bold uppercase text-accent-dark" style={{ fontSize: q(1.35), letterSpacing: "0.18em" }}>
              {content.eyebrow}
            </p>
            <h3
              className="line-clamp-2 font-display font-semibold leading-[1.02] tracking-[-0.035em] text-ink"
              style={{ fontSize: q(template.format === "portrait" ? 5.4 : 4.8), marginTop: q(0.9) }}
            >
              {content.headline}
            </h3>
            <p className="truncate text-steel" style={{ fontSize: q(1.8), marginTop: q(0.9) }}>
              {content.context}
            </p>
            {template.scenario === "compatibility" && <FitmentStrip content={content} />}
            {template.scenario === "service-trust" && <TrustStrip content={content} />}
            <PreviewPrice content={content} template={template} />
          </div>
        </div>

        <div style={{ padding: `0 ${q(4.8)}` }}>
          <PreviewCta content={content} />
          <PreviewFooter content={content} />
        </div>
        <div style={{ height: q(2.4) }} />
      </div>
    </PreviewFrame>
  );
}

function StoryPreview({
  template,
  product,
  channel,
  className,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel: SocialChannel;
  className?: string;
}) {
  const content = buildTemplateContent(template, product, channel);
  return (
    <PreviewFrame template={template} product={product} channel={channel} className={className}>
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={`${product.shortTitle} — wizualizacja produktu`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,14,18,.92) 0%, rgba(11,14,18,.28) 32%, rgba(11,14,18,.4) 56%, rgba(11,14,18,.94) 100%)",
          }}
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 flex h-full flex-col text-paper">
        <header className="flex items-start justify-between gap-2" style={{ padding: `${q(5)} ${q(5.4)} 0` }}>
          <PreviewBrand light />
          <PreviewEyebrow label={content.eyebrow} light />
        </header>

        <div className="mt-auto flex flex-col" style={{ padding: `${q(6)} ${q(5.4)} ${q(4)}` }}>
          <p className="font-mono font-bold uppercase text-signal" style={{ fontSize: q(1.45), letterSpacing: "0.22em" }}>
            {content.eyebrow}
          </p>
          <h3
            className="line-clamp-3 font-display font-semibold leading-[0.98] tracking-[-0.04em] text-paper"
            style={{ fontSize: q(template.scenario === "tiktok-hook" ? 9.5 : 8.2), marginTop: q(1) }}
          >
            {content.headline}
          </h3>
          <p className="truncate text-paper/65" style={{ fontSize: q(2), marginTop: q(1.2) }}>
            {content.context}
          </p>
          <span className="mt-1 inline-flex w-fit rounded-full bg-white/20 px-2 py-1 font-mono text-paper" style={{ fontSize: q(1.3) }}>
            {content.oem} · {content.grade}
          </span>

          {content.poll ? (
            <PollSticker poll={content.poll} />
          ) : (
            <div
              className="rounded-[2.4cqw] border border-white/15 bg-ink/60 backdrop-blur-sm"
              style={{ marginTop: q(2.6), padding: q(2.4) }}
            >
              <p className="font-mono uppercase text-signal" style={{ fontSize: q(1.2), letterSpacing: "0.14em" }}>
                OEM
              </p>
              <p className="font-mono font-bold text-paper" style={{ fontSize: q(2.8), marginTop: q(0.4) }}>
                {content.oem}
              </p>
              <p className="text-paper/65" style={{ fontSize: q(1.5), marginTop: q(0.4) }}>
                {content.oemStatus} · {content.gradeLong}
              </p>
            </div>
          )}

          <PreviewPrice content={content} template={template} light />
          <PreviewCta content={content} light />
          <PreviewFooter content={content} light />
        </div>
      </div>
    </PreviewFrame>
  );
}

function LandscapePreview({
  template,
  product,
  channel,
  className,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel: SocialChannel;
  className?: string;
}) {
  const content = buildTemplateContent(template, product, channel);
  return (
    <PreviewFrame template={template} product={product} channel={channel} className={className}>
      <PreviewBackdrop format={template.format} />
      <div className="relative z-10 grid h-full" style={{ gridTemplateColumns: "1.1fr 0.9fr" }}>
        <div className="flex min-w-0 flex-col" style={{ padding: `${q(4)} ${q(2.4)} ${q(3.4)} ${q(4.4)}` }}>
          <header className="flex items-center justify-between gap-2">
            <PreviewBrand />
            <PreviewEyebrow label={content.eyebrow} />
          </header>

          <div className="mt-auto">
            <p className="font-mono font-bold uppercase text-accent-dark" style={{ fontSize: q(1.3), letterSpacing: "0.16em" }}>
              {content.oemStatus}
            </p>
            <h3
              className="line-clamp-2 font-display font-semibold leading-[1.02] tracking-[-0.035em] text-ink"
              style={{ fontSize: q(4.4), marginTop: q(0.8) }}
            >
              {content.headline}
            </h3>
            <p className="truncate text-steel" style={{ fontSize: q(1.65), marginTop: q(0.7) }}>
              {content.context}
            </p>
            <PreviewPrice content={content} template={template} />
            <PreviewCta content={content} />
            <PreviewFooter content={content} />
          </div>
        </div>

        <div className="min-h-0" style={{ padding: `${q(3.4)} ${q(4)} ${q(3.4)} 0` }}>
          <PreviewImage product={product} className="h-full rounded-[1.8cqw]" />
        </div>
      </div>
    </PreviewFrame>
  );
}

export function SocialPostPreview({
  template,
  product,
  channel = template.channels[0] ?? "facebook",
  className,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel?: SocialChannel;
  className?: string;
}) {
  if (template.format === "landscape") {
    return <LandscapePreview template={template} product={product} channel={channel} className={className} />;
  }
  if (template.format === "story") {
    return <StoryPreview template={template} product={product} channel={channel} className={className} />;
  }
  return <EditorialPreview template={template} product={product} channel={channel} className={className} />;
}

/* -------------------------------------------------------------------------- */
/*  Karta szablonu                                                            */
/* -------------------------------------------------------------------------- */

export function SocialTemplateCard({
  template,
  product,
  channel,
  selected,
  recommended,
  onSelect,
  className,
}: {
  template: SocialTemplate;
  product: SocialProduct;
  channel: SocialChannel;
  selected: boolean;
  recommended: boolean;
  onSelect: () => void;
  className?: string;
}) {
  const format = SOCIAL_FORMATS[template.format];
  return (
    <article
      className={cn(
        "group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border bg-white/85 p-2.5 transition-all duration-200",
        selected ? "border-ink shadow-soft" : "border-ink/8 hover:border-ink/20 hover:shadow-soft",
        className,
      )}
    >
      <div className="overflow-hidden rounded-xl border border-ink/8 bg-paper-2">
        <SocialPostPreview template={template} product={product} channel={channel} />
      </div>

      <div className="px-1 pb-1 pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[12.5px] font-semibold leading-snug text-ink">{template.name}</span>
          {recommended && ["price-drop", "last-unit", "compatibility"].includes(template.scenario) && (
            <Badge tone="success" className="shrink-0 px-1.5 py-0.5 text-[8px]">
              Dopasowany
            </Badge>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-steel">{template.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-steel">
          <span className="rounded-full bg-ink/[0.055] px-1.5 py-0.5">{format.short}</span>
          <span className="rounded-full bg-ink/[0.055] px-1.5 py-0.5">{channelLabels(template.channels)}</span>
          <span className="rounded-full bg-ink/[0.055] px-1.5 py-0.5">{SCENARIO_LABEL[template.scenario]}</span>
        </div>
      </div>

      {selected && (
        <span
          className="pointer-events-none absolute right-2.5 top-2.5 z-30 grid size-6 place-items-center rounded-full bg-ink text-paper shadow-soft"
          aria-hidden="true"
        >
          <Check className="size-3.5" />
        </span>
      )}

      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`Wybierz szablon: ${template.name} (${format.label})`}
        className="absolute inset-0 z-20 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      />
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Galeria                                                                   */
/* -------------------------------------------------------------------------- */

async function imageToSvgDataUri(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Nie udało się pobrać wizualizacji (${response.status}).`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

async function copyWithFallback(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Schowek API bywa zablokowany poza HTTPS lub bez zgody — próbujemy metody zastępczej.
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("copy-failed");
}

export function TemplateGallery({ products }: { products: SocialProduct[] }) {
  const { show, node } = useToast();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [format, setFormat] = useState<SocialFormat | "all">("all");
  const [channel, setChannel] = useState<SocialChannel>("facebook");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const product = products.find((item) => item.id === productId) ?? products[0];
  const matches = useMemo(() => (product ? matchTemplatesForProduct(product) : []), [product]);
  const applicable = useMemo(() => matches.filter((match) => match.recommended), [matches]);
  const hidden = useMemo(() => matches.filter((match) => !match.recommended), [matches]);
  const visible = useMemo(
    () => applicable.filter((match) => format === "all" || match.template.format === format),
    [applicable, format],
  );
  const selected =
    visible.find((match) => match.template.id === selectedId) ?? visible[0] ?? undefined;
  const template = selected?.template;
  const activeChannel =
    template && template.channels.includes(channel) ? channel : (template?.channels[0] ?? channel);
  const content = useMemo(
    () => (template && product ? buildTemplateContent(template, product, activeChannel) : null),
    [template, product, activeChannel],
  );

  const formatTabs = [
    { id: "all", label: "Wszystkie", count: applicable.length },
    ...SOCIAL_FORMAT_LIST.map((item) => ({
      id: item,
      label: SOCIAL_FORMATS[item].short,
      count: applicable.filter((match) => match.template.format === item).length,
    })),
  ];

  async function copyCaption() {
    if (!content) return;
    try {
      await copyWithFallback(content.full);
      show("Caption skopiowany — z CTA i hashtagami.", "success");
    } catch {
      show("Schowek jest zablokowany. Zaznacz caption i skopiuj ręcznie.", "error");
    }
  }

  async function copyHashtags() {
    if (!content) return;
    try {
      await copyWithFallback(content.hashtags.join(" "));
      show("Hashtagi skopiowane.", "success");
    } catch {
      show("Schowek jest zablokowany. Zaznacz hashtagi i skopiuj ręcznie.", "error");
    }
  }

  async function downloadSvg() {
    if (!template || !product || !content) return;
    setDownloading(true);
    try {
      const imageHref = await imageToSvgDataUri(product.image);
      const svg = buildSocialSvg(template, product, { imageHref, channel: activeChannel });
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `czesci-kruszwica-${template.id}-${product.sku.toLowerCase()}-${template.format}.svg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      show("SVG pobrany — z osadzoną wizualizacją produktu.", "success");
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się wygenerować SVG.", "error");
    } finally {
      setDownloading(false);
    }
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-dashed border-ink/15 bg-white/50 px-4 py-10 text-center text-[12px] text-steel">
        Brak aktywnych produktów w sklepie. Dodaj produkt i opublikuj go, żeby korzystać z szablonów.
      </div>
    );
  }

  return (
    <div>
      {node}

      {/* Sterowanie */}
      <div className="min-w-0 rounded-2xl border border-ink/8 bg-white/80 p-3 sm:p-4">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(180px,0.55fr)_auto] lg:items-end">
          <Field
            label="Produkt"
            hint="Dane pochodzą z aktywnego magazynu — bez ręcznego przepisywania."
            htmlFor="social-template-product"
            className="min-w-0"
          >
            <Select
              id="social-template-product"
              value={product.id}
              onChange={(event) => setProductId(event.target.value)}
              className="text-[12.5px]"
            >
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} · {item.shortTitle} · {item.available} szt.
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Kanał" hint="Wpływa na wersję captionu i eksport." htmlFor="social-template-channel" className="min-w-0">
            <Select
              id="social-template-channel"
              value={activeChannel}
              onChange={(event) => setChannel(event.target.value as SocialChannel)}
              className="text-[12.5px]"
            >
              {SOCIAL_CHANNEL_LIST.map((item) => {
                const supported = !template || template.channels.includes(item);
                return (
                  <option key={item} value={item} disabled={!supported}>
                    {SOCIAL_CHANNELS[item].label}
                    {supported ? "" : " — tylko dla wybranego szablonu"}
                  </option>
                );
              })}
            </Select>
          </Field>

          <div className="min-w-0">
            <span id="social-format-label" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
              Format
            </span>
            <div role="group" aria-labelledby="social-format-label" className="min-w-0">
              <Tabs
                tabs={formatTabs}
                value={format}
                onChange={(value) => setFormat(value as SocialFormat | "all")}
                size="sm"
                className="w-full max-w-full lg:w-auto"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-ink/6 pt-3">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] text-steel">
            <Sparkles className="size-3 text-accent" />
            {applicable.length} {pluralTemplates(applicable.length)} pasuje do tego produktu
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel-light">
            {product.sku} · OEM {product.oem} · {product.oemVerified ? "OEM zweryfikowany" : "OEM do weryfikacji"}
          </span>
          {hidden.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[10px] leading-relaxed text-amber">
              <TriangleAlert className="size-3 shrink-0" />
              Ukryto {hidden.length} {pluralTemplates(hidden.length)}: {hidden.map((match) => match.template.name).join(", ")}.
              {" "}
              {hidden[0]?.warnings[0]}
            </span>
          )}
        </div>
      </div>

      {/* Wybrany szablon */}
      {template && content ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
          <div className="rounded-2xl border border-ink/8 bg-ink p-3">
            <div
              className="mx-auto"
              style={{
                maxWidth:
                  template.format === "story" ? 300 : template.format === "landscape" ? 520 : 420,
              }}
            >
              <SocialPostPreview
                template={template}
                product={product}
                channel={activeChannel}
                className="rounded-xl shadow-pop"
              />
            </div>
            <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-paper/45">
              {SOCIAL_FORMATS[template.format].label} · {SOCIAL_CHANNELS[activeChannel].label} · {product.sku}
            </p>
          </div>

          <section className="flex min-w-0 flex-col rounded-2xl border border-ink/8 bg-white/80 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="u-label text-accent-dark">Wybrany szablon</p>
                <h3 className="mt-1.5 font-display text-[20px] font-semibold tracking-[-0.03em]">{template.name}</h3>
                <p className="mt-1 max-w-lg text-[11.5px] leading-relaxed text-steel">{template.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="dark">{SOCIAL_FORMATS[template.format].short}</Badge>
                <Badge tone="neutral">{SOCIAL_CHANNELS[activeChannel].label}</Badge>
                {selected?.recommended && ["price-drop", "last-unit", "compatibility"].includes(template.scenario) && (
                  <Badge tone="success">Dopasowany</Badge>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {template.channels.map((item) => (
                <span
                  key={item}
                  className={cn(
                    "rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em]",
                    item === activeChannel
                      ? "border-ink bg-ink text-paper"
                      : "border-ink/10 bg-paper/60 text-steel",
                  )}
                >
                  {SOCIAL_CHANNELS[item].label}
                </span>
              ))}
              <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] text-steel-light">
                {content.full.length} znaków
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-ink/10 bg-paper/55 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">
                  Caption · CTA · hashtagi
                </span>
                <span className="font-mono text-[9px] text-steel-light">do skopiowania</span>
              </div>
              <p className="mt-2 max-h-[190px] overflow-y-auto whitespace-pre-line pr-1 text-[11.5px] leading-relaxed text-ink/85 scrollbar-thin">
                {content.full}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="dark" size="sm" onClick={copyCaption} className="h-10 gap-1.5">
                <Copy className="size-3.5" />
                Kopiuj caption
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={downloadSvg}
                loading={downloading}
                className="h-10 gap-1.5"
              >
                <Download className="size-3.5" />
                Pobierz SVG
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={copyHashtags} className="h-10 gap-1.5 text-steel">
                <Copy className="size-3.5" />
                Hashtagi
              </Button>
            </div>

            <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-steel">
              <Check className="mt-0.5 size-3.5 shrink-0 text-moss" />
              Eksport generuje prawdziwy plik SVG z osadzoną wizualizacją produktu. To nie screenshot — typografia
              w pliku może różnić się od podglądu w przeglądarce.
            </p>

            <div className="mt-4 border-t border-ink/6 pt-3">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">Wskazówki</p>
              <ul className="mt-2 space-y-1.5">
                {template.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-steel">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink/6 pt-3 text-[9.5px] text-steel">
              <span className="font-mono uppercase tracking-[0.08em]">{SCENARIO_LABEL[template.scenario]}</span>
              <span className="inline-flex items-center gap-1">
                <ArrowUpRight className="size-3" />
                {content.domain}
              </span>
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-ink/15 bg-white/50 px-4 py-10 text-center">
          <LayoutTemplate className="mx-auto size-6 text-steel-light" />
          <p className="mt-2 text-[12.5px] font-semibold">Brak szablonów w tym formacie</p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-steel">
            Dla wybranego produktu nie ma dopasowanego szablonu w tym formacie. Wybierz inny format albo pokaż wszystkie.
          </p>
          <Button type="button" variant="soft" size="sm" className="mt-3 h-9" onClick={() => setFormat("all")}>
            Pokaż wszystkie formaty
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}

      {/* Biblioteka */}
      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-[17px] font-semibold tracking-[-0.03em]">Biblioteka szablonów</h2>
            <p className="mt-0.5 text-[11px] text-steel">
              {visible.length} {pluralTemplates(visible.length)} w wybranym formacie. Kliknij kartę, żeby zobaczyć pełny podgląd.
            </p>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-steel-light">
            desktop 3 kolumny · mobile 1
          </span>
        </div>

        {visible.length > 0 ? (
          <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
            {visible.map((match) => (
              <SocialTemplateCard
                key={match.template.id}
                template={match.template}
                product={product}
                channel={
                  match.template.channels.includes(activeChannel)
                    ? activeChannel
                    : (match.template.channels[0] ?? "facebook")
                }
                selected={match.template.id === selected?.template.id}
                recommended={match.recommended}
                onSelect={() => setSelectedId(match.template.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-white/50 px-4 py-8 text-center text-[11.5px] text-steel">
            Brak szablonów w tym formacie. Zmień format na „Wszystkie”.
          </div>
        )}
      </div>
    </div>
  );
}
