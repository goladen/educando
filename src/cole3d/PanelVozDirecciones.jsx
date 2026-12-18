import { useEffect, useRef, useState } from 'react';
import { IDIOMAS_DIR, interpretar, describir, CHULETA, destinoSala } from './vozDirecciones';
import { sonidoCorrecto } from '../utils/sonidosFeedback';

// Panel «🎤 Moverse por voz» de Mi cole 3D: practicar las direcciones en inglés o francés.
// - Mantener pulsado 🎤 (o la barra espaciadora) y decir la orden: «Turn left and go straight on».
// - «Escuchar siempre»: sin pulsar nada; «Stop!» / «Arrête !» se obedece al momento (resultados parciales).
// - Reto «Llega a…»: PiKT dice a qué sala ir y se cuentan las órdenes usadas.
// Usa motor.voz (andar, girar, parar, puerta, ocupado) de motorCole.js.
const LS = 'cole3d_voz_dir_v1';
const leer = () => { try { return { idioma: 'en', siempre: false, planta: true, ...(JSON.parse(localStorage.getItem(LS)) || {}) }; } catch { return { idioma: 'en', siempre: false, planta: true }; } };
const SR = () => (typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null);

const panel = { position: 'absolute', top: 70, right: 12, zIndex: 7, width: 'min(370px, calc(100vw - 24px))', maxHeight: 'calc(100% - 90px)', overflowY: 'auto', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', userSelect: 'text', font: '14px "Segoe UI", sans-serif' };
const chip = (on, color = '#2563eb') => ({ border: `2px solid ${color}`, borderRadius: 999, padding: '5px 11px', fontWeight: 700, cursor: 'pointer', background: on ? color : '#fff', color: on ? '#fff' : color, font: '700 13px "Segoe UI", sans-serif' });
const caja = { background: '#f6f1e7', borderRadius: 12, padding: '9px 12px', lineHeight: 1.45, margin: '8px 0 0' };
const PARAR = { en: /\b(stop|halt|wait|freeze)\b/i, fr: /\b(arr[eê]te[sz]?|stop|halte|attend[sz]?)\b/i };

function decirTexto(texto, lang) {
    try {
        const ss = window.speechSynthesis; if (!ss) return;
        ss.cancel();
        const u = new SpeechSynthesisUtterance(texto); u.lang = lang; u.rate = 0.9;
        const v = ss.getVoices().find(x => x.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2)));
        if (v) u.voice = v;
        ss.speak(u);
    } catch { /* sin voz */ }
}

export default function PanelVozDirecciones({ motor, sala, onCerrar }) {
    const [cfg, setCfgRaw] = useState(leer);
    const setCfg = (k, v) => setCfgRaw(p => { const n = { ...p, [k]: v }; try { localStorage.setItem(LS, JSON.stringify(n)); } catch { /* */ } return n; });
    const [escuchando, setEscuchando] = useState(false);
    const [oido, setOido] = useState(''), [entendido, setEntendido] = useState(''), [error, setError] = useState('');
    const [reto, setReto] = useState(null); // { destino, ordenes, t0, hechos }
    const [chuleta, setChuleta] = useState(false);
    const rec = useRef(null), cola = useRef([]), activo = useRef(false), retoRef = useRef(null);
    const voz = motor?.voz;
    const lang = IDIOMAS_DIR[cfg.idioma].voz;
    const soportada = !!SR();
    retoRef.current = reto;

    // Ejecutar las órdenes de una en una (girar y luego andar, no las dos a la vez)
    useEffect(() => {
        const iv = setInterval(() => {
            if (!voz || !cola.current.length || voz.ocupado()) return;
            const o = cola.current.shift();
            if (o.tipo === 'andar') voz.andar(o.m);
            else if (o.tipo === 'girar') voz.girar(o.g);
            else if (o.tipo === 'puerta') { if (!voz.puerta(o.abrir)) setError(cfg.idioma === 'fr' ? 'Pas de porte ici.' : 'There is no door here.'); }
        }, 120);
        return () => clearInterval(iv);
    }, [voz, cfg.idioma]);

    const obedecer = (texto) => {
        setOido(texto); setError('');
        const ord = interpretar(texto, cfg.idioma);
        if (!ord.length) { setEntendido(''); setError(cfg.idioma === 'fr' ? 'Je n’ai pas compris. Regarde les exemples.' : 'Sorry, I didn’t understand. Look at the examples.'); return; }
        setEntendido(ord.map(describir).join(' · '));
        if (ord.some(o => o.tipo === 'parar')) { cola.current = []; voz?.parar(); }
        else { voz?.parar(); cola.current = ord; }
        if (retoRef.current) setReto(r => (r ? { ...r, ordenes: r.ordenes + 1 } : r));
    };

    // ── Reconocimiento de voz ──
    const parar = () => { activo.current = false; try { rec.current?.stop(); } catch { /* */ } setEscuchando(false); };
    const empezar = (continuo) => {
        const C = SR(); if (!C) return;
        try { rec.current?.abort(); } catch { /* */ }
        const r = new C();
        r.lang = lang; r.continuous = continuo; r.interimResults = true; r.maxAlternatives = 3;
        let paradoYa = false;
        r.onresult = (ev) => {
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
                const res = ev.results[i], txt = res[0].transcript.trim();
                if (!res.isFinal) {
                    setOido(txt);
                    if (!paradoYa && PARAR[cfg.idioma].test(txt)) { paradoYa = true; cola.current = []; voz?.parar(); setEntendido('⏹ Parar'); } // «Stop!» al momento
                    continue;
                }
                paradoYa = false;
                // la alternativa que se entienda (la 1.ª que dé alguna orden)
                const alt = Array.from(res).map(a => a.transcript.trim()).find(a => interpretar(a, cfg.idioma).length) || txt;
                obedecer(alt);
            }
        };
        r.onerror = (ev) => {
            if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { setError('Permite el micrófono en el navegador.'); activo.current = false; }
            else if (ev.error === 'network') setError('Sin conexión para reconocer la voz.');
        };
        r.onend = () => {
            if (activo.current && continuo) { try { r.start(); } catch { setEscuchando(false); activo.current = false; } return; } // en «escuchar siempre», volver a empezar
            setEscuchando(false);
        };
        rec.current = r; activo.current = continuo;
        try { r.start(); setEscuchando(true); setError(''); } catch { setError('No se ha podido abrir el micrófono.'); }
    };

    // «Escuchar siempre» encendido/apagado y al cambiar de idioma
    useEffect(() => {
        if (cfg.siempre && soportada) empezar(true); else parar();
        return () => { activo.current = false; try { rec.current?.abort(); } catch { /* */ } };
    }, [cfg.siempre, cfg.idioma]); // eslint-disable-line react-hooks/exhaustive-deps

    // Barra espaciadora = mantener para hablar
    useEffect(() => {
        if (cfg.siempre) return undefined;
        const abajo = e => { if (e.code !== 'Space' || e.repeat || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target?.tagName || '')) return; e.preventDefault(); empezar(false); };
        const arriba = e => { if (e.code !== 'Space') return; e.preventDefault(); try { rec.current?.stop(); } catch { /* */ } };
        window.addEventListener('keydown', abajo); window.addEventListener('keyup', arriba);
        return () => { window.removeEventListener('keydown', abajo); window.removeEventListener('keyup', arriba); };
    }, [cfg.siempre, cfg.idioma]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => () => { cola.current = []; voz?.parar(); try { window.speechSynthesis?.cancel(); } catch { /* */ } }, [voz]);

    // ── Reto «Llega a…» ──
    const destinos = () => {
        const salas = motor?.interno?.cole?.salas || [];
        const aqui = salas.find(s => s.id === sala);
        return salas.filter(s => s.id !== sala && (!cfg.planta || aqui?.planta == null || s.planta === aqui.planta)).map(destinoSala).filter(Boolean);
    };
    const nuevoReto = (hechos = 0) => {
        const l = destinos();
        if (!l.length) { setError('Aquí no hay salas para el reto. Prueba en el instituto entero.'); setReto(null); return; }
        const d = l[Math.floor(Math.random() * l.length)];
        setReto({ destino: d, ordenes: 0, t0: Date.now(), hechos });
        decirTexto(d[cfg.idioma], lang);
    };
    useEffect(() => {
        if (!reto || sala !== reto.destino.id) return;
        cola.current = []; voz?.parar(); sonidoCorrecto();
        const seg = Math.round((Date.now() - reto.t0) / 1000);
        setReto(r => ({ ...r, llegado: { seg, ordenes: r.ordenes } }));
        decirTexto(cfg.idioma === 'fr' ? 'Bravo ! Tu es arrivé.' : 'Well done! You are there.', lang);
    }, [sala]); // eslint-disable-line react-hooks/exhaustive-deps

    const pulsar = { // mantener pulsado el botón
        onPointerDown: e => { e.preventDefault(); if (!cfg.siempre) empezar(false); },
        onPointerUp: e => { e.preventDefault(); if (!cfg.siempre) try { rec.current?.stop(); } catch { /* */ } },
        onPointerLeave: () => { if (!cfg.siempre && escuchando) try { rec.current?.stop(); } catch { /* */ } },
        onContextMenu: e => e.preventDefault(),
    };

    return (
        <div role="dialog" aria-label="Moverse por voz" style={panel}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🎤 Moverse por voz</h2>
                <button onClick={() => { parar(); onCerrar(); }} aria-label="Cerrar" style={{ border: 0, background: 'none', fontSize: 22, cursor: 'pointer' }}>✕</button>
            </div>
            {!soportada ? (
                <div style={{ ...caja, background: '#fff7ed' }}>Este navegador no reconoce la voz. Usa Chrome o Edge en el ordenador. (En las gafas VR no funciona.)</div>
            ) : (<>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {Object.entries(IDIOMAS_DIR).map(([id, x]) => <button key={id} style={chip(cfg.idioma === id)} onClick={() => setCfg('idioma', id)}>{x.bandera} {x.nombre}</button>)}
                    <button style={chip(cfg.siempre, '#16a34a')} onClick={() => setCfg('siempre', !cfg.siempre)}>{cfg.siempre ? '🟢' : '⚪'} Escuchar siempre</button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                    <button {...pulsar} disabled={cfg.siempre} aria-label="Mantén pulsado para hablar"
                        style={{ width: 74, height: 74, flex: 'none', borderRadius: '50%', border: 0, fontSize: 32, cursor: 'pointer', touchAction: 'none', userSelect: 'none',
                            background: escuchando ? '#ef4444' : '#facc15', boxShadow: escuchando ? '0 0 0 8px rgba(239,68,68,.3)' : '0 4px 0 #ca8a04' }}>🎤</button>
                    <div style={{ lineHeight: 1.4 }}>
                        {cfg.siempre ? <b>Te escucho todo el rato.</b> : <b>Mantén pulsado 🎤 o la barra espaciadora y di la orden.</b>}
                        <div style={{ color: '#6b7280', fontSize: 13 }}>{cfg.idioma === 'fr' ? '« Tourne à gauche et va tout droit »' : '“Turn left and go straight on”'}</div>
                    </div>
                </div>

                {(oido || error) && (
                    <div style={caja}>
                        {oido && <div>🗣️ «{oido}»</div>}
                        {entendido && !error && <div style={{ fontWeight: 700, color: '#1d4ed8' }}>{entendido}</div>}
                        {error && <div style={{ color: '#b91c1c', fontWeight: 700 }}>{error}</div>}
                    </div>
                )}

                <button onClick={() => { cola.current = []; voz?.parar(); }} style={{ ...chip(false, '#b91c1c'), marginTop: 10 }}>⏹ Parar</button>
                <button onClick={() => setChuleta(v => !v)} style={{ ...chip(chuleta, '#475569'), marginTop: 10, marginLeft: 6 }}>📋 Ejemplos</button>
                {chuleta && (
                    <table style={{ width: '100%', marginTop: 8, borderCollapse: 'collapse', fontSize: 13 }}>
                        <tbody>{CHULETA[cfg.idioma].map(([a, b]) => <tr key={a} style={{ borderBottom: '1px solid #eee5d6' }}><td style={{ padding: '4px 2px', fontWeight: 700 }}>{a}</td><td style={{ padding: '4px 2px', color: '#6b7280' }}>{b}</td></tr>)}</tbody>
                    </table>
                )}

                <div style={{ ...caja, background: '#eef2ff', marginTop: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <b style={{ flex: 1 }}>🎯 Reto: llega a una sala</b>
                        <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}><input type="checkbox" checked={cfg.planta} onChange={e => setCfg('planta', e.target.checked)} /> solo esta planta</label>
                    </div>
                    {!reto ? (
                        <button onClick={() => nuevoReto(0)} style={{ ...chip(true, '#4f46e5'), marginTop: 8 }}>▶ Empezar el reto</button>
                    ) : (<>
                        <div style={{ fontSize: 18, fontWeight: 800, margin: '8px 0 2px', color: '#312e81' }}>{reto.destino[cfg.idioma]}</div>
                        <div style={{ color: '#6b7280', fontSize: 13 }}>({reto.destino.es}) · órdenes: {reto.ordenes}</div>
                        {reto.llegado ? (
                            <div style={{ marginTop: 8, fontWeight: 700, color: '#15803d' }}>✅ ¡Has llegado! {reto.llegado.ordenes} órdenes · {reto.llegado.seg} s
                                <div><button onClick={() => nuevoReto(reto.hechos + 1)} style={{ ...chip(true, '#16a34a'), marginTop: 6 }}>Siguiente sala ▶</button></div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                                <button onClick={() => decirTexto(reto.destino[cfg.idioma], lang)} style={chip(false, '#4f46e5')}>🔊 Escuchar</button>
                                <button onClick={() => nuevoReto(reto.hechos)} style={chip(false, '#4f46e5')}>🔀 Otra sala</button>
                                <button onClick={() => setReto(null)} style={chip(false, '#64748b')}>Terminar</button>
                            </div>
                        )}
                        {reto.hechos > 0 && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>Salas conseguidas: {reto.hechos}</div>}
                    </>)}
                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 8, lineHeight: 1.4 }}>Por parejas: uno mira el plano y da las indicaciones en voz alta; el otro las repite al micrófono.</div>
                </div>
            </>)}
        </div>
    );
}
