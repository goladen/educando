import React, { useEffect, useMemo, useRef, useState } from 'react';
import Tex from './Tex.jsx';
import { RegionPL, FiguraEnunciado } from './Figuras.jsx';
import { ASIGNATURAS, BLOQUES, bloqueDe, NIVEL, GRUPOS_PAU, asignaturasDe } from './categorias.js';
import { examenesDe, nombreExamen, todosEjercicios, deBloque, planTiempo, fmtPts, textoRes } from './datos.js';
import { caja, chip } from './EjercicioPAU.jsx';
import { generarPdfBloques } from '../utils/pdfBloques';
import { useCabeceraPdf } from '../cabeceraPdf/cabeceraPdf';
import CabeceraHtml from '../cabeceraPdf/CabeceraHtml';
import BotonCabecera from '../cabeceraPdf/BotonCabecera';

// ─────────────────────────────────────────────────────────────────────────────
//  🖨️ PDF de la PAU (también desde el Centro PDF, /pau?vista=pdf): un examen
//  completo o una selección por tipos de ejercicio, con etiquetas (tipo,
//  tiempo, puntos), conocimientos previos, «cómo se ataca», soluciones paso a
//  paso y criterios de corrección. Cada trozo es un [data-bloque] para que
//  generarPdfBloques no corte nada a mitad (utils/pdfBloques.js).
// ─────────────────────────────────────────────────────────────────────────────
const leer = (LS) => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch { return {}; } };
const A4 = 760; // ancho en px de la hoja que se captura

// Texto de lectura en el PDF: entero si es de dominio público o con licencia abierta;
// si no, el resumen y dónde leerlo (examen oficial de la Universidad de Zaragoza).
function TextoPdf({ ex }) {
    const t = ex.texto;
    if (!t) return null;
    const parrafos = (t.cuerpo || t.resumen).split(/\n\s*\n/);
    return (
        <>
            {parrafos.map((p, i) => (
                <div key={i} data-bloque="" style={{ fontSize: 13.5, padding: '2px 10px', borderLeft: '3px solid #fcd34d', background: '#fffbeb' }}>
                    {i === 0 && <div style={{ fontWeight: 900, fontSize: 14.5, padding: '6px 0 2px' }}>📄 {t.titulo}{!t.cuerpo && <span style={{ fontWeight: 600, fontSize: 12, color: '#92400e' }}> · resumen (el texto completo está en el examen oficial)</span>}</div>}
                    <Tex style={{ fontFamily: t.verso ? 'Georgia, serif' : 'inherit' }}>{p}</Tex>
                    {i === parrafos.length - 1 && <div style={{ fontSize: 11.5, color: '#92400e', fontStyle: 'italic', padding: '2px 0 6px' }}>{t.fuente}{t.url && !t.cuerpo ? ` · ${t.url}` : ''}</div>}
                </div>
            ))}
        </>
    );
}

function EjercicioPdf({ ej, ex, op, num, conTexto }) {
    const b = bloqueDe(ej.bloque);
    return (
        <>
            {conTexto && <TextoPdf ex={ex} />}
            <div data-bloque="" style={{ padding: '10px 0 4px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', borderBottom: `2px solid ${b.color}`, paddingBottom: 4 }}>
                    <b style={{ fontSize: 17 }}>{num != null ? `${num}.` : `${ej.n}.`}</b>
                    <b style={{ fontSize: 15, flex: 1 }}>{ej.titulo}</b>
                    <span style={{ fontSize: 12, color: '#475569' }}>{ASIGNATURAS[ex.asig].corto} · {nombreExamen(ex)} · {ej.n}</span>
                </div>
                {op.etiquetas && <div style={{ fontSize: 12, color: '#334155', marginTop: 4 }}>{b.emoji} <b>{b.nombre}</b>{(ej.tambien || []).map((t) => ` + ${bloqueDe(t).nombre}`).join('')} · {ej.tema} · ⏱️ <b>{ej.min} min</b> · 🎯 {!ex.escala ? `${fmtPts(ej.pts)} puntos` : ej.pts >= 10 ? `${fmtPts(ej.pts)} puntos (sobre 10)` : `${fmtPts(ej.pts)} de los 10 p. de la pregunta 4`} · {NIVEL[ej.nivel].t}</div>}
                {op.previos && <div style={{ fontSize: 12, background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 6, padding: '4px 8px', marginTop: 5 }}><b>🧰 Necesitas saber:</b> {ej.previos.map((p, i) => <React.Fragment key={i}>{i > 0 && ' · '}<Tex as="span">{p}</Tex></React.Fragment>)}</div>}
                {ej.enun && <Tex style={{ marginTop: 6, fontSize: 14.5 }}>{ej.enun}</Tex>}
                <FiguraEnunciado fig={ej.fig} />
                {ej.elegirAps && <div style={{ fontSize: 12.5, fontWeight: 700, color: '#9a3412', marginTop: 3 }}>Responde solo {ej.elegirAps} de los {ej.aps.length} apartados.</div>}
            </div>
            {ej.aps.map((ap, k) => (ap.l || ap.t) && (
                <div key={k} data-bloque="" style={{ padding: '3px 0 3px 16px', fontSize: 14.5 }}>
                    <b>{ap.l}) </b><span style={{ color: '#4f46e5', fontSize: 12 }}>({fmtPts(ap.pts)} p.) </span><Tex as="span">{ap.t}</Tex>
                </div>
            ))}
            {op.espacio > 0 && <div data-bloque="" style={{ height: op.espacio * 120 }} />}
            {op.clave && <div data-bloque="" style={{ fontSize: 12.5, background: '#fefce8', border: '1px solid #fde68a', borderRadius: 6, padding: '4px 8px', margin: '4px 0' }}><b>🧭 Cómo se ataca:</b> <Tex as="span">{ej.clave}</Tex></div>}
            {op.sol === 'tras' && <SolucionPdf ej={ej} op={op} />}
        </>
    );
}

function SolucionPdf({ ej, op, num }) {
    // El título va en el mismo bloque que el primer apartado para que no quede
    // solo al pie de una página.
    const titulo = <div style={{ padding: '8px 0 2px', fontWeight: 800, color: '#4338ca', fontSize: 14 }}>✅ Solución {num != null ? `${num}.` : ''} {op.sol === 'final' ? ej.titulo : ''}</div>;
    return (
        <>
            {ej.aps.map((ap, k) => (
                <div key={k} data-bloque="">
                {k === 0 && titulo}
                <div style={{ padding: '2px 0 4px 12px', fontSize: 13.5, borderLeft: '3px solid #c7d2fe', marginBottom: 4 }}>
                    {ap.l && <b>{ap.l}) </b>}
                    {ap.sol.map((s, i) => <Tex key={i}>{s}</Tex>)}
                    {ap.res?.length > 0 && <div style={{ fontSize: 12.5, color: '#166534', fontWeight: 700 }}>Resultado: {ap.res.map((r, i) => <React.Fragment key={i}>{i > 0 && ' · '}<Tex as="span">{r.et}</Tex> = {textoRes(r)}</React.Fragment>)}</div>}
                    {ej.pl && ap.sol.some((s) => s.includes('Vértices')) && <div style={{ width: 300 }}><RegionPL pl={ej.pl} ancho={300} /></div>}
                    {op.criterios && ap.crit?.length > 0 && <div style={{ fontSize: 11.5, color: '#475569', marginTop: 3 }}><b>Criterios:</b> {ap.crit.map(([t, p], i) => <React.Fragment key={i}>{i > 0 && ' · '}<Tex as="span">{t}</Tex> ({fmtPts(p)})</React.Fragment>)}</div>}
                </div>
                </div>
            ))}
        </>
    );
}

export default function PdfPAU({ asigInicial, grupo = 'mates' }) {
    const LS = (GRUPOS_PAU[grupo] || GRUPOS_PAU.mates).lsPdf;
    const asigs = asignaturasDe(grupo);
    const previo = leer(LS);
    const valida = (a) => (asigs.some((x) => x.id === a) ? a : null);
    const [asig, setAsig] = useState(valida(asigInicial) || valida(previo.asig) || asigs[0].id);
    const [modo, setModo] = useState(previo.modo || 'examen');
    const [exId, setExId] = useState(previo.exId || '');
    const [bloques, setBloques] = useState(previo.bloques || []);
    const [op, setOp] = useState({ etiquetas: true, previos: true, clave: false, sol: 'final', criterios: true, tiempo: true, espacio: 0, ...(previo.op || {}) });
    const [generando, setGenerando] = useState(false);
    const hoja = useRef(null);
    const cab = useCabeceraPdf();
    const exs = examenesDe(asig);
    const ex = exs.find((e) => e.id === exId) || exs[0];
    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ asig, modo, exId, bloques, op })); } catch { /* sin localStorage */ } }, [LS, asig, modo, exId, bloques, op]);
    const disponibles = BLOQUES.filter((b) => b.asig.includes(asig));
    const lista = useMemo(() => {
        if (modo === 'examen') return ex.ejercicios.map((ej) => ({ ej, ex }));
        const todos = todosEjercicios(asig);
        const vistos = new Set();
        return bloques.flatMap((b) => deBloque(todos, b)).filter(({ ej }) => (vistos.has(ej.id) ? false : vistos.add(ej.id)));
    }, [modo, ex, asig, bloques]);
    const titulo = modo === 'examen' ? `PAU ${ASIGNATURAS[asig].nombre} · ${nombreExamen(ex)}` : `PAU ${ASIGNATURAS[asig].corto} · ${bloques.map((b) => bloqueDe(b).nombre).join(', ') || 'por tipos'}`;
    const set = (k, v) => setOp((o) => ({ ...o, [k]: v }));
    const generar = async () => {
        if (!lista.length || generando) return;
        setGenerando(true);
        await new Promise((r) => setTimeout(r, 80)); // que se pinte la hoja oculta
        try { const { pdf, archivo } = await generarPdfBloques(hoja.current, titulo); pdf.save(archivo); } catch (e) { console.error(e); }
        setGenerando(false);
    };
    const casilla = (k, t) => <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 700, cursor: 'pointer' }}><input type="checkbox" checked={!!op[k]} onChange={(e) => set(k, e.target.checked)} style={{ width: 17, height: 17 }} />{t}</label>;
    const numerar = modo !== 'examen';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={caja}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>{asigs.map((a) => <button key={a.id} onClick={() => { setAsig(a.id); setExId(''); setBloques([]); }} style={chip(asig === a.id, a.color)}>{a.emoji} {a.nombre}</button>)}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button onClick={() => setModo('examen')} style={chip(modo === 'examen', '#334155')}>📄 Un examen completo</button>
                    <button onClick={() => setModo('tipos')} style={chip(modo === 'tipos', '#334155')}>🧭 Ejercicios por tipo</button>
                </div>
                {modo === 'examen' ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{exs.map((e) => <button key={e.id} onClick={() => setExId(e.id)} style={chip(ex.id === e.id, ASIGNATURAS[asig].color)}>{nombreExamen(e)}</button>)}</div>
                ) : (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{disponibles.map((b) => { const n = deBloque(todosEjercicios(asig), b.id).length; return <button key={b.id} onClick={() => setBloques((l) => (l.includes(b.id) ? l.filter((x) => x !== b.id) : [...l, b.id]))} style={chip(bloques.includes(b.id), b.color)}>{b.emoji} {b.nombre} ({n})</button>; })}</div>
                )}
            </div>
            <div style={{ ...caja, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <b>En el PDF:</b>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {casilla('etiquetas', '🏷️ Tipo, tiempo y puntos')}
                    {casilla('previos', '🧰 Conocimientos previos')}
                    {casilla('clave', '🧭 Cómo se ataca')}
                    {modo === 'examen' && casilla('tiempo', '🗓️ Reparto del tiempo')}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b style={{ fontSize: '0.9rem' }}>Soluciones:</b>{[['no', 'Sin soluciones'], ['final', 'Al final'], ['tras', 'Tras cada ejercicio']].map(([k, t]) => <button key={k} onClick={() => set('sol', k)} style={chip(op.sol === k, '#4338ca')}>{t}</button>)}{op.sol !== 'no' && casilla('criterios', '📋 Criterios de corrección')}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b style={{ fontSize: '0.9rem' }}>Espacio para responder:</b>{[[0, 'Ninguno'], [1, 'Poco'], [2, 'Medio'], [4, 'Mucho']].map(([k, t]) => <button key={k} onClick={() => set('espacio', k)} style={chip(op.espacio === k, '#0f766e')}>{t}</button>)}</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
                    <BotonCabecera />
                    <button onClick={generar} disabled={!lista.length || generando} style={{ ...chip(true, '#dc2626'), padding: '10px 22px', fontSize: '1rem', opacity: lista.length ? 1 : 0.5 }}>{generando ? '⏳ Generando…' : `🖨️ Descargar PDF (${lista.length} ejercicios)`}</button>
                </div>
                {!lista.length && <div style={{ color: '#b45309', fontWeight: 700 }}>Elige al menos un tipo de ejercicio.</div>}
            </div>
            <div style={{ ...caja, color: '#475569', fontSize: '0.88rem' }}>Enunciados y criterios: Universidad de Zaragoza (PAU Aragón). Soluciones paso a paso, clasificación y tiempos: Pikt. Los textos de prensa y de obras con derechos van resumidos, con el enlace al examen oficial.</div>

            {generando && (
                <div style={{ position: 'fixed', left: -10000, top: 0, width: A4 }}>
                    <div ref={hoja} style={{ width: A4, background: 'white', color: '#0f172a', fontFamily: "'Segoe UI', Tahoma, sans-serif", padding: '0 6px', boxSizing: 'border-box' }}>
                        <div data-bloque="" style={{ paddingBottom: 8 }}>
                            {cab && <div style={{ marginBottom: 10 }}><CabeceraHtml cfg={cab} /></div>}
                            <div style={{ fontSize: 20, fontWeight: 900, color: ASIGNATURAS[asig].color }}>{titulo}</div>
                            {modo === 'examen' && <div style={{ fontSize: 12.5, marginTop: 4, color: '#334155' }}>{ex.instr} Tiempo: 1 h 30 min.</div>}
                            {modo === 'examen' && op.tiempo && <div style={{ fontSize: 12, marginTop: 6, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 8px' }}><b>🗓️ Reparto recomendado:</b> {planTiempo(ex).map((f) => `${f.t} ${f.min}′`).join(' · ')}</div>}
                        </div>
                        {lista.map(({ ej, ex: e }, i) => <EjercicioPdf key={ej.id} ej={ej} ex={e} op={op} num={numerar ? i + 1 : null} conTexto={ej.conTexto && !lista.slice(0, i).some((x) => x.ex.id === e.id && x.ej.conTexto)} />)}
                        {op.sol === 'final' && <>
                            <div data-bloque="" data-pagina="1" style={{ fontSize: 18, fontWeight: 900, color: '#4338ca', paddingBottom: 6 }}>Soluciones</div>
                            {lista.map(({ ej }, i) => <SolucionPdf key={ej.id} ej={ej} op={op} num={numerar ? i + 1 : ej.n} />)}
                        </>}
                    </div>
                </div>
            )}
        </div>
    );
}
