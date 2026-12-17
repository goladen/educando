import React, { useEffect, useMemo, useState } from 'react';
import Tex from './Tex.jsx';
import { ASIGNATURAS, BLOQUES, bloqueDe, GRUPOS_PAU, asignaturasDe } from './categorias.js';
import { examenesDe, nombreExamen, todosEjercicios, deBloque, gruposDe, porNumero, ejercicioPorId, planTiempo, fmtPts } from './datos.js';
import EjercicioPAU, { caja, chip, Etiquetas, TextoExamen } from './EjercicioPAU.jsx';
import Simulacro, { PlanBarra } from './Simulacro.jsx';
import PdfPAU from './PdfPAU.jsx';
import EnviarPAU from './EnviarPAU.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  🎓 PAU MATEMÁTICAS (Aragón) · /pau  (Math World)
//  Exámenes reales de Matemáticas II y de Matemáticas Aplicadas a las CC. SS.
//  (2025 y 2026, ordinaria y extraordinaria) con cada ejercicio clasificado por
//  tipo, conocimientos previos, tiempo recomendado, práctica con comprobación,
//  pistas paso a paso, autocorrección con los criterios oficiales, simulacro de
//  90 minutos y PDF. Enlaces: /pau?ej=<id>, /pau?vista=pdf, /pau?asig=ccss.
//  Con grupo="fq" es la PAU de Física y Química (/fisica/pau, dentro de FyQ);
//  "idiomas" (/pau/ingles, /pau/frances), "lengua" (/pau/lengua, en Lengua),
//  "bio" (/pau/biologia, en Biología) y "todas" (Herramientas de clase, /pau/todas).
// ─────────────────────────────────────────────────────────────────────────────
const leer = (LS) => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch { return {}; } };
const param = (k) => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get(k) : null);

function Tarjeta({ emoji, titulo, texto, color, onClick }) {
    return (
        <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, border: `2px solid ${color}`, background: 'white', cursor: 'pointer', textAlign: 'left', boxShadow: '0 5px 16px rgba(15,23,42,0.07)', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' }}>
            <span style={{ fontSize: '2rem', background: `${color}18`, borderRadius: 14, width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{emoji}</span>
            <span><span style={{ display: 'block', fontWeight: 900, color, fontSize: '1.05rem' }}>{titulo}</span><span style={{ display: 'block', color: '#64748b', fontSize: '0.86rem', fontWeight: 600, marginTop: 2 }}>{texto}</span></span>
        </button>
    );
}

function FilaEjercicio({ ej, ex, onAbrir, conExamen }) {
    return (
        <button onClick={onAbrir} style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', padding: '10px 12px', borderRadius: 12, border: '1.5px solid #e2e8f0', background: 'white', cursor: 'pointer', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' }}>
            <span style={{ fontWeight: 900, color: '#0f172a' }}>{ej.n}. {ej.titulo} <span style={{ color: '#64748b', fontWeight: 600, fontSize: '0.86rem' }}>· {ej.tema}</span></span>
            <Etiquetas ej={ej} ex={ex} conExamen={conExamen} />
        </button>
    );
}

export default function PAU({ onExit, grupo = 'mates', asigInicial }) {
    const G = GRUPOS_PAU[grupo] || GRUPOS_PAU.mates;
    const LS = G.ls;
    const asigs = asignaturasDe(grupo);
    const deGrupo = (a) => (asigs.some((x) => x.id === a) ? a : null);
    const previo = leer(LS);
    const ejUrl = useMemo(() => { const r = ejercicioPorId(param('ej') || ''); return r && deGrupo(r.ex.asig) ? r : null; }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const [asig, setAsig] = useState(ejUrl?.ex.asig || deGrupo(asigInicial) || deGrupo(param('asig')) || deGrupo(previo.asig) || asigs[0].id);
    // En «todas» (Herramientas de clase) se empieza eligiendo la asignatura con una tarjeta para cada una.
    const conPortada = grupo === 'todas';
    const [vista, setVista] = useState(ejUrl ? 'ejercicio' : param('vista') === 'pdf' ? 'pdf' : (conPortada && !deGrupo(asigInicial) && !deGrupo(param('asig'))) ? 'asignaturas' : 'inicio');
    const [exId, setExId] = useState(ejUrl?.ex.id || '');
    const [bloque, setBloque] = useState('');
    const [ejId, setEjId] = useState(ejUrl?.ej.id || '');
    const [contexto, setContexto] = useState(ejUrl ? { tipo: 'examen', id: ejUrl.ex.id } : null); // lista para «anterior / siguiente»
    const [enviar, setEnviar] = useState(null);
    const [copiado, setCopiado] = useState(false);
    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ asig })); } catch { /* sin localStorage */ } }, [asig, LS]);
    useEffect(() => { window.scrollTo?.(0, 0); }, [vista, exId, bloque]);

    const A = ASIGNATURAS[asig];
    const exs = examenesDe(asig);
    const ex = exs.find((e) => e.id === exId) || exs[0];
    const todos = useMemo(() => todosEjercicios(asig), [asig]);
    const bloquesAsig = BLOQUES.filter((b) => b.asig.includes(asig));
    const lista = useMemo(() => {
        if (!contexto) return [];
        if (contexto.tipo === 'examen') { const e = exs.find((x) => x.id === contexto.id); return e ? e.ejercicios.map((ej) => ({ ej, ex: e })) : []; }
        return [...deBloque(todos, contexto.id)].sort((a, b) => a.ej.nivel - b.ej.nivel);
    }, [contexto, exs, todos]);
    const actual = ejercicioPorId(ejId);
    const pos = lista.findIndex((x) => x.ej.id === ejId);

    const abrirEj = (ej, ctx) => { setEjId(ej.id); setContexto(ctx); setVista('ejercicio'); window.scrollTo?.(0, 0); };
    const verBloque = (b) => { setBloque(b); setVista('tipo'); };
    const compartir = async () => {
        const url = `${window.location.origin}${G.ruta}?ej=${ejId}`;
        try { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 1800); } catch { window.prompt?.('Copia el enlace:', url); }
    };
    const volver = () => {
        if (vista === 'asignaturas' || (vista === 'inicio' && !conPortada)) return onExit?.();
        if (vista === 'inicio') return setVista('asignaturas');
        if (vista === 'ejercicio' && contexto) { if (contexto.tipo === 'examen') { setExId(contexto.id); setVista('examen'); } else { setBloque(contexto.id); setVista('tipo'); } return; }
        setVista('inicio');
    };

    const TIT = { asignaturas: `🎓 ${G.titulo}`, inicio: `🎓 ${G.titulo}`, examen: `📄 ${A.corto} · ${nombreExamen(ex)}`, tipo: `${bloqueDe(bloque).emoji} ${bloqueDe(bloque).nombre}`, ejercicio: '✏️ Ejercicio PAU', simulacro: '⏱️ Simulacro', pdf: '🖨️ PAU en PDF' };

    const selectorAsig = (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {asigs.map((a) => <button key={a.id} onClick={() => setAsig(a.id)} style={{ ...chip(asig === a.id, a.color), padding: '9px 16px', fontSize: '0.95rem' }}>{a.emoji} {a.nombre}</button>)}
        </div>
    );

    const cuerpo = () => {
        if (vista === 'asignaturas') return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
                {asigs.map((a) => {
                    const ne = examenesDe(a.id).length;
                    const nj = todosEjercicios(a.id).length;
                    return <Tarjeta key={a.id} emoji={a.emoji} color={a.color} titulo={`PAU ${a.nombre}`} texto={`${ne} ${ne === 1 ? "examen" : "exámenes"} · ${nj} ejercicios con solución, criterios, simulacro de 90 minutos y PDF.`} onClick={() => { setAsig(a.id); setVista('inicio'); }} />;
                })}
            </div>
        );
        if (vista === 'pdf') return <PdfPAU asigInicial={asig} grupo={grupo} />;
        if (vista === 'simulacro') return <Simulacro key={ex.id} ex={ex} onSalir={() => setVista('examen')}
            selector={<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{exs.map((e) => <button key={e.id} onClick={() => setExId(e.id)} style={chip(ex.id === e.id, A.color)}>{nombreExamen(e)}</button>)}</div>} />;
        if (vista === 'ejercicio' && actual) return (
            <EjercicioPAU ej={actual.ej} ex={actual.ex} onVerBloque={verBloque}
                onGuardar={({ ej, ex: e, puntos }) => setEnviar({ asig: e.asig, titulo: `PAU ${ASIGNATURAS[e.asig].corto} · ${nombreExamen(e)} · ${ej.n} ${ej.titulo}`, puntos, max: ej.pts, porcentaje: Math.round((puntos / ej.pts) * 100), tipos: [ej.bloque], detalle: [{ ok: puntos >= ej.pts / 2, enunciado: `${ej.n}. ${ej.titulo} (${bloqueDe(ej.bloque).nombre})`, respuesta: fmtPts(puntos), solucion: `${fmtPts(puntos)} / ${fmtPts(ej.pts)}` }] })}
                pie={(
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        {pos > 0 && <button onClick={() => abrirEj(lista[pos - 1].ej, contexto)} style={chip(false, A.color)}>← {lista[pos - 1].ej.n}</button>}
                        {pos >= 0 && pos < lista.length - 1 && <button onClick={() => abrirEj(lista[pos + 1].ej, contexto)} style={chip(true, A.color)}>Siguiente: {lista[pos + 1].ej.n} {lista[pos + 1].ej.titulo} →</button>}
                        <button onClick={compartir} style={{ ...chip(false, '#64748b'), marginLeft: 'auto' }}>{copiado ? '✅ Enlace copiado' : '🔗 Compartir este ejercicio'}</button>
                    </div>
                )} />
        );
        if (vista === 'examen') {
            const grupos = gruposDe(ex);
            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={caja}><b>Instrucciones:</b> {ex.instr}<div style={{ marginTop: 10 }}><b style={{ color: '#0f766e' }}>🗓️ Cómo repartir los 90 minutos</b><div style={{ marginTop: 6 }}><PlanBarra ex={ex} /></div></div></div>
                    {ex.texto && <TextoExamen ex={ex} />}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button onClick={() => setVista('simulacro')} style={{ ...chip(true, '#dc2626'), padding: '10px 20px' }}>⏱️ Hacerlo como simulacro (90 min)</button>
                        <button onClick={() => setVista('pdf')} style={chip(false, '#334155')}>🖨️ PDF</button>
                    </div>
                    {grupos.map((g, gi) => (
                        <div key={gi} style={{ ...caja, padding: 12 }}>
                            <div style={{ fontWeight: 900, color: '#475569', marginBottom: 8 }}>{g.opciones.length === 1 ? 'Obligatoria' : g.elegir > 1 ? `Elige ${g.elegir} de ${g.opciones.length}` : 'Elige una opción'}</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {g.opciones.flat().map((n) => { const ej = porNumero(ex, n); return <FilaEjercicio key={n} ej={ej} ex={ex} conExamen={false} onAbrir={() => abrirEj(ej, { tipo: 'examen', id: ex.id })} />; })}
                            </div>
                        </div>
                    ))}
                </div>
            );
        }
        if (vista === 'tipo') {
            const b = bloqueDe(bloque);
            const ejs = [...deBloque(todos, bloque)].sort((x, y) => x.ej.nivel - y.ej.nivel);
            return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {selectorAsig}
                    <div style={{ ...caja, borderTop: `6px solid ${b.color}` }}>
                        <Tex style={{ fontWeight: 600, marginBottom: 10 }}>{b.que}</Tex>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 12 }}>
                            <div><div style={{ fontWeight: 900, color: b.color }}>🪜 Esquema para resolverlo</div><ol style={{ paddingLeft: 20, margin: '6px 0' }}>{b.esquema.map((s, i) => <li key={i} style={{ marginBottom: 4 }}><Tex as="span">{s}</Tex></li>)}</ol></div>
                            <div>
                                <div style={{ fontWeight: 900, color: '#0f766e' }}>🧰 Lo que tienes que saber antes</div><ul style={{ paddingLeft: 20, margin: '6px 0' }}>{b.previos.map((s, i) => <li key={i}><Tex as="span">{s}</Tex></li>)}</ul>
                                <div style={{ fontWeight: 900, color: '#b91c1c', marginTop: 8 }}>⚠️ Dónde se pierden puntos</div><ul style={{ paddingLeft: 20, margin: '6px 0' }}>{b.trampas.map((s, i) => <li key={i}><Tex as="span">{s}</Tex></li>)}</ul>
                            </div>
                        </div>
                    </div>
                    <h3 style={{ margin: '4px 0 0', color: '#334155' }}>{ejs.length ? `${ejs.length} ejercicios reales (de más asequible a más exigente)` : `No hay ejercicios de este tipo en ${A.nombre}`}</h3>
                    {ejs.map(({ ej, ex: e }) => <FilaEjercicio key={ej.id} ej={ej} ex={e} conExamen onAbrir={() => abrirEj(ej, { tipo: 'bloque', id: bloque })} />)}
                </div>
            );
        }
        // Inicio
        const minutosTipo = (b) => deBloque(todos, b).reduce((s, { ej }) => s + ej.min, 0);
        return (
            <>
                {selectorAsig}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 12, marginBottom: 18 }}>
                    <Tarjeta emoji="⏱️" color="#dc2626" titulo="Simulacro de examen" texto="Un examen real con 90 minutos, elección de opciones, tu tiempo por pregunta y nota con los criterios oficiales." onClick={() => { setExId(exs[0].id); setVista('simulacro'); }} />
                    <Tarjeta emoji="🖨️" color="#334155" titulo="Generar en PDF" texto="Un examen completo o ejercicios por tipo, con soluciones, criterios y el tiempo de cada ejercicio." onClick={() => setVista('pdf')} />
                </div>
                <h2 style={{ margin: '0 0 8px', color: '#334155' }}>📚 Exámenes reales · {A.nombre}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 10, marginBottom: 18 }}>
                    {exs.map((e) => {
                        const tipos = [...new Set(e.ejercicios.map((x) => x.bloque))];
                        return (
                            <button key={e.id} onClick={() => { setExId(e.id); setVista('examen'); }} style={{ ...caja, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', borderTop: `5px solid ${A.color}` }}>
                                <div style={{ fontWeight: 900, fontSize: '1.15rem', color: A.color }}>{e.anio} · {e.conv}</div>
                                <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.85rem', margin: '2px 0 6px' }}>{e.ejercicios.length} ejercicios · 90 min</div>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{tipos.map((t) => <span key={t} title={bloqueDe(t).nombre} style={{ background: `${bloqueDe(t).color}18`, borderRadius: 8, padding: '2px 6px', fontSize: '0.85rem' }}>{bloqueDe(t).emoji}</span>)}</div>
                            </button>
                        );
                    })}
                </div>
                <h2 style={{ margin: '0 0 8px', color: '#334155' }}>🧭 Por tipo de ejercicio</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 10, marginBottom: 18 }}>
                    {bloquesAsig.map((b) => {
                        const n = deBloque(todos, b.id).length;
                        return (
                            <button key={b.id} onClick={() => verBloque(b.id)} style={{ ...caja, padding: 12, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', borderLeft: `6px solid ${b.color}` }}>
                                <div style={{ fontWeight: 900, color: b.color }}>{b.emoji} {b.nombre}</div>
                                <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.82rem' }}>{n} ejercicios · {n ? `${Math.round(minutosTipo(b.id) / n)} min de media` : '—'}</div>
                            </button>
                        );
                    })}
                </div>
                <div style={{ ...caja, background: '#f0fdfa', borderColor: '#99f6e4' }}>
                    <div style={{ fontWeight: 900, color: '#0f766e', marginBottom: 6 }}>⏱️ Estrategia de tiempo en el examen</div>
                    <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>{G.consejos.map((c, i) => <li key={i}>{c}</li>)}</ul>
                    <div style={{ marginTop: 8, color: '#475569', fontSize: '0.85rem' }}>Ejemplo de reparto ({nombreExamen(exs[0])}): {planTiempo(exs[0]).map((f) => `${f.min}′`).join(' + ')} = 90 min.</div>
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: 12 }}>Enunciados y criterios de corrección: Universidad de Zaragoza (PAU Aragón: convocatorias 2025-2026 y modelos orientativos 2027). Soluciones paso a paso (de Pikt cuando la universidad no las publica), clasificación, conocimientos previos y tiempos: Pikt. Los textos de prensa y de obras con derechos de autor van resumidos, con el enlace al examen oficial.</div>
            </>
        );
    };

    return (
        <div style={{ minHeight: '100vh', background: `linear-gradient(180deg,${A.fondo || '#e0e7ff'} 0%,#f8fafc 260px)`, padding: '16px 14px 70px', boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif", color: '#0f172a', textAlign: 'left' }}>
            <div style={{ maxWidth: 1000, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                    <button onClick={volver} style={{ padding: '8px 16px', borderRadius: 999, border: '1.5px solid #cbd5e1', background: 'white', fontWeight: 800, cursor: 'pointer', color: '#334155', fontFamily: 'inherit' }}>← {vista === 'asignaturas' || (vista === 'inicio' && !conPortada) ? 'Volver' : 'Atrás'}</button>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '1.6rem', color: A.color }}>{TIT[vista]}</h1>
                        {(vista === 'inicio' || vista === 'asignaturas') && <div style={{ color: '#64748b', fontWeight: 600 }}>Aragón · 2.º Bachillerato · entender, practicar y cronometrar los ejercicios reales</div>}
                    </div>
                    {vista !== 'inicio' && vista !== 'asignaturas' && <button onClick={() => setVista('inicio')} style={{ ...chip(false, A.color), marginLeft: 'auto' }}>🏠 Inicio PAU</button>}
                </div>
                {cuerpo()}
            </div>
            {enviar && <EnviarPAU datos={enviar} grupo={grupo} asig={enviar.asig} onClose={() => setEnviar(null)} />}
        </div>
    );
}
