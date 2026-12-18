// ============================================================================
// Responder por voz (PiLive solo y alumno en vivo)
// - Web Speech API del navegador (Chrome/Edge/Android, Safari iOS 14.5+). Sin
//   servidor ni claves. Firefox no lo soporta → la opción sale desactivada.
// - Excluyente: si el alumno elige voz, las preguntas de rellenar y respuesta
//   corta NO muestran el campo de texto, solo el micrófono.
// - Poca interferencia en clase: «mantén pulsado para hablar» (solo escucha
//   mientras el dedo está en el botón), una sola frase (continuous=false) y se
//   comparan varias alternativas del reconocedor con la respuesta correcta.
// - Idiomas: español, inglés, francés y catalán.
// ============================================================================
import { createContext, useContext, useEffect, useRef, useState } from 'react';

export const IDIOMAS_VOZ = [
    { code: 'es-ES', label: 'Español', flag: '🇪🇸' },
    { code: 'en-GB', label: 'English', flag: '🇬🇧' },
    { code: 'fr-FR', label: 'Français', flag: '🇫🇷' },
    { code: 'ca-ES', label: 'Català', flag: '🏳️' },
];

const LS_KEY = 'pikt_pilive_voz';
const MODO_TEXTO = { activo: false, idioma: 'es-ES' };

export const vozSoportada = () =>
    typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export function leerModoVoz() {
    try {
        const g = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
        if (g && IDIOMAS_VOZ.some(i => i.code === g.idioma)) return { activo: !!g.activo && vozSoportada(), idioma: g.idioma };
    } catch (e) { }
    return MODO_TEXTO;
}
export function guardarModoVoz(modo) { try { localStorage.setItem(LS_KEY, JSON.stringify(modo)); } catch (e) { } }

// Contexto: el juego envuelve el motor con <VozContext.Provider value={modo}>
export const VozContext = createContext(MODO_TEXTO);
export const useModoVoz = () => useContext(VozContext);

// Normaliza para comparar lo dicho con la respuesta: sin tildes, sin signos,
// espacios simples. (La ç y la ñ se quedan como c/n por el NFD.)
export const normalizarVoz = (s) => String(s ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[.,;:!?¡¿"'`´’‘“”«»()\[\]{}·-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Palabras que el alumno puede decir antes de la respuesta («es París», «it's London»).
const RELLENO_VOZ = new Set(['es', 'son', 'la', 'el', 'los', 'las', 'un', 'una', 'pues', 'vale', 'respuesta',
    'it', 'its', 's', 'is', 'the', 'a', 'an', 'answer', 'c', 'est', 'le', 'les', 'reponse', 'cest',
    'és', 'es', 'resposta', 'l', 'en', 'eh', 'mmm', 'em']);

// ---------------------------------------------------------------------------
// Selector «¿Cómo vas a responder?» (pantalla de inicio / sala de espera)
// ---------------------------------------------------------------------------
export function SelectorModoRespuesta({ valor, onChange, compacto = false }) {
    const soportada = vozSoportada();
    const set = (cambios) => { const nuevo = { ...valor, ...cambios }; guardarModoVoz(nuevo); onChange(nuevo); };
    const btn = (activo) => ({
        flex: 1, padding: compacto ? '8px 6px' : '10px 8px', borderRadius: 12, cursor: 'pointer', fontWeight: 700,
        fontSize: compacto ? '0.9rem' : '1rem', border: activo ? '2px solid #f1c40f' : '2px solid rgba(255,255,255,0.25)',
        background: activo ? 'rgba(241,196,15,0.18)' : 'rgba(255,255,255,0.06)', color: 'white',
    });
    return (
        <div style={{ margin: compacto ? '6px 0' : '14px 0', textAlign: 'center', color: 'white' }}>
            <div style={{ fontSize: '0.9rem', color: '#ccc', marginBottom: 6 }}>Preguntas de escribir (rellenar y respuesta corta):</div>
            <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" style={btn(!valor.activo)} onClick={() => set({ activo: false })}>⌨️ Escribir</button>
                <button type="button" style={{ ...btn(valor.activo), opacity: soportada ? 1 : 0.45, cursor: soportada ? 'pointer' : 'not-allowed' }}
                    disabled={!soportada} onClick={() => set({ activo: true })}>🎤 Por voz</button>
            </div>
            {!soportada && <div style={{ fontSize: '0.78rem', color: '#e67e22', marginTop: 6 }}>Este navegador no reconoce la voz. Usa Chrome, Edge o Safari.</div>}
            {valor.activo && (
                <>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {IDIOMAS_VOZ.map(i => (
                            <button key={i.code} type="button" onClick={() => set({ idioma: i.code })}
                                style={{ ...btn(valor.idioma === i.code), flex: '1 1 40%', fontSize: '0.85rem', padding: '6px' }}>
                                {i.flag} {i.label}
                            </button>
                        ))}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#aaa', marginTop: 6, lineHeight: 1.35 }}>
                        Solo podrás responder hablando. Mantén pulsado 🎤, habla cerca del móvil y suelta.
                    </div>
                </>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Botón de micrófono que sustituye al campo de texto
//   respuestaCorrecta: string con la solución (para elegir la alternativa buena)
//   onRespuesta(texto): se llama al pulsar ENVIAR. Si alguna alternativa del
//     reconocedor coincide con la solución, se envía la solución tal cual (así
//     la comparación del juego, con su clean(), da acierto aunque cambien signos).
// ---------------------------------------------------------------------------
// ¿Lo dicho coincide con alguna de las respuestas válidas? Exacto, o con 1-2 palabras
// de relleno delante («es París», «it's a dog»), nunca con otra respuesta delante
// («Madrid París», «4 o 3»).
export function coincideVoz(texto, objetivos) {
    const n = normalizarVoz(texto);
    if (!n) return false;
    return (Array.isArray(objetivos) ? objetivos : [objetivos]).map(normalizarVoz).filter(Boolean).some(objetivo => {
        if (n === objetivo) return true;
        if (n.split(' ').length > objetivo.split(' ').length + 3 || !n.endsWith(` ${objetivo}`)) return false;
        const delante = n.slice(0, -objetivo.length).trim().split(' ');
        return delante.every(w => RELLENO_VOZ.has(w));
    });
}

//   aceptadas: otras formas válidas (p. ej. «chien» además de «le chien»).
//   autoEnviar: sin paso de confirmar. Si acierta llama a onRespuesta(respuestaCorrecta);
//     si no, llama a onFallo(textoOído) y deja volver a intentarlo.
export function BotonVoz({ respuestaCorrecta, aceptadas = [], onRespuesta, onFallo, autoEnviar = false, disabled, idioma, tamano = 96 }) {
    const [estado, setEstadoRaw] = useState('LISTO'); // LISTO | ESCUCHANDO | HECHO | ERROR
    const estadoRef = useRef('LISTO');
    const setEstado = (v) => { estadoRef.current = v; setEstadoRaw(v); };
    const [parcial, setParcial] = useState('');
    const [resultado, setResultado] = useState(null); // { mostrado, enviar }
    const [error, setError] = useState('');
    const recRef = useRef(null);
    const pulsadoEnRef = useRef(0);
    const modoTapRef = useRef(false);
    const alternativasRef = useRef([]);
    const corteRef = useRef(null);

    useEffect(() => () => { try { recRef.current?.abort(); } catch (e) { } clearTimeout(corteRef.current); }, []);
    useEffect(() => { if (disabled) { try { recRef.current?.abort(); } catch (e) { } } }, [disabled]);

    const decidir = () => {
        const alts = alternativasRef.current.filter(a => a.t);
        if (!alts.length) { setEstado('ERROR'); setError('No te he oído. Mantén pulsado y habla más cerca.'); return; }
        const buena = alts.find(a => coincideVoz(a.t, [respuestaCorrecta, ...aceptadas]));
        const mejor = alts.slice().sort((a, b) => (b.c || 0) - (a.c || 0))[0];
        if (autoEnviar) {
            if (buena) { setEstado('HECHO'); setResultado({ mostrado: buena.t, enviar: respuestaCorrecta }); onRespuesta?.(respuestaCorrecta); }
            else { setEstado('LISTO'); setResultado(null); setParcial(''); onFallo?.(mejor.t); }
            return;
        }
        setResultado(buena ? { mostrado: buena.t, enviar: respuestaCorrecta } : { mostrado: mejor.t, enviar: mejor.t });
        setEstado('HECHO');
    };

    const empezar = () => {
        if (disabled || estado === 'ESCUCHANDO') return;
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { setEstado('ERROR'); setError('Tu navegador no reconoce la voz.'); return; }
        try { recRef.current?.abort(); } catch (e) { }
        const r = new SR();
        r.lang = idioma || 'es-ES';
        r.continuous = false;       // una sola frase: menos ruido de otros
        r.interimResults = true;
        r.maxAlternatives = 5;
        alternativasRef.current = [];
        setParcial(''); setResultado(null); setError('');
        r.onresult = (ev) => {
            let txt = '';
            for (let i = 0; i < ev.results.length; i++) {
                const res = ev.results[i];
                txt += res[0].transcript;
                if (res.isFinal) {
                    alternativasRef.current = Array.from(res).map(a => ({ t: a.transcript.trim(), c: a.confidence }));
                }
            }
            setParcial(txt.trim());
            if (!alternativasRef.current.length) alternativasRef.current = [{ t: txt.trim(), c: 0 }];
        };
        r.onerror = (ev) => {
            if (ev.error === 'aborted') return;
            const msg = ev.error === 'not-allowed' || ev.error === 'service-not-allowed'
                ? 'Permite el micrófono en el navegador para responder por voz.'
                : ev.error === 'no-speech' ? 'No te he oído. Mantén pulsado y habla más cerca.'
                    : ev.error === 'network' ? 'Sin conexión para reconocer la voz.' : 'No se ha podido escuchar. Prueba otra vez.';
            setEstado('ERROR'); setError(msg);
        };
        r.onend = () => {
            clearTimeout(corteRef.current);
            recRef.current = null;
            if (estadoRef.current !== 'ERROR') decidir();
        };
        recRef.current = r;
        try { r.start(); setEstado('ESCUCHANDO'); } catch (e) { setEstado('ERROR'); setError('No se ha podido abrir el micrófono.'); return; }
        clearTimeout(corteRef.current);
        corteRef.current = setTimeout(() => { try { recRef.current?.stop(); } catch (e) { } }, 8000); // tope de seguridad
    };

    const parar = () => { try { recRef.current?.stop(); } catch (e) { } };

    // Mantener pulsado = hablar. Un toque corto (< 350 ms) cambia a modo «toca para
    // empezar / toca para terminar», por si al alumno le cuesta mantener.
    const onDown = (e) => {
        e.preventDefault();
        if (disabled) return;
        if (estado === 'ESCUCHANDO' && modoTapRef.current) { modoTapRef.current = false; parar(); return; }
        pulsadoEnRef.current = Date.now();
        modoTapRef.current = false;
        empezar();
    };
    const onUp = (e) => {
        e.preventDefault();
        if (!pulsadoEnRef.current) return;
        const dur = Date.now() - pulsadoEnRef.current;
        pulsadoEnRef.current = 0;
        if (dur < 350) { modoTapRef.current = true; return; }
        parar();
    };

    const escuchando = estado === 'ESCUCHANDO';
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%', marginTop: 14 }}>
            <button type="button" disabled={disabled}
                onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={(e) => { if (pulsadoEnRef.current) onUp(e); }}
                onContextMenu={e => e.preventDefault()}
                style={{
                    width: tamano, height: tamano, borderRadius: '50%', border: 'none', fontSize: `${(tamano / 37).toFixed(2)}rem`, cursor: disabled ? 'not-allowed' : 'pointer',
                    background: escuchando ? '#e74c3c' : '#f1c40f', color: '#2c3e50', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none',
                    boxShadow: escuchando ? '0 0 0 10px rgba(231,76,60,0.35), 0 0 0 20px rgba(231,76,60,0.15)' : '0 5px 0 #c39b0c',
                    transition: 'box-shadow 0.2s, background 0.2s', opacity: disabled ? 0.5 : 1,
                }}
                aria-label="Mantén pulsado para responder por voz">🎤</button>
            <div style={{ minHeight: 24, color: '#ddd', fontSize: '0.95rem', textAlign: 'center' }}>
                {escuchando ? (parcial ? <b style={{ color: 'white' }}>«{parcial}»</b> : (modoTapRef.current ? 'Te escucho… toca otra vez para terminar' : 'Te escucho… suelta al terminar'))
                    : estado === 'LISTO' ? 'Mantén pulsado 🎤 y di tu respuesta'
                        : estado === 'ERROR' ? <span style={{ color: '#ff8a80' }}>{error}</span> : null}
            </div>
            {estado === 'HECHO' && resultado && !autoEnviar && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: '100%' }}>
                    <div style={{ background: 'white', color: '#2c3e50', borderRadius: 10, padding: '10px 16px', fontWeight: 700, fontSize: '1.4rem', border: '3px solid #f1c40f', maxWidth: '90%', wordBreak: 'break-word' }}>
                        {resultado.mostrado}
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button type="button" disabled={disabled} onClick={() => { setEstado('LISTO'); setResultado(null); setParcial(''); }}
                            style={{ padding: '12px 18px', borderRadius: 10, border: '2px solid #bbb', background: 'transparent', color: 'white', fontWeight: 700, cursor: 'pointer' }}>↺ Repetir</button>
                        <button type="button" disabled={disabled} onClick={() => onRespuesta(resultado.enviar)}
                            style={{ padding: '12px 26px', borderRadius: 10, border: 'none', background: '#2ecc71', color: 'white', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer', boxShadow: '0 4px 0 #27ae60' }}>ENVIAR</button>
                    </div>
                </div>
            )}
        </div>
    );
}
