// Proyector del «Asedio al castillo» (dinámica de aula, 3D con three.js).
// Hasta 8 equipos. Por turnos responden un reto; si aciertan eligen una pieza para su castillo y
// después tienen una prueba de puntería con el cañón (tiro parabólico): si dan en un castillo
// rival, le quitan una pieza. A un equipo no se le puede quitar otra pieza hasta que a todos
// los demás se les haya quitado una (los protegidos llevan escudo).
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { barajar, respuestaCorrecta } from '../dinamicas';
import { useCuenta, Reloj, Confeti, bt } from '../Proyectores';
import * as S from '../sonidos';
import RespuestaPantalla, { partirReto, autocorregible } from '../RespuestaPantalla';
import { PERSONAJES, personajeDe } from './personajes';
import { crearCastillo, crearGaleria, PIEZAS, piezasDeTamano, TOLERANCIAS, ANGULO, VELOCIDAD, G } from './motorCastillo';

const vidrio = (extra = {}) => ({ background: 'rgba(15,23,42,0.78)', backdropFilter: 'blur(6px)', borderRadius: 20, padding: '14px 18px', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', ...extra });
const num = (x, d = 1) => Number(x).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const rad = (g) => (g * Math.PI) / 180;

// Equipos a los que se puede atacar: rivales con piezas y con el mínimo de piezas perdidas
export function objetivosValidos(tirador, construidas, quitadas) {
    const cand = construidas.map((_, j) => j).filter(j => j !== tirador && construidas[j].length > 0);
    if (!cand.length) return [];
    const min = Math.min(...cand.map(j => quitadas[j]));
    return cand.filter(j => quitadas[j] === min);
}

export default function ProyCastillo({ cfg, contenido, equipos, onStat }) {
    const N = equipos.length;
    const piezasJuego = useMemo(() => piezasDeTamano(cfg.tamano), [cfg.tamano]);
    const total = piezasJuego.length;
    const tol = TOLERANCIAS[cfg.punteria] ?? 4.5;
    const ayuda = cfg.ayuda || 'parcial';
    const maxIntentos = Math.max(1, Number(cfg.intentos) || 1);

    const [fase, setFase] = useState('personajes');
    const [pjs, setPjs] = useState(() => equipos.map(() => null));
    const [eligiendo, setEligiendo] = useState(0);
    const [hover, setHover] = useState(null);
    const [turno, setTurno] = useState(0);
    const [construidas, setConstruidas] = useState(() => equipos.map(() => []));
    const [quitadas, setQuitadas] = useState(() => equipos.map(() => 0));
    const [cola, setCola] = useState(() => barajar(contenido.map((_, i) => i)));
    const [nPregunta, setNPregunta] = useState(0);
    const [verSol, setVerSol] = useState(false);
    const [objetivo, setObjetivo] = useState(-1);
    const [angulo, setAngulo] = useState(45);
    const [vel, setVel] = useState(22);
    const [datos, setDatos] = useState({ distancia: 0, altura: 0 });
    const [intento, setIntento] = useState(1);
    const [pista, setPista] = useState(false);
    const [resultado, setResultado] = useState(null);
    const [ganador, setGanador] = useState(-1);
    const [vista, setVista] = useState('equipo');
    const [partida, setPartida] = useState(0);

    const contRef = useRef(null);
    const galRef = useRef(null);
    const motor = useRef(null);
    const galeria = useRef(null);
    const c = useCuenta(() => S.finTiempo());

    const q = contenido.length ? contenido[cola[nPregunta % cola.length] ?? 0] : null;
    const preg = useMemo(() => (q ? partirReto(q) : null), [q]);
    const enPantalla = (cfg.responder || 'pantalla') === 'pantalla' && autocorregible(q);
    const eq = equipos[turno];

    // ── Galería de personajes ──
    useEffect(() => {
        if (fase !== 'personajes' || !galRef.current) return undefined;
        const g = crearGaleria(galRef.current, { onElegir: (id) => elegirPj.current(id) });
        galeria.current = g;
        return () => { g.destruir(); galeria.current = null; };
    }, [fase]);
    useEffect(() => {
        const mapa = {};
        pjs.forEach((id, i) => { if (id) mapa[id] = equipos[i].color; });
        galeria.current?.asignar(mapa);
    }, [pjs, equipos]);
    useEffect(() => { if (hover) galeria.current?.resaltar(hover); }, [hover]);

    const elegirPj = useRef(() => {});
    elegirPj.current = (id) => {
        const due = pjs.indexOf(id);
        if (due >= 0 && due !== eligiendo) { S.fallo(); return; }
        S.elegir();
        galeria.current?.resaltar(id);
        const n = pjs.map((x, i) => (i === eligiendo ? id : x));
        setPjs(n);
        const sig = n.findIndex(x => !x);
        if (sig >= 0) setEligiendo(sig);
    };
    const alAzar = () => {
        const libres = barajar(PERSONAJES.map(p => p.id));
        setPjs(equipos.map((_, i) => libres[i % libres.length]));
        S.magia();
    };

    // ── Motor del juego ──
    const enJuego = fase !== 'personajes';
    const impactoRef = useRef(() => {});
    const piezaRef = useRef(() => {});
    useEffect(() => {
        if (!enJuego || !contRef.current) return undefined;
        const m = crearCastillo(contRef.current, {
            equipos: equipos.map((e, i) => ({ nombre: e.nombre, emoji: e.emoji, color: e.color, personaje: pjs[i] || PERSONAJES[i % PERSONAJES.length].id })),
            piezas: piezasJuego,
        }, {
            onImpacto: (r) => impactoRef.current(r),
            onClicPieza: (id) => piezaRef.current(id),
            onHoverPieza: (id) => setHover(id),
        });
        motor.current = m;
        m.setTurno(0); m.vistaEquipo(0);
        return () => { m.destruir(); motor.current = null; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enJuego, partida]);

    const empezar = () => {
        S.despertar(); S.trompetas();
        setTurno(0); setConstruidas(equipos.map(() => [])); setQuitadas(equipos.map(() => 0));
        setGanador(-1); setResultado(null); setNPregunta(0); setCola(barajar(contenido.map((_, i) => i)));
        setFase('pregunta'); setVerSol(false);
        setPartida(p => p + 1);
        c.iniciar(cfg.segundos || 40);
    };

    const nuevaPregunta = (t) => {
        setVerSol(false); setResultado(null); setPista(false); setIntento(1); setObjetivo(-1);
        setNPregunta(n => n + 1);
        setFase('pregunta');
        const m = motor.current;
        if (m) { m.setProtegidos(null); m.setTurno(t); m.mostrarFantasmas(t, null); if (vista === 'equipo') m.vistaEquipo(t); else m.vistaGeneral(); }
        c.iniciar(cfg.segundos || 40);
    };
    const siguiente = () => {
        if (fase === 'apuntar') motor.current?.cancelarDisparo();
        const t = (turno + 1) % N;
        setTurno(t);
        nuevaPregunta(t);
    };

    const resolver = (ok) => {
        c.parar(); onStat?.(ok);
        if (!ok) {
            S.fallo(); setVerSol(true); motor.current?.estado(turno, 'triste', 3);
            setFase('mal');
            return;
        }
        S.acierto();
        motor.current?.celebrar(turno);
        const faltan = piezasJuego.filter(id => !construidas[turno].includes(id));
        if (!faltan.length) { irAPunteria(construidas); return; }
        setFase('pieza');
        motor.current?.vistaEquipo(turno);
        motor.current?.mostrarFantasmas(turno, faltan);
    };

    piezaRef.current = (id) => { if (fase === 'pieza') construirPieza(id); };
    const construirPieza = (id) => {
        if (fase !== 'pieza' || construidas[turno].includes(id)) return;
        const m = motor.current;
        m?.mostrarFantasmas(turno, null);
        m?.construir(turno, id);
        const n = construidas.map((x, i) => (i === turno ? [...x, id] : x));
        setConstruidas(n);
        setFase('construyendo');
        setTimeout(() => {
            if (n[turno].length >= total && ganador < 0) { declararGanador(turno, n); return; }
            irAPunteria(n);
        }, 1700);
    };

    const irAPunteria = (cons) => {
        const val = objetivosValidos(turno, cons, quitadas);
        const m = motor.current;
        m?.setProtegidos(equipos.map((_, j) => j !== turno && !val.includes(j)));
        if (!val.length) { setResultado({ tipo: 'nadie' }); setFase('resultado'); return; }
        m?.vistaGeneral();
        setFase('objetivo');
    };
    const elegirObjetivo = (j) => {
        S.elegir();
        setObjetivo(j); setPista(false); setResultado(null);
        const d = motor.current?.prepararDisparo(turno, j, { ayuda, tol, angulo, v: vel });
        if (d) setDatos(d);
        setFase('apuntar');
    };
    // Actualizar el cañón al mover los deslizadores
    useEffect(() => {
        if (fase !== 'apuntar') return;
        const d = motor.current?.apuntar(angulo, vel);
        if (d) setDatos(d);
    }, [angulo, vel, fase]);

    const disparar = useCallback(() => {
        if (fase !== 'apuntar') return;
        S.despertar();
        motor.current?.disparar();
        setFase('vuelo');
    }, [fase]);

    impactoRef.current = (r) => {
        const alcance = (vel * vel * Math.sin(2 * rad(angulo))) / G;
        if (r.tipo === 'pieza' || r.tipo === 'zona') {
            S.acierto();
            setConstruidas(cs => cs.map((x, i) => (i === r.equipo ? x.filter(id => id !== r.pieza) : x)));
            setQuitadas(qs => qs.map((x, i) => (i === r.equipo ? x + 1 : x)));
        } else S.fallo();
        setResultado({ ...r, alcance, angulo, vel });
        setFase('resultado');
    };
    const otroIntento = () => {
        setIntento(i => i + 1); setResultado(null);
        const d = motor.current?.prepararDisparo(turno, objetivo, { ayuda, tol, angulo, v: vel });
        if (d) setDatos(d);
        setFase('apuntar');
    };

    const declararGanador = (i, cons = construidas) => {
        setGanador(i);
        setFase('victoria');
        motor.current?.setProtegidos(null);
        motor.current?.victoria(i);
        S.fanfarria(); setTimeout(() => S.trompetas(), 1300);
        void cons;
    };
    const terminar = () => {
        c.parar();
        motor.current?.cancelarDisparo();
        const mejor = construidas.reduce((b, x, i) => (x.length > construidas[b].length ? i : b), 0);
        declararGanador(mejor);
        setFase('final');
    };
    const seguirJugando = () => { motor.current?.vistaEquipo(turno); siguiente(); };

    // Teclado al apuntar
    useEffect(() => {
        if (fase !== 'apuntar') return undefined;
        const k = (e) => {
            if (e.target?.tagName === 'INPUT' && e.target.type !== 'range') return;
            if (e.key === 'ArrowLeft') { setAngulo(a => Math.max(ANGULO.min, a - 1)); e.preventDefault(); }
            else if (e.key === 'ArrowRight') { setAngulo(a => Math.min(ANGULO.max, a + 1)); e.preventDefault(); }
            else if (e.key === 'ArrowUp') { setVel(v => Math.min(VELOCIDAD.max, v + 0.5)); e.preventDefault(); }
            else if (e.key === 'ArrowDown') { setVel(v => Math.max(VELOCIDAD.min, v - 0.5)); e.preventDefault(); }
            else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); disparar(); }
        };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }, [fase, disparar]);

    const cambiarVista = () => {
        const v = vista === 'equipo' ? 'general' : 'equipo';
        setVista(v);
        if (v === 'general') motor.current?.vistaGeneral(); else motor.current?.vistaEquipo(turno);
    };

    if (!contenido.length) {
        return <div style={{ ...vidrio(), textAlign: 'center', fontSize: '1.2rem', maxWidth: 560, margin: '40px auto' }}>😅 No hay retos para esta materia.<br />Sal del proyector y escríbelos o impórtalos de un recurso en «Contenido».</div>;
    }

    // ─────────────────────────── Elección de personajes ───────────────────────────
    if (fase === 'personajes') {
        const listos = pjs.every(Boolean);
        const e = equipos[eligiendo];
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ position: 'relative', height: 'min(46vh, 420px)', borderRadius: 22, overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.35)' }}>
                    <div ref={galRef} style={{ position: 'absolute', inset: 0 }} />
                    <div style={{ position: 'absolute', top: 12, left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
                        <span className="da-pop" key={eligiendo} style={{ display: 'inline-block', background: e.color, borderRadius: 999, padding: '8px 22px', fontWeight: 900, fontSize: 'clamp(1.05rem, 2.6vw, 1.6rem)', boxShadow: '0 4px 0 rgba(0,0,0,0.25)' }}>
                            {e.emoji} {e.nombre}: ¡elegid vuestro personaje!
                        </span>
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(140px, 46%), 1fr))', gap: 10 }}>
                    {PERSONAJES.map(p => {
                        const due = pjs.indexOf(p.id);
                        const de = due >= 0 ? equipos[due] : null;
                        return (
                            <button key={p.id} onMouseEnter={() => setHover(p.id)} onFocus={() => setHover(p.id)} onClick={() => elegirPj.current(p.id)} style={{
                                background: de ? de.color : 'rgba(255,255,255,0.92)', color: de ? 'white' : '#1f2937', border: hover === p.id ? '3px solid #fde047' : '3px solid transparent',
                                borderRadius: 18, padding: '10px 8px', cursor: de && due !== eligiendo ? 'not-allowed' : 'pointer', fontFamily: 'inherit', textAlign: 'center',
                                boxShadow: '0 5px 0 rgba(0,0,0,0.25)', opacity: de && due !== eligiendo ? 0.85 : 1, position: 'relative',
                            }}>
                                <div style={{ fontSize: '2.2rem', lineHeight: 1 }}>{p.emoji}</div>
                                <div style={{ fontWeight: 900, fontSize: '1rem' }}>{p.nombre}</div>
                                <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>{p.tipo}</div>
                                {de && <div style={{ position: 'absolute', top: 6, right: 8, fontSize: '1.3rem' }}>{de.emoji}</div>}
                            </button>
                        );
                    })}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {equipos.map((x, i) => (
                        <button key={i} onClick={() => setEligiendo(i)} title={x.miembros?.join(', ')} style={{
                            background: i === eligiendo ? 'white' : 'rgba(255,255,255,0.15)', color: i === eligiendo ? '#1f2937' : 'white', border: `3px solid ${x.color}`,
                            borderRadius: 999, padding: '6px 14px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
                        }}>{x.emoji} {x.nombre} {pjs[i] ? personajeDe(pjs[i]).emoji : '❔'}</button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <button onClick={alAzar} style={bt('#7c3aed')}>🎲 Al azar para todos</button>
                    <button onClick={empezar} disabled={!listos} style={bt(listos ? '#16a34a' : 'rgba(255,255,255,0.2)', { fontSize: '1.25rem', padding: '14px 26px', cursor: listos ? 'pointer' : 'not-allowed' })}>⚔️ ¡Empezar el asedio!</button>
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.9rem', opacity: 0.85 }}>
                    🏰 Castillo de {total} piezas · 🎯 {ayuda === 'completa' ? 'con trayectoria' : ayuda === 'parcial' ? 'con el principio de la trayectoria' : 'sin ayudas: ¡a calcular!'} · {maxIntentos} disparo{maxIntentos > 1 ? 's' : ''} por acierto
                </div>
            </div>
        );
    }

    // ─────────────────────────── Juego ───────────────────────────
    const faltan = piezasJuego.filter(id => !construidas[turno].includes(id));
    const validos = objetivosValidos(turno, construidas, quitadas);
    const alcance = (vel * vel * Math.sin(2 * rad(angulo))) / G;
    const vNecesaria = datos.distancia ? Math.sqrt((datos.distancia * G) / Math.sin(2 * rad(angulo))) : 0;
    const tObj = objetivo >= 0 ? equipos[objetivo] : null;

    return (
        <div style={{ position: 'relative', height: 'calc(100vh - 96px)', minHeight: 520, borderRadius: 22, overflow: 'hidden', background: '#0f172a', boxShadow: '0 12px 30px rgba(0,0,0,0.35)' }}>
            <div ref={contRef} style={{ position: 'absolute', inset: 0 }} />

            {/* Marcador */}
            <div style={{ position: 'absolute', top: 10, left: 10, right: 10, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'flex-start', pointerEvents: 'none' }}>
                {equipos.map((e, i) => {
                    const n = construidas[i].length;
                    return (
                        <div key={i} className={i === turno ? 'da-latido-suave' : ''} style={{
                            background: i === turno ? 'white' : 'rgba(15,23,42,0.72)', color: i === turno ? '#1f2937' : 'white', borderRadius: 14, padding: '5px 10px',
                            border: `3px solid ${e.color}`, minWidth: 108, boxShadow: i === turno ? `0 0 0 4px ${e.color}66` : 'none',
                        }}>
                            <div style={{ fontWeight: 900, fontSize: '0.88rem', whiteSpace: 'nowrap' }}>{i === ganador ? '🏆' : e.emoji} {e.nombre} {personajeDe(pjs[i]).emoji}</div>
                            <div style={{ height: 7, background: 'rgba(148,163,184,0.35)', borderRadius: 99, overflow: 'hidden', margin: '3px 0 2px' }}>
                                <div style={{ width: `${(n / total) * 100}%`, height: '100%', background: e.color, transition: 'width 0.5s' }} />
                            </div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.85 }}>🧱 {n}/{total} · 💥 {quitadas[i]}</div>
                        </div>
                    );
                })}
                <div style={{ flex: 1 }} />
                <div style={{ display: 'flex', gap: 6, pointerEvents: 'auto' }}>
                    <button onClick={cambiarVista} title="Cambiar la vista" style={bt('rgba(15,23,42,0.75)', { padding: '8px 12px', fontSize: '0.9rem' })}>{vista === 'equipo' ? '🗺️ Vista general' : '🏰 Ver el castillo'}</button>
                    {!['victoria', 'final'].includes(fase) && <button onClick={terminar} style={bt('rgba(15,23,42,0.75)', { padding: '8px 12px', fontSize: '0.9rem' })}>🏁 Terminar</button>}
                </div>
            </div>

            {/* Panel inferior según la fase */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, display: 'flex', justifyContent: 'center', padding: '0 12px', pointerEvents: 'none' }}>
                <div style={{ width: 'min(1000px, 100%)', pointerEvents: 'auto' }}>
                    {fase === 'pregunta' && preg && (
                        <div className="da-pop" key={`p${nPregunta}`} style={vidrio({ display: 'flex', flexDirection: 'column', gap: 10 })}>
                            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                                <Reloj c={c} size={84} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 900, color: eq.color, fontSize: '1rem', filter: 'brightness(1.3)' }}>Turno: {eq.emoji} {eq.nombre} · {personajeDe(pjs[turno]).nombre}{q?.c ? ` · ${q.c}` : ''}</div>
                                    <div style={{ fontWeight: 800, fontSize: 'clamp(1.2rem, 3vw, 2.1rem)', lineHeight: 1.2 }}>{preg.texto}</div>
                                </div>
                            </div>
                            {enPantalla ? (
                                <>
                                    <RespuestaPantalla key={`r${nPregunta}`} reto={q} onResultado={(ok) => resolver(ok)} />
                                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                                        <button onClick={() => resolver(true)} style={bt('rgba(22,163,74,0.75)', { padding: '6px 12px', fontSize: '0.8rem' })}>✔ Dar por buena</button>
                                        <button onClick={() => resolver(false)} style={bt('rgba(220,38,38,0.75)', { padding: '6px 12px', fontSize: '0.8rem' })}>✘ Dar por mala</button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {preg.opciones.length > 0 && (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 8 }}>
                                            {preg.opciones.map((o, k) => {
                                                const bien = verSol && respuestaCorrecta(o, q.r);
                                                return (
                                                    <div key={k} style={{
                                                        background: bien ? '#16a34a' : ['#e53935', '#1e88e5', '#43a047', '#f9a825', '#8e24aa', '#00897b'][k % 6], color: 'white', borderRadius: 14, padding: '10px 12px',
                                                        fontWeight: 800, fontSize: 'clamp(0.95rem, 2vw, 1.25rem)', opacity: verSol && !bien ? 0.45 : 1,
                                                    }}>{String.fromCharCode(65 + k)}. {o}</div>
                                                );
                                            })}
                                        </div>
                                    )}
                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
                                        {q.r && (verSol
                                            ? <div className="da-pop" style={{ background: '#fef9c3', color: '#713f12', borderRadius: 12, padding: '8px 14px', fontWeight: 900, fontSize: '1.15rem' }}>✅ {String(q.r).split('/').join('  ·  ')}</div>
                                            : <button onClick={() => setVerSol(true)} style={bt('rgba(255,255,255,0.15)', { padding: '9px 14px', fontSize: '0.95rem' })}>👁️ Ver solución</button>)}
                                        <button onClick={() => resolver(true)} style={bt('#16a34a')}>✔ Correcto</button>
                                        <button onClick={() => resolver(false)} style={bt('#dc2626')}>✘ Incorrecto</button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {fase === 'mal' && (
                        <div className="da-pop" style={vidrio({ textAlign: 'center' })}>
                            <div style={{ fontSize: '1.6rem', fontWeight: 900 }}>😬 ¡Esta vez no! {eq.emoji} {eq.nombre} no consigue pieza.</div>
                            {q?.r && <div style={{ margin: '6px 0 10px', fontSize: '1.1rem' }}>Solución: <b>{String(q.r).split('/').join(' · ')}</b></div>}
                            <button onClick={siguiente} style={bt('#2563eb', { fontSize: '1.2rem' })}>➡️ Siguiente equipo</button>
                        </div>
                    )}

                    {fase === 'pieza' && (
                        <div className="da-pop" style={vidrio({ textAlign: 'center' })}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: 4 }}>🎉 ¡Correcto! {eq.emoji} {eq.nombre}, elegid una pieza</div>
                            <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: 10 }}>Pulsad un botón o tocad la pieza transparente del castillo.</div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                                {faltan.map(id => (
                                    <button key={id} onMouseEnter={() => { setHover(id); motor.current?.resaltar(id); }} onFocus={() => { setHover(id); motor.current?.resaltar(id); }} onClick={() => construirPieza(id)} style={bt(hover === id ? eq.color : 'rgba(255,255,255,0.16)', { padding: '10px 14px', fontSize: '1rem', border: `2px solid ${eq.color}` })}>
                                        {PIEZAS[id].emoji} {PIEZAS[id].nombre}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {fase === 'construyendo' && <div style={vidrio({ textAlign: 'center', fontSize: '1.4rem', fontWeight: 900 })}>🔨 ¡Construyendo…!</div>}

                    {fase === 'objetivo' && (
                        <div className="da-pop" style={vidrio({ textAlign: 'center' })}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>🎯 Prueba de puntería: ¿a qué castillo disparáis?</div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', margin: '10px 0' }}>
                                {equipos.map((e, j) => j !== turno && (
                                    validos.includes(j)
                                        ? <button key={j} onClick={() => elegirObjetivo(j)} style={bt(e.color, { fontSize: '1.1rem' })}>{e.emoji} {e.nombre} · 🧱 {construidas[j].length}</button>
                                        : <span key={j} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: '10px 14px', fontWeight: 700, opacity: 0.7 }}>🛡️ {e.emoji} {e.nombre}{construidas[j].length ? '' : ' (sin piezas)'}</span>
                                ))}
                            </div>
                            <div style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 8 }}>🛡️ Los castillos con escudo ya han perdido una pieza (o no tienen): no se les puede atacar otra vez hasta que todos hayan perdido una.</div>
                            <button onClick={siguiente} style={bt('rgba(255,255,255,0.15)', { padding: '8px 14px', fontSize: '0.9rem' })}>Saltar el disparo ➡️</button>
                        </div>
                    )}

                    {fase === 'apuntar' && tObj && (
                        <div className="da-pop" style={vidrio({ display: 'flex', flexDirection: 'column', gap: 10 })}>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>💣 {eq.emoji} {eq.nombre} → {tObj.emoji} {tObj.nombre} {maxIntentos > 1 && <span style={{ opacity: 0.75, fontSize: '0.9rem' }}>· disparo {intento}/{maxIntentos}</span>}</div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: '0.95rem', fontWeight: 700 }}>
                                    <span style={chipDato}>📏 Distancia: <b>{num(datos.distancia)} m</b></span>
                                    <span style={chipDato}>🧭 Altura del cañón: <b>{num(datos.altura)} m</b></span>
                                    <span style={chipDato}>🌍 g = 9,8 m/s²</span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 12 }}>
                                <Deslizador etiqueta="📐 Ángulo α" valor={angulo} unidad="°" min={ANGULO.min} max={ANGULO.max} paso={1} set={setAngulo} color="#fbbf24" />
                                <Deslizador etiqueta="💨 Velocidad v" valor={vel} unidad=" m/s" min={VELOCIDAD.min} max={VELOCIDAD.max} paso={0.5} set={setVel} color="#38bdf8" decimales={1} />
                            </div>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: '6px 12px', fontSize: '1rem' }}>
                                    Alcance <i>R</i> = <i>v</i>²·sen(2α) / <i>g</i>{ayuda === 'completa' && <> = <b style={{ color: '#fde047' }}>{num(alcance)} m</b></>}
                                </div>
                                {ayuda !== 'completa' && (pista
                                    ? <div className="da-pop" style={{ background: '#fef9c3', color: '#713f12', borderRadius: 12, padding: '6px 12px', fontWeight: 800 }}>💡 Con α = {angulo}° hace falta v ≈ {num(vNecesaria)} m/s</div>
                                    : <button onClick={() => setPista(true)} style={bt('rgba(255,255,255,0.15)', { padding: '7px 12px', fontSize: '0.9rem' })}>💡 Pista</button>)}
                                <button onClick={disparar} className="da-latido" style={bt('#dc2626', { fontSize: '1.35rem', padding: '12px 26px' })}>🔥 ¡FUEGO!</button>
                                <button onClick={siguiente} style={bt('rgba(255,255,255,0.12)', { padding: '7px 12px', fontSize: '0.85rem' })}>Saltar</button>
                            </div>
                            <div style={{ textAlign: 'center', fontSize: '0.78rem', opacity: 0.65 }}>Teclado: ← → ángulo · ↑ ↓ velocidad · Enter dispara. Sin rozamiento del aire: la bala sigue una parábola perfecta.</div>
                        </div>
                    )}

                    {fase === 'vuelo' && <div style={vidrio({ textAlign: 'center', fontSize: '1.4rem', fontWeight: 900 })}>💨 ¡Bala en el aire…!</div>}

                    {fase === 'resultado' && resultado && (
                        <div className="da-pop" style={vidrio({ textAlign: 'center' })}>
                            {resultado.tipo === 'nadie' && <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>🏰 Todavía no hay castillos rivales con piezas: ¡no hay a quién disparar!</div>}
                            {(resultado.tipo === 'pieza' || resultado.tipo === 'zona') && (
                                <>
                                    <Confeti n={20} />
                                    <div style={{ fontSize: '1.7rem', fontWeight: 900 }}>💥 ¡IMPACTO! {equipos[resultado.equipo].emoji} {equipos[resultado.equipo].nombre} pierde: {PIEZAS[resultado.pieza]?.emoji} {PIEZAS[resultado.pieza]?.nombre}</div>
                                </>
                            )}
                            {resultado.tipo === 'escudo' && <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>🛡️ ¡El escudo de {equipos[resultado.equipo].emoji} {equipos[resultado.equipo].nombre} ha desviado la bala!</div>}
                            {resultado.tipo === 'fallo' && (
                                <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>
                                    💨 ¡Fallo! {Math.abs(resultado.dif) > 500 ? 'La bala se ha perdido…' : resultado.dif < 0 ? `Os habéis quedado cortos por ${num(-resultado.dif)} m` : `Os habéis pasado ${num(resultado.dif)} m`}
                                </div>
                            )}
                            {resultado.alcance != null && (
                                <div style={{ fontSize: '0.95rem', opacity: 0.85, margin: '4px 0 8px' }}>
                                    Con α = {resultado.angulo}° y v = {num(resultado.vel)} m/s el alcance teórico era R = {num(resultado.alcance)} m (distancia al castillo: {num(datos.distancia)} m).
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 6 }}>
                                {resultado.tipo !== 'nadie' && resultado.tipo !== 'pieza' && resultado.tipo !== 'zona' && intento < maxIntentos && objetivosValidos(turno, construidas, quitadas).includes(objetivo) && (
                                    <button onClick={otroIntento} style={bt('#f59e0b', { fontSize: '1.15rem' })}>🔁 Otro disparo ({maxIntentos - intento})</button>
                                )}
                                <button onClick={siguiente} style={bt('#2563eb', { fontSize: '1.2rem' })}>➡️ Siguiente equipo</button>
                            </div>
                        </div>
                    )}

                    {(fase === 'victoria' || fase === 'final') && ganador >= 0 && (
                        <div className="da-pop" style={vidrio({ textAlign: 'center' })}>
                            <Confeti n={36} />
                            <div style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2.4rem)', fontWeight: 900 }}>
                                🏆 {fase === 'victoria' ? '¡' : ''}{equipos[ganador].emoji} {equipos[ganador].nombre} {fase === 'victoria' ? 'ha completado su castillo!' : 'gana el asedio'}
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', margin: '10px 0' }}>
                                {equipos.map((e, i) => ({ e, i, n: construidas[i].length })).sort((a, b) => b.n - a.n).map(({ e, i, n }, k) => (
                                    <span key={i} style={{ background: 'white', color: '#1f2937', borderRadius: 12, padding: '6px 12px', fontWeight: 800, borderLeft: `8px solid ${e.color}` }}>
                                        {['🥇', '🥈', '🥉'][k] || `${k + 1}º`} {e.emoji} {e.nombre} · 🧱 {n}
                                    </span>
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                                {fase === 'victoria' && <button onClick={seguirJugando} style={bt('#2563eb')}>▶️ Seguir jugando</button>}
                                <button onClick={() => { setFase('personajes'); setEligiendo(0); }} style={bt('#16a34a')}>🔁 Nueva partida</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const chipDato = { background: 'rgba(255,255,255,0.12)', borderRadius: 999, padding: '4px 10px' };

function Deslizador({ etiqueta, valor, unidad, min, max, paso, set, color, decimales = 0 }) {
    const mas = (d) => set(v => Math.round(Math.min(max, Math.max(min, v + d)) / paso) * paso);
    const b = { width: 46, height: 46, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.18)', color: 'white', fontSize: '1.5rem', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 };
    return (
        <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '8px 10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, marginBottom: 4 }}>
                <span>{etiqueta}</span>
                <span style={{ color, fontSize: '1.5rem', fontVariantNumeric: 'tabular-nums' }}>{num(valor, decimales)}{unidad}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button onClick={() => mas(-paso)} style={b}>−</button>
                <input type="range" min={min} max={max} step={paso} value={valor} onChange={e => set(Number(e.target.value))} style={{ flex: 1, accentColor: color, height: 30 }} />
                <button onClick={() => mas(paso)} style={b}>+</button>
            </div>
        </div>
    );
}
