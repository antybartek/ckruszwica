import type { CSSProperties } from "react";
import { PlatformMark } from "@/components/platform/brand-mark";
import { StorePreview } from "@/components/platform/store-preview";
import { CHANNELS, PLATFORM } from "@/lib/platform/config";
import { DEMO_PRODUCTS, STORE_THEMES, themeById } from "@/lib/platform/templates";
import { formatPLN } from "@/lib/utils";

const GRID: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.055) 1px, transparent 1px)",
  backgroundSize: "54px 54px",
};

const GRID_LIGHT: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgba(7,11,26,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(7,11,26,.05) 1px, transparent 1px)",
  backgroundSize: "54px 54px",
};

function Brand({ light = false, size = 38 }: { light?: boolean; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <PlatformMark variant={light ? "light" : "dark"} size={size} />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: size * 0.62, fontWeight: 600, letterSpacing: "-0.055em", color: light ? "#F3F5FB" : "#070B1A" }}>
          Parts<span style={{ color: light ? "#C8FF3D" : "#6C4DFF" }}>Flow</span>
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, letterSpacing: "0.26em", textTransform: "uppercase", color: light ? "rgba(243,245,251,.4)" : "#5A647C", marginTop: 5 }}>
          Commerce infrastructure
        </span>
      </div>
    </div>
  );
}

function ChannelChip({ index, light = false }: { index: number; light?: boolean }) {
  const channel = CHANNELS[index];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        borderRadius: 12,
        border: `1px solid ${light ? "rgba(7,11,26,.12)" : "rgba(255,255,255,.14)"}`,
        background: light ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.05)",
        padding: "10px 14px",
      }}
    >
      <span style={{ display: "grid", placeItems: "center", width: 26, height: 26, borderRadius: 7, background: channel.color, color: channel.ink, fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700 }}>
        {channel.short}
      </span>
      <span style={{ fontSize: 15, fontWeight: 600, color: light ? "#070B1A" : "#F3F5FB" }}>{channel.name}</span>
      <span style={{ display: "grid", placeItems: "center", width: 16, height: 16, borderRadius: 999, background: "#C8FF3D", color: "#070B1A", fontSize: 9, fontWeight: 800, marginLeft: "auto" }}>✓</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Postery                                                                   */
/* -------------------------------------------------------------------------- */

export function PosterHero() {
  return (
    <div style={{ width: 1080, height: 1080, background: "#070B1A", color: "#F3F5FB", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID, position: "absolute", inset: 0, opacity: 0.55 }} />
      <div style={{ position: "absolute", width: 560, height: 560, borderRadius: 999, background: "rgba(108,77,255,.16)", filter: "blur(120px)", right: -120, top: -80 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand light />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(243,245,251,.45)" }}>
            Dla sprzedawców części
          </span>
        </div>

        <div style={{ marginTop: 54 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#6C4DFF", border: "1px solid rgba(108,77,255,.35)", borderRadius: 999, padding: "7px 12px" }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: "#6C4DFF" }} />
            BaseLinker + Shoper + AI. W jednej cenie.
          </span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 134, lineHeight: 0.86, letterSpacing: "-0.06em", fontWeight: 600, margin: "28px 0 0" }}>
            Dodaj raz.
            <br />
            Sprzedaj
            <br />
            <span style={{ color: "#6C4DFF" }}>wszędzie.</span>
          </h1>
          <p style={{ marginTop: 26, maxWidth: 760, fontSize: 24, lineHeight: 1.35, color: "rgba(243,245,251,.62)" }}>
            AI czyta OEM, uzupełnia formularze, usuwa tło ze zdjęć i pisze opis. Publikacja na Allegro, Otomoto, OLX i w Twoim sklepie.
          </p>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", gap: 24 }}>
          <div style={{ width: 250, borderRadius: 16, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", padding: 10 }}>
            <img src="/products/reflektor.svg" alt="" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: 10 }} />
            <div style={{ marginTop: 8, fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", color: "rgba(243,245,251,.4)" }}>OEM 5Q1941005</div>
            <div style={{ marginTop: 3, fontSize: 16, fontWeight: 600 }}>Reflektor LED lewy</div>
            <div style={{ marginTop: 2, fontSize: 13, color: "#C8FF3D" }}>429 zł · 1 szt.</div>
          </div>
          <span style={{ fontSize: 28, color: "#6C4DFF", paddingBottom: 40 }}>→</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, flex: 1 }}>
            {CHANNELS.map((_, index) => (
              <ChannelChip key={index} index={index} />
            ))}
          </div>
        </div>

        <div style={{ marginTop: 28, display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,.1)", paddingTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em" }}>500 zł</span>
            <span style={{ fontSize: 13, color: "rgba(243,245,251,.45)" }}>/ mies. netto · bez prowizji od sprzedaży</span>
          </div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(243,245,251,.4)" }}>
            partsflow.pl
          </span>
        </div>
      </div>
    </div>
  );
}

export function PosterKoszty() {
  const items = [
    ["BaseLinker", 399],
    ["Shoper", 299],
    ["AI opisy", 299],
    ["Foto AI", 149],
    ["Social scheduler", 199],
    ["Feed + analityka", 199],
    ["Faktury / KSeF", 99],
    ["Wdrożenie i opieka", 1400],
  ] as const;
  return (
    <div style={{ width: 1080, height: 1350, background: "#F3F5FB", color: "#070B1A", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID_LIGHT, position: "absolute", inset: 0, opacity: 0.65 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5A647C" }}>Koszt miksu / 12.2026</span>
        </div>

        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 86, lineHeight: 0.94, letterSpacing: "-0.055em", fontWeight: 600, margin: "48px 0 0" }}>
          Ten sam efekt.
          <br />
          <span style={{ color: "#C22B5A" }}>3 043 zł</span> vs <span style={{ color: "#167A55" }}>500 zł</span>.
        </h1>
        <p style={{ marginTop: 16, fontSize: 20, lineHeight: 1.4, color: "#5A647C", maxWidth: 760 }}>
          Pięć narzędzi, które nie rozmawiają ze sobą, plus ktoś, kto skleja je w piątek. PartsFlow robi to w jednym panelu.
        </p>

        <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px" }}>
          {items.map(([name, price], index) => (
            <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #D9DDEA", padding: "11px 0" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16 }}>
                <span style={{ width: 7, height: 7, borderRadius: 999, background: index === 7 ? "#6C4DFF" : "#070B1A", opacity: index === 7 ? 1 : 0.35 }} />
                {name}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 600 }}>{price} zł</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ borderRadius: 18, background: "#F8DDE6", padding: "20px 22px" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C22B5A" }}>Twój stack dziś</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 54, fontWeight: 600, letterSpacing: "-0.05em", color: "#C22B5A", marginTop: 4 }}>3 043 zł</div>
            <div style={{ fontSize: 13, color: "#7A2A44" }}>miesięcznie · 36 516 zł rocznie</div>
          </div>
          <div style={{ borderRadius: 18, background: "#DDF4E6", padding: "20px 22px" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#167A55" }}>PartsFlow</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 54, fontWeight: 600, letterSpacing: "-0.05em", color: "#167A55", marginTop: 4 }}>500 zł</div>
            <div style={{ fontSize: 13, color: "#1F6B4E" }}>miesięcznie · 3 000 zł rocznie</div>
          </div>
        </div>

        <div style={{ marginTop: 22, borderRadius: 18, background: "#070B1A", color: "#F3F5FB", padding: "20px 26px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(243,245,251,.4)" }}>Różnica</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 600, letterSpacing: "-0.05em", color: "#C8FF3D", marginTop: 2 }}>2 543 zł / mies.</div>
          </div>
          <div style={{ textAlign: "right", fontSize: 13, color: "rgba(243,245,251,.5)" }}>
            30 516 zł mniej rocznie
            <br />
            bez prowizji od sprzedaży
          </div>
        </div>

        <div style={{ marginTop: 26, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["Sklep + 4 kanały", "AI: OEM i opisy", "Studio zdjęć", "Posty social", "P24 · PayU · PayPal", "InPost · DPD · DHL", "Magazyn i faktury"].map((label) => (
            <span key={label} style={{ borderRadius: 999, border: "1px solid #D2D6E4", padding: "7px 12px", fontSize: 11, color: "#2F3752", background: "rgba(255,255,255,.55)" }}>
              {label}
            </span>
          ))}
        </div>

        <div style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, border: "1px solid #D9DDEA", borderRadius: 18, padding: "18px 22px", background: "rgba(255,255,255,.5)" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.16em", textTransform: "uppercase", color: "#5A647C" }}>Sprawdź swój stack</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 4 }}>Ile płacisz dziś?</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600 }}>partsflow.pl/koszt</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: "#5A647C", marginTop: 4 }}>kalkulator online →</div>
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.06em", color: "#8A92A8", paddingTop: 16 }}>
          <span>Ceny orientacyjne netto. Źródła: cenniki Base.com, Shoper, widełki rynkowe.</span>
          <span>partsflow.pl</span>
        </div>
      </div>
    </div>
  );
}

export function PosterStory() {
  return (
    <div style={{ width: 1080, height: 1920, background: "#070B1A", color: "#F3F5FB", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID, position: "absolute", inset: 0, opacity: 0.5 }} />
      <div style={{ position: "absolute", width: 600, height: 600, borderRadius: 999, background: "rgba(108,77,255,.15)", filter: "blur(130px)", right: -180, top: 260 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand light />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(243,245,251,.4)" }}>Story / 9:16</span>
        </div>

        <div style={{ marginTop: 70 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 150, lineHeight: 0.82, letterSpacing: "-0.065em", fontWeight: 600, margin: 0 }}>
            Zdjęcie.
            <br />
            <span style={{ color: "#6C4DFF" }}>Oferta.</span>
          </h1>
          <p style={{ marginTop: 22, fontSize: 27, lineHeight: 1.35, color: "rgba(243,245,251,.6)", maxWidth: 800 }}>
            Jedno zdjęcie z magazynu. Cztery kanały. Zero przepisywania.
          </p>
        </div>

        <div style={{ marginTop: 44, display: "flex", justifyContent: "center" }}>
          <div style={{ width: 470, borderRadius: 38, border: "8px solid #151B33", background: "#F3F5FB", color: "#070B1A", overflow: "hidden", boxShadow: "0 50px 100px -30px rgba(0,0,0,.8)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid #E4E7F1" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", color: "#5A647C" }}>Magazyn 09</span>
              <span style={{ borderRadius: 999, background: "#070B1A", color: "#F3F5FB", fontSize: 9, padding: "4px 8px", fontWeight: 600 }}>OEM ✓</span>
            </div>
            <img src="/products/reflektor.svg" alt="" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }} />
            <div style={{ padding: 20 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", color: "#5A647C" }}>OEM 5Q1941005 · STAN A</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 31, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 5, lineHeight: 1.05 }}>Reflektor LED lewy<br />VW Golf VII</div>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 14, borderTop: "1px solid #E4E7F1", paddingTop: 12 }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 600 }}>429 zł</span>
                <span style={{ borderRadius: 999, background: "#6C4DFF", color: "#fff", fontSize: 11, padding: "7px 12px", fontWeight: 600 }}>Dodaj do koszyka</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 38, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {CHANNELS.map((channel) => (
            <span key={channel.key} style={{ display: "flex", alignItems: "center", gap: 7, border: "1px solid rgba(255,255,255,.14)", borderRadius: 999, padding: "8px 12px", fontSize: 12, color: "rgba(243,245,251,.75)" }}>
              <span style={{ display: "grid", placeItems: "center", width: 18, height: 18, borderRadius: 5, background: channel.color, color: channel.ink, fontFamily: "var(--font-mono)", fontSize: 6, fontWeight: 700 }}>{channel.short}</span>
              {channel.name}
            </span>
          ))}
        </div>

        <div style={{ marginTop: 54, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            ["01", "Zdjęcie", "z magazynu"],
            ["02", "AI czyta", "OEM i formularze"],
            ["03", "Publikacja", "4 kanały"],
            ["04", "Sprzedaż", "stan 1 → 0"],
          ].map(([number, title, note]) => (
            <div key={number} style={{ borderTop: "1px solid rgba(255,255,255,.14)", paddingTop: 12 }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "#6C4DFF", letterSpacing: "0.12em" }}>{number}</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{title}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(243,245,251,.35)", marginTop: 3, letterSpacing: "0.04em" }}>{note}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 28, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, borderRadius: 18, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", padding: "18px 22px" }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(243,245,251,.4)" }}>Jeden pakiet</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 3 }}>500 zł/mies. <span style={{ color: "rgba(243,245,251,.4)", fontSize: 14, fontWeight: 400 }}>lub 3 000 zł/rok</span></div>
          </div>
          <span style={{ borderRadius: 999, background: "#6C4DFF", color: "#fff", fontSize: 12, fontWeight: 600, padding: "9px 14px" }}>Zamów wdrożenie →</span>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,.1)", paddingTop: 24 }}>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 62, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 0.9 }}>90 sekund</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(243,245,251,.4)", marginTop: 8 }}>od zdjęcia do publikacji</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(243,245,251,.4)" }}>PartsFlow</div>
            <div style={{ fontSize: 18, marginTop: 6 }}>500 zł/mies.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PosterAi() {
  return (
    <div style={{ width: 1080, height: 1080, background: "#F3F5FB", color: "#070B1A", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID_LIGHT, position: "absolute", inset: 0, opacity: 0.6 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5A647C" }}>AI / OEM</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 40, alignItems: "center", marginTop: 50 }}>
          <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", background: "#E4E7F1", border: "1px solid #D5DAE7" }}>
            <img src="/products/reflektor.svg" alt="" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: "22% 18% 40% 18%", border: "2px solid #167A55", borderRadius: 6 }} />
            <div style={{ position: "absolute", left: "18%", top: "22%", transform: "translateY(-100%)", background: "#167A55", color: "#fff", fontFamily: "var(--font-mono)", fontSize: 9, padding: "4px 7px", borderRadius: "4px 4px 0 0" }}>TABLICZKA / OEM</div>
            <div style={{ position: "absolute", left: 16, bottom: 16, borderRadius: 999, background: "#070B1A", color: "#C8FF3D", padding: "7px 11px", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em" }}>OCR · 96%</div>
          </div>

          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 82, lineHeight: 0.93, letterSpacing: "-0.06em", fontWeight: 600, margin: 0 }}>
              AI czyta OEM.
              <br />
              <span style={{ color: "#167A55" }}>Ty zatwierdzasz.</span>
            </h1>
            <p style={{ marginTop: 18, fontSize: 19, lineHeight: 1.45, color: "#5A647C" }}>
              Numer musi trafić do katalogu. Poniżej 80% pewności produkt idzie do człowieka — nie do publikacji.
            </p>
            <div style={{ marginTop: 22, display: "grid", gap: 8 }}>
              {[
                ["Numer OEM", "5Q1941005"],
                ["Część", "Reflektor LED, lewy"],
                ["Pojazd", "VW Golf VII 2012–2019"],
                ["Formularz", "27/27 pól"],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #D9DDEA", padding: "10px 0" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: "#5A647C" }}>{label}</span>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{value} <span style={{ color: "#167A55" }}>✓</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#070B1A", color: "#F3F5FB", borderRadius: 16, padding: "20px 24px" }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>AI rekomenduje. Backend egzekwuje.</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(243,245,251,.45)" }}>PartsFlow · 500 zł/mies.</span>
        </div>
      </div>
    </div>
  );
}

export function PosterSzablony() {
  const themes = [themeById("torque"), themeById("osiedle"), themeById("aukcja")];
  return (
    <div style={{ width: 1080, height: 1080, background: "#F3F5FB", color: "#070B1A", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID_LIGHT, position: "absolute", inset: 0, opacity: 0.6 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5A647C" }}>Szablony / edytor</span>
        </div>

        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 100, lineHeight: 0.9, letterSpacing: "-0.06em", fontWeight: 600, margin: "36px 0 0" }}>
          12 szablonów.
          <br />
          <span style={{ color: "#6C4DFF" }}>Edytor w 3 minuty.</span>
        </h1>

        <div style={{ marginTop: 30, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {themes.map((theme) => (
            <div key={theme.id} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid #D9DDEA", background: "#fff", boxShadow: "0 20px 40px -28px rgba(7,11,26,.45)" }}>
              <div style={{ height: 360, overflow: "hidden" }}>
                <div style={{ width: 620, transform: "scale(0.48)", transformOrigin: "top left", pointerEvents: "none" }}>
                  <StorePreview theme={theme} />
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderTop: "1px solid #D9DDEA", fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", color: "#5A647C" }}>
                <span style={{ color: "#070B1A", fontWeight: 600 }}>{theme.name}</span>
                <span>{theme.tokens.layout}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid #D9DDEA", paddingTop: 20 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {["Bez kodu", "Na żywo", "Wersje"].map((label) => (
              <span key={label} style={{ borderRadius: 999, border: "1px solid #D9DDEA", padding: "7px 12px", fontSize: 11, color: "#5A647C" }}>{label}</span>
            ))}
          </div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#5A647C" }}>partsflow.pl/szablony</span>
        </div>
      </div>
    </div>
  );
}

export function PosterRafal() {
  return (
    <div style={{ width: 1080, height: 1080, background: "#F3F5FB", color: "#070B1A", position: "relative", overflow: "hidden", padding: 70, boxSizing: "border-box" }}>
      <div style={{ ...GRID_LIGHT, position: "absolute", inset: 0, opacity: 0.65 }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Brand />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5A647C" }}>Case study / Rafał</span>
        </div>

        <p style={{ marginTop: 54, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C22B5A" }}>Wcześniej / miks narzędzi</p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 100, lineHeight: 0.85, letterSpacing: "-0.06em", fontWeight: 600, color: "#C22B5A" }}>3 000 zł</span>
          <span style={{ fontSize: 22, color: "#5A647C" }}>/ mies.</span>
        </div>
        <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 30, color: "#6C4DFF" }}>→</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#167A55" }}>Dziś / PartsFlow</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 100, lineHeight: 0.85, letterSpacing: "-0.06em", fontWeight: 600, color: "#167A55" }}>3 000 zł</span>
          <span style={{ fontSize: 22, color: "#5A647C" }}>/ rok</span>
        </div>

        <div style={{ marginTop: 36, borderTop: "1px solid #D9DDEA", paddingTop: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
          <div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "#5A647C" }}>Zostaje w kieszeni</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, letterSpacing: "-0.05em", fontWeight: 600, color: "#070B1A", marginTop: 4 }}>33 000 zł / rok</p>
          </div>
          <span style={{ borderRadius: 999, background: "#C8FF3D", color: "#070B1A", padding: "10px 16px", fontSize: 12, fontWeight: 600 }}>Policz swój stack →</span>
        </div>

        <div style={{ marginTop: 30, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, borderTop: "1px solid #D9DDEA", paddingTop: 18 }}>
          <div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "#C22B5A" }}>Wcześniej</p>
            <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 5 }}>
              {["osobna synchronizacja", "strona od agencji", "ręczne stany w Excelu", "poprawki po godzinach"].map((item) => (
                <li key={item} style={{ fontSize: 14, color: "#5A647C" }}>— {item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.14em", textTransform: "uppercase", color: "#167A55" }}>Dziś</p>
            <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 5 }}>
              {["sklep + 4 kanały", "AI, zdjęcia i opisy", "faktury, KSeF i etykiety", "jeden panel i jeden stan"].map((item) => (
                <li key={item} style={{ fontSize: 14, color: "#070B1A" }}>✓ {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: 24, borderRadius: 16, background: "#070B1A", color: "#F3F5FB", padding: "16px 20px" }}>
          <span style={{ fontSize: 14 }}>Wdrożenie w 3–10 dni · migracja w cenie</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "#C8FF3D" }}>500 / mies. · 3 000 / rok · 9 000 SELF</span>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderTop: "1px solid #D9DDEA", paddingTop: 18 }}>
          <p style={{ maxWidth: 640, fontSize: 19, lineHeight: 1.35, color: "#070B1A" }}>
            „Nie potrzebowałem kolejnego systemu. Potrzebowałem, żeby ktoś w końcu policzył, ile mnie kosztuje chaos.”
          </p>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#5A647C" }}>partsflow.pl</span>
        </div>
      </div>
    </div>
  );
}

export function PosterOg() {
  return (
    <div style={{ width: 1200, height: 628, background: "#070B1A", color: "#F3F5FB", position: "relative", overflow: "hidden", padding: 56, boxSizing: "border-box" }}>
      <div style={{ ...GRID, position: "absolute", inset: 0, opacity: 0.5 }} />
      <div style={{ position: "absolute", width: 460, height: 460, borderRadius: 999, background: "rgba(108,77,255,.18)", filter: "blur(100px)", right: -80, top: -100 }} />
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 36, height: "100%", alignItems: "center" }}>
        <div>
          <Brand light size={34} />
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 66, lineHeight: 0.92, letterSpacing: "-0.055em", fontWeight: 600, margin: "26px 0 0" }}>
            Jeden system
            <br />
            <span style={{ color: "#6C4DFF" }}>zamiast pięciu.</span>
          </h1>
          <p style={{ marginTop: 14, fontSize: 17, lineHeight: 1.4, color: "rgba(243,245,251,.6)", maxWidth: 560 }}>
            AI czyta OEM, uzupełnia formularze, przygotowuje zdjęcia i publikuje na Allegro, Otomoto, OLX i w Twoim sklepie.
          </p>
          <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ borderRadius: 999, background: "#6C4DFF", color: "#fff", padding: "9px 14px", fontSize: 13, fontWeight: 600 }}>500 zł/mies.</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(243,245,251,.45)" }}>bez prowizji · wdrożenie w cenie</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {CHANNELS.map((channel) => (
            <div key={channel.key} style={{ border: "1px solid rgba(255,255,255,.14)", borderRadius: 14, background: "rgba(255,255,255,.05)", padding: 14 }}>
              <span style={{ display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: 7, background: channel.color, color: channel.ink, fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700 }}>{channel.short}</span>
              <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600 }}>{channel.name}</div>
              <div style={{ marginTop: 3, fontSize: 9, color: "rgba(243,245,251,.4)" }}>{channel.role}</div>
            </div>
          ))}
          <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "space-between", border: "1px solid rgba(200,255,61,.25)", borderRadius: 14, background: "rgba(200,255,61,.08)", padding: "12px 14px" }}>
            <span style={{ fontSize: 12, color: "#C8FF3D" }}>Zamówienie zsynchronizowane</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "rgba(200,255,61,.7)" }}>0 rozjazdów</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Poster({ id }: { id: string }) {
  switch (id) {
    case "hero":
      return <PosterHero />;
    case "porownanie":
      return <PosterKoszty />;
    case "story":
      return <PosterStory />;
    case "ai":
      return <PosterAi />;
    case "szablony":
      return <PosterSzablony />;
    case "rafal":
      return <PosterRafal />;
    case "og":
      return <PosterOg />;
    default:
      return <PosterHero />;
  }
}

export function posterTitle(id: string) {
  const product = DEMO_PRODUCTS[0];
  if (id === "hero") return `${PLATFORM.promise} ${formatPLN(product.price)}`;
  return PLATFORM.promise;
}
