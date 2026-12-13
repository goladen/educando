import { lazy, Suspense, useEffect, useState } from 'react';

// Portada conjunta de las herramientas 3D: Visor 3D, Mi cole 3D y Diseña tu objeto (tarjeta VISOR_3D).
// Cada una va en su propio chunk (three, loaders…): no se cargan hasta abrirlas.
const Visor3D = lazy(() => import('../Visor3D'));
const VisitaCole = lazy(() => import('./VisitaCole'));
const DisenaObjeto = lazy(() => import('../objetos3d/DisenaObjeto'));
const EscapeCole = lazy(() => import('./EscapeCole'));

const RUTA = { portada: '/aula3d', visor: '/visor3d', cole: '/micole', objeto: '/objeto3d', escape: '/escapecole' };
const HERRAMIENTAS = [
    { id: 'cole', emoji: '🏫', titulo: 'Mi cole 3D', color: '#c2410c',
        texto: 'Tu aula en 3D, también con gafas: coloca las mesas y los alumnos, escribe con tiza, da una lección en la pantalla (o tu Canva), graba vídeos y comparte la clase en Classroom.' },
    { id: 'visor', emoji: '🧊', titulo: 'Visor 3D', color: '#0d9488',
        texto: 'Modelos 3D para girar, acercar y etiquetar: células, esqueletos, monumentos… Modo reto, salas tipo museo y realidad virtual.' },
    { id: 'objeto', emoji: '🧩', titulo: 'Diseña tu objeto', color: '#7c3aed',
        texto: 'Cada alumno programa un objeto 3D interactivo (a mano o con su IA), lo moldea y lo envía a la clase conjunta con su diálogo.' },
    { id: 'escape', emoji: '🎄', titulo: 'Escape de Navidad', color: '#b91c1c',
        texto: 'El Grinch ha cerrado el instituto: recorred las aulas, resolved sus retos, juntad las letras y vencedlo para salir a la nieve. Para jugar en clase, en el monitor.' },
];
const cargando = <div style={{ position: 'fixed', inset: 0, background: '#101820', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Segoe UI", sans-serif' }}>Cargando…</div>;

/** `inicio`: 'portada' | 'visor' | 'cole' | 'objeto'. `onExit`: volver a la web. */
export default function Aula3D({ inicio = 'portada', usuario = null, onExit }) {
    const [vista, setVista] = useState(inicio);
    const ir = v => { setVista(v); window.history.pushState({}, '', RUTA[v]); };
    // botón «atrás» del navegador dentro de la portada
    useEffect(() => {
        const alVolver = () => { const v = Object.entries(RUTA).find(([, r]) => r === window.location.pathname)?.[0]; if (v) setVista(v); };
        window.addEventListener('popstate', alVolver); return () => window.removeEventListener('popstate', alVolver);
    }, []);
    const volver = () => ir('portada');

    if (vista === 'visor') return <Suspense fallback={cargando}><Visor3D usuario={usuario} onExit={volver} /></Suspense>;
    if (vista === 'cole') return <Suspense fallback={cargando}><VisitaCole onExit={volver} /></Suspense>;
    if (vista === 'objeto') return <Suspense fallback={cargando}><DisenaObjeto onExit={volver} /></Suspense>;
    if (vista === 'escape') return <Suspense fallback={cargando}><EscapeCole onExit={volver} /></Suspense>;

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: 'linear-gradient(160deg, #0f2a33 0%, #123d3a 55%, #2b1d3f 100%)', color: '#fff', fontFamily: '"Segoe UI", sans-serif' }}>
            <div style={{ maxWidth: 1040, margin: '0 auto', padding: '18px 16px 40px', boxSizing: 'border-box' }}>
                <button onClick={onExit} style={{ border: 0, borderRadius: 12, padding: '9px 14px', font: '700 15px "Segoe UI", sans-serif', cursor: 'pointer', background: 'rgba(255,255,255,.14)', color: '#fff' }}>← Volver</button>
                <h1 style={{ textAlign: 'center', fontSize: 'clamp(28px, 5vw, 42px)', margin: '18px 0 6px' }}>🧊 Visor 3D y Mi cole</h1>
                <p style={{ textAlign: 'center', fontSize: 17, margin: '0 auto 26px', maxWidth: 640, opacity: 0.85 }}>Todo lo 3D de Pikt: explora modelos, monta tu aula virtual y crea objetos con tus alumnos. Funciona en el ordenador, la tableta y las gafas de realidad virtual.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                    {HERRAMIENTAS.map(h => (
                        <button key={h.id} onClick={() => ir(h.id)}
                            style={{ textAlign: 'left', border: 0, borderRadius: 22, padding: '22px 20px', cursor: 'pointer', background: '#fffcf5', color: '#24323c', boxShadow: '0 10px 30px rgba(0,0,0,.3)', borderTop: `8px solid ${h.color}`, font: 'inherit' }}>
                            <div style={{ fontSize: 52, lineHeight: 1 }}>{h.emoji}</div>
                            <div style={{ fontSize: 23, fontWeight: 800, margin: '10px 0 6px', color: h.color }}>{h.titulo}</div>
                            <div style={{ fontSize: 15, lineHeight: 1.45 }}>{h.texto}</div>
                        </button>
                    ))}
                </div>
                <p style={{ textAlign: 'center', fontSize: 14, opacity: 0.7, marginTop: 26 }}>Los modelos del Visor 3D también se pueden poner dentro de Mi cole: botón «🧊 Modelos 3D».</p>
            </div>
        </div>
    );
}
