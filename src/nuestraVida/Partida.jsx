// «El juego de nuestras vidas» — partida en el tablero «camino de la vida».
// Se juega en un solo dispositivo pasándose el turno (2-8 jugadores).
//
// Reglas: tiras el dado y avanzas. En una casilla de color respondes una
// pregunta de esa categoría: si aciertas ganas ese «recuerdo» y vuelves a
// tirar; si fallas, pasa el turno. Para entrar en la meta hacen falta N
// recuerdos distintos; si llegas sin ellos te quedas en la puerta y, en cada
// turno, eliges una categoría que te falte para intentarlo.
import { useEffect, useMemo, useRef, useState } from 'react';
import Confetti from 'react-confetti';
import { DiceFace, playDiceSound, playJumpSound } from '../components/DadoSVG.jsx';
import { sonidoCorrecto, sonidoIncorrecto, sonidoFinal } from '../utils/sonidosFeedback';
import { CATEGORIAS, CAT, barajar, generarPreguntas, elegirPregunta, quedanPreguntas } from './generador';
import { E } from './estilos';

const ETAPAS = [
    { nombre: 'Infancia', emoji: '🍼' },
    { nombre: 'El cole', emoji: '🎒' },
    { nombre: 'Juventud', emoji: '🎸' },
    { nombre: 'Viajes', emoji: '✈️' },
    { nombre: 'Trabajo', emoji: '💼' },
    { nombre: 'Hoy', emoji: '🥂' },
];
const ESPECIALES = {
    otra: { emoji: '🎲', texto: 'Tira otra vez', color: '#0891b2' },
    avanza: { emoji: '⏩', texto: 'Avanza 3', color: '#0d9488' },
    retrocede: { emoji: '⏪', texto: 'Retrocede 2', color: '#64748b' },
    libre: { emoji: '⭐', texto: 'Elige categoría', color: '#db2777' },
};
const COLORES_JUGADOR = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#0891b2', '#ea580c', '#475569'];
const EMOJIS_INVITADO = ['🦊', '🐻', '🐸', '🐙', '🦄', '🐧', '🐯', '🐨'];

function crearTablero(largo, cats) {
    const casillas = [];
    const especiales = barajar(Object.keys(ESPECIALES));
    let bolsa = [];
    let e = 0;
    for (let i = 0; i < largo; i++) {
        const etapa = Math.min(ETAPAS.length - 1, Math.floor(i / (largo / ETAPAS.length)));
        if (i === 0) casillas.push({ tipo: 'inicio', etapa });
        else if (i === largo - 1) casillas.push({ tipo: 'meta', etapa });
        else if (i === largo - 2) casillas.push({ tipo: 'puerta', etapa });
        else if (i % 6 === 0) casillas.push({ tipo: 'especial', esp: especiales[e++ % especiales.length], etapa });
        else {
            if (!bolsa.length) bolsa = barajar(cats);
            casillas.push({ tipo: 'cat', cat: bolsa.pop(), etapa });
        }
    }
    return casillas;
}

function Ficha({ jugador, size = 30, borde = 3 }) {
    return (
        <div title={jugador.nombre} style={{ width: size, height: size, borderRadius: '50%', border: `${borde}px solid ${jugador.color}`, background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, boxShadow: '0 2px 5px rgba(0,0,0,.3)', flexShrink: 0 }}>
            {jugador.fotoUrl ? <img src={jugador.fotoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : jugador.emoji}
        </div>
    );
}

function Recuerdos({ jugador, cats }) {
    return (
        <div style={{ display: 'flex', gap: 3 }}>
            {cats.map(c => (
                <span key={c} title={CAT[c].nombre} style={{ width: 20, height: 20, borderRadius: 6, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: jugador.recuerdos.includes(c) ? CAT[c].color : '#e7dccf', opacity: jugador.recuerdos.includes(c) ? 1 : 0.55 }}>
                    {jugador.recuerdos.includes(c) ? CAT[c].emoji : ''}
                </span>
            ))}
        </div>
    );
}

// ── Configuración ────────────────────────────────────────────────────────────
function Preparar({ juego, fichas, catsDisponibles, onEmpezar, onSalir }) {
    const [jugadores, setJugadores] = useState([]);
    const [invitado, setInvitado] = useState('');
    const [largo, setLargo] = useState(36);
    const [necesarios, setNecesarios] = useState(Math.min(3, catsDisponibles.length));

    const anadirFicha = (f) => {
        if (jugadores.some(j => j.fichaId === f.id) || jugadores.length >= 8) return;
        setJugadores(js => [...js, { id: `f-${f.id}`, nombre: f.nombre, fotoUrl: f.fotoUrl || '', fichaId: f.id }]);
    };
    const anadirInvitado = () => {
        const n = invitado.trim();
        if (!n || jugadores.length >= 8) return;
        setJugadores(js => [...js, { id: `i-${Date.now()}`, nombre: n.slice(0, 30), fotoUrl: '', fichaId: null }]);
        setInvitado('');
    };
    const empezar = () => onEmpezar({
        jugadores: jugadores.map((j, i) => ({ ...j, color: COLORES_JUGADOR[i], emoji: EMOJIS_INVITADO[i], pos: 0, aciertos: 0, fallos: 0, recuerdos: [] })),
        largo, necesarios,
    });

    return (
        <div style={E.pagina}>
            <div style={E.caja}>
                <button style={E.enlace} onClick={onSalir}>← Volver al panel</button>
                <h1 style={E.h1}>🎲 {juego.titulo}</h1>
                <p style={E.nota}>Elegid quién juega. Tocad las caras de los que tienen ficha: así el juego nunca le pregunta a nadie sobre sí mismo ni sobre las anécdotas que escribió.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                    {fichas.map(f => {
                        const dentro = jugadores.some(j => j.fichaId === f.id);
                        return (
                            <button key={f.id} onClick={() => dentro ? setJugadores(js => js.filter(j => j.fichaId !== f.id)) : anadirFicha(f)}
                                style={{ width: 92, padding: 8, borderRadius: 14, border: dentro ? '3px solid #d9622b' : '2px solid #ead9c6', background: dentro ? '#fdeadd' : '#fff', cursor: 'pointer', fontFamily: 'inherit' }}>
                                <div style={{ width: 58, height: 58, margin: '0 auto', borderRadius: '50%', overflow: 'hidden', background: '#f3e8dc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
                                    {f.fotoUrl ? <img src={f.fotoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🙂'}
                                </div>
                                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dentro ? '✓ ' : ''}{f.nombre}</div>
                            </button>
                        );
                    })}
                </div>
                <label style={{ ...E.label, marginTop: 16 }}>¿Juega alguien sin ficha?</label>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input value={invitado} onChange={e => setInvitado(e.target.value)} onKeyDown={e => e.key === 'Enter' && anadirInvitado()} maxLength={30} placeholder="Nombre" style={{ ...E.input, maxWidth: 260 }} />
                    <button style={E.botonSec} onClick={anadirInvitado}>+ Añadir</button>
                </div>
                {jugadores.length > 0 && (
                    <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {jugadores.map((j, i) => (
                            <span key={j.id} style={{ ...E.chip, borderLeft: `6px solid ${COLORES_JUGADOR[i]}` }}>{i + 1}. {j.nombre}
                                <button style={E.chipX} onClick={() => setJugadores(js => js.filter(x => x.id !== j.id))}>×</button>
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>⚙️ Partida</h2>
                <label style={E.label}>Duración</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[[24, 'Corta'], [36, 'Normal'], [48, 'Larga']].map(([n, t]) => (
                        <button key={n} style={largo === n ? E.opcionSel : E.opcion} onClick={() => setLargo(n)}>{t} ({n} casillas)</button>
                    ))}
                </div>
                <label style={E.label}>Recuerdos necesarios para entrar en la meta</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[0, 2, 3, 4, 5, 6].filter(n => n <= catsDisponibles.length).map(n => (
                        <button key={n} style={necesarios === n ? E.opcionSel : E.opcion} onClick={() => setNecesarios(n)}>{n === 0 ? 'Ninguno' : n}</button>
                    ))}
                </div>
                <p style={E.nota}>Cada acierto te da el recuerdo de esa categoría y vuelves a tirar.</p>
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <button style={{ ...E.boton, opacity: jugadores.length >= 2 ? 1 : 0.5 }} disabled={jugadores.length < 2} onClick={empezar}>
                        {jugadores.length >= 2 ? `▶️ Empezar con ${jugadores.length} jugadores` : 'Elige al menos 2 jugadores'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── Pregunta ─────────────────────────────────────────────────────────────────
function VentanaPregunta({ pregunta, jugador, onFin }) {
    const [elegida, setElegida] = useState(null);
    const cat = CAT[pregunta.cat];
    const conFotos = pregunta.opciones.some(o => 'fichaId' in o);
    const acierto = elegida === pregunta.correcta;
    const responder = (i) => {
        if (elegida !== null) return;
        setElegida(i);
        if (i === pregunta.correcta) sonidoCorrecto(); else sonidoIncorrecto();
    };
    const estiloOpcion = (i) => {
        const base = { borderRadius: 14, border: '2.5px solid #e2cdb7', background: '#fff', cursor: elegida === null ? 'pointer' : 'default', fontFamily: 'inherit', color: '#3b2a1c', transition: 'transform .1s' };
        if (elegida === null) return base;
        if (i === pregunta.correcta) return { ...base, border: '3px solid #16a34a', background: '#dcfce7' };
        if (i === elegida) return { ...base, border: '3px solid #dc2626', background: '#fee2e2' };
        return { ...base, opacity: 0.55 };
    };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(40,24,10,.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
            <div style={{ width: '100%', maxWidth: 640, background: '#fff', borderRadius: 22, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,.35)', maxHeight: '94vh', overflowY: 'auto' }}>
                <div style={{ background: cat.color, color: '#fff', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 26 }}>{cat.emoji}</span>
                    <b style={{ fontSize: 17, flex: 1 }}>{cat.nombre}{pregunta.deReserva ? ' (cultura general)' : ''}</b>
                    <Ficha jugador={jugador} size={34} borde={2} />
                </div>
                <div style={{ padding: '18px 20px 20px' }}>
                    <div style={{ fontSize: 13, color: '#7a6250', marginBottom: 6 }}>Responde {jugador.nombre}</div>
                    <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.3, color: '#3b2a1c' }}>{pregunta.texto}</div>
                    <div style={{ display: 'grid', gap: 10, marginTop: 16, gridTemplateColumns: conFotos ? 'repeat(auto-fit, minmax(120px, 1fr))' : (pregunta.opciones.length === 2 ? '1fr 1fr' : '1fr') }}>
                        {pregunta.opciones.map((o, i) => conFotos ? (
                            <button key={i} onClick={() => responder(i)} style={{ ...estiloOpcion(i), padding: 10 }}>
                                <div style={{ width: 84, height: 84, margin: '0 auto', borderRadius: '50%', overflow: 'hidden', background: '#f3e8dc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
                                    {o.foto ? <img src={o.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🙂'}
                                </div>
                                <div style={{ fontWeight: 800, fontSize: 16, marginTop: 6 }}>{o.texto}</div>
                            </button>
                        ) : (
                            <button key={i} onClick={() => responder(i)} style={{ ...estiloOpcion(i), padding: '13px 16px', fontSize: 17, fontWeight: 700, textAlign: pregunta.opciones.length === 2 ? 'center' : 'left' }}>
                                {pregunta.opciones.length > 2 && <span style={{ color: cat.color, marginRight: 10 }}>{'ABCD'[i]}</span>}{o.texto}
                            </button>
                        ))}
                    </div>
                    {elegida !== null && (
                        <div style={{ marginTop: 16, textAlign: 'center' }}>
                            <div style={{ fontSize: 20, fontWeight: 800, color: acierto ? '#15803d' : '#b91c1c' }}>
                                {acierto ? '🎉 ¡Correcto! Ganas el recuerdo y vuelves a tirar' : `❌ Era: ${pregunta.opciones[pregunta.correcta].texto}`}
                            </div>
                            <button style={{ ...E.boton, marginTop: 12 }} onClick={() => onFin(acierto)}>Continuar</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Partida ──────────────────────────────────────────────────────────────────
export default function Partida({ juego, fichas, onSalir }) {
    const preguntas = useMemo(() => generarPreguntas(fichas), [fichas]);
    const catsDisponibles = useMemo(() => CATEGORIAS.map(c => c.id).filter(c => c === 'cultura' || preguntas.some(q => q.cat === c)), [preguntas]);
    const [config, setConfig] = useState(null);
    const [tablero, setTablero] = useState([]);
    const [jugadores, setJugadores] = useState([]);
    const [turno, setTurno] = useState(0);
    const [fase, setFase] = useState('tirar'); // tirar | rodando | moviendo | pregunta | elegir | fin
    const [dado, setDado] = useState(1);
    const [pregunta, setPregunta] = useState(null);
    const [aviso, setAviso] = useState('');
    const [ganador, setGanador] = useState(null);
    const [cols, setCols] = useState(() => (window.innerWidth < 640 ? 6 : 8));
    const usadas = useRef(new Set());
    const clavesUsadas = useRef(new Set());
    const jugRef = useRef(jugadores);
    jugRef.current = jugadores;

    useEffect(() => {
        const r = () => setCols(window.innerWidth < 640 ? 6 : 8);
        window.addEventListener('resize', r);
        return () => window.removeEventListener('resize', r);
    }, []);

    const empezar = ({ jugadores: js, largo, necesarios }) => {
        usadas.current = new Set(); clavesUsadas.current = new Set();
        setTablero(crearTablero(largo, catsDisponibles));
        setJugadores(barajar(js));
        setConfig({ largo, necesarios });
        setTurno(0); setFase('tirar'); setAviso(''); setGanador(null); setPregunta(null);
    };

    if (!config) return <Preparar juego={juego} fichas={fichas} catsDisponibles={catsDisponibles} onEmpezar={empezar} onSalir={onSalir} />;

    const L = config.largo;
    const jugador = jugadores[turno];
    const faltanRecuerdos = (j) => Math.max(0, config.necesarios - j.recuerdos.length);
    const enPuerta = jugador && jugador.pos === L - 2 && faltanRecuerdos(jugador) > 0;

    const cambiarJugador = (idx, cambio) => setJugadores(js => js.map((j, i) => i === idx ? { ...j, ...cambio(j) } : j));
    const pasarTurno = (msg = '') => { setAviso(msg); setTurno(t => (t + 1) % jugRef.current.length); setFase('tirar'); };

    const terminar = (idx) => {
        setGanador(idx);
        setFase('fin');
        sonidoFinal();
    };

    /** Mueve paso a paso y llama a alLlegar(posFinal). */
    const animar = (idx, desde, hasta, alLlegar) => {
        setFase('moviendo');
        const paso = hasta > desde ? 1 : -1;
        let p = desde;
        const tic = () => {
            if (p === hasta) { alLlegar(hasta); return; }
            p += paso;
            const nueva = p;
            cambiarJugador(idx, () => ({ pos: nueva }));
            playJumpSound();
            setTimeout(tic, 230);
        };
        setTimeout(tic, 150);
    };

    const destino = (j, pasos) => {
        let t = Math.max(0, Math.min(L - 1, j.pos + pasos));
        if (t === L - 1 && faltanRecuerdos(j) > 0) t = L - 2;
        return t;
    };

    const abrirPregunta = (cat) => {
        const j = jugRef.current[turno];
        const q = elegirPregunta({ preguntas, cat, fichaId: j.fichaId, usadas: usadas.current, clavesUsadas: clavesUsadas.current });
        usadas.current.add(q.id); clavesUsadas.current.add(q.clave);
        setPregunta({ ...q, catPedida: cat, cat: q.deReserva ? cat : q.cat });
        setFase('pregunta');
    };

    const alCaer = (idx, pos, encadenado = false) => {
        const c = tablero[pos];
        const j = jugRef.current[idx];
        if (c.tipo === 'meta') { terminar(idx); return; }
        if (c.tipo === 'cat') { abrirPregunta(c.cat); return; }
        if (c.tipo === 'puerta') {
            if (faltanRecuerdos(j) > 0) pasarTurno(`🚪 ${j.nombre} espera en la puerta: le faltan ${faltanRecuerdos(j)} recuerdos para entrar en la meta.`);
            else pasarTurno();
            return;
        }
        if (c.tipo === 'especial' && !encadenado) {
            if (c.esp === 'otra') { setAviso(`🎲 ¡${j.nombre} tira otra vez!`); setFase('tirar'); return; }
            if (c.esp === 'libre') { setAviso(`⭐ ${j.nombre} elige categoría`); setFase('elegir'); return; }
            if (c.esp === 'avanza' || c.esp === 'retrocede') {
                const hasta = destino(j, c.esp === 'avanza' ? 3 : -2);
                setAviso(`${ESPECIALES[c.esp].emoji} ${ESPECIALES[c.esp].texto}`);
                animar(idx, j.pos, hasta, p => alCaer(idx, p, true));
                return;
            }
        }
        pasarTurno();
    };

    const tirar = () => {
        if (fase !== 'tirar') return;
        setAviso('');
        if (enPuerta) { setFase('elegir'); return; }
        setFase('rodando');
        playDiceSound();
        let n = 0;
        const iv = setInterval(() => {
            setDado(1 + Math.floor(Math.random() * 6));
            if (++n >= 8) {
                clearInterval(iv);
                const v = 1 + Math.floor(Math.random() * 6);
                setDado(v);
                const j = jugRef.current[turno];
                setTimeout(() => animar(turno, j.pos, destino(j, v), p => alCaer(turno, p)), 250);
            }
        }, 80);
    };

    const finPregunta = (acierto) => {
        const cat = pregunta.cat;
        setPregunta(null);
        const j = jugRef.current[turno];
        const recuerdos = acierto && !j.recuerdos.includes(cat) ? [...j.recuerdos, cat] : j.recuerdos;
        cambiarJugador(turno, x => ({ aciertos: x.aciertos + (acierto ? 1 : 0), fallos: x.fallos + (acierto ? 0 : 1), recuerdos }));
        if (!acierto) { pasarTurno(); return; }
        // Desde la puerta: si ya tiene los recuerdos, entra en la meta
        if (j.pos === L - 2 && recuerdos.length >= config.necesarios) {
            setAviso(`🏁 ¡${j.nombre} entra en la meta!`);
            animar(turno, j.pos, L - 1, () => terminar(turno));
            return;
        }
        setAviso(`👏 ${j.nombre} sigue tirando`);
        setFase('tirar');
    };

    // ── Fin ──
    if (fase === 'fin') {
        const orden = jugadores.map((j, i) => ({ ...j, i })).sort((a, b) => (a.i === ganador ? -1 : b.i === ganador ? 1 : (b.pos - a.pos) || (b.aciertos - a.aciertos)));
        return (
            <div style={{ ...E.pagina, background: juego.fotoGrupoUrl ? `linear-gradient(rgba(40,24,10,.55), rgba(40,24,10,.75)), url(${juego.fotoGrupoUrl}) center/cover fixed` : E.pagina.background }}>
                <Confetti recycle={false} numberOfPieces={400} />
                <div style={{ ...E.caja, textAlign: 'center' }}>
                    <div style={{ fontSize: 56 }}>🏆</div>
                    <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}><Ficha jugador={jugadores[ganador]} size={96} borde={5} /></div>
                    <h1 style={E.h1}>¡Gana {jugadores[ganador].nombre}!</h1>
                    <table style={{ margin: '12px auto 0', borderCollapse: 'collapse', fontSize: 15 }}>
                        <thead><tr style={{ color: '#7a6250', fontSize: 13 }}><th style={{ padding: 6 }}>#</th><th style={{ padding: 6, textAlign: 'left' }}>Jugador</th><th style={{ padding: 6 }}>Casilla</th><th style={{ padding: 6 }}>Aciertos</th><th style={{ padding: 6 }}>Recuerdos</th></tr></thead>
                        <tbody>
                            {orden.map((j, k) => (
                                <tr key={j.id} style={{ borderTop: '1px solid #f0e2d3' }}>
                                    <td style={{ padding: 6, fontWeight: 800 }}>{k + 1}</td>
                                    <td style={{ padding: 6 }}><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Ficha jugador={j} size={30} borde={2} />{j.nombre}</div></td>
                                    <td style={{ padding: 6 }}>{j.pos + 1}/{L}</td>
                                    <td style={{ padding: 6 }}>{j.aciertos}/{j.aciertos + j.fallos}</td>
                                    <td style={{ padding: 6 }}><Recuerdos jugador={j} cats={catsDisponibles} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18, flexWrap: 'wrap' }}>
                        <button style={E.boton} onClick={() => setConfig(null)}>🔁 Otra partida</button>
                        <button style={E.botonSec} onClick={onSalir}>Volver al panel</button>
                    </div>
                </div>
            </div>
        );
    }

    // ── Tablero ──
    const celda = (i) => {
        const fila = Math.floor(i / cols);
        const col = fila % 2 === 0 ? i % cols : cols - 1 - (i % cols);
        return { gridRow: fila + 1, gridColumn: col + 1 };
    };
    const catsQueFaltan = catsDisponibles.filter(c => !jugador.recuerdos.includes(c) && quedanPreguntas(preguntas, c, jugador.fichaId, usadas.current));
    const opcionesElegir = enPuerta ? (catsQueFaltan.length ? catsQueFaltan : ['cultura']) : catsDisponibles;

    return (
        <div style={{ ...E.pagina, padding: '12px 8px 40px' }}>
            <div style={{ maxWidth: 1000, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                    <button style={E.enlace} onClick={() => { if (window.confirm('¿Salir de la partida?')) onSalir(); }}>← Salir</button>
                    <b style={{ flex: 1, fontSize: 18, color: '#5b3a1e' }}>📖 {juego.titulo}</b>
                    <span style={{ fontSize: 13, color: '#7a6250' }}>Meta: {config.necesarios} recuerdos</span>
                </div>

                {/* Jugadores */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                    {jugadores.map((j, i) => (
                        <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 14, padding: '6px 10px', border: i === turno ? `3px solid ${j.color}` : '3px solid transparent', boxShadow: i === turno ? '0 4px 14px rgba(0,0,0,.15)' : 'none' }}>
                            <Ficha jugador={j} size={34} borde={3} />
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 14 }}>{j.nombre}</div>
                                <Recuerdos jugador={j} cats={catsDisponibles} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tablero */}
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 5, background: '#fff', padding: 8, borderRadius: 18, boxShadow: '0 4px 18px rgba(91,58,30,.12)' }}>
                    {tablero.map((c, i) => {
                        const aqui = jugadores.filter(j => j.pos === i);
                        let fondo = '#f3e8dc', icono = '', texto = '';
                        if (c.tipo === 'cat') { fondo = CAT[c.cat].color; icono = CAT[c.cat].emoji; }
                        else if (c.tipo === 'especial') { fondo = ESPECIALES[c.esp].color; icono = ESPECIALES[c.esp].emoji; texto = ESPECIALES[c.esp].texto; }
                        else if (c.tipo === 'inicio') { fondo = '#fde68a'; icono = '👶'; texto = 'Salida'; }
                        else if (c.tipo === 'puerta') { fondo = '#78350f'; icono = '🚪'; texto = 'Puerta'; }
                        const inicioEtapa = i === 0 || tablero[i - 1].etapa !== c.etapa;
                        const esMeta = c.tipo === 'meta';
                        return (
                            <div key={i} style={{ ...celda(i), position: 'relative', aspectRatio: '1', borderRadius: 10, background: esMeta && juego.fotoGrupoUrl ? `url(${juego.fotoGrupoUrl}) center/cover` : (esMeta ? '#d9622b' : fondo), color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: cols === 6 ? 16 : 20, boxShadow: 'inset 0 -3px 0 rgba(0,0,0,.18)', border: esMeta ? '3px solid #fbbf24' : 'none', overflow: 'visible' }}>
                                {inicioEtapa && !esMeta && <span style={{ position: 'absolute', top: 2, left: 4, fontSize: 9, fontWeight: 800, background: 'rgba(255,255,255,.85)', color: '#5b3a1e', borderRadius: 6, padding: '0 4px', whiteSpace: 'nowrap', zIndex: 1 }}>{ETAPAS[c.etapa].emoji} {ETAPAS[c.etapa].nombre}</span>}
                                <span style={{ opacity: aqui.length ? 0.35 : 1 }}>{esMeta ? (juego.fotoGrupoUrl ? '' : '🏁') : icono}</span>
                                {texto && !aqui.length && cols === 8 && <span style={{ fontSize: 9, fontWeight: 700, textAlign: 'center', lineHeight: 1.1 }}>{texto}</span>}
                                {esMeta && <span style={{ position: 'absolute', bottom: 2, fontSize: 10, fontWeight: 800, background: 'rgba(0,0,0,.55)', borderRadius: 6, padding: '0 5px' }}>🏁 Hoy</span>}
                                <span style={{ position: 'absolute', bottom: 2, right: 4, fontSize: 9, opacity: 0.7 }}>{esMeta ? '' : i + 1}</span>
                                {aqui.length > 0 && (
                                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 1, padding: 2 }}>
                                        {aqui.map(j => <Ficha key={j.id} jugador={j} size={aqui.length > 2 ? (cols === 6 ? 18 : 22) : (cols === 6 ? 26 : 34)} borde={2} />)}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Leyenda */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, justifyContent: 'center' }}>
                    {catsDisponibles.map(c => <span key={c} style={{ fontSize: 12, color: '#fff', background: CAT[c].color, borderRadius: 999, padding: '2px 10px' }}>{CAT[c].emoji} {CAT[c].nombre}</span>)}
                </div>

                {/* Mando */}
                <div style={{ position: 'sticky', bottom: 8, marginTop: 12, background: '#fff', borderRadius: 18, padding: '12px 16px', boxShadow: '0 6px 22px rgba(91,58,30,.22)', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center', border: `3px solid ${jugador.color}` }}>
                    <Ficha jugador={jugador} size={48} borde={3} />
                    <div style={{ flex: 1, minWidth: 180 }}>
                        <div style={{ fontWeight: 800, fontSize: 18 }}>Turno de {jugador.nombre}</div>
                        <div style={{ fontSize: 13.5, color: '#7a6250', minHeight: 18 }}>{aviso || (enPuerta ? `🚪 Le faltan ${faltanRecuerdos(jugador)} recuerdos: elige una categoría que te falte.` : 'Tira el dado')}</div>
                    </div>
                    {fase === 'elegir' ? (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                            {opcionesElegir.map(c => (
                                <button key={c} onClick={() => { setAviso(''); abrirPregunta(c); }} style={{ background: CAT[c].color, color: '#fff', border: 'none', borderRadius: 12, padding: '8px 12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>{CAT[c].emoji} {CAT[c].nombre}</button>
                            ))}
                        </div>
                    ) : (
                        <button onClick={tirar} disabled={fase !== 'tirar'} style={{ background: 'none', border: 'none', cursor: fase === 'tirar' ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'inherit' }}>
                            <DiceFace value={dado} rolling={fase === 'rodando'} size={58} />
                            {fase === 'tirar' && <span style={{ ...E.boton, padding: '10px 18px' }}>{enPuerta ? '🚪 Intentar' : '🎲 Tirar'}</span>}
                        </button>
                    )}
                </div>
            </div>
            {fase === 'pregunta' && pregunta && <VentanaPregunta key={pregunta.id} pregunta={pregunta} jugador={jugador} onFin={finPregunta} />}
        </div>
    );
}
