// Pestaña «📋 Pruebas de diagnóstico» de Pizarras verticales: pruebas oficiales de 2.º ESO por partes (cada parte = una
// situación con su enunciado común y sus preguntas). Práctica interactiva, proyectar y compartir UNA PARTE COMPLETA por enlace.
import React, { useState, useEffect } from 'react';
import { PRUEBAS_DIAGNOSTICO, pdfParte, minutosParte, URL_PRUEBAS_LIBERADAS } from './pruebas';
import ItemDiagnostico, { Situacion, corregirItem, respondido, btn, TINTA } from './ItemDiagnostico';
import ModalCompartirReto from '../components/ModalCompartirReto';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../utils/registrosLocales';

export const RUTA_DIAGNOSTICO = '/diagnostico';
const LS_PRUEBA = 'pv_diag_prueba';
const clave = (prueba, parte) => `pv_diag_${prueba}_${parte}_v1`;
const leer = (prueba, parte) => { try { return JSON.parse(localStorage.getItem(clave(prueba, parte))) || {}; } catch { return {}; } };
const guardar = (prueba, parte, v) => { try { localStorage.setItem(clave(prueba, parte), JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

// ─────────── Compartir una o varias partes ───────────
function ModalCompartirDiagnostico({ prueba, parteInicial, onClose }) {
    const [ids, setIds] = useState(() => [parteInicial?.id || prueba.partes[0].id]);
    const elegidas = prueba.partes.filter(p => ids.includes(p.id)); // en el orden de la prueba
    const nPreg = elegidas.reduce((t, p) => t + p.items.length, 0);
    const minutosDe = lista => lista.reduce((t, p) => t + minutosParte(p), 0);
    const [minutos, setMinutos] = useState(minutosDe(elegidas));
    const [soluciones, setSoluciones] = useState(true);
    const [modo, setModo] = useState('prueba');
    const [paso, setPaso] = useState('config');
    const elegir = p => {
        const n = ids.includes(p.id) ? ids.filter(x => x !== p.id) : [...ids, p.id];
        setIds(n);
        setMinutos(minutosDe(prueba.partes.filter(x => n.includes(x.id))));
    };
    const todas = () => { const n = prueba.partes.map(p => p.id); setIds(n); setMinutos(minutosDe(prueba.partes)); };

    const practica = modo === 'practica';
    const config = { v: 1, prueba: prueba.id, partes: elegidas.map(p => p.id), minutos: practica ? 0 : (Number(minutos) || 0), soluciones: practica ? true : soluciones, ...(practica ? { modo: 'practica' } : {}) };
    const resumen = [`📋 ${prueba.curso} · ${prueba.edicion}`, ...elegidas.map(p => `${p.emoji} ${p.titulo} (${p.items.length})`), `📝 ${nPreg} preguntas`, ...(practica ? ['🎯 Práctica: corrigen cada pregunta y ven la solución paso a paso'] : [Number(minutos) ? `⏱ ${minutos} min` : '⏱ Sin límite', soluciones ? '💡 Ven las soluciones al terminar' : '🔒 Solo ven su nota'])];

    if (paso === 'enlace') return (
        <ModalCompartirReto ruta={RUTA_DIAGNOSTICO} config={config} resumen={resumen} nombreJuego={`la prueba de diagnóstico (${elegidas.map(p => p.titulo).join(', ')})`}
            onEditar={() => setPaso('config')} onClose={onClose} />
    );

    const lab = { fontWeight: 800, fontSize: '0.85rem', color: '#475569', margin: '14px 0 6px' };
    const chip = (on, color = '#0f766e') => ({ padding: '10px 12px', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', border: `2px solid ${on ? color : '#e5e7eb'}`, background: on ? '#f0fdfa' : 'white', color: TINTA });
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(8,12,24,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 600, maxHeight: '92vh', overflowY: 'auto', padding: '20px 22px', color: TINTA, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>🔗 Compartir con los alumnos</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}>✕</button>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: '#64748b' }}>Los alumnos abren el enlace (sin iniciar sesión), hacen las partes que elijas (cada una completa, con su situación) y, al terminar, te envían el resultado con tu código de profesor. Lo verás en Informes.</p>

                <div style={{ ...lab, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ flex: 1 }}>Partes · {prueba.edicion} · elige una o varias</span>
                    <button onClick={todas} style={{ ...btn('#e2e8f0', TINTA), padding: '4px 10px', fontSize: '0.78rem' }}>Todas</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {prueba.partes.map(p => (
                        <button key={p.id} onClick={() => elegir(p)} style={chip(ids.includes(p.id), p.color)}>
                            <span style={{ marginRight: 6 }}>{ids.includes(p.id) ? '☑️' : '⬜'}</span><b>{p.emoji} {p.titulo}</b> <span style={{ color: '#64748b', fontSize: '0.85rem' }}>· preguntas {p.items[0].n}-{p.items[p.items.length - 1].n} ({p.items.length})</span>
                        </button>
                    ))}
                </div>

                <div style={lab}>Cómo la hacen</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => setModo('prueba')} style={{ ...chip(modo === 'prueba'), flex: '1 1 200px' }}><b>📝 Como prueba</b><div style={{ fontSize: '0.8rem', color: '#64748b' }}>Con tiempo; se corrige todo al terminar.</div></button>
                    <button onClick={() => setModo('practica')} style={{ ...chip(modo === 'practica'), flex: '1 1 200px' }}><b>🎯 Para practicar</b><div style={{ fontSize: '0.8rem', color: '#64748b' }}>Comprueban cada pregunta y, si fallan o no saben, ven la solución paso a paso.</div></button>
                </div>

                {!practica && <>
                <div style={lab}>Tiempo</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input type="number" min={0} value={minutos} onChange={e => setMinutos(e.target.value)} style={{ width: 90, padding: '8px 10px', borderRadius: 10, border: '1.5px solid #cbd5e1', fontSize: '1rem' }} />
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>minutos (0 = sin límite). Al acabar el tiempo se corrige sola.</span>
                </div>

                <div style={lab}>Al terminar</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => setSoluciones(true)} style={{ ...chip(soluciones), flex: '1 1 200px' }}>💡 Ven su nota, la solución y la explicación de cada pregunta</button>
                    <button onClick={() => setSoluciones(false)} style={{ ...chip(!soluciones), flex: '1 1 200px' }}>🔒 Solo ven su nota (para que no se pasen las respuestas)</button>
                </div>

                </>}

                <div style={{ display: 'flex', gap: 10, marginTop: 18, justifyContent: 'flex-end' }}>
                    <button onClick={onClose} style={btn('#e5e7eb', TINTA)}>Cancelar</button>
                    <button onClick={() => setPaso('enlace')} disabled={!elegidas.length} style={btn(elegidas.length ? '#0f766e' : '#9ca3af')}>🔗 Crear enlace ({nPreg} preguntas)</button>
                </div>
            </div>
        </div>
    );
}

// ─────────── Una parte en práctica ───────────
function ParteDiagnostico({ prueba, parte, onVolver, onCompartir }) {
    const [datos, setDatos] = useState(() => ({ resp: {}, hechas: {}, ...leer(prueba.id, parte.id) }));
    const [idx, setIdx] = useState(0);
    const [grande, setGrande] = useState(false);
    const { resp, hechas } = datos;
    const act = c => setDatos(d => { const n = { ...d, ...c }; guardar(prueba.id, parte.id, n); return n; });
    const item = parte.items[idx];
    const pdf = pdfParte(prueba, parte);

    useEffect(() => {
        if (!grande) return undefined;
        const onKey = e => { if (e.key === 'Escape') setGrande(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [grande]);

    const comprobar = (rendirse = false) => {
        const ok = !rendirse && corregirItem(item, resp[item.n]);
        const nh = { ...hechas, [item.n]: true };
        act({ hechas: nh });
        if (!rendirse) { try { if (ok) sonidoCorrecto(); else sonidoIncorrecto(); } catch { /* sin audio */ } }
        if (parte.items.every(q => nh[q.n])) {
            const aciertos = parte.items.filter(q => corregirItem(q, resp[q.n])).length;
            guardarRegistroLocal('DIAGNOSTICO', { titulo: `Diagnóstico ${prueba.curso} ${prueba.edicion} · ${parte.titulo}`, aciertos, intentos: parte.items.length, nombre: 'Práctica', via: 'pizarras' });
        }
    };
    const reiniciar = () => {
        if (Object.keys(resp).length && !window.confirm('¿Borrar las respuestas de esta parte en este dispositivo?')) return;
        act({ resp: {}, hechas: {} }); setIdx(0);
    };
    const aciertos = parte.items.filter(q => hechas[q.n] && corregirItem(q, resp[q.n])).length;
    const nHechas = parte.items.filter(q => hechas[q.n]).length;

    const casilla = q => {
        if (!hechas[q.n]) return respondido(q, resp[q.n]) ? '#dbeafe' : 'white';
        return corregirItem(q, resp[q.n]) ? '#dcfce7' : '#fee2e2';
    };

    const contenido = (
        <div style={{ maxWidth: grande ? 1500 : 1200, margin: '0 auto', color: grande ? 'white' : TINTA }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
                {!grande && <button onClick={onVolver} style={btn('#e5e7eb', TINTA)}>← Partes</button>}
                <b style={{ fontSize: '1.05rem' }}>{parte.emoji} {parte.titulo}</b>
                {!grande && <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Comprobadas {nHechas}/{parte.items.length} · ✅ {aciertos}</span>}
                <div style={{ flex: 1 }} />
                {!grande && <button onClick={reiniciar} style={btn('#64748b')}>↺ Empezar de nuevo</button>}
                {!grande && pdf && <a href={`${pdf}#page=${item.pagina || 1}`} target="_blank" rel="noreferrer" style={{ ...btn('#64748b'), textDecoration: 'none' }}>📄 En el PDF</a>}
                {!grande && <button onClick={onCompartir} style={btn('#0f766e')}>🔗 Compartir esta parte</button>}
                <button onClick={() => setGrande(!grande)} style={btn(grande ? '#ef4444' : '#7c3aed')}>{grande ? '✕ Salir' : '📽️ Proyectar'}</button>
            </div>

            <Situacion parte={parte} grande={grande} abiertaInicial={idx === 0} verTranscripcion />

            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
                {parte.items.map((q, i) => (
                    <button key={q.n} onClick={() => setIdx(i)} style={{
                        width: 40, height: 40, borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontFamily: 'inherit', color: TINTA,
                        border: i === idx ? '3px solid #111827' : `2px solid ${parte.color}`, background: casilla(q),
                    }}>{q.n}</button>
                ))}
                <div style={{ flex: 1 }} />
                <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0} style={btn(idx === 0 ? '#cbd5e1' : '#475569')}>◀</button>
                <button onClick={() => setIdx(i => Math.min(parte.items.length - 1, i + 1))} disabled={idx === parte.items.length - 1} style={btn(idx === parte.items.length - 1 ? '#cbd5e1' : '#475569')}>▶</button>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{ background: parte.color, color: 'white', borderRadius: 8, padding: '4px 10px', fontWeight: 800 }}>Pregunta {item.n}</span>
                {item.sentido && <span style={{ fontSize: '0.8rem', background: '#f1f5f9', color: '#475569', borderRadius: 999, padding: '3px 10px', fontWeight: 700 }}>Sentido {item.sentido.toLowerCase()}</span>}
                {item.bloque && <span style={{ fontSize: '0.8rem', background: '#f1f5f9', color: '#475569', borderRadius: 999, padding: '3px 10px', fontWeight: 700 }}>{item.bloque}</span>}
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{item.codigo}</span>
            </div>

            <ItemDiagnostico key={`${parte.id}-${item.n}`} item={item} r={resp[item.n]} grande={grande}
                corregido={!!hechas[item.n]} soluciones
                onCambiar={v => act({ resp: { ...resp, [item.n]: v } })} />

            {!hechas[item.n] && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                    <button onClick={() => comprobar()} disabled={!respondido(item, resp[item.n])} style={{ ...btn(respondido(item, resp[item.n]) ? '#16a34a' : '#9ca3af'), fontSize: '1rem', padding: '10px 22px' }}>✔ Comprobar</button>
                    <button onClick={() => { act({ resp: { ...resp, [item.n]: null } }); comprobar(true); }} style={btn('#e2e8f0', TINTA)}>🆘 No lo sé: ver cómo se hace</button>
                </div>
            )}
            {hechas[item.n] && idx < parte.items.length - 1 && (
                <button onClick={() => setIdx(idx + 1)} style={{ ...btn('#475569'), marginTop: 12 }}>Siguiente pregunta ▶</button>
            )}
            <div style={{ fontSize: '0.72rem', opacity: 0.6, marginTop: 16 }}>{prueba.credito}</div>
        </div>
    );

    if (!grande) return contenido;
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10050, background: '#0f172a', overflowY: 'auto', padding: 'clamp(12px, 3vw, 36px)', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
            {contenido}
        </div>
    );
}

// ─────────── Pestaña principal ───────────
// filtro / clave: Pruebas oficiales separa diagnóstico y PISA · onPdf(prueba): botón «🖨️ PDF» (abre su generador)
export default function PruebasDiagnostico({ materia = 'mates', filtro = null, clave = '', onPdf = null }) {
    const LISTA = PRUEBAS_DIAGNOSTICO.filter(p => (p.materia || 'mates') === materia && (!filtro || filtro(p)));
    const lsClave = `${LS_PRUEBA}_${materia}${clave}`;
    const [pruebaId, setPruebaId] = useState(() => { try { return localStorage.getItem(lsClave) || LISTA[0].id; } catch { return LISTA[0].id; } });
    const prueba = LISTA.find(p => p.id === pruebaId) || LISTA[0];
    const [parteId, setParteId] = useState(null);
    const [compartir, setCompartir] = useState(null); // parte o {} para elegir
    const parte = prueba.partes.find(p => p.id === parteId);
    const elegirPrueba = id => { setPruebaId(id); setParteId(null); try { localStorage.setItem(lsClave, id); } catch { /* sin almacenamiento */ } };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px 40px', color: TINTA }}>
            <div style={{ background: 'linear-gradient(135deg, #0f766e, #0284c7)', color: 'white', borderRadius: 18, padding: '14px 18px', marginBottom: 14, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ fontSize: '2.4rem' }}>📋</div>
                <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{prueba.titulo} · {prueba.edicion}</div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>{prueba.subtitulo} · {prueba.partes.length} partes con su situación · {prueba.partes.reduce((s, p) => s + p.items.length, 0)} preguntas</div>
                </div>
                <button onClick={() => setCompartir(parte || {})} style={btn('white', '#0f766e')}>🔗 Compartir partes</button>
                {onPdf && <button onClick={() => onPdf(prueba)} style={btn('rgba(255,255,255,0.22)')}>🖨️ Generar PDF</button>}
                {prueba.pdf && <a href={prueba.pdf} target="_blank" rel="noreferrer" style={{ ...btn('rgba(255,255,255,0.22)'), textDecoration: 'none' }}>📄 Cuadernillo</a>}
                {prueba.guia && <a href={prueba.guia} target="_blank" rel="noreferrer" style={{ ...btn('rgba(255,255,255,0.22)'), textDecoration: 'none' }}>🗝️ Guía de codificación</a>}
                <a href={URL_PRUEBAS_LIBERADAS} target="_blank" rel="noreferrer" title="Todas las pruebas liberadas de evaluaciones nacionales e internacionales (CEFyCA, Aragón)" style={{ ...btn('rgba(255,255,255,0.22)'), textDecoration: 'none' }}>🌐 Todas las pruebas (CEFyCA)</a>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', marginRight: 4 }}>Prueba:</span>
                {LISTA.map(p => {
                    const on = p.id === prueba.id;
                    return <button key={p.id} onClick={() => elegirPrueba(p.id)} style={{ padding: '7px 13px', borderRadius: 999, border: '2px solid #0f766e', cursor: 'pointer', fontWeight: 800, fontFamily: 'inherit', fontSize: '0.85rem', background: on ? '#0f766e' : 'white', color: on ? 'white' : '#0f766e' }}>{p.curso} · {p.edicion}</button>;
                })}
            </div>

            {parte ? (
                <ParteDiagnostico key={`${prueba.id}-${parte.id}`} prueba={prueba} parte={parte} onVolver={() => setParteId(null)} onCompartir={() => setCompartir(parte)} />
            ) : (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 14 }}>
                        {prueba.partes.map(p => {
                            const d = leer(prueba.id, p.id);
                            const hechas = p.items.filter(q => d.hechas?.[q.n]).length;
                            const ok = p.items.filter(q => d.hechas?.[q.n] && corregirItem(q, d.resp?.[q.n])).length;
                            return (
                                <div key={p.id} style={{ background: 'white', borderRadius: 16, border: `2.5px solid ${p.color}`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                    <button onClick={() => setParteId(p.id)} style={{ border: 'none', background: 'white', cursor: 'pointer', padding: 0, fontFamily: 'inherit', textAlign: 'left', color: TINTA }}>
                                        <div style={{ height: 150, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                                            {(p.portada || p.figuras?.length) ? <img src={p.portada || p.figuras[p.figuras.length - 1]} alt="" style={{ maxWidth: '100%', maxHeight: 150, objectFit: 'contain' }} /> : <span style={{ fontSize: '4rem' }}>{p.emoji}</span>}
                                        </div>
                                        <div style={{ padding: '10px 14px' }}>
                                            <div style={{ fontWeight: 900, color: p.color, fontSize: '1.05rem' }}>{p.emoji} {p.titulo}{p.audio ? ' 🎧' : ''}</div>
                                            <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 2 }}>Preguntas {p.items[0].n}-{p.items[p.items.length - 1].n} · {p.items.length} {p.items.length === 1 ? 'pregunta' : 'preguntas'}{hechas ? ` · hechas ${hechas} (✅ ${ok})` : ''}</div>
                                        </div>
                                    </button>
                                    <div style={{ display: 'flex', gap: 8, padding: '0 14px 12px', flexWrap: 'wrap' }}>
                                        <button onClick={() => setParteId(p.id)} style={btn(p.color)}>🎯 Practicar</button>
                                        <button onClick={() => setCompartir(p)} style={btn('#0f766e')}>🔗 Compartir</button>
                                        {pdfParte(prueba, p) && <a href={`${pdfParte(prueba, p)}#page=${p.items[0].pagina || 1}`} target="_blank" rel="noreferrer" style={{ ...btn('#64748b'), textDecoration: 'none' }}>📄 PDF</a>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 12, background: '#f0fdfa', border: '1px solid #99f6e4', fontSize: '0.86rem' }}>
                        📥 ¿Buscas otras pruebas (otros cursos y años, PISA, TIMSS, PIRLS…)? Puedes descargarlas todas en la web del CEFyCA: <a href={URL_PRUEBAS_LIBERADAS} target="_blank" rel="noreferrer">acceso a pruebas liberadas de evaluaciones nacionales e internacionales</a>.
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: 14 }}>
                        {prueba.credito} {prueba.solucionesPikt ? 'Las soluciones de esta edición son de Pikt (no hay guía de codificación oficial cargada).' : ''} Las respuestas de práctica se guardan solo en este dispositivo.
                    </div>
                </>
            )}

            {compartir && <ModalCompartirDiagnostico prueba={prueba} parteInicial={compartir.id ? compartir : null} onClose={() => setCompartir(null)} />}
        </div>
    );
}
