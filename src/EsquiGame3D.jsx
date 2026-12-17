import React, { useState, useEffect, useRef } from 'react';
import { db } from './firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { validarNombre } from './utils/filtroNombres';
import { guardarRegistroLocal } from './utils/registrosLocales';
import { registrarPreguntaRecurso } from './utils/progreso';
import { sonidoCorrecto, sonidoIncorrecto, sonidoFinal } from './utils/sonidosFeedback';
import { categoriasDeRecurso, barajar } from './utils/normalizarPreguntas';
import { conRecursosPikt } from './bancoPreguntas/recursosPikt';
import HojasRecurso, { filtrarHojas, textoHojas } from './components/HojasRecurso';
import { ValoracionRecurso, OrdenRecursos, ordenarRecursos } from './components/ValoracionRecurso';
import { contarJugada } from './utils/valoracionRecursos';
import { crearDescenso, COLORES_JUGADOR } from './esqui/motorEsqui';
import { crearSalaMandos } from './esqui/conexionMandos';
import { useMandosOvni, ElegirPiloto, PilotoEnJuego } from './ovniMandos.jsx';
import ChipAntena from './mandos/ChipAntena.jsx';
import { BotonTutorialMandos } from './mandos/TutorialMandos.jsx';
import { dueloMando, finDuelosMandos } from './mandos/mandosMicrobit.js';
import { ESTACIONES_REALES } from './esqui/estacionesReales';
import { CATEGORIAS, DIFICULTADES, preguntasDelBanco, contarBanco, preguntasDeRecursoEsqui, leerCuestionario, aSoloElegir, comprobar, EJEMPLO_JSON } from './esqui/preguntasEsqui';

// ─── Slalom 3D ────────────────────────────────────────────────────────────────
// Descenso entre puertas rojas y azules con rampas de salto; en algunas puertas (❓), una pregunta en cámara lenta.
// Acierto = sigue sin perder velocidad, puntos y combo · fallo o tiempo agotado = caída. 1-4 jugadores:
// pantalla partida (ordenador) o por turnos con fantasma (móvil).
const FUENTE = "'Segoe UI', system-ui, sans-serif";
const HIELO = '#4fc3f7', ROJO = '#ef5350';
const COLORES_OPCION = ['#e53935', '#1e88e5', '#43a047', '#f9a825'];
const LS_CFG = 'pikt_esqui_cfg', LS_JSON = 'pikt_esqui_json', LS_REC = 'pikt_esqui_records';
const leerLS = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? def; } catch { return def; } };
const fondo = { minHeight: '100vh', background: 'linear-gradient(165deg,#081627 0%,#0f3256 48%,#3a7db5 100%)', color: 'white', fontFamily: FUENTE };
const titulo = { fontSize: '2.1rem', fontWeight: 900, margin: '0 0 6px', color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.4)' };
const boton = (bg) => ({ padding: '12px 22px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '1rem', color: 'white', background: bg, fontFamily: FUENTE });
const fmtT = (s) => { if (s == null) return '—'; const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? '0' : ''}${r.toFixed(2)}`; };
const esTelefono = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 600;
const esTactil = () => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
const SOLO_ESQUIAR = { id: 'solo', titulo: '⛷️ Solo esquiar (sin preguntas)', temas: 'Puertas y crono', soloEsquiar: true, hojas: [] };

// Teclas de respuesta por jugador (pantalla partida) y su etiqueta
const TECLAS_RESP = [['Digit1', 'Digit2', 'Digit3', 'Digit4'], ['Digit7', 'Digit8', 'Digit9', 'Digit0'], ['KeyU', 'KeyI', 'KeyO', 'KeyP'], ['Numpad1', 'Numpad2', 'Numpad3', 'Numpad0']];
const LETRAS_MANDO = ['A', 'B', 'C', 'D'];
const ETIQ_RESP = [['1', '2', '3', '4'], ['7', '8', '9', '0'], ['U', 'I', 'O', 'P'], ['N1', 'N2', 'N3', 'N0']];
const TECLAS_MOV = ['A / D · W agacharse · S frenar', '← / → · ↑ agacharse · ↓ frenar', 'J / L · I agacharse · K frenar', 'Num 4 / 6 · Num 8 agacharse · Num 5 frenar'];

// ═══════════════════════════ ELEGIR PREGUNTAS ══════════════════════════════
function Chip({ activo, onClick, children, color = HIELO }) {
    return <button onClick={onClick} style={{ padding: '9px 15px', borderRadius: 999, border: `2px solid ${activo ? color : 'rgba(255,255,255,0.18)'}`, background: activo ? `${color}33` : 'rgba(255,255,255,0.06)', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: FUENTE, fontSize: '0.92rem' }}>{children}</button>;
}

function PantallaPrevia({ onElegir, onSalir }) {
    const cfg = leerLS(LS_CFG, {});
    const [pestana, setPestana] = useState(cfg.pestana || 'banco');
    const [cats, setCats] = useState(cfg.cats || Object.keys(CATEGORIAS));
    const [difs, setDifs] = useState(cfg.difs || [1, 2]);
    const [recursos, setRecursos] = useState(null);
    const [sel, setSel] = useState(null);
    const [filtro, setFiltro] = useState('');
    const [orden, setOrden] = useState('jugados');
    const [json, setJson] = useState(() => localStorage.getItem(LS_JSON) || '');
    const leido = json.trim() ? leerCuestionario(json) : null;
    useEffect(() => { try { localStorage.setItem(LS_CFG, JSON.stringify({ ...leerLS(LS_CFG, {}), pestana, cats, difs })); } catch { /* */ } }, [pestana, cats, difs]);
    useEffect(() => {
        if (pestana !== 'recursos' || recursos) return;
        (async () => {
            try {
                const snap = await getDocs(query(collection(db, 'resources'), where('tipoJuego', '==', 'CAZABURBUJAS'), where('isPrivate', '==', false)));
                setRecursos(await conRecursosPikt(snap.docs.map(d => ({ id: d.id, ...d.data() })), 'CAZABURBUJAS'));
            } catch (e) { console.error('Esquí:', e); setRecursos([]); }
        })();
    }, [pestana, recursos]);
    const alternar = (lista, set, v) => set(lista.includes(v) ? lista.filter(x => x !== v) : [...lista, v]);
    const nBanco = cats.reduce((s, c) => s + contarBanco(c, difs), 0);
    const filtrados = (recursos || []).filter(r => !filtro || `${r.titulo} ${r.temas || ''} ${r.ciclo || ''}`.toLowerCase().includes(filtro.toLowerCase()));
    const cargarArchivo = (ev) => {
        const f = ev.target.files?.[0]; if (!f) return;
        const lector = new FileReader(); lector.onload = () => { setJson(String(lector.result || '')); try { localStorage.setItem(LS_JSON, String(lector.result || '')); } catch { /* */ } }; lector.readAsText(f);
    };
    const descargarEjemplo = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([EJEMPLO_JSON], { type: 'application/json' })); a.download = 'cuestionario-slalom.json'; a.click(); };
    const caja = { width: '100%', maxWidth: 900, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: '16px 18px', boxSizing: 'border-box' };
    const h4 = { margin: '4px 0 10px', color: HIELO, fontSize: '0.82rem', letterSpacing: 1, textTransform: 'uppercase' };
    return (
        <div style={{ ...fondo, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 16px 40px' }}>
            <div style={{ width: '100%', maxWidth: 900, display: 'flex' }}><button onClick={onSalir} style={{ ...boton('rgba(255,255,255,0.12)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Salir</button></div>
            <div style={{ fontSize: '3.2rem' }}>⛷️</div>
            <h1 style={titulo}>Slalom 3D</h1>
            <p style={{ color: '#cfe3f7', margin: '0 0 18px', textAlign: 'center', maxWidth: 640, lineHeight: 1.5 }}>Baja la pista pasando entre las <b style={{ color: '#ff8a80' }}>puertas rojas</b> y <b style={{ color: '#82b1ff' }}>azules</b>. En las puertas con ❓ salta una pregunta a cámara lenta: <b>acierta</b> para seguir bajando sin perder velocidad o <b>fallarás… y a la nieve</b>. ¡Y aprovecha las rampas para volar!</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 14 }}>
                <Chip activo={pestana === 'banco'} onClick={() => setPestana('banco')}>🎿 Preguntas del juego</Chip>
                <Chip activo={pestana === 'recursos'} onClick={() => setPestana('recursos')}>📚 Recursos de profes y PiKT</Chip>
                <Chip activo={pestana === 'json'} onClick={() => setPestana('json')}>📋 Mi cuestionario (JSON)</Chip>
                <Chip activo={false} onClick={() => onElegir({ tipo: 'solo', titulo: SOLO_ESQUIAR.titulo, preguntas: [] })}>⛷️ Solo esquiar</Chip>
            </div>

            {pestana === 'banco' && (
                <div style={caja}>
                    <div style={h4}>Categorías</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {Object.entries(CATEGORIAS).map(([k, c]) => <Chip key={k} activo={cats.includes(k)} color={c.color} onClick={() => alternar(cats, setCats, k)}>{c.emoji} {c.nombre}</Chip>)}
                    </div>
                    <div style={{ ...h4, marginTop: 16 }}>Dificultad</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {Object.entries(DIFICULTADES).map(([d, t]) => <Chip key={d} activo={difs.includes(Number(d))} onClick={() => alternar(difs, setDifs, Number(d))}>{['🟢', '🟡', '🔴'][d - 1]} {t}</Chip>)}
                    </div>
                    <p style={{ color: '#b3cde6', fontSize: '0.85rem', margin: '14px 0 4px', lineHeight: 1.5 }}>Opción múltiple (2-4 respuestas), verdadero/falso, respuesta corta, numéricas y preguntas con imagen (banderas, figuras, fracciones, relojes). El cálculo mental se genera sin fin.</p>
                    <div style={{ textAlign: 'center', marginTop: 12 }}>
                        <button disabled={!cats.length || !difs.length} style={{ ...boton(cats.length && difs.length ? `linear-gradient(135deg,${HIELO},#0277bd)` : '#555'), fontSize: '1.05rem' }}
                            onClick={() => onElegir({ tipo: 'banco', titulo: `Slalom · ${cats.map(c => CATEGORIAS[c].nombre).join(', ')}`, cats, difs, preguntas: preguntasDelBanco({ categorias: cats, dificultades: difs, cuantas: 40 }) })}>
                            ⛷️ Continuar {Number.isFinite(nBanco) ? `(${nBanco} preguntas)` : ''}
                        </button>
                    </div>
                </div>
            )}

            {pestana === 'recursos' && (<>
                <input value={filtro} onChange={e => setFiltro(e.target.value)} placeholder="🔎 Buscar recurso, tema o curso…" style={{ width: '100%', maxWidth: 900, padding: '11px 14px', borderRadius: 12, border: '1.5px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: 'white', fontSize: '0.95rem', marginBottom: 14, boxSizing: 'border-box' }} />
                <OrdenRecursos valor={orden} onChange={setOrden} oscuro color={HIELO} style={{ width: '100%', maxWidth: 900, marginBottom: 14 }} />
                {!recursos ? <p style={{ color: '#cfe3f7' }}>Cargando recursos…</p> : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))', gap: 12, width: '100%', maxWidth: 900 }}>
                        {ordenarRecursos(filtrados, orden).map(r => (
                            <div key={r.id} onClick={() => setSel(r)} style={{ background: sel?.id === r.id ? 'rgba(79,195,247,0.25)' : 'rgba(255,255,255,0.08)', border: `2px solid ${sel?.id === r.id ? HIELO : 'rgba(255,255,255,0.12)'}`, borderRadius: 14, padding: '14px 16px', cursor: 'pointer' }}>
                                <div style={{ fontWeight: 700, marginBottom: 4 }}>{r.esPikt ? 'π ' : '📚 '}{r.titulo}</div>
                                <div style={{ color: '#cfe3f7', fontSize: '0.78rem' }}>{r.temas || r.profesorNombre || ''}{r.ciclo ? ` · ${r.ciclo}` : ''}</div>
                                <div style={{ color: '#cfe3f7', fontSize: '0.78rem' }}>{r.hojas?.length || 1} hoja(s)</div>
                                <ValoracionRecurso r={r} oscuro style={{ marginTop: 6 }} />
                            </div>
                        ))}
                    </div>
                )}
                {sel && (
                    <div style={{ width: '100%', maxWidth: 900, marginTop: 18 }}>
                        <HojasRecurso key={sel.id} recurso={sel} color={HIELO} colores={COLORES_OPCION} textoContinuar="⛷️ Continuar"
                            onElegir={(h) => { contarJugada(sel); onElegir({ tipo: 'recurso', titulo: sel.titulo, recurso: sel, hoja: h, preguntas: preguntasDeRecursoEsqui(filtrarHojas(categoriasDeRecurso(sel), h)) }); }} />
                    </div>
                )}
            </>)}

            {pestana === 'json' && (
                <div style={caja}>
                    <div style={h4}>Pega tu cuestionario o carga un archivo .json</div>
                    <textarea value={json} onChange={e => { setJson(e.target.value); try { localStorage.setItem(LS_JSON, e.target.value); } catch { /* */ } }} spellCheck={false}
                        placeholder={'{ "titulo": "…", "preguntas": [ { "tipo": "opciones", "enunciado": "…", "opciones": ["…", "…"], "correcta": 0 } ] }'}
                        style={{ width: '100%', minHeight: 200, borderRadius: 12, border: '1.5px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.25)', color: '#e3f2fd', fontFamily: 'Consolas, monospace', fontSize: '0.82rem', padding: 12, boxSizing: 'border-box' }} />
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                        <label style={{ ...boton('rgba(255,255,255,0.12)'), padding: '9px 14px', fontSize: '0.88rem' }}>📂 Cargar archivo<input type="file" accept=".json,application/json" onChange={cargarArchivo} style={{ display: 'none' }} /></label>
                        <button style={{ ...boton('rgba(255,255,255,0.12)'), padding: '9px 14px', fontSize: '0.88rem' }} onClick={descargarEjemplo}>⬇️ Descargar ejemplo</button>
                        <button style={{ ...boton('rgba(255,255,255,0.12)'), padding: '9px 14px', fontSize: '0.88rem' }} onClick={() => setJson(EJEMPLO_JSON)}>✍️ Usar el ejemplo</button>
                    </div>
                    <div style={{ color: '#b3cde6', fontSize: '0.82rem', lineHeight: 1.6, marginTop: 10 }}>
                        Tipos: <code>opciones</code> (2-4 respuestas, <code>correcta</code> = índice) · <code>vf</code> (<code>correcta</code>: true/false) · <code>corta</code> (<code>respuestas</code>: lista de válidas) · <code>numero</code> (<code>correcta</code> + <code>tolerancia</code>). Opcionales: <code>imagen</code>, <code>audio</code> (URL), <code>explicacion</code>, <code>categoria</code>, <code>dificultad</code> 1-3.
                    </div>
                    {leido && (
                        <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 12, background: leido.preguntas.length ? 'rgba(67,160,71,0.18)' : 'rgba(229,57,53,0.18)' }}>
                            {leido.preguntas.length ? <b>✅ «{leido.titulo}»: {leido.preguntas.length} preguntas válidas</b> : <b>⚠️ No hay preguntas válidas</b>}
                            {leido.errores.slice(0, 4).map((e, i) => <div key={i} style={{ fontSize: '0.8rem', color: '#ffcc80' }}>{e}</div>)}
                        </div>
                    )}
                    <div style={{ textAlign: 'center', marginTop: 14 }}>
                        <button disabled={!leido?.preguntas.length} style={{ ...boton(leido?.preguntas.length ? `linear-gradient(135deg,${HIELO},#0277bd)` : '#555'), fontSize: '1.05rem' }}
                            onClick={() => onElegir({ tipo: 'json', titulo: leido.titulo, preguntas: barajar(leido.preguntas) })}>⛷️ Continuar</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════ CONFIGURACIÓN ═════════════════════════════════
function PantallaConfig({ fuente, onEmpezar, onVolver, mandos, setMandos, ctrl, onCambioN }) {
    const g = leerLS(LS_CFG, {});
    const telefono = esTelefono();
    const [modo, setModo] = useState(g.modo && !(telefono && g.modo === 'dividida') ? g.modo : 'solo');
    const [n, setN] = useState(g.n || 2);
    const [nombres, setNombres] = useState(['', '', '', '']);
    const [puertas, setPuertas] = useState([14, 20, 28].includes(g.puertas) ? g.puertas : 20);
    const [trazado, setTrazado] = useState(g.trazado || 'normal');
    const [nPreg, setNPreg] = useState([6, 10, 15].includes(g.nPreg) ? g.nPreg : 10);
    const [limite, setLimite] = useState([6, 10, 15, 0].includes(g.limite) ? g.limite : 10);
    const [efecto, setEfecto] = useState(g.efecto || 'lenta');
    const [vidas, setVidas] = useState(g.vidas ?? 0);
    const [calidad, setCalidad] = useState(g.calidad || 'auto');
    const [controles, setControles] = useState(g.controles === 'movil' ? 'movil' : 'normal');
    // Pista: la de PiKT (inventada) o una estación real (relieve y pistas de verdad)
    const [mundo, setMundo] = useState(g.mundo === 'real' ? 'real' : 'pikt');
    const [estacion, setEstacionE] = useState(ESTACIONES_REALES[g.estacion] ? g.estacion : 'cerler');
    const [pistaId, setPistaId] = useState(g.pistaId || ESTACIONES_REALES[ESTACIONES_REALES[g.estacion] ? g.estacion : 'cerler'].pistas[0].id);
    const setEstacion = (e) => { setEstacionE(e); setPistaId(ESTACIONES_REALES[e].pistas[0].id); };
    const pistaSel = ESTACIONES_REALES[estacion].pistas.find(p => p.id === pistaId) || ESTACIONES_REALES[estacion].pistas[0];
    const extraMundo = { mundo, estacion, pistaId: pistaSel.id, nombreEstacion: ESTACIONES_REALES[estacion].nombre, nombrePista: `${ESTACIONES_REALES[estacion].nombre} · ${pistaSel.nombre}` };
    const sinPreg = !fuente.preguntas.length;
    const maxDividida = telefono ? 2 : 4;
    const nReal = modo === 'solo' ? 1 : modo === 'dividida' ? Math.min(n, maxDividida) : n;
    // mandos micro:bit: tantos pilotos como esquiadores a la vez (por turnos, uno)
    useEffect(() => { onCambioN?.(modo === 'turnos' ? 1 : nReal); }, [modo, nReal]); // eslint-disable-line react-hooks/exhaustive-deps
    const Op = ({ val, set, ops }) => (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ops.map(([v, t, off]) => <button key={String(v)} disabled={off} onClick={() => set(v)} style={{ padding: '9px 15px', borderRadius: 10, border: `2px solid ${val === v ? HIELO : 'rgba(255,255,255,0.18)'}`, background: val === v ? 'rgba(79,195,247,0.25)' : 'rgba(255,255,255,0.07)', color: off ? '#789' : 'white', fontWeight: 700, cursor: off ? 'default' : 'pointer', fontFamily: FUENTE }}>{t}</button>)}
        </div>
    );
    const h4 = { margin: '18px 0 8px', color: HIELO, fontSize: '0.82rem', letterSpacing: 1, textTransform: 'uppercase' };
    const empezar = () => {
        try { localStorage.setItem(LS_CFG, JSON.stringify({ ...leerLS(LS_CFG, {}), modo, n, puertas, trazado, nPreg, limite, efecto, vidas, calidad, controles, mundo, estacion, pistaId: pistaSel.id })); } catch { /* */ }
        if (controles === 'movil') { onEmpezar({ ...extraMundo, controles, modo: 'movil', n: 0, nombres: nombres.map((x, j) => x.trim() || `Jugador ${j + 1}`), puertas, trazado, nPreg, limite, efecto, vidas, calidad, semilla: 1 + Math.floor(Math.random() * 99999) }); return; }
        onEmpezar({ ...extraMundo, controles,
            modo, n: nReal, nombres: Array.from({ length: nReal }, (_, j) => nombres[j]?.trim() || (nReal > 1 ? `Jugador ${j + 1}` : 'Tú')),
            puertas, trazado, nPreg, limite, efecto, vidas, calidad, semilla: 1 + Math.floor(Math.random() * 99999),
        });
    };
    return (
        <div style={{ ...fondo, padding: '24px 16px 40px' }}>
            <div style={{ maxWidth: 780, margin: '0 auto' }}>
                <button onClick={onVolver} style={{ ...boton('rgba(255,255,255,0.12)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Preguntas</button>
                <h1 style={{ ...titulo, marginTop: 14 }}>Prepara el descenso</h1>
                <p style={{ color: '#cfe3f7', margin: 0 }}>{fuente.titulo}{fuente.hoja && textoHojas(fuente.hoja) !== 'General' ? ` · ${textoHojas(fuente.hoja)}` : ''}{!sinPreg ? ` · ${fuente.preguntas.length} preguntas` : ''}</p>
                {fuente.tipo === 'recurso' && sinPreg && <div style={{ marginTop: 10, color: '#ffe082' }}>⚠️ Este recurso no tiene preguntas que se puedan usar: bajarás solo por las puertas.</div>}

                <div style={h4}>Pista</div>
                <Op val={mundo} set={setMundo} ops={[['pikt', '🎿 Pista PiKT (con saltos)'], ['real', '🏔️ Estación real']]} />
                {mundo === 'real' && (
                    <div style={{ marginTop: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 12, padding: '10px 14px' }}>
                        <div style={{ marginBottom: 8 }}><Op val={estacion} set={setEstacion} ops={Object.entries(ESTACIONES_REALES).map(([k, e]) => [k, `🏔️ ${e.nombre}`])} /></div>
                        <div style={{ color: '#b3cde6', fontSize: '0.85rem', marginBottom: 8 }}>{ESTACIONES_REALES[estacion].zona}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 8 }}>
                            {ESTACIONES_REALES[estacion].pistas.map(p => (
                                <button key={p.id} onClick={() => setPistaId(p.id)} style={{ textAlign: 'left', padding: '9px 12px', borderRadius: 10, cursor: 'pointer', border: `2px solid ${pistaSel.id === p.id ? HIELO : 'rgba(255,255,255,0.15)'}`, background: pistaSel.id === p.id ? 'rgba(79,195,247,0.2)' : 'rgba(255,255,255,0.05)', color: 'white', fontFamily: FUENTE }}>
                                    <div style={{ fontWeight: 800 }}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 3, marginRight: 6, background: ({ roja: '#e53935', azul: '#1e88e5', negra: '#212121', verde: '#43a047' })[p.color], border: '1px solid #fff' }} />{p.nombre}</div>
                                    <div style={{ fontSize: '0.78rem', color: '#b3cde6' }}>{p.nota}</div>
                                </button>
                            ))}
                        </div>
                        <div style={{ color: '#9ec9ee', fontSize: '0.78rem', marginTop: 8, lineHeight: 1.5 }}>Relieve real (datos abiertos SRTM / EU-DEM) y trazado de las pistas, remontes y bosques de OpenStreetMap. Las puertas se colocan a lo largo de la pista de verdad. Necesita descargar unos 2,5 MB la primera vez.</div>
                    </div>
                )}

                <div style={h4}>Controles</div>
                <Op val={controles} set={setControles} ops={[['normal', '⌨️ Teclado, ratón o pantalla táctil'], ['movil', '📱 Móviles como mando (QR)']]} />
                {controles === 'movil' && (<>
                    <div style={{ marginTop: 10, background: 'rgba(79,195,247,0.1)', border: '1px solid rgba(79,195,247,0.35)', borderRadius: 12, padding: '10px 14px', color: '#e3f2fd', fontSize: '0.88rem', lineHeight: 1.55 }}>
                        La pantalla enseña un <b>QR</b>: de 1 a 4 alumnos lo escanean y su móvil se convierte en mando. <b>Inclinan el móvil</b> para girar (o usan botones ◀ ▶) y las <b>preguntas les llegan al móvil</b>. La conexión es directa por la wifi (⚡ muy rápida); si la red no lo permite, va por internet (🐢 algo más lenta). La pantalla se divide sola según cuántos se conecten.
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 8, marginTop: 10 }}>
                        {[0, 1, 2, 3].map(j => <input key={j} value={nombres[j]} maxLength={16} onChange={ev => setNombres(x => { const c = [...x]; c[j] = ev.target.value; return c; })} placeholder={`Nombre jugador ${j + 1} (opcional)`}
                            style={{ padding: '9px 11px', borderRadius: 10, border: `2px solid ${COLORES_JUGADOR[j]}`, background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.88rem' }} />)}
                    </div>
                </>)}
                {controles === 'normal' && (<>
                <div style={h4}>Jugadores</div>
                <Op val={modo} set={setModo} ops={[['solo', '👤 1 jugador'], ['dividida', '🖥️ Pantalla dividida'], ['turnos', '🔁 Por turnos (pasar el dispositivo)']]} />
                {modo !== 'solo' && (<>
                    <div style={{ marginTop: 10 }}><Op val={Math.min(n, modo === 'dividida' ? maxDividida : 4)} set={setN} ops={[[2, '2'], [3, '3', modo === 'dividida' && maxDividida < 3], [4, '4', modo === 'dividida' && maxDividida < 4]]} /></div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 10, marginTop: 10 }}>
                        {Array.from({ length: nReal }, (_, j) => <input key={j} value={nombres[j]} maxLength={16} onChange={ev => setNombres(x => { const c = [...x]; c[j] = ev.target.value; return c; })} placeholder={`Nombre del jugador ${j + 1}`}
                            style={{ padding: '10px 12px', borderRadius: 10, border: `2px solid ${COLORES_JUGADOR[j]}`, background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.95rem' }} />)}
                    </div>
                    {modo === 'dividida' && (
                        <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 8 }}>
                            {Array.from({ length: nReal }, (_, j) => (
                                <div key={j} style={{ background: 'rgba(255,255,255,0.07)', borderLeft: `5px solid ${COLORES_JUGADOR[j]}`, borderRadius: 12, padding: '8px 12px', fontSize: '0.84rem', lineHeight: 1.5, color: '#e3f2fd' }}>
                                    <b style={{ color: 'white' }}>{nombres[j]?.trim() || `Jugador ${j + 1}`}</b><br />⛷️ {TECLAS_MOV[j]}<br />❓ Responder: {ETIQ_RESP[j].join(' · ')}
                                </div>
                            ))}
                            <div style={{ gridColumn: '1 / -1', color: '#cfe3f7', fontSize: '0.82rem' }}>Todos bajan a la vez; cada uno responde a sus preguntas (solo de elegir, porque el teclado es compartido). 🖐️ <b>Monitor táctil:</b> cada uno maneja con el joystick de su cuarto de pantalla (aparece donde apoya el dedo) y toca sus respuestas; los cuatro a la vez. Cuando llega el primero, el resto tiene 60 s.</div>
                        </div>
                    )}
                    {modo === 'turnos' && <div style={{ marginTop: 8, color: '#cfe3f7', fontSize: '0.84rem', lineHeight: 1.5 }}>Cada uno baja la misma pista por turno y ve el <b>fantasma</b> de quien lleva la mejor marca. Al final, marcador comparativo. Ideal para el móvil o la pizarra.</div>}
                    {telefono && modo === 'dividida' && <div style={{ marginTop: 8, color: '#ffe082', fontSize: '0.84rem' }}>📱 En el teléfono la pantalla dividida es solo para 2. Para 3-4, mejor por turnos.</div>}
                </>)}
                <div style={h4}>Mandos micro:bit</div>
                <Op val={!!mandos.activos} set={(v) => setMandos({ ...mandos, activos: v })} ops={[[false, 'No'], [true, '🎮 Sí: inclinar = girar · A agacharse · B frenar']]} />
                {mandos.activos && (
                    <div style={{ marginTop: 10, border: '1px solid rgba(250,204,21,0.4)', background: 'rgba(250,204,21,0.06)', borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                            <ChipAntena />
                            <BotonTutorialMandos inicial="ovni" texto="📖 Cómo se usa el mando" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', padding: '7px 12px' }} />
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#e3f2fd', lineHeight: 1.5 }}>
                            Los mismos mandos de los juegos (modo volante, como en el Ovni y el Racing). <b>Inclina</b> el mando a los lados para girar, mantén <b>A</b> para agacharte (más rápido) y <b>B</b> o el logo para frenar. En las puertas con ❓ la pregunta se contesta con el mando: <b>A</b> cambia la letra y <b>B</b> o agitar responde. Con mandos solo salen <b>preguntas de 4 respuestas (A, B, C, D)</b>.
                            {ctrl.version > 0 && !ctrl.continuo && <div style={{ color: '#fde68a', marginTop: 6 }}>💡 Esta antena tiene un programa antiguo: el giro irá a golpes. Regraba antena y mandos (v6 o más) en Programación y robótica → 🎮 Mandos micro:bit.</div>}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                            {Array.from({ length: modo === 'turnos' ? 1 : nReal }, (_, j) => (
                                <label key={j} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: '0.85rem', color: COLORES_JUGADOR[j], fontWeight: 700 }}>
                                    {nReal > 1 && modo !== 'turnos' ? `⛷️ ${nombres[j]?.trim() || `Jugador ${j + 1}`}:` : '⛷️ Esquía:'}
                                    <ElegirPiloto ctrl={ctrl} i={j} color={COLORES_JUGADOR[j]} />
                                </label>
                            ))}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#9ec9ee' }}>«Automático» = lo coge el primer mando que se mueva. Durante la bajada se puede pasar el mando a otro alumno (▾ o ⏭).{modo === 'turnos' ? ' Por turnos, cada uno coge el mando en su bajada.' : ''}</div>
                        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.82rem', color: '#cfe3f7', cursor: 'pointer' }}>
                            <input type="checkbox" checked={!!mandos.invertir} onChange={e => setMandos({ ...mandos, invertir: e.target.checked })} /> ⇄ Invertir el giro (si al inclinar a la derecha el esquiador va a la izquierda)
                        </label>
                    </div>
                )}
                </>)}

                {!sinPreg && (<>
                    <div style={h4}>Tiempo para responder</div>
                    <Op val={limite} set={setLimite} ops={[[6, '⚡ 6 s'], [10, '10 s'], [15, '15 s'], [0, '♾️ Sin límite']]} />
                    <div style={h4}>Al pasar la puerta</div>
                    <Op val={efecto} set={setEfecto} ops={[['lenta', '🎬 Cámara lenta'], ['pausa', '⏸️ Se para el descenso']]} />
                    <div style={h4}>Preguntas por bajada</div>
                    <Op val={nPreg} set={setNPreg} ops={[[6, '6 (más esquí)'], [10, '10'], [15, '15 (más preguntas)']]} />
                    <div style={{ color: '#9ec9ee', fontSize: '0.8rem', marginTop: 6 }}>Se reparten entre las puertas: las que tienen pregunta llevan un ❓ encima.</div>
                    <div style={h4}>Reglas</div>
                    <Op val={vidas} set={setVidas} ops={[[0, '⏱️ Contrarreloj (cada caída cuesta tiempo)'], [3, '❤️ 3 vidas (al tercer fallo, eliminado)']]} />
                </>)}
                <div style={h4}>Pista</div>
                <Op val={puertas} set={setPuertas} ops={[[14, 'Corta (14 puertas)'], [20, 'Normal (20)'], [28, 'Larga (28)']]} />
                <div style={{ color: '#9ec9ee', fontSize: '0.8rem', marginTop: 6 }}>🛫 Cada 5 puertas hay una rampa de salto: cuanto más tiempo en el aire, más puntos.</div>
                <div style={{ marginTop: 10 }}><Op val={trazado} set={setTrazado} ops={[['facil', '🟢 Trazado fácil'], ['normal', '🔵 Normal'], ['dificil', '⚫ Difícil (puertas cerradas)']]} /></div>
                <div style={h4}>Calidad gráfica</div>
                <Op val={calidad} set={setCalidad} ops={[['auto', '✨ Automática'], ['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja (equipos lentos)']]} />

                <div style={{ marginTop: 20, background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 16px', color: '#e3f2fd', fontSize: '0.9rem', lineHeight: 1.75 }}>
                    💻 <b>A / D</b> o <b>⬅️ ➡️</b> girar · <b>W / ⬆️</b> posición de huevo (más rápido, gira menos) · <b>S / ⬇️ / Espacio</b> derrapar para frenar · responder con <b>1-4</b> o el ratón<br />
                    📱 <b>Arrastra el dedo</b> a izquierda o derecha (o mantén pulsado un lado) para girar; en recta se agacha solo. Las respuestas salen en botones grandes abajo.<br />
                    🚩 Pasa <b>entre</b> los dos banderines de cada puerta: si te la saltas, +3 s. ✅ Acierto = sigues tu bajada, puntos y combo · ❌ fallo o tiempo agotado = caída.
                </div>
                <div style={{ textAlign: 'center', marginTop: 22 }}>
                    <button style={{ ...boton(`linear-gradient(135deg,${ROJO},#c62828)`), fontSize: '1.2rem', padding: '16px 40px' }} onClick={empezar}>⛷️ ¡A LA SALIDA!</button>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════ SALA DE MANDOS (QR) ═══════════════════════════
function PantallaSala({ config, salaRef, onEmpezar, onVolver }) {
    const [codigo, setCodigo] = useState(salaRef.current?.codigo || '');
    const [lista, setLista] = useState(salaRef.current?.lista() || []);
    const [error, setError] = useState('');
    useEffect(() => {
        let vivo = true;
        const alCambiar = (l) => { if (!vivo) return; setLista(l); salaRef.current?.numerarProvisional(COLORES_JUGADOR); };
        (async () => {
            try {
                // una sola sala aunque el efecto se ejecute dos veces (modo estricto de React)
                if (!salaRef.current) { salaRef.creando = salaRef.creando || crearSalaMandos({ onCambio: alCambiar }); salaRef.current = await salaRef.creando; }
                salaRef.current.setOnCambio(alCambiar); salaRef.current.numerarProvisional(COLORES_JUGADOR);
                if (vivo) { setCodigo(salaRef.current.codigo); setLista(salaRef.current.lista()); }
            } catch (e) { setError('No se pudo crear la sala: ' + e.message); }
        })();
        return () => { vivo = false; };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const conectados = lista.filter(m => m.conectado).slice(0, 4);
    const conectando = lista.filter(m => !m.conectado).length;
    const url = codigo ? `${window.location.origin}/?mando=${codigo}` : '';
    const qr = url ? `https://api.qrserver.com/v1/create-qr-code/?size=360x360&data=${encodeURIComponent(url)}&bgcolor=ffffff&color=0f172a&margin=8` : '';
    return (
        <div style={{ ...fondo, padding: '24px 16px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', maxWidth: 900 }}><button onClick={onVolver} style={{ ...boton('rgba(255,255,255,0.12)'), padding: '8px 14px', fontSize: '0.85rem' }}>← Configuración</button></div>
            <h1 style={{ ...titulo, marginTop: 10, textAlign: 'center' }}>📱 Conecta los móviles</h1>
            {error && <div style={{ color: '#ff8a80', marginBottom: 10 }}>⚠️ {error}</div>}
            <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: 900 }}>
                <div style={{ textAlign: 'center' }}>
                    {qr ? <img src={qr} alt={`QR de la sala ${codigo}`} width={280} height={280} style={{ borderRadius: 16, background: 'white', padding: 6 }} /> : <div style={{ width: 280, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cfe3f7' }}>Creando la sala…</div>}
                    <div style={{ marginTop: 10, fontSize: '0.9rem', color: '#cfe3f7' }}>o entra en <b style={{ color: 'white' }}>{window.location.host}/?mando=</b></div>
                    <div style={{ fontSize: '2.6rem', fontWeight: 900, letterSpacing: 8, color: '#ffd54f' }}>{codigo || '·····'}</div>
                </div>
                <div style={{ flex: 1, minWidth: 260, maxWidth: 420 }}>
                    {[0, 1, 2, 3].map(j => {
                        const m = conectados[j];
                        return (
                            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', marginBottom: 10, borderRadius: 14, background: m ? `${COLORES_JUGADOR[j]}33` : 'rgba(255,255,255,0.06)', border: `2px solid ${m ? COLORES_JUGADOR[j] : 'rgba(255,255,255,0.12)'}` }}>
                                <div style={{ fontSize: '1.8rem' }}>{m ? '⛷️' : '⏳'}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 800, color: m ? 'white' : '#9ec9ee' }}>{config.nombres[j]}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#cfe3f7' }}>{m ? (m.via === 'p2p' ? '⚡ Conexión directa' : '🐢 Conexión por internet (más lenta)') : 'Esperando un móvil…'}</div>
                                </div>
                            </div>
                        );
                    })}
                    {conectando > 0 && <div style={{ color: '#cfe3f7', fontSize: '0.85rem' }}>⏳ Conectando {conectando} móvil(es)…</div>}
                </div>
            </div>
            <div style={{ color: '#b3cde6', fontSize: '0.85rem', textAlign: 'center', maxWidth: 640, lineHeight: 1.6, margin: '14px 0' }}>
                En el móvil: pulsar <b>🎮 Activar mando</b>, sujetarlo como un volante y <b>🎯 Calibrar centro</b>. Las preguntas aparecen en el móvil de cada jugador. Funciona mejor si los móviles están en la <b>misma wifi</b> que este ordenador.
            </div>
            <button disabled={!conectados.length} onClick={() => { const n = salaRef.current.asignar(COLORES_JUGADOR); onEmpezar(Math.min(4, n)); }}
                style={{ ...boton(conectados.length ? `linear-gradient(135deg,${ROJO},#c62828)` : '#555'), fontSize: '1.2rem', padding: '16px 40px' }}>
                ⛷️ {conectados.length ? `¡A la salida con ${conectados.length} jugador${conectados.length > 1 ? 'es' : ''}!` : 'Esperando móviles…'}
            </button>
        </div>
    );
}

// ═══════════════════════════ DESCENSO ══════════════════════════════════════
function zonaDe(n, j, apaisada) {
    if (n === 1) return { left: 0, top: 0, width: '100%', height: '100%' };
    if (n === 2) return apaisada ? { left: j ? '50%' : 0, top: 0, width: '50%', height: '100%' } : { left: 0, top: j ? '50%' : 0, width: '100%', height: '50%' };
    if (n === 3 && j === 2) return { left: 0, top: '50%', width: '100%', height: '50%' };
    return { left: j % 2 ? '50%' : 0, top: j < 2 ? 0 : '50%', width: '50%', height: '50%' };
}

/** Zona táctil para girar: arrastrar el dedo o mantener pulsado un lado. */
function ZonaGiro({ onGiro }) {
    const dedos = useRef(new Map());
    const calc = (el, d) => {
        const r = el.getBoundingClientRect();
        const dx = d.x - d.x0;
        if (Math.abs(dx) > 10) d.arrastre = true;
        if (d.arrastre) return Math.max(-1, Math.min(1, dx / Math.max(50, r.width * 0.12)));
        const rel = (d.x - r.left) / r.width;
        return rel < 0.34 ? -1 : rel > 0.66 ? 1 : 0;
    };
    const aplicar = (el) => { const l = [...dedos.current.values()]; const d = l[l.length - 1]; onGiro(d ? calc(el, d) : 0); };
    return (
        <div onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); dedos.current.set(e.pointerId, { x0: e.clientX, x: e.clientX, arrastre: false }); aplicar(e.currentTarget); }}
            onPointerMove={(e) => { const d = dedos.current.get(e.pointerId); if (!d) return; d.x = e.clientX; aplicar(e.currentTarget); }}
            onPointerUp={(e) => { dedos.current.delete(e.pointerId); aplicar(e.currentTarget); }}
            onPointerCancel={(e) => { dedos.current.delete(e.pointerId); aplicar(e.currentTarget); }}
            style={{ position: 'absolute', inset: 0, zIndex: 2, touchAction: 'none' }} />
    );
}

/**
 * Joystick flotante (como en Racing 3D): aparece donde se apoya el dedo y sigue SOLO a ese dedo,
 * así cuatro alumnos pueden manejar a la vez en un monitor táctil.
 * ◀ ▶ girar · ▲ agacharse (más rápido) · ▼ frenar.
 */
function ZonaJoystick({ color, onCambio, estilo, radio = 70 }) {
    const [pomo, setPomo] = useState(null);
    const dedo = useRef(null);
    const zm = (v) => (Math.abs(v) < 0.12 ? 0 : (v - Math.sign(v) * 0.12) / 0.88);
    // si se esconde con el dedo puesto (sale una pregunta), el esquiador suelta los mandos
    useEffect(() => () => { if (dedo.current) onCambio({ giro: 0, agachar: 0, frenar: 0 }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const soltar = (e) => { if (dedo.current?.id !== e.pointerId) return; dedo.current = null; setPomo(null); onCambio({ giro: 0, agachar: 0, frenar: 0 }); };
    return (
        <div onPointerDown={(e) => {
            if (dedo.current != null) return; // esta zona ya tiene su dedo
            e.preventDefault(); e.stopPropagation();
            dedo.current = { id: e.pointerId, cx: e.clientX, cy: e.clientY };
            e.currentTarget.setPointerCapture?.(e.pointerId);
            const r = e.currentTarget.getBoundingClientRect();
            setPomo({ cx: e.clientX - r.left, cy: e.clientY - r.top, dx: 0, dy: 0 });
            onCambio({ giro: 0, agachar: 0, frenar: 0 });
        }}
            onPointerMove={(e) => {
                const d = dedo.current; if (d?.id !== e.pointerId) return;
                let dx = (e.clientX - d.cx) / radio, dy = (e.clientY - d.cy) / radio;
                const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
                setPomo(p => ({ ...p, dx, dy }));
                onCambio({ giro: zm(dx), agachar: zm(-dy) > 0.35 ? 1 : 0, frenar: zm(dy) > 0.45 ? 1 : 0 });
            }}
            onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar}
            style={{ position: 'absolute', touchAction: 'none', zIndex: 4, ...estilo }}>
            {pomo ? (
                <div style={{ position: 'absolute', left: pomo.cx - radio, top: pomo.cy - radio, width: radio * 2, height: radio * 2, borderRadius: '50%', background: 'rgba(8,10,25,0.35)', border: `3px solid ${color}cc`, pointerEvents: 'none' }}>
                    <div style={{ position: 'absolute', width: radio * 0.85, height: radio * 0.85, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, #fff, ${color})`, left: radio + pomo.dx * radio * 0.75 - radio * 0.425, top: radio + pomo.dy * radio * 0.75 - radio * 0.425, boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }} />
                </div>
            ) : (
                <div style={{ position: 'absolute', inset: 0, border: `2px dashed ${color}66`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffffaa', fontSize: '0.78rem', fontWeight: 700, textAlign: 'center', pointerEvents: 'none', padding: 6, textShadow: '0 1px 4px #000' }}>
                    👆 Pon el dedo y muévelo<br />◀ ▶ girar · ▲ agacharse · ▼ frenar
                </div>
            )}
        </div>
    );
}

const cacheEstaciones = new Map(); // datos de estaciones reales ya descargados (se reutilizan entre bajadas)

function Descenso({ config, preguntas, fuente, fantasmas = [], nombres, colores, dorsales, sala = null, mandos = null, onFin, onSalir }) {
    const n = nombres.length;
    const contRef = useRef(null), motorRef = useRef(null);
    const [est, setEst] = useState(null);
    const [cuenta, setCuenta] = useState(3);
    const [preg, setPregS] = useState([null, null, null, null]);
    const pregRef = useRef([null, null, null, null]);
    const [fb, setFb] = useState([null, null, null, null]);
    const [avisos, setAvisos] = useState([null, null, null, null]);
    const [ahora, setAhora] = useState(Date.now());
    const [texto, setTexto] = useState(['', '', '', '']);
    const [sonido, setSonido] = useState(true);
    const [pausa, setPausa] = useState(false);
    const [tactil, setTactil] = useState(esTactil());
    const [tam, setTam] = useState({ w: window.innerWidth, h: window.innerHeight });
    // alto que ocupa el teclado del móvil (para subir la pregunta por encima)
    const [teclado, setTeclado] = useState(0);
    useEffect(() => {
        const vv = window.visualViewport; if (!vv) return undefined;
        const f = () => setTeclado(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
        vv.addEventListener('resize', f); vv.addEventListener('scroll', f);
        return () => { vv.removeEventListener('resize', f); vv.removeEventListener('scroll', f); };
    }, []);
    const hist = useRef(Array.from({ length: 4 }, () => []));
    const finRef = useRef(false);
    const [cargando, setCargando] = useState(null);
    // gafas VR (Meta Quest): solo con 1 esquiador
    const [vrDisp, setVrDisp] = useState(false);
    const [enVR, setEnVR] = useState(false);
    const enVRRef = useRef(false);
    const colas = useRef([]);
    useEffect(() => { const f = () => setTam({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);

    const setPreg = (j, v) => { const c = [...pregRef.current]; c[j] = v; pregRef.current = c; setPregS(c); };
    const ponerAviso = (j, t, color = 'white') => {
        const id = Math.random();
        if (enVRRef.current && j === 0) motorRef.current?.avisoVR(t, color);
        setAvisos(a => { const c = [...a]; c[j] = { id, t, color }; return c; });
        setTimeout(() => setAvisos(a => { const c = [...a]; if (c[j]?.id === id) c[j] = null; return c; }), 1700);
    };
    // cola de preguntas de cada jugador (cada uno empieza en un punto distinto de la lista)
    const siguientePregunta = (j) => {
        if (!preguntas.length) return null;
        if (!colas.current[j]?.length) {
            const base = colas.current[j] ? barajar(preguntas) : preguntas;
            const off = colas.current[j] ? 0 : Math.floor((preguntas.length / n) * j);
            colas.current[j] = [...base.slice(off), ...base.slice(0, off)];
        }
        return colas.current[j].shift();
    };

    const responder = (j, dada) => {
        const P = pregRef.current[j]; if (!P) return;
        const q = P.q, ok = dada != null && comprobar(q, dada);
        const seg = (Date.now() - P.t0) / 1000;
        setPreg(j, null);
        if (enVRRef.current && j === 0 && q.opciones) motorRef.current?.marcarRespuestaVR(typeof dada === 'number' ? dada : null, q.opciones.findIndex((_, i) => comprobar(q, i)));
        setTexto(t => { const c = [...t]; c[j] = ''; return c; });
        motorRef.current?.responder(j, ok, { segundos: seg, limite: P.limite });
        sala?.enviar(j, { tipo: 'resultado', ok, correcta: q.correcta });
        const dadaTxt = dada == null ? '' : typeof dada === 'number' ? q.opciones[dada] : String(dada);
        hist.current[j].push({ enunciado: q.enunciado, dada: dadaTxt, correcta: q.correcta, ok, agotado: dada == null, segundos: Math.round(seg * 10) / 10 });
        setFb(f => { const c = [...f]; c[j] = { ok, correcta: q.correcta, explicacion: q.explicacion, agotado: dada == null, id: Math.random() }; return c; });
        setTimeout(() => setFb(f => { const c = [...f]; c[j] = null; return c; }), ok ? 1300 : 2300);
        if (sonidoRef.current) { if (ok) sonidoCorrecto(); else sonidoIncorrecto(); }
        if (n === 1 && fuente.recurso) registrarPreguntaRecurso({ tipo: q.tipo === 'MULTIPLE' ? 'MULTIPLE' : 'CORTA', enunciado: q.enunciado, correcta: q.correcta, opciones: q.opciones }, ok, fuente.recurso);
    };
    const responderRef = useRef(responder); responderRef.current = responder;
    const sonidoRef = useRef(true); sonidoRef.current = sonido;

    useEffect(() => {
        let vivo = true, m = null;
        const opciones = {
            jugadores: n, nombres, puertas: config.puertas, dificultad: config.trazado, nPreguntas: config.nPreg,
            pausaTotal: config.efecto === 'pausa', vidas: config.vidas, calidad: config.calidad, conPreguntas: preguntas.length > 0,
            fantasmas, semilla: config.semilla, colores, dorsales,
        };
        const callbacks = {
            onEstado: setEst,
            onCuenta: (c) => { setCuenta(c); if (c >= 0) sala?.enviarTodos({ tipo: 'cuenta', n: c }); },
            onPuerta: ({ jugador: j, dentro, pregunta }) => {
                if (!dentro) ponerAviso(j, '🚩 ¡Puerta saltada! +3 s', '#ffab91');
                if (!pregunta) return;
                let q = siguientePregunta(j);
                if (q && enVRRef.current && !q.opciones?.length) { // con gafas solo se puede elegir con los botones
                    for (let t = 0; t < preguntas.length && q && !q.opciones?.length; t++) q = siguientePregunta(j);
                    if (q && !q.opciones?.length) q = null;
                }
                if (!q) { motorRef.current?.responder(j, true); return; }
                const idP = Math.floor(Math.random() * 1e9);
                setPreg(j, { q, t0: Date.now(), limite: config.limite || 0, id: idP });
                if (enVRRef.current && j === 0) motorRef.current?.mostrarPreguntaVR(q, config.limite || 0);
                sala?.enviar(j, { tipo: 'pregunta', id: idP, enunciado: q.enunciado, opciones: q.opciones || null, imagen: q.imagen || null, tipoQ: q.tipo, limite: config.limite || 0 });
                if (q.audio) { try { new Audio(q.audio).play().catch(() => {}); } catch { /* */ } }
            },
            onVR: (on) => {
                enVRRef.current = on; setEnVR(on);
                const P = pregRef.current[0];
                if (on && P) { // pregunta abierta al ponerse las gafas
                    if (P.q.opciones?.length) motorRef.current?.mostrarPreguntaVR(P.q, P.limite ? Math.max(1, P.limite - (Date.now() - P.t0) / 1000) : 0);
                    else { setPreg(0, null); motorRef.current?.responder(0, true); }
                }
            },
            onBotonVR: (i) => responderRef.current(0, i),
            onRed: ({ jugador }) => ponerAviso(jugador, '💥 ¡Contra la red!', '#ffcc80'),
            onSalto: ({ jugador, tiempo, puntos }) => { const t = `🛫 ¡Salto de ${tiempo.toFixed(1).replace('.', ',')} s! +${puntos}`; ponerAviso(jugador, t, '#80d8ff'); sala?.enviar(jugador, { tipo: 'aviso', texto: t }); },
            onMeta: ({ jugador, dnf }) => ponerAviso(jugador, dnf ? '❌ Eliminado' : '🏁 ¡META!', dnf ? '#ff8a80' : '#ffd54f'),
            onFin: (r) => {
                finRef.current = true;
                r.jugadores.forEach((x, j) => sala?.enviar(j, { tipo: 'fin', texto: x.dnf ? '❄️ No has terminado' : `🏁 ¡Meta! ${fmtT(x.tiempo)}` }));
                sonidoFinal(); onFin({ ...r, jugadores: r.jugadores.map((x, j) => ({ ...x, preguntas: hist.current[j] })) }); },
        };
        const arrancar = (motor) => {
            m = motor; motorRef.current = m;
            if (n === 1 && !sala) m.soportaVR?.().then(ok => { if (vivo) setVrDisp(!!ok); }).catch(() => {});
            if (import.meta.env?.DEV) window.__esqui = m; // pruebas en local
        };
        if (config.mundo === 'real') {
            // estación real: se descargan el relieve y los datos de OpenStreetMap y se arranca su motor
            setCargando(`Cargando el relieve de ${config.nombreEstacion || 'la estación'}…`);
            import('./esqui/motorEsquiReal').then(async ({ cargarEstacion, crearDescensoReal }) => {
                const est = cacheEstaciones.get(config.estacion) || await cargarEstacion(config.estacion);
                cacheEstaciones.set(config.estacion, est);
                if (!vivo) return;
                setCargando(null);
                arrancar(crearDescensoReal(contRef.current, { ...opciones, estacion: est, pistaId: config.pistaId }, callbacks));
            }).catch((e) => { console.error('Estación real:', e); setCargando('⚠️ No se pudieron cargar los datos de la estación.'); });
        } else arrancar(crearDescenso(contRef.current, opciones, callbacks));
        // móviles como mando: giro continuo + respuestas
        if (sala) sala.setOnMensaje((j, msg) => {
            if (j < 0 || j >= n || !msg) return;
            if (msg.tipo === 'giro') motorRef.current?.setEntradaTactil(j, { giro: Math.max(-1, Math.min(1, Number(msg.g) || 0)), frenar: msg.f ? 1 : 0 });
            else if (msg.tipo === 'respuesta') { const P = pregRef.current[j]; if (P && P.id === msg.id) responderRef.current(j, msg.dada); }
        });
        return () => {
            vivo = false; m?.destruir(); motorRef.current = null;
            if (sala) { sala.setOnMensaje(null); if (!finRef.current) sala.enviarTodos({ tipo: 'fin', texto: '⏸ Esperando la siguiente bajada…' }); }
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // tiempo límite de las preguntas
    const hayPreg = preg.some(Boolean);
    useEffect(() => {
        if (!hayPreg) return undefined;
        const t = setInterval(() => {
            const a = Date.now(); setAhora(a);
            pregRef.current.forEach((P, j) => { if (P && P.limite && !pausaRef.current && a - P.t0 > P.limite * 1000) responderRef.current(j, null); });
        }, 100);
        return () => clearInterval(t);
    }, [hayPreg]);
    const pausaRef = useRef(false); pausaRef.current = pausa;
    // al pausar, el reloj de la pregunta se congela
    const tPausa = useRef(0);
    useEffect(() => {
        motorRef.current?.pausar(pausa);
        if (pausa) tPausa.current = Date.now();
        else if (tPausa.current) { const d = Date.now() - tPausa.current; pregRef.current = pregRef.current.map(P => (P ? { ...P, t0: P.t0 + d } : P)); setPregS(pregRef.current); tPausa.current = 0; }
    }, [pausa]);

    // teclado: respuestas
    useEffect(() => {
        const kd = (ev) => {
            if (/^(INPUT|TEXTAREA)$/.test(ev.target?.tagName || '')) return;
            if (ev.code === 'Escape' || (ev.code === 'KeyP' && n === 1)) { setPausa(p => !p); return; }
            for (let j = 0; j < n; j++) {
                const P = pregRef.current[j]; if (!P || !P.q.opciones) continue;
                let idx = TECLAS_RESP[j].indexOf(ev.code);
                if (n === 1 && idx < 0) idx = ['Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(ev.code);
                if (n === 1 && P.q.tipo === 'VF') { if (ev.code === 'KeyV') idx = 0; if (ev.code === 'KeyF') idx = 1; }
                if (idx >= 0 && idx < P.q.opciones.length) { ev.preventDefault(); responderRef.current(j, idx); }
            }
        };
        window.addEventListener('keydown', kd);
        return () => window.removeEventListener('keydown', kd);
    }, [n]);

    // ── Mandos micro:bit (modo volante): inclinar = girar · A = agacharse · B / logo = frenar ──
    const conMandos = !!mandos?.activos && !!mandos.ctrl;
    const ctrl = mandos?.ctrl;
    const estMando = useRef([0, 1, 2, 3].map(() => ({ giro: 0, agachar: 0, frenar: 0, tGiro: 0, tA: 0, tB: 0, tL: 0, b: 0, l: 0 })));
    useEffect(() => {
        if (!conMandos) return undefined;
        const enviar = (idx) => { const e = estMando.current[idx]; motorRef.current?.setEntradaTactil(idx, { giro: e.giro, agachar: e.agachar, frenar: e.b || e.l ? 1 : 0 }); };
        ctrl.manejadorRef.current = (idx, ev) => {
            if (idx >= n) return;
            const e = estMando.current[idx], ahora = Date.now();
            if (ev.tipo === 'letra') { // respuesta (duelo del mando): A cambia la letra, B o agitar responde
                const i = LETRAS_MANDO.indexOf(ev.letra), P = pregRef.current[idx];
                if (P && i >= 0 && P.q.opciones && i < P.q.opciones.length) responderRef.current(idx, i);
                return;
            }
            if (ev.tipo !== 'futbol') return;
            if (ev.accion === 'V') { const g = ev.x != null ? ev.x / 100 : ev.dir?.includes('I') ? -1 : ev.dir?.includes('D') ? 1 : 0; e.giro = Math.max(-1, Math.min(1, (mandos.invertir ? -1 : 1) * g * 1.25)); e.tGiro = ahora; }
            else if (ev.accion === 'P') { e.giro = (ev.dir === 'I' ? -1 : ev.dir === 'D' ? 1 : 0) * (mandos.invertir ? -1 : 1); e.tGiro = ahora; }
            else if (ev.accion === 'A') { e.agachar = ev.on ? 1 : 0; e.tA = ahora; }
            else if (ev.accion === 'B') { e.b = ev.on ? 1 : 0; e.tB = ahora; }
            else if (ev.accion === 'L') { e.l = ev.on ? 1 : 0; e.tL = ahora; }
            motorRef.current?.despertarAudio();
            enviar(idx);
        };
        // sin latido: botones soltados (1,3 s) e inclinación plana (1,2 s)
        const t = setInterval(() => {
            const ahora = Date.now();
            estMando.current.forEach((e, idx) => {
                let c = false;
                if (e.giro && ahora - e.tGiro > 1200) { e.giro = 0; c = true; }
                if (e.agachar && ahora - e.tA > 1300) { e.agachar = 0; c = true; }
                if (e.b && ahora - e.tB > 1300) { e.b = 0; c = true; }
                if (e.l && ahora - e.tL > 1300) { e.l = 0; c = true; }
                if (c && idx < n) enviar(idx);
            });
        }, 200);
        return () => { clearInterval(t); ctrl.manejadorRef.current = null; };
    }, [conMandos, mandos?.invertir]); // eslint-disable-line react-hooks/exhaustive-deps
    // al cambiar de piloto, ese esquiador suelta los mandos
    const pilotosClave = conMandos ? ctrl.pilotos.slice(0, n).join(',') : '';
    useEffect(() => {
        if (!conMandos) return;
        estMando.current.forEach((e, idx) => { Object.assign(e, { giro: 0, agachar: 0, b: 0, l: 0 }); if (idx < n) motorRef.current?.setEntradaTactil(idx, { giro: 0, agachar: 0, frenar: 0 }); });
    }, [pilotosClave]); // eslint-disable-line react-hooks/exhaustive-deps
    // preguntas con mando: el mando de ese esquiador entra en «duelo» (elige A-D); se repite cada segundo
    const pendientesMando = conMandos ? preg.map((p, j) => (p && j < n ? ctrl.pilotos[j] : null)) : [];
    const claveDuelos = pendientesMando.join(',');
    useEffect(() => {
        if (!conMandos) return undefined;
        const ids = pendientesMando.filter(id => id != null && id < 900);
        if (!ids.length) { finDuelosMandos(); return undefined; }
        ids.forEach(id => dueloMando(id));
        const t = setInterval(() => ids.forEach(id => dueloMando(id)), 1000);
        return () => clearInterval(t);
    }, [claveDuelos]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => { if (conMandos) finDuelosMandos(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const apaisada = tam.w >= tam.h;
    const compacto = n > 1 || tam.w < 760 || tam.h < 520;
    const ests = est?.jugadores || [];
    const caja = { background: 'rgba(6,18,36,0.58)', borderRadius: 12, padding: '6px 12px', color: 'white', backdropFilter: 'blur(4px)' };
    const btn = { ...caja, border: 'none', cursor: 'pointer', fontWeight: 700, padding: compacto ? '6px 9px' : '7px 12px', fontSize: compacto ? '0.82rem' : '0.95rem' };
    const m = () => motorRef.current;
    // lado de fuera de cada cuarto (para que los joysticks de dos alumnos vecinos no choquen)
    const ladoFuera = (j) => (n === 2 ? (apaisada ? (j === 0 ? 'izq' : 'der') : 'izq') : n === 3 && j === 2 ? 'izq' : j % 2 === 0 ? 'izq' : 'der');
    const zonaW = n === 1 ? tam.w : n === 2 && !apaisada ? tam.w : n === 3 ? tam.w / 2 : tam.w / 2, zonaH = n <= 2 && apaisada ? tam.h : tam.h / 2;
    const radioJoy = Math.round(Math.max(42, Math.min(85, Math.min(zonaW, zonaH) * 0.14)));

    // se llama como función (no como componente) para no remontar el campo de texto en cada refresco
    const hud = (j) => {
        const e = ests[j]; if (!e) return null;
        const P = preg[j], F = fb[j], A = avisos[j], color = e.color;
        const q = P?.q;
        const resta = P?.limite ? Math.max(0, P.limite - (ahora - P.t0) / 1000) : null;
        const etiq = conMandos ? LETRAS_MANDO : n === 1 ? ['1', '2', '3', '4'] : ETIQ_RESP[j];
        const chico = compacto && (n > 2 || tam.h < 520);
        return (<>
            {/* viñeta: más cerrada con la velocidad; azulada a cámara lenta, cian con impulso */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, transition: 'opacity 0.3s', opacity: Math.min(0.95, 0.25 + e.velRel * 0.55 + (e.lento ? 0.25 : 0)),
                background: `radial-gradient(ellipse at center, transparent 52%, ${e.turbo ? 'rgba(0,170,255,0.55)' : e.lento ? 'rgba(10,30,70,0.75)' : 'rgba(0,8,20,0.6)'} 100%)` }} />
            {/* marcador */}
            <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 5, pointerEvents: 'none', ...caja, padding: chico ? '4px 9px' : '6px 12px', fontSize: chico ? '0.76rem' : compacto ? '0.84rem' : '0.95rem', lineHeight: 1.45, fontVariantNumeric: 'tabular-nums', borderLeft: n > 1 ? `5px solid ${color}` : 'none' }}>
                <div style={{ fontWeight: 900, fontSize: chico ? '1rem' : compacto ? '1.15rem' : '1.45rem' }}>{n > 1 ? <span style={{ fontSize: '0.75em' }}>{e.nombre} · </span> : null}⏱ {fmtT(e.terminado && e.tFinal != null ? e.tFinal : e.tiempo)}</div>
                <div>🚩 {e.puerta}/{e.total} · <span style={{ color: '#ffd54f' }}>⭐ {e.puntos}</span>{e.combo > 1 ? <span style={{ color: '#69f0ae', fontWeight: 900 }}> · 🔥×{e.combo}</span> : null}{e.penal > 0 ? <span style={{ color: '#ff8a80' }}> · +{e.penal} s</span> : null}</div>
                {config.vidas > 0 && <div>{'❤️'.repeat(e.vidas)}{'🖤'.repeat(Math.max(0, config.vidas - e.vidas))}</div>}
            </div>
            {/* velocidad (se oculta con la pregunta en pantallas pequeñas) */}
            {!(q && compacto) && <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 5, pointerEvents: 'none', ...caja, textAlign: 'center', minWidth: chico ? 54 : 74, padding: chico ? '3px 8px' : '6px 12px', marginTop: n === 1 ? (compacto ? 40 : 48) : 0 }}>
                <div style={{ fontSize: chico ? '1.2rem' : '1.8rem', fontWeight: 900, lineHeight: 1, color: e.turbo ? '#40c4ff' : 'white' }}>{e.kmh}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ec9ee' }}>km/h{e.turbo ? ' 🚀' : ''}</div>
            </div>}
            {/* cuenta atrás */}
            {cuenta >= 0 && est?.fase === 'cuenta' && <div style={{ position: 'absolute', top: '30%', left: 0, right: 0, textAlign: 'center', fontSize: chico ? '3rem' : '6rem', fontWeight: 900, color: cuenta === 0 ? '#69f0ae' : 'white', textShadow: '0 6px 30px rgba(0,0,0,0.6)', pointerEvents: 'none', zIndex: 6 }}>{cuenta === 0 ? '¡YA!' : cuenta}</div>}
            {/* aviso de la siguiente puerta con pregunta */}
            {!q && e.sigEsPregunta && e.distPuerta != null && e.distPuerta < 30 && !e.terminado && !e.cayendo && preguntas.length > 0 && (
                <div style={{ position: 'absolute', top: chico ? 48 : 66, left: '50%', transform: 'translateX(-50%)', zIndex: 5, pointerEvents: 'none', ...caja, fontWeight: 800, fontSize: chico ? '0.75rem' : '0.9rem', color: '#ffd54f' }}>❓ Pregunta en {e.distPuerta} m</div>
            )}
            {/* aviso de rampa */}
            {!q && e.distSalto != null && e.distSalto < 45 && !e.aire && !e.terminado && !e.cayendo && (
                <div style={{ position: 'absolute', top: chico ? 48 : 66, left: '50%', transform: 'translateX(-50%)', zIndex: 5, pointerEvents: 'none', ...caja, fontWeight: 800, fontSize: chico ? '0.75rem' : '0.9rem', color: '#80d8ff' }}>🛫 Salto en {e.distSalto} m · ¡agáchate para volar más!</div>
            )}
            {/* pregunta: en el móvil (1 jugador, pantalla pequeña) la pregunta y las respuestas van en UN bloque
                abajo, encima del teclado si está abierto, para que nunca se tapen entre sí */}
            {q && (() => {
                const enBloque = n === 1 && compacto;
                const panel = (
                    <div style={{ ...(enBloque ? { position: 'relative', width: '100%' } : { position: 'absolute', top: chico ? 62 : compacto ? 66 : 78, left: '50%', transform: 'translateX(-50%)', width: compacto ? 'calc(100% - 16px)' : 'min(760px, 92%)', zIndex: 6 }), ...caja, background: 'rgba(6,18,36,0.78)', padding: chico ? '6px 10px' : '10px 16px', border: `2px solid ${n > 1 ? color : '#ffd54f'}`, boxSizing: 'border-box', pointerEvents: 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', fontWeight: 800, color: '#ffd54f', gap: 8 }}>
                            <span>{CATEGORIAS[q.categoria] ? `${CATEGORIAS[q.categoria].emoji} ${CATEGORIAS[q.categoria].nombre}` : '❓ Pregunta'}{q.tipo === 'VF' ? ' · ¿Verdadero o falso?' : ''}</span>
                            {resta != null && <span style={{ color: resta < 3 ? '#ff5252' : 'white', fontVariantNumeric: 'tabular-nums' }}>⏳ {resta.toFixed(1)} s</span>}
                        </div>
                        {resta != null && <div style={{ height: 5, background: 'rgba(255,255,255,0.15)', borderRadius: 3, margin: '5px 0', overflow: 'hidden' }}><div style={{ height: '100%', width: `${(resta / P.limite) * 100}%`, background: resta < 3 ? '#ff5252' : 'linear-gradient(90deg,#69f0ae,#ffd54f)' }} /></div>}
                        <div style={{ fontSize: chico ? '0.95rem' : compacto ? '1.08rem' : 'clamp(1.1rem,2.3vw,1.45rem)', fontWeight: 800, lineHeight: 1.25, textAlign: 'center', color: 'white', textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>{q.enunciado}</div>
                        {q.imagen && <div style={{ textAlign: 'center', marginTop: 6 }}><img src={q.imagen} alt="" style={{ maxHeight: chico ? '13vh' : compacto ? '18vh' : '24vh', maxWidth: '90%', borderRadius: 8, background: 'white' }} /></div>}
                        {conMandos && <div style={{ textAlign: 'center', marginTop: 5, fontSize: '0.78rem', color: '#fde68a', fontWeight: 700 }}>🎮 Con el mando: A cambia la letra · B o agitar responde</div>}
                    {q.audio && <div style={{ textAlign: 'center', marginTop: 4, pointerEvents: 'auto' }}><button onClick={() => { try { new Audio(q.audio).play(); } catch { /* */ } }} style={{ ...btn, background: 'rgba(255,255,255,0.15)' }}>🔊 Escuchar</button></div>}
                    </div>
                );
                const respuestas = q.opciones ? (
                    <div style={{ display: 'grid', gridTemplateColumns: q.opciones.length <= 2 || (!chico && q.opciones.every(o => String(o).length < 22) && !compacto) ? `repeat(${q.opciones.length}, 1fr)` : '1fr 1fr', gap: 8, width: '100%', maxWidth: 900 }}>
                        {q.opciones.map((o, i) => (
                            <button key={i} onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); responder(j, i); }}
                                style={{ minHeight: chico ? 42 : 58, borderRadius: 14, border: '2px solid rgba(255,255,255,0.55)', background: `${COLORES_OPCION[i]}d9`, color: 'white', fontWeight: 800, fontSize: chico ? '0.82rem' : '1.02rem', cursor: 'pointer', padding: '6px 10px', textShadow: '0 1px 3px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 8, fontFamily: FUENTE, touchAction: 'manipulation', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}>
                                <span style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 7, padding: '2px 7px', fontSize: '0.78em', flexShrink: 0 }}>{q.tipo === 'VF' && n === 1 && !conMandos ? ['V', 'F'][i] : etiq[i]}</span>
                                <span style={{ flex: 1, textAlign: 'left', lineHeight: 1.2 }}>{o}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <form onSubmit={(ev) => { ev.preventDefault(); if (texto[j].trim()) responder(j, texto[j]); }} style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 560, ...caja, padding: 8, boxSizing: 'border-box' }}>
                        <input ref={(el) => { if (el && !el.dataset.enfocado && !tactil) { el.dataset.enfocado = '1'; el.focus({ preventScroll: true }); } }}
                            value={texto[j]} inputMode={q.tipo === 'NUMERO' ? 'decimal' : 'text'} enterKeyHint="send" autoComplete="off" onChange={ev => { const v = ev.target.value; setTexto(t => { const c = [...t]; c[j] = v; return c; }); }}
                            onFocus={() => setTimeout(() => window.scrollTo(0, 0), 60)}
                            placeholder={q.tipo === 'NUMERO' ? 'Toca y escribe el número…' : 'Toca y escribe la respuesta…'}
                            style={{ flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: 10, border: '2px solid #ffd54f', background: 'rgba(255,255,255,0.95)', color: '#0b1f3a', fontSize: '1.1rem', fontWeight: 700 }} />
                        <button type="submit" style={{ ...boton('linear-gradient(135deg,#43a047,#2e7d32)'), padding: '10px 18px' }}>OK ↵</button>
                    </form>
                );
                if (enBloque) return (
                    <div style={{ position: 'absolute', left: 8, right: 8, bottom: 10 + teclado, zIndex: 7, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, maxHeight: `calc(100% - ${16 + teclado}px)`, overflowY: 'auto' }}>
                        {panel}{respuestas}
                    </div>
                );
                return (<>
                    {panel}
                    {/* respuestas: abajo, grandes y translúcidas */}
                    <div style={{ position: 'absolute', left: 8, right: 8, bottom: (n >= 3 && j < 2) || (n === 2 && !apaisada && j === 0) ? 24 : 10, zIndex: 7, display: 'flex', justifyContent: 'center' }}>
                        {respuestas}
                    </div>
                </>);
            })()}
            {/* resultado de la respuesta */}
            {F && (
                <div key={F.id} style={{ position: 'absolute', top: '36%', left: '50%', transform: 'translateX(-50%)', zIndex: 6, pointerEvents: 'none', textAlign: 'center', width: '90%' }}>
                    <div style={{ fontSize: chico ? '1.5rem' : '2.6rem', fontWeight: 900, color: F.ok ? '#69f0ae' : '#ff5252', textShadow: '0 4px 20px rgba(0,0,0,0.7)' }}>{F.ok ? (e.combo > 1 ? `¡BIEN! 🔥×${e.combo}` : '¡BIEN! ✅') : F.agotado ? '⏰ ¡Tiempo!' : '¡Al suelo!'}</div>
                    {!F.ok && <div style={{ ...caja, display: 'inline-block', marginTop: 6, fontSize: chico ? '0.8rem' : '1rem' }}>Era: <b style={{ color: '#ffd54f' }}>{F.correcta}</b>{F.explicacion ? <div style={{ fontSize: '0.85em', color: '#cfe3f7', marginTop: 2 }}>{F.explicacion}</div> : null}</div>}
                </div>
            )}
            {A && !F && <div key={A.id} style={{ position: 'absolute', top: '42%', left: 0, right: 0, textAlign: 'center', zIndex: 6, pointerEvents: 'none' }}><span style={{ ...caja, fontWeight: 900, fontSize: chico ? '0.95rem' : '1.4rem', color: A.color }}>{A.t}</span></div>}
            {e.terminado && n > 1 && !A && <div style={{ position: 'absolute', top: '44%', left: 0, right: 0, textAlign: 'center', fontSize: chico ? '1.1rem' : '1.6rem', fontWeight: 900, color: e.eliminado ? '#ff8a80' : '#ffd600', textShadow: '0 4px 20px #000', pointerEvents: 'none', zIndex: 6 }}>{e.eliminado ? '❌ Fuera' : `🏁 ${fmtT(e.tFinal)}`}{est?.cierre != null && !e.eliminado ? <div style={{ fontSize: '0.6em', color: 'white' }}>Esperando al resto… {est.cierre} s</div> : null}</div>}
            {/* a varios en táctil: joystick flotante en el lado de fuera de su cuarto (se esconde con la pregunta) */}
            {tactil && n > 1 && !q && !e.terminado && (
                <ZonaJoystick color={color} radio={radioJoy} onCambio={(o) => m()?.setEntradaTactil(j, { ...o, joystick: true })}
                    estilo={{ bottom: 8, top: '45%', ...(ladoFuera(j) === 'izq' ? { left: 8 } : { right: 8 }), width: '46%' }} />
            )}
            {/* frenar en táctil (1 jugador; a varios se frena con el joystick hacia abajo) */}
            {tactil && n === 1 && !q && !e.terminado && (
                <button onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); ev.currentTarget.setPointerCapture?.(ev.pointerId); m()?.setEntradaTactil(j, { frenar: 1 }); }}
                    onPointerUp={() => m()?.setEntradaTactil(j, { frenar: 0 })} onPointerCancel={() => m()?.setEntradaTactil(j, { frenar: 0 })}
                    style={{ position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 4, width: chico ? 54 : 70, height: chico ? 54 : 70, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', background: 'rgba(183,28,28,0.35)', color: 'white', fontWeight: 900, fontSize: '0.68rem', touchAction: 'none' }}>FRENAR</button>
            )}
            {tactil && n === 1 && !q && est?.fase === 'carrera' && !e.terminado && e.puerta === 0 && e.kmh < 40 && (
                <div style={{ position: 'absolute', bottom: chico ? 76 : 96, left: 0, right: 0, textAlign: 'center', zIndex: 3, pointerEvents: 'none', color: 'white', fontWeight: 700, fontSize: '0.85rem', textShadow: '0 2px 6px #000' }}>👆 Arrastra el dedo a los lados para girar</div>
            )}
        </>);
    };

    return (
        <div onPointerDown={(ev) => { if ((ev.pointerType === 'touch' || ev.pointerType === 'pen') && !tactil) setTactil(true); m()?.despertarAudio(); }} onContextMenu={(ev) => ev.preventDefault()}
            style={{ position: 'fixed', inset: 0, background: '#000', overflow: 'hidden', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', fontFamily: FUENTE }}>
            <div ref={contRef} style={{ position: 'absolute', inset: 0 }} />
            {cargando && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 40, background: 'linear-gradient(165deg,#081627 0%,#0f3256 60%,#3a7db5 100%)', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', padding: 20 }}>
                    <div style={{ fontSize: '3rem' }}>🏔️</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{cargando}</div>
                    {!cargando.startsWith('⚠️') ? <div style={{ color: '#cfe3f7', fontSize: '0.9rem' }}>Relieve real y pistas de OpenStreetMap · {config.nombrePista}</div>
                        : <button style={boton('rgba(255,255,255,0.14)')} onClick={onSalir}>← Volver</button>}
                </div>
            )}
            {config.mundo === 'real' && <div style={{ position: 'absolute', right: 6, bottom: 2, zIndex: 3, fontSize: '0.62rem', color: 'rgba(255,255,255,0.75)', textShadow: '0 1px 2px #000', pointerEvents: 'none' }}>Relieve: Terrarium (SRTM, EU-DEM) · Pistas: © colaboradores de OpenStreetMap</div>}
            {Array.from({ length: n }, (_, j) => (
                <div key={j} style={{ position: 'absolute', ...zonaDe(n, j, apaisada), overflow: 'hidden' }}>
                    {n === 1 && <ZonaGiro onGiro={(g) => m()?.setEntradaTactil(j, { giro: g })} />}
                    {hud(j)}
                    {conMandos && <div style={{ position: 'absolute', top: compacto ? 78 : 96, left: 8, zIndex: 8 }}><PilotoEnJuego ctrl={ctrl} i={j} color={ests[j]?.color || COLORES_JUGADOR[j]} /></div>}
                </div>
            ))}
            {n > 1 && (n === 2 ? <div style={{ position: 'absolute', zIndex: 8, background: '#000', ...(apaisada ? { left: 'calc(50% - 2px)', width: 4, top: 0, bottom: 0 } : { top: 'calc(50% - 2px)', height: 4, left: 0, right: 0 }) }} />
                : <><div style={{ position: 'absolute', zIndex: 8, background: '#000', top: 'calc(50% - 2px)', height: 4, left: 0, right: 0 }} /><div style={{ position: 'absolute', zIndex: 8, background: '#000', left: 'calc(50% - 2px)', width: 4, top: 0, height: n === 3 ? '50%' : '100%' }} /></>)}
            {/* botones: arriba a la derecha (a varios, en el centro) */}
            <div style={{ position: 'absolute', zIndex: 20, display: 'flex', gap: 5, ...(n > 1 ? { top: 'calc(50% - 17px)', left: '50%', transform: 'translateX(-50%)' } : { top: 8, right: 8 }) }}>
                <button style={btn} title="Salir" onClick={() => { m()?.pausar(true); onSalir(); }}>✕</button>
                <button style={btn} title="Pausa (Esc)" onClick={() => setPausa(p => !p)}>{pausa ? '▶️' : '⏸'}</button>
                <button style={btn} title="Sonido" onClick={() => { m()?.setSonido(!sonido); setSonido(!sonido); }}>{sonido ? '🔊' : '🔇'}</button>
                <button style={{ ...btn, background: tactil ? '#0277bd' : caja.background }} title="Mandos en pantalla (monitor táctil)" onClick={() => setTactil(t => !t)}>🕹️</button>
                {vrDisp && <button style={{ ...btn, background: 'linear-gradient(135deg,#7c4dff,#3949ab)' }} title="Jugar con las gafas de realidad virtual" onClick={() => { m()?.despertarAudio(); m()?.entrarVR()?.catch?.((e) => console.warn('VR:', e)); }}>🥽 VR</button>}
                {est?.fase === 'carrera' && <button style={{ ...btn, fontSize: '0.75rem' }} title="Terminar ya" onClick={() => m()?.rendirse()}>🏁</button>}
            </div>
            {enVR && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 35, background: 'linear-gradient(165deg,#081627 0%,#1a237e 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'white', textAlign: 'center', padding: 20 }}>
                    <div style={{ fontSize: '3rem' }}>🥽</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>Jugando con las gafas</div>
                    <div style={{ color: '#cfe3f7', maxWidth: 520, lineHeight: 1.5 }}>Joystick: girar · Gatillo derecho: agacharse · Gatillo izquierdo o agarre: frenar · B: cambiar la vista (detrás / esquiador) · En las preguntas: A, B, X, Y</div>
                    <button style={boton('rgba(255,255,255,0.14)')} onClick={() => m()?.salirVR()}>Salir de la realidad virtual</button>
                </div>
            )}
            {pausa && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(4,14,30,0.72)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: 'white' }}>
                    <div style={{ fontSize: '2.4rem', fontWeight: 900 }}>⏸ Pausa</div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button style={boton(`linear-gradient(135deg,${HIELO},#0277bd)`)} onClick={() => setPausa(false)}>▶️ Seguir</button>
                        <button style={boton('rgba(255,255,255,0.14)')} onClick={() => { m()?.pausar(true); onSalir(); }}>⛷️ Volver al menú</button>
                    </div>
                    {est?.calidad && <div style={{ color: '#9ec9ee', fontSize: '0.8rem' }}>Calidad {est.calidad} · resolución ×{est.pr}</div>}
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════ RESULTADOS ════════════════════════════════════
const ordenar = (lista) => [...lista].sort((a, b) => (a.dnf - b.dnf) || (a.dnf ? b.puntos - a.puntos : a.tiempo - b.tiempo));

function ModalEnviarProfe({ jugadores, fuente, config, onClose }) {
    const [nombresA, setNombresA] = useState(() => jugadores.map(j => (/^(Tú|Jugador \d)$/.test(j.nombre || '') ? '' : j.nombre)));
    const [curso, setCurso] = useState('');
    const [codigo, setCodigo] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [error, setError] = useState('');
    const varios = jugadores.length > 1;
    const enviar = async () => {
        for (const x of nombresA) { const v = validarNombre(x); if (!v.ok) { setError(v.mensaje); return; } }
        const code = codigo.trim().toUpperCase(); if (!code) { setError('Escribe el código del profesor.'); return; }
        setEnviando(true); setError('');
        try {
            const codigoDoc = await getDoc(doc(db, 'codigos_profesor', code));
            if (!codigoDoc.exists()) { setError('Código no encontrado.'); setEnviando(false); return; }
            const lista = jugadores.map((r, i) => {
                const intentos = r.aciertos + r.fallos;
                return {
                    nombre: nombresA[i].trim(), curso: curso.trim(), aciertos: r.aciertos, intentos, porcentaje: intentos ? Math.round((r.aciertos / intentos) * 100) : 0,
                    tiempo: r.tiempo, tiempoFormateado: fmtT(r.tiempo), puntos: r.puntos, caidas: r.caidas, saltos: r.saltos || 0, puertasSaltadas: r.saltadas, comboMax: r.comboMax, terminado: !r.dnf,
                    preguntas: (r.preguntas || []).slice(0, 50).map(p => ({ enunciado: String(p.enunciado || '').slice(0, 200), dada: String(p.dada || ''), correcta: String(p.correcta || ''), ok: !!p.ok })),
                };
            });
            await addDoc(collection(db, 'informes_juegos'), {
                tipo: 'ESQUI', modalidad: `${config.puertas} puertas · ${config.nPreg} preguntas · ${config.trazado}${varios ? ` · ${jugadores.length} jugadores (${config.modo})` : ''}`, fecha: new Date(),
                recursoId: fuente.recurso?.id || fuente.tipo, recursoTitulo: fuente.titulo, hoja: fuente.hoja ? textoHojas(fuente.hoja) : 'General', codigoProfesor: code, jugadores: lista,
            });
            lista.forEach(j => guardarRegistroLocal('ESQUI', { titulo: fuente.titulo, aciertos: j.aciertos, intentos: j.intentos, porcentaje: j.porcentaje, nombre: j.nombre, curso: j.curso, via: 'profesor' }));
            setEnviado(true);
        } catch (e) { setError('Error: ' + e.message); }
        setEnviando(false);
    };
    const inp = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 14 }}>
            <div style={{ background: '#0b1f3a', border: `1px solid ${HIELO}55`, borderRadius: 20, width: '100%', maxWidth: 380, padding: '24px 26px', color: 'white', fontFamily: FUENTE, maxHeight: '92vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                    <h3 style={{ margin: 0, color: HIELO }}>📤 Enviar al profesor</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                </div>
                {enviado ? (
                    <div style={{ textAlign: 'center', padding: '16px 0' }}><div style={{ fontSize: '3rem' }}>✅</div><div style={{ color: '#2ecc71', fontWeight: 700 }}>¡Informe enviado!</div>
                        <button onClick={onClose} style={{ ...boton('rgba(255,255,255,0.12)'), marginTop: 14 }}>Cerrar</button></div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {jugadores.map((r, i) => <input key={i} value={nombresA[i]} onChange={ev => { const v = ev.target.value; setNombresA(x => { const c = [...x]; c[i] = v; return c; }); }} placeholder={varios ? `Nombre y apellido · ${r.nombre}` : 'Nombre y apellido'} style={{ ...inp, borderColor: varios ? r.color : inp.border }} />)}
                        <input value={curso} onChange={ev => setCurso(ev.target.value)} placeholder="Curso (ej. 3º ESO A)" style={inp} />
                        <input value={codigo} onChange={ev => setCodigo(ev.target.value.toUpperCase())} placeholder="Código del profesor" style={{ ...inp, letterSpacing: 2, fontWeight: 700 }} />
                        {error && <div style={{ color: '#ff8a80', fontSize: '0.8rem' }}>⚠ {error}</div>}
                        <button onClick={enviar} disabled={enviando} style={boton(enviando ? '#555' : `linear-gradient(135deg,${HIELO},#0277bd)`)}>{enviando ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}

function PantallaResultados({ jugadores, fuente, config, onRepetir, onMenu, onSalir }) {
    const [modal, setModal] = useState(false);
    const varios = jugadores.length > 1;
    const clasif = ordenar(jugadores);
    const [record, setRecord] = useState(null);
    useEffect(() => {
        jugadores.forEach(r => {
            const intentos = r.aciertos + r.fallos;
            guardarRegistroLocal('ESQUI', { titulo: `${fuente.titulo}${varios ? ` · ${r.nombre}` : ''}`, aciertos: r.aciertos, intentos, porcentaje: intentos ? Math.round((r.aciertos / intentos) * 100) : 0, via: 'juego' });
        });
        // récord local (por número de puertas y trazado)
        if (!varios && !jugadores[0].dnf) {
            const clave = `${config.puertas}_${config.trazado}`, recs = leerLS(LS_REC, {});
            const ant = recs[clave];
            if (!ant || jugadores[0].tiempo < ant.tiempo) { recs[clave] = { tiempo: jugadores[0].tiempo, puntos: jugadores[0].puntos, fecha: Date.now() }; try { localStorage.setItem(LS_REC, JSON.stringify(recs)); } catch { /* */ } setRecord({ nuevo: true, ant }); }
            else setRecord({ nuevo: false, ant });
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const fila = { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' };
    const caja = { background: 'rgba(255,255,255,0.08)', border: `1px solid ${HIELO}44`, borderRadius: 20, padding: '18px 22px', width: '100%', maxWidth: 560, marginBottom: 18, boxSizing: 'border-box' };
    const r0 = jugadores[0];
    const hayPreg = jugadores.some(r => r.aciertos + r.fallos > 0);
    return (
        <div style={{ ...fondo, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 16px 40px' }}>
            {varios ? (<>
                <div style={{ fontSize: '3rem' }}>🏆</div>
                <h1 style={{ ...titulo, marginBottom: 16, textAlign: 'center' }}>{clasif[0].dnf ? 'Nadie llegó a meta' : `¡Gana ${clasif[0].nombre}!`}</h1>
                <div style={{ ...caja, maxWidth: 760, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem', fontVariantNumeric: 'tabular-nums' }}>
                        <thead><tr style={{ color: HIELO, textAlign: 'left' }}><th style={{ padding: 6 }}>#</th><th>Esquiador</th><th>Tiempo</th><th>⭐</th>{hayPreg && <th>✅/❌</th>}<th>💥</th><th>🔥</th><th>🚩</th></tr></thead>
                        <tbody>{clasif.map((r, i) => (
                            <tr key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                <td style={{ padding: '8px 6px', fontSize: '1.2rem' }}>{r.dnf ? '—' : ['🥇', '🥈', '🥉', '4.º'][i]}</td>
                                <td style={{ fontWeight: 800, color: r.color }}>{r.nombre}</td>
                                <td style={{ fontWeight: 800 }}>{r.dnf ? 'No terminó' : fmtT(r.tiempo)}{r.penal > 0 && !r.dnf ? <span style={{ color: '#ff8a80', fontSize: '0.8em' }}> (+{r.penal})</span> : null}</td>
                                <td style={{ color: '#ffd54f' }}>{r.puntos}</td>
                                {hayPreg && <td>{r.aciertos}/{r.fallos}</td>}
                                <td>{r.caidas}</td><td>×{r.comboMax}</td><td>{r.saltadas}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                    <div style={{ color: '#9ec9ee', fontSize: '0.78rem', marginTop: 8 }}>Gana el mejor tiempo (con las penalizaciones de las puertas saltadas). 💥 caídas · 🔥 mejor racha · 🚩 puertas saltadas.</div>
                </div>
            </>) : (<>
                <div style={{ fontSize: '3rem' }}>{r0.dnf ? '❄️' : record?.nuevo ? '🏅' : '🏁'}</div>
                <h1 style={{ ...titulo, marginBottom: 6 }}>{r0.dnf ? '¡Descenso no completado!' : '¡Descenso completado!'}</h1>
                {record?.nuevo && <div style={{ color: '#ffd54f', fontWeight: 800, marginBottom: 12 }}>🏅 ¡Nuevo récord en esta pista!{record.ant ? ` (antes ${fmtT(record.ant.tiempo)})` : ''}</div>}
                {record && !record.nuevo && record.ant && <div style={{ color: '#cfe3f7', marginBottom: 12 }}>Tu récord: {fmtT(record.ant.tiempo)}</div>}
                <div style={caja}>
                    <div style={fila}><span>⏱ Tiempo</span><b>{r0.dnf ? '—' : fmtT(r0.tiempo)}</b></div>
                    {r0.penal > 0 && <div style={{ ...fila, color: '#ff8a80' }}><span>🚩 Puertas saltadas</span><b>{r0.saltadas} (+{r0.penal} s)</b></div>}
                    <div style={fila}><span>⭐ Puntos</span><b style={{ color: '#ffd54f' }}>{r0.puntos}</b></div>
                    {hayPreg && <div style={fila}><span>✅ Aciertos / ❌ fallos</span><b>{r0.aciertos} / {r0.fallos}</b></div>}
                    <div style={fila}><span>🔥 Mejor racha</span><b>×{r0.comboMax}</b></div>
                    {r0.saltos > 0 && <div style={fila}><span>🛫 Saltos · el más largo</span><b>{r0.saltos} · {String(r0.mejorSalto).replace('.', ',')} s</b></div>}
                    <div style={{ ...fila, borderBottom: 'none' }}><span>💥 Caídas</span><b>{r0.caidas}</b></div>
                </div>
            </>)}
            {jugadores.map((r, k) => r.preguntas?.length > 0 && (!varios || r.preguntas.some(p => !p.ok)) && (
                <div key={k} style={caja}>
                    <h3 style={{ margin: '0 0 10px', color: varios ? r.color : HIELO }}>{varios ? `Fallos de ${r.nombre}` : 'Preguntas'}</h3>
                    {r.preguntas.filter(p => !varios || !p.ok).map((p, i) => (
                        <div key={i} style={{ padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: '0.9rem' }}>
                            <div>{p.ok ? '✅' : '❌'} {p.enunciado}</div>
                            {!p.ok && <div style={{ color: '#ffcc80', fontSize: '0.82rem' }}>{p.agotado ? 'Se acabó el tiempo · ' : `Respondiste «${p.dada}» · `}era «{p.correcta}»</div>}
                        </div>
                    ))}
                </div>
            ))}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                {hayPreg && <button style={boton('linear-gradient(135deg,#7b2fff,#4a00e0)')} onClick={() => setModal(true)}>📤 Enviar al profesor</button>}
                <button style={boton('linear-gradient(135deg,#00b09b,#96c93d)')} onClick={onRepetir}>🔁 Otra bajada</button>
                <button style={boton(`linear-gradient(135deg,${HIELO},#0277bd)`)} onClick={onMenu}>⛷️ Volver al menú</button>
                <button style={boton('rgba(255,255,255,0.12)')} onClick={onSalir}>🏠 Salir</button>
            </div>
            {modal && <ModalEnviarProfe jugadores={jugadores} fuente={fuente} config={config} onClose={() => setModal(false)} />}
        </div>
    );
}

/** Entre turnos: marcador y «pasa el dispositivo». */
function PantallaTurno({ config, hechos, siguiente, onSeguir, onSalir, onMenu }) {
    return (
        <div style={{ ...fondo, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center' }}>
            {hechos.length > 0 && (
                <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: '14px 20px', marginBottom: 22, width: '100%', maxWidth: 420 }}>
                    <div style={{ color: HIELO, fontWeight: 800, fontSize: '0.82rem', letterSpacing: 1, marginBottom: 8 }}>MARCADOR</div>
                    {ordenar(hechos).map((r, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontVariantNumeric: 'tabular-nums' }}>
                            <span style={{ color: r.color, fontWeight: 800 }}>{r.dnf ? '—' : `${i + 1}.º`} {r.nombre}</span><span>{r.dnf ? 'No terminó' : fmtT(r.tiempo)} · ⭐{r.puntos}</span>
                        </div>
                    ))}
                </div>
            )}
            <div style={{ fontSize: '3rem' }}>📱➡️</div>
            <h1 style={{ ...titulo, color: COLORES_JUGADOR[siguiente] }}>Turno de {config.nombres[siguiente]}</h1>
            <p style={{ color: '#cfe3f7', maxWidth: 420, lineHeight: 1.5 }}>Pásale el dispositivo. {hechos.length ? 'Verás el fantasma de la mejor bajada hasta ahora.' : ''}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button style={{ ...boton(`linear-gradient(135deg,${ROJO},#c62828)`), fontSize: '1.15rem', padding: '14px 34px' }} onClick={onSeguir}>⛷️ ¡Listo!</button>
                <button style={boton('rgba(255,255,255,0.12)')} onClick={onMenu}>⛷️ Menú</button>
                <button style={boton('rgba(255,255,255,0.12)')} onClick={onSalir}>← Salir</button>
            </div>
        </div>
    );
}

// ═══════════════════════════ RAÍZ ══════════════════════════════════════════
/**
 * Slalom 3D.
 *  · recurso / hojaInicial: entra directamente con ese recurso (p. ej. desde GamePlayer).
 */
export default function EsquiGame3D(props) {
    return <div style={{ position: 'fixed', inset: 0, zIndex: 9990, overflowY: 'auto', background: '#081627' }}><EsquiInterno {...props} /></div>;
}
function EsquiInterno({ alTerminar, onExit, recurso: recursoProp = null, hojaInicial = 'General' }) {
    const desdeRecurso = recursoProp ? { tipo: 'recurso', titulo: recursoProp.titulo, recurso: recursoProp, hoja: hojaInicial, preguntas: preguntasDeRecursoEsqui(filtrarHojas(categoriasDeRecurso(recursoProp), hojaInicial)) } : null;
    const [fase, setFase] = useState(desdeRecurso ? 'CONFIG' : 'PREVIO');
    const [fuente, setFuente] = useState(desdeRecurso);
    const [config, setConfig] = useState(null);
    const [turno, setTurno] = useState(0);
    const [hechos, setHechos] = useState([]);
    const [resultado, setResultado] = useState(null);
    const [clave, setClave] = useState(0);
    const salaRef = useRef(null); // sala de móviles-mando (se mantiene entre bajadas)
    // mandos micro:bit (los mismos de los juegos; se guardan en este navegador)
    const [mandos, setMandosE] = useState(() => ({ activos: false, invertir: false, ...leerLS('pikt_esqui_mandos', {}) }));
    const setMandos = (v) => { setMandosE(v); try { localStorage.setItem('pikt_esqui_mandos', JSON.stringify(v)); } catch { /* */ } };
    const [nCfg, setNCfg] = useState(1);
    const acepta = (ev) => ev.tipo === 'futbol' || ev.tipo === 'letra';
    const conMicrobit = !!mandos.activos && config?.controles !== 'movil';
    const ctrlMandos = useMandosOvni(!!mandos.activos, fase === 'JUEGO' && config ? (config.modo === 'turnos' ? 1 : config.n) : nCfg, { acepta });
    const cerrarSala = () => { salaRef.current?.cerrar(); salaRef.current = null; salaRef.creando = null; };
    useEffect(() => cerrarSala, []);
    const salir = () => { cerrarSala(); (alTerminar || onExit)?.(); };
    // preguntas de la partida (en pantalla dividida, solo de elegir)
    const pregDe = (c) => {
        let l = fuente.tipo === 'banco' ? preguntasDelBanco({ categorias: fuente.cats, dificultades: fuente.difs, cuantas: 40 }) : barajar(fuente.preguntas);
        if (c.modo === 'dividida' && c.n > 1 && c.controles !== 'movil') l = aSoloElegir(l); // con móviles cada uno escribe en el suyo
        // con mandos micro:bit: solo preguntas de 4 respuestas (A, B, C, D)
        if (mandos.activos && c.controles !== 'movil') { const cuatro = aSoloElegir(l).filter(q => q.opciones?.length === 4); l = cuatro.length ? cuatro : aSoloElegir(l); }
        return l;
    };
    const [preguntas, setPreguntas] = useState([]);
    const empezar = (c) => { setConfig(c); if (c.controles === 'movil') { setFase('SALA'); return; } setPreguntas(pregDe(c)); setHechos([]); setTurno(0); setClave(k => k + 1); setFase(c.modo === 'turnos' ? 'TURNO' : 'JUEGO'); };
    const empezarMoviles = (n) => {
        const c = { ...config, n, modo: n > 1 ? 'dividida' : 'solo', nombres: (config.nombresTodos || config.nombres).slice(0, n), nombresTodos: config.nombresTodos || config.nombres };
        setConfig(c); setPreguntas(pregDe(c)); setClave(k => k + 1); setFase('JUEGO');
    };

    if (fase === 'PREVIO') return <PantallaPrevia onSalir={salir} onElegir={(f) => { setFuente(f); setFase('CONFIG'); }} />;
    if (fase === 'SALA') return <PantallaSala config={{ ...config, nombres: config.nombresTodos || config.nombres }} salaRef={salaRef} onVolver={() => setFase('CONFIG')} onEmpezar={empezarMoviles} />;
    if (fase === 'CONFIG') return <PantallaConfig mandos={mandos} setMandos={setMandos} ctrl={ctrlMandos} onCambioN={setNCfg} fuente={fuente} onVolver={() => (recursoProp ? salir() : setFase('PREVIO'))} onEmpezar={empezar} />;
    if (fase === 'RESULTADO' && resultado) return <PantallaResultados jugadores={resultado} fuente={fuente} config={config} onRepetir={() => setFase(config.controles === 'movil' ? 'SALA' : 'CONFIG')} onMenu={() => setFase(recursoProp ? 'CONFIG' : 'PREVIO')} onSalir={salir} />;
    if (fase === 'TURNO') return <PantallaTurno config={config} hechos={hechos} siguiente={turno} onSalir={salir} onMenu={() => setFase(recursoProp ? 'CONFIG' : 'PREVIO')} onSeguir={() => { setClave(k => k + 1); setFase('JUEGO'); }} />;
    // JUEGO
    const porTurnos = config.modo === 'turnos';
    const mejor = ordenar(hechos)[0];
    const fantasmas = porTurnos && mejor && !mejor.dnf ? [{ nombre: mejor.nombre, color: mejor.color, muestras: mejor.grabacion }] : [];
    const nombres = porTurnos ? [config.nombres[turno]] : config.nombres;
    return (
        <Descenso key={clave} config={config} preguntas={preguntas} fuente={fuente} fantasmas={fantasmas} nombres={nombres}
            colores={porTurnos ? [COLORES_JUGADOR[turno]] : undefined} dorsales={porTurnos ? [turno + 1] : undefined}
            sala={config.controles === 'movil' ? salaRef.current : null}
            mandos={conMicrobit ? { ...mandos, ctrl: ctrlMandos } : null}
            onSalir={() => setFase(recursoProp ? 'CONFIG' : 'PREVIO')}
            onFin={(r) => {
                if (porTurnos) {
                    const yo = { ...r.jugadores[0], nombre: config.nombres[turno], color: COLORES_JUGADOR[turno] };
                    const todos = [...hechos, yo];
                    setHechos(todos);
                    if (turno + 1 < config.n) { setTurno(turno + 1); setPreguntas(pregDe(config)); setFase('TURNO'); }
                    else { setResultado(todos.map(x => ({ ...x, grabacion: undefined }))); setFase('RESULTADO'); }
                } else { setResultado(r.jugadores.map(x => ({ ...x, grabacion: undefined }))); setFase('RESULTADO'); }
            }} />
    );
}
