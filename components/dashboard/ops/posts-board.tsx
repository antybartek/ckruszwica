"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Eye, Heart, MousePointerClick, PenLine, RotateCcw, Send, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { formatDateTime, number } from "./format";
import { useToast } from "./toast";

export interface PostCardRow {
  id: string;
  productTitle: string;
  sku: string;
  channel: "facebook" | "instagram" | "tiktok" | "pinterest" | "google";
  caption: string;
  hashtags: string[];
  image: string;
  status: "draft" | "scheduled" | "published" | "failed";
  scheduledAt: string;
  publishedAt?: string;
  metrics?: { reach: number; clicks: number; likes: number; orders: number };
}

const CHANNEL: Record<PostCardRow["channel"], { label: string; short: string; tone: string }> = {
  facebook: { label: "Facebook", short: "f", tone: "bg-[#1877f2] text-white" },
  instagram: { label: "Instagram", short: "IG", tone: "bg-[#c13584] text-white" },
  tiktok: { label: "TikTok", short: "TT", tone: "bg-ink text-white" },
  pinterest: { label: "Pinterest", short: "P", tone: "bg-[#b3121b] text-white" },
  google: { label: "Google", short: "G", tone: "bg-[#1a73e8] text-white" },
};

const STATUS: Record<PostCardRow["status"], { label: string; tone: "neutral" | "info" | "success" | "danger" }> = {
  draft: { label: "Szkic", tone: "neutral" },
  scheduled: { label: "Zaplanowany", tone: "info" },
  published: { label: "Opublikowany", tone: "success" },
  failed: { label: "Nieudany", tone: "danger" },
};

const PRIORITY: Record<PostCardRow["status"], number> = { scheduled: 0, draft: 1, published: 2, failed: 3 };

export function PostsBoard({ posts }: { posts: PostCardRow[] }) {
  const router = useRouter();
  const { show, node } = useToast();
  const [tab, setTab] = useState("all");
  const [pending, setPending] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...posts].sort((a, b) => {
        const statusDiff = PRIORITY[a.status] - PRIORITY[b.status];
        if (statusDiff !== 0) return statusDiff;
        return new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime();
      }),
    [posts],
  );

  const tabs = [
    { id: "all", label: "Wszystkie", count: posts.length },
    { id: "scheduled", label: "Zaplanowane", count: posts.filter((post) => post.status === "scheduled").length },
    { id: "published", label: "Opublikowane", count: posts.filter((post) => post.status === "published").length },
    { id: "draft", label: "Szkice", count: posts.filter((post) => post.status === "draft").length },
    { id: "failed", label: "Błędy", count: posts.filter((post) => post.status === "failed").length },
  ];

  const visible = sorted.filter((post) => tab === "all" || post.status === tab);

  async function setStatus(post: PostCardRow, status: "draft" | "scheduled" | "published") {
    setPending(`${post.id}:${status}`);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Nie udało się zmienić statusu posta.");
      show(
        status === "published"
          ? `Post ${post.sku} oznaczony jako opublikowany. W demo nie wysyłamy go do serwisu społecznościowego.`
          : status === "scheduled"
            ? `Post ${post.sku} zaplanowany na ${formatDateTime(post.scheduledAt)}.`
            : `Post ${post.sku} wrócił do szkiców.`,
        status === "published" ? "info" : "success",
      );
      router.refresh();
    } catch (error) {
      show(error instanceof Error ? error.message : "Nie udało się zmienić statusu.", "error");
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      {node}
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/6 pb-3">
        <Tabs tabs={tabs} value={tab} onChange={setTab} size="sm" />
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-steel">
          {visible.length} postów · limit 3/dzień
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Send className="size-5" />}
          title="Brak postów w tym widoku"
          description="Wygeneruj treść powyżej i zapisz ją jako szkic lub zaplanuj publikację."
          className="mt-4 border-ink/10 bg-white/40 py-10"
        />
      ) : (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {visible.map((post) => {
            const channel = CHANNEL[post.channel];
            const status = STATUS[post.status];
            const isPending = pending?.startsWith(post.id);
            return (
              <article key={post.id} className="flex flex-col overflow-hidden rounded-xl border border-ink/8 bg-white/75">
                <div className="flex items-start gap-2.5 p-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-ink/8 bg-paper-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.image} alt="" className="size-full object-cover" loading="lazy" />
                    <span
                      className={cn(
                        "absolute bottom-0.5 right-0.5 grid size-4 place-items-center rounded font-mono text-[7px] font-bold shadow-sm",
                        channel.tone,
                      )}
                    >
                      {channel.short}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[12px] font-semibold" title={post.productTitle}>
                        {post.productTitle}
                      </p>
                      <Badge tone={status.tone} dot>
                        {status.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-steel">
                      {post.sku} · {channel.label}
                    </p>
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-ink/75">{post.caption}</p>
                    {post.hashtags.length > 0 && (
                      <p className="mt-1 line-clamp-1 text-[9.5px] text-ocean">{post.hashtags.join(" ")}</p>
                    )}
                  </div>
                </div>

                {post.status === "published" && post.metrics && (
                  <div className="grid grid-cols-4 divide-x divide-ink/5 border-y border-ink/5 bg-paper/40">
                    <Metric icon={<Eye className="size-2.5" />} label="Zasięg" value={number(post.metrics.reach)} />
                    <Metric icon={<MousePointerClick className="size-2.5" />} label="Kliknięcia" value={number(post.metrics.clicks)} />
                    <Metric icon={<Heart className="size-2.5" />} label="Polubienia" value={number(post.metrics.likes)} />
                    <Metric icon={<ShoppingBag className="size-2.5" />} label="Zamówienia" value={number(post.metrics.orders)} />
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink/5 px-3 py-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[9px] tabular-nums text-steel">
                    <CalendarDays className="size-3" />
                    {post.status === "published" && post.publishedAt
                      ? `opublikowano ${formatDateTime(post.publishedAt)}`
                      : formatDateTime(post.scheduledAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    {post.status !== "published" && (
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setStatus(post, "published")}
                        loading={pending === `${post.id}:published`}
                        disabled={isPending}
                        className="h-7 px-2 text-[10px]"
                        title="Zmienia status w bazie demo — nie wysyła posta do serwisu"
                      >
                        <CheckCircle2 className="size-3" />
                        Publikuj
                      </Button>
                    )}
                    {post.status === "draft" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setStatus(post, "scheduled")}
                        loading={pending === `${post.id}:scheduled`}
                        disabled={isPending}
                        className="h-7 px-2 text-[10px]"
                        title={`Zaplanuj na ${formatDateTime(post.scheduledAt)}`}
                      >
                        <CalendarDays className="size-3" />
                        Zaplanuj
                      </Button>
                    )}
                    {post.status !== "draft" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setStatus(post, "draft")}
                        loading={pending === `${post.id}:draft`}
                        disabled={isPending}
                        className="h-7 px-2 text-[10px] text-steel"
                        title="Przenieś do szkiców"
                      >
                        {post.status === "published" ? <RotateCcw className="size-3" /> : <PenLine className="size-3" />}
                        Szkic
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[10px] leading-relaxed text-steel">
        Akcje zmieniają status w bazie i zapisują wpis w audycie. <strong>Nie</strong> wysyłają treści do Meta, TikTok
        ani Google — te integracje są w demo oznaczone jako połączone wyłącznie konfiguracyjnie. „Zaplanuj” używa terminu
        zapisanego w poście.
      </p>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="px-2 py-1.5 text-center">
      <p className="flex items-center justify-center gap-1 text-[8px] uppercase tracking-[0.06em] text-steel">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 font-mono text-[10.5px] font-semibold tabular-nums">{value}</p>
    </div>
  );
}
