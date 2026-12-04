import React, { useMemo, useState, lazy, Suspense } from 'react';
import confetti from 'canvas-confetti';
import { FIGURAS } from './vistasDiedricas/figuras';
import { guardarRegistroLocal } from './utils/registrosLocales';
import { desdeLista, diferencias, dibujoIso, mejorVista, mismaForma, proyecciones, VISTAS_ISO } from './vistasDiedricas/cubos';

// Modos con cubos en 3D (three.js) y fichas PDF: solo se descargan al entrar en ellos
const ModosCubos = lazy(() => import('./vistasDiedricas/ModosCubos'));
const FichasVistas = lazy(() => import('./vistasDiedricas/FichasVistas'));
const DualCubos = lazy(() => import('./vistasDiedricas/DualCubos'));
// Mismo criterio que dualDisponible() de components/PantallaDual (pizarras y monitores interactivos)
const dualDisponible = () => typeof window !== 'undefined' && window.innerWidth >= 1000;

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const G = 4; // grid size 4×4
const empty = () => Array(G).fill(null).map(() => Array(G).fill(0));

// ─── ISO SVG HELPERS (figuras de líneas del editor) ─────────────────────────
// U=24 so the 4×4 floor grid (max iso(4,4,0)) fits inside the SVG
const U = 24, CX = 155, CY = 108;
function iso(x, y, z) {
  return { x: CX + (x - y) * U * 0.866, y: CY + (x + y) * U * 0.5 - z * U };
}

// 4×4 floor grid at z=0
function FloorGrid() {
  const lines = [];
  const N = 4;
  for (let i = 0; i <= N; i++) {
    const a = iso(0, i, 0), b = iso(N, i, 0);
    const c = iso(i, 0, 0), d = iso(i, N, 0);
    lines.push(
      <line key={`py${i}`} x1={a.x.toFixed(1)} y1={a.y.toFixed(1)} x2={b.x.toFixed(1)} y2={b.y.toFixed(1)}
        stroke="rgba(99,160,255,0.28)" strokeWidth="0.9" />,
      <line key={`px${i}`} x1={c.x.toFixed(1)} y1={c.y.toFixed(1)} x2={d.x.toFixed(1)} y2={d.y.toFixed(1)}
        stroke="rgba(99,160,255,0.28)" strokeWidth="0.9" />,
    );
  }
  const cells = [];
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) {
      const pts = [iso(x,y,0), iso(x+1,y,0), iso(x+1,y+1,0), iso(x,y+1,0)];
      const d = pts.map((p,i) => `${i?'L':'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + 'Z';
      cells.push(<path key={`c${x}-${y}`} d={d} fill="rgba(60,100,180,0.10)" />);
    }
  }
  return <g>{cells}{lines}</g>;
}

// ─── VISTA 3D DE LOS RETOS (sistema europeo) ─────────────────────────────────
// Misma perspectiva que las fichas PDF. Empieza desde la esquina en la que se ven todos los
// cubos (o los más posibles) y «↻ Girar» la enseña desde las otras 3 esquinas.
// Flechas: A = alzado (se mira desde delante) · P = perfil izquierdo (desde la izquierda).
const TONO_ISO = { arriba: '#7dd3fc', frente: '#2563eb', lado: '#1d4ed8' };
const COL_FLECHA = { A: '#fb923c', P: '#c084fc' };
function IsoView({ cubes }) {
  const cubos = useMemo(() => desdeLista(cubes), [cubes]);
  const inicial = useMemo(() => mejorVista(cubos, 'izq'), [cubos]);
  const [giro, setGiro] = useState(0);
  const vistaIdx = (inicial + giro) % VISTAS_ISO.length;
  const { caras, suelo, flechas, vb } = useMemo(() => {
    const d = dibujoIso(cubos, vistaIdx, 'izq');
    const F = ([x, y]) => [x, -y]; // SVG: Y hacia abajo
    const flechas = d.flechas.map(f => ({ ...f, a: F(f.a), b: F(f.b) }));
    const suelo = d.suelo.map(([a, b]) => [F(a), F(b)]);
    const pts = [...d.caras.flatMap(f => f.pts.map(F)), ...flechas.flatMap(f => [f.a, f.b])];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), pad = 0.6;
    const vb = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
    return { caras: d.caras, suelo, flechas, vb };
  }, [cubos, vistaIdx]);
  return (
    <div style={{ position: 'relative' }}>
      <svg width={310} height={248} viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet"
        style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b)', borderRadius: 12, display: 'block' }}>
        {suelo.map(([a, b], i) => <line key={`s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="rgba(99,160,255,0.35)" strokeWidth={0.03} />)}
        {caras.map((f, i) => (
          <polygon key={i} points={f.pts.map(([x, y]) => `${x},${-y}`).join(' ')} fill={TONO_ISO[f.tipo]} stroke="#0f172a" strokeWidth={0.04} strokeLinejoin="round" />
        ))}
        {flechas.map(f => {
          const [x1, y1] = f.a, [x2, y2] = f.b, ang = Math.atan2(y2 - y1, x2 - x1), L = 0.35, col = COL_FLECHA[f.t];
          const p1 = [x2 - L * Math.cos(ang - 0.45), y2 - L * Math.sin(ang - 0.45)], p2 = [x2 - L * Math.cos(ang + 0.45), y2 - L * Math.sin(ang + 0.45)];
          return (
            <g key={f.t}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={0.07} strokeDasharray="0.18 0.12" />
              <polygon points={`${x2},${y2} ${p1.join(',')} ${p2.join(',')}`} fill={col} />
              <text x={x1 - 0.32 * Math.cos(ang)} y={y1 - 0.32 * Math.sin(ang)} fill={col} fontSize={0.5} fontWeight="900" textAnchor="middle" dominantBaseline="middle">{f.t}</text>
            </g>
          );
        })}
      </svg>
      <button onClick={() => setGiro(g => g + 1)} title="Ver la figura desde otra esquina" style={{
        position: 'absolute', top: 8, right: 8, minHeight: 36, padding: '0 12px', borderRadius: 10, cursor: 'pointer',
        background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)', color: '#e2e8f0', fontWeight: 800, fontSize: '0.8rem',
      }}>↻ Girar</button>
      <div style={{ position: 'absolute', left: 10, top: 12, color: '#64748b', fontSize: '0.65rem' }}>Desde {VISTAS_ISO[vistaIdx].nombre}</div>
    </div>
  );
}

// ─── CLICK GRID ──────────────────────────────────────────────────────────────
// Celdas: 0 = vacía, 1 = rellena (las figuras son de cubos enteros)
const CS = 34, GAP = 2;
function GridView({ label, dir, grid, onChange, color, hasError }) {
  const toggle = (r, c) => {
    const n = grid.map(row => [...row]);
    n[r][c] = n[r][c] ? 0 : 1;
    onChange(n);
  };
  const dim = G * (CS + GAP);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '0.75rem', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ color: '#64748b', fontSize: '0.62rem', marginBottom: 5, minHeight: '2.4em', maxWidth: dim + 12, marginInline: 'auto' }}>{dir}</div>
      <div style={{
        display: 'inline-block', padding: 4,
        background: hasError ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.04)',
        borderRadius: 8, border: `2px solid ${hasError ? '#ef4444' : 'rgba(255,255,255,0.08)'}`,
        transition: 'border-color 0.3s',
      }}>
        <svg width={dim} height={dim} style={{ display: 'block' }}>
          {grid.map((row, r) => row.map((v, c) => {
            const x = c * (CS + GAP), y = r * (CS + GAP);
            return (
              <g key={`${r}-${c}`} onClick={() => toggle(r, c)} style={{ cursor: 'pointer' }}>
                <rect x={x} y={y} width={CS} height={CS} rx="3"
                  fill={v ? color : 'rgba(255,255,255,0.04)'}
                  stroke={v ? color : 'rgba(255,255,255,0.10)'} strokeWidth="1" />
              </g>
            );
          }))}
        </svg>
      </div>
      <button onClick={() => onChange(empty())} style={{
        display: 'block', margin: '3px auto 0', background: 'none', border: 'none',
        color: '#475569', fontSize: '0.7rem', cursor: 'pointer',
      }}>🗑 borrar</button>
    </div>
  );
}

// ─── FIGURE DATA ─────────────────────────────────────────────────────────────
const solucionCubos = (fig) => proyecciones(desdeLista(fig.cubes), G, 'izq');
const celdasDe = (grid) => new Set(grid.flatMap((row, r) => row.map((v, c) => (v === 1 ? `${r},${c}` : null))).filter(Boolean));

// Las figuras están en vistasDiedricas/figuras.js. Las soluciones de alzado, planta y perfil
// se calculan a partir de los cubos (sistema europeo, vistasDiedricas/cubos.js).

const MSGS_OK  = ['¡Visión espacial perfecta!','¡Dominas el sistema diédrico!','¡Excelente trabajo!','¡Maestro del dibujo técnico!'];
const MSGS_ERR = ['Hay algo que no cuadra. ¡Revisa las proyecciones!','Casi… comprueba cada vista con calma.','¡Sigue intentándolo!'];

// ─── DIBUJO LIBRE ─────────────────────────────────────────────────────────────
// Malla de 64 vértices (4×4×4) — vértices de los 27 cubos del bloque 3×3×3
// Clic en punto A → seleccionado (amarillo) → clic en punto B → línea A-B
// Volver a clicar mismos puntos → borra la línea
function DibujoLibre({ onClose }) {
  const DU = 30, DCX = 210, DCY = 152;
  const isoD = (x, y, z) => ({
    x: DCX + (x - y) * DU * 0.866,
    y: DCY + (x + y) * DU * 0.5 - z * DU,
  });

  // 64 vértices: x,y,z ∈ {0,1,2,3}
  const VERTS = [];
  for (let z = 0; z <= 3; z++)
    for (let y = 0; y <= 3; y++)
      for (let x = 0; x <= 3; x++)
        VERTS.push([x, y, z]);

  const vkey = v => v.join(',');
  const lkey = (a, b) => {
    const ka = vkey(a), kb = vkey(b);
    return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
  };

  const [sel,   setSel]   = useState(null);
  const [lines, setLines] = useState([]); // array para poder deshacer

  const handleV = v => {
    if (!sel) { setSel(v); return; }
    if (vkey(sel) === vkey(v)) { setSel(null); return; }
    const k = lkey(sel, v);
    setLines(prev => prev.includes(k) ? prev.filter(l => l !== k) : [...prev, k]);
    setSel(null);
  };

  // Painter's algorithm: vértices del fondo (x+y alto) primero → quedan detrás
  const sorted = [...VERTS].sort((a, b) => (b[0]+b[1]) - (a[0]+a[1]) || a[2] - b[2]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', fontFamily: 'system-ui,sans-serif', padding: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, color: '#94a3b8', padding: '7px 16px', cursor: 'pointer', fontSize: '0.9rem' }}>← Volver</button>
        <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '1rem' }}>📐 Malla 4×4×4 — Dibujo Libre</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={() => { if (sel) setSel(null); else setLines(p => p.slice(0,-1)); }}
            style={{ background: 'rgba(245,158,11,0.18)', border: 'none', borderRadius: 8, color: '#fbbf24', padding: '7px 13px', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}>↩ Deshacer</button>
          <button onClick={() => { setLines([]); setSel(null); }}
            style={{ background: 'rgba(239,68,68,0.18)', border: 'none', borderRadius: 8, color: '#f87171', padding: '7px 13px', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}>🗑 Borrar</button>
        </div>
      </div>
      <div style={{ color: '#475569', fontSize: '0.73rem', marginBottom: 14 }}>
        1.º clic → punto amarillo (seleccionado) · 2.º clic → traza línea · mismo punto → cancela · clic en línea existente → la borra
        <span style={{ color: '#64748b' }}> · {lines.length} línea{lines.length !== 1 ? 's' : ''}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <svg width={420} height={306}
          style={{ background: 'linear-gradient(135deg,#080d16,#0f172a)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', display: 'block' }}>
          {/* Líneas dibujadas */}
          {lines.map(k => {
            const [k1, k2] = k.split('|');
            const [x1,y1,z1] = k1.split(',').map(Number);
            const [x2,y2,z2] = k2.split(',').map(Number);
            const p1 = isoD(x1,y1,z1), p2 = isoD(x2,y2,z2);
            return (
              <line key={k}
                x1={p1.x.toFixed(1)} y1={p1.y.toFixed(1)}
                x2={p2.x.toFixed(1)} y2={p2.y.toFixed(1)}
                stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />
            );
          })}
          {/* Vértices — fondo a frente */}
          {sorted.map(v => {
            const p  = isoD(v[0], v[1], v[2]);
            const is = sel && vkey(sel) === vkey(v);
            return (
              <circle key={vkey(v)}
                cx={p.x.toFixed(1)} cy={p.y.toFixed(1)}
                r={is ? 7 : 4}
                fill={is ? '#fbbf24' : 'rgba(96,165,250,0.55)'}
                stroke={is ? '#f59e0b' : 'rgba(96,165,250,0.25)'}
                strokeWidth={is ? 2 : 1}
                onClick={() => handleV(v)}
                style={{ cursor: 'pointer' }} />
            );
          })}
        </svg>
      </div>
      <p style={{ textAlign: 'center', color: '#334155', fontSize: '0.68rem', marginTop: 10 }}>
        64 vértices · malla 4×4×4 · vértices de los 27 cubos del bloque 3×3×3
      </p>
    </div>
  );
}

// ─── 2D LINE GRID ─────────────────────────────────────────────────────────────
// 4×4 vértices (16 puntos) en cuadrícula plana para proyecciones diédricas
function LineGrid2D({ label, color, lines, onChange, hasError }) {
  const CS = 24, N = 4, W = (N - 1) * CS;
  const vk = (c, r) => `${c},${r}`;
  const lk = (a, b) => { const ka = vk(...a), kb = vk(...b); return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`; };
  const [sel, setSel] = useState(null);

  const tap = (c, r) => {
    if (!sel) { setSel([c, r]); return; }
    if (sel[0] === c && sel[1] === r) { setSel(null); return; }
    const k = lk(sel, [c, r]);
    onChange(lines.includes(k) ? lines.filter(l => l !== k) : [...lines, k]);
    setSel(null);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color, fontSize: '0.68rem', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{
        display: 'inline-block', padding: 8,
        background: hasError ? 'rgba(239,68,68,0.10)' : 'rgba(255,255,255,0.03)',
        borderRadius: 10, border: `1.5px solid ${hasError ? '#ef4444' : 'rgba(255,255,255,0.08)'}`,
        transition: 'border-color 0.3s',
      }}>
        <svg width={W + 2} height={W + 2} style={{ display: 'block' }}>
          {Array.from({ length: N }, (_, i) => (
            <React.Fragment key={i}>
              <line x1={i*CS+1} y1={1} x2={i*CS+1} y2={W+1} stroke="rgba(255,255,255,0.07)" strokeWidth="0.8" />
              <line x1={1} y1={i*CS+1} x2={W+1} y2={i*CS+1} stroke="rgba(255,255,255,0.07)" strokeWidth="0.8" />
            </React.Fragment>
          ))}
          {lines.map(k => {
            const [k1, k2] = k.split('|');
            const [c1, r1] = k1.split(',').map(Number);
            const [c2, r2] = k2.split(',').map(Number);
            return <line key={k} x1={c1*CS+1} y1={r1*CS+1} x2={c2*CS+1} y2={r2*CS+1}
              stroke={color} strokeWidth="2.2" strokeLinecap="round" />;
          })}
          {Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => {
            const is = sel && sel[0] === c && sel[1] === r;
            return (
              <circle key={`${c},${r}`} cx={c*CS+1} cy={r*CS+1} r={is ? 6 : 3.5}
                fill={is ? '#fbbf24' : color} opacity={is ? 1 : 0.55}
                stroke={is ? '#f59e0b' : 'none'}
                onClick={() => tap(c, r)} style={{ cursor: 'pointer' }} />
            );
          }))}
        </svg>
      </div>
      <button onClick={() => { onChange([]); setSel(null); }} style={{
        display: 'block', margin: '3px auto 0', background: 'none', border: 'none',
        color: '#475569', fontSize: '0.65rem', cursor: 'pointer',
      }}>🗑 borrar</button>
    </div>
  );
}

// ─── ISO STATIC LINES ─────────────────────────────────────────────────────────
// Vista 3D estática que muestra líneas guardadas (para figuras tipo 'lines')
function IsoStaticLines({ lines = [] }) {
  return (
    <svg width={310} height={248} style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b)', borderRadius: 12, display: 'block' }}>
      <FloorGrid />
      {lines.map(k => {
        const [k1, k2] = k.split('|');
        const [x1, y1, z1] = k1.split(',').map(Number);
        const [x2, y2, z2] = k2.split(',').map(Number);
        const p1 = iso(x1, y1, z1), p2 = iso(x2, y2, z2);
        return <line key={k} x1={p1.x.toFixed(1)} y1={p1.y.toFixed(1)}
          x2={p2.x.toFixed(1)} y2={p2.y.toFixed(1)}
          stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round" />;
      })}
    </svg>
  );
}

// ─── FIGURA EDITOR ─────────────────────────────────────────────────────────────
// Editor para crear figuras nuevas: dibujo libre 3D + 3 cuadrículas de solución 2D
function FiguraEditor({ onClose, onSave }) {
  const [nombre, setNombre] = useState('');
  const [emoji,  setEmoji]  = useState('🔷');
  const [dif,    setDif]    = useState(3);
  const [desc,   setDesc]   = useState('');

  // 3D isometric free draw (reusa la misma lógica que DibujoLibre)
  const DU_E = 26, DCX_E = 175, DCY_E = 138;
  const isoE = (x, y, z) => ({ x: DCX_E + (x - y) * DU_E * 0.866, y: DCY_E + (x + y) * DU_E * 0.5 - z * DU_E });
  const VERTS_E = [];
  for (let z = 0; z <= 3; z++) for (let y = 0; y <= 3; y++) for (let x = 0; x <= 3; x++) VERTS_E.push([x, y, z]);
  const vk3 = v => v.join(',');
  const lk3 = (a, b) => { const ka = vk3(a), kb = vk3(b); return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`; };
  const [isoSel,  setIsoSel]  = useState(null);
  const [isoLns,  setIsoLns]  = useState([]);
  const sortedE = [...VERTS_E].sort((a, b) => (b[0]+b[1])-(a[0]+a[1]) || a[2]-b[2]);
  const tapIso = v => {
    if (!isoSel) { setIsoSel(v); return; }
    if (vk3(isoSel) === vk3(v)) { setIsoSel(null); return; }
    const k = lk3(isoSel, v);
    setIsoLns(prev => prev.includes(k) ? prev.filter(l => l !== k) : [...prev, k]);
    setIsoSel(null);
  };

  // Cuadrículas de solución 2D
  const [alzLines, setAlzLines] = useState([]);
  const [pltLines, setPltLines] = useState([]);
  const [prfLines, setPrfLines] = useState([]);

  const handleSave = () => {
    if (!nombre.trim()) { alert('Escribe un nombre para la figura'); return; }
    onSave({
      id: Date.now(),
      nombre: nombre.trim(),
      emoji,
      dif: Number(dif),
      desc: desc.trim() || nombre.trim(),
      type: 'lines',
      isoLines:    isoLns,
      alzadoLines: alzLines,
      plantaLines: pltLines,
      perfilLines: prfLines,
    });
    onClose();
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', fontFamily: 'system-ui,sans-serif', padding: '14px 16px', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, color: '#94a3b8', padding: '7px 14px', cursor: 'pointer', fontSize: '0.88rem' }}>← Volver</button>
        <span style={{ color: '#a78bfa', fontWeight: 700, fontSize: '1rem' }}>✏️ Editor de Figuras</span>
        <button onClick={handleSave} style={{ marginLeft: 'auto', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: 'none', borderRadius: 10, color: '#fff', padding: '8px 18px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(124,58,237,0.4)' }}>
          💾 Guardar figura
        </button>
      </div>

      {/* Campos del formulario */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ flex: '2 1 150px' }}>
          <div style={{ color: '#64748b', fontSize: '0.68rem', marginBottom: 3 }}>Nombre</div>
          <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="ej. La Cuña"
            style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#f1f5f9', padding: '7px 10px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ flex: '0 0 68px' }}>
          <div style={{ color: '#64748b', fontSize: '0.68rem', marginBottom: 3 }}>Emoji</div>
          <input value={emoji} onChange={e => setEmoji(e.target.value)} maxLength={2}
            style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#f1f5f9', padding: '7px 8px', fontSize: '1.2rem', outline: 'none', textAlign: 'center', boxSizing: 'border-box' }} />
        </div>
        <div style={{ flex: '0 0 100px' }}>
          <div style={{ color: '#64748b', fontSize: '0.68rem', marginBottom: 3 }}>Dificultad</div>
          <select value={dif} onChange={e => setDif(e.target.value)}
            style={{ width: '100%', background: 'rgba(30,41,59,0.95)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#fbbf24', padding: '7px 6px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }}>
            {[1,2,3,4].map(d => <option key={d} value={d}>{'⭐'.repeat(d)}</option>)}
          </select>
        </div>
        <div style={{ flex: '3 1 180px' }}>
          <div style={{ color: '#64748b', fontSize: '0.68rem', marginBottom: 3 }}>Descripción</div>
          <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descripción breve..."
            style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, color: '#f1f5f9', padding: '7px 10px', fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }} />
        </div>
      </div>

      {/* Área principal: 3D + cuadrículas 2D */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>

        {/* Vista 3D libre */}
        <div style={{ flex: '0 0 auto' }}>
          <div style={{ color: '#60a5fa', fontSize: '0.68rem', fontWeight: 700, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>
            Vista 3D — Dibujo libre (referencia)
          </div>
          <svg width={350} height={276}
            style={{ background: 'linear-gradient(135deg,#080d16,#0f172a)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.07)', display: 'block' }}>
            {isoLns.map(k => {
              const [k1, k2] = k.split('|');
              const [x1,y1,z1] = k1.split(',').map(Number), [x2,y2,z2] = k2.split(',').map(Number);
              const p1 = isoE(x1,y1,z1), p2 = isoE(x2,y2,z2);
              return <line key={k} x1={p1.x.toFixed(1)} y1={p1.y.toFixed(1)} x2={p2.x.toFixed(1)} y2={p2.y.toFixed(1)}
                stroke="#60a5fa" strokeWidth="2.2" strokeLinecap="round" />;
            })}
            {sortedE.map(v => {
              const p = isoE(v[0],v[1],v[2]);
              const is = isoSel && vk3(isoSel) === vk3(v);
              return <circle key={vk3(v)} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={is ? 7 : 4}
                fill={is ? '#fbbf24' : 'rgba(96,165,250,0.5)'}
                stroke={is ? '#f59e0b' : 'rgba(96,165,250,0.2)'} strokeWidth={is ? 2 : 1}
                onClick={() => tapIso(v)} style={{ cursor: 'pointer' }} />;
            })}
          </svg>
          <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <button onClick={() => { if (isoSel) setIsoSel(null); else setIsoLns(p => p.slice(0,-1)); }}
              style={{ flex: 1, background: 'rgba(245,158,11,0.15)', border: 'none', borderRadius: 7, color: '#fbbf24', padding: '5px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>↩ Deshacer</button>
            <button onClick={() => { setIsoLns([]); setIsoSel(null); }}
              style={{ flex: 1, background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 7, color: '#f87171', padding: '5px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>🗑 Borrar 3D</button>
          </div>
          <div style={{ color: '#334155', fontSize: '0.65rem', marginTop: 4, textAlign: 'center' }}>{isoLns.length} líneas 3D</div>
        </div>

        {/* Cuadrículas 2D de solución */}
        <div style={{ flex: '0 0 auto' }}>
          <div style={{ color: '#a78bfa', fontSize: '0.68rem', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
            Solución — Proyecciones 2D
          </div>
          <div style={{ color: '#475569', fontSize: '0.7rem', marginBottom: 12 }}>
            Dibuja las líneas que el alumno deberá reproducir
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <LineGrid2D label="Alzado (frontal)" color="#60a5fa" lines={alzLines} onChange={setAlzLines} />
            <LineGrid2D label="Perfil (lateral)"  color="#a78bfa" lines={prfLines} onChange={setPrfLines} />
            <LineGrid2D label="Planta (superior)" color="#34d399" lines={pltLines} onChange={setPltLines} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', alignItems: 'center', padding: 8 }}>
              <div style={{ color: '#334155', fontSize: '0.7rem', textAlign: 'center', lineHeight: 1.8 }}>
                {alzLines.length} líneas alzado<br/>
                {pltLines.length} líneas planta<br/>
                {prfLines.length} líneas perfil
              </div>
              <button onClick={() => { setAlzLines([]); setPltLines([]); setPrfLines([]); }}
                style={{ background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 8, color: '#f87171', padding: '7px 12px', cursor: 'pointer', fontWeight: 600, fontSize: '0.78rem' }}>🗑 Borrar vistas</button>
            </div>
          </div>
        </div>
      </div>

      {/* Ayuda */}
      <div style={{ marginTop: 20, padding: '12px 16px', background: 'rgba(167,139,250,0.07)', borderRadius: 10, border: '1px solid rgba(167,139,250,0.18)' }}>
        <div style={{ color: '#a78bfa', fontSize: '0.75rem', fontWeight: 600, marginBottom: 4 }}>💡 Cómo usar el editor</div>
        <div style={{ color: '#475569', fontSize: '0.7rem', lineHeight: 1.8 }}>
          1. Dibuja la figura en la Vista 3D (opcional — sirve de referencia visual en el quiz)<br/>
          2. En las 3 cuadrículas dibuja las proyecciones correctas — esas son las líneas que el alumno deberá reproducir<br/>
          3. Escribe un nombre y pulsa <strong style={{ color: '#a78bfa' }}>💾 Guardar figura</strong> — aparecerá en el menú principal
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function VistasDidricas({ onBack }) {
  const [screen,    setScreen]    = useState('menu');
  const [fig,       setFig]       = useState(null);
  const [grids,     setGrids]     = useState({ alzado: empty(), planta: empty(), perfil: empty() });
  const [lineGrids, setLineGrids] = useState({ alzado: [], planta: [], perfil: [] });
  const [lives,     setLives]     = useState(3);
  const [pts,       setPts]       = useState(0);
  const [streak,    setStreak]    = useState(0);
  const [done,      setDone]      = useState(new Set());
  const [status,    setStatus]    = useState(null);
  const [errors,    setErrors]    = useState({ alzado: false, planta: false, perfil: false });
  const [hinted,    setHinted]    = useState(false);
  const [okMsg,     setOkMsg]     = useState('');

  // Figuras creadas por el usuario (persistidas en localStorage)
  const [userFigs, setUserFigs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vistas_user_figs') || '[]'); } catch { return []; }
  });
  const allFigs = [...FIGURAS, ...userFigs];

  const saveUserFig = (f) => {
    const next = [...userFigs, f];
    setUserFigs(next);
    localStorage.setItem('vistas_user_figs', JSON.stringify(next));
  };

  const deleteUserFig = (id) => {
    const next = userFigs.filter(f => f.id !== id);
    setUserFigs(next);
    localStorage.setItem('vistas_user_figs', JSON.stringify(next));
  };

  // Registro local (icono Pi ×N): una entrada por figura resuelta; intentos = comprobaciones hechas
  const registrar = () => guardarRegistroLocal('VISTAS_DIDRICAS', {
    titulo: `Vistas diédricas · ${fig.nombre}`, aciertos: 1, intentos: 4 - lives, via: 'juego',
  });

  const startFig = (f) => {
    setFig(f);
    setGrids({ alzado: empty(), planta: empty(), perfil: empty() });
    setLineGrids({ alzado: [], planta: [], perfil: [] });
    setLives(3);
    setStatus(null);
    setErrors({ alzado: false, planta: false, perfil: false });
    setHinted(false);
    setScreen('game');
  };

  const setGrid     = (key, g) => setGrids(prev => ({ ...prev, [key]: g }));
  const setLineGrid = (key, v) => setLineGrids(prev => ({ ...prev, [key]: v }));

  const validate = () => {
    if (fig.type === 'lines') {
      const ok = key => {
        const correct = new Set(fig[key + 'Lines'] || []);
        const drawn   = new Set(lineGrids[key] || []);
        if (correct.size !== drawn.size) return false;
        for (const l of correct) if (!drawn.has(l)) return false;
        return true;
      };
      const a = ok('alzado'), p = ok('planta'), pr = ok('perfil');
      setErrors({ alzado: !a, planta: !p, perfil: !pr });
      if (a && p && pr) {
        const gained = 100 + (lives - 1) * 25 + (hinted ? 0 : 20);
        setPts(prev => prev + gained);
        setStreak(prev => prev + 1);
        setDone(prev => new Set(prev).add(fig.id));
        setOkMsg(MSGS_OK[Math.floor(Math.random() * MSGS_OK.length)]);
        setStatus('success'); registrar();
        confetti({ particleCount: 130, spread: 80, origin: { y: 0.55 } });
      } else {
        const nl = lives - 1;
        setLives(nl);
        setStreak(0);
        setStatus(nl <= 0 ? 'gameover' : 'error');
        if (nl > 0) setTimeout(() => setStatus(null), 2500);
      }
      return;
    }
    // Se compara la FORMA de cada vista: da igual en qué parte de la cuadrícula se dibuje
    const sol = solucionCubos(fig);
    const ok = (key) => mismaForma(celdasDe(grids[key]), sol[key]);
    const a = ok('alzado'), p = ok('planta'), pr = ok('perfil');
    setErrors({ alzado: !a, planta: !p, perfil: !pr });
    if (a && p && pr) {
      const gained = 100 + (lives - 1) * 25 + (hinted ? 0 : 20);
      setPts(prev => prev + gained);
      setStreak(prev => prev + 1);
      setDone(prev => new Set(prev).add(fig.id));
      setOkMsg(MSGS_OK[Math.floor(Math.random() * MSGS_OK.length)]);
      setStatus('success'); registrar();
      confetti({ particleCount: 130, spread: 80, origin: { y: 0.55 } });
    } else {
      const nl = lives - 1;
      setLives(nl);
      setStreak(0);
      setStatus(nl <= 0 ? 'gameover' : 'error');
      if (nl > 0) setTimeout(() => setStatus(null), 2500);
    }
  };

  const hint = () => {
    if (fig.type === 'lines') {
      for (const key of ['alzado', 'planta', 'perfil']) {
        const correct = fig[key + 'Lines'] || [];
        const drawn   = new Set(lineGrids[key] || []);
        const missing = correct.filter(l => !drawn.has(l));
        if (missing.length) {
          const chosen = missing[Math.floor(Math.random() * missing.length)];
          setLineGrids(prev => ({ ...prev, [key]: [...(prev[key] || []), chosen] }));
          setHinted(true);
          return;
        }
      }
      return;
    }
    // Pista: una celda que falta (o que sobra) en la primera vista que no está bien,
    // colocando la solución alineada con lo que el alumno ya ha dibujado
    const sol = solucionCubos(fig);
    const dentro = (k) => { const [r, c] = k.split(',').map(Number); return r >= 0 && c >= 0 && r < G && c < G; };
    for (const key of ['alzado', 'planta', 'perfil']) {
      const dibujo = celdasDe(grids[key]);
      if (mismaForma(dibujo, sol[key])) continue;
      const { faltan, sobran } = diferencias(dibujo, sol[key]);
      let base = grids[key];
      let candidatas = [...faltan].filter(dentro).map(k => [k, 1]);
      if (!candidatas.length) candidatas = [...sobran].map(k => [k, 0]);
      if (!candidatas.length || [...faltan].some(k => !dentro(k))) {
        // lo dibujado no deja sitio a la solución: se empieza la vista desde su sitio habitual
        base = empty();
        candidatas = [...sol[key]].map(k => [k, 1]);
      }
      const [k, val] = candidatas[Math.floor(Math.random() * candidatas.length)];
      const [r, c] = k.split(',').map(Number);
      const n = base.map(row => [...row]);
      n[r][c] = val;
      setGrids(prev => ({ ...prev, [key]: n }));
      setHinted(true);
      return;
    }
  };

  // ── EDITOR ──────────────────────────────────────────────────────────────────
  if (screen === 'editor') return <FiguraEditor onClose={() => setScreen('menu')} onSave={saveUserFig} />;

  // ── LIBRE ───────────────────────────────────────────────────────────────────
  if (screen === 'libre') return <DibujoLibre onClose={() => setScreen('menu')} />;

  // ── MODOS CON CUBOS 3D ──────────────────────────────────────────────────────
  if (screen === 'dual') return (
    <Suspense fallback={null}>
      <DualCubos figuras={FIGURAS} onSalir={() => setScreen('menu')} />
    </Suspense>
  );

  if (screen === 'fichas') return (
    <Suspense fallback={null}>
      <FichasVistas onBack={() => setScreen('menu')} />
    </Suspense>
  );

  if (screen === 'construir' || screen === 'vistas3d') return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui,sans-serif' }}>Cargando 3D…</div>}>
      <ModosCubos modo={screen === 'construir' ? 'construir' : 'vistas'} figuras={FIGURAS} onBack={() => setScreen('menu')} />
    </Suspense>
  );

  // ── MENU ────────────────────────────────────────────────────────────────────
  if (screen === 'menu') return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', padding: '20px 16px', fontFamily: 'system-ui,sans-serif' }}>
      {onBack && (
        <button onClick={onBack} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, color: '#94a3b8', padding: '7px 16px', cursor: 'pointer', marginBottom: 24, fontSize: '0.9rem' }}>
          ← Volver
        </button>
      )}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: '2.8rem', marginBottom: 4 }}>📐</div>
        <h1 style={{ color: '#f1f5f9', margin: '0 0 4px', fontWeight: 800, fontSize: '1.8rem' }}>Master 3D</h1>
        <p style={{ color: '#60a5fa', margin: '0 0 16px', fontWeight: 600 }}>El Desafío Diédrico</p>
        <div style={{ display: 'inline-flex', gap: 20, background: 'rgba(255,255,255,0.05)', padding: '10px 22px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{ color: '#fbbf24' }}>🔥 {streak} racha</span>
          <span style={{ color: '#60a5fa' }}>⭐ {pts} pts</span>
          <span style={{ color: '#34d399' }}>✅ {done.size}/{allFigs.length}</span>
        </div>
      </div>
      {/* ── Modos con cubos 3D ── */}
      <div style={{ maxWidth: 800, margin: '0 auto 22px', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {[
          { id: 'construir', emoji: '🧊', titulo: 'Construir con cubos', sub: 'Monta la figura en 3D desde una ficha, un PDF o un reto', col: '#38bdf8' },
          { id: 'vistas3d', emoji: '📏', titulo: 'Alzado, planta y perfil', sub: 'Gira la figura 3D y pinta sus tres vistas', col: '#34d399' },
          { id: 'fichas', emoji: '🖨️', titulo: 'Fichas PDF', sub: 'Fichas para dibujar vistas o la perspectiva, con soluciones', col: '#c084fc' },
          ...(dualDisponible() ? [{ id: 'dual', emoji: '◧◨', titulo: 'Pantalla dual (2 a la vez)', sub: 'Para monitores interactivos: cada alumno en su mitad, con su figura', col: '#fbbf24' }] : []),
        ].map(m => (
          <button key={m.id} onClick={() => setScreen(m.id)} style={{
            flex: '1 1 280px', minHeight: 92, background: `${m.col}14`, border: `2px solid ${m.col}66`, borderRadius: 16,
            padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', fontFamily: 'inherit',
          }}>
            <span style={{ fontSize: '2.4rem' }}>{m.emoji}</span>
            <span>
              <span style={{ display: 'block', color: m.col, fontWeight: 800, fontSize: '1.1rem' }}>{m.titulo} <span style={{ fontSize: '0.7rem', background: m.col, color: '#0f172a', borderRadius: 6, padding: '2px 6px', verticalAlign: 'middle' }}>NUEVO</span></span>
              <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginTop: 3 }}>{m.sub}</span>
            </span>
            <span style={{ marginLeft: 'auto', color: m.col, fontSize: '1.4rem' }}>→</span>
          </button>
        ))}
      </div>

      <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, maxWidth: 800, margin: '0 auto 10px' }}>Retos clásicos</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14, maxWidth: 800, margin: '0 auto' }}>
        {allFigs.map(f => (
          <div key={f.id} style={{ position: 'relative' }}>
            <div onClick={() => startFig(f)} style={{
              background: done.has(f.id) ? 'rgba(52,211,153,0.08)' : f.type === 'lines' ? 'rgba(167,139,250,0.06)' : 'rgba(255,255,255,0.04)',
              border: `2px solid ${done.has(f.id) ? '#34d399' : f.type === 'lines' ? 'rgba(167,139,250,0.3)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 14, padding: '18px 14px', cursor: 'pointer', textAlign: 'center',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {done.has(f.id) && <span style={{ position: 'absolute', top: 8, right: 10, color: '#34d399', fontSize: '1rem' }}>✓</span>}
              <div style={{ fontSize: '2.2rem', marginBottom: 8 }}>{f.emoji}</div>
              <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginBottom: 2 }}>{f.type === 'lines' ? '✏️ custom' : `Figura ${f.id}`}</div>
              <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>{f.nombre}</div>
              <div style={{ color: '#fbbf24', fontSize: '0.8rem' }}>{'⭐'.repeat(f.dif)}</div>
            </div>
            {f.type === 'lines' && (
              <button onClick={e => { e.stopPropagation(); if (confirm(`¿Borrar "${f.nombre}"?`)) deleteUserFig(f.id); }}
                style={{ position: 'absolute', top: 6, left: 8, background: 'rgba(239,68,68,0.25)', border: 'none', borderRadius: 6, color: '#f87171', width: 22, height: 22, cursor: 'pointer', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {/* ── Herramientas ── */}
      <div style={{ maxWidth: 800, margin: '24px auto 0', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div onClick={() => setScreen('editor')} style={{
          flex: '1 1 240px', background: 'rgba(167,139,250,0.07)', border: '2px solid rgba(167,139,250,0.25)',
          borderRadius: 14, padding: '16px 20px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.14)'; e.currentTarget.style.borderColor = 'rgba(167,139,250,0.5)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(167,139,250,0.07)'; e.currentTarget.style.borderColor = 'rgba(167,139,250,0.25)'; }}>
          <div style={{ fontSize: '1.8rem' }}>✏️</div>
          <div>
            <div style={{ color: '#a78bfa', fontWeight: 700, fontSize: '0.95rem' }}>Editor de Figuras</div>
            <div style={{ color: '#475569', fontSize: '0.75rem', marginTop: 2 }}>Crea figuras con dibujo libre · guarda en la librería</div>
          </div>
          <div style={{ marginLeft: 'auto', color: '#a78bfa', fontSize: '1.3rem' }}>→</div>
        </div>
        <div onClick={() => setScreen('libre')} style={{
          flex: '1 1 240px', background: 'rgba(96,165,250,0.07)', border: '2px solid rgba(96,165,250,0.25)',
          borderRadius: 14, padding: '16px 20px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(96,165,250,0.14)'; e.currentTarget.style.borderColor = 'rgba(96,165,250,0.5)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(96,165,250,0.07)'; e.currentTarget.style.borderColor = 'rgba(96,165,250,0.25)'; }}>
          <div style={{ fontSize: '1.8rem' }}>📐</div>
          <div>
            <div style={{ color: '#60a5fa', fontWeight: 700, fontSize: '0.95rem' }}>Dibujo Libre — Malla 4×4×4</div>
            <div style={{ color: '#475569', fontSize: '0.75rem', marginTop: 2 }}>64 vértices · une puntos con líneas libremente</div>
          </div>
          <div style={{ marginLeft: 'auto', color: '#60a5fa', fontSize: '1.3rem' }}>→</div>
        </div>
      </div>
    </div>
  );

  // ── GAME ────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', fontFamily: 'system-ui,sans-serif', display: 'flex', flexDirection: 'column' }}>

      {/* TOP BAR */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap', gap: 8 }}>
        <button onClick={() => setScreen('menu')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, color: '#94a3b8', padding: '6px 14px', cursor: 'pointer', fontSize: '0.85rem' }}>← Menú</button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: '0.95rem' }}>Figura {fig.id}: {fig.nombre}</div>
          <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{fig.desc}</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ color: '#fbbf24', fontSize: '0.9rem' }}>⭐ {pts}</span>
          <span style={{ fontSize: '1rem' }}>{'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}</span>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ flex: 1, display: 'flex', gap: 18, padding: '18px 16px', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'center' }}>

        {/* ISO VIEW */}
        <div style={{ flex: '0 0 auto' }}>
          <div style={{ color: '#60a5fa', fontSize: '0.72rem', fontWeight: 700, textAlign: 'center', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Vista 3D</div>
          {fig.type === 'lines'
            ? <IsoStaticLines lines={fig.isoLines || []} />
            : <IsoView key={fig.id} cubes={fig.cubes} />
          }
          <div style={{ color: '#475569', fontSize: '0.7rem', textAlign: 'center', marginTop: 5, lineHeight: 1.5 }}>
            {fig.type === 'lines'
              ? <span style={{ color: '#a78bfa' }}>Reproduce las 3 proyecciones dibujando líneas</span>
              : <><span style={{ color: '#fb923c', fontWeight: 700 }}>A</span> = alzado (se mira desde delante) · <span style={{ color: '#c084fc', fontWeight: 700 }}>P</span> = perfil izquierdo<br/>
                 Sistema europeo: planta debajo del alzado, perfil izquierdo a su derecha</>
            }
          </div>
        </div>

        {/* GRIDS + CONTROLS */}
        <div style={{ flex: '0 0 auto' }}>
          <div style={{ color: '#a78bfa', fontSize: '0.72rem', fontWeight: 700, textAlign: 'center', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Proyecciones Diédricas</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {fig.type === 'lines' ? <>
              <LineGrid2D label="Alzado (frontal)" color="#60a5fa" lines={lineGrids.alzado} onChange={v => setLineGrid('alzado', v)} hasError={errors.alzado} />
              <LineGrid2D label="Perfil (lateral)"  color="#a78bfa" lines={lineGrids.perfil} onChange={v => setLineGrid('perfil', v)} hasError={errors.perfil} />
              <LineGrid2D label="Planta (superior)" color="#34d399" lines={lineGrids.planta} onChange={v => setLineGrid('planta', v)} hasError={errors.planta} />
            </> : <>
              <GridView label="Alzado" dir="Desde delante (flecha A)" grid={grids.alzado} onChange={g => setGrid('alzado', g)} color="#60a5fa" hasError={errors.alzado} />
              <GridView label="Perfil izquierdo" dir="Desde la izquierda (flecha P) · el frente queda a la derecha" grid={grids.perfil} onChange={g => setGrid('perfil', g)} color="#a78bfa" hasError={errors.perfil} />
              <GridView label="Planta" dir="Desde arriba · el frente queda abajo" grid={grids.planta} onChange={g => setGrid('planta', g)} color="#34d399" hasError={errors.planta} />
            </>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', padding: '4px 0' }}>
              <button onClick={validate} style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', border: 'none', borderRadius: 10, color: '#fff', padding: '11px 14px', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem', boxShadow: '0 4px 14px rgba(34,197,94,0.35)' }}>
                ✓ Comprobar
              </button>
              <button onClick={hint} disabled={hinted} style={{ background: hinted ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg,#f59e0b,#d97706)', border: 'none', borderRadius: 10, color: hinted ? '#475569' : '#fff', padding: '9px 14px', cursor: hinted ? 'default' : 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                💡 {hinted ? 'Pista usada' : 'Pista'}
              </button>
            </div>
          </div>
          <div style={{ marginTop: 10, color: '#334155', fontSize: '0.68rem', textAlign: 'center' }}>
            {fig.type === 'lines'
              ? 'Clic en punto A → clic en punto B → línea · mismos puntos → borra línea'
              : 'Toca las celdas para rellenarlas · No importa en qué parte de la cuadrícula dibujes cada vista'
            }
          </div>
        </div>
      </div>

      {/* MODAL: SUCCESS */}
      {status === 'success' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b)', border: '2px solid #34d399', borderRadius: 20, padding: '32px 28px', textAlign: 'center', maxWidth: 360, width: '90%' }}>
            <div style={{ fontSize: '3rem', marginBottom: 10 }}>🎉</div>
            <h2 style={{ color: '#34d399', margin: '0 0 8px', fontSize: '1.4rem' }}>¡Correcto!</h2>
            <p style={{ color: '#94a3b8', margin: '0 0 18px' }}>{okMsg}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => { setStatus(null); setScreen('menu'); }} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 10, color: '#94a3b8', padding: '10px 18px', cursor: 'pointer', fontWeight: 700 }}>← Menú</button>
              <button onClick={() => { const nxt = FIGURAS.find(f => f.id === fig.id + 1); nxt ? startFig(nxt) : setScreen('menu'); }} style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', border: 'none', borderRadius: 10, color: '#fff', padding: '10px 18px', cursor: 'pointer', fontWeight: 700 }}>Siguiente →</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST: ERROR */}
      {status === 'error' && (
        <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'rgba(239,68,68,0.92)', borderRadius: 12, padding: '11px 22px', color: '#fff', fontWeight: 700, zIndex: 200, whiteSpace: 'nowrap', fontSize: '0.9rem', boxShadow: '0 4px 20px rgba(239,68,68,0.4)' }}>
          ❌ {MSGS_ERR[Math.floor(Math.random() * MSGS_ERR.length)]} · {'❤️'.repeat(lives)} restantes
        </div>
      )}

      {/* MODAL: GAME OVER */}
      {status === 'gameover' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b)', border: '2px solid #ef4444', borderRadius: 20, padding: '32px 28px', textAlign: 'center', maxWidth: 340, width: '90%' }}>
            <div style={{ fontSize: '2.8rem' }}>💔</div>
            <h2 style={{ color: '#ef4444', margin: '8px 0' }}>Sin vidas</h2>
            <p style={{ color: '#94a3b8', marginBottom: 20 }}>¡No te rindas, inténtalo de nuevo!</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => setScreen('menu')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 10, color: '#94a3b8', padding: '10px 18px', cursor: 'pointer', fontWeight: 700 }}>← Menú</button>
              <button onClick={() => startFig(fig)} style={{ background: 'linear-gradient(135deg,#ef4444,#b91c1c)', border: 'none', borderRadius: 10, color: '#fff', padding: '10px 18px', cursor: 'pointer', fontWeight: 700 }}>Reintentar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
