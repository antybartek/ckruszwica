import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarDays,
  CalendarClock,
  Eye,
  LayoutTemplate,
  Lightbulb,
  Megaphone,
  MousePointerClick,
  Repeat2,
  ShoppingBag,
  Sparkles,
  Target,
} from "lucide-react";
import { KpiCard, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { availableCount, getDb } from "@/lib/db";
import { formatTime, number, percent, warsawDayKey } from "@/components/dashboard/ops/format";
import {
  MarketingGenerator,
  type MarketingProduct,
  type MarketingChannel,
} from "@/components/dashboard/ops/marketing-generator";
import { PostsBoard, type PostCardRow } from "@/components/dashboard/ops/posts-board";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Marketing",
  description: "Generator treści Marketing AI, harmonogram publikacji i wyniki postów.",
};

const DAY = 86_400_000;

const CHANNEL_TONE: Record<MarketingChannel, string> = {
  facebook: "bg-[#1877f2] text-white",
  instagram: "bg-[#c13584] text-white",
  tiktok: "bg-ink text-white",
  pinterest: "bg-[#b3121b] text-white",
  google: "bg-[#1a73e8] text-white",
};

const CHANNEL_SHORT: Record<MarketingChannel, string> = {
  facebook: "f",
  instagram: "IG",
  tiktok: "TT",
  pinterest: "P",
  google: "G",
};

const CHANNEL_LABEL: Record<MarketingChannel, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  pinterest: "Pinterest",
  google: "Google",
};

export default function MarketingPage() {
  const db = getDb();
  const activeProducts = db.products.filter((product) => product.status === "active");
  const generatorProducts: MarketingProduct[] = activeProducts
    .filter((product) => availableCount(product) > 0)
    .map((product) => ({
      id: product.id,
      sku: product.sku,
      title: product.shortTitle,
      image: product.images[0],
      price: product.price,
      available: availableCount(product),
      grade: product.conditionGrade,
      oem: product.oem,
      donor: [product.brand, product.donor?.model].filter(Boolean).join(" "),
    }));

  const scheduled = db.posts.filter((post) => post.status === "scheduled");
  const published = db.posts.filter((post) => post.status === "published");
  const reach = published.reduce((sum, post) => sum + (post.metrics?.reach ?? 0), 0);
  const clicks = published.reduce((sum, post) => sum + (post.metrics?.clicks ?? 0), 0);
  const conversions = published.reduce((sum, post) => sum + (post.metrics?.orders ?? 0), 0);
  const ctr = reach > 0 ? (clicks / reach) * 100 : 0;

  const dayCounts: Record<string, number> = {};
  for (const post of scheduled) {
    const key = warsawDayKey(post.scheduledAt);
    dayCounts[key] = (dayCounts[key] ?? 0) + 1;
  }

  const now = new Date();
  const week = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(now.getTime() + index * DAY);
    const key = warsawDayKey(date);
    return {
      key,
      date,
      label: index === 0 ? "dziś" : formatDayLabel(date),
      count: dayCounts[key] ?? 0,
      posts: scheduled
        .filter((post) => warsawDayKey(post.scheduledAt) === key)
        .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()),
    };
  });

  const postRows: PostCardRow[] = db.posts.map((post) => {
    const product = db.products.find((entry) => entry.id === post.productId);
    return {
      id: post.id,
      productTitle: product?.shortTitle ?? post.sku,
      sku: post.sku,
      channel: post.channel,
      caption: post.caption,
      hashtags: post.hashtags,
      image: post.image,
      status: post.status,
      scheduledAt: post.scheduledAt,
      publishedAt: post.publishedAt,
      metrics: post.metrics,
    };
  });

  const rule14 = db.priceRules.find((rule) => rule.unit === "days")?.value ?? 14;

  return (
    <div>
      <PageHeader
        eyebrow="Marketing AI"
        title="Marketing"
        description="Treści dopasowane do konkretnego egzemplarza, harmonogram z limitem 3 postów dziennie i uczciwe metryki. Generator korzysta z DeepSeek, gdy klucz jest ustawiony — w przeciwnym razie z szablonu demo."
        actions={
          <>
            <Link
              href="/panel/marketing/szablony"
              className={buttonStyles({ variant: "primary", size: "sm", className: "h-9 gap-1.5" })}
            >
              <LayoutTemplate className="size-3.5" />
              Szablony social
            </Link>
            <Link href="/panel/ceny" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <Sparkles className="size-3.5" />
              Ceny i marże
            </Link>
            <Link href="/panel/agenci" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Megaphone className="size-3.5" />
              Marketing AI
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          label="Zaplanowane"
          value={scheduled.length}
          icon={<CalendarDays className="size-4" />}
          footnote={`limit 3 posty / dzień`}
          tone={scheduled.length > 0 ? "accent" : "default"}
        />
        <KpiCard label="Opublikowane" value={published.length} icon={<Megaphone className="size-4" />} footnote="wszystkie kanały" />
        <KpiCard label="Zasięg" value={number(reach)} icon={<Eye className="size-4" />} footnote="suma metryk postów" />
        <KpiCard
          label="Kliknięcia"
          value={number(clicks)}
          icon={<MousePointerClick className="size-4" />}
          footnote={`CTR ${percent(ctr, 1)}`}
        />
        <KpiCard
          label="Konwersje"
          value={conversions}
          icon={<ShoppingBag className="size-4" />}
          footnote="zamówienia przypisane do postów"
          tone="dark"
        />
      </div>

      <div className="mb-4">
        <Panel
          title="Generator AI"
          subtitle="Wybierz produkt i kanał — treść jest edytowalna przed zapisem"
          action={
            <Badge tone="neutral" className="gap-1">
              <Sparkles className="size-3" />
              {db.posts.length} postów w bazie
            </Badge>
          }
        >
          <MarketingGenerator products={generatorProducts} dayCounts={dayCounts} />
        </Panel>
      </div>

      <div className="mb-4 grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <Panel
          title="Harmonogram 7 dni"
          subtitle="Zaplanowane publikacje według dnia (czas warszawski)"
          action={<Badge tone={week.some((day) => day.count >= 3) ? "warning" : "success"}>limit 3/dzień</Badge>}
        >
          <div className="overflow-x-auto pb-1">
            <div className="grid min-w-[720px] grid-cols-7 gap-2">
              {week.map((day) => {
                const overLimit = day.count >= 3;
                return (
                  <div
                    key={day.key}
                    className={`flex min-h-[164px] flex-col rounded-xl border p-2 ${
                      overLimit ? "border-amber/30 bg-amber-soft/30" : "border-ink/8 bg-paper/40"
                    }`}
                  >
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10.5px] font-semibold capitalize">{day.label}</p>
                      <span
                        className={`font-mono text-[8.5px] font-semibold tabular-nums ${
                          overLimit ? "text-amber" : "text-steel"
                        }`}
                      >
                        {day.count}/3
                      </span>
                    </div>
                    <div className="mt-1.5 flex-1 space-y-1.5">
                      {day.posts.map((post) => (
                        <div key={post.id} className="rounded-lg border border-ink/8 bg-white/80 px-1.5 py-1.5">
                          <div className="flex items-center gap-1">
                            <span
                              className={`grid size-3.5 place-items-center rounded font-mono text-[6.5px] font-bold ${CHANNEL_TONE[post.channel]}`}
                            >
                              {CHANNEL_SHORT[post.channel]}
                            </span>
                            <span className="font-mono text-[8.5px] font-semibold tabular-nums text-ink">
                              {formatTime(post.scheduledAt)}
                            </span>
                          </div>
                          <p className="mt-1 truncate font-mono text-[8px] uppercase tracking-[0.04em] text-steel" title={post.sku}>
                            {post.sku}
                          </p>
                        </div>
                      ))}
                      {day.posts.length === 0 && (
                        <p className="rounded-lg border border-dashed border-ink/10 px-1.5 py-2 text-center text-[8.5px] text-steel-light">
                          wolne
                        </p>
                      )}
                    </div>
                    {overLimit && (
                      <p className="mt-1 font-mono text-[7.5px] uppercase leading-tight tracking-[0.04em] text-amber">
                        przekroczony limit
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-steel">
            <CalendarClock className="mt-0.5 size-3.5 shrink-0" />
            Widok pokazuje wyłącznie posty ze statusem „zaplanowany”. Terminy poza 7-dniowym oknem nie są tu widoczne.
          </p>
        </Panel>

        <section className="grain relative overflow-hidden rounded-2xl bg-ink p-5 text-paper">
          <div className="relative z-10">
            <p className="u-label flex items-center gap-2 text-paper/45">
              <span className="h-px w-5 bg-accent" aria-hidden="true" />
              Strategia, nie spam
            </p>
            <h2 className="mt-2 font-display text-[20px] font-semibold leading-tight tracking-[-0.03em]">
              Dlaczego nie 250 identycznych postów dziennie?
            </h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-paper/60">
              Bo każdy egzemplarz jest inny. Social media karzą powtarzalność, a klient po trzecim identycznym poście
              przestaje rozróżniać ofertę od szumu.
            </p>
            <div className="mt-4 space-y-3">
              <StrategyItem
                icon={<Target className="size-3.5" />}
                title="Limit 3 posty / dzień"
                text="Guardrail Marketing AI. Więcej publikacji nie zwiększa sprzedaży, tylko rozmywa zasięg i budżet."
              />
              <StrategyItem
                icon={<Repeat2 className="size-3.5" />}
                title={`Reguła ${rule14} dni bez sprzedaży`}
                text={`Jeśli egzemplarz nie sprzedał się przez ${rule14} dni, wraca do promocji z nowym kadrem i innym kątem opisu — zamiast kopiować ten sam post.`}
              />
              <StrategyItem
                icon={<Lightbulb className="size-3.5" />}
                title="Jedna sztuka = jedna historia"
                text="OEM, stan, przebieg dawcy i konkretne zdjęcia. Treść opisuje dokładnie ten egzemplarz, który klient dostanie."
              />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-paper/40">Zasięg → kliknięcia → zamówienia</span>
              <Link
                href="/panel/agenci"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-paper/70 hover:text-paper"
              >
                Guardrails
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
        </section>
      </div>

      <Panel
        title="Posty"
        subtitle="Wszystkie treści, statusy i wyniki — akcje zmieniają status w bazie"
        action={<Badge tone="neutral">{db.posts.length} łącznie</Badge>}
      >
        <PostsBoard posts={postRows} />
      </Panel>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {(["facebook", "instagram", "tiktok", "pinterest", "google"] as MarketingChannel[]).map((channel) => (
          <ChannelSummary
            key={channel}
            channel={channel}
            posts={db.posts.filter((post) => post.channel === channel)}
          />
        ))}
      </div>
    </div>
  );
}

function StrategyItem({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-white/10 text-signal">{icon}</span>
      <div>
        <p className="text-[11.5px] font-semibold text-paper">{title}</p>
        <p className="mt-0.5 text-[10.5px] leading-relaxed text-paper/50">{text}</p>
      </div>
    </div>
  );
}

function ChannelSummary({
  channel,
  posts,
}: {
  channel: MarketingChannel;
  posts: { status: string; metrics?: { reach: number; clicks: number; orders: number } }[];
}) {
  const published = posts.filter((post) => post.status === "published");
  const reach = published.reduce((sum, post) => sum + (post.metrics?.reach ?? 0), 0);
  const clicks = published.reduce((sum, post) => sum + (post.metrics?.clicks ?? 0), 0);
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-ink/8 bg-white/70 px-3 py-2.5">
      <span className={`grid size-8 place-items-center rounded-lg font-mono text-[10px] font-bold ${CHANNEL_TONE[channel]}`}>
        {CHANNEL_SHORT[channel]}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11.5px] font-semibold">{CHANNEL_LABEL[channel]}</p>
        <p className="font-mono text-[9px] text-steel">
          {posts.length} postów · {published.length} publikacji
        </p>
      </div>
      <div className="text-right">
        <p className="font-mono text-[10.5px] font-semibold tabular-nums">{number(reach)}</p>
        <p className="font-mono text-[8px] uppercase tracking-[0.06em] text-steel">zasięg · {number(clicks)} klik.</p>
      </div>
    </div>
  );
}

function formatDayLabel(value: Date) {
  const parts = new Intl.DateTimeFormat("pl-PL", {
    timeZone: "Europe/Warsaw",
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).formatToParts(value);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("weekday")} ${get("day")}.${get("month")}`;
}
