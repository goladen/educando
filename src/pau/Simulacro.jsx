import React, { useEffect, useMemo, useState } from 'react';
import Tex from './Tex.jsx';
import { FiguraEnunciado, RegionPL } from './Figuras.jsx';
import { gruposDe, porNumero, planTiempo, notaDe, fmtPts, nombreExamen, puntosEjercicio } from './datos.js';
import { ASIGNATURAS } from './categorias.js';
import { caja, chip, Etiquetas, Criterios, TextoExamen } from './EjercicioPAU.jsx';
import EnviarPAU from './EnviarPAU.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  ⏱️ SIMULACRO: el examen entero con 90 minutos. El alumno elige opciones,
//  marca cada pregunta al terminarla (se guarda cuánto tardó) y ve por cuál
//  debería ir según el reparto recomendado. Al entregar se corrige con los
//  criterios oficiales y sale la nota (Mates II: suma; CCSS: suma / 4).
// ─────────────────────────────────────────────────────────────────────────────
const mm = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.floor(s)) % 60).padStart(2, '0')}`;

function PlanBarra({ ex }) {
    const filas = planTiempo(ex);
    const total = filas.reduce((s, f) => s + f.min, 0);
    const colores = { leer: '#94a3b8', repaso: '#94a3b8' };
    const paleta = ['#4f46e5', '#0d9488', '#ea580c', '#db2777', '#16a34a'];
    let k = 0;
    return (
        <div>
            <div style={{ display: 'flex', height: 26, borderRadius: 8, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                {filas.map((f, i) => <div key={i} title={`${f.t}: ${f.min} min`} style={{ width: `${(f.min / total) * 100}%`, background: colores[f.tipo] || paleta[k++ % paleta.length], color: 'white', fontSize: '0.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{f.min}′</div>)}
            </div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: '0.88rem', color: '#334155' }}>{filas.map((f, i) => <li key={i}><b>{f.min} min</b> · {f.t}</li>)}</ul>
        </div>
    );
}
export { PlanBarra };

export default function Simulacro({ ex, onSalir, selector }) {
    const grupos = useMemo(() => gruposDe(ex), [ex]);
    const total = planTiempo(ex).reduce((s, f) => s + f.min, 0) * 60;
    const [fase, setFase] = useState('inicio');
    const [inicio, setInicio] = useState(0);
    const [ahora, setAhora] = useState(Date.now());
    const [eleccion, setEleccion] = useState(() => grupos.map((g) => (g.opciones.length === 1 ? [0] : [])));
    const [hechas, setHechas] = useState({}); // n → segundos al terminarla
    const [marc, setMarc] = useState({}); // `${id}-${k}` → [índices de criterio]
    const [enviar, setEnviar] = useState(false);
    useEffect(() => { if (fase !== 'examen') return undefined; const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, [fase]);
    const trans = inicio ? (ahora - inicio) / 1000 : 0;
    const queda = total - trans;

    const elegidos = grupos.flatMap((g, gi) => eleccion[gi].flatMap((oi) => g.opciones[oi].map((n) => porNumero(ex, n))));
    const faltaElegir = grupos.some((g, gi) => eleccion[gi].length < g.elegir);
    // Por dónde deberías ir: minuto acumulado del plan
    const debiaIr = (() => {
        let acc = ex.lectura || 5;
        if (trans / 60 < acc) return 'Leyendo el examen y eligiendo opciones';
        for (const ej of elegidos) { acc += ej.min; if (trans / 60 < acc) return `Pregunta ${ej.n}`; }
        return 'Repasando';
    })();
    const elegir = (gi, oi) => setEleccion((el) => {
        const g = grupos[gi]; const l = el[gi];
        const nuevo = l.includes(oi) ? l.filter((x) => x !== oi) : g.elegir === 1 ? [oi] : l.length < g.elegir ? [...l, oi] : [...l.slice(1), oi];
        return el.map((x, i) => (i === gi ? nuevo : x));
    });
    const terminar = (n) => setHechas((h) => ({ ...h, [n]: h[n] ? undefined : trans }));
    const tiempoDe = (n) => { // segundos dedicados = desde la anterior terminada (o el inicio) hasta esta
        const t = hechas[n]; if (t == null) return null;
        const antes = Object.values(hechas).filter((x) => x != null && x < t);
        return t - (antes.length ? Math.max(...antes) : 0);
    };
    const puntosDe = (ej) => puntosEjercicio(ej, (k) => marc[`${ej.id}-${k}`]);
    const suma = elegidos.reduce((s, ej) => s + puntosDe(ej), 0);
    const nota = notaDe(ex, suma);
    const asig = ASIGNATURAS[ex.asig];

    if (fase === 'inicio') return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {selector}
            <div style={{ ...caja, borderTop: `6px solid ${asig.color}` }}>
                <h2 style={{ margin: '0 0 6px', color: asig.color }}>⏱️ Simulacro · {asig.nombre} · {nombreExamen(ex)}</h2>
                <p style={{ margin: '0 0 8px', fontWeight: 600 }}>{ex.instr}</p>
                <p style={{ margin: 0, color: '#475569' }}>Ten preparado papel y bolígrafo (y calculadora si la asignatura la permite). Resuelve en papel; aquí eliges las opciones, marcas cada pregunta al terminarla y, al entregar, te corriges con los criterios oficiales.</p>
            </div>
            <div style={caja}><b style={{ color: '#0f766e' }}>🗓️ Reparto recomendado de los {total / 60} minutos</b><div style={{ marginTop: 8 }}><PlanBarra ex={ex} /></div></div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => { setInicio(Date.now()); setAhora(Date.now()); setFase('examen'); window.scrollTo?.(0, 0); }} style={{ ...chip(true, asig.color), padding: '12px 26px', fontSize: '1.05rem' }}>▶ Empezar el examen</button>
                <button onClick={onSalir} style={chip(false, '#64748b')}>← Volver</button>
            </div>
        </div>
    );

    if (fase === 'examen') return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ position: 'sticky', top: 0, zIndex: 20, ...caja, padding: '10px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', borderColor: queda < 600 ? '#fca5a5' : '#e2e8f0' }}>
                <span style={{ fontWeight: 900, fontSize: '1.4rem', color: queda < 0 ? '#dc2626' : queda < 600 ? '#ea580c' : '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{queda >= 0 ? mm(queda) : `+${mm(-queda)}`}</span>
                <span style={{ color: '#64748b', fontWeight: 700, fontSize: '0.88rem' }}>{queda >= 0 ? 'quedan' : '¡tiempo agotado!'}</span>
                <span style={{ background: '#f0fdfa', color: '#0f766e', borderRadius: 999, padding: '4px 10px', fontWeight: 800, fontSize: '0.85rem' }}>📍 Según el plan deberías ir por: {debiaIr}</span>
                <button onClick={() => { setFase('corregir'); window.scrollTo?.(0, 0); }} disabled={faltaElegir} title={faltaElegir ? 'Elige antes las opciones' : ''} style={{ ...chip(!faltaElegir, '#dc2626'), marginLeft: 'auto', opacity: faltaElegir ? 0.5 : 1 }}>📝 Entregar</button>
            </div>
            {ex.texto && <TextoExamen ex={ex} abierto />}
            {faltaElegir && <div style={{ ...caja, background: '#fff7ed', borderColor: '#fed7aa', fontWeight: 700, color: '#9a3412', padding: 10 }}>Elige las opciones de las preguntas optativas (como en el tríptico) para poder entregar.</div>}
            {grupos.map((g, gi) => (
                <div key={gi} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {g.opciones.length > 1 && <div style={{ fontWeight: 900, color: '#475569' }}>Elige {g.elegir === 1 ? 'una opción' : `${g.elegir} cuestiones`}:</div>}
                    {g.opciones.map((op, oi) => {
                        const sel = eleccion[gi].includes(oi);
                        return (
                            <div key={oi} style={{ ...caja, opacity: g.opciones.length > 1 && eleccion[gi].length >= g.elegir && !sel ? 0.55 : 1, borderColor: sel && g.opciones.length > 1 ? asig.color : '#e2e8f0', borderWidth: sel && g.opciones.length > 1 ? 2 : 1 }}>
                                {g.opciones.length > 1 && <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 900, color: asig.color, cursor: 'pointer', marginBottom: 6 }}><input type={g.elegir === 1 ? 'radio' : 'checkbox'} checked={sel} onChange={() => elegir(gi, oi)} style={{ width: 18, height: 18, accentColor: asig.color }} />{g.nombres ? g.nombres[oi] : `Elijo la ${op.join(' + ')}`}</label>}
                                {op.map((n) => {
                                    const ej = porNumero(ex, n);
                                    return (
                                        <div key={n} style={{ marginTop: 6 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                                                <b style={{ fontSize: '1.05rem' }}>{n}. <span style={{ color: '#6366f1', fontSize: '0.85rem' }}>({fmtPts(ej.pts)} puntos · ⏱️ {ej.min} min)</span></b>
                                                {sel && <button onClick={() => terminar(n)} style={chip(hechas[n] != null, '#16a34a')}>{hechas[n] != null ? `✔ Terminada (${mm(tiempoDe(n))})` : '✔ He terminado esta'}</button>}
                                            </div>
                                            {ej.enun && <Tex>{ej.enun}</Tex>}
                                            <FiguraEnunciado fig={ej.fig} />
                                            {ej.elegirAps && <div style={{ fontWeight: 800, color: '#9a3412', fontSize: '0.88rem', marginTop: 4 }}>☝️ Responde solo {ej.elegirAps} de los {ej.aps.length} apartados.</div>}
                                            {ej.aps.map((ap, k) => (ap.l || ap.t) && <div key={k} style={{ marginTop: 6 }}><b>{ap.l}) </b><span style={{ color: '#6366f1', fontWeight: 700, fontSize: '0.85rem' }}>({fmtPts(ap.pts)} p.) </span><Tex as="span">{ap.t}</Tex></div>)}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );

    // Corrección y nota
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ ...caja, borderTop: `6px solid ${asig.color}`, position: 'sticky', top: 0, zIndex: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div><div style={{ fontWeight: 900, fontSize: '1.4rem', color: asig.color }}>Nota: {fmtPts(nota)} / 10</div><div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.85rem' }}>{ex.escala ? `Suma ${fmtPts(suma)} / 40 ÷ 4` : `Suma de los apartados`} · tiempo usado {mm(trans)}</div></div>
                <button onClick={() => setEnviar(true)} style={{ ...chip(true, '#4338ca'), marginLeft: 'auto' }}>💾 Guardar / enviar al profesor</button>
            </div>
            <div style={{ ...caja, background: '#f8fafc' }}>
                <b>Cómo corregirte:</b> despliega cada pregunta, lee la solución y marca en «Corrígete como el tribunal» solo lo que tengas bien y justificado. La nota se actualiza sola.
            </div>
            <div style={caja}>
                <b style={{ color: '#0f766e' }}>⏱️ Tu tiempo por pregunta</b>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 6, fontSize: '0.9rem' }}>
                    <thead><tr style={{ color: '#64748b', textAlign: 'left' }}><th>Pregunta</th><th>Recomendado</th><th>Tú</th><th>Puntos</th></tr></thead>
                    <tbody>{elegidos.map((ej) => { const t = tiempoDe(ej.n); const pasa = t != null && t / 60 > ej.min * 1.25; return <tr key={ej.id} style={{ borderTop: '1px solid #e2e8f0' }}><td style={{ padding: '4px 0' }}><b>{ej.n}</b> {ej.titulo}</td><td>{ej.min} min</td><td style={{ color: pasa ? '#dc2626' : '#0f172a', fontWeight: 700 }}>{t != null ? mm(t) : '—'}</td><td style={{ fontWeight: 800 }}>{fmtPts(puntosDe(ej))} / {fmtPts(ej.pts)}</td></tr>; })}</tbody>
                </table>
            </div>
            {elegidos.map((ej) => (
                <details key={ej.id} style={caja}>
                    <summary style={{ cursor: 'pointer', fontWeight: 900, fontSize: '1.05rem' }}>{ej.n}. {ej.titulo} — <span style={{ color: '#4338ca' }}>{fmtPts(puntosDe(ej))} / {fmtPts(ej.pts)}</span></summary>
                    <div style={{ marginTop: 8 }}><Etiquetas ej={ej} ex={ex} conExamen={false} /></div>
                    {ej.aps.map((ap, k) => (
                        <div key={k} style={{ borderTop: '1px dashed #cbd5e1', marginTop: 10, paddingTop: 8 }}>
                            {(ap.l || ap.t) && <div><b>{ap.l}) </b><Tex as="span">{ap.t}</Tex></div>}
                            <ol style={{ paddingLeft: 22, margin: '6px 0' }}>{ap.sol.map((s, i) => <li key={i} style={{ marginBottom: 4 }}><Tex>{s}</Tex></li>)}</ol>
                            {ej.pl && ap.sol.some((s) => s.includes('Vértices')) && <div style={{ maxWidth: 360 }}><RegionPL pl={ej.pl} /></div>}
                            <Criterios ap={ap} marcados={marc[`${ej.id}-${k}`] || []} onMarcar={(i) => setMarc((m) => { const key = `${ej.id}-${k}`; const l = m[key] || []; return { ...m, [key]: l.includes(i) ? l.filter((x) => x !== i) : [...l, i] }; })} />
                        </div>
                    ))}
                </details>
            ))}
            <button onClick={onSalir} style={{ ...chip(false, '#64748b'), alignSelf: 'flex-start' }}>← Salir del simulacro</button>
            {enviar && <EnviarPAU asig={ex.asig} onClose={() => setEnviar(false)} datos={{
                titulo: `Simulacro PAU ${asig.corto} · ${nombreExamen(ex)}`, puntos: nota, max: 10, porcentaje: Math.round(nota * 10),
                tipos: [...new Set(elegidos.map((e) => e.bloque))],
                detalle: elegidos.map((ej) => ({ ok: puntosDe(ej) >= ej.pts / 2, enunciado: `${ej.n}. ${ej.titulo}${tiempoDe(ej.n) != null ? ` (${mm(tiempoDe(ej.n))} de ${ej.min} min)` : ''}`, respuesta: `${fmtPts(puntosDe(ej))}`, solucion: `${fmtPts(puntosDe(ej))} / ${fmtPts(ej.pts)}` })),
            }} />}
        </div>
    );
}
