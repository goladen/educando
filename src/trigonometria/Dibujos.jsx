import React from 'react';
import { n, sen, cos, gr, exacto, radTxt } from './nucleo.js';
import { dibTri } from './triangulos.js';

// ─────────────────────────────────────────────────────────────────────────────
//  TRIGONOMETRÍA · dibujos SVG (a escala). `VisualTrigo` elige según ap.v:
//   v.dib  figura: { pts, poli, seg, ang, nombres, textos, circulos }
//   v.tri  triángulo con un ángulo marcado · v.circ / v.circs  circunferencia
//   v.fun  gráfica de y = a·sen(b·x − p) + d
//  Con colores fijos y sin filtros para que html2canvas los pase bien al PDF.
// ─────────────────────────────────────────────────────────────────────────────
const AZUL = '#1e3a5f', ROJO = '#dc2626', FONDO = '#e0f2fe';

export function Figura({ d, ancho = 300, alto = 210 }) {
    const M = 34;
    const todos = Object.values(d.pts);
    (d.circulos || []).forEach(({ c, r }) => { const [x, y] = d.pts[c]; todos.push([x - r, y - r], [x + r, y + r]); });
    const xs = todos.map((p) => p[0]), ys = todos.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6);
    // Figuras muy alargadas: se deforma un poco para que quepan las etiquetas
    const k = Math.min((ancho - 2 * M) / w, (alto - 2 * M) / h);
    const W = w * k + 2 * M, H = h * k + 2 * M;
    const X = ([x, y]) => [M + (x - x0) * k, H - M - (y - y0) * k];
    const pt = (id) => X(d.pts[id]);
    const vert = [...new Set((d.poli || []).flatMap((p) => p.p))];
    const base = (vert.length ? vert : Object.keys(d.pts)).map(pt);
    const cen = [base.reduce((s, p) => s + p[0], 0) / base.length, base.reduce((s, p) => s + p[1], 0) / base.length];
    const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 3, strokeLinejoin: 'round' };
    const txt = (x, y, t, o = {}) => <text key={o.key} x={Math.max(4, Math.min(W - 4, x))} y={y} textAnchor={o.anchor || 'middle'} dominantBaseline="central" fontSize={o.size || 12} fontWeight={800} fill={o.fill || AZUL} style={halo} fontFamily="'Segoe UI', Tahoma, sans-serif">{t}</text>;
    return (
        <svg data-dibujo-trigo="" viewBox={`-26 -4 ${W + 52} ${H + 8}`} width={W + 52} style={{ maxWidth: '100%', height: 'auto', display: 'block' }}>
            {(d.circulos || []).map(({ c, r }, i) => { const [x, y] = pt(c); return <circle key={`c${i}`} cx={x} cy={y} r={r * k} fill="#f8fafc" stroke="#64748b" strokeWidth={1.5} />; })}
            {(d.poli || []).map((p, i) => <polygon key={`p${i}`} points={p.p.map((id) => pt(id).join(',')).join(' ')} fill={p.fill || FONDO} stroke={AZUL} strokeWidth={1.6} strokeLinejoin="round" />)}
            {(d.seg || []).map((s, i) => { const [a, b] = [pt(s.p), pt(s.q)]; return <line key={`s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={s.color || AZUL} strokeWidth={s.grosor || 1.8} strokeDasharray={s.guion ? '5 4' : undefined} strokeLinecap="round" />; })}
            {(d.ang || []).map((a, i) => {
                const V = pt(a.v), P = pt(a.p), Q = pt(a.q);
                const u = (Z) => { const l = Math.hypot(Z[0] - V[0], Z[1] - V[1]) || 1; return [(Z[0] - V[0]) / l, (Z[1] - V[1]) / l, l]; };
                const p = u(P), q = u(Q), cosA = Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1]));
                if (a.recto) { const r = Math.min(11, p[2] * 0.3, q[2] * 0.3); return <path key={`a${i}`} d={`M${V[0] + p[0] * r},${V[1] + p[1] * r} l${q[0] * r},${q[1] * r} L${V[0] + q[0] * r},${V[1] + q[1] * r}`} fill="none" stroke={ROJO} strokeWidth={1.4} />; }
                const corto = Math.min(p[2], q[2]), r = Math.min(22 * (a.r || 1), corto * (a.r ? 0.5 : 0.25) + 4);
                const sw = p[0] * q[1] - p[1] * q[0] > 0 ? 1 : 0;
                const bis = [p[0] + q[0], p[1] + q[1]], bl = Math.hypot(...bis) || 1, ang = Math.acos(cosA);
                // ángulo pequeño: la etiqueta se aleja del vértice para que quepa
                const lejos = Math.min(Math.max(r + 11, Math.min(62, 8 / Math.max(0.12, Math.sin(ang / 2)) + 14)) + (a.r > 1.4 ? 24 : 0), Math.max(r + 11, corto * 0.8));
                return (
                    <g key={`a${i}`}>
                        <path d={`M${V[0] + p[0] * r},${V[1] + p[1] * r} A${r},${r} 0 0 ${sw} ${V[0] + q[0] * r},${V[1] + q[1] * r}`} fill="none" stroke="#ea580c" strokeWidth={1.8} />
                        {a.t && txt(V[0] + (bis[0] / bl) * lejos, V[1] + (bis[1] / bl) * lejos, a.t, { size: 11, fill: a.t === '?' ? ROJO : '#c2410c' })}
                    </g>
                );
            })}
            {(d.seg || []).filter((s) => s.t).map((s, i) => {
                const a = pt(s.p), b = pt(s.q), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
                let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
                if ((m[0] - cen[0]) * nx + (m[1] - cen[1]) * ny < -1e-6) { nx = -nx; ny = -ny; }
                const largo = String(s.t).length * 3.2 + 4, dist = 9 + Math.abs(nx) * largo * 0.75;
                return txt(m[0] + nx * dist, m[1] + ny * dist, s.t, { key: `t${i}`, fill: /\?/.test(s.t) ? ROJO : AZUL });
            })}
            {(d.nombres || []).map((id) => { const p = pt(id), v = [p[0] - cen[0], p[1] - cen[1]], l = Math.hypot(...v) || 1; return txt(p[0] + (v[0] / l) * 13, p[1] + (v[1] / l) * 13, id, { key: `n${id}`, size: 13, fill: '#7c3aed' }); })}
            {(d.textos || []).map((t, i) => { const [x, y] = X(t.at); return <text key={`e${i}`} x={Math.max(6, Math.min(W - 6, x))} y={Math.max(10, Math.min(H - 8, y))} textAnchor="middle" dominantBaseline="central" fontSize={20}>{t.t}</text>; })}
        </svg>
    );
}

const QUITAR0 = (x) => Math.abs(x) < 1e-9 ? 0 : x;
/** Circunferencia goniométrica. g: ángulo · varios: lista de ángulos · detalle: segmentos de seno, coseno y tangente */
export function Circunferencia({ g = null, varios = null, ancho = 220, detalle = true, sinValor = false, onArrastrar = null, refe = null }) {
    const r = 84, c = 130;
    const p = (a, k = r) => [c + k * cos(a), c - k * sin(a)];
    function sin(a) { return sen(a); }
    const x = g === null ? null : ((g % 360) + 360) % 360, P = x === null ? null : p(x);
    const tgv = x !== null && Math.abs(cos(x)) > 1e-6 ? sen(x) / cos(x) : null;
    const mover = (e) => { if (!onArrastrar) return; const b = e.currentTarget.getBoundingClientRect(); const px = (e.clientX - b.left) / b.width * 260 - c, py = c - (e.clientY - b.top) / b.height * 260; onArrastrar(Math.round(((Math.atan2(py, px) * 180) / Math.PI + 360) % 360)); };
    return (
        <svg viewBox="0 0 260 260" width={ancho} style={{ maxWidth: '100%', height: 'auto', display: 'block', touchAction: onArrastrar ? 'none' : 'auto', cursor: onArrastrar ? 'grab' : 'default' }}
            onPointerDown={(e) => { if (!onArrastrar) return; e.currentTarget.setPointerCapture(e.pointerId); mover(e); }} onPointerMove={(e) => { if (e.buttons) mover(e); }}>
            <line x1={10} x2={250} y1={c} y2={c} stroke="#94a3b8" /><line y1={10} y2={250} x1={c} x2={c} stroke="#94a3b8" />
            <circle cx={c} cy={c} r={r} fill="#f8fafc" fillOpacity={0.6} stroke="#334155" strokeWidth={2} />
            {[['I', 45], ['II', 135], ['III', 225], ['IV', 315]].map(([t, a]) => { const q = p(a, 112); return <text key={t} x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={800} fill="#cbd5e1">{t}</text>; })}
            {P && detalle && Math.abs(tgv ?? 99) < 1.4 && <line x1={c + r} x2={c + r} y1={c} y2={c - r * tgv} stroke="#16a34a" strokeWidth={3.5} />}
            {P && detalle && Math.abs(tgv ?? 99) < 1.4 && <line x1={c} y1={c} x2={c + r} y2={c - r * tgv} stroke="#16a34a" strokeDasharray="3 3" />}
            {P && <path d={`M${c + 22},${c} A22,22 0 ${x > 180 ? 1 : 0} 0 ${p(x, 22).join(',')}`} fill="none" stroke="#ea580c" strokeWidth={2.2} />}
            {P && detalle && <line x1={c} x2={P[0]} y1={c} y2={c} stroke="#2563eb" strokeWidth={4} />}
            {P && detalle && <line x1={P[0]} x2={P[0]} y1={c} y2={P[1]} stroke="#dc2626" strokeWidth={4} />}
            {P && <line x1={c} y1={c} x2={P[0]} y2={P[1]} stroke="#0f172a" strokeWidth={2} />}
            {refe !== null && <line x1={c} y1={c} x2={p(refe)[0]} y2={p(refe)[1]} stroke="#7c3aed" strokeWidth={1.6} strokeDasharray="4 3" />}
            {refe !== null && <text x={p(refe, 100)[0]} y={p(refe, 100)[1]} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7c3aed">{refe}°</text>}
            {P && <circle cx={P[0]} cy={P[1]} r={onArrastrar ? 8 : 4.5} fill="#ea580c" stroke="white" strokeWidth={1.5} />}
            {P && !sinValor && (() => { const q = p(x, 106); return <text x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={900} fill="#c2410c">{n(g)}°</text>; })()}
            {(varios || []).map((a) => { const q = p(a), t = p(a, 106); return <g key={a}><line x1={c} y1={c} x2={q[0]} y2={q[1]} stroke="#7c3aed" strokeWidth={2} /><circle cx={q[0]} cy={q[1]} r={4.5} fill="#7c3aed" /><text x={t[0]} y={t[1]} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={900} fill="#7c3aed">{n(a)}°</text></g>; })}
        </svg>
    );
}

/** Ángulos notables en la circunferencia, con grados y radianes (hoja de resumen) */
export function CircunferenciaNotables({ ancho = 420 }) {
    const c = 210, r = 118, A = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
    return (
        <svg viewBox="-5 10 430 400" width={ancho} style={{ maxWidth: '100%', height: 'auto', display: 'block' }}>
            <line x1={20} x2={400} y1={c} y2={c} stroke="#cbd5e1" /><line y1={20} y2={400} x1={c} x2={c} stroke="#cbd5e1" />
            <circle cx={c} cy={c} r={r} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
            {A.map((a) => {
                const P = [c + r * cos(a), c - r * sen(a)], T = [c + (r + 50) * cos(a), c - (r + 62) * sen(a)];
                const col = a % 90 === 0 ? '#0f172a' : a % 45 === 0 ? '#16a34a' : a % 60 === 0 ? '#2563eb' : '#dc2626';
                return <g key={a}><line x1={c} y1={c} x2={P[0]} y2={P[1]} stroke={col} strokeOpacity={0.35} /><circle cx={P[0]} cy={P[1]} r={4} fill={col} />
                    <text x={T[0]} y={T[1] - 6} textAnchor="middle" fontSize={11.5} fontWeight={900} fill={col}>{a}° · {radTxt(a)}</text>
                    <text x={T[0]} y={T[1] + 8} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#334155">({exacto('cos', a)} , {exacto('sen', a)})</text></g>;
            })}
        </svg>
    );
}

export function GraficaFuncion({ fs, ancho = 420, alto = 170, min = 0, max = 360, rango = null }) {
    const M = 26, L = rango ?? Math.max(1.2, ...fs.map((f) => Math.abs(f.d || 0) + Math.abs(f.a || 1))) * 1.08;
    const X = (x) => M + ((x - min) / (max - min)) * (ancho - M - 8), Y = (y) => alto / 2 - (y / L) * (alto / 2 - 14);
    const val = (f, x) => { if (f.z === 'tg') return sen(x) / cos(x); const t = f.b * x - (f.p || 0); return f.a * (f.z === 'sen' ? sen(t) : cos(t)) + (f.d || 0); };
    const camino = (f) => { let d = '', arriba = true; for (let i = 0; i <= 360; i++) { const x = min + ((max - min) * i) / 360, y = val(f, x); if (!Number.isFinite(y) || Math.abs(y) > L * 1.02) { arriba = true; continue; } d += `${arriba ? 'M' : 'L'}${X(x).toFixed(1)},${Y(y).toFixed(1)} `; arriba = false; } return d; };
    const paso = (max - min) / 4;
    return (
        <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} style={{ maxWidth: '100%', height: 'auto', display: 'block', background: 'white' }}>
            <line x1={M} x2={ancho - 4} y1={Y(0)} y2={Y(0)} stroke="#64748b" /><line x1={X(Math.max(0, min))} x2={X(Math.max(0, min))} y1={6} y2={alto - 6} stroke="#64748b" />
            {[0, 1, 2, 3, 4].map((i) => { const x = min + paso * i; return <g key={i}><line x1={X(x)} x2={X(x)} y1={8} y2={alto - 12} stroke="#e2e8f0" /><text x={X(x)} y={Y(0) + 13} textAnchor="middle" fontSize={10} fontWeight={700} fill="#64748b">{n(x)}°</text></g>; })}
            {Array.from({ length: 2 * Math.floor(L) + 1 }, (_, i) => i - Math.floor(L)).filter((y) => y && (L < 5 || y % 2 === 0)).map((y) => <text key={y} x={M - 5} y={Y(y) + 3} textAnchor="end" fontSize={10} fontWeight={700} fill="#64748b">{n(y)}</text>)}
            {fs.map((f, i) => <path key={i} d={camino(f)} fill="none" stroke={f.color || ['#dc2626', '#2563eb', '#16a34a'][i % 3]} strokeWidth={2.4} />)}
            {fs.map((f, i) => f.nombre && <text key={`n${i}`} x={ancho - 10 - i * 60} y={14} textAnchor="end" fontSize={12} fontWeight={900} fill={f.color || ['#dc2626', '#2563eb', '#16a34a'][i % 3]}>{f.nombre}</text>)}
        </svg>
    );
}

/** Dibujo de un apartado (app, fichas y pizarra) */
export default function VisualTrigo({ v, ancho = 300, alto = 210 }) {
    if (!v) return null;
    if (v.dib) return <Figura d={v.dib} ancho={ancho} alto={alto} />;
    if (v.tri) { const d = dibTri(v.tri, v.tri.et); d.ang = d.ang.map((a) => (a.v === v.tri.ang ? { ...a, t: v.tri.ang === a.v ? ' ' : '' } : a)).filter((a) => a.recto || a.v === v.tri.ang); return <Figura d={d} ancho={ancho} alto={alto} />; }
    if (v.fun) return <GraficaFuncion fs={[{ ...v.fun }]} ancho={Math.max(300, ancho)} alto={150} max={Math.max(360, 360 / v.fun.b)} />;
    if (v.circs) return <Circunferencia varios={v.circs} ancho={ancho * 0.72} />;
    if (v.circ !== undefined) return <Circunferencia g={QUITAR0(v.circ)} sinValor={v.sinValor} refe={v.ref ?? null} ancho={ancho * 0.72} />;
    return null;
}
export { gr };
