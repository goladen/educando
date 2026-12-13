import React, { useState, useEffect, useRef } from 'react';
import { conectarMando } from './conexionMandos';

// ─── Móvil como mando del Slalom 3D (/?mando=CODIGO) ─────────────────────────
// Inclinar el móvil a los lados = girar (giroscopio/acelerómetro, con zona muerta y suavizado);
// botones ◀ ▶ si no hay sensor. Cuando su esquiador cruza una puerta con pregunta, la
// pregunta llega aquí y se responde con botones grandes (o escribiendo).
const FUENTE = "'Segoe UI', system-ui, sans-serif";
const COLORES_OPCION = ['#e53935', '#1e88e5', '#43a047', '#f9a825'];
const LS = 'pikt_mando_movil';
const esIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ANG_MAX = 32;   // grados de inclinación para girar a tope
const ZONA_MUERTA = 3; // grados
const capturar = (e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ } };
const leer = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch { return {}; } };

export default function MandoMovil({ codigoInicial = '', onExit }) {
    const [codigo, setCodigo] = useState(String(codigoInicial || '').toUpperCase());
    const [estado, setEstado] = useState(codigoInicial ? 'conectando' : 'codigo');
    const [error, setError] = useState('');
    const [yo, setYo] = useState(null);           // { j, color, provisional }
    const [activo, setActivo] = useState(false);  // sensor activado
    const [usarBotones, setUsarBotones] = useState(false);
    const [invertir, setInvertir] = useState(!!leer().invertir);
    const [giroVis, setGiroVis] = useState(0);
    const [preg, setPreg] = useState(null);
    const [texto, setTexto] = useState('');
    const [fb, setFb] = useState(null);
    const [aviso, setAviso] = useState('');
    const [ahora, setAhora] = useState(Date.now());
    const conRef = useRef(null);
    const centro = useRef(Number(leer().centro) || 0);
    const angRef = useRef(0), giroRef = useRef(0), botonRef = useRef({ izq: 0, der: 0, freno: 0 });
    const ultEnvio = useRef(0), ultValor = useRef(null);
    const invRef = useRef(invertir); invRef.current = invertir;
    const botonesRef = useRef(usarBotones); botonesRef.current = usarBotones;

    // ── conexión ──
    const conectar = async (c, cancelado = () => false) => {
        setError(''); setEstado('conectando');
        try {
            const con = await conectarMando(c, {
                onEstado: (e) => setEstado(e),
                onMensaje: (msg) => {
                    if (!msg) return;
                    if (msg.tipo === 'hola') setYo({ j: msg.j, color: msg.color || '#4fc3f7', provisional: !!msg.provisional });
                    else if (msg.tipo === 'pregunta') { setPreg({ ...msg, t0: Date.now() }); setTexto(''); setFb(null); try { navigator.vibrate?.(60); } catch { /* */ } }
                    else if (msg.tipo === 'resultado') { setPreg(null); setFb({ ok: msg.ok, correcta: msg.correcta, id: Math.random() }); try { navigator.vibrate?.(msg.ok ? [40, 40, 40] : [250]); } catch { /* */ } setTimeout(() => setFb(null), msg.ok ? 1300 : 2200); }
                    else if (msg.tipo === 'cuenta') setAviso(msg.n > 0 ? String(msg.n) : '¡YA!');
                    else if (msg.tipo === 'aviso') { setAviso(msg.texto); setTimeout(() => setAviso(''), 1800); }
                    else if (msg.tipo === 'fin') { setPreg(null); setAviso(msg.texto || '🏁 ¡Fin de la bajada!'); }
                },
            });
            if (cancelado()) { con.cerrar(); return; } // el componente ya se desmontó
            conRef.current?.cerrar();
            conRef.current = con;
        } catch (e) { setError(e.message || 'No se pudo conectar'); setEstado('codigo'); }
    };
    useEffect(() => { let cancel = false; if (codigoInicial) conectar(codigoInicial, () => cancel); return () => { cancel = true; conRef.current?.cerrar(); conRef.current = null; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { if (aviso && /^\d$|YA/.test(aviso)) { const t = setTimeout(() => setAviso(''), 1100); return () => clearTimeout(t); } return undefined; }, [aviso]);

    // ── envío del giro (~30 por segundo, solo si cambia; y un «latido» cada 250 ms) ──
    useEffect(() => {
        const t = setInterval(() => {
            const con = conRef.current; if (!con) return;
            let g;
            const b = botonRef.current;
            if (botonesRef.current || !activo) g = b.der - b.izq;
            else {
                const a = angRef.current - centro.current;
                const m = Math.abs(a) < ZONA_MUERTA ? 0 : (Math.abs(a) - ZONA_MUERTA) * Math.sign(a) / (ANG_MAX - ZONA_MUERTA);
                g = Math.max(-1, Math.min(1, m));
            }
            giroRef.current += (g - giroRef.current) * 0.45; // suavizado
            const v = Math.round(giroRef.current * 100) / 100, f = b.freno;
            const clave = `${v}|${f}`, ahoraT = Date.now();
            if (clave !== ultValor.current || ahoraT - ultEnvio.current > 250) { con.enviarGiro(v, f); ultValor.current = clave; ultEnvio.current = ahoraT; }
            setGiroVis(v);
        }, 33);
        return () => clearInterval(t);
    }, [activo]);

    // ── sensor: inclinación lateral = componente lateral de la gravedad en coordenadas de pantalla ──
    const ultEvento = useRef(0);
    useEffect(() => {
        if (!activo) return undefined;
        const mot = (e) => {
            const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
            const ang = (screen.orientation?.angle ?? window.orientation ?? 0) % 360;
            const sx = ang === 90 ? a.y : ang === 180 ? -a.x : (ang === 270 || ang === -90) ? -a.y : a.x;
            let lat = Math.max(-1, Math.min(1, sx / 9.81));
            if (!esIOS()) lat = -lat;          // Android da la reacción (signo contrario a iOS)
            if (invRef.current) lat = -lat;
            angRef.current = Math.asin(lat) * 57.3;
            ultEvento.current = Date.now();
        };
        window.addEventListener('devicemotion', mot);
        // sin datos del sensor en 1,5 s → botones
        const t = setTimeout(() => { if (!ultEvento.current) { setUsarBotones(true); setAviso('Este móvil no da el giroscopio: usa los botones ◀ ▶'); setTimeout(() => setAviso(''), 2500); } }, 1500);
        return () => { window.removeEventListener('devicemotion', mot); clearTimeout(t); };
    }, [activo]);
    // pantalla siempre encendida
    useEffect(() => {
        let lock = null;
        const pedir = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* */ } };
        if (activo) pedir();
        const vis = () => { if (document.visibilityState === 'visible' && activo) pedir(); };
        document.addEventListener('visibilitychange', vis);
        return () => { document.removeEventListener('visibilitychange', vis); try { lock?.release(); } catch { /* */ } };
    }, [activo]);
    // reloj de la pregunta
    useEffect(() => { if (!preg?.limite) return undefined; const t = setInterval(() => setAhora(Date.now()), 100); return () => clearInterval(t); }, [preg]);

    const activar = async () => {
        try {
            // iOS 13+: el permiso hay que pedirlo desde un toque
            if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
                const r = await DeviceMotionEvent.requestPermission();
                if (r !== 'granted') throw new Error('permiso');
            }
            if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { try { await DeviceOrientationEvent.requestPermission(); } catch { /* */ } }
            setActivo(true); setUsarBotones(false);
            setTimeout(calibrar, 600);
        } catch { setActivo(true); setUsarBotones(true); setAviso('Sin permiso para el sensor: usa los botones ◀ ▶'); setTimeout(() => setAviso(''), 2500); }
        try { await document.documentElement.requestFullscreen?.(); } catch { /* */ }
    };
    const calibrar = () => { centro.current = angRef.current; try { localStorage.setItem(LS, JSON.stringify({ ...leer(), centro: centro.current })); } catch { /* */ } setAviso('🎯 Centro calibrado'); setTimeout(() => setAviso(''), 1200); };
    const responder = (dada) => { if (!preg) return; conRef.current?.enviar({ tipo: 'respuesta', id: preg.id, dada }); setPreg(null); };
    const boton = (clave, valor) => { botonRef.current[clave] = valor; };

    const color = yo?.color || '#4fc3f7';
    const fondo = { position: 'fixed', inset: 0, background: `linear-gradient(165deg,#081627 0%,#0f3256 60%,${color}55 100%)`, color: 'white', fontFamily: FUENTE, display: 'flex', flexDirection: 'column', alignItems: 'center', userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'manipulation', overflow: 'hidden' };
    const btn = (bg) => ({ padding: '14px 22px', borderRadius: 14, border: 'none', fontWeight: 800, fontSize: '1.05rem', color: 'white', background: bg, fontFamily: FUENTE, cursor: 'pointer' });

    // ── pantallas ──
    if (estado === 'codigo') return (
        <div style={{ ...fondo, justifyContent: 'center', gap: 14, padding: 20 }}>
            <div style={{ fontSize: '3rem' }}>📱⛷️</div>
            <h2 style={{ margin: 0 }}>Mando del Slalom 3D</h2>
            <p style={{ color: '#cfe3f7', textAlign: 'center', margin: 0 }}>Escribe el código que sale en la pantalla</p>
            <input value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())} maxLength={6} placeholder="E1234" autoCapitalize="characters"
                style={{ fontSize: '2rem', textAlign: 'center', letterSpacing: 6, width: 220, padding: 10, borderRadius: 12, border: 'none', fontWeight: 800 }} />
            {error && <div style={{ color: '#ff8a80' }}>⚠ {error}</div>}
            <button style={btn('linear-gradient(135deg,#4fc3f7,#0277bd)')} onClick={() => codigo.trim() && conectar(codigo)}>Conectar</button>
            {onExit && <button style={{ ...btn('rgba(255,255,255,0.12)'), fontSize: '0.9rem' }} onClick={onExit}>← Salir</button>}
        </div>
    );
    if (estado === 'cerrado') return (
        <div style={{ ...fondo, justifyContent: 'center', gap: 14, padding: 20, textAlign: 'center' }}>
            <div style={{ fontSize: '3rem' }}>👋</div><h2 style={{ margin: 0 }}>La pantalla ha cerrado la sala</h2>
            <button style={btn('rgba(255,255,255,0.14)')} onClick={() => { setEstado('codigo'); setYo(null); }}>Conectar a otra</button>
        </div>
    );
    const resta = preg?.limite ? Math.max(0, preg.limite - (ahora - preg.t0) / 1000) : null;
    return (
        <div style={fondo}>
            {/* cabecera */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', boxSizing: 'border-box', background: 'rgba(0,0,0,0.25)' }}>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', color }}>{yo ? `⛷️ Jugador ${yo.j + 1}` : '⛷️ Mando'}</div>
                <div style={{ fontSize: '0.78rem', color: estado === 'p2p' ? '#69f0ae' : estado === 'relay' ? '#ffd54f' : '#cfe3f7' }}>
                    {estado === 'p2p' ? '⚡ Conexión directa' : estado === 'relay' ? '🐢 Conexión lenta (por internet)' : '⏳ Conectando…'}
                </div>
            </div>
            {/* pregunta */}
            {preg ? (
                <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', padding: 12, boxSizing: 'border-box', gap: 10 }}>
                    {resta != null && <div style={{ height: 8, background: 'rgba(255,255,255,0.15)', borderRadius: 4, overflow: 'hidden' }}><div style={{ height: '100%', width: `${(resta / preg.limite) * 100}%`, background: resta < 3 ? '#ff5252' : 'linear-gradient(90deg,#69f0ae,#ffd54f)' }} /></div>}
                    <div style={{ fontSize: 'clamp(1.1rem, 5vw, 1.6rem)', fontWeight: 800, textAlign: 'center', lineHeight: 1.25 }}>{preg.enunciado}</div>
                    {preg.imagen && <div style={{ textAlign: 'center' }}><img src={preg.imagen} alt="" style={{ maxHeight: '22vh', maxWidth: '90%', borderRadius: 8, background: 'white' }} /></div>}
                    {preg.opciones ? (
                        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: preg.opciones.length <= 2 ? '1fr' : '1fr 1fr', gap: 10, alignContent: 'stretch' }}>
                            {preg.opciones.map((o, i) => (
                                <button key={i} onClick={() => responder(i)} style={{ ...btn(COLORES_OPCION[i]), minHeight: 80, fontSize: 'clamp(1rem, 4.5vw, 1.4rem)', textShadow: '0 1px 3px rgba(0,0,0,0.5)', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}>{o}</button>
                            ))}
                        </div>
                    ) : (
                        <form onSubmit={(e) => { e.preventDefault(); if (texto.trim()) responder(texto); }} style={{ display: 'flex', gap: 8 }}>
                            <input autoFocus value={texto} onChange={e => setTexto(e.target.value)} inputMode={preg.tipoQ === 'NUMERO' ? 'decimal' : 'text'} enterKeyHint="send" autoComplete="off"
                                placeholder={preg.tipoQ === 'NUMERO' ? 'Escribe el número…' : 'Escribe la respuesta…'} style={{ flex: 1, minWidth: 0, fontSize: '1.3rem', padding: 12, borderRadius: 12, border: '2px solid #ffd54f', fontWeight: 700 }} />
                            <button type="submit" style={btn('linear-gradient(135deg,#43a047,#2e7d32)')}>OK</button>
                        </form>
                    )}
                </div>
            ) : (
                <div style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 14, boxSizing: 'border-box' }}>
                    {!activo ? (<>
                        <div style={{ fontSize: '3.4rem' }}>📱</div>
                        <div style={{ textAlign: 'center', color: '#cfe3f7', lineHeight: 1.5, maxWidth: 360 }}>Sujeta el móvil con las dos manos, en horizontal o en vertical, e <b>inclínalo a los lados</b> para girar, como un volante.</div>
                        <button onClick={activar} style={{ ...btn(`linear-gradient(135deg,${color},#0277bd)`), fontSize: '1.4rem', padding: '22px 34px', borderRadius: 20 }}>🎮 Activar mando</button>
                        <button onClick={() => { setActivo(true); setUsarBotones(true); }} style={{ ...btn('rgba(255,255,255,0.12)'), fontSize: '0.9rem' }}>Usar botones en vez de inclinar</button>
                    </>) : (<>
                        {/* indicador de giro */}
                        <div style={{ position: 'relative', width: 'min(80vw, 420px)', height: 46, borderRadius: 23, background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.3)' }}>
                            <div style={{ position: 'absolute', left: '50%', top: 4, bottom: 4, width: 2, background: 'rgba(255,255,255,0.4)' }} />
                            <div style={{ position: 'absolute', top: 5, width: 32, height: 32, borderRadius: '50%', background: color, left: `calc(${50 + giroVis * 45}% - 16px)`, boxShadow: '0 0 12px rgba(0,0,0,0.4)' }} />
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 900 }}>{giroVis < -0.08 ? '⬅️' : giroVis > 0.08 ? '➡️' : '⬆️'}</div>
                        {!usarBotones && (
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                                <button onClick={calibrar} style={btn('rgba(255,255,255,0.14)')}>🎯 Calibrar centro</button>
                                <button onClick={() => { setInvertir(v => { try { localStorage.setItem(LS, JSON.stringify({ ...leer(), invertir: !v })); } catch { /* */ } return !v; }); }} style={btn('rgba(255,255,255,0.14)')}>⇄ Invertir</button>
                                <button onClick={() => setUsarBotones(true)} style={btn('rgba(255,255,255,0.14)')}>Botones</button>
                            </div>
                        )}
                        {usarBotones && (
                            <div style={{ display: 'flex', gap: 12, width: '100%', flex: 1, maxHeight: 260 }}>
                                {[['izq', '◀'], ['freno', 'FRENAR'], ['der', '▶']].map(([k, t]) => (
                                    <button key={k} onPointerDown={(e) => { e.preventDefault(); capturar(e); boton(k, 1); }} onPointerUp={() => boton(k, 0)} onPointerCancel={() => boton(k, 0)} onLostPointerCapture={() => boton(k, 0)}
                                        style={{ ...btn(k === 'freno' ? 'rgba(183,28,28,0.6)' : `${color}cc`), flex: k === 'freno' ? 0.7 : 1, fontSize: k === 'freno' ? '0.95rem' : '3rem', touchAction: 'none', borderRadius: 20 }}>{t}</button>
                                ))}
                            </div>
                        )}
                        {usarBotones && <button onClick={() => setUsarBotones(false)} style={{ ...btn('rgba(255,255,255,0.12)'), fontSize: '0.85rem' }}>📱 Volver a inclinar</button>}
                        {!usarBotones && (
                            <button onPointerDown={(e) => { e.preventDefault(); capturar(e); boton('freno', 1); }} onPointerUp={() => boton('freno', 0)} onPointerCancel={() => boton('freno', 0)}
                                style={{ ...btn('rgba(183,28,28,0.6)'), width: 'min(70vw, 320px)', padding: '20px', touchAction: 'none' }}>✋ Mantén para FRENAR</button>
                        )}
                        {yo?.provisional && <div style={{ color: '#cfe3f7', fontSize: '0.85rem' }}>Esperando a que empiece la bajada…</div>}
                    </>)}
                </div>
            )}
            {/* avisos y resultado */}
            {(fb || aviso) && (
                <div style={{ position: 'absolute', top: '38%', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
                    {fb ? <div style={{ fontSize: '2.4rem', fontWeight: 900, color: fb.ok ? '#69f0ae' : '#ff5252', textShadow: '0 4px 20px #000' }}>{fb.ok ? '¡BIEN! ✅' : '¡Al suelo!'}{!fb.ok && fb.correcta ? <div style={{ fontSize: '1rem', color: 'white' }}>Era: <b style={{ color: '#ffd54f' }}>{fb.correcta}</b></div> : null}</div>
                        : <div style={{ display: 'inline-block', background: 'rgba(0,0,0,0.55)', borderRadius: 14, padding: '10px 18px', fontSize: /^\d$|YA/.test(aviso) ? '3.5rem' : '1.1rem', fontWeight: 900 }}>{aviso}</div>}
                </div>
            )}
        </div>
    );
}
