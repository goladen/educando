import React, { useEffect, useMemo, useRef, useState } from 'react';
import Tex from './Tex.jsx';
import { RegionPL, FiguraEnunciado } from './Figuras.jsx';
import { bloqueDe, NIVEL, ASIGNATURAS } from './categorias.js';
import { corregirRes, textoRes, fmtPts, nombreExamen, puntosEjercicio } from './datos.js';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';

// ─────────────────────────────────────────────────────────────────────────────
//  Un ejercicio de la PAU: etiquetas (tipo, tiempo, puntos, dificultad), lo
//  que hay que saber antes, cronómetro con el tiempo recomendado, respuestas
//  que se comprueban solas, pistas paso a paso, solución y autocorrección con
//  los criterios oficiales del tribunal (casillas que suman la nota).
// ─────────────────────────────────────────────────────────────────────────────
export const caja = { background: 'white', borderRadius: 16, padding: 16, boxShadow: '0 4px 14px rgba(15,23,42,0.07)', border: '1px solid #e2e8f0' };
export const chip = (activo, color) => ({ padding: '6px 13px', borderRadius: 999, border: `1.5px solid ${activo ? color : '#cbd5e1'}`, background: activo ? color : 'white', color: activo ? 'white' : '#334155', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.86rem' });
const etiqueta = (color) => ({ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 999, background: `${color}18`, color, fontWeight: 800, fontSize: '0.8rem', whiteSpace: 'nowrap' });

export function Etiquetas({ ej, ex, conExamen = true }) {
    const b = bloqueDe(ej.bloque);
    const nv = NIVEL[ej.nivel] || NIVEL[2];
    const sobre = !ex?.escala ? `${fmtPts(ej.pts)} puntos` : ej.pts >= 10 ? `${fmtPts(ej.pts)} puntos (sobre 10)` : `${fmtPts(ej.pts)} de los 10 puntos de la pregunta 4`;
    return (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={etiqueta(b.color)}>{b.emoji} {b.nombre}</span>
            {(ej.tambien || []).map((t) => <span key={t} style={{ ...etiqueta('#64748b'), fontWeight: 700 }}>+ {bloqueDe(t).emoji} {bloqueDe(t).nombre}</span>)}
            <span style={etiqueta('#0f766e')} title="Tiempo recomendado en el examen">⏱️ {ej.min} min</span>
            <span style={etiqueta('#4338ca')}>🎯 {sobre}</span>
            <span style={etiqueta(nv.c)}>{'●'.repeat(ej.nivel)}{'○'.repeat(3 - ej.nivel)} {nv.t}</span>
            {conExamen && ex && <span style={etiqueta('#475569')}>📅 {ASIGNATURAS[ex.asig].corto} · {nombreExamen(ex)} · {ej.n}</span>}
        </div>
    );
}

// Texto de lectura del examen (Inglés, Francés, Lengua). Si es de prensa o de una
// obra con derechos, no se copia: se resume y se enlaza el examen oficial.
export function TextoExamen({ ex, abierto = false, compacto = false }) {
    const [ver, setVer] = useState(abierto);
    const t = ex?.texto;
    if (!t) return null;
    return (
        <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: 12, padding: compacto ? '8px 12px' : '10px 14px' }}>
            <button onClick={() => setVer(!ver)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 900, color: '#92400e', fontSize: '0.95rem', fontFamily: 'inherit', textAlign: 'left' }}>📄 Texto del examen: «{t.titulo}» {ver ? '▾' : '▸'}</button>
            {ver && (
                <div style={{ marginTop: 8 }}>
                    {t.cuerpo ? <Tex style={{ fontSize: '0.98rem', lineHeight: 1.65, fontFamily: t.verso ? 'Georgia, serif' : 'inherit' }}>{t.cuerpo}</Tex> : (
                        <>
                            <div style={{ fontSize: '0.85rem', color: '#78350f', fontWeight: 700, marginBottom: 4 }}>El texto es de prensa o de una obra con derechos de autor: aquí tienes de qué trata y el enlace al examen oficial para leerlo entero (lo necesitas para citar en las preguntas de verdadero o falso).</div>
                            <Tex style={{ fontSize: '0.95rem' }}>{t.resumen}</Tex>
                        </>
                    )}
                    {t.fuente && <div style={{ fontSize: '0.8rem', color: '#92400e', marginTop: 6, fontStyle: 'italic' }}>{t.fuente}</div>}
                    {t.url && <a href={t.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 6, color: '#b45309', fontWeight: 800 }}>🔗 Examen oficial (Universidad de Zaragoza) ›</a>}
                </div>
            )}
        </div>
    );
}

export function Previos({ ej, abierto = true }) {
    const [ver, setVer] = useState(abierto);
    return (
        <div style={{ background: '#f0fdfa', border: '1.5px solid #99f6e4', borderRadius: 12, padding: '10px 14px' }}>
            <button onClick={() => setVer(!ver)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 900, color: '#0f766e', fontSize: '0.95rem', fontFamily: 'inherit' }}>🧰 Antes de empezar necesitas saber… {ver ? '▾' : '▸'}</button>
            {ver && <ul style={{ margin: '6px 0 0', paddingLeft: 20, color: '#134e4a', fontWeight: 600 }}>{ej.previos.map((p, i) => <li key={i}><Tex as="span">{p}</Tex></li>)}</ul>}
        </div>
    );
}

// Cronómetro con el tiempo recomendado: verde → naranja (te pasas) → rojo (+25 %)
export function Cronometro({ min, compacto = false }) {
    const [seg, setSeg] = useState(0);
    const [corre, setCorre] = useState(false);
    useEffect(() => { if (!corre) return undefined; const t = setInterval(() => setSeg((s) => s + 1), 1000); return () => clearInterval(t); }, [corre]);
    const lim = min * 60, frac = seg / lim;
    const color = frac <= 1 ? '#16a34a' : frac <= 1.25 ? '#ea580c' : '#dc2626';
    const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: compacto ? '6px 10px' : '8px 12px' }}>
            <span style={{ fontWeight: 900, fontVariantNumeric: 'tabular-nums', color, fontSize: '1.15rem' }}>⏱️ {mm(seg)}</span>
            <span style={{ color: '#64748b', fontWeight: 700, fontSize: '0.85rem' }}>de {min}:00 recomendados</span>
            <div style={{ flex: '1 1 120px', height: 8, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden', minWidth: 80 }}><div style={{ width: `${Math.min(100, frac * 100)}%`, height: '100%', background: color, transition: 'width 0.5s' }} /></div>
            <button onClick={() => setCorre(!corre)} style={chip(corre, '#0f766e')}>{corre ? '⏸ Pausa' : seg ? '▶ Seguir' : '▶ Empezar'}</button>
            {seg > 0 && <button onClick={() => { setSeg(0); setCorre(false); }} style={chip(false, '#64748b')}>↺</button>}
            {frac > 1 && <span style={{ width: '100%', color, fontWeight: 700, fontSize: '0.82rem' }}>{frac <= 1.25 ? 'Te estás pasando del tiempo: en el examen, deja el apartado y sigue con otra pregunta.' : 'Muy por encima del tiempo: en el examen esto te quitaría tiempo de otras preguntas.'}</span>}
        </div>
    );
}

function Respuesta({ res, valor, onValor, estado }) {
    const borde = estado === true ? '#16a34a' : estado === false ? '#dc2626' : '#cbd5e1';
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '4px 0' }}>
            <Tex as="span" style={{ fontWeight: 700, color: '#334155', minWidth: 120 }}>{res.et}</Tex>
            {res.opciones ? (
                <span style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{res.opciones.map((o, i) => <button key={i} onClick={() => onValor(String(i))} style={{ ...chip(valor === String(i), estado === false && valor === String(i) ? '#dc2626' : estado === true && valor === String(i) ? '#16a34a' : '#4f46e5'), padding: '4px 11px' }}>{o}</button>)}</span>
            ) : (
                <input value={valor ?? ''} onChange={(e) => onValor(e.target.value)} inputMode={res.texto ? 'text' : 'decimal'} placeholder={res.texto ? 'tu respuesta' : 'tu resultado'} style={{ width: res.texto ? 200 : 130, padding: '7px 10px', borderRadius: 9, border: `2px solid ${borde}`, fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit' }} />
            )}
            {estado === true && <span style={{ color: '#16a34a', fontWeight: 900 }}>✅</span>}
            {estado === false && <span style={{ color: '#dc2626', fontWeight: 800 }}>❌ Revisa</span>}
        </div>
    );
}

// Autocorrección con los criterios: casillas que suman la puntuación del apartado
export function Criterios({ ap, marcados, onMarcar, color = '#4338ca' }) {
    const total = (ap.crit || []).reduce((s, c, i) => s + (marcados.includes(i) ? c[1] : 0), 0);
    if (!ap.crit?.length) return null;
    return (
        <div style={{ background: '#eef2ff', border: '1.5px solid #c7d2fe', borderRadius: 12, padding: '10px 12px', marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <b style={{ color }}>📋 Corrígete como el tribunal</b>
                <span style={{ fontWeight: 900, color }}>{fmtPts(total)} / {fmtPts(ap.pts)}</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#475569', margin: '2px 0 6px' }}>Marca solo lo que tengas bien hecho y justificado (criterios oficiales de corrección).</div>
            {ap.crit.map(([t, p], i) => (
                <label key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '4px 0', cursor: 'pointer', fontWeight: 600, color: '#1e293b' }}>
                    <input type="checkbox" checked={marcados.includes(i)} onChange={() => onMarcar(i)} style={{ width: 18, height: 18, accentColor: color, flexShrink: 0, marginTop: 2 }} />
                    <Tex as="span" style={{ flex: 1 }}>{t}</Tex>
                    <span style={{ fontWeight: 800, color, whiteSpace: 'nowrap' }}>{fmtPts(p)}</span>
                </label>
            ))}
        </div>
    );
}

function Apartado({ ap, ej, conRegion, marcados, onMarcar }) {
    const [vals, setVals] = useState({});
    const [estados, setEstados] = useState({});
    const [pasos, setPasos] = useState(0);
    const [aviso, setAviso] = useState('');
    const res = ap.res || [];
    const n = ap.sol.length;
    const todoVisto = pasos >= n;
    const comprobar = () => {
        const e = {}; let alguno = false;
        res.forEach((r, i) => { const ok = corregirRes(r, vals[i]); e[i] = ok; if (ok !== null) alguno = true; });
        if (!alguno) { setAviso(res.some((r) => r.texto || r.opciones) ? 'Responde al menos una de las casillas.' : 'Escribe al menos un resultado (puedes usar fracciones como 4/3 o decimales con coma).'); return; }
        setAviso(''); setEstados(e);
        const v = Object.values(e).filter((x) => x !== null);
        if (v.every(Boolean)) sonidoCorrecto(); else sonidoIncorrecto();
    };
    return (
        <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: 12, marginTop: 12 }}>
            {(ap.l || ap.t) && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    {ap.l && <b style={{ color: '#4338ca', fontSize: '1.05rem' }}>{ap.l})</b>}
                    <div style={{ flex: 1 }}><span style={{ color: '#6366f1', fontWeight: 800, fontSize: '0.85rem' }}>({fmtPts(ap.pts)} puntos) </span><Tex as="span">{ap.t}</Tex></div>
                </div>
            )}
            {res.length > 0 && (
                <div style={{ background: '#f8fafc', borderRadius: 12, padding: '8px 12px', marginTop: 8 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', marginBottom: 2 }}>{res.some((r) => r.texto || r.opciones) && !res.some((r) => r.v != null) ? '✍️ Responde y comprueba:' : '✍️ Resuélvelo en papel y comprueba tus resultados:'}</div>
                    {res.map((r, i) => <Respuesta key={i} res={r} valor={vals[i]} estado={estados[i]} onValor={(v) => { setVals({ ...vals, [i]: v }); setEstados({ ...estados, [i]: undefined }); }} />)}
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                        <button onClick={comprobar} style={chip(true, '#16a34a')}>✔ Comprobar</button>
                        {Object.values(estados).some((x) => x === false) && <button onClick={() => setVals(Object.fromEntries(res.map((r, i) => [i, r.opciones ? String(r.ok) : textoRes(r)])))} style={chip(false, '#64748b')}>👀 Ver resultados</button>}
                    </div>
                    {aviso && <div style={{ color: '#b45309', fontWeight: 700, fontSize: '0.85rem', marginTop: 4 }}>{aviso}</div>}
                </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {!todoVisto && <button onClick={() => setPasos(pasos + 1)} style={chip(false, '#d97706')}>💡 {pasos ? 'Siguiente paso' : 'Dame una pista'} ({pasos}/{n})</button>}
                {!todoVisto && <button onClick={() => setPasos(n)} style={chip(false, '#4338ca')}>📖 Solución completa</button>}
            </div>
            {pasos > 0 && (
                <ol style={{ margin: '10px 0 0', paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {ap.sol.slice(0, pasos).map((s, i) => <li key={i} style={{ background: '#fffbeb', borderRadius: 10, padding: '6px 10px', borderLeft: '4px solid #f59e0b' }}><Tex>{s}</Tex></li>)}
                </ol>
            )}
            {todoVisto && conRegion && ej.pl && <div style={{ margin: '10px 0', maxWidth: 380 }}><div style={{ fontWeight: 800, color: '#0d9488', marginBottom: 4 }}>Región factible (óptimo en rojo)</div><RegionPL pl={ej.pl} /></div>}
            {todoVisto && <Criterios ap={ap} marcados={marcados} onMarcar={onMarcar} />}
        </div>
    );
}

export default function EjercicioPAU({ ej, ex, onVerBloque, onGuardar, pie }) {
    const [marc, setMarc] = useState({});
    const [verClave, setVerClave] = useState(false);
    const arriba = useRef(null);
    useEffect(() => { setMarc({}); setVerClave(false); arriba.current?.scrollIntoView?.({ block: 'start' }); }, [ej.id]);
    const b = bloqueDe(ej.bloque);
    const puntos = useMemo(() => puntosEjercicio(ej, (k) => marc[k]), [marc, ej]);
    const algunoMarcado = Object.values(marc).some((l) => l.length);
    const marcar = (k, i) => setMarc((m) => { const l = m[k] || []; return { ...m, [k]: l.includes(i) ? l.filter((x) => x !== i) : [...l, i] }; });
    const regionEn = ej.pl ? ej.aps.findIndex((ap) => ap.sol.some((s) => s.includes('Vértices'))) : -1; // la región va con el cálculo de vértices
    return (
        <div ref={arriba} style={{ display: 'flex', flexDirection: 'column', gap: 12, scrollMarginTop: 12 }}>
            <div style={{ ...caja, borderTop: `6px solid ${b.color}` }}>
                <Etiquetas ej={ej} ex={ex} />
                <h2 style={{ margin: '10px 0 2px', color: '#0f172a', fontSize: '1.35rem' }}>{ej.n}. {ej.titulo}</h2>
                <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.9rem' }}>{ej.tema}</div>
                {ej.nota && <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: '0.78rem', fontStyle: 'italic', marginTop: 4 }}>ℹ️ {ej.nota}</div>}
            </div>
            <Previos ej={ej} />
            <Cronometro min={ej.min} key={ej.id} />
            {ej.conTexto && <TextoExamen ex={ex} abierto key={`t-${ej.id}`} />}
            <div style={caja}>
                {ej.enun && <Tex style={{ fontSize: '1.02rem' }}>{ej.enun}</Tex>}
                {ej.elegirAps && <div style={{ marginTop: 6, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, padding: '6px 10px', fontWeight: 800, color: '#9a3412', fontSize: '0.9rem' }}>☝️ En el examen responde solo {ej.elegirAps} de los {ej.aps.length} apartados (si respondes más, solo corrigen los primeros). Aquí puedes practicarlos todos: la nota cuenta los {ej.elegirAps} mejores.</div>}
                <FiguraEnunciado fig={ej.fig} />
                {ej.aps.map((ap, k) => <Apartado key={`${ej.id}-${k}`} ap={ap} ej={ej} conRegion={k === regionEn} marcados={marc[k] || []} onMarcar={(i) => marcar(k, i)} />)}
            </div>
            <div style={{ ...caja, background: '#fefce8', borderColor: '#fde68a' }}>
                {!verClave ? (
                    <button onClick={() => setVerClave(true)} style={chip(false, '#a16207')}>🧭 ¿Cómo se ataca este ejercicio?</button>
                ) : (
                    <>
                        <div style={{ fontWeight: 900, color: '#a16207', marginBottom: 4 }}>🧭 Cómo se ataca</div>
                        <Tex>{ej.clave}</Tex>
                        {ej.trampas?.length > 0 && <><div style={{ fontWeight: 900, color: '#b91c1c', margin: '10px 0 4px' }}>⚠️ Dónde se pierden puntos</div><ul style={{ margin: 0, paddingLeft: 20 }}>{ej.trampas.map((t, i) => <li key={i}><Tex as="span">{t}</Tex></li>)}</ul></>}
                        {onVerBloque && <button onClick={() => onVerBloque(ej.bloque)} style={{ ...chip(false, b.color), marginTop: 10 }}>{b.emoji} Esquema y más ejercicios de «{b.nombre}»</button>}
                    </>
                )}
            </div>
            {algunoMarcado && (
                <div style={{ ...caja, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderColor: '#c7d2fe' }}>
                    <div style={{ fontWeight: 900, color: '#4338ca', fontSize: '1.15rem' }}>Tu puntuación: {fmtPts(puntos)} / {fmtPts(ej.pts)}</div>
                    {onGuardar && <button onClick={() => onGuardar({ ej, ex, puntos })} style={chip(true, '#4338ca')}>💾 Guardar / enviar al profesor</button>}
                </div>
            )}
            {pie}
        </div>
    );
}
