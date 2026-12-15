import React, { useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { validarNombre } from '../utils/filtroNombres';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { renderMath } from '../utils/MathRender';
import { generar, tipoDe, corregir, pick, NIVELES, fmt } from './ejercicios.js';
import { M, aTexto } from './simbolico.js';
import Grafica from './Graficas.jsx';
import { EntradaExpr, PasoD, C } from './UIDerivadas.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  ✏️ PRÁCTICA de derivadas: ejercicios nuevos cada vez, pistas paso a paso,
//  gráficas en el enunciado y al corregir, registro y envío al profesor.
// ─────────────────────────────────────────────────────────────────────────────
const card = { background: 'white', borderRadius: 18, padding: 18, boxShadow: '0 6px 20px rgba(15,23,42,0.08)', border: '1px solid #e2e8f0' };
const btn = (c, lleno = true) => ({ padding: '10px 18px', borderRadius: 999, border: `2px solid ${c}`, background: lleno ? c : 'white', color: lleno ? 'white' : c, fontWeight: 900, fontSize: '0.95rem', cursor: 'pointer', fontFamily: 'inherit' });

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
            await addDoc(collection(db, 'informes_juegos'), { tipo: 'DERIVADAS', modalidad: 'Individual', fecha: new Date(), codigoProfesor: code, jugadores: [{ nombre: d.nombre.trim(), curso: d.curso.trim(), ...datos, intentos, porcentaje }] });
            guardarRegistroLocal('DERIVADAS', { titulo: `Derivadas · ${datos.config.tipos.join(', ')}`, aciertos: datos.aciertos, intentos, porcentaje, nombre: d.nombre.trim(), curso: d.curso.trim(), via: 'profesor' });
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
                        <input value={d.curso} onChange={(e) => setD({ ...d, curso: e.target.value })} placeholder="Curso (ej: 1.º Bach A)" style={campo} />
                        <input value={d.codigo} onChange={(e) => setD({ ...d, codigo: e.target.value.toUpperCase() })} placeholder="Código del profesor" maxLength={10} style={{ ...campo, letterSpacing: 2, fontWeight: 800 }} />
                        {estado.error && <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>⚠ {estado.error}</div>}
                        <button onClick={enviar} disabled={estado.enviando} style={btn(C)}>{estado.enviando ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>)}
            </div>
        </div>
    );
}

const textoSol = (q) => (q.tipo === 'expr' ? null : q.tipo === 'num' ? fmt(q.v) : q.v);

/** cfg: { tipos: [ids], nivel, n } */
export default function Practica({ cfg, onSalir }) {
    const { tipos, nivel, n = 10 } = cfg;
    const nuevo = (ant) => generar(pick(tipos), nivel, ant);
    const [ap, setAp] = useState(() => nuevo());
    const [resp, setResp] = useState({});
    const [corr, setCorr] = useState(null);
    const [pistas, setPistas] = useState(0);
    const [num, setNum] = useState(1);
    const [puntos, setPuntos] = useState(0);
    const [detalle, setDetalle] = useState([]);
    const [fin, setFin] = useState(false);
    const [enviar, setEnviar] = useState(false);
    const [guardado, setGuardado] = useState(false);
    const [aviso, setAviso] = useState('');
    const aciertos = detalle.filter((d) => d.ok).length;
    const nombres = tipos.map((t) => tipoDe(t).label);

    const comprobar = () => {
        if (corr) return;
        const oks = ap.r.map((q, i) => corregir(q, resp[i]));
        if (oks.some((o) => o === null)) { setAviso('Responde a todo antes de comprobar.'); return; }
        setAviso(''); setCorr(oks);
        const ok = oks.every(Boolean);
        (ok ? sonidoCorrecto : sonidoIncorrecto)();
        if (ok) setPuntos((p) => p + Math.max(4, 10 - pistas * 2));
        const enun = `${ap.e} ${ap.m ? aTexto(ap.m) : ""}`.slice(0, 200);
        setDetalle((d) => [...d, { ok, enunciado: enun, respuesta: ap.r.map((q, i) => `${q.etiqueta || ''} ${resp[i]}`.trim()).join(' · '), solucion: ap.s }]);
    };
    const siguiente = () => {
        if (num >= n) { setFin(true); return; }
        setNum(num + 1); setAp(nuevo(ap.clave)); setResp({}); setCorr(null); setPistas(0); setAviso('');
    };
    const reiniciar = () => { setNum(1); setPuntos(0); setDetalle([]); setFin(false); setGuardado(false); setAp(nuevo()); setResp({}); setCorr(null); setPistas(0); };

    if (fin) {
        const pct = Math.round((aciertos / Math.max(1, detalle.length)) * 100);
        return (
            <div style={{ ...card, maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem' }}>{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
                <h2 style={{ margin: '6px 0' }}>{aciertos} de {detalle.length} correctos · {puntos} puntos</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'left', margin: '14px 0', maxHeight: 320, overflowY: 'auto' }}>{detalle.map((d, i) => <div key={i} style={{ padding: '6px 10px', borderRadius: 10, background: d.ok ? '#f0fdf4' : '#fef2f2', fontSize: '0.85rem', fontWeight: 600 }}>{d.ok ? '✅' : '❌'} {d.enunciado} <span style={{ color: '#64748b' }}>→ {d.solucion}</span></div>)}</div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button onClick={reiniciar} style={btn(C)}>🔁 Otra vez</button>
                    <button disabled={guardado} onClick={() => { guardarRegistroLocal('DERIVADAS', { titulo: `Derivadas · ${nombres.join(', ')}`, aciertos, intentos: detalle.length, porcentaje: pct }); setGuardado(true); }} style={btn('#7c3aed', false)}>{guardado ? '✔ Guardado' : '💾 Guardar en mis registros'}</button>
                    <button onClick={() => setEnviar(true)} style={btn('#16a34a')}>📤 Enviar al profesor</button>
                    <button onClick={onSalir} style={btn('#64748b', false)}>← Menú</button>
                </div>
                {enviar && <ModalEnviar datos={{ aciertos, fallos: detalle.length - aciertos, puntos, detalle, config: { tipos: nombres, nivel, numEjercicios: n } }} onClose={() => setEnviar(false)} />}
            </div>
        );
    }

    const todas = corr?.every(Boolean);
    const graf = corr && ap.grafSol ? ap.grafSol : ap.graf;
    return (
        <div style={{ ...card, maxWidth: 900, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <button onClick={onSalir} style={{ ...btn('#64748b', false), padding: '6px 14px' }}>← Menú</button>
                <span style={{ fontWeight: 800, color: '#64748b', fontSize: '0.85rem' }}>{tipoDe(ap.tipo).label} · {NIVELES[nivel - 1][1]}</span>
                <span style={{ fontWeight: 900, color: C }}>{num} / {n} · ⭐ {puntos}</span>
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#334155', fontSize: '1.08rem', lineHeight: 1.45 }}>{ap.e}</div>
                    {ap.m && <div style={{ fontSize: '1.5rem', fontWeight: 700, margin: '10px 0', overflowX: 'auto', overflowY: 'hidden' }}>{renderMath(ap.m, false, '1.5rem')}</div>}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                        {ap.r.map((q, i) => {
                            const est = corr ? corr[i] : undefined;
                            const poner = (v) => setResp((r) => ({ ...r, [i]: v }));
                            if (q.tipo === 'expr') return <div key={i}><EntradaExpr etiqueta={q.etiqueta} valor={resp[i] ?? ''} onCambio={poner} onEnter={() => (corr ? siguiente() : comprobar())} disabled={!!corr} estado={est} placeholder={q.placeholder} autoFocus={window.innerWidth > 700} />{corr && !est && <div style={{ fontWeight: 800, color: '#16a34a', marginTop: 4 }}>→ {renderMath(`${q.etiqueta} ${M(q.v)}`, false, '1.1rem')}</div>}</div>;
                            if (q.tipo === 'num') return (
                                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 800, color: '#475569' }}>{q.etiqueta}</span>
                                    <input value={resp[i] ?? ''} disabled={!!corr} inputMode="decimal" onChange={(e) => poner(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (corr) siguiente(); else comprobar(); } }}
                                        placeholder="?" style={{ padding: '9px 12px', borderRadius: 12, border: `2px solid ${est === true ? '#16a34a' : est === false ? '#dc2626' : '#cbd5e1'}`, fontSize: '1.1rem', fontWeight: 800, width: 130, fontFamily: 'inherit' }} />
                                    {q.unidad && <b>{q.unidad}</b>}
                                    {corr && !est && <span style={{ fontWeight: 800, color: '#16a34a' }}>→ {textoSol(q)}</span>}
                                </div>
                            );
                            if (q.tipo === 'opcion') return <div key={i} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{q.opciones.map((o) => <button key={o} disabled={!!corr} onClick={() => poner(o)} style={{ ...btn(corr && o === q.v ? '#16a34a' : '#7c3aed', resp[i] === o || (!!corr && o === q.v)), padding: '8px 20px', fontSize: '1.1rem' }}>{o}</button>)}</div>;
                            return ( // gráficas para elegir
                                <div key={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                                    {q.opciones.map((g) => {
                                        const sel = resp[i] === g.et, buena = corr && g.et === q.v;
                                        return (
                                            <button key={g.et} disabled={!!corr} onClick={() => poner(g.et)} style={{ padding: 6, borderRadius: 14, border: `3px solid ${buena ? '#16a34a' : sel ? (corr ? '#dc2626' : '#7c3aed') : '#e2e8f0'}`, background: sel || buena ? '#faf5ff' : 'white', cursor: corr ? 'default' : 'pointer', fontFamily: 'inherit' }}>
                                                <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#7c3aed' }}>{g.et}</div>
                                                <Grafica graf={g} ancho={220} alto={160} mini />
                                            </button>
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                </div>
                {graf && <div style={{ flex: '1 1 340px', minWidth: 0, maxWidth: 460 }}><Grafica graf={graf} ancho={460} alto={330} />{corr && ap.grafSol && <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>Gráfica de la solución</div>}</div>}
            </div>

            {!corr && pistas > 0 && <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8, background: '#faf5ff', borderRadius: 12, padding: '10px 12px' }}>{ap.pasos.slice(0, pistas).map((p, i) => <PasoD key={i} p={p} />)}</div>}
            {corr && (
                <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 14, background: todas ? '#f0fdf4' : '#fef2f2', border: `2px solid ${todas ? '#86efac' : '#fca5a5'}` }}>
                    <div style={{ fontWeight: 900, fontSize: '1.08rem', color: todas ? '#15803d' : '#b91c1c', marginBottom: 8, overflowX: 'auto' }}>{todas ? '✅ ¡Correcto! ' : '❌ Solución: '}{ap.sm ? renderMath(ap.sm, false, '1.2rem') : ap.s}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{ap.pasos.map((p, i) => <PasoD key={i} p={p} />)}</div>
                </div>
            )}
            {aviso && !corr && <p style={{ color: '#b45309', fontWeight: 800, margin: '10px 0 0' }}>⚠ {aviso}</p>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                {!corr && <>
                    {pistas < ap.pasos.length - 1 && <button onClick={() => setPistas((p) => p + 1)} style={btn('#7c3aed', false)}>💡 Pista</button>}
                    <button onClick={comprobar} style={btn(C)}>Comprobar ✔</button>
                </>}
                {corr && <button onClick={siguiente} style={btn('#16a34a')}>{num >= n ? 'Ver resultados 🏁' : 'Siguiente →'}</button>}
            </div>
        </div>
    );
}
