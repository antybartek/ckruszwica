import Link from "next/link";
import type { Metadata } from "next";
import {
  Bot,
  Boxes,
  Clock,
  Cpu,
  Database,
  Eye,
  FileWarning,
  KeyRound,
  Lock,
  Plug,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Workflow,
  Zap,
} from "lucide-react";
import { PageHeader, Panel, InlineAlert } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { getDb } from "@/lib/db";
import { getAgentRuns, listAgents } from "@/lib/ai/agents";
import { DEEPSEEK_MODEL, aiMode, deepseekConfigured } from "@/lib/ai/deepseek";
import { formatDateTime, number, warsawDayKey } from "@/components/dashboard/ops/format";
import { AgentsCommand, type AgentCardAgent } from "@/components/dashboard/agents/agents-command";
import { AiStatusPanel } from "@/components/dashboard/agents/ai-status-panel";
import { AgentPipeline } from "@/components/dashboard/agents/pipeline";
import { RunsTimeline, type RunTimelineRow } from "@/components/dashboard/agents/runs-timeline";
import { AUTONOMY_META } from "@/components/dashboard/agents/agent-meta";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenci AI",
  description: "Centrum dowodzenia agentami AI: autonomia, narzędzia, guardrails i uruchomienia.",
};

export default function AgentsPage() {
  const db = getDb();
  const agents = listAgents();
  const runs = getAgentRuns(40)
    .slice()
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 10);
  const enabled = agents.filter((agent) => agent.enabled);
  const todayKey = warsawDayKey(new Date());
  const runsToday = db.agentRuns.filter((run) => warsawDayKey(run.startedAt) === todayKey).length;
  const savedMinutes = agents.reduce((sum, agent) => sum + agent.stats.savedMinutes, 0);
  const lastRunAt = runs[0]?.finishedAt ?? runs[0]?.startedAt;

  const agentCards: AgentCardAgent[] = agents.map((agent) => ({
    key: agent.key,
    name: agent.name,
    role: agent.role,
    model: agent.model,
    autonomy: agent.autonomy,
    enabled: agent.enabled,
    tools: agent.tools,
    guardrails: agent.guardrails,
    lastRunAt: agent.lastRunAt,
    stats: agent.stats,
  }));

  const agentNames = new Map(agents.map((agent) => [agent.key, agent.name]));
  const runRows: RunTimelineRow[] = runs.map((run) => ({
    id: run.id,
    agent: run.agent,
    agentName: agentNames.get(run.agent) ?? run.agent,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt,
    status: run.status,
    trigger: run.trigger,
    summary: run.summary,
    steps: run.steps,
  }));

  const autonomyCounts = {
    manual: agents.filter((agent) => agent.autonomy === "manual").length,
    assisted: agents.filter((agent) => agent.autonomy === "assisted").length,
    auto: agents.filter((agent) => agent.autonomy === "auto").length,
  };

  return (
    <div>
      <PageHeader
        eyebrow="Centrum dowodzenia"
        title="Agenci AI"
        description="Sześć agentów obsługuje łańcuch od identyfikacji części po marketing. Każdy ma model, autonomię, narzędzia i guardrails — a uruchomienie zostawia ślad w audycie."
        actions={
          <>
            <a href="#zasady" className={buttonStyles({ variant: "outline", size: "sm", className: "h-9 gap-1.5" })}>
              <ShieldCheck className="size-3.5" />
              Zasady
            </a>
            <Link href="/panel/ustawienia" className={buttonStyles({ variant: "dark", size: "sm", className: "h-9 gap-1.5" })}>
              <Plug className="size-3.5" />
              Integracje
            </Link>
          </>
        }
      />

      <div className="mb-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <AiStatusPanel
          initial={{
            mode: aiMode(),
            configured: deepseekConfigured(),
            provider: "DeepSeek",
            model: DEEPSEEK_MODEL,
            vision: "demo",
            visionNote:
              "DeepSeek API obsługuje tekst i rozumowanie, nie obrazy. Warstwa vision jest wymiennym adapterem — w produkcji podłącz osobny model OCR/vision (np. GPT-4o).",
          }}
        />

        <Panel title="Stan systemu" subtitle="Konfiguracja i aktywność agentów">
          <div className="grid grid-cols-2 gap-2.5">
            <SummaryMetric icon={<Bot className="size-3.5" />} label="Aktywni agenci" value={`${enabled.length}/${agents.length}`} />
            <SummaryMetric icon={<Zap className="size-3.5" />} label="Uruchomienia dziś" value={number(runsToday)} />
            <SummaryMetric icon={<Timer className="size-3.5" />} label="Oszczędzone minuty" value={number(savedMinutes)} />
            <SummaryMetric icon={<Clock className="size-3.5" />} label="Ostatni run" value={lastRunAt ? formatDateTime(lastRunAt) : "brak"} />
          </div>
          <div className="mt-3 border-t border-ink/6 pt-3">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-steel">Autonomia</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(["manual", "assisted", "auto"] as const).map((key) => (
                <Badge key={key} tone={AUTONOMY_META[key].tone} className="gap-1.5">
                  {AUTONOMY_META[key].short}
                  <span className="font-mono normal-case opacity-70">{autonomyCounts[key]}</span>
                </Badge>
              ))}
            </div>
          </div>
          <p className="mt-2.5 text-[10px] leading-relaxed text-steel">
            Agent Inventory Sync działa deterministycznie (bez LLM). Pozostałe korzystają z DeepSeek albo z silnika
            lokalnego, gdy brak klucza.
          </p>
        </Panel>
      </div>

      {agents.some((agent) => !agent.enabled) && (
        <div className="mb-4">
          <InlineAlert tone="warning" title="Część agentów jest wyłączona">
            Wyłączony agent nie uruchomi się z panelu. Konfiguracja zapisuje się realnie i jest widoczna w audycie.
          </InlineAlert>
        </div>
      )}

      <div className="mb-4">
        <Panel
          title="Agenci operacyjni"
          subtitle="Status, autonomia, narzędzia, guardrails i uruchomienie z konsolą kroków"
          action={<Badge tone="neutral">{enabled.length} aktywnych</Badge>}
        >
          <AgentsCommand agents={agentCards} />
        </Panel>
      </div>

      <div className="mb-4">
        <AgentPipeline />
      </div>

      <div className="mb-4">
        <Panel
          title="Ostatnie uruchomienia"
          subtitle="agentRuns — kliknij wpis, aby zobaczyć pełny timeline kroków"
          action={<span className="font-mono text-[10px] uppercase tracking-[0.12em] text-steel">{runRows.length} wpisów</span>}
        >
          <RunsTimeline runs={runRows} />
        </Panel>
      </div>

      <div className="mb-4" id="zasady">
        <Panel
          title="Zasady bezpieczeństwa"
          subtitle="Guardrails systemowe — wspólne dla panelu i agentów"
          action={<Badge tone="success">egzekwowane po stronie backendu</Badge>}
        >
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                icon: <Lock className="size-4" />,
                title: "AI nie zmienia stanów bezpośrednio",
                text: "Agent wywołuje te same endpointy co panel. Walidacja, limity i audyt działają identycznie — brak obejścia API.",
              },
              {
                icon: <Boxes className="size-4" />,
                title: "Rezerwacja transakcyjna",
                text: "Egzemplarz blokowany jest w jednej transakcji na 30 minut. Dwa koszyki nie kupią tej samej sztuki.",
              },
              {
                icon: <ScanLine className="size-4" />,
                title: "OEM weryfikowany",
                text: "Kompatybilność deklarowana tylko po potwierdzeniu numeru w katalogu. Pewność < 80% kieruje produkt do człowieka.",
              },
              {
                icon: <Eye className="size-4" />,
                title: "Publikacja po akceptacji",
                text: "Commerce AI przygotowuje ofertę, ale publikacja wymaga zatwierdzenia. Brak automatycznego wystawiania bez kontroli.",
              },
              {
                icon: <TrendingUp className="size-4" />,
                title: "Limity cenowe",
                text: "Minimalna marża, maksymalna obniżka i cena minimalna są twardymi widełkami. AI nie zejdzie poniżej progu.",
              },
              {
                icon: <FileWarning className="size-4" />,
                title: "Pełny audyt",
                text: "Każda zmiana ceny, statusu, publikacji i konfiguracji agenta ma wpis: kto, co, kiedy i w jakim kanale.",
              },
            ].map((rule) => (
              <div key={rule.title} className="rounded-xl border border-ink/8 bg-paper/40 p-3">
                <span className="grid size-8 place-items-center rounded-lg bg-white text-steel">{rule.icon}</span>
                <p className="mt-2 text-[12px] font-semibold">{rule.title}</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-steel">{rule.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/6 pt-3 text-[10px] text-steel">
            <span className="inline-flex items-center gap-1.5">
              <Database className="size-3.5" />
              Reguły cenowe pochodzą z db.priceRules; guardrails agentów z db.agents.
            </span>
            <Link href="/panel/ceny" className="font-semibold text-ink hover:text-accent">
              Zobacz reguły cenowe →
            </Link>
          </div>
        </Panel>
      </div>

      <Panel
        title="Jak podłączyć DeepSeek"
        subtitle="Konfiguracja przez zmienne środowiskowe — bez ujawniania klucza w panelu"
        action={
          <Badge tone={deepseekConfigured() ? "success" : "warning"} dot>
            {deepseekConfigured() ? "klucz wykryty" : "tryb demo"}
          </Badge>
        }
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <ol className="space-y-2.5">
              {[
                "Skopiuj plik .env.example do .env.local (lub ustaw zmienne w hostingu).",
                "Ustaw DEEPSEEK_API_KEY. Klucz pozostaje po stronie serwera — API statusu nigdy go nie zwraca.",
                "Model ustaw przez DEEPSEEK_MODEL (domyślnie deepseek-chat).",
                "Zrestartuj proces Next.js. Panel pokaże tryb live; przy błędzie API wróci do reguł demo.",
              ].map((step, index) => (
                <li key={step} className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink font-mono text-[9px] font-bold text-paper">
                    {index + 1}
                  </span>
                  <span className="text-[11px] leading-relaxed text-ink/75">{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber/20 bg-amber-soft/40 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber">
              <Cpu className="mt-0.5 size-3.5 shrink-0" />
              DeepSeek obsługuje tekst, nie obrazy. Vision adapter (OCR tabliczki, ocena zdjęć) to osobna warstwa —
              obecnie demo. W produkcji podłącz model vision/OCR i wskaż go w konfiguracji agenta Product AI.
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-ink/10 bg-ink">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/50">
                <KeyRound className="size-3" />
                .env.local
              </span>
              <span className="font-mono text-[8px] text-paper/30">bez commitowania</span>
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-[10.5px] leading-relaxed text-paper/80">
              <code>{`# warstwa tekstowa i rozumowanie
DEEPSEEK_API_KEY=sk-...

# domyślny model
DEEPSEEK_MODEL=deepseek-chat

# opcjonalnie własny endpoint proxy
DEEPSEEK_BASE_URL=https://api.deepseek.com

# vision adapter — osobna integracja,
# nie jest częścią DeepSeek API`}</code>
            </pre>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-3 py-2 text-[9px] text-paper/40">
              <span className="inline-flex items-center gap-1.5">
                <Workflow className="size-3" />
                {aiMode() === "live" ? "Aktywny tryb live" : "Fallback: lokalny generator demo"}
              </span>
              <a href="/api/ai/status" target="_blank" rel="noreferrer" className="font-semibold text-paper/60 hover:text-paper">
                status JSON
              </a>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ink/6 pt-3 text-[10px] text-steel">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3.5" />
            Modele: Product AI, Pricing AI, Commerce AI, Fulfillment AI, Marketing AI.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="size-3.5" />
            Inventory Sync: deterministyczny, bez LLM.
          </span>
        </div>
      </Panel>

      <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-steel">
        {enabled.length} aktywnych agentów · {number(agents.reduce((sum, agent) => sum + agent.stats.runs, 0))} uruchomień w historii
      </p>
    </div>
  );
}

function SummaryMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink/8 bg-paper/40 px-2.5 py-2">
      <p className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.1em] text-steel">
        {icon}
        {label}
      </p>
      <p className="mt-1 truncate font-mono text-[11.5px] font-semibold tabular-nums" title={value}>
        {value}
      </p>
    </div>
  );
}
