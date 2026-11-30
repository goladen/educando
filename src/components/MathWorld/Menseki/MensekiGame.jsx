// Menseki (laberintos de áreas): 15 retos de Primaria + 15 de Secundaria
// + retos generados al azar (generadorMenseki.js) + ficha PDF de varios retos.
// Modo 🧊 Volúmenes (3D): prismas con three.js (volumen/), mismos controles y progreso.
// Se usa suelto (/primaria/menseki, a pantalla completa con onExit) y como
// pestaña de Pizarras verticales (embebido). Progreso en localStorage, sin login.
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { MENSEKI_BASE } from '../../../data/mensekiData';
import { MENSEKI_3D } from '../../../data/mensekiVolumenData';
import { generarReto3D } from './volumen/motor3d';
import MensekiBoard from './MensekiBoard';
import ModalPdfMenseki from './ModalPdfMenseki';
import { generarRetoMenseki } from './generadorMenseki';
import { sonidoCorrecto, sonidoIncorrecto, sonidoPasar, despertarAudio } from '../../../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../../../utils/registrosLocales';

// three.js solo se descarga al entrar en el modo 3D
const Menseki3DBoard = lazy(() => import('./volumen/Menseki3DBoard'));

const LS_RESUELTOS = 'menseki_resueltos_v1';
const LS_POSICION = 'menseki_posicion_v1';
const LS_GENERADOS = 'menseki_generados_v1';
const LS_GENERADOS_3D = 'menseki3d_generados_v1';
const LS_MODO = 'menseki_modo_v1';
const MODOS = [
    { id: '2d', label: 'Áreas', emoji: '📐', desc: 'rectángulos · cm y cm²' },
    { id: '3d', label: 'Volúmenes 3D', emoji: '🧊', desc: 'prismas · cm, cm² y cm³' },
];
const MAX_GENERADOS = 30;

const leerLS = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch { return def; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

const ETAPAS = [
    { id: 'primaria', label: 'Primaria', emoji: '🎒', color: '#0d9488' },
    { id: 'secundaria', label: 'Secundaria', emoji: '🎓', color: '#4338ca' },
    { id: 'generados', label: 'Generados', emoji: '🎲', color: '#c2410c' },
];
const DIFICULTADES = [[1, 'Fácil'], [2, 'Media'], [3, 'Difícil']];
// Grados de los retos fijos 3D (campo «grado»): el selector los agrupa en este orden
const GRADOS = [
    { id: 'facil', label: 'Fácil', color: '#16a34a', fondo: '#f0fdf4' },
    { id: 'medio', label: 'Medio', color: '#d97706', fondo: '#fffbeb' },
    { id: 'dificil', label: 'Difícil', color: '#dc2626', fondo: '#fef2f2' },
];
const ordenGrado = (g) => { const i = GRADOS.findIndex(x => x.id === g); return i < 0 ? 99 : i; };

const chip = (activo, color) => ({
    border: `2px solid ${activo ? color : '#e2e8f0'}`, background: activo ? color : 'white', color: activo ? 'white' : '#334155',
    borderRadius: 10, padding: '7px 12px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.88rem',
});

const TINTA = '#1f2937';
const MAX_DIGITOS = 5;

const Estrellas = ({ n, tam = 12, color = '#f59e0b' }) => (
    <span style={{ fontSize: tam, letterSpacing: -1, lineHeight: 1, whiteSpace: 'nowrap' }} aria-label={`Dificultad ${n} de 5`}>
        <span style={{ color }}>{'★'.repeat(n)}</span><span style={{ color: '#cbd5e1' }}>{'★'.repeat(5 - n)}</span>
    </span>
);

const CSS = `
.mk-main { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr); gap: 18px; align-items: start; }
@media (max-width: 920px) { .mk-main { grid-template-columns: minmax(0, 1fr); } }
.mk-niveles { display: grid; grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 6px; }
@media (max-width: 920px) { .mk-niveles { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
@media (max-width: 480px) { .mk-niveles { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
.mk-tecla { border: none; border-radius: 16px; font-size: 1.7rem; font-weight: 900; min-height: 62px; cursor: pointer;
  background: white; color: ${TINTA}; box-shadow: 0 4px 0 #cbd5e1, 0 6px 12px rgba(0,0,0,0.06); font-family: inherit;
  transition: transform .06s, box-shadow .06s; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.mk-tecla:active { transform: translateY(3px); box-shadow: 0 1px 0 #cbd5e1; }
.mk-tecla:disabled { opacity: .45; cursor: default; }
@keyframes mk-sacudir { 10%, 90% { transform: translateX(-2px); } 20%, 80% { transform: translateX(4px); } 30%, 50%, 70% { transform: translateX(-8px); } 40%, 60% { transform: translateX(8px); } }
.mk-sacudir { animation: mk-sacudir .5s cubic-bezier(.36,.07,.19,.97) both; }
@keyframes mk-pulso { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
.mk-pulso { animation: mk-pulso 1.6s ease-in-out infinite; }
@keyframes mk-entrar { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }
.mk-entrar { animation: mk-entrar .3s ease-out both; }
@keyframes mk-bote { 0% { transform: scale(.6); } 60% { transform: scale(1.15); } 100% { transform: scale(1); } }
.mk-bote { display: inline-block; animation: mk-bote .45s ease-out both; }
`;

export default function MensekiGame({ onExit = null, embebido = false, nivelInicial = null, modoInicial = null }) {
    const [modo, setModo] = useState(() => modoInicial || (leerLS(LS_MODO, '2d') === '3d' ? '3d' : '2d'));
    const [etapa, setEtapa] = useState(() => nivelInicial || leerLS(LS_POSICION, {}).etapa || 'primaria');
    const [indices, setIndices] = useState(() => ({ primaria: 0, secundaria: 0, generados: 0, ...(leerLS(LS_POSICION, {}).indices || {}) }));
    const [gens, setGens] = useState(() => {
        const a = leerLS(LS_GENERADOS, []), b = leerLS(LS_GENERADOS_3D, []);
        return { '2d': Array.isArray(a) ? a : [], '3d': Array.isArray(b) ? b : [] };
    });
    const generados = gens[modo];
    const BASE = modo === '3d' ? MENSEKI_3D : MENSEKI_BASE;
    const ik = useCallback((et) => (modo === '3d' ? `3d-${et}` : et), [modo]); // índice por modo y etapa
    const [genNivel, setGenNivel] = useState(() => { const e = nivelInicial || leerLS(LS_POSICION, {}).etapa; return e === 'secundaria' ? 'secundaria' : 'primaria'; });
    const [genDif, setGenDif] = useState(2);
    const [confirmarVaciar, setConfirmarVaciar] = useState(false);
    const [verPdf, setVerPdf] = useState(false);
    const [resueltos, setResueltos] = useState(() => new Set(leerLS(LS_RESUELTOS, [])));
    const [entrada, setEntrada] = useState('');
    const [estado, setEstado] = useState('jugando'); // jugando | fallo | acierto | solucion
    const [verPista, setVerPista] = useState(false);
    const [intentos, setIntentos] = useState(0);
    const [sacudida, setSacudida] = useState(0);

    const retos = useMemo(() => {
        if (etapa === 'generados') return generados;
        const lista = BASE.filter(r => r.nivel === etapa);
        // con grados (3D): Fácil → Medio → Difícil, respetando el orden de los datos dentro de cada grado
        return lista.some(r => r.grado)
            ? lista.map((r, i) => [r, i]).sort((a, b) => ordenGrado(a[0].grado) - ordenGrado(b[0].grado) || a[1] - b[1]).map(x => x[0])
            : lista;
    }, [etapa, generados, BASE]);
    const idx = Math.min(indices[ik(etapa)] || 0, Math.max(0, retos.length - 1));
    const reto = retos[idx];
    const colorEtapa = ETAPAS.find(e => e.id === etapa)?.color || '#0d9488';
    const terminado = estado === 'acierto' || estado === 'solucion';

    useEffect(() => { guardarLS(LS_POSICION, { etapa, indices }); }, [etapa, indices]);
    useEffect(() => { guardarLS(LS_MODO, modo); }, [modo]);

    // Reinicio al cambiar de reto
    useEffect(() => { setEntrada(''); setEstado('jugando'); setVerPista(false); setIntentos(0); }, [reto?.id]);

    const irA = useCallback((i, et = etapa) => {
        setEtapa(et);
        setIndices(prev => ({ ...prev, [ik(et)]: i }));
    }, [etapa, ik]);

    // Reto nuevo al azar: se guarda en «Generados» (los últimos MAX_GENERADOS) y se abre.
    const generar = useCallback((nivel = genNivel, dif = genDif) => {
        const r = modo === '3d' ? generarReto3D(nivel, dif) : generarRetoMenseki(nivel, dif);
        if (!r) return;
        setGens(prev => {
            const lista = [...prev[modo], r].slice(-MAX_GENERADOS);
            guardarLS(modo === '3d' ? LS_GENERADOS_3D : LS_GENERADOS, lista);
            setIndices(ind => ({ ...ind, [ik('generados')]: lista.length - 1 }));
            return { ...prev, [modo]: lista };
        });
        setEtapa('generados');
    }, [genNivel, genDif, modo, ik]);

    const vaciarGenerados = () => {
        setGens(prev => ({ ...prev, [modo]: [] }));
        guardarLS(modo === '3d' ? LS_GENERADOS_3D : LS_GENERADOS, []);
        setIndices(ind => ({ ...ind, [ik('generados')]: 0 }));
        setConfirmarVaciar(false);
    };

    const siguiente = useCallback(() => {
        // Siguiente sin resolver a partir del actual; si no queda ninguno, el siguiente sin más
        // (en «Generados» se crea uno nuevo).
        for (let k = 1; k <= retos.length; k++) {
            const j = (idx + k) % retos.length;
            if (!resueltos.has(retos[j].id)) { irA(j); return; }
        }
        if (etapa === 'generados') { generar(); return; }
        irA((idx + 1) % retos.length);
    }, [idx, retos, resueltos, irA, etapa, generar]);

    const comprobar = useCallback(() => {
        if (!reto || terminado || entrada === '') return;
        despertarAudio();
        const n = intentos + 1;
        setIntentos(n);
        if (Number(entrada) === reto.solucion) {
            setEstado('acierto');
            sonidoCorrecto();
            setResueltos(prev => {
                const s = new Set(prev); s.add(reto.id);
                guardarLS(LS_RESUELTOS, [...s]);
                return s;
            });
            guardarRegistroLocal('MENSEKI', { titulo: `${reto.cajas ? 'Volumen 3D · ' : ''}${reto.generado ? 'Generado · ' : ''}${reto.nivel === 'primaria' ? 'Primaria' : 'Secundaria'} · ${reto.titulo}`, aciertos: 1, intentos: n });
        } else {
            setEstado('fallo');
            setSacudida(s => s + 1);
            sonidoIncorrecto();
        }
    }, [reto, terminado, entrada, intentos]);

    const pulsar = useCallback((d) => {
        if (terminado) return;
        setEstado(e => (e === 'fallo' ? 'jugando' : e));
        setEntrada(v => (v.length >= MAX_DIGITOS ? v : (v === '0' ? String(d) : v + d)));
    }, [terminado]);
    const borrar = useCallback(() => {
        if (terminado) return;
        setEstado(e => (e === 'fallo' ? 'jugando' : e));
        setEntrada(v => v.slice(0, -1));
    }, [terminado]);

    const verSolucion = () => { setEstado('solucion'); setVerPista(true); sonidoPasar(); };

    // Teclado físico
    useEffect(() => {
        const onKey = (e) => {
            const t = e.target;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
            if (e.ctrlKey || e.metaKey || e.altKey || verPdf || !reto) return;
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pulsar(e.key); }
            else if (e.key === 'Backspace') { e.preventDefault(); borrar(); }
            else if (e.key === 'Enter') { e.preventDefault(); if (terminado) siguiente(); else comprobar(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [pulsar, borrar, comprobar, siguiente, terminado, verPdf, reto]);

    const hechosEtapa = retos.filter(r => resueltos.has(r.id)).length;
    const queBuscar = reto?.unidad === 'cm³' ? 'el volumen del prisma marcado con ?'
        : reto?.unidad === 'cm²' ? 'el área del rectángulo marcado con ?' : 'la longitud marcada con ?';
    const nombreEtapa = etapa === 'primaria' ? 'Primaria' : etapa === 'secundaria' ? 'Secundaria' : 'Generados';

    const botonesCabecera = (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={() => generar()} style={{ ...chip(false, '#c2410c'), borderColor: '#fdba74', color: '#c2410c' }} title="Crear un reto nuevo al azar">🎲 Generar reto</button>
            <button onClick={() => setVerPdf(true)} style={{ ...chip(false, '#0d9488'), borderColor: '#5eead4', color: '#0f766e' }} title="Imprimir varios retos en PDF">🖨️ Fichas PDF</button>
        </div>
    );

    // Botón de un reto en el selector (número, estrellas y ✓ si está resuelto)
    const botonReto = (r, i, extra = {}) => {
        const activo = i === idx;
        const hecho = resueltos.has(r.id);
        return (
            <button key={r.id} onClick={() => irA(i)} title={r.titulo} style={{ ...extra,
                position: 'relative', border: `2px solid ${activo ? colorEtapa : hecho ? '#86efac' : '#e2e8f0'}`,
                background: activo ? colorEtapa : hecho ? '#f0fdf4' : '#f8fafc', color: activo ? 'white' : TINTA,
                borderRadius: 12, padding: '6px 2px 5px', cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minHeight: 52,
            }}>
                <span style={{ fontWeight: 900, fontSize: '1.05rem' }}>{i + 1}</span>
                <Estrellas n={r.dificultad} tam={9} color={activo ? '#fde68a' : '#f59e0b'} />
                {hecho && <span style={{ position: 'absolute', top: -7, right: -6, background: '#16a34a', color: 'white', borderRadius: '50%', width: 19, height: 19, fontSize: 11, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>✓</span>}
            </button>
        );
    };

    const contenido = (
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: embebido ? '0 16px 40px' : '16px 16px 40px', color: TINTA, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
            <style>{CSS}</style>

            {/* Cabecera */}
            {!embebido && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                    {onExit && <button onClick={onExit} style={{ background: colorEtapa, color: 'white', border: 'none', borderRadius: 10, padding: '9px 16px', cursor: 'pointer', fontWeight: 800, fontFamily: 'inherit' }}>← Volver</button>}
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 900, fontSize: '1.5rem' }}>{modo === '3d' ? '🧊 Menseki 3D · Volúmenes con prismas' : '📐 Menseki · Laberintos de áreas'}</div>
                        <div style={{ fontSize: '0.88rem', color: '#64748b' }}>{modo === '3d' ? 'Halla el volumen o la arista que falta: volumen = largo × alto × fondo. ¡Gira la figura y separa las piezas!' : 'Encuentra la medida que falta usando solo áreas y lados. ¡Sin fórmulas raras ni decimales!'}</div>
                    </div>
                    {botonesCabecera}
                </div>
            )}
            {embebido && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{modo === '3d' ? '🧊 Menseki 3D · Volúmenes con prismas' : '📐 Menseki · Laberintos de áreas'}</div>
                        <div style={{ fontSize: '0.86rem', color: '#64748b' }}>Ideal para pizarra: proyecta la figura, deja que cada grupo la resuelva y usa el lápiz para anotar medidas intermedias.</div>
                    </div>
                    {botonesCabecera}
                </div>
            )}

            {/* Modo: áreas (2D) o volúmenes (3D) */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                {MODOS.map(m => {
                    const activo = modo === m.id;
                    return (
                        <button key={m.id} onClick={() => { setModo(m.id); setConfirmarVaciar(false); }} style={{
                            border: `3px solid ${activo ? '#0f766e' : '#e2e8f0'}`, background: activo ? 'linear-gradient(135deg, #0d9488, #4338ca)' : 'white',
                            color: activo ? 'white' : '#334155', borderRadius: 16, padding: '8px 16px', cursor: 'pointer', fontFamily: 'inherit',
                            display: 'flex', alignItems: 'center', gap: 8, boxShadow: activo ? '0 4px 12px rgba(13,148,136,0.3)' : 'none',
                        }}>
                            <span style={{ fontSize: '1.5rem' }}>{m.emoji}</span>
                            <span style={{ textAlign: 'left' }}>
                                <span style={{ display: 'block', fontWeight: 900, fontSize: '1rem' }}>{m.label}</span>
                                <span style={{ display: 'block', fontSize: '0.74rem', opacity: 0.85, fontWeight: 600 }}>{m.desc}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Etapas */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                {ETAPAS.map(e => {
                    const lista = e.id === 'generados' ? generados : BASE.filter(r => r.nivel === e.id);
                    const n = lista.length;
                    const h = lista.filter(r => resueltos.has(r.id)).length;
                    const activo = etapa === e.id;
                    return (
                        <button key={e.id} onClick={() => setEtapa(e.id)} style={{
                            border: `2px solid ${e.color}`, background: activo ? e.color : 'white', color: activo ? 'white' : e.color,
                            borderRadius: 14, padding: '9px 16px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.98rem',
                        }}>{e.emoji} {e.label} ({n}) <span style={{ opacity: 0.8, fontWeight: 700, fontSize: '0.82rem' }}>· {h}/{n} ✓</span></button>
                    );
                })}
            </div>

            {/* Generador */}
            {etapa === 'generados' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: '#fff7ed', border: '2px dashed #fdba74', borderRadius: 16, padding: '10px 12px', marginBottom: 10 }}>
                    <span style={{ fontWeight: 900, color: '#c2410c' }}>🎲 Reto nuevo:</span>
                    {[['primaria', 'Primaria'], ['secundaria', 'Secundaria']].map(([id, l]) => (
                        <button key={id} onClick={() => setGenNivel(id)} style={chip(genNivel === id, '#c2410c')}>{l}</button>
                    ))}
                    <span style={{ width: 1, height: 26, background: '#fdba74' }} />
                    {DIFICULTADES.map(([d, l]) => (
                        <button key={d} onClick={() => setGenDif(d)} style={chip(genDif === d, '#c2410c')}>{l}</button>
                    ))}
                    <button onClick={() => generar()} style={{ ...chip(true, '#c2410c'), padding: '8px 16px', fontSize: '0.95rem' }}>Generar</button>
                    <span style={{ flex: 1 }} />
                    {generados.length > 0 && (confirmarVaciar ? (
                        <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#9a3412' }}>
                            ¿Borrar los {generados.length} retos generados?
                            <button onClick={vaciarGenerados} style={chip(true, '#b91c1c')}>Sí, borrar</button>
                            <button onClick={() => setConfirmarVaciar(false)} style={chip(false, '#64748b')}>No</button>
                        </span>
                    ) : (
                        <button onClick={() => setConfirmarVaciar(true)} style={chip(false, '#64748b')}>🗑️ Vaciar lista</button>
                    ))}
                </div>
            )}

            {!reto && (
                <div style={{ background: 'white', borderRadius: 20, padding: '40px 20px', textAlign: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }}>
                    <div style={{ fontSize: 54 }}>🎲</div>
                    <div style={{ fontWeight: 900, fontSize: '1.2rem', margin: '8px 0 4px' }}>Todavía no has generado ningún reto</div>
                    <div style={{ color: '#64748b', marginBottom: 16 }}>Elige la etapa y la dificultad y pulsa «Generar». Cada reto es nuevo y siempre tiene solución con números enteros.</div>
                    <button onClick={() => generar()} style={{ ...chip(true, '#c2410c'), padding: '12px 22px', fontSize: '1.05rem' }}>🎲 Generar mi primer reto</button>
                </div>
            )}

            {reto && (<>
            {/* Selector de retos */}
            {retos.some(r => r.grado) ? (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', background: 'white', borderRadius: 18, padding: 10, boxShadow: '0 4px 14px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                    {GRADOS.map(g => {
                        const delGrado = retos.map((r, i) => [r, i]).filter(([r]) => r.grado === g.id);
                        if (!delGrado.length) return null;
                        const hechos = delGrado.filter(([r]) => resueltos.has(r.id)).length;
                        return (
                            <div key={g.id} style={{ flex: '1 1 auto', background: g.fondo, border: `2px solid ${g.color}33`, borderRadius: 14, padding: '6px 8px 8px' }}>
                                <div style={{ fontWeight: 900, fontSize: '0.82rem', color: g.color, marginBottom: 6, display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                    <span>{g.label}</span><span style={{ opacity: 0.8 }}>{hechos}/{delGrado.length} ✓</span>
                                </div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {delGrado.map(([r, i]) => botonReto(r, i, { minWidth: 48 }))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="mk-niveles" style={{ background: 'white', borderRadius: 18, padding: 10, boxShadow: '0 4px 14px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                    {retos.map((r, i) => botonReto(r, i))}
                </div>
            )}

            <div className="mk-main">
                {/* Izquierda: figura */}
                <div style={{ background: 'white', borderRadius: 20, padding: 16, boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                        <span style={{ background: colorEtapa, color: 'white', borderRadius: 10, padding: '4px 10px', fontWeight: 900, fontSize: '0.85rem' }}>Reto {idx + 1}/{retos.length}</span>
                        <span style={{ fontWeight: 900, fontSize: '1.2rem', flex: 1, minWidth: 140 }}>{reto.titulo}</span>
                        <Estrellas n={reto.dificultad} tam={18} />
                        {resueltos.has(reto.id) && <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '0.85rem' }}>✓ Resuelto</span>}
                    </div>
                    {reto.cajas ? (
                        <Suspense fallback={<div style={{ height: 'clamp(320px, 58vh, 640px)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontWeight: 700 }}>Cargando el 3D…</div>}>
                            <Menseki3DBoard reto={reto} revelado={terminado} />
                        </Suspense>
                    ) : (
                        <MensekiBoard reto={reto} revelado={terminado} />
                    )}
                </div>

                {/* Derecha: respuesta y ayudas */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ background: 'white', borderRadius: 20, padding: 16, boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }}>
                        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 10 }}>Calcula {queBuscar}.</div>

                        {/* Pantalla de la respuesta */}
                        <div key={sacudida} className={estado === 'fallo' ? 'mk-sacudir' : undefined} style={{
                            display: 'flex', alignItems: 'center', gap: 10, borderRadius: 16, padding: '10px 16px', marginBottom: 12,
                            border: `3px solid ${estado === 'acierto' ? '#16a34a' : estado === 'fallo' ? '#dc2626' : estado === 'solucion' ? '#d97706' : '#cbd5e1'}`,
                            background: estado === 'acierto' ? '#f0fdf4' : estado === 'fallo' ? '#fef2f2' : '#f8fafc',
                        }}>
                            <span style={{ flex: 1, textAlign: 'right', fontSize: '2.4rem', fontWeight: 900, fontVariantNumeric: 'tabular-nums', minHeight: 50, letterSpacing: 1, color: estado === 'solucion' ? '#b45309' : entrada ? TINTA : '#cbd5e1' }}>
                                {estado === 'solucion' ? reto.solucion : (entrada || '?')}
                            </span>
                            <span style={{ fontSize: '1.6rem', fontWeight: 900, color: colorEtapa, minWidth: 54 }}>{reto.unidad}</span>
                        </div>

                        {/* Teclado numérico */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 9 }}>
                            {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(d => (
                                <button key={d} className="mk-tecla" onClick={() => pulsar(d)} disabled={terminado}>{d}</button>
                            ))}
                            <button className="mk-tecla" onClick={borrar} disabled={terminado} aria-label="Borrar" style={{ background: '#fee2e2', color: '#b91c1c' }}>⌫</button>
                            <button className="mk-tecla" onClick={() => pulsar('0')} disabled={terminado}>0</button>
                            <button className="mk-tecla" onClick={comprobar} disabled={terminado || !entrada} aria-label="Comprobar"
                                style={{ background: '#16a34a', color: 'white', boxShadow: '0 4px 0 #15803d' }}>✓</button>
                        </div>
                        {!terminado && (
                            <button onClick={comprobar} disabled={!entrada} style={{
                                width: '100%', marginTop: 10, border: 'none', borderRadius: 16, padding: '14px', fontSize: '1.15rem', fontWeight: 900,
                                background: entrada ? colorEtapa : '#cbd5e1', color: 'white', cursor: entrada ? 'pointer' : 'default', fontFamily: 'inherit',
                            }}>Comprobar</button>
                        )}
                        {terminado && (
                            <button onClick={siguiente} className="mk-entrar" style={{
                                width: '100%', marginTop: 10, border: 'none', borderRadius: 16, padding: '16px', fontSize: '1.25rem', fontWeight: 900,
                                background: 'linear-gradient(135deg, #16a34a, #0d9488)', color: 'white', cursor: 'pointer', fontFamily: 'inherit',
                                boxShadow: '0 6px 16px rgba(22,163,74,0.35)',
                            }}>Siguiente reto →</button>
                        )}
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 8, textAlign: 'center' }}>También con el teclado: números, ⌫ y Enter</div>
                    </div>

                    {/* Mensajes */}
                    {estado === 'fallo' && (
                        <div className="mk-entrar" style={{ background: '#fef2f2', border: '2px solid #fecaca', color: '#991b1b', borderRadius: 16, padding: '12px 14px', fontWeight: 700 }}>
                            ¡Casi! Revisa tus cálculos e inténtalo otra vez{!verPista ? ', o pide una pista' : ''}. 💪
                        </div>
                    )}
                    {estado === 'acierto' && (
                        <div className="mk-entrar" style={{ background: '#f0fdf4', border: '2px solid #86efac', borderRadius: 16, padding: '14px 16px' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.3rem', color: '#15803d', marginBottom: 6 }}>
                                <span className="mk-bote">🎉</span> ¡Correcto! {reto.solucion} {reto.unidad}
                                {intentos === 1 && <span style={{ fontSize: '0.85rem', fontWeight: 800, marginLeft: 8, color: '#16a34a' }}>a la primera</span>}
                            </div>
                            <PasoAPaso texto={reto.explicacion} />
                            {hechosEtapa === retos.length && <div style={{ marginTop: 8, fontWeight: 800, color: '#0f766e' }}>{etapa === 'generados' ? '🎲 ¡Todos tus retos generados resueltos! «Siguiente reto» crea uno nuevo.' : `🏆 ¡Has resuelto los ${retos.length} retos de ${nombreEtapa}!`}</div>}
                        </div>
                    )}
                    {estado === 'solucion' && (
                        <div className="mk-entrar" style={{ background: '#fffbeb', border: '2px solid #fcd34d', borderRadius: 16, padding: '14px 16px' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.15rem', color: '#b45309', marginBottom: 6 }}>Solución: {reto.solucion} {reto.unidad}</div>
                            <PasoAPaso texto={reto.explicacion} />
                        </div>
                    )}

                    {/* Ayudas */}
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => setVerPista(v => !v)} style={{
                            flex: 1, border: '2px solid #f59e0b', background: verPista ? '#f59e0b' : 'white', color: verPista ? 'white' : '#b45309',
                            borderRadius: 14, padding: '12px', fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', fontSize: '1rem',
                        }}>💡 Pista</button>
                        <button onClick={verSolucion} disabled={terminado} style={{
                            flex: 1, border: '2px solid #64748b', background: 'white', color: '#334155', opacity: terminado ? 0.5 : 1,
                            borderRadius: 14, padding: '12px', fontWeight: 900, cursor: terminado ? 'default' : 'pointer', fontFamily: 'inherit', fontSize: '1rem',
                        }}>👁️ Ver solución</button>
                    </div>
                    {verPista && (
                        <div className="mk-entrar" style={{ background: '#fffbeb', border: '2px dashed #fbbf24', borderRadius: 16, padding: '12px 14px', color: '#78350f', fontWeight: 600, lineHeight: 1.45 }}>
                            💡 {reto.pista}
                        </div>
                    )}
                </div>
            </div>
            </>)}

            {verPdf && <ModalPdfMenseki onClose={() => setVerPdf(false)} modo={modo} generados={generados} seleccionInicial={reto ? [reto.id] : []} />}
        </div>
    );

    if (embebido) return contenido;
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: 'linear-gradient(180deg, #ecfeff 0%, #f8fafc 260px)' }}>
            {contenido}
        </div>
    );
}

// La explicación viene en frases; cada una es un paso.
function PasoAPaso({ texto }) {
    const pasos = String(texto || '').split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ0-9(])/).filter(Boolean);
    return (
        <ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.55, color: TINTA, fontWeight: 600 }}>
            {pasos.map((p, i) => <li key={i} style={{ marginBottom: 3 }}>{p}</li>)}
        </ol>
    );
}
