import React, { useEffect, useRef, useState, useMemo } from 'react';
import { crearDespegue, eventos, PIEZAS, CUENTA } from './despegue';

// Pantalla completa del despegue: cuenta atrás, telemetría (tiempo acelerado), explicación de cada fase
// y lista de piezas del cohete que se van soltando. «Saltar» o al terminar → onFin().
const FUENTE = "'Segoe UI', system-ui, sans-serif";
const fmtT = (s) => {
    const neg = s < 0, a = neg ? Math.ceil(-s) : Math.floor(s);
    const h = Math.floor(a / 3600), m = Math.floor((a % 3600) / 60), x = a % 60;
    return `T${neg ? '−' : '+'}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
};

export default function Despegue({ destino, onFin }) {
    const lienzo = useRef(null);
    const finRef = useRef(onFin); finRef.current = onFin;
    const [est, setEst] = useState({ T: -CUENTA, alt: 0, vel: 0, real: -CUENTA, soltadas: [] });
    const evs = useMemo(() => eventos(destino), [destino]);

    useEffect(() => {
        let e = null, acabado = false;
        const fin = () => { if (!acabado) { acabado = true; finRef.current?.(); } };
        try { e = crearDespegue(lienzo.current, { onEstado: setEst, onFin: () => setTimeout(fin, 600) }); }
        catch (err) { console.warn('Despegue 3D no disponible', err); fin(); }
        const tecla = (ev) => { if (ev.key === 'Escape') fin(); };
        window.addEventListener('keydown', tecla);
        return () => { window.removeEventListener('keydown', tecla); e?.destruir(); };
    }, []);

    const ev = [...evs].reverse().find(x => est.T >= x.T) || evs[0];
    const cuenta = est.T < 0 ? Math.ceil(-est.T) : null;
    const despegue = est.T >= 0 && est.T < 2;
    const panel = { background: 'rgba(5,10,30,0.62)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 14, padding: '10px 14px', backdropFilter: 'blur(4px)' };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9000, background: '#000', fontFamily: FUENTE, color: 'white', overflow: 'hidden' }}>
            <div ref={lienzo} style={{ position: 'absolute', inset: 0 }} />

            <div style={{ position: 'absolute', top: 12, left: 12, ...panel, minWidth: 190, fontVariantNumeric: 'tabular-nums' }}>
                <div style={{ fontSize: '0.75rem', color: '#90caf9', fontWeight: 700, letterSpacing: 1 }}>🚀 MISIÓN A {destino.toUpperCase()}</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, margin: '2px 0 4px' }}>{fmtT(est.real)}</div>
                <div style={{ fontSize: '0.9rem' }}>Altitud: <b>{Math.round(est.alt).toLocaleString('es-ES')} km</b></div>
                <div style={{ fontSize: '0.9rem' }}>Velocidad: <b>{(Math.round(est.vel / 100) * 100).toLocaleString('es-ES')} km/h</b></div>
                {est.T > 0 && <div style={{ fontSize: '0.7rem', color: '#b0bec5', marginTop: 4 }}>⏩ tiempo acelerado</div>}
            </div>

            <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <button onClick={() => finRef.current?.()} style={{ padding: '9px 16px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(0,0,0,0.5)', color: 'white', fontWeight: 800, cursor: 'pointer', fontFamily: FUENTE }}>Saltar ⏭</button>
                <div style={{ ...panel, fontSize: '0.85rem' }}>
                    <div style={{ fontWeight: 800, color: '#90caf9', marginBottom: 4, fontSize: '0.75rem', letterSpacing: 1 }}>PIEZAS DEL COHETE</div>
                    {PIEZAS.map(p => {
                        const fuera = est.soltadas.includes(p.id);
                        return <div key={p.id} style={{ padding: '2px 0', opacity: fuera ? 0.5 : 1, textDecoration: fuera ? 'line-through' : 'none' }}>{fuera ? '✂️' : p.id === 'nave' ? '🛰️' : '▪️'} {p.nombre}</div>;
                    })}
                </div>
            </div>

            {(cuenta !== null || despegue) && (
                <div key={cuenta ?? 'go'} style={{ position: 'absolute', top: '22%', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none', animation: 'pkCuenta 1s ease-out' }}>
                    <div style={{ fontSize: despegue ? 'clamp(3rem,10vw,6rem)' : 'clamp(5rem,18vw,11rem)', fontWeight: 900, lineHeight: 1, color: despegue ? '#ffd54f' : cuenta <= 3 ? '#ff7043' : 'white', textShadow: '0 0 30px rgba(0,0,0,0.8), 0 4px 0 rgba(0,0,0,0.4)' }}>
                        {despegue ? '¡DESPEGUE!' : cuenta}
                    </div>
                </div>
            )}

            <div style={{ position: 'absolute', left: '50%', bottom: 18, transform: 'translateX(-50%)', width: 'min(680px, calc(100% - 24px))', ...panel, padding: '12px 16px' }}>
                <div key={ev.titulo} style={{ animation: 'pkEvento .5s ease-out' }}>
                    <div style={{ fontWeight: 900, fontSize: '1.05rem', marginBottom: 3 }}>{ev.icono} {ev.titulo}</div>
                    <div style={{ fontSize: '0.92rem', color: '#e3f2fd', lineHeight: 1.45 }}>{ev.texto}</div>
                </div>
            </div>
            <style>{`@keyframes pkCuenta { from { transform: scale(1.6); opacity: 0 } 30% { opacity: 1 } to { transform: scale(1); opacity: 1 } }
@keyframes pkEvento { from { transform: translateY(8px); opacity: 0 } to { transform: none; opacity: 1 } }`}</style>
        </div>
    );
}
