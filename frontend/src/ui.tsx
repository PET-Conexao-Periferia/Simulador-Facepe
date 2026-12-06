import { useEffect, useRef } from "react";

export const C = {
  bg: "#0D1117", surface: "#161B22", elevated: "#21262D", border: "#30363D",
  textPrimary: "#E6EDF3", textSecondary: "#B0BAC4", textMuted: "#7D8590",
  green: "#4ADE80", greenDark: "#238636", greenHover: "#2EA043",
  red: "#DA3633", blue: "#1F6FEB", skyBlue58: "#58A6FF",
  amber: "#E3B341", dead: "#3D444D", skyBlue: "#38BDF8",
};

const CELL_SIZE = 6;
const CELL_GAP = 1;
const STEP = CELL_SIZE + CELL_GAP;
const CELL_COLORS = ["#0d3318", "#0a1f45", "#4a1010", "#3d2a05", "#1a1d21"];

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvasEl = canvasRef.current; if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d"); if (!ctx) return;
    const drawingCanvas = canvasEl;
    const drawingCtx = ctx;
    let w = window.innerWidth; let h = window.innerHeight;
    drawingCanvas.width = w; drawingCanvas.height = h;
    let cols = Math.ceil(w / STEP); let rows = Math.ceil(h / STEP); let total = cols * rows;
    let states = new Uint8Array(total); let infectedAt = new Int32Array(total).fill(-1); let tick = 0;
    function init(c: number, r: number) {
      const t = c * r; const s = new Uint8Array(t); const ia = new Int32Array(t).fill(-1);
      for (let i = 0; i < t; i++) {
        const rand = Math.random();
        if (rand < 0.78) s[i] = 0; else if (rand < 0.92) s[i] = 1;
        else if (rand < 0.96) { s[i] = 2; ia[i] = 0; } else if (rand < 0.99) s[i] = 3; else s[i] = 4;
      }
      return { s, ia };
    }
    const initial = init(cols, rows); states = initial.s; infectedAt = initial.ia;
    function draw() {
      drawingCtx.clearRect(0, 0, w, h);
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        drawingCtx.fillStyle = CELL_COLORS[states[row * cols + col]];
        drawingCtx.fillRect(col * STEP, row * STEP, CELL_SIZE, CELL_SIZE);
      }
    }
    function update() {
      tick++;
      const n = Math.max(1, Math.floor(total * 0.005));
      for (let u = 0; u < n; u++) {
        const i = Math.floor(Math.random() * total); if (states[i] !== 0) continue;
        const col = i % cols; const row = Math.floor(i / cols);
        const ns = [col > 0 ? i - 1 : -1, col < cols - 1 ? i + 1 : -1, row > 0 ? i - cols : -1, row < rows - 1 ? i + cols : -1];
        if (ns.some((n) => n >= 0 && states[n] === 2) && Math.random() < 0.08) { states[i] = 2; infectedAt[i] = tick; }
      }
      for (let i = 0; i < total; i++) {
        if (states[i] === 2 && tick - infectedAt[i] >= 10) states[i] = 3;
        else if (states[i] === 3 && Math.random() < 0.25) states[i] = 1;
      }
    }
    draw();
    const interval = setInterval(() => { update(); draw(); }, 400);
    function onResize() {
      w = window.innerWidth; h = window.innerHeight; drawingCanvas.width = w; drawingCanvas.height = h;
      cols = Math.ceil(w / STEP); rows = Math.ceil(h / STEP); total = cols * rows;
      const re = init(cols, rows); states = re.s; infectedAt = re.ia; tick = 0; draw();
    }
    window.addEventListener("resize", onResize);
    return () => { clearInterval(interval); window.removeEventListener("resize", onResize); };
  }, []);
  return (
    <>
      <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: -1, display: "block" }} />
      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "#0D1117", opacity: 0.35, zIndex: 0, pointerEvents: "none" }} />
    </>
  );
}

export function LogoPill({ hovered = false, active = false }: { hovered?: boolean; active?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: hovered ? C.elevated : C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: "6px 14px 6px 8px", transition: "all 0.15s ease" }}>
      <div style={{ width: 22, height: 22, background: C.greenDark, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>🦠</div>
      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: active ? C.green : hovered ? C.textPrimary : "#C9D1D9", fontWeight: 500, letterSpacing: "0.01em", transition: "color 0.15s ease" }}>
        PeriferiaLab
      </span>
    </div>
  );
}

export function IfpeBadge() {
  return <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: C.textMuted, letterSpacing: "0.04em" }}>PET Conexão Periferia</span>;
}

export function Footer() {
  return (
    <footer style={{ width: "100%", padding: "10px 20px", borderTop: `0.5px solid ${C.border}`, background: C.bg, display: "flex", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box" as const, flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 16, height: 16, borderRadius: "50%", background: C.greenDark, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0 }}>🦠</div>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: "#C9D1D9" }}>PET Conexão Periferia</span>
        <span style={{ color: C.dead, margin: "0 6px", lineHeight: 1 }}>·</span>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: C.textMuted }}>IFPE Campus Igarassu</span>
      </div>
      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: C.textMuted, letterSpacing: "0.04em" }}>Periferia faz Ciência 🔬</span>
    </footer>
  );
}

export function SectionLabel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        letterSpacing: "0.08em",
        textTransform: "uppercase" as const,
        color: C.textSecondary,
        marginBottom: 14,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function TagPill({ label, bg = C.elevated, color = C.textSecondary, border = C.border }: { label: string; bg?: string; color?: string; border?: string }) {
  return (
    <span style={{ display: "inline-block", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 500, letterSpacing: "0.04em", color, background: bg, border: `0.5px solid ${border}`, borderRadius: 4, padding: "3px 8px" }}>
      {label}
    </span>
  );
}
