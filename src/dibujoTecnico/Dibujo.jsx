import React from 'react';
import { FORMAS, REGLA, add, mul, sub, norm, partesCompas, arcoCompleto, puntoArco, dist } from './geometria.js';

// ─────────────────────────────────────────────────────────────────────────────
//  Piezas SVG compartidas por el tablero y la teoría (coordenadas en mm).
// ─────────────────────────────────────────────────────────────────────────────

export const ESTILOS = {
    dato: { stroke: '#0f172a', w: 0.6 },
    aux: { stroke: '#64748b', w: 0.35 },
    res: { stroke: '#dc2626', w: 0.65 },
    alumno: { stroke: '#334155', w: 0.4 },
    sol: { stroke: '#16a34a', w: 0.55, dash: '2.2 1.4', op: 0.85 },
};

export function pathArco(e) {
    const r = e.r;
    if (arcoCompleto(e)) {
        const p1 = puntoArco(e, 0), p2 = puntoArco(e, Math.PI);
        return `M${p1.x} ${p1.y}A${r} ${r} 0 1 1 ${p2.x} ${p2.y}A${r} ${r} 0 1 1 ${p1.x} ${p1.y}`;
    }
    const p0 = puntoArco(e, e.a0), p1 = puntoArco(e, e.a0 + e.da);
    return `M${p0.x} ${p0.y}A${r} ${r} 0 ${Math.abs(e.da) > Math.PI ? 1 : 0} ${e.da > 0 ? 1 : 0} ${p1.x} ${p1.y}`;
}
export function pathElemento(e) {
    if (e.t === 's') return `M${e.a.x} ${e.a.y}L${e.b.x} ${e.b.y}`;
    if (e.t === 'arc') return pathArco(e);
    if (e.t === 'mano') return e.pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join('');
    return '';
}

/** Dibuja un elemento. estilo: clave de ESTILOS (o el `est` del propio elemento). nuevo: anima el trazo. */
export function Elemento({ e, estilo, nuevo = false }) {
    const st = ESTILOS[e.est && estilo !== 'sol' && estilo !== 'alumno' ? e.est : estilo] || ESTILOS.dato;
    if (e.t === 'p') {
        const col = estilo === 'sol' ? ESTILOS.sol.stroke : e.est === 'res' ? ESTILOS.res.stroke : estilo === 'alumno' ? '#dc2626' : '#0f172a';
        const lado = e.lado ? norm(e.lado) : { x: 0.7, y: -0.7 };
        const pe = add(e, mul(lado, e.mini ? 4.6 : 5.4));
        return (
            <g className={nuevo ? 'dt-aparece' : undefined} opacity={estilo === 'sol' ? 0.9 : 1}>
                {estilo === 'alumno'
                    ? <path d={`M${e.x - 1.4} ${e.y - 1.4}L${e.x + 1.4} ${e.y + 1.4}M${e.x - 1.4} ${e.y + 1.4}L${e.x + 1.4} ${e.y - 1.4}`} stroke={col} strokeWidth={0.45} strokeLinecap="round" />
                    : <circle cx={e.x} cy={e.y} r={e.mini ? 0.85 : 1.1} fill={col} />}
                {e.et && <text x={pe.x} y={pe.y} fontSize={e.mini ? 4.2 : 5.4} fontWeight="700" fill={col} textAnchor="middle" dominantBaseline="central" fontFamily="Georgia, serif" fontStyle="italic" style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 1.2 }}>{e.et}</text>}
            </g>
        );
    }
    const d = pathElemento(e);
    const dash = st.dash || (e.disc ? '1.6 1.2' : undefined);
    return (
        <g opacity={st.op || 1}>
            <path d={d} fill="none" stroke={st.stroke} strokeWidth={st.w} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={nuevo ? undefined : dash} pathLength={nuevo ? 1 : undefined} className={nuevo ? 'dt-nuevo' : undefined} />
            {e.t === 's' && e.et && (() => {
                const u = norm(sub(e.b, e.a)), q = add(sub(e.b, mul(u, 9)), { x: -u.y * 4.5, y: u.x * 4.5 });
                return <text x={q.x} y={q.y} fontSize={5.4} fontWeight="700" fill={st.stroke} textAnchor="middle" dominantBaseline="central" fontFamily="Georgia, serif" fontStyle="italic">{e.et}</text>;
            })()}
        </g>
    );
}

const grados = (r) => (r * 180) / Math.PI;

/** Escuadra, cartabón o regla en su pose. */
export function Instrumento({ kind, pose, fijo = false, sel = false, contacto = -1, fantasma = false }) {
    const F = FORMAS[kind];
    const tr = `translate(${pose.x} ${pose.y}) rotate(${grados(pose.ang)}) scale(1 ${pose.flip ? -1 : 1})`;
    const vs = F.vert;
    const pts = vs.map((p) => `${p.x},${p.y}`).join(' ');
    let hueco = null, I = null;
    if (kind !== 'regla') {
        const [A, B, C] = vs;
        const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c;
        I = { x: (a * A.x + b * B.x + c * C.x) / s, y: (a * A.y + b * B.y + c * C.y) / s };
        hueco = vs.map((p) => ({ x: I.x + (p.x - I.x) * 0.42, y: I.y + (p.y - I.y) * 0.42 }));
    } else I = { x: REGLA.largo / 2, y: -REGLA.ancho / 2 };
    const dCuerpo = `M${vs.map((p) => `${p.x} ${p.y}`).join('L')}Z` + (hueco ? `M${hueco.map((p) => `${p.x} ${p.y}`).join('L')}Z` : '');
    const txt = (x, y, t, size = 4, extra = {}) => (
        <text x={x} y={pose.flip ? -y : y} fontSize={size} fill={F.color} fontWeight="700" textAnchor="middle" dominantBaseline="central" transform={pose.flip ? 'scale(1 -1)' : undefined} style={{ userSelect: 'none' }} {...extra}>{t}</text>
    );
    const ang = kind === 'escuadra' ? ['90°', '45°', '45°'] : kind === 'cartabon' ? ['90°', '30°', '60°'] : null;
    return (
        <g transform={tr} opacity={fantasma ? 0.55 : 1} style={{ pointerEvents: 'none' }}>
            <path d={dCuerpo} fill={F.color} fillOpacity={0.16} fillRule="evenodd" stroke={F.color} strokeWidth={sel ? 0.7 : 0.45} strokeLinejoin="round" />
            {/* bisel interior */}
            <polygon points={pts} fill="none" stroke="white" strokeOpacity={0.6} strokeWidth={0.25} transform={`translate(${I.x} ${I.y}) scale(0.985) translate(${-I.x} ${-I.y})`} />
            {contacto >= 0 && (() => { const a = vs[contacto], b = vs[(contacto + 1) % vs.length]; return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#16a34a" strokeWidth={1.1} strokeLinecap="round" />; })()}
            {kind === 'regla' && (
                <g>
                    {Array.from({ length: REGLA.largo - 2 * REGLA.cero + 1 }, (_, mm) => {
                        const x = REGLA.cero + mm, l = mm % 10 === 0 ? 5.5 : mm % 5 === 0 ? 3.8 : 2.2;
                        return <line key={mm} x1={x} y1={0} x2={x} y2={-l} stroke="#713f12" strokeWidth={mm % 10 === 0 ? 0.28 : 0.16} />;
                    })}
                    {Array.from({ length: Math.floor((REGLA.largo - 2 * REGLA.cero) / 10) + 1 }, (_, cm) => <React.Fragment key={cm}>{txt(REGLA.cero + cm * 10, -8.6, cm, 3.4, { fill: '#713f12' })}</React.Fragment>)}
                    {txt(REGLA.largo / 2, -20, 'cm', 3, { fill: '#a16207', fontWeight: 600 })}
                </g>
            )}
            {ang && (() => {
                const pos = vs.map((p) => ({ x: p.x + (I.x - p.x) * 0.2, y: p.y + (I.y - p.y) * 0.2 }));
                return ang.map((a, i) => <React.Fragment key={i}>{txt(pos[i].x, pos[i].y, a, 4.2, { fillOpacity: 0.75 })}</React.Fragment>);
            })()}
            {!fantasma && (
                <g>
                    <circle cx={I.x} cy={I.y} r={5.2} fill="white" fillOpacity={0.9} stroke={F.color} strokeWidth={0.5} />
                    {txt(I.x, I.y, fijo ? '📌' : '⟳', fijo ? 4.6 : 6.4, { fill: F.color })}
                </g>
            )}
        </g>
    );
}

/** Compás visto desde arriba. abriendo: muestra el radio. */
export function Compas({ c, abriendo = false, activo = false, fantasma = false }) {
    const { P, L, bis, cab, u } = partesCompas(c);
    const dl = norm(sub(L, bis));
    const mina0 = sub(L, mul(dl, 9));
    return (
        <g opacity={fantasma ? 0.6 : 1} style={{ pointerEvents: 'none' }}>
            {abriendo && <>
                <line x1={P.x} y1={P.y} x2={L.x} y2={L.y} stroke="#7c3aed" strokeWidth={0.35} strokeDasharray="1.5 1" />
                <text x={(P.x + L.x) / 2 + u.y * 5} y={(P.y + L.y) / 2 - u.x * 5} fontSize={4.4} fill="#7c3aed" fontWeight="800" textAnchor="middle" style={{ paintOrder: 'stroke', stroke: 'white', strokeWidth: 1.2 }}>{(c.r / 10).toFixed(1).replace('.', ',')} cm</text>
            </>}
            {/* pierna de la aguja */}
            <line x1={bis.x} y1={bis.y} x2={P.x} y2={P.y} stroke="#94a3b8" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={bis.x} y1={bis.y} x2={P.x} y2={P.y} stroke="#e2e8f0" strokeWidth={0.9} strokeLinecap="round" />
            <circle cx={P.x} cy={P.y} r={0.9} fill="#0f172a" />
            {/* pierna del lápiz */}
            <line x1={bis.x} y1={bis.y} x2={mina0.x} y2={mina0.y} stroke="#64748b" strokeWidth={2.8} strokeLinecap="round" />
            <line x1={mina0.x} y1={mina0.y} x2={L.x} y2={L.y} stroke="#facc15" strokeWidth={2.2} strokeLinecap="butt" />
            <line x1={sub(L, mul(dl, 2.5)).x} y1={sub(L, mul(dl, 2.5)).y} x2={L.x} y2={L.y} stroke="#1f2937" strokeWidth={1.2} strokeLinecap="round" />
            <circle cx={L.x} cy={L.y} r={activo ? 1.6 : 0} fill="none" stroke="#7c3aed" strokeWidth={0.4} />
            {/* bisagra y cabeza */}
            <line x1={bis.x} y1={bis.y} x2={cab.x} y2={cab.y} stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
            <circle cx={bis.x} cy={bis.y} r={3.4} fill="#475569" stroke="#1e293b" strokeWidth={0.4} />
            <circle cx={cab.x} cy={cab.y} r={4.6} fill="#1e293b" stroke={activo ? '#a78bfa' : '#0f172a'} strokeWidth={activo ? 1 : 0.4} />
            <circle cx={cab.x} cy={cab.y} r={2.2} fill="none" stroke="#64748b" strokeWidth={0.5} />
        </g>
    );
}

export const CSS_DIBUJO = `
.dt-nuevo { stroke-dasharray: 1; stroke-dashoffset: 1; animation: dtTrazo 1s ease forwards; }
@keyframes dtTrazo { to { stroke-dashoffset: 0; } }
.dt-aparece { animation: dtAparece .5s ease .6s both; }
@keyframes dtAparece { from { opacity: 0; } to { opacity: 1; } }
`;
