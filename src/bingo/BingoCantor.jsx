// 🎱 Bingo de clase: cantor automático de las 90 bolas con voz de sala de bingo.
// Modos: clásico (con frases: «el 15, la niña bonita»), sumas, restas,
// multiplicaciones y divisiones, divisiones y mezcla (sale la operación y en el
// cartón se marca el resultado). Panel 1-90, lista de bolas, comprobación de
// línea/bingo por nº de cartón e impresión de cartones con serie.
import React, { useEffect, useRef, useState } from 'react';
import {
    MODOS_BINGO, modoBingo, prepararBombo, textoOperacion, generarCarton,
    comprobarCarton, nuevaSerie, limpiarSerie,
} from './bingoMotor.js';
import { TEMAS_VOCAB, IDIOMAS_VOCAB, MIN_TEMAS, vocab, palabra, bolasDeTemas, serieConTemas, temasDeSerie, generarCartonVocab } from './vocabularioBingo.js';
import { IDIOMAS_BINGO, clipsPalabra, clipsFrase, clipsCanto, clipsOperacion, moteDe, textoCanto } from './idiomasBingo.js';
import { decir, callar, despertarVoz, precargar, sonidoBombo, sonidoBolaSale, sonidoPremio, setVolumenVoz } from './vozBingo.js';
import { imprimirCartones, COLORES_CARTON } from './cartonesBingo.js';
import { guardarRegistroLocal } from '../utils/registrosLocales.js';

const KEY_CFG = 'pikt_bingo_cfg';
const ORO = '#fbbf24';

// Color de la bola por decena (como en las salas)
const COLOR_DECENA = ['#e11d48', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#2563eb', '#7c3aed', '#c026d3', '#be123c'];
const colorBola = (n) => COLOR_DECENA[Math.min(8, Math.floor((n === 90 ? 89 : n) / 10))];

const CFG_DEFECTO = {
    idioma: 'es', modo: 'CLASICO', dificil: false, velocidad: 6, velocidadOp: 12, frases: true,
    decirResultado: true, repetirOp: true, voz: true, volumen: 1, serie: '',
    temas: TEMAS_VOCAB.map(t => t.id), vocLlamada: 'VOZ', vocCarton: 'PALABRA', vocMostrar: false, serieVocab: '',
};

function leerCfg(primaria) {
    try {
        const c = JSON.parse(localStorage.getItem(KEY_CFG) || 'null');
        if (c && typeof c === 'object') return { ...CFG_DEFECTO, ...c, idioma: IDIOMAS_BINGO[c.idioma] ? c.idioma : 'es' };
    } catch { /* nada */ }
    return primaria ? { ...CFG_DEFECTO, velocidad: 8, velocidadOp: 15 } : { ...CFG_DEFECTO };
}
const guardarCfg = (c) => { try { localStorage.setItem(KEY_CFG, JSON.stringify(c)); } catch { /* nada */ } };

const azar = (a, b) => a + Math.random() * (b - a);
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
const INTROS = ['intro_1', 'intro_2', 'intro_3', 'intro_4', 'intro_5', 'intro_6'];
const dormir = (ms) => new Promise(r => setTimeout(r, ms));

const CSS = `
@keyframes bingoGira { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes bingoSale { 0% { transform: scale(.2) translateY(60px); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); } }
@keyframes bingoLatido { 0%,100% { box-shadow: 0 0 0 0 rgba(251,191,36,.9); } 50% { box-shadow: 0 0 0 7px rgba(251,191,36,0); } }
@keyframes bingoBrillo { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
.bingo-main { display: grid; grid-template-columns: minmax(300px, 430px) 1fr; gap: 22px; align-items: start; }
.bingo-panel { display: grid; grid-template-columns: repeat(10, 1fr); gap: 6px; }
@media (max-width: 920px) { .bingo-main { grid-template-columns: 1fr; } }
@media (max-width: 520px) { .bingo-panel { gap: 3px; } }
.bingo-btn { border: none; border-radius: 14px; font-weight: 900; cursor: pointer; padding: 12px 16px; font-size: 1rem; transition: transform .12s, filter .12s; font-family: inherit; }
.bingo-btn:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.08); }
.bingo-btn:disabled { opacity: .45; cursor: not-allowed; }
`;

// ─── Bola ────────────────────────────────────────────────────────────────────
function Bola({ n, tam = 190, oculta = false, clave, emoji = null }) {
    const color = n && !oculta ? colorBola(n) : '#64748b';   // oculta: gris, el color daría pista
    return (
        <div key={clave} style={{
            width: tam, height: tam, borderRadius: '50%', flexShrink: 0,
            background: `radial-gradient(circle at 32% 28%, #fff 0 18%, ${color} 19% 100%)`,
            boxShadow: `inset -${tam * 0.06}px -${tam * 0.08}px ${tam * 0.12}px rgba(0,0,0,.35), 0 ${tam * 0.06}px ${tam * 0.15}px rgba(0,0,0,.5)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: clave ? 'bingoSale .55s cubic-bezier(.2,1.4,.4,1)' : 'none',
        }}>
            <div style={{
                width: emoji ? '78%' : '58%', height: emoji ? '78%' : '58%', borderRadius: '50%', background: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 900, fontSize: tam * (emoji ? 0.42 : 0.3), color: '#111', boxShadow: 'inset 0 -3px 6px rgba(0,0,0,.15)',
            }}>{emoji || (oculta || !n ? '?' : n)}</div>
        </div>
    );
}

// ─── Cartón (vista en pantalla) ─────────────────────────────────────────────
// voc = { idioma, contenido } en el bingo de vocabulario
function CartonVista({ carton, salidas, color = '#e11d48', lineaResaltada = [], voc = null }) {
    return (
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 4, tableLayout: 'fixed' }}>
            <tbody>
                {carton.map((fila, f) => (
                    <tr key={f} style={{ outline: lineaResaltada.includes(f) ? `3px solid ${ORO}` : 'none', borderRadius: 8 }}>
                        {fila.map((v, c) => {
                            const marcado = v != null && salidas?.has(v);
                            return (
                                <td key={c} style={{
                                    height: voc ? 74 : 42, borderRadius: 8, textAlign: 'center', fontWeight: 900, fontSize: voc ? '.9rem' : '1.25rem', padding: voc ? 2 : undefined, overflowWrap: 'anywhere',
                                    background: v == null ? 'repeating-linear-gradient(45deg,#f1f5f9,#f1f5f9 6px,#fff 6px,#fff 12px)' : marcado ? color : '#fff',
                                    color: marcado ? '#fff' : '#111', border: `2px solid ${color}`,
                                }}>{voc ? <>
                                    {voc.contenido !== 'PALABRA' && <div style={{ fontSize: '1.9rem', lineHeight: 1.15 }}>{vocab(v).emoji}</div>}
                                    {voc.contenido !== 'IMAGEN' && <div lang={voc.idioma}>{palabra(v, voc.idioma)}</div>}
                                </> : v ?? ''}</td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

// ─── Pantalla de impresión de cartones ──────────────────────────────────────
function ImprimirCartones({ serieInicial, onSerie, onVolver, voc = null, setCfg }) {
    const [serie, setSerie] = useState(() => (voc ? (serieInicial ? serieInicial.slice(0, -3) : '') : serieInicial) || nuevaSerie());
    const [cantidad, setCantidad] = useState(25);
    const [desde, setDesde] = useState(1);
    const [porPagina, setPorPagina] = useState(voc ? 2 : 3);
    const [titulo, setTitulo] = useState('BINGO');
    const [colorId, setColorId] = useState('rojo');
    const [nombre, setNombre] = useState(true);
    const col = COLORES_CARTON.find(x => x.id === colorId) || COLORES_CARTON[0];
    const base = limpiarSerie(serie) || 'PIKT';
    const s = voc ? serieConTemas(base.slice(0, 5), voc.temas) : base;
    const muestra = voc ? generarCartonVocab(s, desde) : generarCarton(s, desde);
    const campo = { padding: '10px 12px', borderRadius: 10, border: '2px solid #e5e7eb', fontSize: '1rem', fontWeight: 700, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
    const etiqueta = { fontWeight: 800, color: '#374151', fontSize: '.9rem', display: 'block', marginBottom: 6 };

    const imprimir = () => {
        onSerie(s);
        imprimirCartones({ serie: s, desde, cantidad, porPagina, titulo: titulo.trim() || 'BINGO', colorId, nombre, ...(voc ? { idioma: voc.idioma, contenido: voc.contenido } : {}) });
    };

    return (
        <div style={{ maxWidth: 940, margin: '0 auto', background: '#fff', borderRadius: 22, padding: 'clamp(16px,3vw,28px)', color: '#111', boxShadow: '0 20px 50px rgba(0,0,0,.35)' }}>
            <button className="bingo-btn" onClick={onVolver} style={{ background: '#f3f4f6', color: '#111', padding: '8px 14px', marginBottom: 14 }}>← Volver</button>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.8rem' }}>🖨️ Imprimir cartones</h2>
            <p style={{ margin: '0 0 18px', color: '#4b5563' }}>
                {voc ? <>Cartones de vocabulario en <b>{IDIOMAS_BINGO[voc.idioma].nombre}</b> con los {voc.temas.length} temas elegidos (12 casillas grandes). </> : <>Los mismos cartones sirven para el <b>clásico y todos los de operaciones</b>. </>}Apunta la <b>serie</b>: con ella y el número de cada cartón el cantor comprueba las líneas y los bingos.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                        <label style={etiqueta}>Serie de los cartones</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input value={serie} onChange={e => setSerie(limpiarSerie(e.target.value).slice(0, voc ? 5 : 8))} style={{ ...campo, letterSpacing: '.15em', textTransform: 'uppercase' }} />
                            <button className="bingo-btn" onClick={() => setSerie(nuevaSerie())} title="Serie nueva" style={{ background: '#fef3c7', color: '#92400e' }}>🎲</button>
                        </div>
                    </div>
                    {voc && (
                        <div>
                            <label style={etiqueta}>En las casillas</label>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {[['PALABRA', '🔤 Palabra'], ['IMAGEN', '🖼️ Imagen'], ['AMBAS', 'Las dos']].map(([id, t]) => (
                                    <button key={id} className="bingo-btn" onClick={() => setCfg({ vocCarton: id })} style={{ flex: 1, padding: '10px 8px', background: voc.contenido === id ? '#111827' : '#f3f4f6', color: voc.contenido === id ? '#fff' : '#111' }}>{t}</button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div>
                            <label style={etiqueta}>Cuántos cartones</label>
                            <input type="number" min={1} max={150} value={cantidad} onChange={e => setCantidad(Math.max(1, Math.min(150, Number(e.target.value) || 1)))} style={campo} />
                        </div>
                        <div>
                            <label style={etiqueta}>Empezar en el nº</label>
                            <input type="number" min={1} max={999} value={desde} onChange={e => setDesde(Math.max(1, Math.min(999, Number(e.target.value) || 1)))} style={campo} />
                        </div>
                    </div>
                    <div>
                        <label style={etiqueta}>Por página (A4)</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                            {(voc ? [1, 2] : [3, 6]).map(p => (
                                <button key={p} className="bingo-btn" onClick={() => setPorPagina(p)} style={{ flex: 1, background: porPagina === p ? '#111827' : '#f3f4f6', color: porPagina === p ? '#fff' : '#111' }}>
                                    {{ 1: '1 gigante', 2: '2 grandes', 3: '3 grandes', 6: '6 pequeños' }[p]}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label style={etiqueta}>Título del cartón</label>
                        <input value={titulo} maxLength={28} onChange={e => setTitulo(e.target.value)} style={campo} />
                    </div>
                    <div>
                        <label style={etiqueta}>Color</label>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {COLORES_CARTON.map(c => (
                                <button key={c.id} onClick={() => setColorId(c.id)} title={c.nombre} style={{ width: 36, height: 36, borderRadius: '50%', background: c.c, cursor: 'pointer', border: colorId === c.id ? '4px solid #fbbf24' : '3px solid #fff', boxShadow: '0 0 0 1px #d1d5db' }} />
                            ))}
                        </div>
                    </div>
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                        <input type="checkbox" checked={nombre} onChange={e => setNombre(e.target.checked)} /> Línea para el nombre
                    </label>
                </div>
                <div>
                    <label style={etiqueta}>Vista previa (cartón nº {desde})</label>
                    <div style={{ border: `3px solid ${col.c}`, background: col.claro, borderRadius: 14, padding: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', background: col.c, color: '#fff', borderRadius: 9, padding: '6px 12px', marginBottom: 4 }}>
                            <b style={{ letterSpacing: '.08em' }}>{titulo || 'BINGO'}</b>
                            <span style={{ fontSize: '.85rem' }}>Serie <b>{s}</b> · Nº <b>{String(desde).padStart(3, '0')}</b></span>
                        </div>
                        <CartonVista carton={muestra} color={col.c} voc={voc} />
                    </div>
                    <p style={{ color: '#6b7280', fontSize: '.85rem', marginTop: 10 }}>
                        Se imprimen los cartones del {desde} al {desde + cantidad - 1} ({Math.ceil(cantidad / porPagina)} página{Math.ceil(cantidad / porPagina) === 1 ? '' : 's'}). En el diálogo de imprimir puedes elegir «Guardar como PDF».
                    </p>
                    <button className="bingo-btn" onClick={imprimir} style={{ width: '100%', background: col.c, color: '#fff', fontSize: '1.15rem', padding: '14px' }}>🖨️ Imprimir cartones</button>
                </div>
            </div>
        </div>
    );
}

// ─── Modal de comprobar línea / bingo ───────────────────────────────────────
function ModalComprobar({ tipo, serieInicial, salidas, onVeredicto, onCerrar, voc = null }) {
    const [aviso, setAviso] = useState('');
    const [serie, setSerie] = useState(serieInicial || '');
    const [num, setNum] = useState('');
    const [res, setRes] = useState(null);   // { carton, lineas, bingo, faltan, valido }
    const [hecho, setHecho] = useState(false);
    const esBingo = tipo === 'BINGO';

    const comprobar = () => {
        const s = limpiarSerie(serie);
        const n = parseInt(num, 10);
        if (!s || !n) return;
        const carton = voc ? generarCartonVocab(s, n) : generarCarton(s, n);
        if (!carton) { setAviso('Esa serie no es de un cartón de vocabulario. Cópiala entera, tal como sale en el cartón.'); return; }
        const t = voc && temasDeSerie(s).join();
        if (voc && t !== [...voc.temas].sort((a, b) => a - b).join()) { setAviso('Ese cartón se imprimió con otros temas: no sirve para esta partida.'); return; }
        setAviso('');
        const r = comprobarCarton(carton, salidas);
        const valido = esBingo ? r.bingo : r.lineas.length > 0;
        setRes({ ...r, carton, valido, s, n });
        setHecho(true);
        onVeredicto(valido, { serie: s, num: n });
    };
    const manual = (valido) => { setHecho(true); setRes({ valido, manual: true }); onVeredicto(valido, null); };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10050, background: 'rgba(10,0,25,.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ background: '#fff', color: '#111', borderRadius: 22, padding: 'clamp(16px,3vw,26px)', width: 'min(620px, 100%)', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,.5)' }}>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.7rem' }}>{esBingo ? '🎉 ¡Han cantado BINGO!' : '📣 ¡Han cantado LÍNEA!'}</h2>
                <p style={{ margin: '0 0 14px', color: '#4b5563' }}>Escribe la serie y el número del cartón impreso para comprobarlo con las bolas que han salido.</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    <input value={serie} onChange={e => setSerie(limpiarSerie(e.target.value))} placeholder="Serie" style={{ flex: '1 1 120px', padding: '12px', borderRadius: 10, border: '2px solid #e5e7eb', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '.12em', textTransform: 'uppercase' }} />
                    <input value={num} onChange={e => setNum(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="Nº cartón" inputMode="numeric" autoFocus
                        onKeyDown={e => { if (e.key === 'Enter') comprobar(); }}
                        style={{ flex: '1 1 110px', padding: '12px', borderRadius: 10, border: '2px solid #e5e7eb', fontWeight: 800, fontSize: '1.1rem' }} />
                    <button className="bingo-btn" onClick={comprobar} disabled={!limpiarSerie(serie) || !num} style={{ background: '#111827', color: '#fff' }}>🔍 Comprobar</button>
                </div>
                {aviso && <div role="alert" style={{ marginBottom: 12, color: '#b91c1c', fontWeight: 700 }}>{aviso}</div>}
                {res && !res.manual && (
                    <div style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 800, marginBottom: 6 }}>Cartón {res.s} · Nº {String(res.n).padStart(3, '0')} — {res.aciertos}/{voc ? 12 : 15} marcados</div>
                        <CartonVista carton={res.carton} salidas={salidas} color={res.valido ? '#16a34a' : '#64748b'} lineaResaltada={res.lineas} voc={voc && { ...voc, contenido: voc.mostrar ? 'AMBAS' : 'IMAGEN' }} />
                        {!res.valido && res.faltan.length > 0 && (
                            <div style={{ marginTop: 8, color: '#b91c1c', fontWeight: 700 }}>
                                {esBingo ? `Faltan: ${res.faltan.map(n => (!voc ? n : voc.mostrar ? palabra(n, voc.idioma) : vocab(n).emoji)).join(', ')}` : 'Ninguna fila está completa todavía.'}
                            </div>
                        )}
                    </div>
                )}
                {res && (
                    <div style={{ padding: '14px', borderRadius: 14, textAlign: 'center', fontWeight: 900, fontSize: '1.4rem', marginBottom: 12, background: res.valido ? '#dcfce7' : '#fee2e2', color: res.valido ? '#166534' : '#991b1b' }}>
                        {res.valido ? (esBingo ? '✅ ¡Bingo correcto!' : '✅ ¡Línea correcta!') : '❌ No es correcto'}
                    </div>
                )}
                {!hecho && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
                        <span style={{ color: '#6b7280', fontSize: '.9rem' }}>¿Cartón de otro sitio? Compruébalo a mano:</span>
                        <button className="bingo-btn" onClick={() => manual(true)} style={{ background: '#dcfce7', color: '#166534', padding: '8px 12px' }}>✔ Es correcto</button>
                        <button className="bingo-btn" onClick={() => manual(false)} style={{ background: '#fee2e2', color: '#991b1b', padding: '8px 12px' }}>✖ No es correcto</button>
                    </div>
                )}
                <button className="bingo-btn" onClick={() => onCerrar(res?.valido ? res : null)} style={{ width: '100%', background: res?.valido && esBingo ? '#16a34a' : '#e11d48', color: '#fff', fontSize: '1.1rem' }}>
                    {res?.valido && esBingo ? '🏆 Terminar la partida' : hecho ? '▶️ Seguir jugando' : 'Cancelar y seguir'}
                </button>
            </div>
        </div>
    );
}

// ─── Componente principal ────────────────────────────────────────────────────
export default function BingoCantor({ onExit, primaria = false, modoInicial = null, idiomaInicial = null }) {
    const [pantalla, setPantalla] = useState('CONFIG');   // CONFIG | JUEGO | IMPRIMIR
    const [cfg, setCfgEstado] = useState(() => {
        const c = leerCfg(primaria);
        // 'MATES': el último modo usado, pero nunca el de vocabulario
        if (modoInicial === 'MATES') { if (c.modo === 'VOCAB') c.modo = 'CLASICO'; } else if (modoInicial) c.modo = modoInicial;
        if (idiomaInicial) c.idioma = idiomaInicial;
        if (c.modo === 'VOCAB' && !IDIOMAS_VOCAB.includes(c.idioma)) c.idioma = 'en';
        return c;
    });
    const setCfg = (cambios) => setCfgEstado(prev => { const c = { ...prev, ...cambios }; guardarCfg(c); return c; });

    // estado de la partida
    const [salidas, setSalidas] = useState([]);           // [{ n, op, revelada }]
    const [actual, setActual] = useState(null);           // { n, op, revelada, id }
    const [fase, setFase] = useState('listo');            // listo | girando | suspense | cantando | pensando | esperando | fin
    const [auto, setAuto] = useState(false);
    const [progreso, setProgreso] = useState(0);          // 0-1 de la espera actual
    const [lineaOk, setLineaOk] = useState(null);         // { serie, num } | true
    const [ganador, setGanador] = useState(null);
    const [modal, setModal] = useState(null);             // 'LINEA' | 'BINGO'
    const [pantallaCompleta, setPantallaCompleta] = useState(false);
    const [verPanel, setVerPanel] = useState(false);       // al acabar: ocultar el cartel para ver el panel

    const cfgRef = useRef(cfg); cfgRef.current = cfg;
    const autoRef = useRef(false);
    const modalRef = useRef(null);
    const finRef = useRef(false);
    const bomboRef = useRef([]);
    const idxRef = useRef(0);
    const ocupadoRef = useRef(false);
    const actualRef = useRef(null);
    const bucleRef = useRef(false);
    const montadoRef = useRef(true);
    const guardadoRef = useRef(false);

    // Nº de partida: al empezar otra o salir cambia, y lo que quede a medias de la anterior se abandona
    const partidaRef = useRef(0);
    const idi = () => cfgRef.current.idioma;
    const frase = (id) => clipsFrase(id, idi());
    const cantoClip = (n, conFrases) => clipsCanto(n, conFrases, idi());
    const opClips = (o) => clipsOperacion(o, idi());

    const modo = modoBingo(cfg.modo);
    const esOp = cfg.modo !== 'CLASICO';   // hay tiempo para pensar antes de revelar (también en vocabulario)
    const esVoc = cfg.modo === 'VOCAB';
    const voc = esVoc ? { idioma: cfg.idioma, contenido: cfg.vocCarton, temas: cfg.temas, mostrar: cfg.vocMostrar } : null;
    // sin voz no se puede jugar de oído: sale la imagen
    const vocImagen = cfg.vocLlamada !== 'VOZ' || !cfg.voz;
    // palabra escrita en pantalla solo si el profe lo ha marcado (si no, se descubre por la imagen o la voz)
    const verVoc = (n) => (cfg.vocMostrar ? `${vocab(n).emoji} ${palabra(n, cfg.idioma)}` : vocab(n).emoji);
    const elegirModo = (id) => setCfg({ modo: id, ...(id === 'VOCAB' && !IDIOMAS_VOCAB.includes(cfg.idioma) ? { idioma: 'en' } : {}) });

    useEffect(() => { setVolumenVoz(cfg.voz ? cfg.volumen : 0); }, [cfg.voz, cfg.volumen]);
    useEffect(() => {
        montadoRef.current = true;   // en StrictMode el efecto se monta dos veces
        return () => { partidaRef.current++; montadoRef.current = false; autoRef.current = false; callar(); };
    }, []);
    useEffect(() => {
        const f = () => setPantallaCompleta(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', f);
        return () => document.removeEventListener('fullscreenchange', f);
    }, []);

    const habla = (seq) => decir(seq, { silencio: !cfgRef.current.voz });

    // espera cortable; devuelve false si se ha pausado / abierto un modal
    const espera = async (ms, conBarra = false) => {
        const t0 = Date.now();
        const p = partidaRef.current;
        while (Date.now() - t0 < ms) {
            if (p !== partidaRef.current) return false;
            if (!autoRef.current || modalRef.current || finRef.current || !montadoRef.current) { if (conBarra) setProgreso(0); return false; }
            if (conBarra) setProgreso((Date.now() - t0) / ms);
            await dormir(100);
        }
        if (conBarra) setProgreso(0);
        return true;
    };
    const llamarPalabra = (n) => (cfgRef.current.vocLlamada === 'IMAGEN' ? [] : clipsPalabra(n, idi()));

    const terminarPartida = (datosGanador) => {
        finRef.current = true;
        autoRef.current = false;
        setAuto(false);
        setFase('fin');
        if (datosGanador) setGanador(datosGanador);
        if (!guardadoRef.current) {
            guardadoRef.current = true;
            const n = idxRef.current;
            guardarRegistroLocal('BINGO', {
                titulo: `Bingo · ${modoBingo(cfgRef.current.modo).nombre}`,
                aciertos: n, intentos: bomboRef.current.length, porcentaje: Math.round((n / (bomboRef.current.length || 90)) * 100),
                nombre: datosGanador?.num ? `Ganador: cartón ${datosGanador.serie}-${datosGanador.num}` : '',
                via: 'bingo',
            });
        }
    };

    const revelar = async () => {
        const a = actualRef.current;
        if (!a || a.revelada) return;
        const p = partidaRef.current;
        ocupadoRef.current = true;
        const c = cfgRef.current;
        setFase('cantando');
        if (c.decirResultado) {
            await habla(c.modo === 'VOCAB'
                ? [...frase('palabra'), { pausa: 350 }, ...clipsPalabra(a.n, idi())]
                : [...frase('resultado'), { pausa: 450 }, ...cantoClip(a.n, true)]);
            if (p !== partidaRef.current) return;
        }
        const r = { ...a, revelada: true };
        actualRef.current = r;
        setActual(r);
        setSalidas(prev => prev.map(b => (b.n === a.n ? { ...b, revelada: true } : b)));
        if (!c.decirResultado) sonidoBolaSale();
        setFase('esperando');
        ocupadoRef.current = false;
    };

    const sacarBola = async () => {
        if (ocupadoRef.current || finRef.current) return;
        const p = partidaRef.current;
        if (actualRef.current && !actualRef.current.revelada) { await revelar(); return; }
        if (idxRef.current >= bomboRef.current.length) {
            ocupadoRef.current = true;
            await habla([...frase('fin')]);
            if (p !== partidaRef.current) return;
            ocupadoRef.current = false;
            terminarPartida(null);
            return;
        }
        ocupadoRef.current = true;
        const c = cfgRef.current;
        const bola = bomboRef.current[idxRef.current];
        const siguiente = bomboRef.current[idxRef.current + 1];
        const op = c.modo !== 'CLASICO';

        // precarga de esta bola y la siguiente
        const clipsDe = (b) => (!b ? [] : c.modo === 'VOCAB' ? clipsPalabra(b.n, idi()).map(x => x.clip) : [...cantoClip(b.n, op || c.frases), ...(b.op ? opClips(b.op) : [])].map(x => x.clip).filter(Boolean));
        if (c.voz) precargar([...clipsDe(bola), ...clipsDe(siguiente)]);

        // frases de emoción
        if (idxRef.current === Math.floor(bomboRef.current.length / 2)) await habla([...frase('emocion_1'), { pausa: 300 }]);
        if (idxRef.current === bomboRef.current.length - Math.min(10, Math.floor(bomboRef.current.length / 4))) await habla([...frase('emocion_2'), { pausa: 300 }]);

        if (p !== partidaRef.current) return;
        // el bombo gira… y pausa dramática
        setFase('girando');
        sonidoBombo(1.4);
        await dormir(1400);
        setFase('suspense');
        const conIntro = Math.random() < (op ? 0.25 : 0.35);
        if (conIntro) await habla([...frase(elegir(INTROS))]);
        await dormir(azar(250, 850));
        // si alguien ha cantado línea o bingo, la bola espera a que se compruebe
        while (modalRef.current && p === partidaRef.current) await dormir(100);
        if (p !== partidaRef.current || finRef.current) return;

        idxRef.current++;
        const nueva = { n: bola.n, op: bola.op, revelada: !op, id: idxRef.current };
        actualRef.current = nueva;
        setActual(nueva);
        setSalidas(prev => [...prev, { n: bola.n, op: bola.op, revelada: !op }]);
        setFase('cantando');
        sonidoBolaSale();
        await dormir(250);

        if (!op) {
            await habla([...cantoClip(bola.n, c.frases)]);
            if (p !== partidaRef.current) return;
            setFase('esperando');
        } else {
            const seq = c.modo === 'VOCAB' ? llamarPalabra(bola.n) : opClips(bola.op);
            if (c.repetirOp && seq.length) await habla([...seq, { pausa: 1100 }, ...seq]);
            else await habla(seq);
            if (p !== partidaRef.current) return;
            setFase('pensando');
        }
        ocupadoRef.current = false;
    };

    const bucle = async () => {
        const p = partidaRef.current;
        if (bucleRef.current === p) return;
        bucleRef.current = p;
        try {
            while (p === partidaRef.current && autoRef.current && !modalRef.current && !finRef.current) {
                if (ocupadoRef.current) { await dormir(100); continue; }   // está hablando o girando
                const c = cfgRef.current;
                const pendiente = actualRef.current && !actualRef.current.revelada;
                if (pendiente) {
                    if (!(await espera(c.velocidadOp * 1000, true))) break;
                    await revelar();
                    if (!(await espera(2200))) break;
                    continue;
                }
                await sacarBola();
                if (finRef.current) break;
                if (cfgRef.current.modo === 'CLASICO') {
                    if (!(await espera(c.velocidad * 1000, true))) break;
                }
            }
        } finally {
            if (bucleRef.current === p) bucleRef.current = null;
        }
    };

    const ponerAuto = (on) => {
        autoRef.current = on;
        setAuto(on);
        if (on) bucle();
    };

    const empezar = async () => {
        despertarVoz();
        callar();
        const p = ++partidaRef.current;
        autoRef.current = false;
        setAuto(false);
        bomboRef.current = prepararBombo(cfg.modo, cfg.dificil, Math.random, esVoc ? bolasDeTemas(cfg.temas) : null);
        idxRef.current = 0;
        actualRef.current = null;
        finRef.current = false;
        modalRef.current = null;
        ocupadoRef.current = false;
        guardadoRef.current = false;
        setSalidas([]); setActual(null); setLineaOk(null); setVerPanel(false); setGanador(null); setModal(null); setFase('listo'); setProgreso(0);
        setPantalla('JUEGO');
        precargar([...[...INTROS, 'resultado', 'repito', 'linea_cantada', 'bingo_cantado', 'linea_ok', 'bingo_ok', 'no_ok'].flatMap(frase).map(x => x.clip)]);
        ocupadoRef.current = true;
        setFase('cantando');
        await habla([...frase(esVoc ? 'inicio_vocab' : cfg.modo === 'CLASICO' ? 'inicio' : 'inicio_op'), { pausa: 600 }]);
        if (p !== partidaRef.current) return;
        ocupadoRef.current = false;
        setFase('listo');
        ponerAuto(true);
    };

    const repetir = async () => {
        const a = actualRef.current;
        if (!a || ocupadoRef.current) return;
        const p = partidaRef.current;
        ocupadoRef.current = true;
        const c = cfgRef.current;
        if (c.modo === 'VOCAB') await habla([...frase('repito'), { pausa: 200 }, ...(a.revelada ? clipsPalabra(a.n, idi()) : llamarPalabra(a.n))]);
        else if (a.op && !a.revelada) await habla([...frase('repito'), { pausa: 200 }, ...opClips(a.op)]);
        else await habla([...frase('repito'), { pausa: 200 }, ...cantoClip(a.n, c.frases || !!a.op)]);
        if (p !== partidaRef.current) return;
        ocupadoRef.current = false;
    };

    const cantar = async (tipo) => {
        modalRef.current = tipo;
        autoRef.current = false;
        setAuto(false);
        callar();
        setModal(tipo);
        await dormir(150);
        if (modalRef.current !== tipo) return;
        await habla([...frase(tipo === 'BINGO' ? 'bingo_cantado' : 'linea_cantada')]);
    };

    const veredicto = async (valido, datos) => {
        const tipo = modalRef.current;
        callar();
        if (valido && tipo === 'LINEA') setLineaOk(datos || true);
        await dormir(100);
        if (modalRef.current !== tipo) return;
        if (valido) {
            sonidoPremio(tipo === 'BINGO');
            await habla([...frase(tipo === 'BINGO' ? 'bingo_ok' : 'linea_ok')]);
        } else {
            await habla([...frase('no_ok')]);
        }
    };

    const cerrarModal = (resValido) => {
        const tipo = modalRef.current;
        modalRef.current = null;
        setModal(null);
        if (tipo === 'BINGO' && resValido) { terminarPartida(resValido.n ? { serie: resValido.s, num: resValido.n } : { manual: true }); return; }
        callar();
        const p = partidaRef.current;
        setTimeout(() => { if (p === partidaRef.current && !modalRef.current && !finRef.current) ponerAuto(true); }, 400);
    };

    const salir = () => {
        partidaRef.current++; autoRef.current = false; finRef.current = true; callar();
        if (pantalla === 'JUEGO' && idxRef.current >= 10 && !guardadoRef.current) terminarPartida(null);
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        onExit?.();
    };

    const alternarPantallaCompleta = () => {
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        else document.documentElement.requestFullscreen?.().catch(() => {});
    };

    const reveladas = new Set(salidas.filter(b => b.revelada).map(b => b.n));
    const ultima = actual?.revelada ? actual.n : null;

    // ── Estilos base ────────────────────────────────────────────────────────
    const fondo = {
        position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', color: '#fff',
        background: 'radial-gradient(ellipse at 50% 0%, #5b1a8a 0%, #2a0a4a 45%, #12021f 100%)',
        fontFamily: "'Fredoka', 'Segoe UI Rounded', 'Segoe UI', system-ui, sans-serif",
    };
    const tarjeta = { background: 'rgba(255,255,255,.07)', border: '1px solid rgba(251,191,36,.35)', borderRadius: 22, padding: 'clamp(14px,2.4vw,22px)', boxShadow: '0 12px 30px rgba(0,0,0,.35)' };

    const cabecera = (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
            <button className="bingo-btn" onClick={pantalla === 'CONFIG' ? salir : () => { partidaRef.current++; modalRef.current = null; setModal(null); autoRef.current = false; setAuto(false); callar(); setPantalla('CONFIG'); }} style={{ background: 'rgba(255,255,255,.12)', color: '#fff', padding: '9px 14px' }}>
                ← {pantalla === 'CONFIG' ? 'Salir' : 'Menú del bingo'}
            </button>
            <h1 style={{ margin: 0, flex: 1, fontSize: 'clamp(1.5rem, 4vw, 2.4rem)', fontWeight: 900, letterSpacing: '.04em', color: ORO, textShadow: '0 3px 0 #7c2d12, 0 0 24px rgba(251,191,36,.45)' }}>
                🎱 BINGO {pantalla === 'JUEGO' && <span style={{ fontSize: '.55em', color: '#fff', textShadow: 'none', letterSpacing: 0 }}>· {modo.emoji} {modo.nombre} · {IDIOMAS_BINGO[cfg.idioma].corto}</span>}
            </h1>
            <button className="bingo-btn" onClick={() => setCfg({ voz: !cfg.voz })} title={cfg.voz ? 'Silenciar la voz' : 'Activar la voz'} style={{ background: 'rgba(255,255,255,.12)', color: '#fff', padding: '9px 12px' }}>{cfg.voz ? '🔊' : '🔇'}</button>
            <button className="bingo-btn" onClick={alternarPantallaCompleta} title="Pantalla completa" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', padding: '9px 12px' }}>{pantallaCompleta ? '🗗' : '⛶'}</button>
        </div>
    );

    // ── CONFIG ──────────────────────────────────────────────────────────────
    if (pantalla === 'CONFIG' || pantalla === 'IMPRIMIR') {
        return (
            <div style={fondo}>
                <style>{CSS}</style>
                <div style={{ maxWidth: 1100, margin: '0 auto', padding: 'clamp(14px,3vw,28px) 16px 40px' }}>
                    {cabecera}
                    {pantalla === 'IMPRIMIR' ? (
                        <ImprimirCartones voc={voc} setCfg={setCfg} serieInicial={esVoc ? cfg.serieVocab : cfg.serie} onSerie={(s) => setCfg(esVoc ? { serieVocab: s } : { serie: s })} onVolver={() => setPantalla('CONFIG')} />
                    ) : (
                        <>
                            <p style={{ margin: '0 0 18px', fontSize: '1.1rem', color: '#e9d5ff' }}>
                                El cantor saca las bolas solo, con voz de sala de bingo y sus pausas. Imprime los cartones, elige el modo… ¡y a jugar!
                            </p>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 18 }}>
                                <b>🗣️ Idioma del locutor:</b>
                                {Object.entries(IDIOMAS_BINGO).filter(([id]) => !esVoc || IDIOMAS_VOCAB.includes(id)).map(([id, i]) => (
                                    <button key={id} className="bingo-btn" lang={id} aria-pressed={cfg.idioma === id} onClick={() => setCfg({ idioma: id })} style={{ padding: '9px 14px', background: cfg.idioma === id ? ORO : 'rgba(255,255,255,.12)', color: cfg.idioma === id ? '#3b0764' : '#fff' }}>{i.nombre}</button>
                                ))}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 22 }}>
                                {MODOS_BINGO.map(m => {
                                    const sel = cfg.modo === m.id;
                                    return (
                                        <button key={m.id} onClick={() => elegirModo(m.id)} style={{
                                            textAlign: 'left', cursor: 'pointer', borderRadius: 18, padding: '16px 16px 14px', fontFamily: 'inherit',
                                            background: sel ? m.color : 'rgba(255,255,255,.07)', color: '#fff',
                                            border: sel ? `3px solid ${ORO}` : '3px solid rgba(255,255,255,.12)',
                                            boxShadow: sel ? `0 0 22px ${m.color}aa` : 'none', transition: 'transform .12s',
                                        }}>
                                            <div style={{ fontSize: '2rem' }}>{m.emoji}</div>
                                            <div style={{ fontWeight: 900, fontSize: '1.15rem', margin: '4px 0' }}>{m.nombre}</div>
                                            <div style={{ fontSize: '.88rem', opacity: .9 }}>{m.desc}</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{ ...tarjeta, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 18, marginBottom: 22 }}>
                                <div>
                                    <div style={{ fontWeight: 800, marginBottom: 8 }}>⏱️ {esOp ? 'Tiempo para pensar' : 'Tiempo entre bolas'}: <span style={{ color: ORO }}>{esOp ? cfg.velocidadOp : cfg.velocidad} s</span></div>
                                    <input type="range" min={esOp ? 5 : 3} max={esOp ? 40 : 20} value={esOp ? cfg.velocidadOp : cfg.velocidad}
                                        onChange={e => setCfg(esOp ? { velocidadOp: Number(e.target.value) } : { velocidad: Number(e.target.value) })}
                                        style={{ width: '100%', accentColor: ORO }} />
                                </div>
                                {esVoc && (
                                    <div>
                                        <div style={{ fontWeight: 800, marginBottom: 8 }}>📣 Qué hace el bingo con cada palabra</div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            {[['VOZ', '🔊 La dice'], ['IMAGEN', '🖼️ Saca la imagen'], ['AMBAS', 'Las dos cosas']].map(([id, t]) => (
                                                <button key={id} className="bingo-btn" onClick={() => setCfg({ vocLlamada: id })} style={{ flex: '1 1 110px', padding: '10px 8px', background: cfg.vocLlamada === id ? ORO : 'rgba(255,255,255,.12)', color: cfg.vocLlamada === id ? '#3b0764' : '#fff' }}>{t}</button>
                                            ))}
                                        </div>
                                        {!cfg.voz && cfg.vocLlamada === 'VOZ' && <div style={{ marginTop: 6, color: ORO, fontWeight: 700 }}>La voz está apagada: saldrá la imagen.</div>}
                                    </div>
                                )}
                                {esVoc && (
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <div style={{ fontWeight: 800, marginBottom: 8 }}>📚 Temas ({cfg.temas.length * 10} palabras; mínimo {MIN_TEMAS} temas). Imprime los cartones con los mismos temas.</div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            {TEMAS_VOCAB.map(t => {
                                                const on = cfg.temas.includes(t.id);
                                                return <button key={t.id} className="bingo-btn" aria-pressed={on} disabled={on && cfg.temas.length <= MIN_TEMAS} onClick={() => setCfg({ temas: on ? cfg.temas.filter(x => x !== t.id) : [...cfg.temas, t.id], serieVocab: '' })} style={{ padding: '8px 12px', fontSize: '.95rem', background: on ? ORO : 'rgba(255,255,255,.12)', color: on ? '#3b0764' : '#fff' }}>{t.nombre}</button>;
                                            })}
                                        </div>
                                    </div>
                                )}
                                {esOp && !esVoc && (
                                    <div>
                                        <div style={{ fontWeight: 800, marginBottom: 8 }}>📶 Nivel</div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            {[[false, '🙂 Fácil'], [true, '🔥 Difícil']].map(([d, t]) => (
                                                <button key={t} className="bingo-btn" onClick={() => setCfg({ dificil: d })} style={{ flex: 1, background: cfg.dificil === d ? ORO : 'rgba(255,255,255,.12)', color: cfg.dificil === d ? '#3b0764' : '#fff' }}>{t}</button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {!esOp && (
                                        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                                            <input type="checkbox" checked={cfg.frases} onChange={e => setCfg({ frases: e.target.checked })} />
                                            Frases de bingo («{textoCanto(22, cfg.idioma)}», «{textoCanto(56, cfg.idioma)}»)
                                        </label>
                                    )}
                                    {esVoc && (
                                        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                                            <input type="checkbox" checked={cfg.vocMostrar} onChange={e => setCfg({ vocMostrar: e.target.checked })} />
                                            Mostrar la palabra escrita en la pantalla
                                        </label>
                                    )}
                                    {esOp && (
                                        <>
                                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                                                <input type="checkbox" checked={cfg.decirResultado} onChange={e => setCfg({ decirResultado: e.target.checked })} />
                                                {esVoc ? 'Decir la palabra al acabar el tiempo' : 'Decir el resultado al acabar el tiempo'}
                                            </label>
                                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                                                <input type="checkbox" checked={cfg.repetirOp} onChange={e => setCfg({ repetirOp: e.target.checked })} />
                                                {esVoc ? 'Decir la palabra dos veces al salir' : 'Decir la operación dos veces'}
                                            </label>
                                        </>
                                    )}
                                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}>
                                        <input type="checkbox" checked={cfg.voz} onChange={e => setCfg({ voz: e.target.checked })} /> Voz del locutor
                                    </label>
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, marginBottom: 8 }}>🎫 Serie de tus cartones <span style={{ fontWeight: 600, opacity: .75, fontSize: '.85rem' }}>(para comprobar)</span></div>
                                    <input value={esVoc ? cfg.serieVocab : cfg.serie} onChange={e => setCfg({ [esVoc ? 'serieVocab' : 'serie']: limpiarSerie(e.target.value) })} placeholder={esVoc ? 'Ej. K7Q21FF' : 'Ej. K7Q2'}
                                        style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '2px solid rgba(255,255,255,.25)', background: 'rgba(0,0,0,.25)', color: '#fff', fontWeight: 800, fontSize: '1.05rem', letterSpacing: '.15em', textTransform: 'uppercase', fontFamily: 'inherit' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
                                <button className="bingo-btn" onClick={empezar} style={{ background: `linear-gradient(180deg, ${ORO}, #f59e0b)`, color: '#3b0764', fontSize: '1.4rem', padding: '16px 36px', boxShadow: '0 6px 0 #b45309, 0 0 30px rgba(251,191,36,.45)' }}>▶️ Empezar el bingo</button>
                                <button className="bingo-btn" onClick={() => setPantalla('IMPRIMIR')} style={{ background: 'rgba(255,255,255,.14)', color: '#fff', fontSize: '1.15rem', padding: '16px 26px', border: '2px solid rgba(255,255,255,.3)' }}>🖨️ Imprimir cartones</button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }

    // ── JUEGO ───────────────────────────────────────────────────────────────
    const girando = fase === 'girando' || fase === 'suspense';
    const pendiente = actual && !actual.revelada;
    const ultimas = salidas.slice(-6, -1).reverse();
    const textoFase = {
        listo: 'Preparados…', girando: 'Girando el bombo…', suspense: '…', cantando: '', esperando: auto ? 'Siguiente bola en camino…' : 'En pausa',
        pensando: esVoc ? (vocImagen ? '¿Cómo se dice? ¡Búscala!' : '¿Qué palabra es? ¡Búscala!') : '¡Calcula!', fin: 'Fin de la partida',
    }[fase];

    return (
        <div style={fondo}>
            <style>{CSS}</style>
            <div style={{ maxWidth: 1400, margin: '0 auto', padding: 'clamp(12px,2.4vw,22px) 16px 30px' }}>
                {cabecera}
                <div className="bingo-main">
                    {/* Columna del bombo */}
                    <div style={{ ...tarjeta, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                        <div style={{ position: 'relative', width: 250, height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {/* aro del bombo */}
                            <div style={{
                                position: 'absolute', inset: 0, borderRadius: '50%',
                                border: `6px dashed ${ORO}`, opacity: girando ? 1 : .35,
                                animation: girando ? 'bingoGira .6s linear infinite' : 'none',
                            }} />
                            {girando ? (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', width: 150, justifyContent: 'center', animation: 'bingoGira 1s linear infinite' }}>
                                    {[17, 42, 8, 63, 85, 29, 51].map((n, i) => <Bola key={i} n={n} tam={44} oculta />)}
                                </div>
                            ) : actual ? (
                                <Bola n={actual.n} tam={210} oculta={pendiente} clave={actual.id} emoji={esVoc ? (pendiente && !vocImagen ? '🔊' : vocab(actual.n).emoji) : null} />
                            ) : (
                                <Bola n={null} tam={210} />
                            )}
                        </div>

                        {actual?.op && !girando && (
                            <div style={{ fontSize: 'clamp(2.4rem, 6vw, 3.6rem)', fontWeight: 900, letterSpacing: '.03em', background: '#fff', color: '#3b0764', borderRadius: 18, padding: '6px 22px', boxShadow: `0 0 0 4px ${ORO}` }}>
                                {textoOperacion(actual.op)} {actual.revelada ? <span style={{ color: colorBola(actual.n) }}>= {actual.n}</span> : <span style={{ opacity: .35 }}>= ?</span>}
                            </div>
                        )}
                        {esVoc && cfg.vocMostrar && actual?.revelada && !girando && (
                            <div lang={cfg.idioma} style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, textAlign: 'center', background: '#fff', color: '#3b0764', borderRadius: 18, padding: '6px 22px', boxShadow: `0 0 0 4px ${ORO}` }}>{palabra(actual.n, cfg.idioma)}</div>
                        )}
                        {!esVoc && !actual?.op && actual && !girando && cfg.frases && moteDe(actual.n, cfg.idioma) && (
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: ORO, textAlign: 'center' }}>{cfg.idioma === 'es' ? '¡' : ''}{moteDe(actual.n, cfg.idioma).replace(/^./, l => l.toUpperCase())}!</div>
                        )}
                        <div style={{ minHeight: 26, fontWeight: 800, color: '#e9d5ff', fontSize: '1.1rem', animation: fase === 'pensando' ? 'bingoBrillo 1s infinite' : 'none' }}>{textoFase}</div>
                        <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,.12)', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ width: `${Math.round(progreso * 100)}%`, height: '100%', background: fase === 'pensando' ? '#f472b6' : ORO, transition: 'width .1s linear' }} />
                        </div>
                        <div style={{ fontWeight: 900, fontSize: '1.05rem' }}>Bolas: <span style={{ color: ORO }}>{salidas.length}</span> / {bomboRef.current.length}</div>

                        {/* Controles */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%' }}>
                            <button className="bingo-btn" disabled={fase === 'fin'} onClick={() => ponerAuto(!auto)} style={{ background: auto ? '#f59e0b' : '#16a34a', color: '#fff', gridColumn: '1 / -1', fontSize: '1.15rem' }}>
                                {auto ? '⏸ Pausa' : '▶️ Automático'}
                            </button>
                            <button className="bingo-btn" disabled={auto || fase === 'fin' || girando || fase === 'cantando'} onClick={sacarBola} style={{ background: '#2563eb', color: '#fff' }}>
                                {pendiente ? '👁️ Resultado' : '⏭ Sacar bola'}
                            </button>
                            <button className="bingo-btn" disabled={!actual || girando || fase === 'cantando'} onClick={repetir} style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>🔁 Repetir</button>
                            <button className="bingo-btn" disabled={!!lineaOk || fase === 'fin' || !salidas.length} onClick={() => cantar('LINEA')} style={{ background: lineaOk ? '#166534' : '#db2777', color: '#fff', fontSize: '1.1rem' }}>
                                {lineaOk ? '✔ Línea' : '📣 ¡Línea!'}
                            </button>
                            <button className="bingo-btn" disabled={fase === 'fin' || !salidas.length} onClick={() => cantar('BINGO')} style={{ background: '#dc2626', color: '#fff', fontSize: '1.1rem' }}>🎉 ¡Bingo!</button>
                        </div>
                        <button className="bingo-btn" onClick={empezar} style={{ background: 'transparent', color: '#e9d5ff', border: '1px solid rgba(255,255,255,.25)', padding: '8px 12px', fontSize: '.9rem' }}>🔄 Nueva partida</button>
                    </div>

                    {/* Panel 1-90 + lista */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={tarjeta}>
                            <div className="bingo-panel">
                                {(esVoc ? bolasDeTemas(cfg.temas) : Array.from({ length: 90 }, (_, i) => i + 1)).map(n => {
                                    const on = reveladas.has(n);
                                    const es = n === ultima;
                                    return (
                                        <div key={n} style={{
                                            aspectRatio: '1.25', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 900, fontSize: 'clamp(.85rem, 1.9vw, 1.6rem)',
                                            background: on ? colorBola(n) : 'rgba(255,255,255,.06)',
                                            color: on || esVoc ? '#fff' : 'rgba(255,255,255,.28)',
                                            border: es ? `3px solid ${ORO}` : '1px solid rgba(255,255,255,.08)',
                                            animation: es ? 'bingoLatido 1.2s infinite' : 'none',
                                            textShadow: on ? '0 2px 0 rgba(0,0,0,.25)' : 'none', transition: 'background .3s',
                                        }} title={esVoc && on && cfg.vocMostrar ? palabra(n, cfg.idioma) : undefined}>{esVoc ? <span style={{ opacity: on ? 1 : .6, filter: on ? 'none' : 'grayscale(1)', fontSize: '1.2em' }}>{vocab(n).emoji}</span> : n}</div>
                                    );
                                })}
                            </div>
                        </div>
                        <div style={tarjeta}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                                <b style={{ fontSize: '1.1rem' }}>📜 Han salido</b>
                                {ultimas.length > 0 && <span style={{ color: '#e9d5ff', fontSize: '.9rem' }}>Anteriores: {ultimas.map(b => !b.revelada ? '?' : esVoc ? verVoc(b.n) : b.n).join(' · ')}</span>}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 190, overflowY: 'auto' }}>
                                {salidas.length === 0 && <span style={{ opacity: .6 }}>Todavía no ha salido ninguna bola.</span>}
                                {salidas.map((b, i) => (
                                    <span key={b.n} title={`Bola ${i + 1}`} style={{
                                        display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 99,
                                        background: b.revelada ? colorBola(b.n) : 'rgba(255,255,255,.15)', fontWeight: 800, fontSize: '.95rem',
                                    }}>
                                        <span style={{ opacity: .7, fontSize: '.75rem' }}>{i + 1}.</span>
                                        {esVoc ? (b.revelada ? verVoc(b.n) : '?') : b.op ? `${textoOperacion(b.op)} = ${b.revelada ? b.n : '?'}` : b.n}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {modal && (
                <ModalComprobar voc={voc} tipo={modal} serieInicial={esVoc ? cfg.serieVocab : cfg.serie} salidas={reveladas}
                    onVeredicto={veredicto} onCerrar={cerrarModal} />
            )}

            {fase === 'fin' && !verPanel && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10040, background: 'rgba(10,0,25,.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div style={{ ...tarjeta, background: 'linear-gradient(180deg,#5b1a8a,#2a0a4a)', textAlign: 'center', maxWidth: 520, width: '100%' }}>
                        <div style={{ fontSize: '4rem' }}>{ganador ? '🏆' : '🎱'}</div>
                        <h2 style={{ margin: '6px 0', fontSize: '2.4rem', color: ORO }}>{ganador ? '¡BINGO!' : 'Fin del bombo'}</h2>
                        {ganador?.num && <p style={{ fontSize: '1.2rem', margin: '4px 0' }}>Ganador: cartón <b>{ganador.serie} · Nº {String(ganador.num).padStart(3, '0')}</b></p>}
                        {lineaOk?.num && <p style={{ margin: '4px 0', color: '#e9d5ff' }}>Línea: cartón {lineaOk.serie} · Nº {String(lineaOk.num).padStart(3, '0')}</p>}
                        <p style={{ color: '#e9d5ff' }}>Han salido {salidas.length} bolas.</p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
                            <button className="bingo-btn" onClick={empezar} style={{ background: ORO, color: '#3b0764', fontSize: '1.1rem' }}>🔄 Otra partida</button>
                            <button className="bingo-btn" onClick={() => { setFase('listo'); setPantalla('CONFIG'); }} style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>⚙️ Cambiar modo</button>
                            <button className="bingo-btn" onClick={() => setVerPanel(true)} style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>👀 Ver el panel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
