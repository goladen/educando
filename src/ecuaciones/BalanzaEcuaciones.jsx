// ⚖️ Balanza de ecuaciones (dentro de Maestro de Ecuaciones · Math World)
//
// Una ecuación es una balanza equilibrada. Cada plato es un miembro: cajas «x»
// (pesan lo que vale x) y bloques de 1. Los negativos son GLOBOS que tiran hacia
// arriba. Si haces algo en un solo plato, la balanza cae o sube; si haces lo
// mismo en los dos, sigue equilibrada.
//
// Pestañas al resolver:
//   · Equilibrio: arrastrar fichas, o sumar/restar/multiplicar/dividir en un
//     plato o en los dos.
//   · Operación inversa: tocar un término y «pasa al otro lado» con la
//     operación contraria (por dentro se aplica a los dos platos).
// Modo «Crea tu ecuación»: eliges el valor de x y montas los platos a mano
// hasta equilibrarlos; luego se resuelve con x oculta.
//
// Todo en fracciones exactas (dividir puede dar coeficientes fraccionarios).

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Confetti from 'react-confetti';
import { sonidoCorrecto, sonidoFinal, sonidoPasar, despertarAudio } from '../utils/sonidosFeedback';

// ─── Fracciones exactas ──────────────────────────────────────────────────────
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const fAdd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fSub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fMul = (a, b) => F(a.n * b.n, a.d * b.d);
const fDiv = (a, b) => F(a.n * b.d, a.d * b.n);
const fVal = (a) => a.n / a.d;
const fEq = (a, b) => a.n === b.n && a.d === b.d;
const fAbs = (a) => F(Math.abs(a.n), a.d);
const fTxt = (a) => (a.d === 1 ? `${a.n}` : `${a.n}/${a.d}`).replace('-', '−');
const CERO = F(0);
const UNO = F(1);
const P = (x, k) => ({ x: F(x), k: F(k) });

const peso = (pl, X) => fAdd(fMul(pl.x, X), pl.k);
const terminos = (pl) => {
    const t = [];
    if (pl.x.n !== 0) t.push({ tipo: 'x', c: pl.x });
    if (pl.k.n !== 0) t.push({ tipo: 'k', c: pl.k });
    return t;
};
const esXSola = (pl) => fEq(pl.x, UNO) && pl.k.n === 0;
const esConst = (pl) => pl.x.n === 0;

const exprTxt = (pl) => {
    const ts = terminos(pl);
    if (!ts.length) return '0';
    return ts.map((t, i) => {
        const neg = t.c.n < 0, a = fAbs(t.c);
        let s;
        if (t.tipo === 'x') { const num = a.n === 1 ? '' : a.n; s = a.d === 1 ? `${num}x` : `${num}x/${a.d}`; }
        else s = fTxt(a);
        return (neg ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + s;
    }).join('');
};

// Sustituye x por su valor: 2x + 3 → 2·(4) + 3
const sustTxt = (pl, s) => {
    const ts = terminos(pl);
    if (!ts.length) return '0';
    return ts.map((t, i) => {
        const neg = t.c.n < 0, a = fAbs(t.c);
        const s0 = t.tipo === 'x' ? (fEq(a, UNO) ? `(${s})` : `${fTxt(a)}·(${s})`) : fTxt(a);
        return (neg ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + s0;
    }).join('');
};

// op = { t: '+'|'-'|'*'|'/', v: Frac (>0), x: bool }
const aplicar = (pl, op) => {
    switch (op.t) {
        case '+': return op.x ? { ...pl, x: fAdd(pl.x, op.v) } : { ...pl, k: fAdd(pl.k, op.v) };
        case '-': return op.x ? { ...pl, x: fSub(pl.x, op.v) } : { ...pl, k: fSub(pl.k, op.v) };
        case '*': return { x: fMul(pl.x, op.v), k: fMul(pl.k, op.v) };
        case '/': return { x: fDiv(pl.x, op.v), k: fDiv(pl.k, op.v) };
        default: return pl;
    }
};
const SIMB = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const opTxt = (op) => {
    const v = op.v.d === 1 ? `${op.v.n}` : `(${op.v.n}/${op.v.d})`;
    const vx = op.x ? (op.v.n === 1 && op.v.d === 1 ? 'x' : `${v}x`) : v;
    return `${SIMB[op.t]}${vx}`;
};
const NOMBRE = { L: 'izquierdo', R: 'derecho' };
const OTRO = { L: 'R', R: 'L' };

// ─── Generador de ecuaciones ────────────────────────────────────────────────
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const NIVELES = [
    { id: 1, label: 'x + a = b', color: '#2ecc71' },
    { id: 2, label: 'ax = b', color: '#3498db' },
    { id: 3, label: 'ax + b = c', color: '#9b59b6' },
    { id: 4, label: 'x en los dos platos', color: '#e67e22' },
    { id: 5, label: 'Con negativos (globos)', color: '#e74c3c' },
    { id: 6, label: 'Con x/a', color: '#16a085' },
];
const generar = (nivel) => {
    let X, L, R;
    if (nivel === 1) { X = rnd(1, 9); const a = rnd(1, 9); L = P(1, a); R = P(0, X + a); }
    else if (nivel === 2) { X = rnd(1, 8); const a = rnd(2, 5); L = P(a, 0); R = P(0, a * X); }
    else if (nivel === 3) { X = rnd(1, 6); const a = rnd(2, 4), b = rnd(1, 9); L = P(a, b); R = P(0, a * X + b); }
    else if (nivel === 4) {
        X = rnd(1, 6); const c = rnd(1, 3), a = c + rnd(1, 2), b = rnd(0, 7);
        L = P(a, b); R = P(c, a * X + b - c * X);
    } else if (nivel === 5) {
        X = rnd(-5, 6) || 2; const a = rnd(2, 4);
        let b = rnd(-8, 8); if (!b) b = -3;
        const c = [-2, -1, 0, 1].filter(v => v !== a)[rnd(0, 3)];
        L = P(a, b); R = P(c, a * X + b - c * X);
        if (Math.random() < 0.5) [L, R] = [R, L];
    } else {
        const q = rnd(2, 5); X = q * rnd(1, 4); const b = rnd(1, 8);
        L = { x: F(1, q), k: F(b) }; R = P(0, X / q + b);
    }
    return { X: F(X), L, R };
};
const nuevoEstado = (X, L, R) => ({ X, L, R, inicio: { L, R }, pasos: [], pila: [] });

// ─── Muelle para el balanceo ─────────────────────────────────────────────────
function useMuelle(objetivo) {
    const [a, setA] = useState(objetivo);
    const s = useRef({ a: objetivo, v: 0 });
    useEffect(() => {
        let raf;
        const tick = () => {
            const st = s.current;
            st.v += -0.055 * (st.a - objetivo) - 0.11 * st.v;
            st.a += st.v;
            if (Math.abs(st.v) < 0.003 && Math.abs(st.a - objetivo) < 0.01) { st.a = objetivo; st.v = 0; setA(objetivo); return; }
            setA(st.a);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [objetivo]);
    return a;
}

// ─── Fichas de un plato ──────────────────────────────────────────────────────
// token: { tipo:'x'|'u'|'u10', s:±1, w, h, frac (0..1], label?, v: Frac que se quita al arrastrarlo }
const fichasDe = (c, tipo, s) => {
    const v = fVal(c);
    if (v <= 1e-9) return [];
    const whole = Math.floor(v + 1e-9);
    const part = fSub(c, F(whole));
    const tam = tipo === 'x' ? 44 : 30;
    const base = { tipo, s, w: tam, h: tam, frac: 1, v: UNO };
    const limite = tipo === 'x' ? 8 : 60;
    if (whole > limite || (s < 0 && whole > 7)) return [{ ...base, label: `×${fTxt(c)}`, grande: true }];
    const out = [];
    let resto = whole;
    if (tipo === 'u' && s > 0 && whole > 12) {
        const decenas = Math.floor(whole / 10);
        for (let i = 0; i < decenas; i++) out.push({ ...base, tipo: 'u10', w: 30, h: 64, v: F(10) });
        resto = whole - decenas * 10;
    }
    for (let i = 0; i < resto; i++) out.push({ ...base });
    if (part.n > 0) out.push({ ...base, frac: fVal(part), v: part, label: fTxt(part) });
    return out;
};

const layoutPila = (toks, maxW = 232) => {
    const filas = [];
    let cur = { items: [], w: 0, h: 0 };
    toks.forEach(t => {
        if (cur.items.length && cur.w + t.w + 4 > maxW) { filas.push(cur); cur = { items: [], w: 0, h: 0 }; }
        cur.items.push(t); cur.w += t.w + 4; cur.h = Math.max(cur.h, t.h);
    });
    if (cur.items.length) filas.push(cur);
    const placed = [];
    let base = -3;
    filas.forEach(f => {
        let x = -(f.w - 4) / 2;
        f.items.forEach(t => { placed.push({ ...t, x, y: base - t.h }); x += t.w + 4; });
        base -= f.h + 4;
    });
    return { placed, top: base };
};

// ─── Dibujos SVG ─────────────────────────────────────────────────────────────
const Defs = () => (
    <defs>
        <linearGradient id="bz-x" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset="1" stopColor="#6d28d9" /></linearGradient>
        <linearGradient id="bz-u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#f59e0b" /></linearGradient>
        <radialGradient id="bz-gu" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fecaca" /><stop offset="0.45" stopColor="#ef4444" /><stop offset="1" stopColor="#991b1b" /></radialGradient>
        <radialGradient id="bz-gx" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fbcfe8" /><stop offset="0.45" stopColor="#d946ef" /><stop offset="1" stopColor="#701a75" /></radialGradient>
        <linearGradient id="bz-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fef3c7" /><stop offset="0.4" stopColor="#d4a017" /><stop offset="1" stopColor="#8a6508" /></linearGradient>
        <linearGradient id="bz-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6508" /><stop offset="0.45" stopColor="#f6d365" /><stop offset="1" stopColor="#8a6508" /></linearGradient>
        <linearGradient id="bz-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a0522d" /><stop offset="1" stopColor="#5b2c12" /></linearGradient>
        <linearGradient id="bz-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff7d6" /><stop offset="0.5" stopColor="#e2b33c" /><stop offset="1" stopColor="#7a5a06" /></linearGradient>
        <filter id="bz-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="bz-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2" floodOpacity="0.35" /></filter>
    </defs>
);

const FichaPos = ({ t, textoX }) => {
    if (t.tipo === 'x') {
        const w = t.w * t.frac;
        return (
            <g filter="url(#bz-sh)">
                {t.frac < 1 && <rect x={0} y={0} width={t.w} height={t.h} rx={8} fill="none" stroke="#c4b5fd" strokeDasharray="4 3" />}
                <rect x={0} y={0} width={w} height={t.h} rx={8} fill="url(#bz-x)" stroke="#4c1d95" strokeWidth={1.5} />
                <rect x={3} y={3} width={Math.max(0, w - 6)} height={7} rx={3} fill="rgba(255,255,255,0.35)" />
                <text x={t.frac < 1 ? t.w / 2 : w / 2} y={t.h / 2 + 8} textAnchor="middle" fontSize={t.label && t.frac < 1 ? 13 : (String(textoX).length > 2 ? 14 : 24)}
                    fontFamily="Georgia, serif" fontStyle="italic" fontWeight="bold" fill={t.frac < 1 ? '#4c1d95' : 'white'}>
                    {t.frac < 1 ? `${t.label}x` : textoX}
                </text>
                {t.grande && <Insignia x={t.w - 4} y={-4} txt={t.label} color="#6d28d9" />}
            </g>
        );
    }
    if (t.tipo === 'u10') {
        return (
            <g filter="url(#bz-sh)">
                <rect x={0} y={0} width={t.w} height={t.h} rx={5} fill="url(#bz-u)" stroke="#92400e" strokeWidth={1.5} />
                {[1, 2, 3, 4].map(i => <line key={i} x1={2} x2={t.w - 2} y1={i * t.h / 5} y2={i * t.h / 5} stroke="#b45309" strokeOpacity={0.5} />)}
                <text x={t.w / 2} y={t.h / 2 + 6} textAnchor="middle" fontSize={15} fontWeight="900" fill="#78350f">10</text>
            </g>
        );
    }
    const w = t.w * t.frac;
    return (
        <g filter="url(#bz-sh)">
            {t.frac < 1 && <rect x={0} y={0} width={t.w} height={t.h} rx={5} fill="none" stroke="#fcd34d" strokeDasharray="3 3" />}
            <rect x={0} y={0} width={w} height={t.h} rx={5} fill="url(#bz-u)" stroke="#92400e" strokeWidth={1.5} />
            <rect x={2} y={2} width={Math.max(0, w - 4)} height={5} rx={2} fill="rgba(255,255,255,0.5)" />
            <text x={t.frac < 1 ? t.w / 2 : w / 2} y={t.h / 2 + 6} textAnchor="middle" fontSize={t.frac < 1 ? 11 : 17} fontWeight="900" fill="#78350f">
                {t.frac < 1 ? t.label : '1'}
            </text>
            {t.grande && <Insignia x={t.w - 4} y={-4} txt={t.label} color="#b45309" />}
        </g>
    );
};

const Insignia = ({ x, y, txt, color }) => (
    <g transform={`translate(${x},${y})`}>
        <rect x={-4} y={-11} width={txt.length * 9 + 10} height={20} rx={10} fill="white" stroke={color} strokeWidth={2} />
        <text x={txt.length * 4.5 + 1} y={4} textAnchor="middle" fontSize={13} fontWeight="900" fill={color}>{txt}</text>
    </g>
);

const Globo = ({ t, cx, cy, textoX }) => {
    const r = (t.tipo === 'x' ? 19 : 15) * (t.frac < 1 ? 0.75 : 1);
    const esX = t.tipo === 'x';
    return (
        <g>
            <path d={`M ${cx} ${cy + r * 1.2} q 6 14 -3 26 t 2 26`} stroke="#e5e7eb" strokeWidth={1.3} fill="none" opacity={0.8} />
            <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.2} fill={esX ? 'url(#bz-gx)' : 'url(#bz-gu)'} stroke={esX ? '#701a75' : '#7f1d1d'} strokeWidth={1.2} />
            <path d={`M ${cx - 4} ${cy + r * 1.2 + 5} L ${cx} ${cy + r * 1.2 - 1} L ${cx + 4} ${cy + r * 1.2 + 5} Z`} fill={esX ? '#a21caf' : '#b91c1c'} />
            <ellipse cx={cx - r * 0.38} cy={cy - r * 0.5} rx={r * 0.22} ry={r * 0.35} fill="rgba(255,255,255,0.55)" transform={`rotate(-25 ${cx - r * 0.38} ${cy - r * 0.5})`} />
            <text x={cx} y={cy + 5} textAnchor="middle" fontSize={esX ? 15 : 13} fontWeight="900" fill="white"
                fontFamily={esX ? 'Georgia, serif' : undefined} fontStyle={esX ? 'italic' : undefined}>
                {t.frac < 1 ? `−${t.label}${esX ? 'x' : ''}` : (esX ? `−${textoX}` : '−1')}
            </text>
            {t.grande && <Insignia x={cx + r - 2} y={cy - r} txt={t.label} color={esX ? '#a21caf' : '#b91c1c'} />}
        </g>
    );
};

// ─── Geometría de la balanza ─────────────────────────────────────────────────
const VB_W = 900, VB_H = 575, CX = 450, CY = 150, ARM = 290, HANG = 235, PHW = 128;

function PlatoSVG({ lado, pl, ex, ey, textoX, hover, onFichaDown, pesoTxt }) {
    const py = ey + HANG;
    const positivas = useMemo(() => [
        ...fichasDe(pl.x, 'x', 1),
        ...fichasDe(pl.k, 'u', 1),
    ], [pl]);
    const negativas = useMemo(() => [
        ...fichasDe(F(-pl.x.n, pl.x.d), 'x', -1),
        ...fichasDe(F(-pl.k.n, pl.k.d), 'u', -1),
    ], [pl]);
    const { placed, top } = useMemo(() => layoutPila(positivas), [positivas]);
    const nG = negativas.length;
    const gy = Math.max(-HANG + 52, Math.min(top - 52, -95));

    return (
        <g>
            {/* zona para soltar */}
            <rect data-plato={lado} x={ex - 160} y={ey + 20} width={320} height={HANG + 40} fill="rgba(0,0,0,0)" />
            {hover && <ellipse cx={ex} cy={py - 70} rx={165} ry={115} fill="rgba(253,224,71,0.13)" stroke="#fde047" strokeDasharray="8 6" strokeWidth={2} pointerEvents="none" />}
            {/* cuerdas */}
            <line x1={ex} y1={ey + 6} x2={ex - PHW + 10} y2={py} stroke="#e9d8a6" strokeWidth={2} opacity={0.75} />
            <line x1={ex} y1={ey + 6} x2={ex + PHW - 10} y2={py} stroke="#e9d8a6" strokeWidth={2} opacity={0.75} />
            <circle cx={ex} cy={ey + 4} r={7} fill="url(#bz-beam)" stroke="#7a5a06" />
            <g transform={`translate(${ex},${py})`}>
                {/* globos (negativos) */}
                {negativas.map((t, i) => {
                    const sep = Math.min(46, 230 / Math.max(1, nG));
                    const bx = (i - (nG - 1) / 2) * sep;
                    const by = gy + (i % 2) * 12;
                    return (
                        <g key={'g' + i} style={{ cursor: 'grab' }} onPointerDown={e => onFichaDown(e, { tipo: t.tipo === 'x' ? 'x' : 'u', s: -1, v: t.v, origen: lado })}>
                            <path d={`M ${bx} ${by + 50} L ${bx * 0.4} -4`} stroke="#e5e7eb" strokeWidth={1.2} opacity={0.6} />
                            <Globo t={t} cx={bx} cy={by} textoX={textoX} />
                        </g>
                    );
                })}
                {/* pila (positivos) */}
                {placed.map((t, i) => (
                    <g key={'p' + i} transform={`translate(${t.x},${t.y})`} style={{ cursor: 'grab' }}
                        onPointerDown={e => onFichaDown(e, { tipo: t.tipo === 'x' ? 'x' : 'u', s: 1, v: t.v, origen: lado })}>
                        <FichaPos t={t} textoX={textoX} />
                    </g>
                ))}
                {/* plato */}
                <path d={`M ${-PHW} 0 Q 0 40 ${PHW} 0 Z`} fill="url(#bz-plate)" stroke="#7a5a06" strokeWidth={1.5} pointerEvents="none" />
                <ellipse cx={0} cy={0} rx={PHW} ry={6} fill="#fdf2c4" stroke="#a07d10" strokeWidth={1.2} pointerEvents="none" />
                {pesoTxt && <text x={0} y={46} textAnchor="middle" fontSize={15} fontWeight="bold" fill="#fde68a">{pesoTxt}</text>}
            </g>
        </g>
    );
}

function BalanzaSVG({ L, R, X, textoX, angulo, equilibrada, hover, onFichaDown, mostrarPesos }) {
    const rad = angulo * Math.PI / 180;
    const exL = CX - ARM * Math.cos(rad), eyL = CY - ARM * Math.sin(rad);
    const exR = CX + ARM * Math.cos(rad), eyR = CY + ARM * Math.sin(rad);
    const colorEq = equilibrada ? '#22c55e' : '#f97316';
    const wL = mostrarPesos ? peso(L, X) : null, wR = mostrarPesos ? peso(R, X) : null;
    return (
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ width: '100%', display: 'block', touchAction: 'none', userSelect: 'none' }}>
            <Defs />
            {/* suelo */}
            <ellipse cx={CX} cy={VB_H - 18} rx={420} ry={16} fill="rgba(0,0,0,0.25)" />
            {/* escala del fiel */}
            <path d={`M ${CX - 62} ${CY - 52} A 82 82 0 0 1 ${CX + 62} ${CY - 52}`} stroke="rgba(255,255,255,0.35)" strokeWidth={3} fill="none" />
            {[-24, -12, 0, 12, 24].map(g => {
                const a = (g - 90) * Math.PI / 180;
                return <line key={g} x1={CX + 76 * Math.cos(a)} y1={CY + 76 * Math.sin(a)} x2={CX + (g === 0 ? 96 : 88) * Math.cos(a)} y2={CY + (g === 0 ? 96 : 88) * Math.sin(a)}
                    stroke={g === 0 ? '#22c55e' : 'rgba(255,255,255,0.5)'} strokeWidth={g === 0 ? 4 : 2} strokeLinecap="round" />;
            })}
            {/* columna y base */}
            <rect x={CX - 13} y={CY} width={26} height={VB_H - CY - 60} fill="url(#bz-col)" stroke="#7a5a06" />
            <path d={`M ${CX - 150} ${VB_H - 22} L ${CX - 110} ${VB_H - 62} L ${CX + 110} ${VB_H - 62} L ${CX + 150} ${VB_H - 22} Z`} fill="url(#bz-wood)" stroke="#3b1d0a" />
            <rect x={CX - 160} y={VB_H - 30} width={320} height={12} rx={4} fill="#4a240e" />
            {/* platos */}
            <PlatoSVG lado="L" pl={L} ex={exL} ey={eyL} textoX={textoX} hover={hover === 'L'} onFichaDown={onFichaDown}
                pesoTxt={mostrarPesos ? `pesa ${fTxt(wL)}` : null} />
            <PlatoSVG lado="R" pl={R} ex={exR} ey={eyR} textoX={textoX} hover={hover === 'R'} onFichaDown={onFichaDown}
                pesoTxt={mostrarPesos ? `pesa ${fTxt(wR)}` : null} />
            {/* brazo + fiel */}
            <g transform={`rotate(${angulo} ${CX} ${CY})`}>
                <line x1={CX} y1={CY} x2={CX} y2={CY - 84} stroke={colorEq} strokeWidth={5} strokeLinecap="round" filter="url(#bz-glow)" />
                <path d={`M ${CX - 8} ${CY - 78} L ${CX} ${CY - 96} L ${CX + 8} ${CY - 78} Z`} fill={colorEq} />
                <rect x={CX - ARM - 8} y={CY - 8} width={2 * ARM + 16} height={16} rx={8} fill="url(#bz-beam)" stroke="#7a5a06" strokeWidth={1.5} />
                <rect x={CX - ARM} y={CY - 6} width={2 * ARM} height={4} rx={2} fill="rgba(255,255,255,0.45)" />
            </g>
            <circle cx={CX} cy={CY} r={17} fill="url(#bz-beam)" stroke="#7a5a06" strokeWidth={2} />
            <circle cx={CX} cy={CY} r={8} fill={colorEq} filter="url(#bz-glow)" />
        </svg>
    );
}

// ─── Ecuación en grande (términos tocables) ─────────────────────────────────
const Num = ({ f }) => f.d === 1 ? <span>{Math.abs(f.n)}</span> : (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', fontSize: '0.62em', lineHeight: 1.05, margin: '0 3px' }}>
        <span>{Math.abs(f.n)}</span>
        <span style={{ borderTop: '2px solid currentColor', padding: '0 3px' }}>{f.d}</span>
    </span>
);

const Miembro = React.forwardRef(function Miembro({ pl, lado, activo, onTerm, onCoef }, ref) {
    const ts = terminos(pl);
    const chip = (clic, color) => ({
        display: 'inline-flex', alignItems: 'center', gap: 2, padding: '2px 10px', borderRadius: 14,
        cursor: clic ? 'pointer' : 'default',
        background: clic ? `${color}22` : 'transparent',
        border: clic ? `2px dashed ${color}` : '2px solid transparent',
        animation: clic ? 'bzLatido 1.6s ease-in-out infinite' : 'none',
        transition: 'background 0.2s',
    });
    if (!ts.length) return <span ref={ref} style={{ ...chip(false), color: '#94a3b8' }}>0</span>;
    const soloX = ts.length === 1 && ts[0].tipo === 'x';
    return (
        <span ref={ref} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
            {ts.map((t, i) => {
                const neg = t.c.n < 0, abs = fAbs(t.c);
                const signo = neg ? '−' : (i > 0 ? '+' : '');
                const esp = signo ? ' ' : '';
                if (t.tipo === 'x') {
                    const uno = fEq(abs, UNO);
                    const xTxt = <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', color: '#c4b5fd' }}>x</span>;
                    if (soloX && !fEq(t.c, UNO) && activo) {
                        return (
                            <span key="x" style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                <span title="Toca: lo que multiplica pasa dividiendo" onClick={e => onCoef(lado, e.currentTarget)} style={{ ...chip(true, '#38bdf8'), color: '#7dd3fc' }}>
                                    {neg ? '−' : ''}{uno ? '1' : <Num f={abs} />}
                                </span>
                                {xTxt}
                            </span>
                        );
                    }
                    return (
                        <span key="x" title={activo ? 'Toca para pasarlo al otro lado' : undefined}
                            onClick={activo ? e => onTerm(lado, 'x', e.currentTarget) : undefined} style={chip(activo, '#a78bfa')}>
                            {signo}{esp}{!uno && <Num f={abs} />}{xTxt}
                        </span>
                    );
                }
                return (
                    <span key="k" title={activo ? 'Toca para pasarlo al otro lado' : undefined}
                        onClick={activo ? e => onTerm(lado, 'k', e.currentTarget) : undefined} style={{ ...chip(activo, '#fbbf24'), color: '#fde68a' }}>
                        {signo}{esp}<Num f={abs} />
                    </span>
                );
            })}
        </span>
    );
});

// ─── Teoría ──────────────────────────────────────────────────────────────────
function Teoria({ onClose }) {
    const caja = (bg, bd) => ({ background: bg, border: `2px solid ${bd}`, borderRadius: 16, padding: '14px 16px', marginBottom: 14, textAlign: 'left' });
    const fila = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '1.05rem', margin: '6px 0', fontFamily: 'Georgia, serif' };
    const tag = (c) => ({ background: c, color: 'white', borderRadius: 10, padding: '2px 10px', fontSize: '0.85rem', fontFamily: 'Segoe UI, sans-serif', fontWeight: 'bold' });
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,10,40,0.75)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }} onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', color: '#1e293b', borderRadius: 22, maxWidth: 640, width: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '22px 22px 18px', boxShadow: '0 25px 70px rgba(0,0,0,0.45)' }}>
                <h2 style={{ margin: '0 0 14px', textAlign: 'center', color: '#312e81' }}>📘 ¿Cómo se resuelve una ecuación?</h2>

                <div style={caja('#ecfdf5', '#22c55e')}>
                    <div style={{ fontWeight: 900, color: '#15803d', fontSize: '1.1rem', marginBottom: 6 }}>⚖️ 1. La ecuación es una balanza equilibrada</div>
                    <p style={{ margin: '4px 0', lineHeight: 1.5 }}>
                        Los dos miembros de la ecuación <b>pesan lo mismo</b>. Si añades, quitas, multiplicas o divides <b>solo en un plato</b>, la balanza
                        cae o sube. Para que siga equilibrada hay que <b>hacer lo mismo en los dos platos</b>.
                    </p>
                    <div style={{ background: 'white', borderRadius: 12, padding: '8px 12px', marginTop: 8 }}>
                        <div style={fila}>2x + 3 = 11</div>
                        <div style={fila}><span style={tag('#22c55e')}>−3 en los dos</span> 2x + 3 − 3 = 11 − 3 → 2x = 8</div>
                        <div style={fila}><span style={tag('#22c55e')}>÷2 en los dos</span> 2x : 2 = 8 : 2 → <b>x = 4</b></div>
                    </div>
                </div>

                <div style={caja('#eff6ff', '#3b82f6')}>
                    <div style={{ fontWeight: 900, color: '#1d4ed8', fontSize: '1.1rem', marginBottom: 6 }}>⚡ 2. En la práctica: la operación inversa</div>
                    <p style={{ margin: '4px 0', lineHeight: 1.5 }}>
                        En lugar de escribirlo en los dos lados, pensamos en la <b>operación contraria</b> de lo que acompaña a la x y la aplicamos
                        directamente: es como si el número <b>pasara al otro lado</b> cambiando de operación.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '10px 0' }}>
                        {[['+ Si suma', 'pasa restando', '+ ↔ −', '#16a34a'], ['− Si resta', 'pasa sumando', '− ↔ +', '#dc2626'], ['× Si multiplica', 'pasa dividiendo', '× ↔ ÷', '#7c3aed'], ['÷ Si divide', 'pasa multiplicando', '÷ ↔ ×', '#0891b2']].map(([a, b, ops, c]) => (
                            <div key={a} style={{ background: 'white', borderRadius: 12, padding: '8px 10px', textAlign: 'center', border: `2px solid ${c}33` }}>
                                <b style={{ color: c }}>{a}</b> <span style={{ color: '#334155' }}>→ {b}</span>
                                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{ops}</div>
                            </div>
                        ))}
                    </div>
                    <div style={{ background: 'white', borderRadius: 12, padding: '8px 12px' }}>
                        <div style={fila}>x + 5 = 12 → x = 12 − 5 → <b>x = 7</b></div>
                        <div style={fila}>3x = 15 → x = 15 : 3 → <b>x = 5</b></div>
                        <div style={fila}>x : 4 = 2 → x = 2 · 4 → <b>x = 8</b></div>
                    </div>
                </div>

                <div style={caja('#fffbeb', '#f59e0b')}>
                    <div style={{ fontWeight: 900, color: '#b45309', fontSize: '1.05rem', marginBottom: 4 }}>🧭 3. ¿En qué orden?</div>
                    <p style={{ margin: 0, lineHeight: 1.5 }}>
                        Primero junta las x en un lado y los números en el otro (<b>sumas y restas</b>). Al final, quita lo que <b>multiplica o divide</b> a la x.
                        Los <b>globos</b> 🎈 de la balanza son números negativos: tiran hacia arriba.
                    </p>
                </div>

                <div style={{ textAlign: 'center' }}>
                    <button onClick={onClose} style={{ padding: '12px 30px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', border: 'none', borderRadius: 30, fontWeight: 'bold', fontSize: '1.05rem', cursor: 'pointer' }}>
                        ¡Entendido! ⚖️
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Mini fichas para la bandeja y el fantasma ──────────────────────────────
const MiniFicha = ({ tipo, s, size = 46 }) => (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ display: 'block', pointerEvents: 'none' }}>
        <Defs />
        {s > 0 ? (tipo === 'x'
            ? <FichaPosMini x />
            : <FichaPosMini />)
            : <Globo t={{ tipo, frac: 1 }} cx={25} cy={20} textoX="x" />}
    </svg>
);
const FichaPosMini = ({ x }) => x ? (
    <g transform="translate(4,4)"><FichaPos t={{ tipo: 'x', w: 42, h: 42, frac: 1 }} textoX="x" /></g>
) : (
    <g transform="translate(10,10)"><FichaPos t={{ tipo: 'u', w: 30, h: 30, frac: 1 }} /></g>
);

// ─── Componente principal ───────────────────────────────────────────────────
const TEORIA_VISTA = 'pikt_balanza_teoria';

export default function BalanzaEcuaciones({ onBack }) {
    const [modo, setModo] = useState('resolver'); // 'resolver' | 'crear'
    const [pestana, setPestana] = useState('equilibrio'); // 'equilibrio' | 'inversa'
    const [nivel, setNivel] = useState(3);
    const [est, setEst] = useState(() => { const g = generar(3); return nuevoEstado(g.X, g.L, g.R); });
    const [aviso, setAviso] = useState(null);
    const [verTeoria, setVerTeoria] = useState(() => { try { return !localStorage.getItem(TEORIA_VISTA); } catch { return false; } });
    const [opT, setOpT] = useState('+');
    const [opV, setOpV] = useState(1);
    const [opX, setOpX] = useState(false);
    const [drag, setDrag] = useState(null);
    const [hover, setHover] = useState(null);
    const [vuelo, setVuelo] = useState(null);
    const [fiesta, setFiesta] = useState(false);
    const [crearValor, setCrearValor] = useState(true);
    const refL = useRef(null), refR = useRef(null);
    const ancho = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const movil = ancho <= 640;

    const { X, L, R } = est;
    const wL = peso(L, X), wR = peso(R, X);
    const equilibrada = fEq(wL, wR);
    const resuelta = modo === 'resolver' && equilibrada && ((esXSola(L) && esConst(R)) || (esXSola(R) && esConst(L)));
    const solucionTxt = resuelta ? fTxt(esXSola(L) ? R.k : L.k) : null;

    const objetivo = useMemo(() => {
        const d = fVal(wR) - fVal(wL);
        if (Math.abs(d) < 1e-9) return 0;
        const esc = Math.max(1, Math.abs(fVal(wL)), Math.abs(fVal(wR)));
        return Math.sign(d) * Math.min(16, 5 + 11 * Math.min(1, Math.abs(d) / esc));
    }, [wL, wR]);
    const angulo = useMuelle(objetivo);

    const cerrarTeoria = () => { setVerTeoria(false); try { localStorage.setItem(TEORIA_VISTA, '1'); } catch { /* */ } };

    useEffect(() => {
        if (!resuelta) return;
        sonidoFinal();
        setFiesta(true);
        const t = setTimeout(() => setFiesta(false), 6000);
        return () => clearTimeout(t);
    }, [resuelta]);

    // ── cambios de estado ──
    const commit = (nL, nR, paso) => {
        setEst(e => ({ ...e, L: nL, R: nR, pasos: [...e.pasos, { ...paso, L: nL, R: nR }], pila: [...e.pila, { L: e.L, R: e.R, pasos: e.pasos }] }));
        const ahora = fEq(peso(nL, X), peso(nR, X));
        if (modo === 'crear') { setAviso(null); return ahora; }
        if (equilibrada && !ahora) sonidoPasar();
        if (!equilibrada && ahora) sonidoCorrecto();
        return ahora;
    };

    const uni = (op, lado, { espejo = true } = {}) => {
        const nL = lado === 'L' ? aplicar(L, op) : L;
        const nR = lado === 'R' ? aplicar(R, op) : R;
        const ahora = commit(nL, nR, { txt: `${opTxt(op)} solo en el plato ${NOMBRE[lado]}`, tipo: 'uni' });
        if (modo === 'crear') return;
        if (equilibrada && !ahora) {
            setAviso({ tipo: 'mal', texto: `Has hecho «${opTxt(op)}» solo en el plato ${NOMBRE[lado]}: ¡la balanza se desequilibra! Para mantener el equilibrio hay que hacer lo mismo en el otro plato.`, espejo: espejo ? { op, lado: OTRO[lado] } : null });
        } else if (!equilibrada && ahora) {
            setAviso({ tipo: 'ok', texto: '¡Equilibrio recuperado! Has hecho lo mismo en los dos platos.' });
        } else if (!ahora) {
            setAviso(a => ({ tipo: 'mal', texto: 'La balanza sigue desequilibrada. Haz lo mismo en el otro plato o deshaz.', espejo: espejo ? { op, lado: OTRO[lado] } : a?.espejo }));
        } else setAviso(null);
    };

    const ambos = (op, extra) => {
        commit(aplicar(L, op), aplicar(R, op), { txt: `${opTxt(op)} en los dos platos${extra ? ` · ${extra}` : ''}`, tipo: 'ambos' });
        setAviso(extra ? { tipo: 'info', texto: extra } : (equilibrada ? { tipo: 'ok', texto: `«${opTxt(op)}» en los dos platos: la balanza sigue equilibrada.` } : null));
    };

    const hacerPanel = (destino) => {
        despertarAudio();
        const v = Math.abs(parseInt(opV, 10) || 0);
        if (!v) { setAviso({ tipo: 'info', texto: 'Escribe un número distinto de 0.' }); return; }
        const op = { t: opT, v: F(v), x: opX && (opT === '+' || opT === '-') };
        if (destino === 'ambos') ambos(op); else uni(op, destino);
    };

    const deshacer = () => {
        setEst(e => {
            if (!e.pila.length) return e;
            const prev = e.pila[e.pila.length - 1];
            return { ...e, L: prev.L, R: prev.R, pasos: prev.pasos, pila: e.pila.slice(0, -1) };
        });
        setAviso(null);
    };

    const nueva = (n = nivel) => {
        const g = generar(n);
        setEst(nuevoEstado(g.X, g.L, g.R));
        setAviso(null); setFiesta(false); setModo('resolver');
    };

    // ── arrastrar fichas ──
    const onFichaDown = (e, info) => {
        if (vuelo) return;
        e.preventDefault();
        despertarAudio();
        setDrag({ ...info, px: e.clientX, py: e.clientY });
    };
    const dragRef = useRef(null);
    dragRef.current = drag;
    const soltarRef = useRef(null);
    soltarRef.current = (d, destino) => {
        const opAdd = { t: d.s > 0 ? '+' : '-', v: d.v, x: d.tipo === 'x' };
        const opQuitar = { t: d.s > 0 ? '-' : '+', v: d.v, x: d.tipo === 'x' };
        if (d.origen === 'tray') { if (destino) uni(opAdd, destino); return; }
        if (destino === d.origen) return;
        if (!destino) { uni(opQuitar, d.origen); return; }
        // de un plato al otro SIN cambiar: error típico de «pasar»
        const nL = d.origen === 'L' ? aplicar(L, opQuitar) : aplicar(L, opAdd);
        const nR = d.origen === 'R' ? aplicar(R, opQuitar) : aplicar(R, opAdd);
        const ahora = commit(nL, nR, { txt: `${opTxt(opAdd)} movido del plato ${NOMBRE[d.origen]} al ${NOMBRE[destino]} sin cambiarlo`, tipo: 'mover' });
        if (modo === 'resolver' && !ahora) {
            setAviso({ tipo: 'mal', texto: `Has movido la ficha de un plato al otro tal cual: ¡se desequilibra! Al pasar al otro lado hay que hacer la operación inversa (lo que suma pasa restando). Deshaz y prueba quitándola de los dos platos, o usa la pestaña «⚡ Operación inversa».` });
        }
    };
    useEffect(() => {
        if (!drag) return;
        const plato = (x, y) => {
            const el = document.elementsFromPoint(x, y).find(n => n.getAttribute && n.getAttribute('data-plato'));
            return el ? el.getAttribute('data-plato') : null;
        };
        const move = (e) => { setDrag(d => d && { ...d, px: e.clientX, py: e.clientY }); setHover(plato(e.clientX, e.clientY)); };
        const up = (e) => {
            const d = dragRef.current;
            const destino = plato(e.clientX, e.clientY);
            setDrag(null); setHover(null);
            if (d) soltarRef.current(d, destino);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [!!drag]);

    // ── operación inversa: el término vuela al otro lado ──
    const lanzarVuelo = (el, lado, txt1, txt2, debajo, alFinal) => {
        const r0 = el.getBoundingClientRect();
        const dest = (lado === 'L' ? refR : refL).current?.getBoundingClientRect();
        if (!dest) { alFinal(); return; }
        const x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
        const x1 = debajo ? dest.left + dest.width / 2 : dest.right + 34;
        const y1 = debajo ? dest.bottom + 16 : dest.top + dest.height / 2;
        setVuelo({ txt: txt1, x0, y0, x1, y1, fase: 0 });
        requestAnimationFrame(() => requestAnimationFrame(() => setVuelo(v => v && { ...v, fase: 1 })));
        setTimeout(() => setVuelo(v => v && { ...v, txt: txt2, fase: 2 }), 420);
        setTimeout(() => { setVuelo(null); alFinal(); }, 950);
    };

    const onTerm = (lado, tipo, el) => {
        if (vuelo || modo !== 'resolver') return;
        despertarAudio();
        const pl = lado === 'L' ? L : R;
        const c = tipo === 'x' ? pl.x : pl.k;
        const pos = c.n > 0;
        const op = { t: pos ? '-' : '+', v: fAbs(c), x: tipo === 'x' };
        const vtxt = (tipo === 'x' ? exprTxt({ x: fAbs(c), k: CERO }) : fTxt(fAbs(c)));
        const txt1 = `${pos ? '+' : '−'}${vtxt}`;
        const txt2 = `${pos ? '−' : '+'}${vtxt}`;
        const expl = pos
            ? `${vtxt} estaba SUMANDO en el plato ${NOMBRE[lado]} → pasa al otro lado RESTANDO (${opTxt(op)} en los dos platos).`
            : `${vtxt} estaba RESTANDO en el plato ${NOMBRE[lado]} → pasa al otro lado SUMANDO (${opTxt(op)} en los dos platos).`;
        lanzarVuelo(el, lado, txt1, txt2, false, () => ambos(op, expl));
    };

    const onCoef = (lado, el) => {
        if (vuelo || modo !== 'resolver') return;
        despertarAudio();
        const pl = lado === 'L' ? L : R;
        const c = pl.x;
        let op, txt1, txt2, expl;
        if (c.d === 1) {
            op = { t: '/', v: F(c.n) };
            txt1 = `·${fTxt(c)}`; txt2 = `÷${c.n < 0 ? `(${fTxt(c)})` : fTxt(c)}`;
            expl = `${fTxt(c)} estaba MULTIPLICANDO a la x → pasa al otro lado DIVIDIENDO (÷${fTxt(c)} en los dos platos).`;
        } else if (Math.abs(c.n) === 1) {
            op = { t: '*', v: F(c.n * c.d) };
            txt1 = `÷${fTxt(F(c.n * c.d))}`; txt2 = `×${fTxt(F(c.n * c.d))}`;
            expl = `La x estaba DIVIDIDA entre ${fTxt(F(c.n * c.d))} → pasa al otro lado MULTIPLICANDO (×${fTxt(F(c.n * c.d))} en los dos platos).`;
        } else {
            op = { t: '/', v: c };
            txt1 = `·${fTxt(c)}`; txt2 = `÷(${fTxt(c)})`;
            expl = `${fTxt(c)} estaba MULTIPLICANDO a la x → pasa al otro lado DIVIDIENDO.`;
        }
        lanzarVuelo(el, lado, txt1, txt2, true, () => ambos(op, expl));
    };

    // ── crear ──
    const empezarCrear = () => {
        setModo('crear'); setAviso(null); setFiesta(false);
        setEst(nuevoEstado(F(3), P(0, 0), P(0, 0)));
    };
    const cambiarX = (d) => setEst(e => ({ ...e, X: F(Math.max(-10, Math.min(15, e.X.n + d))) }));
    const puedeResolverCreada = equilibrada && !fEq(L.x, R.x);
    const resolverCreada = () => {
        setEst(nuevoEstado(X, L, R));
        setModo('resolver'); setPestana('equilibrio');
        setAviso({ tipo: 'info', texto: '¡Ecuación creada! Ahora las cajas esconden la x: averigua cuánto vale dejando la x sola en un plato.' });
    };

    // ── estilos ──
    const btn = (bg, extra = {}) => ({ padding: '9px 16px', background: bg, color: 'white', border: 'none', borderRadius: 30, fontWeight: 'bold', cursor: 'pointer', fontSize: '0.92rem', boxShadow: '0 3px 0 rgba(0,0,0,0.25)', ...extra });
    const pill = (on, c) => ({ padding: '7px 14px', borderRadius: 20, border: `2px solid ${c}`, background: on ? c : 'rgba(255,255,255,0.06)', color: on ? 'white' : c, fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' });
    const textoX = modo === 'crear' && crearValor ? `x=${fTxt(X)}` : (resuelta ? solucionTxt : 'x');

    return (
        <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at top, #3b2a7a 0%, #1e1b4b 55%, #0f0c29 100%)', color: 'white', fontFamily: "'Segoe UI', Tahoma, sans-serif", padding: movil ? 10 : 18, boxSizing: 'border-box' }}>
            <style>{`
                @keyframes bzLatido { 0%,100% { transform: scale(1) } 50% { transform: scale(1.07) } }
                @keyframes bzEntra { from { opacity: 0; transform: translateY(-8px) } to { opacity: 1; transform: none } }
                @keyframes bzBrillo { 0%,100% { box-shadow: 0 0 0 rgba(34,197,94,0) } 50% { box-shadow: 0 0 28px rgba(34,197,94,0.75) } }
            `}</style>
            {fiesta && <Confetti width={ancho} height={typeof window !== 'undefined' ? window.innerHeight : 800} recycle={false} numberOfPieces={420} />}
            {verTeoria && <Teoria onClose={cerrarTeoria} />}

            {/* Cabecera */}
            <div style={{ maxWidth: 1050, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={onBack} style={btn('rgba(255,255,255,0.12)', { boxShadow: 'none', border: '1px solid rgba(255,255,255,0.25)' })}>← Volver</button>
                <h1 style={{ margin: 0, fontSize: movil ? '1.35rem' : '1.9rem', textAlign: 'center', background: 'linear-gradient(90deg,#fde68a,#f9a8d4,#c4b5fd)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 900 }}>
                    ⚖️ Balanza de ecuaciones
                </h1>
                <button onClick={() => setVerTeoria(true)} style={btn('linear-gradient(135deg,#3b82f6,#6366f1)')}>📘 Teoría</button>
            </div>

            {/* Modo */}
            <div style={{ maxWidth: 1050, margin: '12px auto 0', display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => modo !== 'resolver' && nueva()} style={pill(modo === 'resolver', '#a78bfa')}>🎯 Resolver</button>
                <button onClick={() => modo !== 'crear' && empezarCrear()} style={pill(modo === 'crear', '#f472b6')}>🛠️ Crea tu ecuación</button>
            </div>

            {modo === 'resolver' && (
                <div style={{ maxWidth: 1050, margin: '10px auto 0', display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.7, marginRight: 4 }}>Nivel:</span>
                    {NIVELES.map(n => (
                        <button key={n.id} onClick={() => { setNivel(n.id); nueva(n.id); }} style={{ ...pill(nivel === n.id, n.color), padding: '5px 11px', fontSize: '0.8rem' }}>
                            {n.id}. {n.label}
                        </button>
                    ))}
                    <button onClick={() => nueva()} style={btn('linear-gradient(135deg,#f59e0b,#ef4444)', { padding: '6px 14px', fontSize: '0.85rem' })}>🎲 Otra</button>
                </div>
            )}

            {/* Tarjeta principal */}
            <div style={{ maxWidth: 1050, margin: '12px auto 0', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: movil ? '10px 6px' : '14px 18px', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', position: 'relative' }}>

                {/* Ecuación */}
                <div style={{ textAlign: 'center', fontSize: movil ? '1.7rem' : '2.5rem', fontWeight: 800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: movil ? 8 : 18, flexWrap: 'wrap', minHeight: 70, padding: '4px 0' }}>
                    <Miembro ref={refL} pl={L} lado="L" activo={modo === 'resolver' && pestana === 'inversa' && !resuelta && !vuelo} onTerm={onTerm} onCoef={onCoef} />
                    <span style={{ color: equilibrada ? '#4ade80' : '#f87171', fontSize: '1.1em', transition: 'color 0.3s' }}>{equilibrada ? '=' : '≠'}</span>
                    <Miembro ref={refR} pl={R} lado="R" activo={modo === 'resolver' && pestana === 'inversa' && !resuelta && !vuelo} onTerm={onTerm} onCoef={onCoef} />
                </div>

                {/* Estado */}
                <div style={{ textAlign: 'center', marginBottom: 2 }}>
                    <span style={{
                        display: 'inline-block', padding: '5px 16px', borderRadius: 20, fontWeight: 900, fontSize: '0.9rem', letterSpacing: 0.5,
                        background: equilibrada ? 'rgba(34,197,94,0.2)' : 'rgba(249,115,22,0.2)', color: equilibrada ? '#4ade80' : '#fb923c',
                        border: `2px solid ${equilibrada ? '#22c55e' : '#f97316'}`, animation: equilibrada ? 'bzBrillo 2.4s ease-in-out infinite' : 'none',
                    }}>
                        {equilibrada ? '⚖️ EQUILIBRADA' : (objetivo > 0 ? '⬇ Pesa más el plato derecho' : '⬇ Pesa más el plato izquierdo')}
                    </span>
                </div>

                {/* Balanza */}
                <div style={{ maxWidth: 820, margin: '0 auto', position: 'relative' }}>
                    <BalanzaSVG L={L} R={R} X={X} textoX={textoX} angulo={angulo} equilibrada={equilibrada} hover={hover}
                        onFichaDown={onFichaDown} mostrarPesos={modo === 'crear'} />
                    {resuelta && (
                        <div style={{ position: 'absolute', left: '50%', top: '6%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: 20, padding: movil ? '10px 16px' : '14px 26px', textAlign: 'center', boxShadow: '0 10px 40px rgba(34,197,94,0.55)', animation: 'bzEntra 0.4s ease-out', minWidth: 220 }}>
                            <div style={{ fontSize: movil ? '1.6rem' : '2.2rem', fontWeight: 900, fontFamily: 'Georgia, serif' }}>🎉 x = {solucionTxt}</div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.95, marginTop: 4 }}>
                                Comprobación: {sustTxt(est.inicio.L, solucionTxt)} = {fTxt(peso(est.inicio.L, X))}
                                {'  '}y{'  '}{sustTxt(est.inicio.R, solucionTxt)} = {fTxt(peso(est.inicio.R, X))} ✔
                            </div>
                            <button onClick={() => nueva()} style={btn('rgba(0,0,0,0.25)', { marginTop: 8 })}>🎲 Otra ecuación</button>
                        </div>
                    )}
                </div>

                {/* Regla de oro */}
                <div style={{ textAlign: 'center', margin: '2px auto 10px', maxWidth: 820, padding: '8px 14px', borderRadius: 14, fontSize: movil ? '0.85rem' : '0.98rem',
                    background: pestana === 'inversa' && modo === 'resolver' ? 'linear-gradient(90deg,rgba(59,130,246,0.25),rgba(139,92,246,0.25))' : 'linear-gradient(90deg,rgba(234,179,8,0.22),rgba(34,197,94,0.22))',
                    border: '1px solid rgba(255,255,255,0.18)' }}>
                    {modo === 'crear'
                        ? <>🛠️ <b>Crea tu ecuación:</b> elige cuánto vale x, arrastra cajas y bloques a los platos hasta que la balanza quede <b>equilibrada</b>.</>
                        : pestana === 'inversa'
                            ? <>⚡ <b>Atajo:</b> suma ↔ resta · multiplicación ↔ división. Toca un término y <b>pasa al otro lado con la operación contraria</b>.</>
                            : <>⚖️ <b>Regla de oro:</b> lo que hagas en un plato, <b>hazlo también en el otro</b>. Así la balanza sigue equilibrada.</>}
                </div>

                {/* Aviso */}
                {aviso && (
                    <div style={{ maxWidth: 820, margin: '0 auto 10px', padding: '10px 14px', borderRadius: 14, animation: 'bzEntra 0.3s ease-out', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center',
                        background: aviso.tipo === 'mal' ? 'rgba(239,68,68,0.2)' : aviso.tipo === 'ok' ? 'rgba(34,197,94,0.2)' : 'rgba(59,130,246,0.2)',
                        border: `2px solid ${aviso.tipo === 'mal' ? '#ef4444' : aviso.tipo === 'ok' ? '#22c55e' : '#3b82f6'}` }}>
                        <span style={{ flex: '1 1 300px' }}>{aviso.tipo === 'mal' ? '⚠️ ' : aviso.tipo === 'ok' ? '✅ ' : '💡 '}{aviso.texto}</span>
                        {aviso.espejo && !equilibrada && (
                            <button onClick={() => uni(aviso.espejo.op, aviso.espejo.lado)} style={btn('#22c55e')}>
                                Hacer «{opTxt(aviso.espejo.op)}» en el plato {NOMBRE[aviso.espejo.lado]}
                            </button>
                        )}
                        {aviso.tipo === 'mal' && <button onClick={deshacer} style={btn('#64748b')}>↩ Deshacer</button>}
                    </div>
                )}

                {/* Pestañas al resolver */}
                {modo === 'resolver' && (
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
                        <button onClick={() => setPestana('equilibrio')} style={pill(pestana === 'equilibrio', '#22c55e')}>⚖️ Equilibrio (los dos platos)</button>
                        <button onClick={() => setPestana('inversa')} style={pill(pestana === 'inversa', '#3b82f6')}>⚡ Operación inversa</button>
                    </div>
                )}

                {/* Controles */}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'stretch' }}>
                    {modo === 'crear' && (
                        <div style={panelSt}>
                            <div style={tituloPanel}>1️⃣ ¿Cuánto vale x?</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
                                <button onClick={() => cambiarX(-1)} style={btnRedondo}>−</button>
                                <span style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'Georgia, serif', minWidth: 90, textAlign: 'center' }}><i>x</i> = {fTxt(X)}</span>
                                <button onClick={() => cambiarX(1)} style={btnRedondo}>+</button>
                            </div>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                                <button onClick={() => setEst(e => ({ ...e, X: F(rnd(1, 9)) }))} style={btn('#8b5cf6', { padding: '6px 12px' })}>🎲 Al azar</button>
                                <button onClick={() => setCrearValor(v => !v)} style={btn('#475569', { padding: '6px 12px' })}>{crearValor ? '🙈 Ocultar valor' : '👁 Ver valor'} en las cajas</button>
                                <button onClick={() => setEst(e => ({ ...nuevoEstado(e.X, P(0, 0), P(0, 0)) }))} style={btn('#ef4444', { padding: '6px 12px' })}>🧹 Vaciar</button>
                            </div>
                        </div>
                    )}

                    {(modo === 'crear' || pestana === 'equilibrio') && (
                        <div style={panelSt}>
                            <div style={tituloPanel}>{modo === 'crear' ? '2️⃣ ' : ''}🖐️ Arrastra a un plato</div>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                                {[['x', 1, 'caja x'], ['u', 1, '+1'], ['x', -1, 'globo −x'], ['u', -1, 'globo −1']].map(([tipo, s, txt]) => (
                                    <div key={tipo + s} onPointerDown={e => onFichaDown(e, { tipo, s, v: UNO, origen: 'tray' })}
                                        style={{ touchAction: 'none', cursor: 'grab', background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '6px 8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.18)' }}>
                                        <MiniFicha tipo={tipo} s={s} />
                                        <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>{txt}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: 6, textAlign: 'center' }}>
                                Saca una ficha del plato para quitarla. Los globos 🎈 son negativos.
                            </div>
                        </div>
                    )}

                    {(modo === 'crear' || pestana === 'equilibrio') && (
                        <div style={panelSt}>
                            <div style={tituloPanel}>🔢 Operar</div>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                                {['+', '-', '*', '/'].map(t => (
                                    <button key={t} onClick={() => { setOpT(t); if (t === '*' || t === '/') setOpX(false); }}
                                        style={{ width: 42, height: 42, borderRadius: 12, border: 'none', fontSize: '1.4rem', fontWeight: 900, cursor: 'pointer', background: opT === t ? '#fbbf24' : 'rgba(255,255,255,0.12)', color: opT === t ? '#1e1b4b' : 'white' }}>
                                        {SIMB[t]}
                                    </button>
                                ))}
                                <input type="number" min={1} max={99} value={opV} onChange={e => setOpV(e.target.value.replace('-', ''))}
                                    style={{ width: 62, height: 40, borderRadius: 12, border: '2px solid #fbbf24', background: 'rgba(0,0,0,0.25)', color: 'white', fontSize: '1.3rem', fontWeight: 900, textAlign: 'center', outline: 'none' }} />
                                <button disabled={opT === '*' || opT === '/'} onClick={() => setOpX(v => !v)}
                                    title="Sumar o restar cajas x"
                                    style={{ height: 42, padding: '0 12px', borderRadius: 12, border: 'none', fontSize: '1.2rem', fontStyle: 'italic', fontFamily: 'Georgia, serif', fontWeight: 900, cursor: opT === '*' || opT === '/' ? 'not-allowed' : 'pointer', opacity: opT === '*' || opT === '/' ? 0.35 : 1, background: opX ? '#a78bfa' : 'rgba(255,255,255,0.12)', color: 'white' }}>
                                    {opX ? '· x ✓' : '· x'}
                                </button>
                            </div>
                            <div style={{ textAlign: 'center', margin: '8px 0 6px', fontSize: '1.15rem', fontWeight: 800, color: '#fde68a' }}>
                                {opTxt({ t: opT, v: F(Math.max(1, Math.abs(parseInt(opV, 10) || 1))), x: opX && (opT === '+' || opT === '-') })}
                            </div>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button onClick={() => hacerPanel('L')} style={btn('#64748b')}>◀ Solo izquierdo</button>
                                {modo === 'resolver' && <button onClick={() => hacerPanel('ambos')} style={btn('linear-gradient(135deg,#22c55e,#15803d)', { fontSize: '1rem' })}>⚖️ En los dos</button>}
                                <button onClick={() => hacerPanel('R')} style={btn('#64748b')}>Solo derecho ▶</button>
                            </div>
                        </div>
                    )}

                    {modo === 'resolver' && pestana === 'inversa' && (
                        <div style={{ ...panelSt, maxWidth: 560 }}>
                            <div style={tituloPanel}>👆 Toca un término de la ecuación</div>
                            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6, fontSize: '0.92rem' }}>
                                <li><b style={{ color: '#fde68a' }}>Número</b> o <b style={{ color: '#c4b5fd' }}>término con x</b>: si suma, pasa restando; si resta, pasa sumando.</li>
                                <li>Cuando la x esté sola con su número delante, toca ese <b style={{ color: '#7dd3fc' }}>número azul</b>: si multiplica, pasa dividiendo; si divide, pasa multiplicando.</li>
                                <li style={{ opacity: 0.8 }}>Por dentro es lo mismo que hacer la operación inversa en los dos platos: mira cómo la balanza no se mueve.</li>
                            </ul>
                        </div>
                    )}

                    {modo === 'crear' && (
                        <div style={{ ...panelSt, justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                            <div style={tituloPanel}>3️⃣ ¡A resolver!</div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.85, textAlign: 'center', maxWidth: 230 }}>
                                {!equilibrada ? 'Equilibra la balanza para poder resolverla.'
                                    : fEq(L.x, R.x) ? 'Pon distinto número de cajas x en cada plato.'
                                    : `Lista: ${exprTxt(L)} = ${exprTxt(R)}`}
                            </div>
                            <button disabled={!puedeResolverCreada} onClick={resolverCreada}
                                style={btn(puedeResolverCreada ? 'linear-gradient(135deg,#ec4899,#8b5cf6)' : '#475569', { fontSize: '1.05rem', padding: '11px 22px', cursor: puedeResolverCreada ? 'pointer' : 'not-allowed', opacity: puedeResolverCreada ? 1 : 0.6 })}>
                                ▶ Resolver esta ecuación
                            </button>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12, flexWrap: 'wrap' }}>
                    <button onClick={deshacer} disabled={!est.pila.length} style={btn('#475569', { opacity: est.pila.length ? 1 : 0.4 })}>↩ Deshacer</button>
                    {modo === 'resolver' && <button onClick={() => { setEst(e => nuevoEstado(e.X, e.inicio.L, e.inicio.R)); setAviso(null); setFiesta(false); }} style={btn('#475569')}>⟲ Empezar de nuevo</button>}
                </div>

                {/* Pasos */}
                {modo === 'resolver' && est.pasos.length > 0 && (
                    <div style={{ maxWidth: 700, margin: '14px auto 4px', background: 'rgba(0,0,0,0.22)', borderRadius: 16, padding: '10px 14px' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 1, opacity: 0.7, marginBottom: 6 }}>📝 Pasos</div>
                        <div style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem', marginBottom: 4 }}>{exprTxt(est.inicio.L)} = {exprTxt(est.inicio.R)}</div>
                        {est.pasos.map((p, i) => {
                            const ok = fEq(peso(p.L, X), peso(p.R, X));
                            return (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '3px 0' }}>
                                    <span style={{ fontSize: '0.78rem', padding: '2px 8px', borderRadius: 10, background: p.tipo === 'ambos' ? '#16a34a' : '#b91c1c', maxWidth: 360 }}>
                                        {p.tipo === 'ambos' ? '⚖️ ' : '⚠️ '}{p.txt.split(' · ')[0]}
                                    </span>
                                    <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem', color: ok ? 'white' : '#fca5a5' }}>
                                        {exprTxt(p.L)} {ok ? '=' : '≠'} {exprTxt(p.R)}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Fantasma al arrastrar */}
            {drag && (
                <div style={{ position: 'fixed', left: drag.px - 26, top: drag.py - 26, pointerEvents: 'none', zIndex: 9999, transform: 'scale(1.15)', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.5))' }}>
                    <MiniFicha tipo={drag.tipo} s={drag.s} size={52} />
                    {drag.v && !fEq(drag.v, UNO) && <div style={{ textAlign: 'center', fontWeight: 900, fontSize: '0.8rem' }}>{drag.s < 0 ? '−' : ''}{fTxt(drag.v)}</div>}
                </div>
            )}

            {/* Término volando */}
            {vuelo && (
                <div style={{
                    position: 'fixed', left: 0, top: 0, zIndex: 9999, pointerEvents: 'none',
                    transform: `translate(${vuelo.fase === 0 ? vuelo.x0 : vuelo.x1}px, ${vuelo.fase === 0 ? vuelo.y0 : vuelo.y1}px) translate(-50%,-50%) scale(${vuelo.fase === 1 ? 1.5 : 1.2})`,
                    transition: 'transform 0.8s cubic-bezier(.5,-0.3,.4,1.3)',
                    background: vuelo.fase === 2 ? 'linear-gradient(135deg,#f472b6,#8b5cf6)' : 'linear-gradient(135deg,#fbbf24,#f97316)',
                    color: 'white', padding: '6px 16px', borderRadius: 18, fontWeight: 900, fontSize: '1.8rem', fontFamily: 'Georgia, serif',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)', whiteSpace: 'nowrap',
                }}>
                    {vuelo.txt}
                </div>
            )}
        </div>
    );
}

const panelSt = { background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: '10px 14px', minWidth: 250, flex: '1 1 260px', maxWidth: 400 };
const tituloPanel = { fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 1, opacity: 0.8, marginBottom: 8, textAlign: 'center', fontWeight: 800 };
const btnRedondo = { width: 44, height: 44, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '1.6rem', fontWeight: 900, cursor: 'pointer' };
