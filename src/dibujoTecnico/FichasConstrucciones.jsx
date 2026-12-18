// 🖨️ Generador de fichas PDF de construcciones de dibujo técnico (Plástica).
// Se abre desde el Centro PDF y desde el menú de Dibujo técnico.
import React, { useEffect, useMemo, useState } from 'react';
import { CONSTRUCCIONES } from './construcciones.js';
import { crearEjercicios, NIVELES } from './fichaConstrucciones.js';
import BotonCabecera from '../cabeceraPdf/BotonCabecera';

const NARANJA = '#ea580c';
const fila = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' };

function Opcion({ activo, onClick, children, color = NARANJA }) {
    return (
        <button onClick={onClick} style={{
            minHeight: 46, padding: '0 14px', borderRadius: 12, cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', fontFamily: 'inherit',
            border: `2px solid ${activo ? color : '#e2e8f0'}`, background: activo ? `${color}18` : '#fff', color: activo ? color : '#334155',
        }}>{children}</button>
    );
}
const Bloque = ({ titulo, children }) => (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontWeight: 900, color: '#1e1b4b' }}>{titulo}</div>
        {children}
    </div>
);

export default function FichasConstrucciones({ onBack, textoVolver = '← Volver' }) {
    const [elegidas, setElegidas] = useState(() => new Set(['paralela', 'perpendicular', 'mediatriz', 'bisectriz']));
    const [nivel, setNivel] = useState('medio');
    const [porConstruccion, setPorConstruccion] = useState(1);
    const [porHoja, setPorHoja] = useState(2);
    const [soluciones, setSoluciones] = useState(true);
    const [definicion, setDefinicion] = useState(true);
    const [instrumentos, setInstrumentos] = useState(true);
    const [titulo, setTitulo] = useState('Construcciones de dibujo técnico');
    const [semilla, setSemilla] = useState(0);
    const [generando, setGenerando] = useState(false);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(null);

    // Las figuras se sortean al cambiar las opciones o con «🎲 Otras figuras» (así la vista previa y la descarga coinciden)
    const ids = CONSTRUCCIONES.filter((c) => elegidas.has(c.id)).map((c) => c.id);
    const ejercicios = useMemo(() => crearEjercicios(ids, nivel, porConstruccion), [ids.join(','), nivel, porConstruccion, semilla]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

    const crear = async (salida) => {
        if (!ejercicios.length) return;
        setGenerando(true); setError('');
        try {
            const { generarFichaConstrucciones } = await import('./fichaConstrucciones.js');
            const url = await generarFichaConstrucciones({
                ejercicios, porHoja, conSoluciones: soluciones, conDefinicion: definicion, conInstrumentos: instrumentos,
                titulo: titulo.trim() || 'Construcciones de dibujo técnico', salida,
            });
            if (salida === 'url' && url) setPreview(url);
        } catch (e) { setError('No se ha podido crear el PDF: ' + e.message); }
        setGenerando(false);
    };

    const alternar = (id) => setElegidas((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f8fafc', overflowY: 'auto', fontFamily: 'system-ui,sans-serif' }}>
            <div style={{ position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#fff', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                <button onClick={onBack} style={{ minHeight: 44, padding: '0 14px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>{textoVolver}</button>
                <span style={{ fontWeight: 900, color: '#1e1b4b', fontSize: '1.1rem' }}>🖨️ Fichas de construcciones (dibujo técnico)</span>
            </div>

            <div style={{ maxWidth: 980, margin: '0 auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Bloque titulo="1 · ¿Qué construcciones?">
                    <div style={fila}>
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Toca las que quieras ({elegidas.size} elegidas).</span>
                        <Opcion onClick={() => setElegidas(new Set(CONSTRUCCIONES.map((c) => c.id)))}>Todas</Opcion>
                        <Opcion onClick={() => setElegidas(new Set())}>Ninguna</Opcion>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: 8 }}>
                        {CONSTRUCCIONES.map((c) => {
                            const on = elegidas.has(c.id);
                            return (
                                <button key={c.id} onClick={() => alternar(c.id)} style={{
                                    display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', minHeight: 54, padding: '6px 10px', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit',
                                    border: `3px solid ${on ? c.color : '#e2e8f0'}`, background: on ? `${c.color}12` : '#fff',
                                }}>
                                    <span style={{ fontSize: '1.4rem' }}>{c.emoji}</span>
                                    <span>
                                        <b style={{ display: 'block', color: '#0f172a', fontSize: '0.9rem' }}>{c.nombre}</b>
                                        <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{c.instrumentos}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </Bloque>

                <Bloque titulo="2 · Nivel y cantidad">
                    <div style={fila}><b style={{ color: '#475569' }}>Nivel:</b>{NIVELES.map(([k, l]) => <Opcion key={k} activo={nivel === k} onClick={() => setNivel(k)} color="#d97706">{l}</Opcion>)}</div>
                    <div style={{ ...fila, gap: 14 }}>
                        <div style={fila}><b style={{ color: '#475569' }}>De cada una:</b>{[1, 2, 3].map((n) => <Opcion key={n} activo={porConstruccion === n} onClick={() => setPorConstruccion(n)}>{n}</Opcion>)}</div>
                        <div style={fila}><b style={{ color: '#475569' }}>Por hoja:</b>
                            <Opcion activo={porHoja === 1} onClick={() => setPorHoja(1)}>1 (más grande)</Opcion>
                            <Opcion activo={porHoja === 2} onClick={() => setPorHoja(2)}>2</Opcion>
                        </div>
                        <Opcion onClick={() => setSemilla((s) => s + 1)} color="#0891b2">🎲 Otras figuras</Opcion>
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.82rem' }}>Fácil: rectas y segmentos horizontales. Medio y difícil: inclinados, ángulos más cerrados o abiertos, triángulos obtusángulos (el ortocentro y el circuncentro quedan fuera)…</div>
                </Bloque>

                <Bloque titulo="3 · Opciones">
                    <div style={fila}>
                        <Opcion activo={definicion} onClick={() => setDefinicion((s) => !s)} color="#b45309">{definicion ? '✅' : '⬜'} Definición</Opcion>
                        <Opcion activo={instrumentos} onClick={() => setInstrumentos((s) => !s)} color="#b45309">{instrumentos ? '✅' : '⬜'} Instrumentos que se usan</Opcion>
                        <Opcion activo={soluciones} onClick={() => setSoluciones((s) => !s)} color="#16a34a">{soluciones ? '✅ Con soluciones' : '⬜ Sin soluciones'}</Opcion>
                        <BotonCabecera />
                    </div>
                    <label style={{ ...fila, color: '#475569', fontWeight: 700 }}>
                        Título:
                        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={60}
                            style={{ flex: '1 1 220px', minHeight: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '1rem', fontFamily: 'inherit' }} />
                    </label>
                    <div style={{ color: '#64748b', fontSize: '0.82rem' }}>Los datos salen a escala para trabajar con escuadra, cartabón, regla y compás de verdad. En las soluciones: auxiliares en gris y resultado en rojo.</div>
                </Bloque>

                <div style={{ ...fila, justifyContent: 'center' }}>
                    <button disabled={generando || !ejercicios.length} onClick={() => crear('url')} style={{ minHeight: 52, padding: '0 20px', borderRadius: 14, border: `2px solid ${NARANJA}`, background: '#fff', color: NARANJA, fontWeight: 900, fontSize: '1.05rem', cursor: 'pointer', fontFamily: 'inherit' }}>👁 Vista previa</button>
                    <button disabled={generando || !ejercicios.length} onClick={() => crear('descargar')} style={{ minHeight: 52, padding: '0 24px', borderRadius: 14, border: 'none', background: NARANJA, color: '#fff', fontWeight: 900, fontSize: '1.05rem', cursor: 'pointer', fontFamily: 'inherit', opacity: generando || !ejercicios.length ? 0.6 : 1 }}>
                        {generando ? 'Creando…' : `⬇ Descargar PDF (${ejercicios.length} ejercicio${ejercicios.length === 1 ? '' : 's'})`}
                    </button>
                </div>
                {!ejercicios.length && <div style={{ textAlign: 'center', color: '#b45309' }}>Elige al menos una construcción.</div>}
                {error && <div style={{ textAlign: 'center', color: '#b91c1c' }}>{error}</div>}
                {preview && (
                    <div>
                        <div style={{ ...fila, marginBottom: 6 }}>
                            <b style={{ color: '#1e1b4b' }}>Vista previa</b>
                            <a href={preview} target="_blank" rel="noreferrer" style={{ color: NARANJA, fontWeight: 700 }}>Abrir aparte ↗</a>
                            <button onClick={() => setPreview(null)} style={{ marginLeft: 'auto', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', fontWeight: 700 }}>✕ Cerrar</button>
                        </div>
                        <iframe title="Vista previa" src={preview} style={{ width: '100%', height: '80vh', border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff' }} />
                    </div>
                )}
            </div>
        </div>
    );
}
