import { useState } from "react";
import { CITIES, HYPOTHESES, type AppScreen, type CityId, type HypothesisId } from "./data";
import { AnimatedBackground, C, Footer, IfpeBadge, LogoPill, SectionLabel, TagPill } from "./ui";

function MissionCard({ badge, title, body, hypothesis, isEditable, onHypothesisChange, visible }: {
  badge: string; title: string; body: string; hypothesis: string;
  isEditable: boolean; onHypothesisChange?: (v: string) => void; visible: boolean;
}) {
  return (
    <div style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "20px 20px 18px", marginBottom: 24 }}>
      <div style={{ opacity: visible ? 1 : 0, transition: "opacity 0.15s ease-in-out" }}>
        <div style={{ marginBottom: 12 }}>
          <TagPill label={badge} bg="#0D2818" color={C.green} border={C.greenDark} />
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 22, fontWeight: 500, color: C.textPrimary, lineHeight: 1.35, marginBottom: 12 }}>
          {title}
        </div>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, color: C.textSecondary, lineHeight: 1.65, margin: "0 0 14px" }}>
          {body}
        </p>
        {isEditable ? (
          <textarea
            value={hypothesis}
            onChange={(e) => onHypothesisChange?.(e.target.value)}
            placeholder="💡 Escreva aqui o que você acha que vai acontecer antes de simular..."
            rows={2}
            style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.skyBlue58, background: "rgba(31,111,235,0.08)", border: "0.5px solid rgba(31,111,235,0.30)", borderRadius: 6, padding: "8px 12px", lineHeight: 1.5, marginTop: 8, width: "100%", boxSizing: "border-box" as const, resize: "none", outline: "none", cursor: "text", display: "block" }}
          />
        ) : (
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.green, background: "rgba(74,222,128,0.07)", border: "0.5px solid rgba(74,222,128,0.25)", borderRadius: 6, padding: "8px 12px", lineHeight: 1.5, marginTop: 8 }}>
            {hypothesis}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── HypothesisCard ───────────────────────────────────────────────────────────

function HypothesisCard({ hyp, isSelected, isHovered, onSelect, onHover }: {
  hyp: (typeof HYPOTHESES)[number]; isSelected: boolean; isHovered: boolean;
  onSelect: () => void; onHover: (v: boolean) => void;
}) {
  return (
    <button onClick={onSelect} onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)}
      style={{ all: "unset", cursor: "pointer", display: "block", background: isSelected ? "#0D2818" : C.surface, border: (isSelected || isHovered) ? `0.5px solid ${C.green}` : `0.5px solid ${C.border}`, borderRadius: 8, padding: 14, transition: "all 0.15s ease", textAlign: "left" as const }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <TagPill label={hyp.badge} />
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: hyp.dot, flexShrink: 0 }} />
      </div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 500, color: C.textPrimary, lineHeight: 1.35, marginBottom: 6 }}>{hyp.title}</div>
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.textSecondary, lineHeight: 1.5, margin: "0 0 10px" }}>{hyp.desc}</p>
    </button>
  );
}

// ─── CityPill ─────────────────────────────────────────────────────────────────

function CityPill({ city, isSelected, onClick }: { city: (typeof CITIES)[number]; isSelected: boolean; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, background: isSelected ? "#0D2818" : C.surface, border: (isSelected || hovered) ? `0.5px solid ${C.green}` : `0.5px solid ${C.border}`, borderRadius: 8, padding: "6px 14px", transition: "all 0.15s ease" }}>
      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: isSelected ? C.green : hovered ? "#C9D1D9" : C.textSecondary, transition: "color 0.15s ease" }}>{city.name}</span>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#4D78AB" }}>{city.pop}</span>
    </button>
  );
}

// ─── Screen 1 ─────────────────────────────────────────────────────────────────

export default function HomePage({ onStart, onNavigate }: { onStart: (hId: HypothesisId, cId: CityId, text: string) => void; onNavigate: (s: AppScreen) => void }) {
  const [selectedHyp, setSelectedHyp] = useState<HypothesisId>("vacina");
  const [displayedHypId, setDisplayedHypId] = useState<HypothesisId>("vacina");
  const [missionVisible, setMissionVisible] = useState(true);
  const [hoveredHyp, setHoveredHyp] = useState<HypothesisId | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityId>("jaguaruana");
  const [ctaHovered, setCtaHovered] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [sobreHovered, setSobreHovered] = useState(false);
  const [customHypothesis, setCustomHypothesis] = useState("");

  const selectHyp = (id: HypothesisId) => {
    if (id === selectedHyp) return;
    setSelectedHyp(id); setMissionVisible(false);
    setTimeout(() => { setDisplayedHypId(id); setMissionVisible(true); }, 150);
  };

  const displayedHyp = HYPOTHESES.find((h) => h.id === displayedHypId)!;
  const activeHyp = HYPOTHESES.find((h) => h.id === selectedHyp)!;
  const isEditable = displayedHypId === "livre";
  const hypothesisText = isEditable ? customHypothesis : displayedHyp.hypothesis;

  return (
    <div style={{ minHeight: "100vh", background: "transparent", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>
      <AnimatedBackground />
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 24px", borderBottom: `0.5px solid ${C.border}`, position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button onClick={() => {}} onMouseEnter={() => setLogoHovered(true)} onMouseLeave={() => setLogoHovered(false)} style={{ all: "unset", cursor: "pointer" }}>
            <LogoPill hovered={logoHovered} active={true} />
          </button>
          <button onClick={() => onNavigate("sobre")} onMouseEnter={() => setSobreHovered(true)} onMouseLeave={() => setSobreHovered(false)}
            style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: sobreHovered ? C.textPrimary : "#C9D1D9", padding: "9px 14px", borderRadius: 8, background: sobreHovered ? C.elevated : C.surface, border: `0.5px solid ${C.border}`, transition: "all 0.15s ease" }}>
            Sobre
          </button>
        </div>
        <IfpeBadge />
      </header>

      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "36px 24px 56px", overflowY: "auto", position: "relative", zIndex: 2 }}>
        <div style={{ width: "100%", maxWidth: 750 }}>
          <MissionCard
            badge={displayedHyp.badge} title={displayedHyp.missionTitle}
            body={displayedHyp.missionBody} hypothesis={hypothesisText}
            isEditable={isEditable} onHypothesisChange={setCustomHypothesis} visible={missionVisible}
          />

          <div style={{ marginBottom: 24 }}>
            <SectionLabel>① Escolha a missão</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {HYPOTHESES.map((hyp) => (
                <HypothesisCard key={hyp.id} hyp={hyp} isSelected={selectedHyp === hyp.id} isHovered={hoveredHyp === hyp.id}
                  onSelect={() => selectHyp(hyp.id)} onHover={(v) => setHoveredHyp(v ? hyp.id : null)} />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <SectionLabel>② Escolha a cidade</SectionLabel>
            <div style={{ display: "flex", flexWrap: "wrap" as const, gap: 7 }}>
              {CITIES.map((city) => <CityPill key={city.id} city={city} isSelected={selectedCity === city.id} onClick={() => setSelectedCity(city.id)} />)}
            </div>
          </div>

          <button onClick={() => onStart(selectedHyp, selectedCity, hypothesisText)} onMouseEnter={() => setCtaHovered(true)} onMouseLeave={() => setCtaHovered(false)}
            style={{ all: "unset", cursor: "pointer", width: "100%", boxSizing: "border-box" as const, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: ctaHovered ? C.greenHover : C.greenDark, borderRadius: 8, padding: "13px 20px", transition: "background 0.15s ease" }}>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: "#fff" }}>▶ Começar simulação — {activeHyp.badge}</span>
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ─── Slider ───────────────────────────────────────────────────────────────────

