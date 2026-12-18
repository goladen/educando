import React, { useState, lazy, Suspense } from 'react';
import Tablero from './Tablero.jsx';
import Teoria from './Teoria.jsx';
import Retos, { Ejercicio, C } from './Retos.jsx';
import { CONSTRUCCIONES } from './construcciones.js';

const FichasConstrucciones = lazy(() => import('./FichasConstrucciones.jsx'));

// ─────────────────────────────────────────────────────────────────────────────
//  📐 Dibujo técnico: tablero con escuadra, cartabón, regla y compás,
//  explicación de las construcciones y retos que se corrigen solos.
// ─────────────────────────────────────────────────────────────────────────────

const btn = (c, lleno = true) => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${c}`, background: lleno ? c : 'white', color: lleno ? 'white' : c, fontWeight: 900, fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit' });

export default function DibujoTecnico({ onExit }) {
    const [vista, setVista] = useState('inicio');
    const [guiado, setGuiado] = useState(null); // { id, fig, n }
    const [teoriaId, setTeoriaId] = useState(null);

    const volver = <button onClick={() => setVista('inicio')} style={{ ...btn('#334155', false), padding: '6px 11px' }}>← Menú</button>;

    if (vista === 'libre') {
        return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9990, background: '#e2e8f0' }}>
                <Tablero barraExtra={volver} />
            </div>
        );
    }
    if (vista === 'fichas') {
        return (
            <Suspense fallback={null}>
                <FichasConstrucciones onBack={() => setVista('inicio')} textoVolver="← Dibujo técnico" />
            </Suspense>
        );
    }
    if (vista === 'guiado' && guiado) {
        const c = CONSTRUCCIONES.find((x) => x.id === guiado.id);
        return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9990, background: '#e2e8f0' }}>
                <Ejercicio key={guiado.n} c={c} fig={guiado.fig} modo="guiado"
                    barraExtra={<>
                        <button onClick={() => { setTeoriaId(guiado.id); setVista('teoria'); }} style={{ ...btn('#334155', false), padding: '6px 11px' }}>← Explicación</button>
                        <button onClick={() => setGuiado({ ...guiado, fig: c.generar('facil'), n: guiado.n + 1 })} style={{ ...btn('#0f766e', false), padding: '6px 11px' }}>🔄 Otra figura</button>
                    </>} />
            </div>
        );
    }

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9990, overflowY: 'auto', background: 'linear-gradient(180deg, #eff6ff 0%, #f8fafc 60%)', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif' }}>
            <div style={{ background: `linear-gradient(135deg, ${C}, #0ea5e9)`, color: 'white', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button onClick={vista === 'inicio' ? onExit : () => setVista('inicio')} style={{ background: 'rgba(255,255,255,0.18)', color: 'white', border: '1.5px solid rgba(255,255,255,0.5)', borderRadius: 999, padding: '7px 14px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>← {vista === 'inicio' ? 'Volver' : 'Menú'}</button>
                <div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>📐 Dibujo técnico</div>
                    <div style={{ opacity: 0.9, fontSize: '0.88rem' }}>Escuadra, cartabón y compás de verdad: tú mueves los instrumentos y trazas cada línea</div>
                </div>
            </div>
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: 16 }}>
                {vista === 'inicio' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginTop: 8 }}>
                        {[
                            ['libre', '🖊️', 'Tablero libre', 'Dibuja lo que quieras con escuadra, cartabón, regla y compás. Apoya uno en otro y desliza.', '#0284c7'],
                            ['teoria', '📖', 'Aprende las construcciones', 'Paralelas, perpendiculares, mediatriz, bisectriz, dividir un segmento, circuncentro, baricentro, ortocentro e incentro, paso a paso.', '#16a34a'],
                            ['retos', '🏆', 'Retos', 'Figuras nuevas cada vez para construir tú. Se corrigen solos: los puntos tienen que salir de tus trazos.', '#7c3aed'],
                            ['fichas', '🖨️', 'Fichas PDF', 'Construcciones para hacer en papel con tus instrumentos: datos a escala, nivel, definición y hoja de soluciones.', '#ea580c'],
                        ].map(([id, e, t, d, col]) => (
                            <button key={id} onClick={() => { setTeoriaId(null); setVista(id); }} style={{ textAlign: 'left', background: 'white', border: `2px solid ${col}33`, borderRadius: 22, padding: 22, cursor: 'pointer', boxShadow: '0 8px 24px rgba(15,23,42,0.08)', fontFamily: 'inherit' }}>
                                <div style={{ fontSize: '2.8rem' }}>{e}</div>
                                <div style={{ fontWeight: 900, fontSize: '1.2rem', color: col, marginTop: 6 }}>{t}</div>
                                <div style={{ color: '#475569', marginTop: 6, fontSize: '0.92rem' }}>{d}</div>
                            </button>
                        ))}
                    </div>
                )}
                {vista === 'teoria' && <Teoria idInicial={teoriaId} onPracticar={(id, fig) => { setGuiado({ id, fig, n: (guiado?.n || 0) + 1 }); setVista('guiado'); }} />}
                {vista === 'retos' && <Retos />}
            </div>
        </div>
    );
}
