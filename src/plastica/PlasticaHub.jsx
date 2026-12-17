import React, { useState, lazy, Suspense } from 'react';
import CargandoChunk from '../components/CargandoChunk';

const DibujoTecnico = lazy(() => import('../dibujoTecnico/DibujoTecnico'));
const VistasDidricas = lazy(() => import('../VistasDidricas'));

// ─────────────────────────────────────────────────────────────────────────────
//  🎨 Tarjeta «Plástica»: reúne Dibujo técnico y Vistas diédricas.
// ─────────────────────────────────────────────────────────────────────────────

const APPS = [
    { id: 'dibujo', emoji: '📐', titulo: 'Dibujo técnico', color: '#1e40af', desc: 'Escuadra, cartabón, regla y compás que mueves tú. Paralelas, perpendiculares, mediatriz, bisectriz, Tales y puntos notables del triángulo, con explicación paso a paso y retos.' },
    { id: 'vistas', emoji: '🧊', titulo: 'Vistas diédricas', color: '#7c3aed', desc: 'Planta, alzado y perfil de piezas en 3D: constructor de cubos, fichas y pintar las tres vistas de una figura que se puede girar.' },
];

export default function PlasticaHub({ onExit, inicial = null }) {
    const [app, setApp] = useState(inicial);

    if (app === 'dibujo') return <Suspense fallback={<CargandoChunk />}><DibujoTecnico onExit={() => setApp(null)} /></Suspense>;
    if (app === 'vistas') return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <Suspense fallback={<CargandoChunk />}><VistasDidricas onBack={() => setApp(null)} /></Suspense>
        </div>
    );

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9990, overflowY: 'auto', background: 'linear-gradient(180deg, #fdf2f8 0%, #f8fafc 60%)', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif' }}>
            <div style={{ background: 'linear-gradient(135deg, #AD1457, #7c3aed)', color: 'white', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button onClick={onExit} style={{ background: 'rgba(255,255,255,0.18)', color: 'white', border: '1.5px solid rgba(255,255,255,0.5)', borderRadius: 999, padding: '7px 14px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>← Volver</button>
                <div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>🎨 Plástica</div>
                    <div style={{ opacity: 0.9, fontSize: '0.88rem' }}>Dibujo técnico y vistas diédricas</div>
                </div>
            </div>
            <div style={{ maxWidth: 900, margin: '0 auto', padding: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
                {APPS.map((a) => (
                    <button key={a.id} onClick={() => setApp(a.id)} style={{ textAlign: 'left', background: 'white', border: `2px solid ${a.color}33`, borderRadius: 22, padding: 24, cursor: 'pointer', boxShadow: '0 8px 24px rgba(15,23,42,0.08)', fontFamily: 'inherit' }}>
                        <div style={{ fontSize: '3rem' }}>{a.emoji}</div>
                        <div style={{ fontWeight: 900, fontSize: '1.25rem', color: a.color, marginTop: 6 }}>{a.titulo}</div>
                        <div style={{ color: '#475569', marginTop: 6, fontSize: '0.93rem' }}>{a.desc}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}
