// Informes del profesor: tarjeta de PROGRESO / SECUENCIA y tabla de la clase por contenidos.
import React, { useMemo, useState } from 'react';
import { NIVELES_DOMINIO, nivelDominio } from '../utils/progreso';
import { PASOS } from './secuenciaDatos';

const fechaDe = (inf) => (inf.fecha?.toDate ? inf.fecha.toDate() : new Date(inf.fecha || 0));
const nivelDe = (c) => (NIVELES_DOMINIO[c.nivel] ? c.nivel : nivelDominio(c.pct, c.tot));
const normal = (s) => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

export function TarjetaTemas({ inf, onBorrar, borrando, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) {
    const [abierto, setAbierto] = useState(false);
    const j = inf.jugadores?.[0] || {};
    const contenidos = j.contenidos || [];
    const grupo = (n) => contenidos.filter(c => nivelDe(c) === n);
    return (
        <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ background: seleccionado ? '#ede9fe' : 'white', border: `1.5px solid ${seleccionado ? '#6d28d9' : '#e2e8f0'}`, borderRadius: 14, padding: 14, cursor: modoSeleccion ? 'pointer' : 'default', textAlign: 'left', marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {modoSeleccion && <input type="checkbox" readOnly checked={!!seleccionado} aria-label="Seleccionar informe" />}
                <span style={{ fontSize: '1.5rem' }}>{inf.tipo === 'SECUENCIA' ? '🧭' : '📈'}</span>
                <div style={{ flex: 1, minWidth: 160 }}><b role="button" style={{ cursor: 'pointer' }} onClick={e => { e.stopPropagation(); onBuscarJugador?.(j.nombre); }}>{j.nombre}</b> <span style={{ color: '#64748b' }}>{j.curso}</span><div style={{ color: '#64748b', fontSize: '0.85rem' }}>{inf.recursoTitulo} · {fechaDe(inf).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</div></div>
                {inf.tipo === 'SECUENCIA' && <b style={{ color: j.completada ? '#15803d' : '#a16207' }}>{j.completada ? '✅ Completada' : `${j.pasosHechos}/${j.pasosTotal} pasos`}</b>}
                {j.intentos > 0 && <b>{j.porcentaje} %</b>}
                {!modoSeleccion && <><button onClick={() => setAbierto(a => !a)} aria-expanded={abierto} style={{ border: '1px solid #cbd5e1', background: 'white', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>{abierto ? 'Ocultar' : 'Detalle'}</button><button onClick={onBorrar} disabled={borrando} aria-label="Borrar informe" style={{ border: 'none', background: '#fee2e2', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>{borrando ? '…' : '🗑️'}</button></>}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{Object.entries(NIVELES_DOMINIO).map(([k, n]) => grupo(k).length > 0 && <span key={k} style={{ background: n.fondo, color: n.color, borderRadius: 8, padding: '2px 8px', fontSize: '0.8rem', fontWeight: 700 }}>{n.emoji} {grupo(k).length} {n.label}</span>)}</div>
            {abierto && <div style={{ marginTop: 10, fontSize: '0.9rem' }}>
                {(j.pasos || []).map((p, k) => <div key={k}>{p.hecho ? '✅' : '⬜'} {PASOS[p.tipo]?.nombre || p.tipo}: {p.tema}{p.pct != null ? ` · ${p.pct} %` : ''}{p.intentos > 1 ? ` · ${p.intentos} intentos` : ''}</div>)}
                {(j.pasos || []).some(p => p.tipo === 'juego' || p.tipo === 'ficha') && <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Los pasos de juego y ficha los marca el alumno.</div>}
                {contenidos.map((c, k) => { const n = NIVELES_DOMINIO[nivelDe(c)]; return <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, borderTop: '1px solid #f1f5f9', padding: '4px 0' }}><span>{n.emoji} {c.n}</span><span>{c.ok}/{c.tot} · {c.pct} %</span></div>; })}
            </div>}
        </div>
    );
}

/** Último dato de cada alumno en cada contenido. */
export function tablaClase(informes, curso = '') {
    const alumnos = new Map(), contenidos = new Map();
    [...informes].sort((a, b) => fechaDe(a) - fechaDe(b)).forEach(inf => (inf.jugadores || []).forEach(j => {
        if (!j?.nombre || (curso && j.curso !== curso)) return;
        const k = `${normal(j.nombre)}|${normal(j.curso)}`;
        if (!alumnos.has(k)) alumnos.set(k, { nombre: j.nombre, curso: j.curso || '', c: {} });
        (j.contenidos || []).forEach(c => { if (!c.clave) return; alumnos.get(k).c[c.clave] = c; contenidos.set(c.clave, c.n); });
    }));
    const filas = [...alumnos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const columnas = [...contenidos].map(([clave, nombre]) => {
        const v = filas.map(f => f.c[clave]).filter(Boolean);
        return { clave, nombre, n: v.length, media: Math.round(v.reduce((s, c) => s + c.pct, 0) / v.length) };
    }).sort((a, b) => b.n - a.n || a.media - b.media);
    return { filas, columnas };
}

export function ProgresoClase({ informes }) {
    const [abierto, setAbierto] = useState(false);
    const [curso, setCurso] = useState('');
    const propios = useMemo(() => informes.filter(i => i.tipo === 'PROGRESO' || i.tipo === 'SECUENCIA'), [informes]);
    const cursos = useMemo(() => [...new Set(propios.flatMap(i => (i.jugadores || []).map(j => j.curso)).filter(Boolean))].sort(), [propios]);
    const { filas, columnas } = useMemo(() => tablaClase(propios, curso), [propios, curso]);
    if (!propios.length) return null;
    const celda = { padding: '6px 8px', borderBottom: '1px solid #f1f5f9', textAlign: 'center', whiteSpace: 'nowrap' };
    return (
        <div style={{ background: 'white', border: '1.5px solid #ddd6fe', borderRadius: 14, padding: 14, marginBottom: 14, textAlign: 'left' }}>
            <button onClick={() => setAbierto(a => !a)} aria-expanded={abierto} style={{ background: 'none', border: 'none', fontWeight: 800, fontSize: '1rem', color: '#6d28d9', cursor: 'pointer', padding: 0 }}>{abierto ? '▾' : '▸'} 📈 Progreso de la clase por contenidos</button>
            {abierto && <>
                {cursos.length > 1 && <select value={curso} onChange={e => setCurso(e.target.value)} aria-label="Curso" style={{ marginLeft: 10, padding: 6, borderRadius: 8 }}><option value="">Todos los cursos</option>{cursos.map(c => <option key={c}>{c}</option>)}</select>}
                {!columnas.length ? <p>Los informes recibidos todavía no tienen contenidos evaluados.</p> : <div style={{ overflowX: 'auto', marginTop: 10 }}>
                    <table style={{ borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                        <thead><tr><th style={{ ...celda, textAlign: 'left', position: 'sticky', left: 0, background: 'white' }}>Alumno</th>{columnas.map(c => <th key={c.clave} style={{ ...celda, whiteSpace: 'normal', minWidth: 90, maxWidth: 140 }}>{c.nombre}</th>)}</tr></thead>
                        <tbody>
                            {filas.map(f => <tr key={`${f.nombre}|${f.curso}`}><td style={{ ...celda, textAlign: 'left', position: 'sticky', left: 0, background: 'white' }}>{f.nombre} <span style={{ color: '#94a3b8' }}>{f.curso}</span></td>{columnas.map(c => { const v = f.c[c.clave]; const n = v && NIVELES_DOMINIO[nivelDe(v)]; return <td key={c.clave} title={v ? `${v.ok} de ${v.tot} · ${n.label}` : 'Sin datos'} style={{ ...celda, background: n?.fondo, color: n?.color, fontWeight: 700 }}>{v ? `${v.pct} %` : '—'}</td>; })}</tr>)}
                            <tr><td style={{ ...celda, textAlign: 'left', fontWeight: 800, position: 'sticky', left: 0, background: 'white' }}>Media</td>{columnas.map(c => <td key={c.clave} style={{ ...celda, fontWeight: 800 }}>{c.media} %</td>)}</tr>
                        </tbody>
                    </table>
                </div>}
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: 0 }}>Último dato enviado por cada alumno. Si un alumno cambia cómo escribe su nombre, sale en otra fila.</p>
            </>}
        </div>
    );
}
