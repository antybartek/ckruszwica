import {
  BadgePercent,
  Boxes,
  Megaphone,
  ScanLine,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { AgentKey } from "@/lib/types";

export const AGENT_ICON: Record<AgentKey, LucideIcon> = {
  product: ScanLine,
  pricing: BadgePercent,
  inventory: Boxes,
  commerce: Store,
  fulfillment: Truck,
  marketing: Megaphone,
};

export const AGENT_TINT: Record<AgentKey, string> = {
  product: "bg-accent-soft text-accent-dark",
  pricing: "bg-ocean-soft text-ocean",
  inventory: "bg-moss-soft text-moss",
  commerce: "bg-amber-soft text-amber",
  fulfillment: "bg-ink/[0.07] text-ink",
  marketing: "bg-rust-soft text-rust",
};

export const AUTONOMY_META: Record<
  "manual" | "assisted" | "auto",
  { label: string; short: string; hint: string; tone: "neutral" | "info" | "success" }
> = {
  manual: {
    label: "Manualna",
    short: "manual",
    hint: "Agent tylko przygotowuje materiał — każdy krok uruchamiasz ręcznie z panelu.",
    tone: "neutral",
  },
  assisted: {
    label: "Wspomagana",
    short: "assisted",
    hint: "Agent proponuje i przygotowuje zmiany, ale publikacja lub zapis wymaga akceptacji człowieka.",
    tone: "info",
  },
  auto: {
    label: "Automatyczna",
    short: "auto",
    hint: "Agent wykonuje rutynowe kroki sam w granicach guardrails; każde zdarzenie trafia do audytu.",
    tone: "success",
  },
};
