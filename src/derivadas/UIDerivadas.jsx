import React, { useMemo, useRef, useState } from 'react';
import { renderMath } from '../utils/MathRender';
import { parsear, derivada, simp, M, evaluar } from './simbolico.js';
import { ventanaDe, fmt } from './ejercicios.js';
import Grafica from './Graficas.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  Piezas comunes: pasos de una derivada, entrada de fórmulas con vista previa
//  y teclado, y el explorador de la recta tangente (f, f′ y la pendiente).
// ─────────────────────────────────────────────────────────────────────────────
export const C = '#ea580c';
export const chip = (on, c) => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${c}`, background: on ? c : 'white', color: on ? 'white' : c, fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'inherit' });
export const caja = { background: 'white', borderRadius: 18, padding: 16, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)' };

export function PasoD({ p, size = '1.1rem' }) {
    return (
        <div style={{ marginLeft: (p.niv || 0) * 22, borderLeft: p.niv ? '3px solid #fed7aa' : 'none', paddingLeft: p.niv ? 10 : 0 }}>
            <div style={{ fontWeight: 800, color: p.fin ? '#15803d' : '#7c2d12' }}>{p.etq && <span style={{ background: '#ffedd5', color: '#c2410c', borderRadius: 6, padding: '0 6px', marginRight: 6 }}>{renderMath(p.etq, false, '0.95rem')}</span>}{p.t}</div>
            {(p.m || []).map((l, i) => <div key={i} style={{ padding: '2px 0 2px 12px', overflowX: 'auto', fontWeight: p.fin ? 900 : 600 }}>{renderMath(l, false, size)}</div>)}
            {p.res && <div style={{ padding: '2px 0 2px 12px', overflowX: 'auto', fontWeight: 800, color: '#15803d' }}>{renderMath(`= ${p.res}`, false, size)}</div>}
        </div>
    );
}

// De uno en uno (para proyectar y pensar) o todos
export function PasosD({ pasos, inicial = 1 }) {
    const [vis, setVis] = useState(inicial);
    return (
        <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{pasos.slice(0, vis).map((p, i) => <PasoD key={i} p={p} />)}</div>
            {vis < pasos.length && <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button onClick={() => setVis(vis + 1)} style={chip(true, C)}>Siguiente paso ({vis}/{pasos.length})</button>
                <button onClick={() => setVis(pasos.length)} style={chip(false, C)}>Ver todos</button>
            </div>}
        </div>
    );
}

// Teclado para escribir con el móvil o la PDI
const TECLAS = [['x', 'x'], ['xⁿ', '^'], ['√', 'sqrt('], ['(', '('], [')', ')'], ['·', '*'], ['/', '/'], ['sen', 'sen('], ['cos', 'cos('], ['tg', 'tg('], ['ln', 'ln('], ['eˣ', 'e^('], ['π', 'π']];
export function analizar(texto) {
    if (!String(texto).trim()) return { n: null, error: '' };
    try { return { n: parsear(texto), error: '' }; } catch (e) { return { n: null, error: e.message }; }
}

export function EntradaExpr({ valor, onCambio, onEnter, etiqueta, placeholder = 'Escribe aquí…', disabled, estado, autoFocus, ancho = 320 }) {
    const ref = useRef(null);
    const { n, error } = analizar(valor);
    const insertar = (t) => {
        const el = ref.current; if (!el) { onCambio(valor + t); return; }
        const a = el.selectionStart ?? valor.length, b = el.selectionEnd ?? valor.length;
        const nuevo = valor.slice(0, a) + t + valor.slice(b);
        onCambio(nuevo);
        requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + t.length, a + t.length); });
    };
    const borde = estado === true ? '#16a34a' : estado === false ? '#dc2626' : '#cbd5e1';
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {etiqueta && <span style={{ fontWeight: 900, color: '#475569', fontSize: '1.05rem' }}>{renderMath(etiqueta, false, '1.1rem')}</span>}
                <input ref={ref} value={valor} disabled={disabled} autoFocus={autoFocus} placeholder={placeholder} autoCapitalize="off" autoCorrect="off" spellCheck={false}
                    onChange={(e) => onCambio(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } }}
                    style={{ padding: '9px 12px', borderRadius: 12, border: `2px solid ${borde}`, fontSize: '1.1rem', fontWeight: 700, width: ancho, maxWidth: '100%', fontFamily: 'Consolas, monospace', boxSizing: 'border-box' }} />
            </div>
            {!disabled && <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{TECLAS.map(([t, v]) => <button key={t} type="button" onClick={() => insertar(v)} style={{ padding: '4px 9px', borderRadius: 8, border: '1.5px solid #fdba74', background: '#fff7ed', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', color: '#9a3412', minWidth: 34 }}>{t}</button>)}</div>}
            {valor.trim() && <div style={{ fontSize: '0.92rem', color: error ? '#b45309' : '#475569', fontWeight: 600, minHeight: 28, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                {error ? <>⚠ {error}</> : <>Se lee: {renderMath(M(n), false, '1.1rem')}</>}
            </div>}
        </div>
    );
}

// ── Explorador: f, f′ y la recta tangente en un punto que se arrastra ───────
export function ExploradorTangente({ f, ventana, verDerivada: vd0 = true, a0 = 1, alto = 330 }) {
    const d = useMemo(() => { try { return simp(derivada(f)); } catch { return null; } }, [f]);
    const vent = useMemo(() => ventana || ventanaDe([f], -5, 5, [], 16), [f, ventana]);
    const [a, setA] = useState(a0);
    const [verD, setVerD] = useState(vd0);
    const fa = evaluar(f, a), ma = d ? evaluar(d, a) : NaN;
    const ok = Number.isFinite(fa) && Number.isFinite(ma);
    const graf = {
        fns: [{ n: f, color: '#2563eb', nombre: 'f(x)' }, ...(verD && d ? [{ n: d, color: '#dc2626', nombre: "f'(x)", dash: true }] : [])],
        ventana: vent,
        puntos: ok ? [{ x: a, y: fa, color: '#ea580c', et: 'P' }, ...(verD ? [{ x: a, y: ma, color: '#dc2626', et: '' }] : [])] : [],
        rectas: ok ? [{ m: ma, x: a, y: fa, color: '#ea580c' }] : [],
    };
    const tipo = !ok ? '' : Math.abs(ma) < 0.02 ? '➖ tangente horizontal: posible máximo o mínimo' : ma > 0 ? '↗ f crece en este punto' : '↘ f decrece en este punto';
    return (
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 340px', minWidth: 0, maxWidth: 520 }}>
                <Grafica graf={graf} ancho={520} alto={alto} onArrastrar={(x) => setA(Math.min(vent.x1, Math.max(vent.x0, x)))} />
                <div style={{ color: '#64748b', fontWeight: 600, fontSize: '0.85rem', marginTop: 4 }}>Arrastra sobre la gráfica para mover el punto P</div>
            </div>
            <div style={{ flex: '1 1 230px', minWidth: 0 }}>
                <label style={{ fontWeight: 800, display: 'block' }}>a = {fmt(a)}
                    <input type="range" min={vent.x0} max={vent.x1} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: '100%', accentColor: C }} />
                </label>
                {ok ? <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontWeight: 700 }}>
                    <div>Punto P = ({fmt(a)}, {fmt(fa)})</div>
                    <div style={{ color: '#ea580c' }}>Pendiente de la tangente = {fmt(ma)}</div>
                    <div style={{ color: '#dc2626' }}>{renderMath(`f'(${fmt(a)}) = ${fmt(ma)}`, false, '1.05rem')}</div>
                    <div style={{ background: '#fff7ed', borderRadius: 10, padding: '6px 10px' }}>{tipo}</div>
                    <div style={{ fontSize: '0.9rem', color: '#475569' }}>Tangente: {renderMath(`y = ${fmt(ma)}x ${fa - ma * a < 0 ? '−' : '+'} ${fmt(Math.abs(fa - ma * a))}`, false, '1rem')}</div>
                </div> : <div style={{ color: '#b45309', fontWeight: 700 }}>En x = {fmt(a)} la función o su derivada no existen.</div>}
                <button onClick={() => setVerD(!verD)} style={{ ...chip(verD, '#dc2626'), marginTop: 10 }}>{verD ? '✓ ' : ''}Ver la gráfica de f′</button>
                {verD && <p style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>El punto rojo de f′ está a la altura de la pendiente: cuando la tangente es horizontal, f′ corta el eje X.</p>}
            </div>
        </div>
    );
}
