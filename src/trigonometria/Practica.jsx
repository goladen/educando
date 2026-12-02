import React, { useEffect, useRef, useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { validarNombre } from '../utils/filtroNombres';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { renderMath } from '../utils/MathRender';
import { comprobador } from '../fichas/fuenteTexto';
import { Paso } from '../sistemas/UISistemas.jsx';
import VisualTrigo from './Dibujos.jsx';
import { exMat, pick } from './nucleo.js';
import { generar, tipoDe, NIVELES } from './motor.js';

// ─────────────────────────────────────────────────────────────────────────────
//  PRÁCTICA. Con `guiado`, antes de calcular se recorre el esquema pregunta a
//  pregunta (¿es rectángulo?, ¿qué es cada lado?, ¿hay pareja?…).
// ─────────────────────────────────────────────────────────────────────────────
const C = '#0284c7';
const card = { background: 'white', borderRadius: 18, padding: 18, boxShadow: '0 6px 20px rgba(15,23,42,0.08)', border: '1px solid #e2e8f0' };
const btn = (c, lleno = true) => ({ padding: '10px 18px', borderRadius: 999, border: `2px solid ${c}`, background: lleno ? c : 'white', color: lleno ? 'white' : c, fontWeight: 900, fontSize: '0.95rem', cursor: 'pointer', fontFamily: 'inherit' });
const u = (q) => (q.unidad === '°' ? '°' : q.unidad ? ` ${q.unidad}` : '');
// «−√3/2», «(√6+√2)/4», «1/cos²x» → con su raíz y su fracción
const exacta = (t) => (/^−?[\d√]+(\/\d+)?$/.test(t) ? renderMath(exMat(t), false, '1.15rem') : t);

function ModalEnviar({ datos, onClose }) {
    const [d, setD] = useState({ nombre: '', curso: '', codigo: '' });
    const [estado, setEstado] = useState({ enviando: false, ok: false, error: '' });
    const enviar = async () => {
        const v = validarNombre(d.nombre.trim());
        if (!d.nombre.trim()) return setEstado((e) => ({ ...e, error: 'Escribe tu nombre.' }));
        if (!v.ok) return setEstado((e) => ({ ...e, error: v.mensaje }));
        const code = d.codigo.trim().toUpperCase();
        if (!code) return setEstado((e) => ({ ...e, error: 'Escribe el código del profesor.' }));
        setEstado({ enviando: true, ok: false, error: '' });
        try {
            const c = await getDoc(doc(db, 'codigos_profesor', code));
            if (!c.exists()) return setEstado({ enviando: false, ok: false, error: 'Código no encontrado.' });
            const intentos = datos.aciertos + datos.fallos, porcentaje = Math.round((datos.aciertos / Math.max(1, intentos)) * 100);
            await addDoc(collection(db, 'informes_juegos'), { tipo: 'TRIGONOMETRIA', modalidad: 'Individual', fecha: new Date(), codigoProfesor: code, jugadores: [{ nombre: d.nombre.trim(), curso: d.curso.trim(), ...datos, intentos, porcentaje }] });
            guardarRegistroLocal('TRIGONOMETRIA', { titulo: `Trigonometría · ${datos.config.tipos.join(', ')}`, aciertos: datos.aciertos, intentos, porcentaje, nombre: d.nombre.trim(), curso: d.curso.trim(), via: 'profesor' });
            setEstado({ enviando: false, ok: true, error: '' });
        } catch (e) { setEstado({ enviando: false, ok: false, error: `Error: ${e.message}` }); }
    };
    const campo = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid #cbd5e1', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
            <div style={{ ...card, width: '100%', maxWidth: 380 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><h3 style={{ margin: 0, color: C }}>📤 Enviar al profesor</h3><button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#94a3b8' }}>✕</button></div>
                {estado.ok ? <div style={{ textAlign: 'center' }}><div style={{ fontSize: '2.6rem' }}>✅</div><b style={{ color: '#16a34a' }}>¡Informe enviado!</b><div><button onClick={onClose} style={{ ...btn(C), marginTop: 12 }}>Cerrar</button></div></div> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        <input value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} placeholder="Nombre y apellido" style={campo} />
                        <input value={d.curso} onChange={(e) => setD({ ...d, curso: e.target.value })} placeholder="Curso (ej: 4.º ESO A)" style={campo} />
                        <input value={d.codigo} onChange={(e) => setD({ ...d, codigo: e.target.value.toUpperCase() })} placeholder="Código del profesor" maxLength={10} style={{ ...campo, letterSpacing: 2, fontWeight: 800 }} />
                        {estado.error && <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>⚠ {estado.error}</div>}
                        <button onClick={enviar} disabled={estado.enviando} style={btn(C)}>{estado.enviando ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>)}
            </div>
        </div>
    );
}

// El esquema, pregunta a pregunta
function Guia({ pasos, onFallo, onFin }) {
    const [i, setI] = useState(0);
    const [mal, setMal] = useState([]);
    const elegir = (o) => {
        if (o !== pasos[i].ok) { sonidoIncorrecto(); setMal((m) => [...m, o]); onFallo(); return; }
        sonidoCorrecto(); setMal([]);
        if (i + 1 >= pasos.length) onFin();
        setI(i + 1);
    };
    return (
        <div style={{ background: '#faf5ff', border: '2px solid #d8b4fe', borderRadius: 14, padding: '10px 14px', margin: '10px 0' }}>
            <b style={{ color: '#7e22ce' }}>🧭 Sigue el esquema</b>
            {pasos.slice(0, i).map((p, k) => <div key={k} style={{ marginTop: 6, fontWeight: 600, color: '#334155' }}>✅ {p.q} <b style={{ color: '#15803d' }}>{p.ok}</b>. <span style={{ color: '#64748b' }}>{p.porque}</span></div>)}
            {i < pasos.length && <div style={{ marginTop: 8 }}>
                <div style={{ fontWeight: 800, marginBottom: 6 }}>{pasos[i].q}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{pasos[i].ops.map((o) => <button key={o} disabled={mal.includes(o)} onClick={() => elegir(o)} style={{ ...btn(mal.includes(o) ? '#cbd5e1' : '#7e22ce', false), padding: '8px 14px' }}>{mal.includes(o) ? '✗ ' : ''}{o}</button>)}</div>
                {mal.length > 0 && <div style={{ color: '#b91c1c', fontWeight: 700, marginTop: 6, fontSize: '0.9rem' }}>Mira otra vez el dibujo y los datos.</div>}
            </div>}
        </div>
    );
}

/** cfg: { tipos: [ids], nivel, cat?, n, guiado } */
export default function Practica({ cfg, onSalir }) {
    const { tipos, nivel, cat, n = 10, guiado } = cfg;
    const nuevo = (ant) => generar(pick(tipos), nivel, cat, ant);
    const [ap, setAp] = useState(() => nuevo());
    const [resp, setResp] = useState({});
    const [corr, setCorr] = useState(null);
    const [pistas, setPistas] = useState(0);
    const [verDib, setVerDib] = useState(false);
    const [guiaOk, setGuiaOk] = useState(false);
    const [fallosGuia, setFallosGuia] = useState(0);
    const [num, setNum] = useState(1);
    const [puntos, setPuntos] = useState(0);
    const [detalle, setDetalle] = useState([]);
    const [fin, setFin] = useState(false);
    const [enviar, setEnviar] = useState(false);
    const [guardado, setGuardado] = useState(false);
    const [aviso, setAviso] = useState('');
    const primero = useRef(null);
    const aciertos = detalle.filter((d) => d.ok).length;
    const conGuia = guiado && ap.guia?.length > 0;
    const puede = !conGuia || guiaOk;
    useEffect(() => { if (puede && window.innerWidth > 700) primero.current?.focus(); }, [ap, puede]);

    const anotar = (ok, r) => { (ok ? sonidoCorrecto : sonidoIncorrecto)(); if (ok) setPuntos((p) => p + Math.max(4, 10 - pistas * 2 - fallosGuia)); setDetalle((d) => [...d, { ok, enunciado: `${ap.e}`.slice(0, 200), respuesta: r, solucion: ap.s }]); };
    const comprobar = () => {
        if (corr) return;
        const oks = ap.r.map((q, i) => { if (!resp[i]) return null; const c = comprobador(q)(resp[i] ?? ''); return c ? c.ok : null; });
        if (oks.some((o) => o === null)) { setAviso('Responde a todo (los decimales, con coma).'); return; }
        setAviso(''); setCorr(oks);
        anotar(oks.every(Boolean), ap.r.map((q, i) => `${q.etiqueta || ''} ${resp[i]}`.trim()).join(' · '));
    };
    const siguiente = () => {
        if (num >= n) { setFin(true); return; }
        setNum(num + 1); setAp(nuevo(ap.e)); setResp({}); setCorr(null); setPistas(0); setVerDib(false); setGuiaOk(false); setFallosGuia(0); setAviso('');
    };
    const reiniciar = () => { setNum(1); setPuntos(0); setDetalle([]); setFin(false); setGuardado(false); setAp(nuevo()); setResp({}); setCorr(null); setPistas(0); setVerDib(false); setGuiaOk(false); setFallosGuia(0); };
    const nombres = tipos.map((t) => tipoDe(t).label);

    if (fin) {
        const pct = Math.round((aciertos / Math.max(1, detalle.length)) * 100);
        return (
            <div style={{ ...card, maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem' }}>{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
                <h2 style={{ margin: '6px 0' }}>{aciertos} de {detalle.length} correctos · {puntos} puntos</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'left', margin: '14px 0', maxHeight: 320, overflowY: 'auto' }}>{detalle.map((d, i) => <div key={i} style={{ padding: '6px 10px', borderRadius: 10, background: d.ok ? '#f0fdf4' : '#fef2f2', fontSize: '0.85rem', fontWeight: 600 }}>{d.ok ? '✅' : '❌'} {d.enunciado} <span style={{ color: '#64748b' }}>→ {d.solucion}</span></div>)}</div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button onClick={reiniciar} style={btn(C)}>🔁 Otra vez</button>
                    <button disabled={guardado} onClick={() => { guardarRegistroLocal('TRIGONOMETRIA', { titulo: `Trigonometría · ${nombres.join(', ')}`, aciertos, intentos: detalle.length, porcentaje: pct }); setGuardado(true); }} style={btn('#7c3aed', false)}>{guardado ? '✔ Guardado' : '💾 Guardar en mis registros'}</button>
                    <button onClick={() => setEnviar(true)} style={btn('#16a34a')}>📤 Enviar al profesor</button>
                    <button onClick={onSalir} style={btn('#64748b', false)}>← Menú</button>
                </div>
                {enviar && <ModalEnviar datos={{ aciertos, fallos: detalle.length - aciertos, puntos, detalle, config: { tipos: nombres, nivel, guiado: !!guiado, numEjercicios: n } }} onClose={() => setEnviar(false)} />}
            </div>
        );
    }

    const todas = corr?.every(Boolean);
    const demo = !ap.r.length;
    const visible = ap.v && (!ap.v.soloSolucion || corr || verDib);
    return (
        <div style={{ ...card, maxWidth: 860, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <button onClick={onSalir} style={{ ...btn('#64748b', false), padding: '6px 14px' }}>← Menú</button>
                <span style={{ fontWeight: 800, color: '#64748b', fontSize: '0.85rem' }}>{tipoDe(ap.tipo).label} · {NIVELES[nivel - 1][1]}</span>
                <span style={{ fontWeight: 900, color: C }}>{num} / {n} · ⭐ {puntos}</span>
            </div>
            {!ap.largo && <div style={{ fontWeight: 700, color: '#475569' }}>{ap.m ? tipoDe(ap.tipo).titulo : ''}</div>}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ flex: '1 1 300px', minWidth: 0, fontSize: ap.largo ? '1.12rem' : '1.4rem', fontWeight: 700, lineHeight: 1.5, overflowX: 'auto', overflowY: 'hidden' }}>{ap.m ? renderMath(ap.m, false, '1.5rem') : ap.e}</div>
                {visible ? <VisualTrigo v={ap.v} ancho={300} alto={215} /> : ap.v?.dib && <button onClick={() => { setVerDib(true); setPistas((p) => p + 1); }} style={btn('#0d9488', false)}>✏️ Ver el dibujo (pista)</button>}
            </div>

            {conGuia && <Guia key={ap.e} pasos={ap.guia} onFallo={() => setFallosGuia((x) => x + 1)} onFin={() => setGuiaOk(true)} />}

            {puede && <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                {ap.r.map((q, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        {q.etiqueta && <span style={{ fontWeight: 800, color: '#475569' }}>{q.etiqueta}</span>}
                        {q.tipo === 'opcion' ? q.opciones.map((o) => <button key={o} disabled={!!corr} onClick={() => setResp((r) => ({ ...r, [i]: o }))} style={{ ...btn(corr && o === q.v ? '#16a34a' : '#7c3aed', resp[i] === o || (!!corr && o === q.v)), padding: '7px 14px' }}>{exacta(o)}</button>)
                            : <input ref={i === 0 ? primero : null} value={resp[i] ?? ''} disabled={!!corr} inputMode={q.tipo === 'num' ? 'decimal' : 'text'} onChange={(e) => setResp((r) => ({ ...r, [i]: e.target.value }))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!corr) comprobar(); else siguiente(); } }}
                                placeholder={q.placeholder || (q.tipo === 'frac' ? 'p. ej. 3/5' : '?')} style={{ padding: '9px 12px', borderRadius: 12, border: `2px solid ${corr ? (corr[i] ? '#16a34a' : '#dc2626') : '#cbd5e1'}`, fontSize: '1.1rem', fontWeight: 800, width: q.tipo === 'lista' ? 220 : 130, fontFamily: 'inherit' }} />}
                        <span style={{ fontWeight: 800 }}>{q.tipo !== 'opcion' && q.unidad}</span>
                        {corr && !corr[i] && q.tipo !== 'opcion' && <span style={{ fontWeight: 800, color: '#16a34a' }}>→ {q.vTxt}{u(q)}</span>}
                    </div>
                ))}
                {ap.r.some((q) => q.tipo === 'num' && !Number.isInteger(q.v)) && !corr && <span style={{ color: '#94a3b8', fontSize: '0.82rem', fontWeight: 600 }}>Con dos decimales. Se admiten pequeñas diferencias por el redondeo.</span>}
            </div>}

            {!corr && pistas > 0 && puede && <ol style={{ margin: '12px 0 0', paddingLeft: 22, color: '#5b21b6', fontWeight: 600 }}>{ap.pasos.slice(0, pistas - (verDib && ap.v?.soloSolucion ? 1 : 0)).map((p, i) => <li key={i} style={{ marginBottom: 5 }}><Paso p={p} /></li>)}</ol>}
            {corr && (
                <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 14, background: todas ? '#f0fdf4' : '#fef2f2', border: `2px solid ${todas ? '#86efac' : '#fca5a5'}` }}>
                    <div style={{ fontWeight: 900, fontSize: '1.08rem', color: todas ? '#15803d' : '#b91c1c' }}>{demo ? '' : todas ? '✅ ¡Correcto! ' : '❌ Solución: '}{ap.sm ? renderMath(ap.sm, false, '1.2rem') : ap.s}</div>
                    <ol style={{ margin: '8px 0 0', paddingLeft: 22, fontWeight: 600 }}>{ap.pasos.map((p, i) => <li key={i} style={{ marginBottom: 6 }}><Paso p={p} /></li>)}</ol>
                </div>
            )}
            {aviso && !corr && <p style={{ color: '#b45309', fontWeight: 800, margin: '10px 0 0' }}>⚠ {aviso}</p>}
            {/* Demostraciones: se hacen en papel, se ven los pasos y se autoevalúan */}
            {demo && !corr && pistas >= ap.pasos.length && <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}><b style={{ width: '100%', textAlign: 'center' }}>¿La has demostrado en tu cuaderno?</b>{[['✅ Sí', true], ['❌ No del todo', false]].map(([t, ok]) => <button key={t} onClick={() => { setCorr([ok]); anotar(ok, ok ? 'Demostrada (autoevaluación)' : 'No demostrada'); }} style={btn(ok ? '#16a34a' : '#dc2626', false)}>{t}</button>)}</div>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                {!corr && puede && <>
                    {pistas < ap.pasos.length + (verDib ? 1 : 0) && <button onClick={() => setPistas((p) => p + 1)} style={btn('#7c3aed', false)}>{demo ? '👣 Ver un paso' : '💡 Pista'}</button>}
                    {!demo && <button onClick={comprobar} style={btn(C)}>Comprobar ✔</button>}
                </>}
                {corr && <button onClick={siguiente} style={btn('#16a34a')}>{num >= n ? 'Ver resultados 🏁' : 'Siguiente →'}</button>}
            </div>
        </div>
    );
}
