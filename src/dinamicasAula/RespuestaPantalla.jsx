// Responder un reto EN LA PANTALLA (PDI) y que PiKT corrija solo.
//  · Opción múltiple → botones A, B, C, D.
//  · Ordenar → tocar los bloques en orden.
//  · Respuesta escrita (o rellenar hueco) → casilla + teclado en pantalla (para la PDI).
// Vale para retos escritos («pregunta | respuesta», también «Pregunta (a · b · c)») y para
// retos que vienen de un recurso de PiKT (llevan la pregunta original en reto.q).
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { textoItem, respuestaCorrecta, barajar } from './dinamicas';
import { esRespuestaCorrecta } from '../utils/normalizarPreguntas';

const COLORES = ['#e53935', '#1e88e5', '#43a047', '#f9a825', '#8e24aa', '#00897b'];

/** Separa el reto en { texto, opciones, bloques } según cómo se responde. */
export function partirReto(reto) {
    const q = reto?.q;
    if (q?.tipo === 'MULTIPLE' && q.opciones?.length) return { texto: q.enunciado, opciones: q.opciones, bloques: null };
    if (q?.tipo === 'ORDENAR' && q.bloques?.length) return { texto: q.enunciado, opciones: [], bloques: q.bloques };
    if (q?.tipo === 'RELLENAR') return { texto: `${q.enunciado}: ${q.bloques[0]} ___ ${q.bloques[2]}`, opciones: [], bloques: null };
    const p = textoItem(reto);
    const m = /^(.*)\(([^()]*\s·\s[^()]*)\)\s*$/.exec(p);
    if (m) {
        const opciones = m[2].split(' · ').map(s => s.trim()).filter(Boolean);
        if (opciones.length >= 2 && opciones.some(o => respuestaCorrecta(o, reto.r))) return { texto: m[1].trim(), opciones, bloques: null };
    }
    return { texto: p, opciones: [], bloques: null };
}

export const corregirReto = (reto, dada) => respuestaCorrecta(dada, reto?.r) || (!!reto?.q && esRespuestaCorrecta(reto.q, dada));

/** ¿Se puede corregir solo? (sin solución no hay nada que comparar) */
export const autocorregible = (reto) => !!(reto?.r || reto?.q?.correcta);

const FILAS_TECLADO = ['1234567890', 'qwertyuiop', 'asdfghjklñ', 'zxcvbnm,.-'];

/**
 * props: reto, onResultado(ok, dada) (se llama tras enseñar el acierto/fallo), espera (ms), claro (fondo claro)
 */
export default function RespuestaPantalla({ reto, onResultado, espera = 1500 }) {
    const { opciones, bloques } = useMemo(() => partirReto(reto), [reto]);
    const [res, setRes] = useState(null); // { ok, dada }
    const [texto, setTexto] = useState('');
    const [orden, setOrden] = useState([]);
    const [teclado, setTeclado] = useState(() => (navigator.maxTouchPoints || 0) > 0);
    const desordenados = useMemo(() => (bloques ? barajar(bloques.map((b, i) => ({ b, i }))) : []), [bloques]);
    const hecho = useRef(false);
    const t = useRef(null);
    const input = useRef(null);
    useEffect(() => () => clearTimeout(t.current), []);
    useEffect(() => { if (!opciones.length && !bloques && !teclado) input.current?.focus(); }, [opciones.length, bloques, teclado]);

    const responder = (dada) => {
        if (hecho.current || !String(dada).trim()) return;
        hecho.current = true;
        const ok = corregirReto(reto, dada);
        setRes({ ok, dada });
        t.current = setTimeout(() => onResultado?.(ok, dada), espera);
    };

    const solucion = String(reto?.q?.tipo === 'ORDENAR' ? reto.q.bloques.join(' ') : (reto?.r || reto?.q?.correcta || '')).split('/').join(' · ');
    const aviso = res && (
        <div className="da-pop" style={{ background: res.ok ? '#16a34a' : '#dc2626', color: 'white', borderRadius: 14, padding: '10px 16px', fontWeight: 900, fontSize: 'clamp(1.1rem, 2.6vw, 1.6rem)', textAlign: 'center' }}>
            {res.ok ? '✅ ¡Correcto!' : <>❌ No es correcto{solucion ? <> · La respuesta era: <span style={{ background: 'rgba(255,255,255,0.22)', borderRadius: 8, padding: '0 8px' }}>{solucion}</span></> : null}</>}
        </div>
    );

    // ── Opción múltiple ──
    if (opciones.length) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 10 }}>
                    {opciones.map((o, k) => {
                        const bien = res && corregirReto(reto, o);
                        const mal = res && res.dada === o && !bien;
                        return (
                            <button key={k} onClick={() => responder(o)} disabled={!!res} style={{
                                background: bien ? '#16a34a' : mal ? '#dc2626' : COLORES[k % COLORES.length], color: 'white',
                                border: res?.dada === o ? '4px solid white' : '4px solid transparent', borderRadius: 16, padding: '14px 16px',
                                fontWeight: 800, fontSize: 'clamp(1.05rem, 2.4vw, 1.5rem)', cursor: res ? 'default' : 'pointer', fontFamily: 'inherit', textAlign: 'left',
                                opacity: res && !bien && !mal ? 0.4 : 1, boxShadow: '0 5px 0 rgba(0,0,0,0.25)', minHeight: 64,
                            }}>{String.fromCharCode(65 + k)}. {o}</button>
                        );
                    })}
                </div>
                {aviso}
            </div>
        );
    }

    // ── Ordenar bloques ──
    if (bloques) {
        const usados = new Set(orden.map(x => x.i));
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', alignItems: 'center' }}>
                <div style={{ minHeight: 58, width: '100%', background: 'rgba(255,255,255,0.92)', color: '#1f2937', borderRadius: 16, padding: 8, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', boxSizing: 'border-box' }}>
                    {orden.length ? orden.map((x, k) => (
                        <button key={k} disabled={!!res} onClick={() => setOrden(o => o.filter((_, j) => j !== k))} style={bloque('#4f46e5')}>{x.b}</button>
                    )) : <span style={{ opacity: 0.5, fontWeight: 700, padding: '0 8px' }}>Toca los bloques en orden…</span>}
                </div>
                {!res && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {desordenados.map(x => !usados.has(x.i) && <button key={x.i} onClick={() => setOrden(o => [...o, x])} style={bloque('#f59e0b')}>{x.b}</button>)}
                    </div>
                )}
                {!res && (
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => setOrden([])} style={accion('rgba(0,0,0,0.3)')}>↺ Borrar</button>
                        <button onClick={() => responder(orden.map(x => x.b).join(' '))} disabled={orden.length < bloques.length} style={accion(orden.length < bloques.length ? 'rgba(255,255,255,0.2)' : '#2563eb')}>✔ Comprobar</button>
                    </div>
                )}
                {aviso}
            </div>
        );
    }

    // ── Respuesta escrita ──
    const tecla = (k) => setTexto(s => (k === '⌫' ? s.slice(0, -1) : s + k));
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 8, width: 'min(720px, 100%)' }}>
                <input ref={input} value={texto} disabled={!!res} onChange={e => setTexto(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') responder(texto); }}
                    placeholder="Escribe la respuesta…" autoComplete="off" spellCheck={false}
                    style={{ flex: 1, minWidth: 0, padding: '12px 16px', borderRadius: 14, border: '3px solid white', fontSize: 'clamp(1.1rem, 2.6vw, 1.6rem)', fontFamily: 'inherit', fontWeight: 700, color: '#1f2937' }} />
                <button onClick={() => responder(texto)} disabled={!!res || !texto.trim()} style={accion(texto.trim() && !res ? '#2563eb' : 'rgba(255,255,255,0.2)')}>✔ Comprobar</button>
                <button onClick={() => setTeclado(v => !v)} title="Teclado en pantalla" style={accion(teclado ? '#7c3aed' : 'rgba(0,0,0,0.3)')}>⌨️</button>
            </div>
            {teclado && !res && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center', width: '100%' }}>
                    {FILAS_TECLADO.map((f, i) => (
                        <div key={i} style={{ display: 'flex', gap: 5, justifyContent: 'center', flexWrap: 'wrap' }}>
                            {[...f].map(k => <button key={k} onClick={() => tecla(k)} style={teclaS}>{k}</button>)}
                            {i === 0 && <button onClick={() => tecla('⌫')} style={{ ...teclaS, width: 70 }}>⌫</button>}
                        </div>
                    ))}
                    <div style={{ display: 'flex', gap: 5 }}>
                        {['/', "'", '¿', '?'].map(k => <button key={k} onClick={() => tecla(k)} style={teclaS}>{k}</button>)}
                        <button onClick={() => tecla(' ')} style={{ ...teclaS, width: 260 }}>espacio</button>
                    </div>
                </div>
            )}
            {aviso}
        </div>
    );
}

const bloque = (bg) => ({ background: bg, color: 'white', border: 'none', borderRadius: 12, padding: '10px 14px', fontWeight: 800, fontSize: 'clamp(1rem, 2.2vw, 1.35rem)', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 0 rgba(0,0,0,0.25)' });
const accion = (bg) => ({ background: bg, color: 'white', border: 'none', borderRadius: 14, padding: '10px 16px', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 0 rgba(0,0,0,0.25)', whiteSpace: 'nowrap' });
const teclaS = { width: 46, height: 46, borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.92)', color: '#1f2937', fontWeight: 800, fontSize: '1.2rem', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 3px 0 rgba(0,0,0,0.25)' };
