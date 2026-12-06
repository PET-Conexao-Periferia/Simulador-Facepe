import { useState, useRef, useEffect, useCallback } from "react";
import { CITY_META, HYPOTHESES, type CityId, type HypothesisId, type InterventionKey, type InterventionSettings, type SimResult } from "./data";
import { C, Footer, SectionLabel, TagPill } from "./ui";
import { GridLegend, LineChart, LoadingSpinner, MeasurePanel, PopulationGrid, SidebarSection, Slider, useMediaQuery } from "./SimulationComponents";

const API_URL = "http://localhost:8000";

export default function SimulationPage({ hypothesisId, cityId, hypothesisText, onBack, onAbout }: {
  hypothesisId: HypothesisId; cityId: CityId; hypothesisText: string; onBack: () => void; onAbout: () => void;
}) {
  const hyp = HYPOTHESES.find((h) => h.id === hypothesisId)!;
  const isNarrow = useMediaQuery("(max-width: 900px)");
  const isPhone = useMediaQuery("(max-width: 560px)");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => { if (!isNarrow) setSidebarOpen(false); }, [isNarrow]);
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSidebarOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);
  const [cidade, setCidade] = useState<string>(cityId);
  const [r0Pct, setR0Pct] = useState(0.5);
  const [semPct, setSemPct] = useState(0.515);
  const [toggles, setToggles] = useState<InterventionSettings>(() => ({ ...hyp.defaultInterventions } as InterventionSettings));
  const [expandedMeasure, setExpandedMeasure] = useState<InterventionKey>(
    hyp.defaultInterventions.vaccination
      ? "vaccination"
      : hyp.defaultInterventions.masks
        ? "masks"
        : hyp.defaultInterventions.distancing
          ? "distancing"
          : "lockdown",
  );
  const [simHover, setSimHover] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimResult | null>(null);
  const [animationResult, setAnimationResult] = useState<SimResult | null>(null);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const weeks = Math.round(1 + semPct * 99);
  const contagion = r0Pct;

  const runSimulation = useCallback(async () => {
    setLoading(true); setError(null); setResult(null); setAnimationResult(null); setCurrentWeek(0); setIsAnimating(false);
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    try {
      const body = {
        city: cidade, weeks, contagion_factor: contagion,
        vaccination: toggles.vaccination, vaccination_pct: toggles.vaccination_pct, vaccination_week: toggles.vaccination_week,
        masks: toggles.masks, masks_adherence: toggles.masks_adherence, masks_start: toggles.masks_start, masks_end: toggles.masks_end,
        distancing: toggles.distancing, distancing_intensity: toggles.distancing_intensity, distancing_start: toggles.distancing_start, distancing_end: toggles.distancing_end,
        lockdown: toggles.lockdown, lockdown_intensity: toggles.lockdown_intensity, lockdown_start: toggles.lockdown_start, lockdown_end: toggles.lockdown_end,
      };
      const res = await fetch(`${API_URL}/simulate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(`Erro na API: ${res.status}`);
      const data: SimResult = await res.json();
      setAnimationResult(data); setIsAnimating(true);
      let w = 1;
      const animate = () => {
        setCurrentWeek(w);
        if (w < weeks) { w++; timeoutRef.current = window.setTimeout(animate, 80); }
        else {
          setResult(data);
          setAnimationResult(null);
          setIsAnimating(false);
        }
      };
      timeoutRef.current = window.setTimeout(animate, 80);
    } catch {
      setError("Não foi possível conectar ao servidor. Verifique se o backend está rodando em localhost:8000");
    } finally {
      setLoading(false);
    }
  }, [cidade, weeks, contagion, toggles]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const savedLives = result ? Math.max(0, result.scenario1.final_deaths - result.scenario2.final_deaths) : 0;
  const savedPct = result && result.scenario1.final_deaths > 0 ? ((savedLives / result.scenario1.final_deaths) * 100).toFixed(1) : "0";
  const cityMeta = CITY_META[cidade] ?? { label: cidade, popFull: "—" };
  const activeResult = animationResult ?? result;

  const weekInputStyle: React.CSSProperties = {
    width: "100%",
    background: C.bg,
    border: `0.5px solid ${C.border}`,
    borderRadius: 6,
    color: C.textPrimary,
    fontSize: 13,
    padding: "8px 10px",
    fontFamily: "'Inter', sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  const helperTextStyle: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif",
    fontSize: 11,
    color: C.textMuted,
    lineHeight: 1.45,
    margin: 0,
  };

  return (
        <div style={{ display: "flex", height: "100dvh", background: C.bg, overflow: "hidden" }}>
      <style>{`@keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>

      {isNarrow && (
        <div
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, background: "rgba(1,4,9,0.65)", zIndex: 40, opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition: "opacity 0.25s ease" }}
        />
      )}

      <aside
        id="sim-sidebar"
        aria-hidden={isNarrow && !sidebarOpen}
        style={{
          width: isNarrow ? "min(300px, 85vw)" : 270,
          flexShrink: 0, background: C.surface, borderRight: `0.5px solid ${C.border}`, display: "flex", flexDirection: "column", overflowY: "auto",
          ...(isNarrow ? {
            position: "fixed" as const, top: 0, left: 0, bottom: 0, zIndex: 50,
            transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
            visibility: sidebarOpen ? "visible" : "hidden",
            transition: `transform 0.25s ease, visibility 0s linear ${sidebarOpen ? "0s" : "0.25s"}`,
            boxShadow: sidebarOpen ? "8px 0 32px rgba(0,0,0,0.5)" : "none",
          } : {}),
        }}>

                <div style={{ padding: "14px 16px", borderBottom: `0.5px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={onBack} style={{ all: "unset", cursor: "pointer", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.textMuted, background: C.elevated, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "4px 10px", marginRight: 4 }}>←</button>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: C.greenDark, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🦠</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: C.textPrimary, lineHeight: 1.2 }}>PeriferiaLab</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: C.textMuted, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginTop: 1 }}>Simulador de Pandemias</div>
            </div>
            {isNarrow && (
              <button onClick={() => setSidebarOpen(false)} aria-label="Fechar configurações"
                style={{ all: "unset", cursor: "pointer", marginLeft: "auto", fontSize: 18, lineHeight: 1, color: C.textMuted, padding: "4px 8px", borderRadius: 6, flexShrink: 0 }}>✕</button>
            )}
          </div>
        </div>

        <SidebarSection>
          <SectionLabel style={{fontSize: 11}}>Cidade simulada</SectionLabel>
          <div style={{ position: "relative" }}>
            <select value={cidade} onChange={(e) => setCidade(e.target.value)}
              style={{ width: "100%", background: C.elevated, border: `0.5px solid ${C.border}`, borderRadius: 6, color: C.textPrimary, fontSize: 13, padding: "7px 28px 7px 10px", appearance: "none" as const, cursor: "pointer", fontFamily: "'Inter', sans-serif", outline: "none", boxSizing: "border-box" as const }}>
              <option value="jaguaruana">Jaguaruana (33.115 hab.)</option>
              <option value="tabuleiro-do-norte">Tabuleiro do Norte (32.122 hab.)</option>
              <option value="credo">Cedro (22.564 hab.)</option>
              <option value="umirim">Umirim (17.751 hab.)</option>
              <option value="ubajara">Ubajara (34.000 hab.)</option>
            </select>
            <div style={{ position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: C.textMuted, fontSize: 10 }}>▾</div>
          </div>
        </SidebarSection>

        <SidebarSection>
          <SectionLabel style={{fontSize: 11}}>Parâmetros do vírus</SectionLabel>
          <Slider label="Velocidade de contágio" displayValue={`R₀ = ${(r0Pct * 4).toFixed(1)}`} pct={r0Pct} onPctChange={setR0Pct} />
          <Slider label="Duração da simulação" displayValue={`${weeks} semanas`} pct={semPct} onPctChange={setSemPct} />
        </SidebarSection>

        <SidebarSection style={{ flex: 1 }}>
          <SectionLabel style={{fontSize: 11}}>Medidas de proteção — Cenário 2</SectionLabel>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.textMuted, marginBottom: 14, lineHeight: 1.5 }}>
            Clique em uma medida para abrir os campos de semana de início e adesão. O Cenário 1 fica sempre sem proteção para comparar.
          </p>
          <MeasurePanel
            title="Vacinação"
            dot={C.green}
            desc="Imuniza parte da população antes do surto"
            enabled={toggles.vaccination}
            expanded={expandedMeasure === "vaccination"}
            onToggle={() => setToggles((t) => {
              const nextEnabled = !t.vaccination;
              if (nextEnabled) setExpandedMeasure("vaccination");
              return { ...t, vaccination: nextEnabled };
            })}
            onExpand={() => setExpandedMeasure("vaccination")}
          >
            <Slider
              label="Cobertura da vacinação"
              displayValue={`${Math.round(toggles.vaccination_pct * 100)}% da população`}
              pct={toggles.vaccination_pct}
              onPctChange={(value) => setToggles((t) => ({ ...t, vaccination_pct: value }))}
            />
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de início</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.green }}>Semana {toggles.vaccination_week}</span>
              </div>
              <input
                type="number"
                min={1}
                max={weeks}
                value={toggles.vaccination_week}
                onChange={(e) => setToggles((t) => ({ ...t, vaccination_week: Math.max(1, Math.min(weeks, Number(e.target.value) || 1)) }))}
                style={weekInputStyle}
              />
            </div>
          </MeasurePanel>

          <MeasurePanel
            title="Uso de Máscaras"
            dot={C.amber}
            desc="Reduz a chance de transmissão no contato"
            enabled={toggles.masks}
            expanded={expandedMeasure === "masks"}
            onToggle={() => setToggles((t) => {
              const nextEnabled = !t.masks;
              if (nextEnabled) setExpandedMeasure("masks");
              return { ...t, masks: nextEnabled };
            })}
            onExpand={() => setExpandedMeasure("masks")}
          >
            <Slider
              label="Aderência ao uso de máscaras"
              displayValue={`${Math.round(toggles.masks_adherence * 100)}% da população`}
              pct={toggles.masks_adherence}
              onPctChange={(value) => setToggles((t) => ({ ...t, masks_adherence: value }))}
            />
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de início</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.amber }}>Semana {toggles.masks_start}</span>
              </div>
              <input
                type="number"
                min={1}
                max={weeks}
                value={toggles.masks_start}
                onChange={(e) => setToggles((t) => {
                  const nextStart = Math.max(1, Math.min(weeks, Number(e.target.value) || 1));
                  return { ...t, masks_start: nextStart, masks_end: Math.max(nextStart, t.masks_end) };
                })}
                style={weekInputStyle}
              />
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de término</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.amber }}>Semana {toggles.masks_end}</span>
              </div>
              <input
                type="number"
                min={toggles.masks_start}
                max={weeks}
                value={toggles.masks_end}
                onChange={(e) => setToggles((t) => ({ ...t, masks_end: Math.max(t.masks_start, Math.min(weeks, Number(e.target.value) || t.masks_start)) }))}
                style={weekInputStyle}
              />
              <p style={{ ...helperTextStyle, marginTop: 8 }}>A medida fica ativa apenas no período configurado.</p>
            </div>
          </MeasurePanel>

          <MeasurePanel
            title="Distanciamento Social"
            dot={C.skyBlue}
            desc="Pessoas evitam aglomerações e contato próximo"
            enabled={toggles.distancing}
            expanded={expandedMeasure === "distancing"}
            onToggle={() => setToggles((t) => {
              const nextEnabled = !t.distancing;
              if (nextEnabled) setExpandedMeasure("distancing");
              return { ...t, distancing: nextEnabled };
            })}
            onExpand={() => setExpandedMeasure("distancing")}
          >
            <Slider
              label="Aderência ao distanciamento"
              displayValue={`${Math.round(toggles.distancing_intensity * 100)}% da população`}
              pct={toggles.distancing_intensity}
              onPctChange={(value) => setToggles((t) => ({ ...t, distancing_intensity: value }))}
            />
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de início</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.skyBlue }}>Semana {toggles.distancing_start}</span>
              </div>
              <input
                type="number"
                min={1}
                max={weeks}
                value={toggles.distancing_start}
                onChange={(e) => setToggles((t) => {
                  const nextStart = Math.max(1, Math.min(weeks, Number(e.target.value) || 1));
                  return { ...t, distancing_start: nextStart, distancing_end: Math.max(nextStart, t.distancing_end) };
                })}
                style={weekInputStyle}
              />
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de término</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.skyBlue }}>Semana {toggles.distancing_end}</span>
              </div>
              <input
                type="number"
                min={toggles.distancing_start}
                max={weeks}
                value={toggles.distancing_end}
                onChange={(e) => setToggles((t) => ({ ...t, distancing_end: Math.max(t.distancing_start, Math.min(weeks, Number(e.target.value) || t.distancing_start)) }))}
                style={weekInputStyle}
              />
              <p style={{ ...helperTextStyle, marginTop: 8 }}>A medida fica ativa apenas no período configurado.</p>
            </div>
          </MeasurePanel>

          <MeasurePanel
            title="Lockdown"
            dot={C.red}
            desc="Fechamento total — máximo isolamento possível"
            enabled={toggles.lockdown}
            expanded={expandedMeasure === "lockdown"}
            onToggle={() => setToggles((t) => {
              const nextEnabled = !t.lockdown;
              if (nextEnabled) setExpandedMeasure("lockdown");
              return { ...t, lockdown: nextEnabled };
            })}
            onExpand={() => setExpandedMeasure("lockdown")}
          >
            <Slider
              label="Aderência ao lockdown"
              displayValue={`${Math.round(toggles.lockdown_intensity * 100)}% da população`}
              pct={toggles.lockdown_intensity}
              onPctChange={(value) => setToggles((t) => ({ ...t, lockdown_intensity: value }))}
            />
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de início</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.red }}>Semana {toggles.lockdown_start}</span>
              </div>
              <input
                type="number"
                min={1}
                max={weeks}
                value={toggles.lockdown_start}
                onChange={(e) => setToggles((t) => {
                  const nextStart = Math.max(1, Math.min(weeks, Number(e.target.value) || 1));
                  return { ...t, lockdown_start: nextStart, lockdown_end: Math.max(nextStart, t.lockdown_end) };
                })}
                style={weekInputStyle}
              />
            </div>
            <div style={{ marginTop: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <span style={helperTextStyle}>Semana de término</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.red }}>Semana {toggles.lockdown_end}</span>
              </div>
              <input
                type="number"
                min={toggles.lockdown_start}
                max={weeks}
                value={toggles.lockdown_end}
                onChange={(e) => setToggles((t) => ({ ...t, lockdown_end: Math.max(t.lockdown_start, Math.min(weeks, Number(e.target.value) || t.lockdown_start)) }))}
                style={weekInputStyle}
              />
              <p style={{ ...helperTextStyle, marginTop: 8 }}>A medida fica ativa apenas no período configurado.</p>
            </div>
          </MeasurePanel>
        </SidebarSection>

        <div style={{ margin: "14px 16px" }}>
          <button onClick={() => { runSimulation(); if (isNarrow) setSidebarOpen(false); }} disabled={loading || isAnimating}
            onMouseEnter={() => setSimHover(true)} onMouseLeave={() => setSimHover(false)}
            style={{ all: "unset", cursor: loading || isAnimating ? "default" : "pointer", width: "100%", boxSizing: "border-box" as const, padding: "11px 0", background: loading || isAnimating ? C.elevated : simHover ? C.greenHover : C.greenDark, borderRadius: 8, color: loading || isAnimating ? C.textMuted : "#fff", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "background 0.15s ease" }}>
            {loading ? "⏳ Calculando..." : isAnimating ? `▶ Semana ${currentWeek} de ${weeks}` : "▶ Rodar Simulação"}
          </button>
        </div>
      </aside>

      {/* ── MAIN PANEL ───────────────────────────────────────────────────── */}
      <main style={{ flex: 1, background: C.bg, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

        {/* TOP BAR */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, padding: isPhone ? "12px 14px" : "14px 20px", borderBottom: `0.5px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", minWidth: 0 }}>
            {isNarrow && (
              <button onClick={() => setSidebarOpen(true)} aria-label="Abrir configurações" aria-controls="sim-sidebar" aria-expanded={sidebarOpen}
                style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: C.textPrimary, background: C.elevated, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "6px 12px" }}>
                <span style={{ fontSize: 15, lineHeight: 1 }}>☰</span> Configurar
              </button>
            )}
            <TagPill label={hyp.badge} bg="#0D2818" color={C.green} border={C.greenDark} />
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 500, color: C.textPrimary }}>{hyp.title}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {result && !isAnimating && (
              <TagPill label="✓ CONCLUÍDA" bg="rgba(74,222,128,0.07)" color={C.green} border={C.green} />
            )}
            <TagPill label={cityMeta.label} bg="rgba(31,111,235,0.1)" color={C.skyBlue58} border={C.blue} />
          </div>
        </div>

        {/* HYPOTHESIS BANNER */}
        {hypothesisText && (
          <div style={{ margin: isPhone ? "12px 14px 0" : "12px 20px 0", background: "rgba(31,111,235,0.07)", border: "0.5px solid rgba(31,111,235,0.25)", borderRadius: 8, padding: "10px 14px", flexShrink: 0 }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: C.skyBlue58, letterSpacing: "0.05em", textTransform: "uppercase" as const, display: "block", marginBottom: 4 }}>Hipótese testada</span>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.skyBlue58, lineHeight: 1.55, margin: 0 }}>{hypothesisText}</p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div style={{ margin: "12px 20px 0", padding: "12px 16px", background: "rgba(218,54,51,0.1)", border: `0.5px solid ${C.red}`, borderRadius: 8, flexShrink: 0 }}>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.red, margin: 0 }}>⚠ {error}</p>
          </div>
        )}

        {/* SCROLLABLE CONTENT */}
        <div style={{ flex: 1, overflowY: "auto" }}>

          {/* GRIDS */}
             <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: isPhone ? 20 : 32, padding: isPhone ? "16px 14px 0" : "16px 20px 0" }}>
             <div style={{ width: "100%", maxWidth: isPhone ? 420 : 280, flex: "1 1 220px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <SectionLabel>Cenário 1 — Sem proteção</SectionLabel>
                <span style={{ marginTop: -10, marginLeft: 10, flexShrink: 0 }}><TagPill label="CONTROLE" /></span>
              </div>
              <PopulationGrid data={activeResult?.scenario1 ?? null} week={currentWeek} label="s1" population={cityMeta.popFull} />
            </div>
            <div style={{ width: "100%", maxWidth: isPhone ? 420 : 280, flex: "1 1 220px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <SectionLabel>Cenário 2 — Com medidas</SectionLabel>
                <span style={{ marginTop: -10, flexShrink: 0 }}><TagPill label="INTERVENÇÃO" /></span>
              </div>
              <PopulationGrid data={activeResult?.scenario2 ?? null} week={currentWeek} label="s2" population={cityMeta.popFull} />
            </div>
          </div>

          {/* GRID LEGEND */}
          <GridLegend />

          {/* LOADING STATE */}
          {isAnimating && !result && (
            <div style={{ padding: "8px 20px 0" }}>
              <LoadingSpinner />
            </div>
          )}

          {/* EMPTY STATE */}
          {!result && !loading && !error && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 20px", gap: 12 }}>
              <div style={{ fontSize: 32 }}>🔬</div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: C.textMuted, textAlign: "center" as const, lineHeight: 1.6, margin: 0 }}>
                Configure as medidas {isNarrow ? "em ☰ Configurar" : "na barra lateral"} e clique em<br />
                <strong style={{ color: C.green }}>▶ Rodar Simulação</strong> para ver os resultados.
              </p>
            </div>
          )}

          {/* STATS */}
          {result && !isAnimating && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: isPhone ? "1fr" : isNarrow ? "repeat(auto-fit, minmax(160px, 1fr))" : "repeat(3, 1fr)", gap: 10, padding: isPhone ? "12px 14px 14px" : "12px 20px 14px" }}>
                {[
                  { value: result.scenario1.final_deaths.toLocaleString("pt-BR"), valueColor: C.red,     label: "mortes no cenário sem intervenção",      delta: `${((result.scenario1.final_deaths / result.scenario1.total_population) * 100).toFixed(1)}% da população simulada`, deltaColor: C.red     },
                  { value: result.scenario2.final_deaths.toLocaleString("pt-BR"), valueColor: C.green,   label: "mortes no cenário com intervenção",      delta: savedLives > 0 ? `${savedPct}% menos na população simulada` : "mesmo resultado",                                                       deltaColor: C.green   },
                  { value: savedLives.toLocaleString("pt-BR"),                    valueColor: C.skyBlue, label: "vidas salvas",              delta: `${savedPct}% a menos`,                                                                                           deltaColor: C.skyBlue },
                ].map(({ value, valueColor, label, delta, deltaColor }) => (
                  <div key={label} style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "10px 12px" }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 500, color: valueColor, lineHeight: 1.2, marginBottom: 4 }}>{value}</div>
                    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.textMuted, marginBottom: 4, lineHeight: 1.4 }}>{label}</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: deltaColor }}>{delta}</div>
                  </div>
                ))}
              </div>

              {/* CHART */}
                            <div style={{ padding: isPhone ? "0 14px 16px" : "0 20px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <div>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: "#C9D1D9" }}>Número de mortes por semana</span>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: C.textMuted, marginLeft: 8 }}>— quanto mais baixa a linha verde, melhor funcionou</span>
                  </div>
                  <div style={{ display: "flex", gap: 14 }}>
                    {[{ dot: C.red, text: "Sem proteção" }, { dot: C.green, text: "Com proteção" }].map(({ dot, text }) => (
                      <div key={text} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <div style={{ width: 6, height: 6, borderRadius: "50%", background: dot }} />
                        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: C.textMuted }}>{text}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ height: 80, background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                  <LineChart s1={result.scenario1} s2={result.scenario2} currentWeek={currentWeek} />
                </div>
              </div>

              <div style={{ padding: isPhone ? "0 14px 20px" : "0 20px 24px", textAlign: "center" }}>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, color: C.textSecondary, margin: "0 0 12px", lineHeight: 1.6 }}>
                  Você pode alterar as variáveis ao lado e realizar uma nova simulação, ou:
                </p>
                <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
                  <button
                    onClick={onBack}
                    style={{ all: "unset", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: C.textPrimary, background: C.elevated, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "9px 16px" }}
                  >
                    Escolher Nova missão
                  </button>
                  <button
                    onClick={onAbout}
                    style={{ all: "unset", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: "#fff", background: C.greenDark, border: `0.5px solid ${C.greenDark}`, borderRadius: 8, padding: "9px 16px" }}
                  >
                    Saiba mais sobre o projeto
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
        <Footer />
      </main>
    </div>
  );
}

// ─── root ─────────────────────────────────────────────────────────────────────

