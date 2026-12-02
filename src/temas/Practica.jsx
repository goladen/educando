// Práctica (corrige al momento, con la solución paso a paso) y prueba (corrige al final).
// Cada respuesta se anota en el progreso por contenidos del alumno (utils/progreso.js).
import React, { useEffect, useRef, useState } from 'react';
import { registrarRespuesta } from '../utils/progreso';
import { limpiar } from '../utils/normalizarPreguntas';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { motorMathWorld as motor } from './catalogoTemas';
import { btn, card, chip, C } from './ui';

const Enunciado = ({ it }) => (it.tipo === 'ficha'
    ? <>{it.titulo && <div style={{ color: '#64748b', fontWeight: 600, marginBottom: 8 }}>{it.titulo}</div>}<motor.Enunciado ap={it.ap} size="1.5rem" /></>
    : <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', whiteSpace: 'pre-line' }}>{it.pregunta}</div>);
const Solucion = ({ it }) => (it.tipo === 'ficha' ? <motor.Solucion ap={it.ap} /> : <b style={{ color: '#15803d' }}>{it.correcta}</b>);

/** items: ver catalogoTemas.js · modo: 'practica' | 'prueba' · onFin({ ok, total, pct, porContenido }) */
export default function Practica({ items, modo = 'practica', onFin, onSalir, textoFin = 'Terminar' }) {
    const prueba = modo === 'prueba';
    const [i, setI] = useState(0);
    const [resp, setResp] = useState({});
    const [corr, setCorr] = useState(null);   // [bool] por respuesta, ya corregido
    const [hechas, setHechas] = useState([]); // [bool] por ejercicio
    const [aviso, setAviso] = useState('');
    const [fin, setFin] = useState(false);
    const cerrado = useRef(false);
    const primero = useRef(null);
    useEffect(() => { if (window.innerWidth > 700) primero.current?.focus(); }, [i]);
    const it = items[i];

    if (!items.length) return <div style={card}>Este tema no tiene ejercicios que se puedan corregir solos. <button style={btn('#64748b', false)} onClick={onSalir}>← Volver</button></div>;

    const resultado = (lista) => {
        const porContenido = {};
        items.forEach((x, k) => { const c = (porContenido[x.contenido.clave] ??= { n: x.contenido.nombre, ok: 0, tot: 0 }); c.tot++; if (lista[k]) c.ok++; });
        const ok = lista.filter(Boolean).length;
        return { ok, total: items.length, pct: Math.round((ok / items.length) * 100), porContenido };
    };
    const anotar = (ok, oks) => {
        registrarRespuesta({
            pregunta: it.tipo === 'ficha' ? '' : it.pregunta, correcta: it.correcta, ok, contenido: it.contenido,
            incorrectas: it.tipo === 'opciones' ? it.opciones.filter(o => o !== it.correcta) : [],
        });
        const lista = [...hechas, ok];
        setHechas(lista); setAviso('');
        if (prueba) { avanzar(lista); return; }
        (ok ? sonidoCorrecto : sonidoIncorrecto)();
        setCorr(oks);
    };
    const avanzar = (lista = hechas) => {
        setResp({}); setCorr(null);
        if (i + 1 < items.length) setI(i + 1); else setFin(true);
        return lista;
    };
    const comprobar = () => {
        if (corr) return;
        if (it.tipo !== 'ficha') {
            if (!String(resp[0] ?? '').trim()) { setAviso('Elige o escribe una respuesta.'); return; }
            const ok = it.tipo === 'texto' ? limpiar(resp[0]) === limpiar(it.correcta) : resp[0] === it.correcta;
            anotar(ok, [ok]);
            return;
        }
        const oks = it.respuestas.map((q, k) => (String(resp[k] ?? '').trim() ? q.comprobar(resp[k])?.ok ?? null : null));
        if (oks.includes(null)) { setAviso('Responde a todo. Revisa cómo lo has escrito (decimales con coma, fracciones como 3/4).'); return; }
        anotar(oks.every(Boolean), oks);
    };
    const noSe = () => { if (!corr) anotar(false, (it.respuestas || [0]).map(() => false)); };

    if (fin) {
        const r = resultado(hechas);
        return (
            <div style={{ ...card, maxWidth: 680, margin: '0 auto' }}>
                <div style={{ textAlign: 'center' }}><div style={{ fontSize: '3rem' }}>{r.pct >= 80 ? '🏆' : r.pct >= 50 ? '👍' : '💪'}</div><h2 style={{ margin: 4 }}>{r.ok} de {r.total} · {r.pct} %</h2></div>
                {Object.values(r.porContenido).map(c => <div key={c.n} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}><span>{c.n}</span><b>{c.ok}/{c.tot}</b></div>)}
                {prueba && hechas.some(x => !x) && <details style={{ marginTop: 12 }}><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Ver las soluciones de los fallos</summary>
                    {items.map((x, k) => !hechas[k] && <div key={k} style={{ padding: 12, marginTop: 8, background: '#f8fafc', borderRadius: 12, overflowX: 'auto' }}><Enunciado it={x} /><div style={{ marginTop: 6 }}><Solucion it={x} /></div></div>)}</details>}
                <div style={{ textAlign: 'center', marginTop: 16 }}><button style={btn()} onClick={() => { if (cerrado.current) return; cerrado.current = true; onFin(r); }}>{textoFin}</button></div>
            </div>
        );
    }

    const bien = corr?.every(Boolean);
    return (
        <div style={{ ...card, maxWidth: 760, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <button style={{ ...btn('#64748b', false), padding: '6px 12px' }} onClick={onSalir}>← Salir</button>
                <span style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center' }}>{it.contenido.nombre}</span>
                <b style={{ color: C, whiteSpace: 'nowrap' }}>{i + 1} / {items.length}</b>
            </div>
            <div style={{ overflowX: 'auto', paddingBottom: 4 }}><Enunciado it={it} /></div>
            <form onSubmit={e => { e.preventDefault(); if (corr) avanzar(); else comprobar(); }} style={{ marginTop: 16 }}>
                {it.tipo === 'opciones' && <div style={{ display: 'grid', gap: 8 }}>{it.opciones.map(o => (
                    <button key={o} type="button" disabled={!!corr} onClick={() => setResp({ 0: o })} aria-pressed={resp[0] === o}
                        style={{ ...chip(resp[0] === o), borderRadius: 12, textAlign: 'left', padding: '12px 14px', fontSize: '1rem', ...(corr && o === it.correcta ? { background: '#15803d', borderColor: '#15803d', color: 'white' } : corr && resp[0] === o ? { background: '#b91c1c', borderColor: '#b91c1c', color: 'white' } : {}) }}>{o}</button>))}</div>}
                {it.tipo === 'texto' && <input ref={primero} value={resp[0] ?? ''} disabled={!!corr} onChange={e => setResp({ 0: e.target.value })} aria-label="Tu respuesta" style={{ padding: '10px 12px', borderRadius: 10, border: '2px solid #cbd5e1', fontSize: '1.1rem', width: '100%', boxSizing: 'border-box' }} />}
                {it.tipo === 'ficha' && it.respuestas.map((q, k) => (
                    <div key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                        {q.etiqueta && <b style={{ color: '#475569' }}>{q.etiqueta}</b>}
                        {q.tipo === 'opcion' ? (q.opciones || []).map(o => <button key={o} type="button" disabled={!!corr} aria-pressed={resp[k] === o} onClick={() => setResp({ ...resp, [k]: o })} style={chip(resp[k] === o)}>{o}</button>)
                            : <input ref={k === 0 ? primero : null} value={resp[k] ?? ''} disabled={!!corr} inputMode={q.tipo === 'num' ? 'decimal' : 'text'} autoComplete="off" aria-label={q.etiqueta || 'Tu respuesta'}
                                onChange={e => setResp({ ...resp, [k]: e.target.value })} placeholder={q.placeholder || (q.tipo === 'frac' ? 'p. ej. 3/4' : '?')}
                                style={{ padding: '10px 12px', borderRadius: 10, border: `2px solid ${corr ? (corr[k] ? '#15803d' : '#b91c1c') : '#cbd5e1'}`, fontSize: '1.1rem', width: 170, boxSizing: 'border-box' }} />}
                        {q.unidad && q.tipo !== 'opcion' && <b>{q.unidad}</b>}
                    </div>
                ))}
                {aviso && <p role="alert" style={{ color: '#b45309', fontWeight: 700 }}>⚠ {aviso}</p>}
                {corr && <div role="status" style={{ marginTop: 12, padding: 12, borderRadius: 12, background: bien ? '#f0fdf4' : '#fef2f2', overflowX: 'auto' }}><b style={{ color: bien ? '#15803d' : '#b91c1c' }}>{bien ? '✅ ¡Correcto!' : '❌ Solución:'}</b>{(!bien || it.tipo === 'ficha') && <div style={{ marginTop: 6 }}><Solucion it={it} /></div>}</div>}
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                    {!corr && <button type="button" style={btn('#64748b', false)} onClick={noSe}>No lo sé</button>}
                    <button type="submit" style={btn(corr ? '#15803d' : C)}>{corr ? 'Siguiente →' : prueba ? 'Responder →' : 'Comprobar ✔'}</button>
                </div>
            </form>
        </div>
    );
}
