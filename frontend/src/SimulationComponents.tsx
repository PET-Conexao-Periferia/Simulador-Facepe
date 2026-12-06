import { useEffect, useRef, useState } from "react";
import type { ScenarioResult } from "./data";
import { C } from "./ui";

export function Slider({ label, displayValue, pct, onPctChange }: { label: string; displayValue: string; pct: number; onPctChange: (p: number) => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const compute = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    onPctChange(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)));
  };
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: C.textMuted }}>{label}</span>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.green, fontWeight: 500 }}>{displayValue}</span>
      </div>
      <div style={{ padding: "6px 0", cursor: "pointer" }}>
        <div ref={trackRef}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); compute(e.clientX); }}
          onPointerMove={(e) => { if (e.buttons === 0) return; compute(e.clientX); }}
          style={{ position: "relative", height: 4, background: C.elevated, borderRadius: 2, userSelect: "none" as const }}>
          <div style={{ width: `${pct * 100}%`, height: "100%", background: C.green, borderRadius: 2, pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: -5, left: `calc(${pct * 100}% - 7px)`, width: 14, height: 14, borderRadius: "50%", background: C.green, border: `2px solid ${C.bg}`, boxShadow: "0 0 0 2px rgba(74,222,128,0.2)", pointerEvents: "none" }} />
        </div>
      </div>
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

export function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <div onClick={onChange} style={{ position: "relative", width: 32, height: 18, borderRadius: 9, background: on ? "#166534" : C.elevated, border: on ? `0.5px solid ${C.green}` : `0.5px solid ${C.border}`, cursor: "pointer", flexShrink: 0, transition: "background 0.15s ease" }}>
      <div style={{ position: "absolute", top: 2, left: on ? 17 : 2, width: 12, height: 12, borderRadius: "50%", background: on ? C.green : C.textMuted, transition: "left 0.15s ease" }} />
    </div>
  );
}

export function SidebarSection({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ padding: "14px 16px", borderBottom: `0.5px solid ${C.border}`, ...style }}>{children}</div>;
}

export function MeasurePanel({
  title,
  dot,
  desc,
  enabled,
  expanded,
  onToggle,
  onExpand,
  children,
}: {
  title: string;
  dot: string;
  desc: string;
  enabled: boolean;
  expanded: boolean;
  onToggle: () => void;
  onExpand: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      onClick={onExpand}
      style={{
        marginBottom: 10,
        background: enabled ? "rgba(74,222,128,0.04)" : C.elevated,
        border: `0.5px solid ${enabled ? C.green : C.border}`,
        borderRadius: 8,
        padding: 10,
        transition: "all 0.15s ease",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: dot, flexShrink: 0 }} />
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: enabled ? C.textPrimary : "#C9D1D9" }}>{title}</span>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <Toggle on={enabled} onChange={onToggle} />
        </div>
      </div>

      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: C.textMuted, margin: "6px 0 0", lineHeight: 1.4, paddingLeft: 14 }}>
        {desc}
      </p>

      {enabled && expanded && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `0.5px solid ${C.border}` }}>
          {children}
        </div>
      )}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "22px 20px", background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8 }}>
      <style>{`
        @keyframes sim-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
      <div style={{ position: "relative", width: 44, height: 44 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid rgba(74, 222, 128, 0.14)`, borderTopColor: C.green, borderRightColor: C.blue, animation: "sim-spin 0.9s linear infinite" }} />
        <div style={{ position: "absolute", inset: 12, borderRadius: "50%", background: C.bg, border: `1px solid ${C.border}` }} />
      </div>
      <div style={{ textAlign: "center" as const }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: C.green, letterSpacing: "0.05em", textTransform: "uppercase" as const, marginBottom: 4 }}>Processando simulação</div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: C.textMuted, lineHeight: 1.5 }}>Aguarde o grid terminar de avançar para liberar os resultados.</div>
      </div>
    </div>
  );
}

// ─── PopulationGrid ───────────────────────────────────────────────────────────

export function PopulationGrid({ data, week, label, population }: { data: ScenarioResult | null; week: number; label: string; population: string }) {
  const gridSize = data ? Math.round(Math.sqrt(data.total_population)) : 0;
  const snapshot = data && week > 0 ? data.grid_history[Math.min(week - 1, data.grid_history.length - 1)] : null;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const colorForState = (state: number) => {
    if (state === 0) return C.greenDark;
    if (state === 1) return C.red;
    if (state === 2) return C.dead;
    return C.blue;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, width, height);

      if (!snapshot || !gridSize) return;

      const cellWidth = width / gridSize;
      const cellHeight = height / gridSize;

      for (let index = 0; index < snapshot.length; index++) {
        const row = Math.floor(index / gridSize);
        const col = index % gridSize;
        ctx.fillStyle = colorForState(snapshot[index]);
        ctx.fillRect(Math.floor(col * cellWidth), Math.floor(row * cellHeight), Math.ceil(cellWidth), Math.ceil(cellHeight));
      }
    };

    draw();

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(container);
    window.addEventListener("resize", draw);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, [snapshot, gridSize]);

  return (
    <div ref={containerRef} aria-label={label} style={{ borderRadius: 8, border: `0.5px solid ${C.border}`, aspectRatio: "1 / 1", background: C.bg, position: "relative", overflow: "hidden" }}>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
      <div style={{ position: "absolute", bottom: 8, right: 8, background: "rgba(13,17,23,0.8)", borderRadius: 4, padding: "3px 8px", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: C.textMuted }}>
        {data ? population : "aguardando..."}
      </div>
    </div>
  );
}

// ─── Grid legend ──────────────────────────────────────────────────────────────

export function GridLegend() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, flexWrap: "wrap" as const, padding: "8px 20px 4px" }}>
      {[
        { color: C.greenDark, label: "Saudável"       },
        { color: C.red,       label: "Infectado"       },
        { color: C.blue,      label: "Imune"           },
        { color: C.dead,      label: "Óbito"           },
      ].map(({ color, label }) => (
        <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0 }} />
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: C.textMuted }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── LineChart ────────────────────────────────────────────────────────────────

export function LineChart({ s1, s2, currentWeek }: { s1: ScenarioResult; s2: ScenarioResult; currentWeek: number }) {
  const maxDead = Math.max(...s1.dead, ...s2.dead, 1);
  const weeks = s1.dead.length;
  const W = 620; const H = 80;
  const toPath = (data: number[]) =>
    data.slice(0, currentWeek).map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (weeks - 1)) * W} ${H - (v / maxDead) * (H - 4)}`).join(" ");
  const p1 = toPath(s1.dead); const p2 = toPath(s2.dead);
  const endX1 = p1 ? ((currentWeek - 1) / (weeks - 1)) * W : 0;
  const endX2 = p2 ? ((currentWeek - 1) / (weeks - 1)) * W : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
      {p1 && <><path d={`${p1} L ${endX1} ${H} L 0 ${H} Z`} fill="rgba(218,54,51,0.15)" /><path d={p1} fill="none" stroke={C.red} strokeWidth="1.5" /></>}
      {p2 && <><path d={`${p2} L ${endX2} ${H} L 0 ${H} Z`} fill="rgba(74,222,128,0.1)" /><path d={p2} fill="none" stroke={C.green} strokeWidth="1.5" /></>}
    </svg>
  );
}

// ─── useMediaQuery ────────────────────────────────────────────────────────────
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => (typeof window !== "undefined" ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
