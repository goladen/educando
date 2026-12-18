// ¡Dilo en voz alta! (Dinámicas de aula, /dinamicas?d=dilo&m=ingles|frances)
// Usa el vocabulario del Bingo (90 palabras con dibujo en inglés y francés, 9 temas)
// y sus audios grabados (public/audio/bingo/<en|fr>/v/<n>.mp3).
// En la PDI aparece el dibujo (hay que decir la palabra) o la palabra escrita (hay
// que pronunciarla bien). Corrige el micrófono (reconocimiento de voz del navegador,
// mantener pulsado para hablar) o el profe con ✔/✘. Individual o por equipos.
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { TEMAS_VOCAB, bolasDeTemas, vocab, palabra } from '../bingo/vocabularioBingo.js';
import { decir, callar, despertarVoz } from '../bingo/vozBingo.js';
import { BotonVoz, vozSoportada } from '../components/RespuestaVoz';
import { EQUIPOS_BASE, barajar } from './dinamicas';
import { sonidoCorrecto, sonidoIncorrecto, sonidoFinal, despertarAudio } from '../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../utils/registrosLocales';

const LS_CFG = 'da_dilo_cfg_v1';
const IDIOMAS = {
    en: { nombre: 'Inglés', bandera: '🇬🇧', voz: 'en-GB', di: 'Say it!', lee: 'Read it aloud!' },
    fr: { nombre: 'Francés', bandera: '🇫🇷', voz: 'fr-FR', di: 'Dis-le !', lee: 'Lis à voix haute !' },
};
const CFG_DEF = { idioma: 'en', temas: TEMAS_VOCAB.map(t => t.id), mostrar: 'imagen', cuantas: 20, segundos: 15, equipos: 1, corrige: 'voz', modelo: true };
const leerCfg = () => { try { return { ...CFG_DEF, ...(JSON.parse(localStorage.getItem(LS_CFG)) || {}) }; } catch { return CFG_DEF; } };

const FUENTE = "'Fredoka', 'Nunito', 'Segoe UI', system-ui, sans-serif";
const b = (bg, color = 'white', extra = {}) => ({ background: bg, color, border: 'none', borderRadius: 14, padding: '12px 20px', fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', fontFamily: 'inherit', boxShadow: '0 3px 0 rgba(0,0,0,0.18)', ...extra });
const chip = (activo, color = '#7c3aed') => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${color}`, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', background: activo ? color : 'white', color: activo ? 'white' : color, fontFamily: 'inherit' });

// Formas que también valen: sin artículo en francés («chien»), juntas en inglés («schoolbag»).
function variantes(n, id) {
    const w = palabra(n, id);
    const v = [];
    if (id === 'fr') { const sin = w.replace(/^(le|la|les)\s+/i, '').replace(/^l['’]/i, ''); if (sin !== w) v.push(sin); }
    if (id === 'en') { const junta = w.replace(/[\s-]/g, ''); if (junta !== w) v.push(junta); }
    return v;
}
const clipPalabra = (n, id) => [{ clip: `${id}/v/${n}`, texto: palabra(n, id), lang: IDIOMAS[id].voz }];

export default function DiloEnVozAlta({ idiomaInicial, onExit }) {
    const [cfg, setCfgRaw] = useState(() => ({ ...leerCfg(), ...(idiomaInicial ? { idioma: idiomaInicial } : {}) }));
    const setCfg = (k, v) => setCfgRaw(prev => { const n = { ...prev, [k]: v }; try { localStorage.setItem(LS_CFG, JSON.stringify(n)); } catch { /* */ } return n; });
    const [partida, setPartida] = useState(null);   // { tarjetas: [{ n, tipo }] }

    useEffect(() => () => callar(), []);

    const empezar = (lista) => {
        despertarVoz(); despertarAudio();
        let nums = lista || barajar(bolasDeTemas(cfg.temas));
        if (!lista && cfg.cuantas !== 'todas') nums = nums.slice(0, cfg.cuantas);
        const tarjetas = nums.map((n, i) => ({ n, tipo: cfg.mostrar === 'mezcla' ? (Math.random() < 0.5 ? 'imagen' : 'palabra') : cfg.mostrar, i }));
        setPartida({ tarjetas, id: Date.now() });
        try { document.documentElement.requestFullscreen?.(); } catch { /* */ }
    };
    const salirPartida = () => { callar(); setPartida(null); try { if (document.fullscreenElement) document.exitFullscreen?.(); } catch { /* */ } };

    if (partida) return <Juego key={partida.id} cfg={cfg} tarjetas={partida.tarjetas} onSalir={salirPartida} onRepetir={(nums) => empezar(nums)} />;
    return <Config cfg={cfg} setCfg={setCfg} onEmpezar={() => empezar()} onExit={onExit} />;
}

// ─────────────────────────── CONFIGURACIÓN ───────────────────────────
function Config({ cfg, setCfg, onEmpezar, onExit }) {
    const voz = vozSoportada();
    const total = cfg.temas.length * 10;
    const toggleTema = (id) => setCfg('temas', cfg.temas.includes(id) ? cfg.temas.filter(t => t !== id) : [...cfg.temas, id].sort((a, c) => a - c));
    const fila = (titulo, hijos) => (
        <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 7, color: '#374151' }}>{titulo}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{hijos}</div>
        </div>
    );
    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #ede9fe, #fdf2f8)', fontFamily: FUENTE, color: '#1f2937', padding: '20px 14px' }}>
            <div style={{ maxWidth: 820, margin: '0 auto' }}>
                <button onClick={onExit} style={b('white', '#4b5563', { padding: '8px 14px', fontSize: '0.95rem' })}>← Dinámicas</button>
                <div style={{ textAlign: 'center', margin: '14px 0 18px' }}>
                    <div style={{ fontSize: 56 }}>🗣️</div>
                    <h1 style={{ margin: '4px 0', fontSize: '2rem' }}>¡Dilo en voz alta!</h1>
                    <div style={{ color: '#6b7280' }}>Aparece un dibujo o una palabra y hay que decirla en {IDIOMAS[cfg.idioma].nombre.toLowerCase()}. Vocabulario del Bingo, con la voz grabada para escuchar cómo se dice.</div>
                </div>
                <div style={{ background: 'white', borderRadius: 20, padding: 20, boxShadow: '0 6px 20px rgba(0,0,0,0.06)' }}>
                    {fila('Idioma', Object.entries(IDIOMAS).map(([id, x]) => (
                        <button key={id} style={chip(cfg.idioma === id)} onClick={() => setCfg('idioma', id)}>{x.bandera} {x.nombre}</button>
                    )))}
                    {fila(`Temas (${total} palabras)`, TEMAS_VOCAB.map(t => (
                        <button key={t.id} style={chip(cfg.temas.includes(t.id), '#db2777')} onClick={() => toggleTema(t.id)}>{t.nombre}</button>
                    )))}
                    {fila('Qué aparece', [['imagen', '🖼️ El dibujo: di la palabra'], ['palabra', '🔤 La palabra: pronúnciala'], ['mezcla', '🎲 Mezclado']].map(([k, t]) => (
                        <button key={k} style={chip(cfg.mostrar === k)} onClick={() => setCfg('mostrar', k)}>{t}</button>
                    )))}
                    {fila('Cuántas tarjetas', [10, 20, 30, 'todas'].map(k => (
                        <button key={k} style={chip(cfg.cuantas === k, '#0891b2')} onClick={() => setCfg('cuantas', k)}>{k === 'todas' ? `Todas (${total})` : k}</button>
                    )))}
                    {fila('Tiempo por tarjeta', [[0, 'Sin límite'], [5, '5 s'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s']].map(([k, t]) => (
                        <button key={k} style={chip(cfg.segundos === k, '#0891b2')} onClick={() => setCfg('segundos', k)}>{t}</button>
                    )))}
                    {fila('Quién juega', [1, 2, 3, 4].map(k => (
                        <button key={k} style={chip(cfg.equipos === k, '#16a34a')} onClick={() => setCfg('equipos', k)}>{k === 1 ? '🧑‍🤝‍🧑 Toda la clase / uno solo' : `${k} equipos por turnos`}</button>
                    )))}
                    {fila('Quién corrige', <>
                        <button style={{ ...chip(cfg.corrige === 'voz', '#ea580c'), opacity: voz ? 1 : 0.45 }} disabled={!voz} onClick={() => setCfg('corrige', 'voz')}>🎤 El micrófono (PiKT escucha)</button>
                        <button style={chip(cfg.corrige === 'profe' || !voz, '#ea580c')} onClick={() => setCfg('corrige', 'profe')}>👩‍🏫 El profe (✔ / ✘)</button>
                    </>)}
                    {!voz && <div style={{ color: '#b45309', fontSize: '0.88rem', marginTop: -8, marginBottom: 12 }}>Este navegador no reconoce la voz (usa Chrome o Edge para el micrófono). Puedes jugar corrigiendo tú.</div>}
                    {fila('Al resolver', <button style={chip(cfg.modelo, '#475569')} onClick={() => setCfg('modelo', !cfg.modelo)}>{cfg.modelo ? '🔊' : '🔇'} Que suene cómo se dice</button>)}
                    {cfg.corrige === 'voz' && voz && (
                        <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 12, padding: '10px 14px', fontSize: '0.9rem', color: '#7c2d12', lineHeight: 1.45, marginBottom: 14 }}>
                            🎤 Para que no se cuelen otras voces: el alumno sale a la pizarra, <b>mantiene pulsado</b> el micrófono, dice la palabra cerca del ordenador y suelta. El resto de la clase, en silencio. Funciona mejor con un micrófono de diadema o el del portátil cerca.
                        </div>
                    )}
                    <div style={{ textAlign: 'center' }}>
                        <button onClick={onEmpezar} disabled={!cfg.temas.length} style={b(cfg.temas.length ? '#7c3aed' : '#9ca3af', 'white', { fontSize: '1.3rem', padding: '14px 40px' })}>▶ Empezar</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────── JUEGO EN LA PDI ───────────────────────────
function Juego({ cfg, tarjetas, onSalir, onRepetir }) {
    const id = cfg.idioma;
    const nEq = Math.max(1, cfg.equipos);
    const equipos = useMemo(() => EQUIPOS_BASE.slice(0, nEq), [nEq]);
    const porVoz = cfg.corrige === 'voz' && vozSoportada();
    const [idx, setIdx] = useState(0);
    const [fase, setFase] = useState('PREGUNTA');   // PREGUNTA | RESULTADO | FIN
    const [ok, setOk] = useState(null);
    const [oido, setOido] = useState('');
    const [quedan, setQuedan] = useState(cfg.segundos);
    const [puntos, setPuntos] = useState(() => equipos.map(() => 0));
    const [historial, setHistorial] = useState([]);  // { n, ok, equipo }
    const guardadoRef = useRef(false);

    const t = tarjetas[idx];
    const turno = idx % nEq;
    const w = t ? palabra(t.n, id) : '';
    const emoji = t ? vocab(t.n).emoji : '';

    const resolver = useCallback((acierto) => {
        if (fase !== 'PREGUNTA') return;
        setOk(acierto); setFase('RESULTADO');
        setHistorial(h => [...h, { n: t.n, ok: acierto, equipo: turno }]);
        if (acierto) { sonidoCorrecto(); setPuntos(p => p.map((x, i) => (i === turno ? x + 1 : x))); } else sonidoIncorrecto();
        if (cfg.modelo) setTimeout(() => decir(clipPalabra(t.n, id)), 450);
    }, [fase, t, turno, cfg.modelo, id]);

    const siguiente = useCallback(() => {
        callar();
        if (idx + 1 >= tarjetas.length) { setFase('FIN'); sonidoFinal?.(); return; }
        setIdx(i => i + 1); setFase('PREGUNTA'); setOk(null); setOido(''); setQuedan(cfg.segundos);
    }, [idx, tarjetas.length, cfg.segundos]);

    // Cuenta atrás
    useEffect(() => {
        if (fase !== 'PREGUNTA' || !cfg.segundos) return undefined;
        if (quedan <= 0) { resolver(false); return undefined; }
        const tm = setTimeout(() => setQuedan(q => q - 1), 1000);
        return () => clearTimeout(tm);
    }, [fase, quedan, cfg.segundos, resolver]);

    // Teclado del profe: Intro = siguiente; B = bien; M = mal
    useEffect(() => {
        const k = (e) => {
            if (fase === 'RESULTADO' && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); siguiente(); }
            else if (fase === 'PREGUNTA' && (e.key === 'b' || e.key === 'B')) resolver(true);
            else if (fase === 'PREGUNTA' && (e.key === 'm' || e.key === 'M')) resolver(false);
        };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }, [fase, siguiente, resolver]);

    // Registro local al terminar
    useEffect(() => {
        if (fase !== 'FIN' || guardadoRef.current) return;
        guardadoRef.current = true;
        const a = historial.filter(x => x.ok).length;
        guardarRegistroLocal('DINAMICAS_AULA', { titulo: `¡Dilo en voz alta! · ${IDIOMAS[id].nombre}`, aciertos: a, intentos: historial.length, porcentaje: historial.length ? Math.round(a / historial.length * 100) : 0, via: 'proyector' });
    }, [fase, historial, id]);

    const fondo = { minHeight: '100vh', background: 'radial-gradient(circle at 50% 30%, #4c1d95, #1e1b4b)', color: 'white', fontFamily: FUENTE, display: 'flex', flexDirection: 'column' };

    if (fase === 'FIN') {
        const falladas = historial.filter(x => !x.ok).map(x => x.n);
        const a = historial.length - falladas.length;
        const maxP = Math.max(...puntos);
        return (
            <div style={{ ...fondo, alignItems: 'center', padding: 24, overflowY: 'auto' }}>
                <div style={{ fontSize: 70 }}>🏁</div>
                <h1 style={{ margin: '0 0 10px', fontSize: '2.4rem' }}>¡Terminado!</h1>
                {nEq > 1 ? (
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 18 }}>
                        {equipos.map((e, i) => (
                            <div key={i} style={{ background: e.color, borderRadius: 18, padding: '14px 22px', textAlign: 'center', minWidth: 130, boxShadow: puntos[i] === maxP ? '0 0 0 4px #fde047' : 'none' }}>
                                <div style={{ fontSize: 40 }}>{puntos[i] === maxP ? '🏆' : e.emoji}</div>
                                <div style={{ fontWeight: 700 }}>{e.nombre}</div>
                                <div style={{ fontSize: '2rem', fontWeight: 700 }}>{puntos[i]}</div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ fontSize: '1.8rem', marginBottom: 18 }}>✅ {a} de {historial.length} ({historial.length ? Math.round(a / historial.length * 100) : 0} %)</div>
                )}
                {falladas.length > 0 && (
                    <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 16, maxWidth: 900, width: '100%', marginBottom: 18 }}>
                        <div style={{ fontWeight: 700, marginBottom: 10 }}>Para repasar (toca para escucharla):</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                            {falladas.map((n, i) => (
                                <button key={i} onClick={() => { callar(); decir(clipPalabra(n, id)); }} style={{ background: 'white', color: '#1f2937', border: 'none', borderRadius: 14, padding: '8px 14px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: '1.1rem' }}>
                                    <span style={{ fontSize: '1.6rem', marginRight: 6 }}>{vocab(n).emoji}</span>{palabra(n, id)} 🔊
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {falladas.length > 0 && <button style={b('#f59e0b')} onClick={() => onRepetir(barajar(falladas))}>🔁 Repasar las falladas</button>}
                    <button style={b('#7c3aed')} onClick={() => onRepetir(barajar(tarjetas.map(x => x.n)))}>🎲 Otra vez</button>
                    <button style={b('rgba(255,255,255,0.15)')} onClick={onSalir}>⚙️ Configurar</button>
                </div>
            </div>
        );
    }

    const pctTiempo = cfg.segundos ? Math.max(0, quedan / cfg.segundos) : 1;
    const enPregunta = fase === 'PREGUNTA';
    const verDibujo = t.tipo === 'imagen' || !enPregunta;
    const verPalabra = t.tipo === 'palabra' || !enPregunta;

    return (
        <div style={fondo}>
            {/* Cabecera */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', flexWrap: 'wrap' }}>
                <button onClick={onSalir} style={b('rgba(255,255,255,0.15)', 'white', { padding: '8px 14px', fontSize: '0.95rem' })}>✕ Salir</button>
                <div style={{ fontWeight: 700, opacity: 0.85 }}>{IDIOMAS[id].bandera} {idx + 1} / {tarjetas.length}</div>
                <div style={{ flex: 1 }} />
                {nEq > 1 ? equipos.map((e, i) => (
                    <div key={i} style={{ background: e.color, borderRadius: 999, padding: '6px 14px', fontWeight: 700, outline: i === turno && enPregunta ? '3px solid #fde047' : 'none', transform: i === turno ? 'scale(1.08)' : 'none', transition: 'transform 0.2s' }}>
                        {e.emoji} {e.nombre} · {puntos[i]}
                    </div>
                )) : <div style={{ background: '#16a34a', borderRadius: 999, padding: '6px 14px', fontWeight: 700 }}>✅ {puntos[0]}</div>}
            </div>
            {cfg.segundos > 0 && (
                <div style={{ height: 10, background: 'rgba(255,255,255,0.12)', margin: '0 14px', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pctTiempo * 100}%`, background: pctTiempo > 0.33 ? '#22c55e' : '#ef4444', transition: 'width 1s linear' }} />
                </div>
            )}

            {/* Tarjeta */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 14, textAlign: 'center' }}>
                {nEq > 1 && enPregunta && <div style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 6 }}>Turno de {equipos[turno].emoji} {equipos[turno].nombre}</div>}
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fde047', marginBottom: 8, minHeight: '2rem' }}>
                    {enPregunta ? (t.tipo === 'imagen' ? IDIOMAS[id].di : IDIOMAS[id].lee) : ok ? '¡Muy bien! ✅' : '❌ Se dice…'}
                </div>
                <div key={`${idx}-${fase}`} className="da-pop" style={{
                    background: !enPregunta ? (ok ? '#dcfce7' : '#fee2e2') : 'white', color: '#1f2937', borderRadius: 32, padding: '18px 40px',
                    minWidth: 'min(520px, 90vw)', boxShadow: '0 20px 50px rgba(0,0,0,0.35)', border: !enPregunta ? `6px solid ${ok ? '#22c55e' : '#ef4444'}` : '6px solid transparent',
                }}>
                    {verDibujo && <div style={{ fontSize: t.tipo === 'imagen' || enPregunta ? 'min(34vh, 40vw)' : 'min(22vh, 30vw)', lineHeight: 1.1 }}>{emoji}</div>}
                    {verPalabra && <div style={{ fontSize: t.tipo === 'palabra' && enPregunta ? 'min(14vh, 12vw)' : 'min(9vh, 9vw)', fontWeight: 700, lineHeight: 1.1, wordBreak: 'break-word' }}>{w}</div>}
                </div>

                {/* Controles */}
                {enPregunta ? (
                    <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                        {porVoz && (
                            <div style={{ color: 'white' }}>
                                <BotonVoz key={idx} autoEnviar tamano={110} idioma={IDIOMAS[id].voz} respuestaCorrecta={w} aceptadas={variantes(t.n, id)}
                                    onRespuesta={() => resolver(true)} onFallo={(txt) => setOido(txt)} />
                                {oido && <div style={{ color: '#fca5a5', fontWeight: 700, fontSize: '1.15rem' }}>He oído «{oido}»… ¡prueba otra vez!</div>}
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                            {porVoz ? <>
                                <button style={b('rgba(34,197,94,0.25)', 'white', { padding: '8px 14px', fontSize: '0.9rem' })} onClick={() => resolver(true)}>✔ Dar por buena</button>
                                <button style={b('rgba(255,255,255,0.15)', 'white', { padding: '8px 14px', fontSize: '0.9rem' })} onClick={() => resolver(false)}>⏭ Pasar</button>
                            </> : <>
                                <button style={b('#22c55e', 'white', { fontSize: '1.4rem', padding: '14px 30px' })} onClick={() => resolver(true)}>✔ Bien</button>
                                <button style={b('#ef4444', 'white', { fontSize: '1.4rem', padding: '14px 30px' })} onClick={() => resolver(false)}>✘ Mal</button>
                            </>}
                        </div>
                    </div>
                ) : (
                    <div style={{ marginTop: 18, display: 'flex', gap: 12 }}>
                        <button style={b('rgba(255,255,255,0.15)')} onClick={() => { callar(); decir(clipPalabra(t.n, id)); }}>🔊 Escuchar</button>
                        <button style={b('#7c3aed', 'white', { fontSize: '1.3rem', padding: '12px 34px' })} onClick={siguiente}>{idx + 1 >= tarjetas.length ? '🏁 Ver resultados' : 'Siguiente ▶'}</button>
                    </div>
                )}
            </div>
            <style>{'@keyframes da-pop { 0% { transform: scale(0.6); opacity: 0; } 70% { transform: scale(1.06); } 100% { transform: scale(1); opacity: 1; } } .da-pop { animation: da-pop 0.4s ease-out both; }'}</style>
        </div>
    );
}
