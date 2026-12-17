import React, { useState, useEffect, useMemo } from 'react';
import { PAPEL, colocar, v } from './geometria.js';
import { CONSTRUCCIONES } from './construcciones.js';
import { Elemento, Instrumento, Compas, CSS_DIBUJO } from './Dibujo.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  📖 Explicación paso a paso de cada construcción, con la escuadra, el
//  cartabón, la regla y el compás colocados como hay que ponerlos.
// ─────────────────────────────────────────────────────────────────────────────

const card = { background: 'white', borderRadius: 18, padding: 16, boxShadow: '0 6px 20px rgba(15,23,42,0.08)', border: '1px solid #e2e8f0' };
const btn = (c, lleno = true) => ({ padding: '9px 16px', borderRadius: 999, border: `2px solid ${c}`, background: lleno ? c : 'white', color: lleno ? 'white' : c, fontWeight: 900, fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'inherit' });

export function Lamina({ datos, pasos, k, alto }) {
    const previos = pasos.slice(0, k).flatMap((p) => p.el || []);
    const nuevos = pasos[k]?.el || [];
    const inst = pasos[k]?.inst || {};
    return (
        <svg viewBox={`-6 -6 ${PAPEL.w + 12} ${PAPEL.h + 12}`} style={{ width: '100%', height: alto || 'auto', display: 'block', background: '#e2e8f0', borderRadius: 14 }}>
            <style>{CSS_DIBUJO}</style>
            <rect x={0} y={0} width={PAPEL.w} height={PAPEL.h} fill="#fffef8" />
            {datos.map((e, i) => <Elemento key={`d${i}`} e={e} estilo="dato" />)}
            {previos.map((e, i) => <Elemento key={`p${i}`} e={e} estilo="dato" />)}
            <g key={`k${k}`}>{nuevos.map((e, i) => <Elemento key={`n${i}`} e={e} estilo="dato" nuevo />)}</g>
            {['regla', 'cartabon', 'escuadra'].map((kk) => inst[kk] && <Instrumento key={kk} kind={kk} pose={inst[kk]} fantasma />)}
            {inst.compas && <Compas c={inst.compas} fantasma />}
        </svg>
    );
}

function Instrumentos() {
    const esc = colocar('escuadra', { borde: 0, Q: v(84, 190), ang: 0, lado: -1 });
    const car = colocar('cartabon', { borde: 0, Q: v(240, 190), ang: 0, lado: -1, flip: false });
    return (
        <div style={{ display: 'grid', gap: 14 }}>
            <svg viewBox={`-6 -6 ${PAPEL.w + 12} ${PAPEL.h + 12}`} style={{ width: '100%', display: 'block', background: '#e2e8f0', borderRadius: 14 }}>
                <rect x={0} y={0} width={PAPEL.w} height={PAPEL.h} fill="#fffef8" />
                <Instrumento kind="escuadra" pose={esc} fantasma />
                <Instrumento kind="cartabon" pose={car} fantasma />
                <Compas c={{ x: 205, y: 75, r: 55, th: 0 }} fantasma />
            </svg>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
                <div style={card}><b style={{ color: '#0284c7' }}>📐 Escuadra</b><p style={{ margin: '6px 0 0', color: '#475569' }}>Triángulo rectángulo isósceles: un ángulo de <b>90°</b> y dos de <b>45°</b>. Su lado largo es la <b>hipotenusa</b>; los otros dos, los <b>catetos</b>.</p></div>
                <div style={card}><b style={{ color: '#ea580c' }}>📐 Cartabón</b><p style={{ margin: '6px 0 0', color: '#475569' }}>Triángulo rectángulo escaleno con ángulos de <b>90°, 60° y 30°</b>. Su cateto mayor mide lo mismo que la hipotenusa de la escuadra.</p></div>
                <div style={card}><b style={{ color: '#7c3aed' }}>🧭 Compás</b><p style={{ margin: '6px 0 0', color: '#475569' }}>Una pierna con <b>aguja</b> (se pincha en el centro) y otra con <b>mina</b>. Sirve para trazar arcos y circunferencias y para <b>trasladar medidas</b> sin regla.</p></div>
                <div style={card}><b style={{ color: '#0f766e' }}>🤝 La clave: apoyar y deslizar</b><p style={{ margin: '6px 0 0', color: '#475569' }}>Si un instrumento se desliza apoyado en otro que no se mueve, sus bordes se mantienen <b>paralelos</b>. Así se trazan paralelas y perpendiculares sin medir.</p></div>
                <div style={card}><b style={{ color: '#b45309' }}>📏 Ángulos combinando</b><p style={{ margin: '6px 0 0', color: '#475569' }}>Juntando escuadra y cartabón salen 15° (60−45), 75° (45+30), 105° (60+45), 120°, 135° y 150°.</p></div>
            </div>
        </div>
    );
}

export default function Teoria({ onPracticar, idInicial = null }) {
    const [id, setId] = useState(idInicial || 'instrumentos');
    const c = CONSTRUCCIONES.find((x) => x.id === id);
    const [semilla, setSemilla] = useState(0);
    const fig = useMemo(() => (c ? c.generar('facil') : null), [id, semilla]); // eslint-disable-line react-hooks/exhaustive-deps
    const pasos = useMemo(() => (c && fig ? c.pasos(fig) : []), [c, fig]);
    const [k, setK] = useState(0);
    const [auto, setAuto] = useState(false);
    useEffect(() => { setK(0); setAuto(false); }, [id, semilla]);
    useEffect(() => {
        if (!auto) return undefined;
        if (k >= pasos.length - 1) { setAuto(false); return undefined; }
        const t = setTimeout(() => setK((x) => x + 1), 3200);
        return () => clearTimeout(t);
    }, [auto, k, pasos.length]);

    return (
        <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                <button onClick={() => setId('instrumentos')} style={{ ...btn('#334155', id === 'instrumentos'), padding: '7px 13px' }}>🧰 Los instrumentos</button>
                {CONSTRUCCIONES.map((x) => <button key={x.id} onClick={() => setId(x.id)} style={{ ...btn(x.color, id === x.id), padding: '7px 13px' }}>{x.emoji} {x.nombre}</button>)}
            </div>
            {!c ? <Instrumentos /> : (
                <>
                    <div style={{ ...card, borderLeft: `6px solid ${c.color}` }}>
                        <h2 style={{ margin: 0, color: c.color }}>{c.emoji} {c.nombre}</h2>
                        <p style={{ margin: '8px 0 4px', color: '#334155', fontSize: '1rem' }}>{c.def}</p>
                        <div style={{ color: '#64748b', fontSize: '0.88rem' }}>🧰 Se usa: <b>{c.instrumentos}</b></div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14, alignItems: 'start' }}>
                        <div style={{ gridColumn: 'span 2', minWidth: 0 }} className="dt-lamina"><Lamina datos={fig.datos} pasos={pasos} k={k} /></div>
                        <div style={card}>
                            <div style={{ display: 'flex', gap: 5, marginBottom: 10, flexWrap: 'wrap' }}>
                                {pasos.map((_, i) => <button key={i} onClick={() => { setK(i); setAuto(false); }} style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', fontWeight: 900, cursor: 'pointer', background: i === k ? c.color : i < k ? '#cbd5e1' : '#f1f5f9', color: i === k ? 'white' : '#334155' }}>{i + 1}</button>)}
                            </div>
                            <div style={{ fontWeight: 900, color: c.color, marginBottom: 4 }}>Paso {k + 1} de {pasos.length}</div>
                            <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.5, color: '#1e293b', minHeight: 96 }}>{pasos[k]?.t}</p>
                            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                                <button disabled={k === 0} onClick={() => { setK(k - 1); setAuto(false); }} style={{ ...btn('#64748b', false), opacity: k === 0 ? 0.4 : 1 }}>◀</button>
                                <button disabled={k >= pasos.length - 1} onClick={() => { setK(k + 1); setAuto(false); }} style={{ ...btn(c.color), opacity: k >= pasos.length - 1 ? 0.4 : 1 }}>Siguiente ▶</button>
                                <button onClick={() => { if (k >= pasos.length - 1) setK(0); setAuto((x) => !x); }} style={btn('#334155', false)}>{auto ? '⏸ Pausa' : '⏯ Automático'}</button>
                            </div>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                                <button onClick={() => setSemilla((s) => s + 1)} style={btn('#0f766e', false)}>🔄 Otro ejemplo</button>
                                {onPracticar && <button onClick={() => onPracticar(c.id, fig)} style={btn('#16a34a')}>✏️ Hazlo tú en el tablero</button>}
                            </div>
                        </div>
                    </div>
                </>
            )}
            <style>{`@media (max-width: 700px) { .dt-lamina { grid-column: auto !important; } }`}</style>
        </div>
    );
}
