import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { db } from './firebase';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';
import { validarNombre } from './utils/filtroNombres';
import { guardarRegistroLocal } from './utils/registrosLocales';
import { registrarRespuesta } from './utils/progreso';
import { sonidoCorrecto, sonidoIncorrecto, sonidoFinal, despertarAudio } from './utils/sonidosFeedback';
import { DESTINOS, destinoPorId, irradiancia, G_TIERRA, R_TIERRA, IRRADIANCIA_TIERRA } from './exploracion/destinos';
import { generarRetos, comprobarNumero, textoCorrecta, fmt, barajar, AMBITOS, FASES } from './exploracion/retos';
import { crearEscena } from './exploracion/escenaExploracion';
import Despegue from './exploracion/PantallaDespegue';
const FichaExploracion = lazy(() => import('./exploracion/FichaExploracion'));

// ─── Misión Sistema Solar ─────────────────────────────────────────────────────
// Juego de exploración: en cada destino, 3 fases (trayecto → laboratorio → ficha de campo) con retos
// de matemáticas, física, biología, tecnología y química usando datos reales. La campaña se guarda
// en este navegador (localStorage). Escena 3D con las texturas del simulador del Sistema Solar.
const FUENTE = "'Segoe UI', system-ui, sans-serif";
const CIAN = '#00e5ff', VIOLETA = '#7c4dff', ORO = '#ffd54f';
const LS = 'pikt_exploracion_v1';
const fondo = { minHeight: '100vh', background: 'radial-gradient(ellipse at 20% 0%, #1b1450 0%, #070a1f 55%, #02030a 100%)', color: 'white', fontFamily: FUENTE };
const boton = (bg, extra = {}) => ({ padding: '12px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '1rem', color: 'white', background: bg, fontFamily: FUENTE, ...extra });
const caja = { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: '16px 18px', boxSizing: 'border-box' };

const PROGRESO_VACIO = { nivel: 'guiado', duracion: 'rapida', abierto: false, nombre: '', creditos: 0, planetas: {}, preguntas: [], debate: '' };
const leerProgreso = () => { try { return { ...PROGRESO_VACIO, ...(JSON.parse(localStorage.getItem(LS) || 'null') || {}) }; } catch { return { ...PROGRESO_VACIO }; } };
const guardarProgreso = (p) => { try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* lleno o bloqueado */ } };

function useEstrecho() {
    const [e, setE] = useState(() => typeof window !== 'undefined' && window.innerWidth < 860);
    useEffect(() => { const f = () => setE(window.innerWidth < 860); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
    return e;
}

const estrellasDe = (puntos, max) => { const r = max ? puntos / max : 0; return r >= 0.85 ? 3 : r >= 0.55 ? 2 : 1; };
const Estrellas = ({ n, tam = '1rem' }) => <span style={{ fontSize: tam, letterSpacing: 2 }}>{[0, 1, 2].map(i => <span key={i} style={{ opacity: i < n ? 1 : 0.25 }}>⭐</span>)}</span>;
const desbloqueado = (prog, i) => prog.abierto || i === 0 || !!prog.planetas[DESTINOS[i - 1].id];

// ─── Menú ─────────────────────────────────────────────────────────────────────
function Menu({ prog, setProg, onEmpezar, onContinuar, onSalir, onFicha }) {
    const hechos = Object.keys(prog.planetas).length;
    const [nombre, setNombre] = useState(prog.nombre || '');
    const [error, setError] = useState('');
    const opcion = (activo) => ({ ...boton(activo ? `linear-gradient(135deg,${VIOLETA},#4a00e0)` : 'rgba(255,255,255,0.08)'), border: activo ? `2px solid ${CIAN}` : '2px solid transparent', flex: '1 1 180px', textAlign: 'left', fontWeight: 600, fontSize: '0.92rem' });
    const validar = (f) => {
        if (nombre.trim()) { const v = validarNombre(nombre.trim()); if (!v.ok) { setError(v.mensaje); return; } }
        setProg(p => ({ ...p, nombre: nombre.trim() }));
        f();
    };
    return (
        <div style={{ ...fondo, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px 16px 40px' }}>
            <div style={{ width: '100%', maxWidth: 760 }}>
                <button onClick={onSalir} style={{ ...boton('rgba(255,255,255,0.1)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Salir</button>
            </div>
            <div style={{ fontSize: '4rem', marginTop: 8 }}>🚀</div>
            <h1 style={{ fontSize: '2.3rem', fontWeight: 900, margin: '4px 0 6px', textAlign: 'center', background: `linear-gradient(90deg,${CIAN},#b388ff)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Misión Sistema Solar</h1>
            <p style={{ maxWidth: 640, textAlign: 'center', color: '#c5cae9', lineHeight: 1.5, margin: '0 0 22px' }}>
                Dirige el programa espacial: viaja a 8 destinos, calcula el trayecto y los suministros, instala un laboratorio adaptado a cada mundo
                y completa su ficha de campo con datos reales. Matemáticas, física, biología, tecnología y química.
            </p>
            <div style={{ ...caja, width: '100%', maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                    <div style={{ fontWeight: 800, marginBottom: 8, color: CIAN }}>👩‍🚀 Comandante</div>
                    <input value={nombre} onChange={e => { setNombre(e.target.value); setError(''); }} placeholder="Tu nombre (opcional)" maxLength={40}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '1rem', outline: 'none' }} />
                    {error && <div style={{ color: '#ff8a80', fontSize: '0.85rem', marginTop: 6 }}>⚠ {error}</div>}
                </div>
                <div>
                    <div style={{ fontWeight: 800, marginBottom: 8, color: CIAN }}>🎚️ Nivel</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button style={opcion(prog.nivel === 'guiado')} onClick={() => setProg(p => ({ ...p, nivel: 'guiado' }))}><b>🧭 Guiado</b><br /><span style={{ opacity: 0.8 }}>1.º-2.º ESO · pistas con la fórmula y las unidades</span></button>
                        <button style={opcion(prog.nivel === 'avanzado')} onClick={() => setProg(p => ({ ...p, nivel: 'avanzado' }))}><b>🛰️ Misión avanzada</b><br /><span style={{ opacity: 0.8 }}>3.º-4.º ESO · eliges la fórmula, datos de sobra, más conversiones</span></button>
                    </div>
                </div>
                <div>
                    <div style={{ fontWeight: 800, marginBottom: 8, color: CIAN }}>⏱️ Duración por destino</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button style={opcion(prog.duracion === 'rapida')} onClick={() => setProg(p => ({ ...p, duracion: 'rapida' }))}><b>⚡ Rápida</b><br /><span style={{ opacity: 0.8 }}>7 retos (unos 5 minutos)</span></button>
                        <button style={opcion(prog.duracion === 'completa')} onClick={() => setProg(p => ({ ...p, duracion: 'completa' }))}><b>🔬 Completa</b><br /><span style={{ opacity: 0.8 }}>13 retos: suministros, comunicaciones, gravedad…</span></button>
                    </div>
                </div>
                <label style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', color: '#c5cae9' }}>
                    <input type="checkbox" checked={!!prog.abierto} onChange={e => setProg(p => ({ ...p, abierto: e.target.checked }))} style={{ width: 18, height: 18 }} />
                    Mapa abierto: todos los destinos disponibles desde el principio (para trabajar un planeta concreto en clase)
                </label>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 22 }}>
                {hechos > 0 && <button style={boton(`linear-gradient(135deg,${CIAN},#0091ea)`)} onClick={() => validar(onContinuar)}>▶ Continuar misión ({hechos}/{DESTINOS.length})</button>}
                <button style={boton(`linear-gradient(135deg,${VIOLETA},#4a00e0)`)} onClick={() => {
                    if (hechos > 0 && !window.confirm('¿Empezar una misión nueva? Se borrará el progreso guardado en este dispositivo.')) return;
                    validar(onEmpezar);
                }}>🚀 {hechos > 0 ? 'Nueva misión' : 'Empezar misión'}</button>
            </div>
            <button onClick={onFicha} style={{ ...boton('rgba(255,255,255,0.08)'), marginTop: 14, fontWeight: 700, fontSize: '0.92rem', border: '1px solid rgba(255,255,255,0.2)' }}>🖨️ Ficha en papel (PDF) para trabajar en clase</button>
        </div>
    );
}

// ─── Mapa ─────────────────────────────────────────────────────────────────────
const POS_MAPA = { Mercurio: 120, Venus: 185, Tierra: 255, Luna: 255, Marte: 330, Jupiter: 455, Saturno: 580, Urano: 690, Neptuno: 790 };
function Mapa({ prog, onElegir, onBitacora, onMenu }) {
    const hechos = Object.keys(prog.planetas).length;
    const siguiente = DESTINOS.findIndex((d, i) => !prog.planetas[d.id] && desbloqueado(prog, i));
    return (
        <div style={{ ...fondo, padding: '18px 14px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', maxWidth: 980, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={onMenu} style={{ ...boton('rgba(255,255,255,0.1)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Menú</button>
                <div style={{ fontWeight: 900, fontSize: '1.3rem' }}>🗺️ Mapa de la misión</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ color: ORO, fontWeight: 800 }}>💠 {fmt(prog.creditos, 0)} créditos</span>
                    <button onClick={onBitacora} style={{ ...boton('rgba(255,255,255,0.12)'), padding: '8px 14px', fontSize: '0.85rem' }}>📒 Bitácora</button>
                </div>
            </div>
            <div style={{ ...caja, width: '100%', maxWidth: 980, marginTop: 14, overflowX: 'auto', padding: 8 }}>
                <svg viewBox="0 0 860 200" style={{ width: '100%', minWidth: 620, display: 'block' }}>
                    <defs><radialGradient id="solExp"><stop offset="0%" stopColor="#fff6c2" /><stop offset="45%" stopColor="#ffb300" /><stop offset="100%" stopColor="#ff6d00" stopOpacity="0" /></radialGradient></defs>
                    <circle cx="10" cy="100" r="80" fill="url(#solExp)" />
                    {Object.entries(POS_MAPA).filter(([k]) => k !== 'Luna').map(([k, x]) => <ellipse key={k} cx="10" cy="100" rx={x - 10} ry={(x - 10) * 0.22 + 20} fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 5" />)}
                    <circle cx={POS_MAPA.Tierra} cy="100" r="9" fill="#4f94d4" /><text x={POS_MAPA.Tierra} y="130" fill="#9fc5ff" fontSize="11" textAnchor="middle">🏠 Tierra</text>
                    {DESTINOS.map((d, i) => {
                        const x = POS_MAPA[d.id] + (d.id === 'Luna' ? 16 : 0), y = d.id === 'Luna' ? 78 : 100;
                        const ok = !!prog.planetas[d.id], libre = desbloqueado(prog, i);
                        const r = d.id === 'Luna' ? 5 : Math.max(7, Math.min(22, 5 + Math.sqrt(d.radioKm / 1000) * 2));
                        return (
                            <g key={d.id} style={{ cursor: libre ? 'pointer' : 'not-allowed' }} onClick={() => libre && onElegir(d.id)}>
                                {i === siguiente && <circle cx={x} cy={y} r={r + 7} fill="none" stroke={CIAN} strokeWidth="2"><animate attributeName="r" values={`${r + 4};${r + 10};${r + 4}`} dur="1.6s" repeatCount="indefinite" /></circle>}
                                <circle cx={x} cy={y} r={r} fill={d.color} opacity={libre ? 1 : 0.35} stroke={ok ? ORO : 'none'} strokeWidth="2" />
                                {d.anillos && <ellipse cx={x} cy={y} rx={r * 1.8} ry={r * 0.45} fill="none" stroke="#e3d9b0" opacity={libre ? 0.8 : 0.3} />}
                                <text x={x} y={d.id === 'Luna' ? 64 : d.id === 'Mercurio' ? y + r + 16 : y - r - 8} fill="white" fontSize="11" textAnchor="middle" fontWeight="700">{i + 1}. {d.id === 'Luna' ? 'Luna' : d.corto}{ok ? ' ✓' : libre ? '' : ' 🔒'}</text>
                            </g>
                        );
                    })}
                </svg>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 12, width: '100%', maxWidth: 980, marginTop: 16 }}>
                {DESTINOS.map((d, i) => {
                    const r = prog.planetas[d.id], libre = desbloqueado(prog, i);
                    return (
                        <button key={d.id} disabled={!libre} onClick={() => onElegir(d.id)} style={{ ...caja, textAlign: 'left', color: 'white', cursor: libre ? 'pointer' : 'not-allowed', opacity: libre ? 1 : 0.45, border: i === siguiente ? `2px solid ${CIAN}` : caja.border, fontFamily: FUENTE }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.6rem' }}>{d.emoji}</span>
                                <span style={{ fontSize: '0.8rem', color: '#9fa8da' }}>Destino {i + 1}</span>
                            </div>
                            <div style={{ fontWeight: 900, fontSize: '1.1rem', margin: '4px 0 2px' }}>{d.nombre}</div>
                            <div style={{ fontSize: '0.82rem', color: '#b0bec5' }}>{d.tipoTxt}</div>
                            <div style={{ marginTop: 8, fontSize: '0.85rem' }}>
                                {r ? <><Estrellas n={r.estrellas} /> <span style={{ color: '#a5d6a7' }}>· {r.labTxt}</span></> : libre ? <span style={{ color: CIAN, fontWeight: 700 }}>▶ Explorar</span> : <span>🔒 Completa el destino anterior</span>}
                            </div>
                        </button>
                    );
                })}
            </div>
            {hechos === DESTINOS.length && <button style={{ ...boton(`linear-gradient(135deg,${ORO},#ff8f00)`, { color: '#1a1a1a' }), marginTop: 22 }} onClick={onBitacora}>🏁 ¡Misión completada! Ver el informe final</button>}
        </div>
    );
}

// ─── Reto ─────────────────────────────────────────────────────────────────────
function Reto({ reto, nivel, onFin }) {
    const avz = nivel === 'avanzado';
    const [paso, setPaso] = useState(avz && reto.formulas ? 'formula' : 'responder');
    const [formulas] = useState(() => reto.formulas ? barajar(reto.formulas) : null);
    const [formulaMal, setFormulaMal] = useState(null);
    const [valor, setValor] = useState('');
    const [fallos, setFallos] = useState(0);
    const [descartadas, setDescartadas] = useState([]);
    const [pista, setPista] = useState(false);
    const [penal, setPenal] = useState(0);
    const [aviso, setAviso] = useState('');
    const [fin, setFin] = useState(null); // { ok, puntos, dada }
    const datos = useMemo(() => avz ? barajar([...(reto.datos || []), ...(reto.distractores || [])]) : (reto.datos || []), [reto, avz]);
    const amb = AMBITOS[reto.ambito] || AMBITOS.Ciencias;
    const inputRef = useRef(null), sigRef = useRef(null);
    // foco en «Siguiente» con retraso: si no, el mismo Intro que comprueba lo pulsaría y se saltaría la explicación
    useEffect(() => { if (!fin) return; const t = setTimeout(() => sigRef.current?.focus(), 400); return () => clearTimeout(t); }, [fin]);
    useEffect(() => { if (paso === 'responder' && reto.tipo === 'num') inputRef.current?.focus(); }, [paso, reto.tipo]);

    const terminar = (ok, dada, nFallos) => {
        const base = ok ? (nFallos === 0 ? 100 : 50) : 0;
        const puntos = Math.max(0, base - penal);
        setFin({ ok, puntos, dada });
        registrarRespuesta({
            pregunta: reto.enunciado, correcta: textoCorrecta(reto), ok: ok && nFallos === 0,
            incorrectas: reto.tipo === 'opc' ? reto.opciones.filter(o => !o.ok).map(o => o.t) : [],
            repasable: reto.tipo === 'opc',
            contenido: { clave: `exploracion_${reto.ambito}`, nombre: `Misión Sistema Solar · ${reto.ambito}` },
        });
    };
    const elegirFormula = (f) => {
        if (f.ok) { setPaso('responder'); setFormulaMal(null); return; }
        sonidoIncorrecto(); setFormulaMal(f.t); setPenal(p => p + 25);
    };
    const comprobar = () => {
        const r = comprobarNumero(reto, valor);
        if (r === null) { setAviso('Escribe un número (puedes usar coma decimal).'); return; }
        setAviso('');
        if (r) { sonidoCorrecto(); terminar(true, `${valor} ${reto.unidad}`, fallos); return; }
        sonidoIncorrecto();
        if (fallos === 0) { setFallos(1); setPista(true); setAviso('No es correcto. Revisa la pista y vuelve a intentarlo.'); }
        else terminar(false, `${valor} ${reto.unidad}`, 2);
    };
    const elegirOpcion = (o) => {
        if (fin || descartadas.includes(o.t)) return;
        if (o.ok) { sonidoCorrecto(); terminar(true, o.t, fallos); return; }
        sonidoIncorrecto();
        setDescartadas(d => [...d, o.t]);
        if (fallos === 0) setFallos(1); else terminar(false, o.t, 2);
    };
    const correcta = reto.tipo === 'opc' ? reto.opciones.find(o => o.ok) : null;

    return (
        <div style={{ ...caja, borderColor: amb.color + '66' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ background: amb.color + '33', color: amb.color, padding: '4px 10px', borderRadius: 20, fontWeight: 800, fontSize: '0.82rem' }}>{amb.icono} {reto.ambito}</span>
                <span style={{ fontWeight: 800, color: '#e8eaf6' }}>{reto.titulo}</span>
            </div>
            <div style={{ fontSize: '1.05rem', lineHeight: 1.5, marginBottom: 12 }}>{reto.enunciado}</div>
            {datos.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    {datos.map(([k, v], i) => <span key={i} style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.3)', borderRadius: 8, padding: '4px 9px', fontSize: '0.85rem' }}><span style={{ color: '#80deea' }}>{k}:</span> <b>{v}</b></span>)}
                    {avz && reto.distractores?.length > 0 && <span style={{ fontSize: '0.78rem', color: '#9fa8da', alignSelf: 'center' }}>(no todos los datos hacen falta)</span>}
                </div>
            )}

            {paso === 'formula' && (
                <div>
                    <div style={{ fontWeight: 700, marginBottom: 8, color: ORO }}>🧠 Antes de calcular: ¿qué fórmula necesitas?</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 8 }}>
                        {formulas.map(f => <button key={f.t} onClick={() => elegirFormula(f)} disabled={formulaMal === f.t}
                            style={{ ...boton(formulaMal === f.t ? 'rgba(229,57,53,0.35)' : 'rgba(255,255,255,0.1)'), fontFamily: 'Consolas, monospace', fontSize: '1.05rem' }}>{f.t}</button>)}
                    </div>
                    {formulaMal && <div style={{ color: '#ffab91', marginTop: 8, fontSize: '0.9rem' }}>«{formulaMal}» no es la adecuada (−25). Piensa en las unidades: ¿qué resultado tiene que salir?</div>}
                </div>
            )}

            {paso === 'responder' && reto.tipo === 'num' && !fin && (
                <div>
                    {avz && reto.formulas && <div style={{ color: '#a5d6a7', fontSize: '0.88rem', marginBottom: 8 }}>✔ Fórmula: <code>{reto.formulas.find(f => f.ok).t}</code></div>}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <input ref={inputRef} value={valor} inputMode="decimal" onChange={e => setValor(e.target.value)} onKeyDown={e => e.key === 'Enter' && comprobar()} placeholder="Tu resultado"
                            style={{ flex: '1 1 140px', padding: '11px 12px', borderRadius: 10, border: `2px solid ${amb.color}88`, background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: '1.15rem', outline: 'none', minWidth: 0 }} />
                        <span style={{ fontWeight: 800, color: '#c5cae9' }}>{reto.unidad}</span>
                        <button onClick={comprobar} style={boton(`linear-gradient(135deg,${amb.color},${VIOLETA})`)}>Comprobar</button>
                    </div>
                    {aviso && <div style={{ color: '#ffcc80', marginTop: 8, fontSize: '0.9rem' }}>{aviso}</div>}
                    <div style={{ marginTop: 10 }}>
                        {!pista
                            ? <button onClick={() => { setPista(true); if (avz) setPenal(p => p + 25); }} style={{ ...boton('rgba(255,255,255,0.08)'), padding: '7px 12px', fontSize: '0.85rem' }}>💡 Pista{avz ? ' (−25)' : ''}</button>
                            : <div style={{ background: 'rgba(255,213,79,0.1)', border: '1px solid rgba(255,213,79,0.35)', borderRadius: 10, padding: '8px 12px', fontSize: '0.92rem' }}>💡 <b>{reto.formula}</b>{nivel === 'guiado' ? <span style={{ color: '#c5cae9' }}> · Redondear está bien: se acepta un pequeño margen.</span> : null}</div>}
                    </div>
                </div>
            )}

            {paso === 'responder' && reto.tipo === 'opc' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {reto.opciones.map((o, i) => {
                        const mal = descartadas.includes(o.t), bien = fin && o.ok;
                        return (
                            <div key={i}>
                                <button onClick={() => elegirOpcion(o)} disabled={!!fin || mal}
                                    style={{ ...boton(bien ? 'rgba(67,160,71,0.45)' : mal ? 'rgba(229,57,53,0.3)' : 'rgba(255,255,255,0.08)'), width: '100%', textAlign: 'left', fontWeight: 600, fontSize: '0.95rem', border: bien ? '2px solid #66bb6a' : '2px solid transparent', cursor: fin || mal ? 'default' : 'pointer' }}>
                                    <span style={{ opacity: 0.6, marginRight: 8 }}>{'ABCD'[i]}</span>{o.t}
                                </button>
                                {mal && o.por && <div style={{ color: '#ffab91', fontSize: '0.85rem', padding: '4px 6px 0' }}>✗ {o.por}</div>}
                            </div>
                        );
                    })}
                    {fallos === 1 && !fin && <div style={{ color: '#ffcc80', fontSize: '0.9rem' }}>Inténtalo otra vez: te queda un intento.</div>}
                </div>
            )}

            {fin && (
                <div style={{ marginTop: 12, borderRadius: 12, padding: '12px 14px', background: fin.ok ? 'rgba(67,160,71,0.18)' : 'rgba(229,57,53,0.15)', border: `1px solid ${fin.ok ? '#66bb6a' : '#ef5350'}` }}>
                    <div style={{ fontWeight: 900, fontSize: '1.05rem', marginBottom: 6 }}>{fin.ok ? `✅ ¡Correcto! +${fin.puntos} créditos` : '❌ Esta vez no'}</div>
                    {reto.tipo === 'num' && <div style={{ fontSize: '0.92rem', lineHeight: 1.5 }}><b>Solución:</b> {reto.pasos}</div>}
                    {reto.tipo === 'opc' && correcta && <div style={{ fontSize: '0.92rem', lineHeight: 1.5 }}>{!fin.ok && <><b>Correcta:</b> {correcta.t}. </>}{correcta.por}</div>}
                    {reto.nota && <div style={{ fontSize: '0.85rem', color: '#b3e5fc', marginTop: 6 }}>🔭 {reto.nota}</div>}
                    <button ref={sigRef} onClick={() => onFin({ ok: fin.ok, puntos: fin.puntos, primera: fin.ok && fallos === 0, dada: fin.dada })} style={{ ...boton(`linear-gradient(135deg,${CIAN},#0091ea)`), marginTop: 10 }}>Siguiente ▶</button>
                </div>
            )}
        </div>
    );
}

// ─── Ficha de campo ───────────────────────────────────────────────────────────
function datosFicha(d) {
    const I = irradiancia(d);
    const dia = d.diaSolarH >= 48 ? `${fmt(d.diaSolarH / 24, 1)} días terrestres` : `${fmt(d.diaSolarH, 1)} h`;
    return [
        ['Tipo', d.tipoTxt],
        ['Radio', `${fmt(d.radioKm, 0)} km (${fmt(d.radioKm / R_TIERRA, 2)} × Tierra)`],
        ['Gravedad', `${fmt(d.gravedad)} m/s² (${fmt(d.gravedad / G_TIERRA, 2)} × Tierra)`],
        ['Día solar', dia + (Math.abs(d.rotacionH - d.diaSolarH) > 5 ? ` · rotación ${fmt(d.rotacionH / 24, 1)} días` : '')],
        ['Año', d.anioTxt || (d.anioDias >= 365 ? `${fmt(d.anioDias / 365.25, 2)} años terrestres` : `${fmt(d.anioDias, 1)} días terrestres`)],
        ['Distancia al Sol', `${fmt(d.ua, 2)} UA (${fmt(d.ua * 149.6, 1)} millones de km)`],
        ['Luz solar', `${fmt(I, I < 10 ? 1 : 0)} W/m² (${fmt(I / IRRADIANCIA_TIERRA * 100, I < 10 ? 2 : 0)} % de la Tierra)`],
        ['Temperatura', d.temp],
        ['Atmósfera', `${d.atmosfera} · ${d.presion}`],
        ['Lunas', String(d.lunas)],
    ];
}
function FichaCampo({ d, resumen, onVolver }) {
    return (
        <div style={{ ...caja, borderColor: ORO + '88' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.4rem' }}>{d.emoji}</div>
                <div style={{ fontWeight: 900, fontSize: '1.4rem' }}>Ficha de campo: {d.nombre}</div>
                {resumen && <div style={{ margin: '6px 0' }}><Estrellas n={resumen.estrellas} tam="1.4rem" /> <span style={{ color: ORO, fontWeight: 800 }}>+{resumen.puntos} créditos</span> · {resumen.aciertos}/{resumen.intentos} retos</div>}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', marginTop: 8 }}>
                <tbody>
                    {datosFicha(d).map(([k, v]) => <tr key={k} style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}><td style={{ padding: '6px 8px 6px 0', color: '#80deea', whiteSpace: 'nowrap', verticalAlign: 'top' }}>{k}</td><td style={{ padding: '6px 0' }}>{v}</td></tr>)}
                    <tr style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}><td style={{ padding: '6px 8px 6px 0', color: '#a5d6a7' }}>Laboratorio</td><td style={{ padding: '6px 0', fontWeight: 700 }}>🏗️ {d.laboratorio.labTxt}</td></tr>
                </tbody>
            </table>
            <div style={{ marginTop: 10, fontSize: '0.9rem', color: '#e1bee7', lineHeight: 1.5 }}>✨ {d.curiosidad}</div>
            {onVolver && <div style={{ textAlign: 'center', marginTop: 14 }}><button onClick={onVolver} style={boton(`linear-gradient(135deg,${ORO},#ff8f00)`, { color: '#1a1a1a' })}>🗺️ Volver al mapa: ruta abierta</button></div>}
        </div>
    );
}

// ─── Misión en un destino ─────────────────────────────────────────────────────
function Mision({ destino: d, prog, onCompletar, onSalir }) {
    const estrecho = useEstrecho();
    const [retos] = useState(() => generarRetos(d, { nivel: prog.nivel, duracion: prog.duracion }));
    const [idx, setIdx] = useState(0);
    const [resultados, setResultados] = useState([]);
    const [pausaFase, setPausaFase] = useState(null); // fase recién completada
    const [resumen, setResumen] = useState(null);
    const [despegando, setDespegando] = useState(true); // secuencia de despegue desde la Tierra al empezar
    const lienzo = useRef(null), escena = useRef(null);
    const reto = retos[idx];
    const fase = resumen ? 3 : reto.fase;

    useEffect(() => {
        if (despegando) return;
        let e = null;
        try { e = crearEscena(lienzo.current); escena.current = e; e.setDestino(d); } catch (err) { console.warn('Escena 3D no disponible', err); }
        return () => { e?.destruir(); escena.current = null; };
    }, [d, despegando]);
    useEffect(() => {
        const e = escena.current; if (!e) return;
        // con «¡Laboratorio instalado!» (pausaFase 2) se sigue viendo la base, ya completa
        const modo = resumen || (fase === 3 && !pausaFase) ? 'ficha' : fase === 2 || pausaFase ? 'base' : 'viaje';
        e.setModo(modo);
        const totalF2 = retos.filter(r => r.fase === 2).length;
        const hechosF2 = resultados.filter((r, i) => retos[i].fase === 2 && r.ok).length;
        e.setProgreso(!totalF2 || pausaFase === 2 ? 1 : pausaFase === 1 ? 0.15 : hechosF2 / totalF2 + 0.15);
    }, [fase, pausaFase, resultados, resumen, retos, despegando]);

    const alTerminarReto = (r) => {
        const nuevos = [...resultados, { ...r, reto }];
        setResultados(nuevos);
        if (idx + 1 >= retos.length) {
            const puntos = nuevos.reduce((s, x) => s + x.puntos, 0);
            const aciertos = nuevos.filter(x => x.ok).length;
            const res = { puntos, aciertos, intentos: nuevos.length, estrellas: estrellasDe(puntos, nuevos.length * 100) };
            sonidoFinal();
            setResumen(res);
            return;
        }
        if (retos[idx + 1].fase !== reto.fase) setPausaFase(reto.fase);
        setIdx(idx + 1);
    };
    const completar = () => onCompletar(d, resumen, resultados);

    if (despegando) return <Despegue destino={d.id === 'Luna' ? 'la Luna' : d.nombre} onFin={() => setDespegando(false)} />;
    const faseInfo = FASES[(pausaFase || fase) - 1];
    const ganados = resultados.reduce((s, x) => s + x.puntos, 0);
    return (
        <div style={{ ...fondo, height: '100vh', minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'rgba(0,0,0,0.35)', borderBottom: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap' }}>
                <button onClick={() => { if (resumen || window.confirm('¿Salir al mapa? Perderás el progreso de este destino.')) onSalir(); }} style={{ ...boton('rgba(255,255,255,0.1)'), padding: '6px 12px', fontSize: '0.85rem' }}>← Mapa</button>
                <div style={{ fontWeight: 900, fontSize: '1.1rem' }}>{d.emoji} {d.nombre}</div>
                <div style={{ display: 'flex', gap: 6, flex: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {FASES.map(f => {
                        const activa = f.n === (resumen ? 3 : (pausaFase ? pausaFase : fase)), hecha = resumen || f.n < fase || (pausaFase && f.n <= pausaFase);
                        return <span key={f.n} style={{ padding: '4px 10px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700, background: activa ? VIOLETA : hecha ? 'rgba(102,187,106,0.3)' : 'rgba(255,255,255,0.08)', border: activa ? `1px solid ${CIAN}` : '1px solid transparent' }}>{hecha && !activa ? '✓' : f.icono} {estrecho ? f.n : `${f.n}. ${f.nombre}`}</span>;
                    })}
                </div>
                <span style={{ color: ORO, fontWeight: 800 }}>💠 {ganados}</span>
            </div>
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: estrecho ? 'column' : 'row' }}>
                <div style={{ position: 'relative', flex: estrecho ? '0 0 36vh' : '1 1 55%', minHeight: 0, background: '#000' }}>
                    <div ref={lienzo} style={{ position: 'absolute', inset: 0 }} />
                    <div style={{ position: 'absolute', left: 10, bottom: 10, background: 'rgba(0,0,0,0.55)', borderRadius: 10, padding: '6px 10px', fontSize: '0.8rem', color: '#cfd8dc', pointerEvents: 'none' }}>
                        {faseInfo.icono} {faseInfo.nombre} · arrastra para girar la cámara
                    </div>
                </div>
                <div style={{ flex: estrecho ? '1 1 auto' : '0 0 min(520px, 45%)', overflowY: 'auto', padding: 14, boxSizing: 'border-box' }}>
                    {resumen ? (
                        <FichaCampo d={d} resumen={resumen} onVolver={completar} />
                    ) : pausaFase ? (
                        <div style={{ ...caja, textAlign: 'center', borderColor: CIAN + '88' }}>
                            <div style={{ fontSize: '2.6rem' }}>{pausaFase === 1 ? '🛬' : '🏗️'}</div>
                            <div style={{ fontWeight: 900, fontSize: '1.3rem', margin: '6px 0' }}>{pausaFase === 1 ? `¡Has llegado a ${d.luna && d.laboratorio.lab === 'luna' ? `${d.luna} (luna de ${d.corto})` : d.corto}!` : '¡Laboratorio instalado!'}</div>
                            <p style={{ color: '#c5cae9', lineHeight: 1.5 }}>
                                {pausaFase === 1
                                    ? 'Fase 2: decide cómo obtener energía y alimentos, cómo afrontar la gravedad y dónde instalar el laboratorio. Cada acierto añade una pieza a la base.'
                                    : `Fase 3: completa los datos que faltan en la ficha de campo de ${d.corto} para abrir la ruta al siguiente destino.`}
                            </p>
                            <button onClick={() => setPausaFase(null)} style={boton(`linear-gradient(135deg,${VIOLETA},#4a00e0)`)}>Continuar ▶</button>
                        </div>
                    ) : (
                        <>
                            <div style={{ fontSize: '0.85rem', color: '#9fa8da', marginBottom: 8 }}>{FASES[fase - 1].icono} Fase {fase} · reto {idx + 1} de {retos.length}</div>
                            <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, marginBottom: 12, overflow: 'hidden' }}><div style={{ width: `${(idx / retos.length) * 100}%`, height: '100%', background: `linear-gradient(90deg,${CIAN},${VIOLETA})`, transition: 'width .4s' }} /></div>
                            <Reto key={`${d.id}_${idx}`} reto={reto} nivel={prog.nivel} onFin={alTerminarReto} />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Enviar al profesor ───────────────────────────────────────────────────────
function ModalEnviarProfe({ prog, onClose }) {
    const [nombre, setNombre] = useState(prog.nombre || '');
    const [curso, setCurso] = useState('');
    const [codigo, setCodigo] = useState('');
    const [estado, setEstado] = useState({ enviando: false, enviado: false, error: '' });
    const enviar = async () => {
        const v = validarNombre(nombre.trim()); if (!nombre.trim() || !v.ok) { setEstado(s => ({ ...s, error: v.mensaje || 'Escribe tu nombre.' })); return; }
        const code = codigo.trim().toUpperCase(); if (!code) { setEstado(s => ({ ...s, error: 'Escribe el código del profesor.' })); return; }
        setEstado({ enviando: true, enviado: false, error: '' });
        try {
            const c = await getDoc(doc(db, 'codigos_profesor', code));
            if (!c.exists()) { setEstado({ enviando: false, enviado: false, error: 'Código no encontrado.' }); return; }
            const pr = prog.preguntas || [];
            const aciertos = pr.filter(p => p.ok).length;
            const planetas = DESTINOS.filter(d => prog.planetas[d.id]).map(d => `${d.corto} ${'⭐'.repeat(prog.planetas[d.id].estrellas)} (${prog.planetas[d.id].labTxt})`);
            const jugador = {
                nombre: nombre.trim(), curso: curso.trim(), aciertos, intentos: pr.length, porcentaje: pr.length ? Math.round(aciertos / pr.length * 100) : 0,
                puntos: prog.creditos, destinos: planetas.length, planetas, debate: String(prog.debate || '').slice(0, 1500),
                preguntas: pr.slice(-120).map(p => ({ enunciado: `[${p.destino} · ${p.ambito}] ${p.enunciado}`.slice(0, 260), dada: String(p.dada || '').slice(0, 160), correcta: String(p.correcta || '').slice(0, 160), ok: !!p.ok })),
            };
            await addDoc(collection(db, 'informes_juegos'), {
                tipo: 'EXPLORACION_ESPACIAL', modalidad: `${prog.nivel === 'avanzado' ? 'Misión avanzada' : 'Guiado'} · ${prog.duracion === 'completa' ? 'completa' : 'rápida'} · ${planetas.length}/${DESTINOS.length} destinos`,
                fecha: new Date(), recursoId: 'exploracion', recursoTitulo: 'Misión Sistema Solar', hoja: 'General', codigoProfesor: code, jugadores: [jugador],
            });
            guardarRegistroLocal('EXPLORACION_ESPACIAL', { titulo: 'Misión Sistema Solar', aciertos, intentos: pr.length, nombre: jugador.nombre, curso: jugador.curso, via: 'profesor' });
            setEstado({ enviando: false, enviado: true, error: '' });
        } catch (e) { setEstado({ enviando: false, enviado: false, error: 'Error: ' + e.message }); }
    };
    const inp = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 14 }}>
            <div style={{ background: '#0d1030', border: `1px solid ${VIOLETA}`, borderRadius: 20, width: '100%', maxWidth: 380, padding: '22px 24px', color: 'white', fontFamily: FUENTE }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <h3 style={{ margin: 0, color: CIAN }}>📤 Enviar al profesor</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                </div>
                {estado.enviado ? (
                    <div style={{ textAlign: 'center', padding: '14px 0' }}><div style={{ fontSize: '3rem' }}>✅</div><div style={{ color: '#69f0ae', fontWeight: 700 }}>¡Bitácora enviada!</div>
                        <button onClick={onClose} style={{ ...boton('rgba(255,255,255,0.12)'), marginTop: 14 }}>Cerrar</button></div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre y apellido" style={inp} />
                        <input value={curso} onChange={e => setCurso(e.target.value)} placeholder="Curso (ej. 2º ESO B)" style={inp} />
                        <input value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())} placeholder="Código del profesor" style={{ ...inp, letterSpacing: 2, fontWeight: 700 }} />
                        {estado.error && <div style={{ color: '#ff8a80', fontSize: '0.82rem' }}>⚠ {estado.error}</div>}
                        <button onClick={enviar} disabled={estado.enviando} style={boton(estado.enviando ? '#555' : `linear-gradient(135deg,${VIOLETA},#4a00e0)`)}>{estado.enviando ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Bitácora / informe final ─────────────────────────────────────────────────
function Bitacora({ prog, setProg, onMapa, onNueva }) {
    const [modal, setModal] = useState(false);
    const [abierta, setAbierta] = useState(null);
    const hechos = DESTINOS.filter(d => prog.planetas[d.id]);
    const final = hechos.length === DESTINOS.length;
    const porAmbito = useMemo(() => {
        const m = {};
        (prog.preguntas || []).forEach(p => { const a = m[p.ambito] || (m[p.ambito] = { ok: 0, tot: 0 }); a.tot++; if (p.ok) a.ok++; });
        return Object.entries(m);
    }, [prog.preguntas]);
    const pr = prog.preguntas || [];
    return (
        <div style={{ ...fondo, padding: '18px 14px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', maxWidth: 860, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button onClick={onMapa} style={{ ...boton('rgba(255,255,255,0.1)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Mapa</button>
                <span style={{ color: ORO, fontWeight: 800 }}>💠 {fmt(prog.creditos, 0)} créditos</span>
            </div>
            <div style={{ fontSize: '3rem', marginTop: 6 }}>{final ? '🏆' : '📒'}</div>
            <h1 style={{ margin: '4px 0 4px', fontSize: '1.9rem', fontWeight: 900, textAlign: 'center' }}>{final ? '¡Misión completada!' : 'Bitácora del programa espacial'}</h1>
            <div style={{ color: '#c5cae9', marginBottom: 16 }}>{prog.nombre ? `Comandante ${prog.nombre} · ` : ''}{hechos.length}/{DESTINOS.length} destinos · {pr.filter(p => p.ok).length}/{pr.length} retos superados</div>

            {porAmbito.length > 0 && (
                <div style={{ ...caja, width: '100%', maxWidth: 860, marginBottom: 14 }}>
                    <div style={{ fontWeight: 800, marginBottom: 10 }}>📊 Por ámbitos</div>
                    {porAmbito.map(([a, v]) => {
                        const amb = AMBITOS[a] || AMBITOS.Ciencias, pct = Math.round(v.ok / v.tot * 100);
                        return (
                            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0', fontSize: '0.9rem' }}>
                                <span style={{ width: 130 }}>{amb.icono} {a}</span>
                                <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 5, overflow: 'hidden' }}><div style={{ width: `${pct}%`, height: '100%', background: amb.color }} /></div>
                                <span style={{ width: 70, textAlign: 'right' }}>{v.ok}/{v.tot}</span>
                            </div>
                        );
                    })}
                </div>
            )}

            <div style={{ width: '100%', maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {hechos.length === 0 && <div style={{ ...caja, textAlign: 'center', color: '#c5cae9' }}>Aún no has explorado ningún destino. ¡Vuelve al mapa y despega!</div>}
                {hechos.map(d => {
                    const r = prog.planetas[d.id];
                    return (
                        <div key={d.id}>
                            <button onClick={() => setAbierta(abierta === d.id ? null : d.id)} style={{ ...caja, width: '100%', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', fontFamily: FUENTE }}>
                                <span style={{ fontSize: '1.8rem' }}>{d.emoji}</span>
                                <span style={{ flex: 1 }}><b>{d.nombre}</b><br /><span style={{ fontSize: '0.85rem', color: '#a5d6a7' }}>🏗️ {r.labTxt} · {r.aciertos}/{r.intentos} retos</span></span>
                                <Estrellas n={r.estrellas} />
                                <span style={{ color: '#9fa8da' }}>{abierta === d.id ? '▲' : '▼'}</span>
                            </button>
                            {abierta === d.id && <div style={{ marginTop: 8 }}><FichaCampo d={d} /></div>}
                        </div>
                    );
                })}
            </div>

            {hechos.length > 0 && (
                <div style={{ ...caja, width: '100%', maxWidth: 860, marginTop: 14 }}>
                    <div style={{ fontWeight: 800, marginBottom: 6 }}>🎙️ Debate en clase</div>
                    <div style={{ color: '#c5cae9', fontSize: '0.9rem', marginBottom: 8 }}>¿Qué laboratorio fue el más difícil de instalar y por qué? Defiende tu respuesta con datos (gravedad, luz, temperatura, atmósfera…).</div>
                    <textarea value={prog.debate || ''} onChange={e => setProg(p => ({ ...p, debate: e.target.value.slice(0, 1500) }))} rows={4} placeholder="El más difícil fue… porque…"
                        style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: '0.95rem', fontFamily: FUENTE, resize: 'vertical' }} />
                </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 18 }}>
                {pr.length > 0 && <button style={boton(`linear-gradient(135deg,${VIOLETA},#4a00e0)`)} onClick={() => setModal(true)}>📤 Enviar al profesor</button>}
                <button style={boton(`linear-gradient(135deg,${CIAN},#0091ea)`)} onClick={onMapa}>🗺️ Mapa</button>
                {final && <button style={boton('rgba(255,255,255,0.12)')} onClick={onNueva}>🚀 Nueva misión</button>}
            </div>
            {modal && <ModalEnviarProfe prog={prog} onClose={() => setModal(false)} />}
        </div>
    );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function ExploracionEspacial({ alTerminar }) {
    const [prog, setProg] = useState(leerProgreso);
    const [pantalla, setPantalla] = useState('menu');
    const [destinoId, setDestinoId] = useState(null);
    useEffect(() => { guardarProgreso(prog); }, [prog]);
    useEffect(() => { window.scrollTo(0, 0); }, [pantalla]);

    const salir = () => { if (alTerminar) alTerminar(); else window.history.back(); };
    const completar = (d, res, resultados) => {
        const preguntas = resultados.map(x => ({ destino: d.corto, ambito: x.reto.ambito, enunciado: x.reto.enunciado, dada: x.dada, correcta: textoCorrecta(x.reto), ok: x.ok }));
        setProg(p => {
            const ant = p.planetas[d.id];
            const mejor = !ant || res.puntos >= (ant.puntos || 0);
            return {
                ...p,
                creditos: p.creditos + res.puntos,
                planetas: mejor ? { ...p.planetas, [d.id]: { ...res, labTxt: d.laboratorio.labTxt, fecha: Date.now() } } : p.planetas,
                preguntas: [...(p.preguntas || []).filter(q => !(mejor && q.destino === d.corto)), ...(mejor ? preguntas : [])].slice(-200),
            };
        });
        guardarRegistroLocal('EXPLORACION_ESPACIAL', { titulo: `Misión Sistema Solar · ${d.corto}`, aciertos: res.aciertos, intentos: res.intentos, via: 'juego' });
        setPantalla(Object.keys(prog.planetas).length + (prog.planetas[d.id] ? 0 : 1) >= DESTINOS.length ? 'bitacora' : 'mapa');
    };

    if (pantalla === 'ficha') return <Suspense fallback={<div style={fondo} />}><FichaExploracion onVolver={() => setPantalla('menu')} textoVolver="← Misión Sistema Solar" /></Suspense>;
    if (pantalla === 'menu') return (
        <Menu prog={prog} setProg={setProg} onSalir={salir} onFicha={() => setPantalla('ficha')}
            onContinuar={() => { despertarAudio(); setPantalla('mapa'); }}
            onEmpezar={() => { despertarAudio(); setProg(p => ({ ...PROGRESO_VACIO, nivel: p.nivel, duracion: p.duracion, abierto: p.abierto, nombre: p.nombre })); setPantalla('mapa'); }} />
    );
    if (pantalla === 'mision' && destinoId) return <Mision key={destinoId} destino={destinoPorId(destinoId)} prog={prog} onCompletar={completar} onSalir={() => setPantalla('mapa')} />;
    if (pantalla === 'bitacora') return <Bitacora prog={prog} setProg={setProg} onMapa={() => setPantalla('mapa')} onNueva={() => setPantalla('menu')} />;
    return <Mapa prog={prog} onElegir={(id) => { setDestinoId(id); setPantalla('mision'); }} onBitacora={() => setPantalla('bitacora')} onMenu={() => setPantalla('menu')} />;
}
