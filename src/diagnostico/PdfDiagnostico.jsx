// ─────────────────────────────────────────────────────────────────────────────
//  🖨️ PDF de las pruebas de diagnóstico y de PISA (Pruebas oficiales /pruebas y
//  Centro PDF › Pruebas oficiales): eliges la prueba y las partes, y sale el
//  cuadernillo en papel (situación + preguntas con casillas para responder)
//  con la cabecera del centro y la hoja de soluciones (con o sin pasos).
//  Cada trozo es un [data-bloque] para que generarPdfBloques no corte nada.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PRUEBAS_DIAGNOSTICO, esPisa } from './pruebas';
import { LETRAS, TIPO_TEXTO, textoSolucion, pasosDe } from './ItemDiagnostico';
import { generarPdfBloques } from '../utils/pdfBloques';
import { useCabeceraPdf } from '../cabeceraPdf/cabeceraPdf';
import CabeceraHtml from '../cabeceraPdf/CabeceraHtml';
import BotonCabecera from '../cabeceraPdf/BotonCabecera';

const A4 = 760; // ancho en px de la hoja que se captura
const TINTA = '#0f172a';
const LS = 'pikt_diag_pdf';
const leer = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch { return {}; } };

const caja = { background: 'white', borderRadius: 16, padding: 14, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', border: '1px solid #e2e8f0' };
const chip = (on, color = '#0f766e') => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${color}`, cursor: 'pointer', fontWeight: 800, fontFamily: 'inherit', fontSize: '0.85rem', background: on ? color : 'white', color: on ? 'white' : color });

// Materias que se pueden elegir en cada tipo
const GRUPOS = {
    diagnostico: [
        { id: 'mates', nombre: 'Matemáticas', emoji: '🔢', filtro: (p) => (p.materia || 'mates') === 'mates' && !esPisa(p) },
        { id: 'lengua', nombre: 'Lengua', emoji: '📖', filtro: (p) => p.materia === 'lengua' },
    ],
    pisa: [
        { id: 'pisa', nombre: 'PISA Matemáticas', emoji: '🌍', filtro: esPisa },
    ],
};

const Lineas = ({ texto, style }) => (
    <div style={style}>{String(texto || '').split('\n').map((l, i) => <div key={i} style={{ minHeight: l ? undefined : '0.5em' }}>{l}</div>)}</div>
);
const Frac = ({ num, den }) => (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1.2 }}>
        <span style={{ padding: '0 3px', borderBottom: '1.5px solid currentColor' }}>{num}</span><span style={{ padding: '0 3px' }}>{den}</span>
    </span>
);
const Circulo = () => <span style={{ display: 'inline-block', width: 13, height: 13, borderRadius: '50%', border: '1.6px solid #334155', flexShrink: 0 }} />;
const Cuadro = () => <span style={{ display: 'inline-block', width: 13, height: 13, border: '1.6px solid #334155', flexShrink: 0 }} />;
const Hueco = ({ ancho = 110 }) => <span style={{ display: 'inline-block', width: ancho, borderBottom: '1.5px solid #334155', height: 18, verticalAlign: 'bottom' }} />;

// Cuadrícula de los ítems «rejilla» (simetría…): con las X fijas y, en soluciones, las casillas que tocaban
function RejillaPdf({ item, sol = false, lado = 26 }) {
    const esSol = (f, c) => item.sol.some(([a, b]) => a === f && b === c);
    return (
        <div style={{ display: 'inline-grid', gridTemplateColumns: `repeat(${item.cols}, ${lado}px)`, border: '2px solid #334155' }}>
            {Array.from({ length: item.filas }).flatMap((_, f) => Array.from({ length: item.cols }).map((__, c) => {
                const fija = item.fijas.some(([a, b]) => a === f && b === c);
                const marca = sol && esSol(f, c);
                return (
                    <div key={`${f},${c}`} style={{ width: lado, height: lado, boxSizing: 'border-box', border: '1px solid #94a3b8', borderLeft: c === item.eje ? '3px solid #111' : '1px solid #94a3b8',
                        background: c < item.eje ? '#f1f5f9' : marca ? '#bbf7d0' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: lado * 0.6 }}>
                        {fija || marca ? 'X' : ''}
                    </div>
                );
            }))}
        </div>
    );
}

// Respuesta en papel de un ítem
function RespuestaPdf({ item }) {
    const fs = 13.5;
    if (item.tipo === 'opcion') {
        const conImg = item.opciones.some((o) => o.img);
        return (
            <div style={{ display: 'grid', gridTemplateColumns: conImg ? '1fr 1fr' : '1fr', gap: conImg ? 10 : 5, fontSize: fs }}>
                {item.opciones.map((o, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, alignItems: conImg ? 'flex-start' : 'center' }}>
                        <Circulo /><b style={{ minWidth: 18 }}>{LETRAS[i]})</b>
                        {typeof o === 'string' && <span>{o}</span>}
                        {o.frac && <Frac num={o.frac[0]} den={o.frac[1]} />}
                        {o.img && <img src={o.img} alt="" style={{ maxWidth: 300, maxHeight: 190, objectFit: 'contain' }} />}
                    </div>
                ))}
            </div>
        );
    }
    if (item.tipo === 'huecos') {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: fs }}>
                {item.campos.map((c, i) => (
                    <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        {c.antes && <span>{c.antes}</span>}
                        {c.opciones ? <span>( {c.opciones.join(' / ')} ) <Hueco ancho={90} /></span> : <Hueco ancho={c.texto ? 170 : 110} />}
                        {c.despues && <span>{c.despues}</span>}
                    </div>
                ))}
            </div>
        );
    }
    if (item.tipo === 'dos') {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: fs }}>
                {item.afirmaciones.map((a, i) => <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Cuadro /><span>{a}</span></div>)}
                <div style={{ fontSize: 11.5, color: '#64748b' }}>Marca exactamente dos.</div>
            </div>
        );
    }
    if (item.tipo === 'vf') {
        const et = item.etiquetas || ['Verdadero', 'Falso'];
        return (
            <table style={{ borderCollapse: 'collapse', fontSize: fs, width: '100%' }}>
                <thead><tr><th style={{ textAlign: 'left' }} />{et.map((e) => <th key={e} style={{ padding: '3px 8px', fontSize: 12, borderBottom: '1.5px solid #334155' }}>{e}</th>)}</tr></thead>
                <tbody>{item.filas.map((f, i) => (
                    <tr key={i}><td style={{ padding: '4px 6px', borderBottom: '1px solid #e2e8f0' }}>{f.texto}</td>{et.map((e) => <td key={e} style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', width: 70 }}><Circulo /></td>)}</tr>
                ))}</tbody>
            </table>
        );
    }
    if (item.tipo === 'elegir') {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: fs }}>
                {item.frases.map((f, i) => (
                    <div key={i}>
                        <div>• {f.texto}</div>
                        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', paddingLeft: 14, marginTop: 3 }}>{f.opciones.map((o, j) => <span key={j} style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Circulo />{o}</span>)}</div>
                    </div>
                ))}
            </div>
        );
    }
    if (item.tipo === 'rejilla') return <RejillaPdf item={item} />;
    return null;
}

function TablaPdf({ tabla }) {
    return (
        <table style={{ borderCollapse: 'collapse', margin: '8px auto 0', fontSize: 12.5 }}>
            <thead><tr>{tabla.cabecera.map((c, i) => <th key={i} style={{ background: c ? '#e2e8f0' : 'transparent', padding: '4px 9px', border: c ? '1px solid #94a3b8' : 'none' }}>{c}</th>)}</tr></thead>
            <tbody>{tabla.filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} style={{ border: '1px solid #94a3b8', padding: '4px 9px', textAlign: j > 1 ? 'center' : 'left', fontWeight: j === 0 ? 800 : 500 }}>{c}</td>)}</tr>)}</tbody>
        </table>
    );
}

function ItemPdf({ item }) {
    return (
        <>
            <div data-bloque="" style={{ padding: '10px 0 4px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    <b style={{ fontSize: 15, background: '#0f172a', color: 'white', borderRadius: 6, padding: '1px 8px' }}>{item.n}</b>
                    <Lineas texto={item.enunciado} style={{ fontSize: 14, lineHeight: 1.4, flex: 1 }} />
                </div>
                {item.tabla && <TablaPdf tabla={item.tabla} />}
                {(item.figuras || []).length > 0 && (
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
                        {item.figuras.map((src) => <img key={src} src={src} alt="" style={{ maxWidth: '100%', maxHeight: 260, objectFit: 'contain' }} />)}
                    </div>
                )}
            </div>
            <div data-bloque="" style={{ padding: '4px 0 10px 32px', borderBottom: '1px dashed #cbd5e1' }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4 }}>{item.tipo === 'rejilla' ? 'Marca las casillas con una X' : TIPO_TEXTO[item.tipo]}</div>
                <RespuestaPdf item={item} />
            </div>
        </>
    );
}

// Situación de una parte: título, texto (por líneas para poder pasar de página) y figuras
function SituacionPdf({ prueba, parte }) {
    const lineas = String(parte.intro || '').split('\n');
    return (
        <>
            <div data-bloque="" style={{ paddingTop: 12 }}>
                <div style={{ background: parte.color || '#0f766e', color: 'white', borderRadius: 8, padding: '6px 12px', fontWeight: 900, fontSize: 16 }}>{parte.emoji} {parte.titulo}</div>
                {parte.audio && <div style={{ fontSize: 12, marginTop: 6, background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 6, padding: '4px 8px' }}>🎧 Esta parte empieza con un <b>audio</b>: el profesor lo pone en clase desde pikt.es/pruebas ({prueba.curso} · {prueba.edicion} · {parte.titulo}).</div>}
                {parte.titularTexto && <div style={{ fontWeight: 900, fontSize: 15, marginTop: 8 }}>{parte.titularTexto}</div>}
            </div>
            {lineas.map((l, i) => <div key={i} data-bloque="" style={{ fontSize: 13.5, lineHeight: 1.45, minHeight: l ? undefined : 7 }}>{l}</div>)}
            {(parte.figuras || []).map((src) => (
                <div key={src} data-bloque="" style={{ textAlign: 'center', padding: '6px 0' }}><img src={src} alt="" style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }} /></div>
            ))}
        </>
    );
}

function SolucionesPdf({ parte, pasos, primera, etiqueta }) {
    return (
        <>
            <div data-bloque="" data-pagina={primera ? '1' : undefined} style={{ padding: '8px 0 2px' }}>
                {primera && <div style={{ fontSize: 18, fontWeight: 900, color: '#0f766e', paddingBottom: 6 }}>✅ Soluciones</div>}
                <div style={{ fontWeight: 900, color: parte.color || '#0f766e', fontSize: 14 }}>{etiqueta ? '✅ Soluciones · ' : ''}{parte.emoji} {parte.titulo}</div>
            </div>
            {parte.items.map((item) => (
                <div key={item.n} data-bloque="" style={{ padding: '3px 0 4px 10px', fontSize: 12.5, borderLeft: '3px solid #99f6e4', marginBottom: 3 }}>
                    <b>{item.n}.</b> <b style={{ color: '#166534' }}>{textoSolucion(item).replace('las casillas marcadas en verde', 'las casillas marcadas')}</b>
                    {item.tipo === 'rejilla' && <div style={{ marginTop: 4 }}><RejillaPdf item={item} sol lado={16} /></div>}
                    {pasos && (
                        <ol style={{ margin: '3px 0 0', paddingLeft: 20, color: '#334155' }}>
                            {pasosDe(item).map((p, i) => <li key={i}>{p}</li>)}
                        </ol>
                    )}
                </div>
            ))}
        </>
    );
}

// tipo: 'diagnostico' | 'pisa' · pruebaInicial: id de una prueba (abre ese grupo)
export default function PdfDiagnostico({ tipo = 'diagnostico', pruebaInicial = null }) {
    const grupos = GRUPOS[tipo] || GRUPOS.diagnostico;
    const previo = leer();
    const inicial = PRUEBAS_DIAGNOSTICO.find((p) => p.id === (pruebaInicial || previo[tipo]?.prueba) && grupos.some((g) => g.filtro(p)));
    const [grupoId, setGrupoId] = useState(() => (inicial ? grupos.find((g) => g.filtro(inicial)).id : grupos[0].id));
    const grupo = grupos.find((g) => g.id === grupoId) || grupos[0];
    const lista = useMemo(() => PRUEBAS_DIAGNOSTICO.filter(grupo.filtro), [grupo]);
    const [pruebaId, setPruebaId] = useState(inicial?.id || lista[0]?.id);
    const prueba = lista.find((p) => p.id === pruebaId) || lista[0];
    const [ids, setIds] = useState(() => (inicial && previo[tipo]?.prueba === inicial.id && previo[tipo]?.partes?.length ? previo[tipo].partes : (inicial || lista[0]).partes.map((p) => p.id)));
    const [op, setOp] = useState({ sol: 'final', pasos: true, ...(previo.op || {}) });
    const [generando, setGenerando] = useState(false);
    const hoja = useRef(null);
    const cab = useCabeceraPdf();

    const partes = prueba.partes.filter((p) => ids.includes(p.id));
    const nPreg = partes.reduce((t, p) => t + p.items.length, 0);
    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ ...leer(), [tipo]: { prueba: prueba.id, partes: ids }, op })); } catch { /* sin localStorage */ } }, [tipo, prueba.id, ids, op]);

    const elegirGrupo = (g) => { setGrupoId(g.id); const p = PRUEBAS_DIAGNOSTICO.filter(g.filtro)[0]; setPruebaId(p.id); setIds(p.partes.map((x) => x.id)); };
    const elegirPrueba = (p) => { setPruebaId(p.id); setIds(p.partes.map((x) => x.id)); };
    const marcar = (id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
    const set = (k, v) => setOp((o) => ({ ...o, [k]: v }));

    const esP = esPisa(prueba);
    const titulo = esP ? `PISA · ${prueba.edicion}` : `${prueba.titulo} · ${prueba.curso} · ${prueba.edicion}`;
    const generar = async () => {
        if (!partes.length || generando) return;
        setGenerando(true);
        await new Promise((r) => setTimeout(r, 120)); // que se pinte la hoja oculta
        try {
            // Esperar a que carguen las figuras antes de capturar
            const imgs = [...(hoja.current?.querySelectorAll('img') || [])];
            await Promise.all(imgs.map((im) => (im.complete ? null : new Promise((r) => { im.onload = r; im.onerror = r; }))));
            const { pdf, archivo } = await generarPdfBloques(hoja.current, titulo);
            pdf.save(archivo);
        } catch (e) { console.error(e); }
        setGenerando(false);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, color: TINTA }}>
            <div style={caja}>
                {grupos.length > 1 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                        {grupos.map((g) => <button key={g.id} onClick={() => elegirGrupo(g)} style={chip(g.id === grupo.id, '#334155')}>{g.emoji} {g.nombre}</button>)}
                    </div>
                )}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {lista.map((p) => <button key={p.id} onClick={() => elegirPrueba(p)} style={chip(p.id === prueba.id)}>{esPisa(p) ? p.edicion : `${p.curso} · ${p.edicion}`}</button>)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '14px 0 6px' }}>
                    <b style={{ flex: 1, fontSize: '0.92rem' }}>Partes ({partes.length} de {prueba.partes.length} · {nPreg} preguntas)</b>
                    <button onClick={() => setIds(prueba.partes.map((p) => p.id))} style={{ ...chip(false, '#64748b'), padding: '4px 10px' }}>Todas</button>
                    <button onClick={() => setIds([])} style={{ ...chip(false, '#64748b'), padding: '4px 10px' }}>Ninguna</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 6 }}>
                    {prueba.partes.map((p) => {
                        const on = ids.includes(p.id);
                        return (
                            <button key={p.id} onClick={() => marcar(p.id)} style={{ textAlign: 'left', padding: '8px 10px', borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit', border: `2px solid ${on ? p.color || '#0f766e' : '#e5e7eb'}`, background: on ? '#f0fdfa' : 'white', color: TINTA, fontSize: '0.88rem' }}>
                                {on ? '☑️' : '⬜'} <b>{p.emoji} {p.titulo}</b>{p.audio ? ' 🎧' : ''} <span style={{ color: '#64748b' }}>({p.items.length})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div style={{ ...caja, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <b style={{ fontSize: '0.9rem' }}>Soluciones:</b>
                    {[['no', 'Sin soluciones'], ['final', 'Al final'], ['parte', 'Tras cada parte']].map(([k, t]) => <button key={k} onClick={() => set('sol', k)} style={chip(op.sol === k, '#4338ca')}>{t}</button>)}
                    {op.sol !== 'no' && (
                        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 700, cursor: 'pointer', marginLeft: 6 }}>
                            <input type="checkbox" checked={!!op.pasos} onChange={(e) => set('pasos', e.target.checked)} style={{ width: 17, height: 17 }} />💡 Con la explicación paso a paso
                        </label>
                    )}
                </div>
                {partes.some((p) => p.audio) && <div style={{ fontSize: '0.84rem', color: '#0369a1', fontWeight: 700 }}>🎧 Alguna parte tiene audio: en el papel sale un aviso y el audio se pone en clase desde la web.</div>}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 4 }}>
                    <BotonCabecera />
                    <button onClick={generar} disabled={!partes.length || generando} style={{ ...chip(true, '#dc2626'), padding: '10px 22px', fontSize: '1rem', opacity: partes.length ? 1 : 0.5 }}>
                        {generando ? '⏳ Generando…' : `🖨️ Descargar PDF (${nPreg} preguntas)`}
                    </button>
                    {prueba.pdf && <a href={prueba.pdf} target="_blank" rel="noreferrer" style={{ color: '#0f766e', fontWeight: 800, fontSize: '0.9rem' }}>📄 Cuadernillo original</a>}
                    {prueba.guia && <a href={prueba.guia} target="_blank" rel="noreferrer" style={{ color: '#0f766e', fontWeight: 800, fontSize: '0.9rem' }}>🗝️ Guía de codificación</a>}
                </div>
                {!partes.length && <div style={{ color: '#b45309', fontWeight: 700 }}>Elige al menos una parte.</div>}
            </div>
            <div style={{ ...caja, color: '#475569', fontSize: '0.84rem' }}>{prueba.credito}</div>

            {generando && (
                <div style={{ position: 'fixed', left: -10000, top: 0, width: A4 }}>
                    <div ref={hoja} style={{ width: A4, background: 'white', color: TINTA, fontFamily: "'Segoe UI', Tahoma, sans-serif", padding: '0 6px', boxSizing: 'border-box' }}>
                        <div data-bloque="" style={{ paddingBottom: 6 }}>
                            {cab && <div style={{ marginBottom: 10 }}><CabeceraHtml cfg={cab} /></div>}
                            <div style={{ fontSize: 20, fontWeight: 900, color: '#0f766e' }}>{titulo}</div>
                            <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{prueba.subtitulo} · {nPreg} preguntas</div>
                            {!cab && <div style={{ fontSize: 13, marginTop: 8 }}>Nombre: <Hueco ancho={330} />   Curso: <Hueco ancho={90} />   Fecha: <Hueco ancho={90} /></div>}
                        </div>
                        {partes.map((parte) => (
                            <React.Fragment key={parte.id}>
                                <SituacionPdf prueba={prueba} parte={parte} />
                                {parte.items.map((item) => <ItemPdf key={item.n} item={item} />)}
                                {op.sol === 'parte' && <SolucionesPdf parte={parte} pasos={op.pasos} etiqueta />}
                            </React.Fragment>
                        ))}
                        {op.sol === 'final' && partes.map((parte, i) => <SolucionesPdf key={parte.id} parte={parte} pasos={op.pasos} primera={i === 0} />)}
                        <div data-bloque="" style={{ fontSize: 10.5, color: '#64748b', paddingTop: 10 }}>{prueba.credito}</div>
                    </div>
                </div>
            )}
        </div>
    );
}
