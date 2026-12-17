import React, { useState, useRef, useMemo } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { validarNombre } from '../utils/filtroNombres';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { comprobar } from './geometria.js';
import { CONSTRUCCIONES, solucionCompleta } from './construcciones.js';
import Tablero from './Tablero.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  🏆 Ejercicio en el tablero (guiado o reto) y serie de retos con envío.
// ─────────────────────────────────────────────────────────────────────────────

export const C = '#1e40af';
const card = { background: 'white', borderRadius: 18, padding: 18, boxShadow: '0 6px 20px rgba(15,23,42,0.08)', border: '1px solid #e2e8f0' };
const btn = (c, lleno = true) => ({ padding: '9px 15px', borderRadius: 999, border: `2px solid ${c}`, background: lleno ? c : 'white', color: lleno ? 'white' : c, fontWeight: 900, fontSize: '0.88rem', cursor: 'pointer', fontFamily: 'inherit' });
const NIVELES = [['facil', '🟢 Fácil'], ['medio', '🟡 Medio'], ['dificil', '🔴 Difícil']];

/** Un ejercicio en el tablero. modo 'guiado': pasos a la vista; 'reto': pistas de pago. */
export function Ejercicio({ c, fig, modo = 'guiado', nivel = 'facil', cabecera = null, barraExtra = null, onResuelto, onRendirse, onSiguiente }) {
    const tab = useRef(null);
    const pasos = useMemo(() => c.pasos(fig), [c, fig]);
    const objetivos = useMemo(() => c.objetivos(fig), [c, fig]);
    const sol = useMemo(() => solucionCompleta(c, fig), [c, fig]);
    const [res, setRes] = useState(null);
    const [verSol, setVerSol] = useState(false);
    const [pistas, setPistas] = useState(modo === 'guiado' ? pasos.length : 0);
    const [estado, setEstado] = useState('jugando');
    const fin = estado !== 'jugando';

    const corregir = () => {
        const r = comprobar(objetivos, c.requiere, fig.datos, tab.current?.getTrazos() || []);
        setRes(r);
        if (r.ok) { sonidoCorrecto(); if (estado === 'jugando') { setEstado('ok'); onResuelto?.(modo === 'reto' ? pistas : 0); } }
        else sonidoIncorrecto();
    };
    const rendirse = () => { setVerSol(true); setEstado('rendido'); onRendirse?.(); };
    const colocarPaso = (p) => tab.current?.colocar(p.inst);
    const puedeColocar = modo === 'guiado' || nivel !== 'dificil';

    const panel = (
        <div style={{ padding: 14, display: 'grid', gap: 12 }}>
            {cabecera}
            <div style={{ background: '#eff6ff', border: '2px solid #bfdbfe', borderRadius: 14, padding: 12 }}>
                <div style={{ fontWeight: 900, color: c.color, fontSize: '0.85rem' }}>{c.emoji} {c.nombre}</div>
                <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem', marginTop: 4 }}>{c.enunciado(fig)}</div>
                <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 4 }}>🧰 {c.instrumentos}{objetivos.some((o) => o.tipo === 'punto') ? ' · marca el resultado con 📍 Punto' : ''}</div>
            </div>
            {pistas > 0 && (
                <div style={{ display: 'grid', gap: 7 }}>
                    {pasos.slice(0, pistas).map((p, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', background: '#f8fafc', borderRadius: 12, padding: '8px 10px' }}>
                            <span style={{ minWidth: 24, height: 24, borderRadius: '50%', background: c.color, color: 'white', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>{i + 1}</span>
                            <div style={{ flex: 1, fontSize: '0.88rem', color: '#1e293b' }}>
                                {p.t}
                                {p.inst && puedeColocar && <div><button onClick={() => colocarPaso(p)} style={{ ...btn('#0f766e', false), padding: '4px 10px', fontSize: '0.75rem', marginTop: 5 }}>🎯 Colócalos como en este paso</button></div>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {modo === 'reto' && !fin && pistas < pasos.length && (
                <button onClick={() => setPistas((x) => x + 1)} style={btn('#b45309', false)}>💡 Pista {pistas + 1}/{pasos.length} (−3 pts)</button>
            )}
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                <button onClick={corregir} style={btn('#16a34a')}>✅ Comprobar</button>
                <button onClick={() => { tab.current?.limpiar(); setRes(null); }} style={btn('#64748b', false)}>🧹 Empezar de nuevo</button>
                {(modo === 'guiado' || fin) && <button onClick={() => setVerSol((x) => !x)} style={btn('#16a34a', false)}>👁 {verSol ? 'Ocultar' : 'Ver'} solución</button>}
                {modo === 'reto' && !fin && <button onClick={rendirse} style={btn('#b91c1c', false)}>🏳️ Rendirse</button>}
            </div>
            {res && (
                <div style={{ display: 'grid', gap: 5, background: res.ok ? '#f0fdf4' : '#fef2f2', borderRadius: 12, padding: 10 }}>
                    {res.ok && <div style={{ fontWeight: 900, color: '#15803d', fontSize: '1.05rem' }}>🎉 ¡Construcción correcta!</div>}
                    {res.res.map((r, i) => <div key={i} style={{ fontSize: '0.86rem', color: r.ok ? '#166534' : '#991b1b' }}>{r.msg}</div>)}
                </div>
            )}
            {fin && onSiguiente && <button onClick={onSiguiente} style={{ ...btn(C), fontSize: '1rem' }}>Siguiente ➜</button>}
        </div>
    );
    return (
        <Tablero ref={tab} datos={fig.datos} solucion={verSol ? sol : null} onCambio={() => setRes(null)} panel={panel} barraExtra={barraExtra} />
    );
}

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
            await addDoc(collection(db, 'informes_juegos'), { tipo: 'DIBUJO_TECNICO', modalidad: 'Individual', fecha: new Date(), codigoProfesor: code, jugadores: [{ nombre: d.nombre.trim(), curso: d.curso.trim(), ...datos, intentos, porcentaje }] });
            guardarRegistroLocal('DIBUJO_TECNICO', { titulo: `Dibujo técnico · ${datos.config.tipos.join(', ')}`, aciertos: datos.aciertos, intentos, porcentaje, nombre: d.nombre.trim(), curso: d.curso.trim(), via: 'profesor' });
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
                        <input value={d.curso} onChange={(e) => setD({ ...d, curso: e.target.value })} placeholder="Curso (ej: 2.º ESO A)" style={campo} />
                        <input value={d.codigo} onChange={(e) => setD({ ...d, codigo: e.target.value.toUpperCase() })} placeholder="Código del profesor" maxLength={10} style={{ ...campo, letterSpacing: 2, fontWeight: 800 }} />
                        {estado.error && <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>⚠ {estado.error}</div>}
                        <button onClick={enviar} disabled={estado.enviando} style={btn(C)}>{estado.enviando ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>)}
            </div>
        </div>
    );
}

function crearSerie(ids, nivel, n) {
    const out = [];
    let bolsa = [];
    for (let i = 0; i < n; i++) {
        if (!bolsa.length) bolsa = [...ids].sort(() => Math.random() - 0.5);
        let id = bolsa.shift();
        if (out.length && out[out.length - 1].c.id === id && bolsa.length) { bolsa.push(id); id = bolsa.shift(); }
        const c = CONSTRUCCIONES.find((x) => x.id === id);
        out.push({ c, fig: c.generar(nivel) });
    }
    return out;
}

export default function Retos({ onSalirTablero }) {
    const [cfg, setCfg] = useState({ ids: CONSTRUCCIONES.map((c) => c.id), nivel: 'facil', n: 6 });
    const [serie, setSerie] = useState(null);
    const [i, setI] = useState(0);
    const [detalle, setDetalle] = useState([]);
    const [fin, setFin] = useState(false);
    const [enviar, setEnviar] = useState(false);
    const [guardado, setGuardado] = useState(false);
    const puntos = detalle.reduce((s, d) => s + (d.puntos || 0), 0);
    const aciertos = detalle.filter((d) => d.ok).length;
    const nombres = [...new Set((serie || []).map((x) => x.c.nombre))];

    const empezar = () => { setSerie(crearSerie(cfg.ids, cfg.nivel, cfg.n)); setI(0); setDetalle([]); setFin(false); setGuardado(false); };
    const anotar = (ok, pistas) => {
        const r = serie[i];
        setDetalle((d) => (d.some((x) => x.i === i) ? d : [...d, { i, ok, puntos: ok ? Math.max(2, 10 - 3 * pistas) : 0, enunciado: `${r.c.nombre}: ${r.c.enunciado(r.fig)}`, respuesta: 'no la terminó', solucion: ok ? (pistas ? `${pistas} pista${pistas > 1 ? 's' : ''}` : 'sin pistas') : 'vio la solución' }]));
    };
    const siguiente = () => { if (i + 1 >= serie.length) setFin(true); else setI(i + 1); };

    if (!serie) {
        return (
            <div style={{ maxWidth: 820, margin: '0 auto', display: 'grid', gap: 14 }}>
                <div style={card}>
                    <h2 style={{ margin: 0, color: C }}>🏆 Retos de dibujo técnico</h2>
                    <p style={{ color: '#475569', margin: '6px 0 0' }}>Cada reto te da una figura nueva. Constrúyela con los instrumentos y pulsa <b>Comprobar</b>. Los puntos (circuncentro, baricentro…) tienen que salir del cruce de tus trazos: no valen a ojo. Cada pista resta 3 puntos.</p>
                </div>
                <div style={card}>
                    <b>¿Qué quieres practicar?</b>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 9 }}>
                        {CONSTRUCCIONES.map((c) => {
                            const on = cfg.ids.includes(c.id);
                            return <button key={c.id} onClick={() => setCfg((x) => ({ ...x, ids: on ? x.ids.filter((y) => y !== c.id) : [...x.ids, c.id] }))} style={{ ...btn(c.color, on), padding: '7px 12px' }}>{c.emoji} {c.nombre}</button>;
                        })}
                    </div>
                    <div style={{ display: 'flex', gap: 7, marginTop: 9 }}>
                        <button onClick={() => setCfg((x) => ({ ...x, ids: CONSTRUCCIONES.map((c) => c.id) }))} style={{ ...btn('#64748b', false), padding: '5px 11px', fontSize: '0.78rem' }}>Todas</button>
                        <button onClick={() => setCfg((x) => ({ ...x, ids: [] }))} style={{ ...btn('#64748b', false), padding: '5px 11px', fontSize: '0.78rem' }}>Ninguna</button>
                    </div>
                    <div style={{ marginTop: 16 }}><b>Nivel</b></div>
                    <div style={{ display: 'flex', gap: 7, marginTop: 7, flexWrap: 'wrap' }}>
                        {NIVELES.map(([id, t]) => <button key={id} onClick={() => setCfg((x) => ({ ...x, nivel: id }))} style={btn('#334155', cfg.nivel === id)}>{t}</button>)}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: 6 }}>Fácil: figuras rectas y botón para colocar instrumentos. Medio: figuras giradas. Difícil: triángulos obtusángulos, ángulos muy abiertos o cerrados, más divisiones y sin colocar instrumentos.</div>
                    <div style={{ marginTop: 16 }}><b>Número de retos</b></div>
                    <div style={{ display: 'flex', gap: 7, marginTop: 7 }}>
                        {[4, 6, 9].map((n) => <button key={n} onClick={() => setCfg((x) => ({ ...x, n }))} style={btn('#334155', cfg.n === n)}>{n}</button>)}
                    </div>
                    <button disabled={!cfg.ids.length} onClick={empezar} style={{ ...btn(C), marginTop: 18, fontSize: '1.05rem', opacity: cfg.ids.length ? 1 : 0.5 }}>▶ Empezar</button>
                </div>
            </div>
        );
    }

    if (fin) {
        const pct = Math.round((aciertos / Math.max(1, serie.length)) * 100);
        return (
            <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gap: 14 }}>
                <div style={{ ...card, textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem' }}>{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
                    <h2 style={{ margin: '4px 0', color: C }}>{aciertos} de {serie.length} construcciones</h2>
                    <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#7c3aed' }}>⭐ {puntos} puntos</div>
                    <div style={{ display: 'grid', gap: 5, marginTop: 14, textAlign: 'left' }}>
                        {detalle.map((d) => <div key={d.i} style={{ background: d.ok ? '#f0fdf4' : '#fef2f2', borderRadius: 10, padding: '6px 10px', fontSize: '0.86rem' }}>{d.ok ? '✅' : '❌'} {d.enunciado} <span style={{ color: '#64748b' }}>({d.solucion})</span></div>)}
                    </div>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
                        <button disabled={guardado} onClick={() => { guardarRegistroLocal('DIBUJO_TECNICO', { titulo: `Dibujo técnico · ${nombres.join(', ')}`, aciertos, intentos: serie.length, porcentaje: pct }); setGuardado(true); }} style={btn('#7c3aed', false)}>{guardado ? '✔ Guardado' : '💾 Guardar en mis registros'}</button>
                        <button onClick={() => setEnviar(true)} style={btn('#16a34a')}>📤 Enviar al profesor</button>
                        <button onClick={empezar} style={btn(C)}>🔄 Otra serie</button>
                        <button onClick={() => setSerie(null)} style={btn('#64748b', false)}>⚙️ Cambiar</button>
                    </div>
                </div>
                {enviar && <ModalEnviar datos={{ aciertos, fallos: serie.length - aciertos, puntos, detalle: detalle.map(({ i: _i, ...d }) => d), config: { tipos: nombres, nivel: cfg.nivel, numEjercicios: serie.length } }} onClose={() => setEnviar(false)} />}
            </div>
        );
    }

    const r = serie[i];
    const cab = (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 900 }}>
            <span style={{ color: C }}>Reto {i + 1} de {serie.length}</span>
            <span style={{ color: '#7c3aed' }}>⭐ {puntos}</span>
        </div>
    );
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9990, background: '#e2e8f0' }}>
            <Ejercicio key={i} c={r.c} fig={r.fig} modo="reto" nivel={cfg.nivel} cabecera={cab}
                barraExtra={<button onClick={() => { setSerie(null); onSalirTablero?.(); }} style={{ ...btn('#334155', false), padding: '6px 11px' }}>← Salir</button>}
                onResuelto={(p) => anotar(true, p)} onRendirse={() => anotar(false, 0)} onSiguiente={siguiente} />
        </div>
    );
}
