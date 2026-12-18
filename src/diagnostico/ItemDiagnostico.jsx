// Pinta y corrige un ítem de las pruebas de diagnóstico (opción, huecos, dos afirmaciones, V/F, rodear).
// Lo usan la vista del profesor/práctica (PruebasDiagnostico) y la del alumno por enlace (DiagnosticoAlumno).
import React, { useState, useEffect } from 'react';

export const LETRAS = ['A', 'B', 'C', 'D', 'E'];
export const TINTA = '#1f2937';
export const btn = (bg, color = 'white', extra = {}) => ({
    background: bg, color, border: 'none', borderRadius: 10, padding: '9px 14px', fontWeight: 700,
    cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'inherit', ...extra,
});

export const Parrafos = ({ texto, style }) => (
    <div style={style}>{String(texto || '').split('\n').map((l, i) => <div key={i} style={{ minHeight: l ? undefined : '0.6em' }}>{l}</div>)}</div>
);

const Frac = ({ num, den }) => (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1.25 }}>
        <span style={{ padding: '0 4px', borderBottom: '2px solid currentColor' }}>{num}</span>
        <span style={{ padding: '0 4px' }}>{den}</span>
    </span>
);

// ─────────── Corrección ───────────
const aNumero = s => {
    const t = String(s ?? '').replace(/\s/g, '').replace(/[^0-9,.-]/g, '').replace(',', '.');
    if (!t || t === '-' || t === '.') return NaN;
    return Number(t);
};

// Un hueco: numérico (sol: [números]), desplegable (opciones + sol: [textos]) o palabra libre (texto: true, sol: [textos];
// se compara sin mayúsculas, tildes ni espacios).
const normTexto = t => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').toUpperCase();
const campoBien = (c, v) => (c.opciones ? c.sol.includes(v)
    : c.texto ? c.sol.some(s => normTexto(s) === normTexto(v))
    : c.sol.some(s => Math.abs(aNumero(v) - s) < 1e-6));

// Pasos de la explicación: item.pasos o, si no hay, las frases de item.explica
export const pasosDe = item => (Array.isArray(item.pasos) && item.pasos.length
    ? item.pasos
    : String(item.explica || '').split(/(?<=[.:])\s+(?=[A-ZÁÉÍÓÚÑ¿(«0-9])/).filter(Boolean));

export function respondido(item, r) {
    if (r == null) return false;
    switch (item.tipo) {
        case 'opcion': return !!r;
        case 'huecos': return Array.isArray(r) && r.some(v => String(v ?? '').trim());
        case 'dos': return Array.isArray(r) && r.length > 0;
        case 'vf': return Array.isArray(r) && r.some(v => v === true || v === false);
        case 'elegir': return Array.isArray(r) && r.some(v => v != null);
        case 'rejilla': return Array.isArray(r) && r.length > 0;
        default: return false;
    }
}

// true = código 1 (todo correcto) · false = código 0 · null = en blanco (código 9)
export function corregirItem(item, r) {
    if (!respondido(item, r)) return null;
    switch (item.tipo) {
        case 'opcion': return r === item.correcta;
        case 'huecos': return item.campos.every((c, i) => campoBien(c, r[i]));
        case 'dos': return r.length === item.correctas.length && item.correctas.every(i => r.includes(i));
        case 'vf': return item.filas.every((f, i) => r[i] === f.sol);
        case 'elegir': return item.frases.every((f, i) => r[i] === f.correcta);
        case 'rejilla': return r.length === item.sol.length && item.sol.every(([f, c]) => r.includes(`${f},${c}`));
        default: return false;
    }
}

export const textoSolucion = item => {
    switch (item.tipo) {
        case 'opcion': return `Respuesta ${item.correcta}.`;
        case 'huecos': return `Solución: ${item.campos.map(c => String(c.sol[0]).replace('.', ',')).join(' · ')}.`;
        case 'dos': return `Son ciertas la ${item.correctas.map(i => i + 1).join('.ª y la ')}.ª.`;
        case 'vf': return `Solución: ${item.filas.map(f => (item.etiquetas || ['V', 'F'])[f.sol ? 0 : 1]).join(' · ')}.`;
        case 'elegir': return `Solución: ${item.frases.map(f => f.opciones[f.correcta]).join(' · ')}.`;
        case 'rejilla': return 'Solución: las casillas marcadas en verde.';
        default: return '';
    }
};

export const TIPO_TEXTO = { opcion: 'Elige una respuesta', huecos: 'Escribe la respuesta', dos: 'Señala dos', vf: 'Verdadero o falso', elegir: 'Elige la opción correcta', rejilla: 'Toca las casillas para marcarlas' };

// ─────────── Contexto (situación) de una parte ───────────
// parte.audio: el reproductor queda SIEMPRE montado (fuera del plegable) para que no se corte al cambiar de pregunta.
// parte.transcripcion: solo se ofrece si verTranscripcion (profesor o alumno que ya ha terminado).
export function Situacion({ parte, grande, plegable = true, abiertaInicial = true, verTranscripcion = false }) {
    const [abierta, setAbierta] = useState(abiertaInicial);
    const [trans, setTrans] = useState(false);
    useEffect(() => { setAbierta(abiertaInicial); }, [parte.id, abiertaInicial]);
    return (
        <div style={{ background: 'white', borderRadius: 16, border: `2px solid ${parte.color}`, marginBottom: 14, overflow: 'hidden' }}>
            <button onClick={() => plegable && setAbierta(a => !a)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: parte.color, color: 'white',
                border: 'none', cursor: plegable ? 'pointer' : 'default', fontFamily: 'inherit', fontWeight: 900, fontSize: grande ? '1.4rem' : '1.05rem', textAlign: 'left',
            }}>
                <span>{parte.emoji}</span>
                <span style={{ flex: 1 }}>{parte.titulo}</span>
                {plegable && <span style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.9 }}>{abierta ? '▲ Ocultar la situación' : '▼ Ver la situación'}</span>}
            </button>
            {parte.audio && (
                <div style={{ padding: '10px 14px', background: '#f0f9ff', borderBottom: '1px solid #e0f2fe', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', color: TINTA }}>
                    <b style={{ fontSize: grande ? '1.2rem' : '0.95rem' }}>🎧 Audio</b>
                    <audio controls preload="none" src={parte.audio} style={{ flex: '1 1 260px', minWidth: 220 }} />
                    {parte.transcripcion && verTranscripcion && <button onClick={() => setTrans(t => !t)} style={btn('#0369a1')}>📝 {trans ? 'Ocultar' : 'Ver'} transcripción</button>}
                    {parte.notaAudio && <div style={{ width: '100%', fontSize: '0.8rem', color: '#475569' }}>{parte.notaAudio}</div>}
                </div>
            )}
            {trans && parte.transcripcion && verTranscripcion && (
                <div style={{ padding: 14, background: '#f8fafc', borderBottom: '1px solid #e2e8f0', maxHeight: '50vh', overflowY: 'auto', color: TINTA }}>
                    <Parrafos texto={parte.transcripcion} style={{ fontSize: grande ? '1.2rem' : '0.95rem', lineHeight: 1.55 }} />
                </div>
            )}
            {abierta && (
                <div style={{ padding: 14, color: TINTA }}>
                    {parte.titularTexto && <div style={{ fontWeight: 900, fontSize: grande ? '1.4rem' : '1.1rem', marginBottom: 6 }}>{parte.titularTexto}</div>}
                    <Parrafos texto={parte.intro} style={{ fontSize: grande ? '1.3rem' : '1rem', lineHeight: 1.5 }} />
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 12 }}>
                        {(parte.figuras || []).map(src => <img key={src} src={src} alt="" style={{ maxWidth: '100%', maxHeight: grande ? '60vh' : 420, objectFit: 'contain' }} />)}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─────────── Un ítem ───────────
// corregido: se muestra si está bien o mal · soluciones: además se marcan las correctas y se puede ver la explicación
// Explicación por pasos: se van destapando uno a uno («Siguiente paso») o todos a la vez.
export function PasoAPaso({ item, grande, abierto = false }) {
    const pasos = pasosDe(item);
    const [ver, setVer] = useState(abierto ? 1 : 0);
    useEffect(() => { setVer(abierto ? 1 : 0); }, [item.n, abierto]);
    const fsz = grande ? '1.25rem' : '0.97rem';
    if (!ver) return <button onClick={() => setVer(1)} style={{ ...btn('#0f766e'), alignSelf: 'flex-start' }}>💡 Entender la solución paso a paso</button>;
    return (
        <div style={{ background: 'white', borderRadius: 12, padding: 12, borderLeft: '5px solid #0f766e', lineHeight: 1.5, fontSize: fsz, color: TINTA }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <b style={{ flex: 1 }}>💡 Cómo se resuelve</b>
                <button onClick={() => setVer(0)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '0.9rem' }}>Ocultar</button>
            </div>
            <ol style={{ margin: 0, paddingLeft: 22, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {pasos.slice(0, ver).map((p, i) => <li key={i} style={{ animation: 'none' }}>{p}</li>)}
            </ol>
            {ver < pasos.length ? (
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button onClick={() => setVer(v => v + 1)} style={btn('#0f766e')}>Siguiente paso ▶ ({ver}/{pasos.length})</button>
                    <button onClick={() => setVer(pasos.length)} style={btn('#e2e8f0', TINTA)}>Ver todos</button>
                </div>
            ) : (
                <div style={{ marginTop: 10, fontWeight: 800, color: '#16a34a' }}>✔ {textoSolucion(item)}</div>
            )}
        </div>
    );
}

export default function ItemDiagnostico({ item, r, onCambiar, corregido = false, soluciones = true, grande = false }) {
    const bloqueado = corregido;
    const ok = corregirItem(item, r);
    const mostrarSol = corregido && soluciones;
    const fs = grande ? 'clamp(1.15rem, 2.2vw, 1.8rem)' : '1.05rem';
    const fsOpc = grande ? 'clamp(1.05rem, 2vw, 1.6rem)' : '1rem';

    const caja = (sel, bien, mal) => {
        let bg = 'white', borde = '#cbd5e1';
        if (sel) { bg = '#dbeafe'; borde = '#2563eb'; }
        if (bien) { bg = '#dcfce7'; borde = '#16a34a'; }
        if (mal) { bg = '#fee2e2'; borde = '#dc2626'; }
        return {
            display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', padding: '10px 14px', borderRadius: 12, cursor: bloqueado ? 'default' : 'pointer',
            border: `2.5px solid ${borde}`, background: bg, color: TINTA, fontFamily: 'inherit', fontSize: fsOpc, fontWeight: 600, width: '100%',
        };
    };

    let respuesta = null;
    if (item.tipo === 'opcion') {
        respuesta = (
            <div style={{ display: 'grid', gridTemplateColumns: item.opciones.some(o => o.img) ? 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))' : '1fr', gap: 9 }}>
                {item.opciones.map((o, i) => {
                    const L = LETRAS[i];
                    const sel = r === L;
                    return (
                        <button key={L} disabled={bloqueado} onClick={() => onCambiar(sel ? null : L)}
                            style={{ ...caja(sel, mostrarSol && L === item.correcta, corregido && sel && L !== item.correcta), ...(o.img ? { flexDirection: 'column', alignItems: 'stretch' } : {}) }}>
                            <span style={{ fontWeight: 900, minWidth: 26 }}>{L})</span>
                            {typeof o === 'string' && <span>{o}</span>}
                            {o.frac && <Frac num={o.frac[0]} den={o.frac[1]} />}
                            {o.img && <img src={o.img} alt={`Opción ${L}`} style={{ width: '100%', maxHeight: grande ? '32vh' : 220, objectFit: 'contain', background: 'white' }} />}
                        </button>
                    );
                })}
            </div>
        );
    } else if (item.tipo === 'huecos') {
        const vals = Array.isArray(r) ? r : [];
        respuesta = (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {item.campos.map((c, i) => {
                    const bien = corregido && campoBien(c, vals[i]);
                    const cambiar = val => { const n = [...vals]; while (n.length < item.campos.length) n.push(''); n[i] = val; onCambiar(n); };
                    const estiloCampo = { padding: '8px 10px', borderRadius: 10, border: `2.5px solid ${!corregido ? '#94a3b8' : bien ? '#16a34a' : '#dc2626'}`, fontSize: fsOpc, fontWeight: 700, fontFamily: 'inherit', background: corregido ? (bien ? '#dcfce7' : '#fee2e2') : 'white', color: TINTA };
                    return (
                        <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: fsOpc, fontWeight: 600 }}>
                            {c.antes && <span>{c.antes}</span>}
                            {c.opciones ? (
                                <select value={vals[i] ?? ''} disabled={bloqueado} onChange={e => cambiar(e.target.value)} style={{ ...estiloCampo, minWidth: grande ? 200 : 140 }}>
                                    <option value="">— elige —</option>
                                    {c.opciones.map(o => <option key={o} value={o}>{o}</option>)}
                                </select>
                            ) : (
                                <input inputMode={c.texto ? 'text' : 'decimal'} autoCapitalize={c.texto ? 'characters' : undefined} value={vals[i] ?? ''} disabled={bloqueado} onChange={e => cambiar(e.target.value)}
                                    style={{ ...estiloCampo, width: c.texto ? (grande ? 260 : 180) : (grande ? 160 : 110), textAlign: 'center', textTransform: c.texto ? 'uppercase' : undefined }} />
                            )}
                            {c.despues && <span>{c.despues}</span>}
                            {mostrarSol && !bien && <span style={{ color: '#16a34a', fontWeight: 800 }}>→ {c.sol.map(x => String(x).replace('.', ',')).join(' o ')}</span>}
                        </label>
                    );
                })}
                {!corregido && item.campos.some(c => !c.opciones && !c.texto) && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Puedes escribir los decimales con coma o con punto.</div>}
            </div>
        );
    } else if (item.tipo === 'dos') {
        const sel = Array.isArray(r) ? r : [];
        respuesta = (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {item.afirmaciones.map((a, i) => {
                    const on = sel.includes(i);
                    const esCorrecta = item.correctas.includes(i);
                    return (
                        <button key={i} disabled={bloqueado} onClick={() => onCambiar(on ? sel.filter(x => x !== i) : [...sel, i].slice(-2))}
                            style={caja(on, mostrarSol && esCorrecta, corregido && on && !esCorrecta)}>
                            <span style={{ fontSize: '1.2em' }}>{on ? '☒' : '☐'}</span><span>{a}</span>
                        </button>
                    );
                })}
                {!corregido && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Marca exactamente dos ({sel.length}/2).</div>}
            </div>
        );
    } else if (item.tipo === 'vf') {
        const vals = Array.isArray(r) ? r : [];
        respuesta = (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {item.filas.map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: 'white', border: '1.5px solid #e5e7eb', borderRadius: 12, padding: '8px 12px' }}>
                        <span style={{ flex: '1 1 220px', fontSize: fsOpc, fontWeight: 600 }}>{f.texto}</span>
                        {[true, false].map(v => {
                            const on = vals[i] === v;
                            return (
                                <button key={String(v)} disabled={bloqueado}
                                    onClick={() => { const n = [...vals]; while (n.length < item.filas.length) n.push(null); n[i] = on ? null : v; onCambiar(n); }}
                                    style={{ ...caja(on, mostrarSol && f.sol === v, corregido && on && f.sol !== v), width: 'auto', padding: '7px 12px', justifyContent: 'center' }}>
                                    {(item.etiquetas || ['Verdadero', 'Falso'])[v ? 0 : 1]}
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        );
    } else if (item.tipo === 'rejilla') {
        // Cuadrícula: X fijas (item.fijas) y casillas que marca el alumno (r = ['fila,col', …]); item.eje = 1.ª columna marcable
        const sel = Array.isArray(r) ? r : [];
        const esSol = (f, c) => item.sol.some(([a, b]) => a === f && b === c);
        const lado = grande ? 52 : 38;
        respuesta = (
            <div style={{ overflowX: 'auto' }}>
                <div style={{ display: 'inline-grid', gridTemplateColumns: `repeat(${item.cols}, ${lado}px)`, border: '3px solid #14532d', background: '#86efac' }}>
                    {Array.from({ length: item.filas }).flatMap((_, f) => Array.from({ length: item.cols }).map((__, c) => {
                        const k = `${f},${c}`;
                        const fija = item.fijas.some(([a, b]) => a === f && b === c);
                        const on = sel.includes(k);
                        const marcable = c >= item.eje && !bloqueado;
                        let bg = c < item.eje ? '#9fd07a' : '#bbf7d0';
                        if (corregido && on && !esSol(f, c)) bg = '#fca5a5';
                        if (mostrarSol && esSol(f, c)) bg = on ? '#4ade80' : '#fde68a';
                        return (
                            <button key={k} disabled={!marcable} onClick={() => onCambiar(on ? sel.filter(x => x !== k) : [...sel, k])}
                                style={{ width: lado, height: lado, border: '1px solid #166534', borderLeft: c === item.eje ? '4px solid #111' : '1px solid #166534',
                                    background: bg, cursor: marcable ? 'pointer' : 'default', fontWeight: 900, fontSize: lado * 0.55, color: '#111', padding: 0, fontFamily: 'inherit' }}>
                                {fija || on ? 'X' : (mostrarSol && esSol(f, c) ? '·' : '')}
                            </button>
                        );
                    }))}
                </div>
                {mostrarSol && <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 6 }}>Amarillo: casillas que faltaban · rojo: casillas marcadas que no tocaban.</div>}
            </div>
        );
    } else if (item.tipo === 'elegir') {
        const vals = Array.isArray(r) ? r : [];
        respuesta = (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {item.frases.map((f, i) => (
                    <div key={i}>
                        <div style={{ fontSize: fsOpc, fontWeight: 600, marginBottom: 6 }}>• {f.texto}</div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {f.opciones.map((o, j) => {
                                const on = vals[i] === j;
                                return (
                                    <button key={j} disabled={bloqueado}
                                        onClick={() => { const n = [...vals]; while (n.length < item.frases.length) n.push(null); n[i] = on ? null : j; onCambiar(n); }}
                                        style={{ ...caja(on, mostrarSol && f.correcta === j, corregido && on && f.correcta !== j), width: 'auto', borderRadius: 999, padding: '7px 16px' }}>
                                        {o}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 16, alignItems: 'start', color: TINTA }}>
            <div style={{ background: 'white', borderRadius: 16, padding: 16, border: '1px solid #e5e7eb' }}>
                <Parrafos texto={item.enunciado} style={{ fontSize: fs, lineHeight: 1.45 }} />
                {item.tabla && (
                    <table style={{ borderCollapse: 'collapse', margin: '12px auto 0', fontSize: grande ? '1.2rem' : '0.92rem' }}>
                        <thead><tr>{item.tabla.cabecera.map((c, i) => <th key={i} style={{ background: c ? '#dc2626' : 'transparent', color: 'white', padding: '5px 10px' }}>{c}</th>)}</tr></thead>
                        <tbody>{item.tabla.filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} style={{ border: '1px solid #e5b4b4', padding: '5px 10px', textAlign: j > 1 ? 'center' : 'left', fontWeight: j === 0 ? 800 : 500, background: j < 2 ? '#fdf2f2' : 'white' }}>{c}</td>)}</tr>)}</tbody>
                    </table>
                )}
                {(item.figuras || []).length > 0 && (
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 12 }}>
                        {item.figuras.map(src => <img key={src} src={src} alt="" style={{ maxWidth: '100%', maxHeight: grande ? '45vh' : 320, objectFit: 'contain' }} />)}
                    </div>
                )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>{TIPO_TEXTO[item.tipo]}</div>
                {respuesta}
                {corregido && (
                    <div style={{ fontWeight: 900, fontSize: grande ? '1.4rem' : '1.05rem', color: ok == null ? '#64748b' : ok ? '#16a34a' : '#dc2626' }}>
                        {ok == null ? `⬜ Sin contestar${soluciones ? ` · ${textoSolucion(item)}` : ''}` : ok ? '✅ ¡Correcta!' : `❌ Incorrecta${soluciones ? ` · ${textoSolucion(item)}` : ''}`}
                    </div>
                )}
                {mostrarSol && <PasoAPaso item={item} grande={grande} abierto={ok !== true} />}
            </div>
        </div>
    );
}
