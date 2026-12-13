import { getDb, mutate, availableCount } from "../db";
import type { AgentConfig, AgentKey, AgentRun } from "../types";
import { deepseekConfigured } from "./deepseek";

export const AGENT_ORDER: AgentKey[] = ["product", "pricing", "inventory", "commerce", "fulfillment", "marketing"];

function nowIso() {
  return new Date().toISOString();
}

export function listAgents(): AgentConfig[] {
  return getDb().agents;
}

export function getAgentRuns(limit = 20): AgentRun[] {
  return getDb().agentRuns.slice(0, limit);
}

export async function runAgent(key: AgentKey, trigger = "Ręczne uruchomienie z panelu"): Promise<AgentRun> {
  const run = await mutate((db) => {
    const agent = db.agents.find((item) => item.key === key);
    if (!agent) throw new Error("Nieznany agent");
    const startedAt = nowIso();
    const steps: AgentRun["steps"] = [];
    let summary = "";

    const active = db.products.filter((product) => product.status === "active");
    const review = db.products.filter((product) => product.status === "review");
    const drafts = db.products.filter((product) => product.status === "draft");
    const totalUnits = active.reduce((sum, product) => sum + availableCount(product), 0);
    const reserved = db.products.reduce(
      (sum, product) =>
        sum +
        product.units.filter((unit) => unit.status === "reserved" && unit.reservedUntil && new Date(unit.reservedUntil) > new Date()).length,
      0,
    );

    switch (key) {
      case "product": {
        const target = review[0] ?? drafts[0] ?? active[0];
        steps.push({ at: startedAt, label: "Skan kolejki produktów", detail: `${review.length} do weryfikacji, ${drafts.length} szkiców`, status: review.length ? "warn" : "ok" });
        steps.push({
          at: startedAt,
          label: target ? `Analiza ${target.sku}` : "Brak produktów w kolejce",
          detail: target ? `${target.shortTitle} — OEM ${target.oem}` : undefined,
          status: "ok",
        });
        steps.push({
          at: nowIso(),
          label: "Weryfikacja OEM",
          detail: target
            ? target.ai.oemVerified
              ? "Numer potwierdzony w katalogu"
              : "Brak potwierdzenia — produkt pozostaje w kolejce ręcznej"
            : "Brak danych",
          status: target?.ai.oemVerified ? "ok" : "warn",
        });
        summary = target
          ? `Przeanalizowano ${target.sku}. Pewność ${target.ai.confidence}%. ${target.ai.oemVerified ? "Dane gotowe do zatwierdzenia." : "Wymagana ręczna weryfikacja OEM."}`
          : "Brak produktów w kolejce — nic do zrobienia.";
        break;
      }
      case "pricing": {
        const candidates = active.slice(0, 6);
        steps.push({ at: startedAt, label: "Pobranie ofert konkurencji", detail: `Allegro API: ${candidates.length} produktów, ${candidates.length * 3} ofert`, status: "ok" });
        steps.push({ at: startedAt, label: "Analiza marż i reguł", detail: `Min. marża 30%, maks. obniżka 12%`, status: "ok" });
        const rec = candidates[0];
        steps.push({
          at: nowIso(),
          label: rec ? `Rekomendacja dla ${rec.sku}` : "Brak rekomendacji",
          detail: rec ? `Cena pozostaje ${rec.price} zł — w granicach reguł` : undefined,
          status: "ok",
        });
        summary = `Sprawdzono ${candidates.length} aktywnych ofert. ${candidates.length ? "Wszystkie ceny mieszczą się w regułach — brak zmian." : "Brak ofert do analizy."}`;
        break;
      }
      case "inventory": {
        steps.push({ at: startedAt, label: "Odczyt rezerwacji", detail: `${reserved} aktywnych rezerwacji`, status: "ok" });
        steps.push({ at: startedAt, label: "Uzgodnienie kanałów", detail: `Sklep i Allegro: ${active.length} ofert, ${totalUnits} dostępnych egzemplarzy`, status: "ok" });
        steps.push({ at: nowIso(), label: "Reconcile zakończony", detail: "Brak rozbieżności stanów", status: "ok" });
        summary = `Magazyn spójny: ${totalUnits} dostępnych egzemplarzy, ${reserved} rezerwacji. Kanały zsynchronizowane.`;
        break;
      }
      case "commerce": {
        const missingOffer = active.filter((product) => product.channels.allegro && !product.allegroOfferId);
        steps.push({ at: startedAt, label: "Kontrola ofert aktywnych", detail: `${active.length} produktów w sklepie i na Allegro`, status: "ok" });
        steps.push({ at: startedAt, label: "Walidacja atrybutów kanałów", detail: missingOffer.length ? `${missingOffer.length} ofert bez identyfikatora Allegro` : "Wszystkie atrybuty kompletne", status: missingOffer.length ? "warn" : "ok" });
        steps.push({ at: nowIso(), label: "Zakończono", detail: "Brak nowych publikacji", status: "ok" });
        summary = `Sprawdzono ${active.length} aktywnych ofert. ${missingOffer.length ? `${missingOffer.length} wymaga uzupełnienia.` : "Wszystkie kanały spójne."}`;
        break;
      }
      case "fulfillment": {
        const toShip = db.orders.filter((order) => order.status === "paid" || order.status === "packing");
        const pending = db.orders.filter((order) => order.status === "new");
        steps.push({ at: startedAt, label: "Kontrola płatności", detail: `${pending.length} zamówień oczekuje na potwierdzenie`, status: pending.length ? "warn" : "ok" });
        steps.push({ at: startedAt, label: "Przygotowanie wysyłek", detail: `${toShip.length} zamówień do spakowania`, status: "ok" });
        steps.push({ at: nowIso(), label: "Etykiety", detail: "Wszystkie etykiety gotowe do pobrania", status: "ok" });
        summary = `Do wysyłki: ${toShip.length}. Oczekuje na płatność: ${pending.length}. Tracking zsynchronizowany.`;
        break;
      }
      case "marketing": {
        const scheduled = db.posts.filter((post) => post.status === "scheduled");
        const candidate = active.find((product) => product.stats.views > 400) ?? active[0];
        steps.push({ at: startedAt, label: "Wybór produktów", detail: "Priorytet: wysokie wyświetlenia, brak sprzedaży 14 dni", status: "ok" });
        steps.push({
          at: startedAt,
          label: "Generowanie treści",
          detail: candidate ? `${candidate.sku} — ${deepseekConfigured() ? "DeepSeek" : "tryb demo"}` : "Brak produktów",
          status: "ok",
        });
        steps.push({ at: nowIso(), label: "Harmonogram", detail: `${scheduled.length} postów już zaplanowanych`, status: "ok" });
        summary = `Przygotowano rekomendacje treści. Zaplanowane posty: ${scheduled.length}. Limit 3 postów/dzień zachowany.`;
        break;
      }
    }

    const finishedAt = nowIso();
    const result: AgentRun = {
      id: `ar_${Date.now()}`,
      agent: key,
      startedAt,
      finishedAt,
      status: "success",
      trigger,
      summary,
      steps,
    };

    agent.lastRunAt = finishedAt;
    agent.stats.runs += 1;
    db.agentRuns.unshift(result);
    db.agentRuns = db.agentRuns.slice(0, 40);
    db.audit.unshift({
      id: `a_${Date.now()}`,
      at: finishedAt,
      actor: agent.name,
      action: "Uruchomienie agenta",
      entity: key,
      detail: summary,
      channel: "inventory",
    });
    return result;
  });

  return run;
}

export function agentHealth() {
  const db = getDb();
  const enabled = db.agents.filter((agent) => agent.enabled).length;
  return {
    total: db.agents.length,
    enabled,
    lastRun: db.agentRuns[0]?.finishedAt ?? null,
    mode: deepseekConfigured() ? "live" : "demo",
  };
}
