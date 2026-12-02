import { useEffect, useRef, useState } from 'react';
import { crearCole } from './motorCole';
import { soportaVR } from '../utils/vrJuegos';
import COLE from './coleEjemplo';

const boton = { border: 0, borderRadius: 12, padding: '10px 14px', font: '700 15px "Segoe UI", sans-serif', background: 'rgba(255,255,255,.94)', color: '#24323c', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,.2)' };
const grande = { ...boton, padding: '14px 24px', fontSize: 18, color: '#fff' };
const NARANJA = '#c2410c', MORADO = '#5f3dc4';

function Joystick({ alMover }) {
    const [p, setP] = useState([0, 0]), id = useRef(null);
    const mover = e => {
        if (id.current !== e.pointerId) return;
        const r = e.currentTarget.getBoundingClientRect();
        let x = (e.clientX - r.left - r.width / 2) / 45, y = (e.clientY - r.top - r.height / 2) / 45;
        const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
        setP([x, y]); alMover(x, y);
    };
    const fin = e => { if (id.current !== e.pointerId) return; id.current = null; setP([0, 0]); alMover(0, 0); };
    return (
        <div onPointerDown={e => { if (id.current !== null) return; id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); mover(e); }}
            onPointerMove={mover} onPointerUp={fin} onPointerCancel={fin}
            style={{ position: 'absolute', left: 20, bottom: 24, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', background: 'rgba(255,255,255,.35)', border: '2px solid rgba(255,255,255,.8)', touchAction: 'none' }}>
            <div style={{ position: 'absolute', left: 34 + p[0] * 34, top: 34 + p[1] * 34, width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.9)', pointerEvents: 'none' }} />
        </div>
    );
}

/** Visita virtual 3D del centro (/micole): ordenador, móvil, pantalla táctil y gafas Meta Quest. */
export default function VisitaCole({ cole = COLE, onExit }) {
    const cont = useRef(null), motor = useRef(null);
    const [vrOk, setVrOk] = useState(false);
    const [dentro, setDentro] = useState(false);
    const [sala, setSala] = useState('');
    const [info, setInfo] = useState(null);
    const [error, setError] = useState('');
    const [tactil] = useState(() => !!window.matchMedia?.('(any-pointer: coarse)').matches);

    useEffect(() => {
        let vivo = true, m = null;
        soportaVR().then(v => { if (vivo) setVrOk(v); });
        try {
            m = crearCole(cont.current, cole, { onSala: s => setSala(s.id), onInfo: setInfo, onVR: v => { if (v) { setDentro(true); setInfo(null); } } });
            motor.current = m;
            if (import.meta.env.DEV) window.__cole = m;
        } catch (e) {
            console.error(e);
            Promise.resolve().then(() => { if (vivo) setError('Este navegador no puede mostrar gráficos 3D (WebGL).'); });
        }
        return () => { vivo = false; window.speechSynthesis?.cancel(); m?.destruir(); motor.current = null; };
    }, [cole]);

    const cerrarInfo = () => { window.speechSynthesis?.cancel(); setInfo(null); };
    const leer = () => {
        const s = window.speechSynthesis; s.cancel();
        const u = new SpeechSynthesisUtterance(`${info.titulo}. ${info.texto}`); u.lang = 'es-ES'; s.speak(u);
    };
    const vr = async () => {
        setError('');
        try { await motor.current?.entrarVR(); }
        catch (e) { console.warn('VR', e); setError('No se ha podido entrar en VR. Comprueba que las gafas están activas y vuelve a probar.'); }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#bfe0f5', fontFamily: '"Segoe UI", sans-serif', overflow: 'hidden', userSelect: 'none' }}>
            <div ref={cont} style={{ position: 'absolute', inset: 0 }} />

            {dentro && <>
                <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', gap: 8, flexWrap: 'wrap', pointerEvents: 'none' }}>
                    <button style={{ ...boton, pointerEvents: 'auto' }} onClick={onExit}>← Salir</button>
                    {cole.salas.map(s => (
                        <button key={s.id} onClick={() => { cerrarInfo(); motor.current?.irASala(s.id); }}
                            style={{ ...boton, pointerEvents: 'auto', ...(sala === s.id ? { background: NARANJA, color: '#fff' } : {}) }}>{s.emoji} {s.nombre}</button>
                    ))}
                    {vrOk && <button style={{ ...boton, pointerEvents: 'auto', background: MORADO, color: '#fff' }} onClick={vr}>🥽 Entrar en VR</button>}
                </div>
                {tactil && <Joystick alMover={(x, y) => motor.current?.joystick(x, y)} />}
            </>}

            {info && (
                <div role="dialog" aria-label={info.titulo} style={{ position: 'absolute', left: '50%', bottom: 24, transform: 'translateX(-50%)', width: 'min(560px, calc(100vw - 32px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 20, boxShadow: '0 8px 30px rgba(0,0,0,.3)' }}>
                    <h2 style={{ margin: '0 0 8px', color: NARANJA, fontSize: 22 }}>{info.titulo}</h2>
                    <p style={{ margin: '0 0 14px', color: '#2b2b2b', fontSize: 17, lineHeight: 1.45 }}>{info.texto}</p>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button style={{ ...boton, background: NARANJA, color: '#fff' }} onClick={cerrarInfo}>Cerrar</button>
                        {'speechSynthesis' in window && <button style={boton} onClick={leer}>🔊 Escuchar</button>}
                    </div>
                </div>
            )}

            {!dentro && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(18,40,56,.6)', overflowY: 'auto', display: 'flex', padding: 16, boxSizing: 'border-box' }}>
                    <div style={{ margin: 'auto', width: 'min(540px, 100%)', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 24, padding: 28, textAlign: 'center', color: '#24323c' }}>
                        <h1 style={{ margin: '0 0 6px', fontSize: 30, color: '#24323c' }}>🏫 {cole.nombre}</h1>
                        <p style={{ margin: '0 0 18px', fontSize: 17 }}>Visita virtual en 3D</p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
                            {vrOk && <button style={{ ...grande, background: MORADO }} onClick={vr}>🥽 Entrar en VR</button>}
                            <button style={{ ...grande, background: NARANJA }} onClick={() => setDentro(true)}>Empezar la visita</button>
                        </div>
                        {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
                        <p style={{ fontSize: 15, lineHeight: 1.55, textAlign: 'left', margin: 0 }}>
                            <b>Ordenador:</b> arrastra para mirar, W A S D o flechas para andar.<br />
                            <b>Táctil:</b> joystick para andar, arrastra para mirar.<br />
                            <b>Toca</b> el suelo para ir hasta allí, y las puertas o los puntos «i» para usarlos.<br />
                            <b>Gafas:</b> joystick derecho adelante (o A/X) para teletransportarte y a los lados para girar; joystick izquierdo para andar; gatillo para pulsar.
                        </p>
                        <button style={{ ...boton, marginTop: 18 }} onClick={onExit}>← Salir</button>
                    </div>
                </div>
            )}
            {dentro && error && <p role="alert" style={{ position: 'absolute', top: 60, left: 16, background: '#fff', color: '#b91c1c', padding: 10, borderRadius: 10 }}>{error}</p>}
        </div>
    );
}
