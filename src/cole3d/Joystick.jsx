import { useRef, useState } from 'react';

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
            style={{ position: 'absolute', left: 20, bottom: 24, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', background: 'rgba(255,255,255,.35)', border: '2px solid rgba(255,255,255,.8)', touchAction: 'none' }}>
            <div style={{ position: 'absolute', left: 34 + p[0] * 34, top: 34 + p[1] * 34, width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.9)', pointerEvents: 'none' }} />
        </div>
    );
}
