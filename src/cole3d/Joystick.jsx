import { useEffect, useRef, useState } from 'react';

// ¿Se ve el joystick? Muchos monitores interactivos (pizarra digital por USB) se anuncian como ratón y no dan
// «pointer: coarse»: se mira también maxTouchPoints, aparece solo al primer toque y hay un botón 🕹️ para sacarlo a mano.
// La elección manual se recuerda en este dispositivo.
const CLAVE_JOY = 'cole3d_joystick';
export function useJoystickVisible() {
    const [ver, setVer] = useState(() => {
        try { const g = localStorage.getItem(CLAVE_JOY); if (g === '1' || g === '0') return g === '1'; } catch { /* sin localStorage */ }
        return !!window.matchMedia?.('(any-pointer: coarse)').matches || (navigator.maxTouchPoints || 0) > 0;
    });
    useEffect(() => {
        if (ver) return undefined;
        let manual = null; try { manual = localStorage.getItem(CLAVE_JOY); } catch { /* nada */ }
        if (manual === '0') return undefined;
        const toque = e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') setVer(true); };
        const toque2 = () => setVer(true);
        window.addEventListener('pointerdown', toque, true); window.addEventListener('touchstart', toque2, { capture: true, passive: true });
        return () => { window.removeEventListener('pointerdown', toque, true); window.removeEventListener('touchstart', toque2, { capture: true }); };
    }, [ver]);
    const cambiar = () => setVer(v => { try { localStorage.setItem(CLAVE_JOY, v ? '0' : '1'); } catch { /* nada */ } return !v; });
    return [ver, cambiar];
}

/** Botón pequeño para mostrar u ocultar el joystick (abajo a la izquierda). */
export function BotonJoystick({ ver, onCambiar }) {
    return (
        <button onClick={onCambiar} title={ver ? 'Ocultar el joystick' : 'Mostrar el joystick para andar con el dedo'}
            style={{ position: 'absolute', left: 20, bottom: ver ? 152 : 24, zIndex: 11, border: '2px solid rgba(255,255,255,.8)', borderRadius: 12, background: 'rgba(15,23,42,.7)', color: '#fff', font: '700 15px "Segoe UI", sans-serif', padding: '6px 10px', cursor: 'pointer' }}>
            🕹️ {ver ? '✕' : 'Joystick'}
        </button>
    );
}

/** Joystick táctil para andar (Mi cole 3D y el escape de Navidad). alMover(x, y) con x, y en −1…1. */
export default function Joystick({ alMover }) {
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
            style={{ position: 'absolute', zIndex: 11, left: 20, bottom: 24, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', background: 'rgba(255,255,255,.35)', border: '2px solid rgba(255,255,255,.8)', touchAction: 'none' }}>
            <div style={{ position: 'absolute', left: 34 + p[0] * 34, top: 34 + p[1] * 34, width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.9)', pointerEvents: 'none' }} />
        </div>
    );
}
