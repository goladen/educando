import React, { useRef, useState } from 'react';
import { sonidoCorrecto, sonidoIncorrecto, despertarAudio } from '../utils/sonidosFeedback';
import { Dibujo, DibujoSvg, Trama, nombreDe } from './pasatiempos/dibujos';
import { TEMAS_LISTA } from './pasatiempos/temas';
import { GENERADORES } from './pasatiempos/generadores';

// ─────────────────────────────────────────────────────────────────────────────
//  «🔎 Misterios y pasatiempos» para las fichas imprimibles (FichasImprimibles):
//  casos de detective (descartar, ordenar, relacionar, mini sudoku con el
//  motor compartido utils/sudoku.js) y
//  pasatiempos ilustrados (laberinto, intruso, series, contar, diferencias,
//  tamaños, sombras, sopa, mensaje secreto, pirámides, letras revueltas).
//  Nivel = curso: 1 Infantil (5 años) · 2 1.º-2.º Primaria · 3 5.º-6.º Primaria.
//  Categoría = tema (Navidad, Invierno, Animales, El cole). Dibujos propios en
//  pasatiempos/dibujos.jsx. Todo se mide en «em»: el tamaño lo da `size`.
//  En la pizarra la ficha se rellena y se comprueba (PizarraApartado + COMPROBAR).
//  Firestore: fichas_pasatiempos · enlace público: /fichas/pasatiempos?ficha=ID
// ─────────────────────────────────────────────────────────────────────────────

const TINTA = '#1f2937';
const MORADO = '#6d28d9';
const VERDE = '#15803d';
const ROJO = '#dc2626';
const SOL_BG = '#dcfce7';

const TIPOS = {
    DESCARTE: { label: '🔎 Caso: ¿cuál es?', color: '#7c3aed' },
    ORDEN: { label: '🧭 Caso: ¿en qué orden?', color: '#7c3aed' },
    RELACIONA: { label: '🧩 Caso: ¿quién tiene qué?', color: '#7c3aed' },
    SUDOKU: { label: '🔢 Mini sudoku', color: '#7c3aed' },
    LABERINTO: { label: '🌀 Laberinto', color: '#0d9488' },
    INTRUSO: { label: '🙃 El intruso', color: '#0d9488' },
    SERIE: { label: '➡️ ¿Qué sigue?', color: '#0d9488' },
    CONTAR: { label: '👀 ¿Cuántos hay?', color: '#0d9488' },
    DIFERENCIAS: { label: '🔍 Diferencias', color: '#0d9488' },
    TAMANO: { label: '📏 Del más pequeño al más grande', color: '#0d9488' },
    PAREJAS: { label: '🔗 Parejas y sombras', color: '#0d9488' },
    SOPA: { label: '🔤 Sopa de letras', color: '#c2410c' },
    MENSAJE: { label: '🔐 Mensaje secreto', color: '#c2410c' },
    PIRAMIDE: { label: '🔺 Pirámide de sumas', color: '#c2410c' },
    REVUELTAS: { label: '🔀 Letras revueltas', color: '#c2410c' },
};

const TITULOS = {
    DESCARTE: 'Resuelve el caso: lee cada pista y tacha lo que no puede ser.',
    ORDEN: 'Resuelve el caso: usa las pistas para descubrir el orden.',
    RELACIONA: 'Resuelve el caso: marca ✗ si no puede ser y ● si es seguro.',
    SUDOKU: 'Completa el sudoku: sin repetir en ninguna fila, columna ni zona de borde grueso.',
    LABERINTO: 'Encuentra el camino de la salida a la meta.',
    INTRUSO: 'Rodea el que es diferente en cada fila.',
    SERIE: 'Descubre qué viene después y rodéalo.',
    CONTAR: 'Busca el dibujo del modelo, rodéalo cada vez que aparezca y cuenta cuántos hay.',
    DIFERENCIAS: 'Compara los dos cuadros y rodea en el segundo lo que ha cambiado.',
    TAMANO: 'Escribe 1, 2, 3… del más pequeño al más grande.',
    PAREJAS: 'Une cada dibujo con su pareja.',
    SOPA: 'Encuentra las palabras escondidas en la sopa de letras.',
    MENSAJE: 'Usa la clave: cambia cada número por su letra y descubre el mensaje.',
    PIRAMIDE: 'Cada casilla es la suma de las dos que tiene debajo. Completa la pirámide.',
    REVUELTAS: 'Ordena las letras y escribe la palabra.',
};

const CASOS = ['DESCARTE', 'ORDEN', 'RELACIONA'];

const generarApartados = (ej, n, existentes = []) => {
    const gen = GENERADORES[ej.tipo] || GENERADORES.DESCARTE;
    const nivel = ej.nivel || 2;
    const tema = ej.catProb || 'navidad';
    const out = [];
    const huella = (ap) => JSON.stringify(ap);
    const vistos = new Set(existentes.map(huella));
    for (let i = 0; i < n; i++) {
        let ap = null;
        for (let k = 0; k < 6; k++) {
            ap = gen(nivel, tema);
            if (ap && !vistos.has(huella(ap))) break;
        }
        if (ap) { vistos.add(huella(ap)); out.push(ap); }
    }
    return out;
};

const MAX = {
    DESCARTE: [2, 2, 1], ORDEN: [3, 2, 2], RELACIONA: [2, 2, 1], SUDOKU: [4, 4, 2], LABERINTO: [2, 2, 1],
    INTRUSO: [6, 6, 8], SERIE: [5, 5, 6], CONTAR: [2, 2, 1], DIFERENCIAS: [2, 2, 2], TAMANO: [5, 5, 5],
    PAREJAS: [2, 2, 1], SOPA: [2, 1, 1], MENSAJE: [4, 4, 3], PIRAMIDE: [6, 4, 4], REVUELTAS: [8, 10, 12],
};
const COLS = {
    SUDOKU: [2, 2, 2], LABERINTO: [2, 1, 1], PAREJAS: [2, 2, 1], PIRAMIDE: [3, 2, 2], REVUELTAS: [2, 2, 2], SOPA: [2, 1, 1],
};

/* ─── Piezas comunes ──────────────────────────────────────────────────────── */

const Seccion = ({ children }) => (
    <div style={{ fontWeight: 900, color: MORADO, fontSize: '0.85em', margin: '0.7em 0 0.3em', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{children}</div>
);

const Caja = ({ children, w = '2em', h = '2em', sol = false, style }) => (
    <div style={{
        width: w, height: h, border: `0.09em solid ${TINTA}`, borderRadius: '0.25em', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 800, background: sol ? SOL_BG : 'white', color: sol ? VERDE : TINTA, flexShrink: 0, boxSizing: 'border-box', ...style,
    }}>{children}</div>
);

// Cabecera de los casos: dibujos del tema, lugar, título y planteamiento
const CabeceraCaso = ({ ap }) => {
    const dib = [...new Set(ap.items || ap.cats?.[0]?.items || ap.filas?.map((f) => f.obj) || [])].slice(0, 3);
    return (
        <div style={{ display: 'flex', gap: '0.8em', alignItems: 'stretch', marginBottom: '0.4em' }}>
            <div style={{ border: `0.1em solid ${TINTA}`, borderRadius: '0.6em', padding: '0.4em', display: 'flex', alignItems: 'center', gap: '0.15em', background: '#faf5ff' }}>
                <span style={{ fontSize: '1.7em' }}>🔎</span>
                {dib.map((d, i) => <Dibujo key={i} id={d} size="2.4em" />)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: '0.4em', flexWrap: 'wrap', fontSize: '0.68em', fontWeight: 900 }}>
                    <span style={{ border: `0.12em solid ${TINTA}`, borderRadius: '1em', padding: '0.1em 0.7em' }}>CASO</span>
                    <span style={{ border: `0.12em solid ${TINTA}`, borderRadius: '1em', padding: '0.1em 0.7em' }}>{ap.lugar}</span>
                </div>
                <div style={{ fontWeight: 900, fontSize: '1.15em', margin: '0.15em 0' }}>{ap.titulo}</div>
                <div style={{ fontSize: '0.82em', lineHeight: 1.35 }}>{ap.texto}</div>
            </div>
        </div>
    );
};

const Pistas = ({ pistas }) => (
    <ol style={{ margin: 0, paddingLeft: '1.5em', fontSize: '0.85em', lineHeight: 1.5 }}>
        {pistas.map((p, i) => (
            <li key={i} style={{ fontWeight: 600 }}>
                {typeof p === 'string' ? p : <>
                    {p.txt}
                    {p.ic && <Dibujo id={p.ic} size="1.5em" style={{ marginLeft: '0.3em' }} />}
                    {p.tr && <Trama id={p.tr} size="1.2em" style={{ marginLeft: '0.3em' }} />}
                </>}
            </li>
        ))}
    </ol>
);

const tdS = { border: `0.07em solid ${TINTA}`, padding: '0.2em 0.35em', textAlign: 'center', fontSize: '0.8em' };
const thS = { ...tdS, background: '#ede9fe', fontWeight: 900 };

/* ─── Modo interactivo (pizarra) ──────────────────────────────────────────────
   Cada vista sirve para tres cosas: hoja del alumno, hoja de soluciones (sol) y
   pizarra interactiva (ui = { st, set, mal }): st es lo que ha hecho la clase,
   set(cambios | st => cambios) lo actualiza y mal son las piezas a revisar. */

const tocable = (ui, onClick) => (ui ? { onClick, style: { cursor: 'pointer' } } : {});
const alternar = (arr = [], x) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);
const Hueco = ({ value, onChange, mal, w = '100%', num = false }) => (
    <input value={value || ''} inputMode={num ? 'numeric' : 'text'} maxLength={num ? 4 : 1}
        onChange={(e) => onChange(num ? e.target.value.replace(/[^\d]/g, '') : e.target.value.toUpperCase().slice(-1))}
        style={{ width: w, height: '100%', border: 'none', outline: 'none', textAlign: 'center', font: 'inherit', fontWeight: 900, background: 'transparent', color: mal ? ROJO : '#1d4ed8', padding: 0, minWidth: 0 }} />
);
const MAL_BORDE = `0.14em solid ${ROJO}`;

/* ─── 1. Caso: ¿cuál es? ──────────────────────────────────────────────────── */

const VistaDescarte = ({ ap, sol, ui }) => {
    const tach = ui?.st.tach || [];
    const quedan = ap.filas.filter((f) => !tach.includes(f.l));
    return (
        <div>
            <CabeceraCaso ap={ap} />
            <Seccion>1. Revisa la lista{ui ? ' (toca una fila para tacharla)' : ''}</Seccion>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead><tr>
                    <th style={thS}>{ap.fila}</th>
                    {ap.attrs.map((a) => <th key={a} style={thS}>{ap.nomAttr[a]}</th>)}
                </tr></thead>
                <tbody>
                    {ap.filas.map((f) => {
                        const ok = sol && f.l === ap.sol;
                        const tachada = sol ? !ok : tach.includes(f.l);
                        const t = tocable(ui, () => ui.set({ tach: alternar(tach, f.l) }));
                        return (
                            <tr key={f.l} onClick={t.onClick} style={{ ...t.style, background: ok ? SOL_BG : 'white', opacity: tachada ? 0.45 : 1 }}>
                                <td style={{ ...tdS, fontWeight: 900 }}>{tachada && ui ? '✗ ' : ''}{f.l}</td>
                                {ap.attrs.map((a) => (
                                    <td key={a} style={{ ...tdS, textDecoration: tachada ? 'line-through' : 'none' }}>
                                        {a === 'obj' && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}><Dibujo id={f.obj} size={ap.nivel === 1 ? '2.6em' : '1.7em'} />{ap.nivel > 1 && nombreDe(f.obj)}</span>}
                                        {a === 'trama' && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}><Trama id={f.trama} size={ap.nivel === 1 ? '2.2em' : '1.4em'} />{ap.nivel > 1 && f.trama}</span>}
                                        {a === 'color' && f.color}
                                        {a === 'num' && <b>{f.num}</b>}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <Seccion>2. Lee las pistas</Seccion>
            <Pistas pistas={ap.pistas} />
            {!ui && <>
                <Seccion>3. ¿Qué tachas con cada pista?</Seccion>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                    <thead><tr>{ap.pistas.map((_, i) => <th key={i} style={thS}>Pista {i + 1}</th>)}</tr></thead>
                    <tbody><tr>{ap.pistas.map((p, i) => <td key={i} style={{ ...tdS, height: '1.8em', color: VERDE, fontWeight: 800 }}>{sol ? p.elim : ''}</td>)}</tr></tbody>
                </table>
            </>}
            <div style={{ marginTop: '0.6em', fontWeight: 800, fontSize: '0.9em', display: 'flex', alignItems: 'center', gap: '0.5em' }}>
                Solución del caso:
                {sol
                    ? <span style={{ color: VERDE, display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}>{ap.respuesta} <Dibujo id={ap.filas.find((f) => f.l === ap.sol)?.obj} size="1.6em" /></span>
                    : ui && quedan.length === 1
                        ? <span style={{ color: '#1d4ed8' }}>{ap.fila} {quedan[0].l}</span>
                        : <span style={{ flex: 1, borderBottom: `0.08em solid ${TINTA}`, height: '1.2em' }} />}
            </div>
        </div>
    );
};

/* ─── 2. Caso: ¿en qué orden? ─────────────────────────────────────────────── */

const VistaOrden = ({ ap, sol, ui }) => {
    const N = ap.items.length;
    const slots = ui?.st.slots || Array(N).fill(null);
    const poner = (id) => {
        if (slots.includes(id)) return;
        const k = slots.indexOf(null);
        if (k < 0) return;
        const s = [...slots]; s[k] = id; ui.set({ slots: s });
    };
    const quitar = (k) => { const s = [...slots]; s[k] = null; ui.set({ slots: s }); };
    return (
        <div>
            <CabeceraCaso ap={ap} />
            <Seccion>1. Mira lo que hay que ordenar{ui ? ' (tócalo para colocarlo)' : ap.nivel === 1 && !sol ? ' (✂️ puedes recortarlo)' : ''}</Seccion>
            <div style={{ display: 'flex', gap: '0.5em', flexWrap: 'wrap' }}>
                {ap.items.map((id) => {
                    const t = tocable(ui, () => poner(id));
                    return (
                        <div key={id} onClick={t.onClick} style={{ ...t.style, opacity: slots.includes(id) ? 0.3 : 1, border: `0.08em ${ap.nivel === 1 ? 'dashed' : 'solid'} ${TINTA}`, borderRadius: '0.4em', padding: '0.25em 0.4em', textAlign: 'center', minWidth: '4.2em' }}>
                            <Dibujo id={id} size={ap.nivel === 1 ? '3em' : '2.2em'} />
                            <div style={{ fontSize: '0.7em', fontWeight: 700 }}>{nombreDe(id)}</div>
                        </div>
                    );
                })}
            </div>
            <Seccion>2. Lee las pistas</Seccion>
            <Pistas pistas={ap.pistas} />
            <Seccion>3. Escribe o dibuja el orden</Seccion>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))`, gap: '0.4em' }}>
                {ap.sol.map((id, k) => {
                    const puesto = sol ? id : slots[k];
                    const t = tocable(ui && slots[k], () => quitar(k));
                    return (
                        <div key={k} style={{ textAlign: 'center' }} onClick={t.onClick}>
                            <div style={{ fontSize: '0.72em', fontWeight: 900, marginBottom: '0.15em' }}>{k + 1}.º</div>
                            <Caja w="100%" h={ap.nivel === 1 ? '4.2em' : '3.4em'} sol={sol} style={{ ...t.style, ...((ui?.mal.includes(k)) ? { border: MAL_BORDE } : {}) }}>
                                {puesto && <div style={{ textAlign: 'center' }}><Dibujo id={puesto} size="2.2em" /><div style={{ fontSize: '0.62em' }}>{nombreDe(puesto)}</div></div>}
                            </Caja>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ─── 3. Caso: ¿quién tiene qué? ──────────────────────────────────────────── */

const marcasRelaciona = (st, k, i, N) => [...Array(N).keys()].filter((v) => st?.m?.[`${k}-${i}-${v}`] === 'o');

const VistaRelaciona = ({ ap, sol, ui }) => {
    const celda = { ...tdS, width: '2.2em', height: '2.2em', fontSize: '1em', fontWeight: 900 };
    const N = ap.nombres.length;
    const m = ui?.st.m || {};
    const ciclo = (key) => ui.set({ m: { ...m, [key]: m[key] === 'x' ? 'o' : m[key] === 'o' ? undefined : 'x' } });
    return (
        <div>
            <CabeceraCaso ap={ap} />
            <Seccion>1. Lee las pistas</Seccion>
            <Pistas pistas={ap.pistas} />
            <Seccion>2. Rejilla de pistas (✗ no puede ser · ● seguro){ui ? ' — toca una casilla: ✗ → ● → vacía' : ''}</Seccion>
            <div style={{ display: 'flex', gap: '1em', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {ap.cats.map((c, k) => (
                    <table key={k} style={{ borderCollapse: 'collapse' }}>
                        <thead><tr>
                            <th style={thS}>Nombre</th>
                            {c.items.map((it) => (
                                <th key={it} style={{ ...thS, padding: '0.15em' }}>
                                    {c.dib ? <><Dibujo id={it} size="1.9em" /><div style={{ fontSize: '0.75em' }}>{nombreDe(it)}</div></> : it}
                                </th>
                            ))}
                        </tr></thead>
                        <tbody>
                            {ap.nombres.map((nom, i) => (
                                <tr key={nom}>
                                    <td style={{ ...thS, textAlign: 'left', color: ui?.mal.includes(`${k}-${i}`) ? ROJO : undefined }}>{nom}</td>
                                    {c.items.map((_, v) => {
                                        const key = `${k}-${i}-${v}`;
                                        const t = tocable(ui, () => ciclo(key));
                                        const marca = sol ? (c.sol[i] === v ? 'o' : 'x') : m[key];
                                        return (
                                            <td key={v} onClick={t.onClick} style={{ ...celda, ...t.style, color: marca === 'o' ? (sol ? VERDE : '#1d4ed8') : '#9ca3af', background: sol && c.sol[i] === v ? SOL_BG : 'white' }}>
                                                {marca === 'o' ? '●' : marca === 'x' ? '✗' : ''}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ))}
            </div>
            <Seccion>3. Escribe la solución</Seccion>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead><tr><th style={thS}>Nombre</th>{ap.cats.map((c, k) => <th key={k} style={thS}>{c.nom}</th>)}</tr></thead>
                <tbody>
                    {ap.nombres.map((nom, i) => (
                        <tr key={nom}>
                            <td style={{ ...tdS, fontWeight: 800, textAlign: 'left' }}>{nom}</td>
                            {ap.cats.map((c, k) => {
                                const os = ui ? marcasRelaciona(ui.st, k, i, N) : [];
                                const v = sol ? c.sol[i] : os.length === 1 ? os[0] : null;
                                return (
                                    <td key={k} style={{ ...tdS, height: '1.9em', background: sol ? SOL_BG : 'white', color: sol ? VERDE : '#1d4ed8', fontWeight: 800 }}>
                                        {v !== null && (c.dib
                                            ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3em' }}><Dibujo id={c.items[v]} size="1.5em" />{nombreDe(c.items[v])}</span>
                                            : c.items[v])}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

/* ─── 4. Mini sudoku ──────────────────────────────────────────────────────── */

const FILAS_SUDOKU = 'ABCDEF';
const VistaSudoku = ({ ap, sol, ui }) => {
    const { n, br, bc } = ap;
    const valor = (v) => (ap.dib ? <Dibujo id={ap.dib[v - 1]} size="1.9em" /> : v);
    const lado = ap.dib ? '2.6em' : '2em';
    const nombreClave = `${FILAS_SUDOKU[Math.floor(ap.clave / n)]}${(ap.clave % n) + 1}`;
    const vClave = +ap.sol[ap.clave];
    const grueso = '0.2em solid ' + TINTA, fino = '0.05em solid #94a3b8';
    const vals = ui?.st.v || {};
    const sel = ui?.st.sel;
    const escribir = (v) => { if (sel === undefined || sel === null) return; const nv = { ...vals }; if (v) nv[sel] = v; else delete nv[sel]; ui.set({ v: nv }); };
    const clave = sol ? vClave : vals[ap.clave];
    return (
        <div>
            {ap.dib && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3em', fontSize: '0.8em', fontWeight: 800, marginBottom: '0.3em' }}>
                    Usa estos dibujos: {ap.dib.map((d) => <Dibujo key={d} id={d} size="2em" />)}
                </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: `1.2em repeat(${n}, ${lado})`, alignItems: 'center', justifyContent: 'start' }}>
                <span />
                {Array.from({ length: n }, (_, c) => <span key={c} style={{ textAlign: 'center', fontSize: '0.7em', fontWeight: 900 }}>{c + 1}</span>)}
                {Array.from({ length: n }, (_, r) => (
                    <React.Fragment key={r}>
                        <span style={{ fontSize: '0.7em', fontWeight: 900 }}>{FILAS_SUDOKU[r]}</span>
                        {Array.from({ length: n }, (_, c) => {
                            const i = r * n + c;
                            const dada = ap.dadas[i] === '1';
                            const t = tocable(ui && !dada, () => ui.set({ sel: i }));
                            const v = dada || sol ? +ap.sol[i] : vals[i];
                            const mal = ui?.mal.includes(i);
                            return (
                                <div key={c} onClick={t.onClick} style={{
                                    ...t.style, width: lado, height: lado, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    borderTop: r % br === 0 ? grueso : fino, borderLeft: c % bc === 0 ? grueso : fino,
                                    borderBottom: r === n - 1 ? grueso : 'none', borderRight: c === n - 1 ? grueso : 'none',
                                    fontWeight: 900, fontSize: '1.05em', outline: sel === i ? '0.15em solid #2563eb' : mal ? `0.15em solid ${ROJO}` : 'none', outlineOffset: '-0.2em',
                                    background: sel === i ? '#dbeafe' : i === ap.clave ? '#fef9c3' : sol && !dada ? SOL_BG : 'white',
                                    color: dada ? TINTA : sol ? VERDE : mal ? ROJO : '#1d4ed8',
                                }}>
                                    {v ? valor(v) : ''}
                                </div>
                            );
                        })}
                    </React.Fragment>
                ))}
            </div>
            {ui && (
                <div style={{ display: 'flex', gap: '0.3em', flexWrap: 'wrap', marginTop: '0.5em', alignItems: 'center' }}>
                    {Array.from({ length: n }, (_, k) => (
                        <button key={k} onClick={() => escribir(k + 1)} disabled={sel === undefined || sel === null}
                            style={{ minWidth: '2.4em', height: '2.4em', borderRadius: '0.5em', border: '0.1em solid #2563eb', background: 'white', font: 'inherit', fontWeight: 900, cursor: 'pointer', color: '#1d4ed8' }}>
                            {ap.dib ? <Dibujo id={ap.dib[k]} size="1.8em" /> : k + 1}
                        </button>
                    ))}
                    <button onClick={() => escribir(0)} style={{ height: '2.4em', borderRadius: '0.5em', border: '0.1em solid #94a3b8', background: 'white', font: 'inherit', cursor: 'pointer', padding: '0 0.6em' }}>⌫</button>
                    <span style={{ fontSize: '0.7em', color: '#64748b' }}>Toca una casilla y elige.</span>
                </div>
            )}
            <div style={{ marginTop: '0.4em', fontSize: '0.82em', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4em' }}>
                ¿Qué hay en la casilla amarilla {nombreClave}?
                {clave ? <span style={{ color: sol ? VERDE : '#1d4ed8' }}>{ap.dib ? <Dibujo id={ap.dib[clave - 1]} size="1.6em" /> : clave}</span>
                    : <span style={{ display: 'inline-block', width: '3em', borderBottom: `0.08em solid ${TINTA}`, height: '1.2em' }} />}
            </div>
        </div>
    );
};

/* ─── 5. Laberinto ────────────────────────────────────────────────────────── */

const VistaLaberinto = ({ ap, sol, ui }) => {
    const { n } = ap;
    const L = 10, W = n * L;
    const modo = useRef(null); // pintar | borrar mientras se arrastra
    const lineas = [];
    for (let i = 0; i < n * n; i++) {
        const r = Math.floor(i / n), c = i % n, m = +ap.muros[i];
        if (m & 1 && c < n - 1) lineas.push(`M${(c + 1) * L} ${r * L}V${(r + 1) * L}`);
        if (m & 2 && r < n - 1) lineas.push(`M${c * L} ${(r + 1) * L}H${(c + 1) * L}`);
    }
    const centro = (i) => `${(i % n) * L + L / 2},${Math.floor(i / n) * L + L / 2}`;
    // En la pizarra, que quepa entero en la pantalla (alto visible menos título y botones)
    const ancho = ui ? `min(${['20em', '26em', '32em'][ap.nivel - 1]}, calc(100vh - 260px))` : ['15em', '19em', '24em'][ap.nivel - 1];
    const pintadas = ui?.st.p || [];
    const celdaDe = (e) => {
        const rc = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rc.left) / rc.width) * (W + 4) - 2, y = ((e.clientY - rc.top) / rc.height) * (W + 4) - 2;
        const c = Math.floor(x / L), r = Math.floor(y / L);
        return r >= 0 && r < n && c >= 0 && c < n ? r * n + c : null;
    };
    const aplicar = (i) => {
        if (i === null) return;
        ui.set((st) => {
            const p = st.p || [];
            if (modo.current === 'pintar' && !p.includes(i)) return { p: [...p, i] };
            if (modo.current === 'borrar' && p.includes(i)) return { p: p.filter((x) => x !== i) };
            return {};
        });
    };
    const eventos = ui ? {
        onPointerDown: (e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ } const i = celdaDe(e); if (i === null) return; modo.current = pintadas.includes(i) ? 'borrar' : 'pintar'; aplicar(i); },
        onPointerMove: (e) => { if (modo.current) aplicar(celdaDe(e)); },
        onPointerUp: () => { modo.current = null; },
        onPointerCancel: () => { modo.current = null; },
    } : {};
    return (
        <div>
            <div style={{ fontSize: '0.82em', fontWeight: 700, marginBottom: '0.3em' }}>{ap.texto}{ui ? ' Arrastra el dedo o el ratón para pintar el camino.' : ''}</div>
            <svg viewBox={`-2 -2 ${W + 4} ${W + 4}`} {...eventos} style={{ width: ancho, maxWidth: '100%', display: 'block', margin: '0 auto', touchAction: ui ? 'none' : undefined, cursor: ui ? 'crosshair' : undefined }}>
                {pintadas.map((i) => <rect key={i} x={(i % n) * L + 1} y={Math.floor(i / n) * L + 1} width={L - 2} height={L - 2} rx="2" fill="#93c5fd" />)}
                {sol && <polyline points={ap.camino.map(centro).join(' ')} fill="none" stroke="#22c55e" strokeWidth={L * 0.35} strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />}
                <path d={lineas.join('')} stroke={TINTA} strokeWidth={n > 8 ? 0.9 : 1.2} strokeLinecap="round" fill="none" />
                {/* Borde con la entrada (arriba a la izquierda) y la salida (abajo a la derecha) */}
                <path d={`M${L} 0H${W}V${W} M${W - L} ${W}H0V0`} stroke={TINTA} strokeWidth={n > 8 ? 1.4 : 1.8} fill="none" strokeLinecap="round" />
                <DibujoSvg id={ap.de} x={L * 0.08} y={L * 0.08} s={L * 0.84} />
                <DibujoSvg id={ap.a} x={W - L * 0.92} y={W - L * 0.92} s={L * 0.84} />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7em', fontWeight: 900, maxWidth: ancho, margin: '0.2em auto 0' }}>
                <span>SALIDA ↖</span><span>META ↘</span>
            </div>
        </div>
    );
};

/* ─── 6. El intruso ───────────────────────────────────────────────────────── */

const Rodeado = ({ on, color = ROJO, children, style, onClick }) => (
    <div onClick={onClick} style={{ border: `0.13em solid ${on ? color : 'transparent'}`, borderRadius: '50%', padding: '0.15em', display: 'inline-flex', justifySelf: 'center', alignItems: 'center', justifyContent: 'center', cursor: onClick ? 'pointer' : undefined, ...style }}>{children}</div>
);
const AZUL = '#2563eb';

const VistaIntruso = ({ ap, sol, ui }) => (
    <div>
        <div style={{ display: 'flex', gap: '0.5em', alignItems: 'center', flexWrap: 'wrap' }}>
            {ap.items.map((it, i) => (
                <Rodeado key={i} on={sol ? i === ap.sol : ui?.st.sel === i} color={sol ? ROJO : AZUL} onClick={ui ? () => ui.set({ sel: i }) : undefined}
                    style={{ borderRadius: ap.palabras ? '1em' : '50%' }}>
                    {ap.palabras
                        ? <span style={{ border: `0.07em solid ${TINTA}`, borderRadius: '0.4em', padding: '0.25em 0.6em', fontWeight: 700, fontSize: '0.95em' }}>{it}</span>
                        : <Dibujo id={it} size={ap.nivel === 1 ? '3.4em' : '2.8em'} />}
                </Rodeado>
            ))}
        </div>
        {sol && <div style={{ fontSize: '0.75em', color: VERDE, fontWeight: 800, marginTop: '0.2em' }}>{ap.motivo}</div>}
    </div>
);

/* ─── 7. ¿Qué sigue? ──────────────────────────────────────────────────────── */

const VistaSerie = ({ ap, sol, ui }) => {
    const tam = ap.nivel === 1 ? '2.6em' : '2.1em';
    const elegido = sol ? ap.sol : ui?.st.sel;
    return (
        <div>
            <div style={{ display: 'flex', gap: '0.3em', alignItems: 'center', flexWrap: 'wrap' }}>
                {ap.items.map((it, i) => (ap.num
                    ? <Caja key={i} w="2.6em" h="2.2em">{it}</Caja>
                    : <Dibujo key={i} id={it} size={tam} />))}
                <Caja w={ap.num ? '2.6em' : `calc(${tam} + 0.4em)`} h={ap.num ? '2.2em' : `calc(${tam} + 0.4em)`} sol={sol} style={{ borderWidth: '0.14em', ...((ui?.mal.length) ? { border: MAL_BORDE } : {}) }}>
                    {ap.num
                        ? (sol ? ap.sol : ui ? <Hueco num value={ui.st.txt} onChange={(v) => ui.set({ txt: v })} mal={ui.mal.length > 0} /> : <span style={{ fontSize: '1.3em' }}>?</span>)
                        : (elegido ? <Dibujo id={elegido} size={tam} /> : <span style={{ fontSize: '1.3em' }}>?</span>)}
                </Caja>
            </div>
            {!ap.num && (
                <div style={{ display: 'flex', gap: '0.6em', alignItems: 'center', marginTop: '0.3em', fontSize: '0.8em', fontWeight: 800 }}>
                    Elige:
                    {ap.opciones.map((o) => (
                        <Rodeado key={o} on={sol ? o === ap.sol : ui?.st.sel === o} color={sol ? ROJO : AZUL} onClick={ui ? () => ui.set({ sel: o }) : undefined}>
                            <Dibujo id={o} size="2.2em" />
                        </Rodeado>
                    ))}
                </div>
            )}
            {sol && <div style={{ fontSize: '0.72em', color: VERDE, fontWeight: 800 }}>Regla: {ap.regla}</div>}
        </div>
    );
};

/* ─── 8. ¿Cuántos hay? ────────────────────────────────────────────────────── */

const VistaContar = ({ ap, sol, ui }) => {
    const marc = ui?.st.marc || [];
    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8em', marginBottom: '0.4em', fontWeight: 800, fontSize: '0.9em' }}>
                Busca: <Caja w="3em" h="3em"><Dibujo id={ap.modelo} size="2.5em" /></Caja>
                <span style={{ flex: 1 }} />
                ¿Cuántos hay?
                <Caja w="2.6em" h="2.6em" sol={sol} style={{ fontSize: '1.2em', ...((ui?.mal.includes('num')) ? { border: MAL_BORDE } : {}) }}>
                    {sol ? ap.sol : ui ? <Hueco num value={ui.st.num} onChange={(v) => ui.set({ num: v })} mal={ui.mal.includes('num')} /> : ''}
                </Caja>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ap.n}, 1fr)`, gap: '0.2em', border: `0.08em solid ${TINTA}`, borderRadius: '0.5em', padding: '0.4em' }}>
                {ap.celdas.map((id, i) => (
                    <Rodeado key={i} on={sol ? id === ap.modelo : marc.includes(i)} color={sol ? ROJO : ui?.mal.includes(i) ? ROJO : AZUL}
                        onClick={ui ? () => ui.set({ marc: alternar(marc, i) }) : undefined}>
                        <Dibujo id={id} size={['3.2em', '2.7em', '2.3em'][ap.nivel - 1]} />
                    </Rodeado>
                ))}
            </div>
        </div>
    );
};

/* ─── 9. Diferencias ──────────────────────────────────────────────────────── */

const VistaDiferencias = ({ ap, sol, ui }) => {
    const marc = ui?.st.marc || [];
    const cuadro = (arr, activo, nombre) => (
        <div>
            <div style={{ fontSize: '0.72em', fontWeight: 900, marginBottom: '0.2em' }}>{nombre}</div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ap.c}, 1fr)`, gap: '0.15em', border: `0.1em solid ${TINTA}`, borderRadius: '0.5em', padding: '0.35em' }}>
                {arr.map((id, i) => (
                    <Rodeado key={i} on={activo && (sol ? ap.dif.includes(i) : marc.includes(i))} color={sol || ui?.mal.includes(i) ? ROJO : AZUL}
                        onClick={activo && ui ? () => ui.set({ marc: alternar(marc, i) }) : undefined}>
                        <Dibujo id={id} size={ui ? '3em' : '2.4em'} />
                    </Rodeado>
                ))}
            </div>
        </div>
    );
    return (
        <div>
            <div style={{ fontSize: '0.8em', fontWeight: 800, marginBottom: '0.3em' }}>Hay {ap.dif.length} diferencias.{ui ? ' Tócalas en el cuadro 2.' : ''}</div>
            <div style={{ display: 'flex', gap: '1.2em', flexWrap: 'wrap', justifyContent: 'center' }}>
                {cuadro(ap.a, false, 'CUADRO 1')}
                {cuadro(ap.b, true, 'CUADRO 2')}
            </div>
        </div>
    );
};

/* ─── 10. Del más pequeño al más grande ───────────────────────────────────── */

const VistaTamano = ({ ap, sol, ui }) => {
    const nums = ui?.st.nums || [];
    const tocar = (i) => {
        const nv = [...nums];
        if (nv[i]) nv[i] = null; else nv[i] = Math.max(0, ...nums.filter(Boolean)) + 1;
        ui.set({ nums: nv });
    };
    return (
        <div style={{ display: 'flex', gap: '0.8em', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            {ap.escalas.map((e, i) => {
                const t = tocable(ui, () => tocar(i));
                return (
                    <div key={i} onClick={t.onClick} style={{ ...t.style, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25em' }}>
                        <Dibujo id={ap.id} size={`${(4.4 * e).toFixed(2)}em`} />
                        <Caja w="1.9em" h="1.9em" sol={sol} style={{ ...((ui?.mal.includes(i)) ? { border: MAL_BORDE } : {}), color: sol ? VERDE : '#1d4ed8' }}>{sol ? ap.sol[i] : nums[i] || ''}</Caja>
                    </div>
                );
            })}
        </div>
    );
};

/* ─── 11. Parejas y sombras ───────────────────────────────────────────────── */

const VistaParejas = ({ ap, sol, ui }) => {
    const LET = 'ABCDEF';
    const pares = ui?.st.pares || {};
    const sel = ui?.st.sel;
    const punto = <span style={{ width: '0.55em', height: '0.55em', borderRadius: '50%', background: TINTA, display: 'inline-block' }} />;
    const unir = (j) => {
        if (sel === undefined || sel === null) return;
        const np = Object.fromEntries(Object.entries(pares).filter(([, v]) => v !== j));
        np[sel] = j;
        ui.set({ pares: np, sel: null });
    };
    return (
        <div>
            {ap.sombra && <div style={{ fontSize: '0.75em', fontWeight: 800, marginBottom: '0.3em' }}>Une cada dibujo con su sombra.</div>}
            {ui && <div style={{ fontSize: '0.7em', color: '#64748b', marginBottom: '0.3em' }}>Toca un dibujo de la izquierda y después su pareja.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 3em 1fr', rowGap: '0.35em', alignItems: 'center' }}>
                {ap.izq.map((id, i) => {
                    const ti = tocable(ui, () => ui.set({ sel: i }));
                    const td = tocable(ui, () => unir(i));
                    const flecha = sol ? `→ ${LET[ap.der.indexOf(id)]}` : pares[i] !== undefined ? `→ ${LET[pares[i]]}` : '';
                    return (
                        <React.Fragment key={i}>
                            <div onClick={ti.onClick} style={{ ...ti.style, display: 'flex', alignItems: 'center', gap: '0.4em', justifyContent: 'flex-end', background: sel === i ? '#dbeafe' : undefined, borderRadius: '0.5em' }}>
                                <b style={{ fontSize: '0.8em' }}>{i + 1}</b><Dibujo id={id} size="2.6em" />{punto}
                            </div>
                            <div style={{ textAlign: 'center', color: sol ? VERDE : ui?.mal.includes(i) ? ROJO : '#1d4ed8', fontWeight: 900, fontSize: '0.85em' }}>{flecha}</div>
                            <div onClick={td.onClick} style={{ ...td.style, display: 'flex', alignItems: 'center', gap: '0.4em' }}>
                                {punto}<Dibujo id={ap.der[i]} size="2.6em" sombra={ap.sombra} /><b style={{ fontSize: '0.8em' }}>{LET[i]}</b>
                            </div>
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
};

/* ─── 12. Sopa de letras ──────────────────────────────────────────────────── */

const celdasPalabra = ({ w, r, c, dr, dc }, n) => [...w].map((_, i) => (r + dr * i) * n + c + dc * i);

const VistaSopa = ({ ap, sol, ui }) => {
    const { n } = ap;
    const enc = ui?.st.enc || [];
    const ini = ui?.st.ini;
    const marcadas = new Set();
    ap.pos.forEach((p) => { if (sol || enc.includes(p.w)) celdasPalabra(p, n).forEach((i) => marcadas.add(i)); });
    const lado = ui ? ['2.6em', '2.2em', '1.9em'][ap.nivel - 1] : ['2em', '1.75em', '1.5em'][ap.nivel - 1];
    const tocar = (i) => {
        if (ini === undefined || ini === null) { ui.set({ ini: i }); return; }
        // ¿De ini a i hay una palabra de la lista (en cualquier sentido)?
        const p = ap.pos.find((q) => {
            const cs = celdasPalabra(q, n);
            return (cs[0] === ini && cs[cs.length - 1] === i) || (cs[0] === i && cs[cs.length - 1] === ini);
        });
        ui.set({ ini: null, enc: p && !enc.includes(p.w) ? [...enc, p.w] : enc });
    };
    return (
        <div style={{ display: 'flex', gap: '1em', flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, ${lado})`, border: `0.1em solid ${TINTA}` }}>
                {[...ap.rejilla].map((ch, i) => {
                    const t = tocable(ui, () => tocar(i));
                    return (
                        <div key={i} onClick={t.onClick} style={{ ...t.style, width: lado, height: lado, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.95em', border: `0.03em solid #cbd5e1`, boxSizing: 'border-box', background: ini === i ? '#fde68a' : marcadas.has(i) ? (sol ? '#bbf7d0' : '#bfdbfe') : 'white' }}>{ch}</div>
                    );
                })}
            </div>
            <div style={{ fontSize: '0.85em', fontWeight: 800, lineHeight: 1.7, minWidth: '7em' }}>
                {ui && <div style={{ fontSize: '0.8em', color: '#64748b', fontWeight: 600, lineHeight: 1.3, marginBottom: '0.3em', maxWidth: '12em' }}>Toca la primera y la última letra de cada palabra.</div>}
                {ap.pos.map((p) => <div key={p.w} style={{ textDecoration: enc.includes(p.w) ? 'line-through' : 'none', color: enc.includes(p.w) ? VERDE : undefined }}>{enc.includes(p.w) ? '☑' : '☐'} {p.w}</div>)}
            </div>
        </div>
    );
};

/* ─── 13. Mensaje secreto ─────────────────────────────────────────────────── */

const VistaMensaje = ({ ap, sol, ui }) => {
    const num = Object.fromEntries(ap.clave.map((k) => [k.l, k.n]));
    const v = ui?.st.v || {};
    return (
        <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em', marginBottom: '0.6em' }}>
                {ap.clave.map((k) => (
                    <div key={k.l} style={{ border: `0.07em solid ${TINTA}`, borderRadius: '0.3em', textAlign: 'center', minWidth: '1.9em' }}>
                        <div style={{ fontWeight: 900, borderBottom: `0.05em solid ${TINTA}`, background: '#f3f4f6' }}>{k.l}</div>
                        <div style={{ fontSize: '0.8em' }}>{k.n}</div>
                    </div>
                ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4em 1.1em' }}>
                {ap.frase.split(' ').map((pal, w) => (
                    <div key={w} style={{ display: 'flex', gap: '0.15em' }}>
                        {[...pal].map((l, i) => {
                            const key = `${w}-${i}`, mal = ui?.mal.includes(key);
                            return (
                                <div key={i} style={{ textAlign: 'center' }}>
                                    <Caja w="1.7em" h="1.9em" sol={sol} style={{ ...((mal) ? { border: MAL_BORDE } : {}) }}>
                                        {sol ? l : ui ? <Hueco value={v[key]} onChange={(x) => ui.set({ v: { ...v, [key]: x } })} mal={mal} /> : ''}
                                    </Caja>
                                    <div style={{ fontSize: '0.7em', fontWeight: 700 }}>{num[l]}</div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ─── 14. Pirámide de sumas ───────────────────────────────────────────────── */

const VistaPiramide = ({ ap, sol, ui }) => {
    const ver = new Set(ap.ver);
    const n = ap.filas[0].length;
    const v = ui?.st.v || {};
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.1em' }}>
            <Dibujo id={ap.id} size="1.9em" />
            {[...ap.filas].reverse().map((fila, k) => {
                const r = n - 1 - k;
                return (
                    <div key={r} style={{ display: 'flex', gap: '0.1em' }}>
                        {fila.map((val, c) => {
                            const key = `${r}-${c}`, visible = ver.has(key), mal = ui?.mal.includes(key);
                            return (
                                <Caja key={c} w="2.4em" h="1.9em" sol={sol && !visible} style={{ background: visible ? '#f3f4f6' : sol ? SOL_BG : 'white', ...((mal) ? { border: MAL_BORDE } : {}) }}>
                                    {visible || sol ? val : ui ? <Hueco num value={v[key]} onChange={(x) => ui.set({ v: { ...v, [key]: x } })} mal={mal} /> : ''}
                                </Caja>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};

/* ─── 15. Letras revueltas ────────────────────────────────────────────────── */

const VistaRevueltas = ({ ap, sol, ui }) => {
    const us = ui?.st.us || [];
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6em', flexWrap: 'wrap' }}>
            {ap.dib && <Dibujo id={ap.dib} size="2.6em" />}
            <div>
                <div style={{ display: 'flex', gap: '0.15em', marginBottom: '0.25em' }}>
                    {[...ap.letras].map((l, i) => {
                        const usada = us.includes(i);
                        const t = tocable(ui && !usada, () => ui.set({ us: [...us, i] }));
                        return <Caja key={i} w="1.6em" h="1.6em" style={{ ...t.style, background: '#f3f4f6', fontSize: '0.95em', opacity: usada ? 0.25 : 1 }}><span onClick={t.onClick} style={{ width: '100%', textAlign: 'center' }}>{l}</span></Caja>;
                    })}
                </div>
                <div style={{ display: 'flex', gap: '0.15em' }}>
                    {[...ap.palabra].map((l, k) => {
                        const t = tocable(ui && us[k] !== undefined, () => ui.set({ us: us.slice(0, k) }));
                        return (
                            <Caja key={k} w="1.6em" h="1.8em" sol={sol} style={{ ...t.style, ...((ui?.mal.length) ? { border: MAL_BORDE } : {}), color: sol ? VERDE : '#1d4ed8' }}>
                                <span onClick={t.onClick} style={{ width: '100%', textAlign: 'center' }}>{sol ? l : us[k] !== undefined ? ap.letras[us[k]] : ''}</span>
                            </Caja>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

/* ─── Comprobar lo que ha hecho la clase en la pizarra ────────────────────── */
// → { ok, msg?, mal: [piezas a marcar en rojo] }
const mismos = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
export const COMPROBAR = {
    DESCARTE: (ap, st) => {
        const t = st.tach || [];
        if (t.includes(ap.sol)) return { ok: false, msg: 'Has tachado justo la que buscamos. Repasa las pistas.', mal: [] };
        if (t.length < ap.filas.length - 1) return { ok: false, msg: 'Todavía quedan filas sin tachar.', mal: [] };
        return { ok: true, msg: `¡Caso resuelto! Es la ${ap.fila.toLowerCase()} ${ap.sol}.`, mal: [] };
    },
    ORDEN: (ap, st) => {
        const s = st.slots || [];
        if (s.filter(Boolean).length < ap.sol.length) return { ok: false, msg: 'Faltan puestos por rellenar.', mal: [] };
        const mal = ap.sol.map((id, k) => (s[k] === id ? -1 : k)).filter((k) => k >= 0);
        return { ok: !mal.length, mal };
    },
    RELACIONA: (ap, st) => {
        const N = ap.nombres.length, mal = [];
        ap.cats.forEach((c, k) => ap.nombres.forEach((_, i) => {
            const os = marcasRelaciona(st, k, i, N);
            if (os.length !== 1 || os[0] !== c.sol[i]) mal.push(`${k}-${i}`);
        }));
        return { ok: !mal.length, msg: mal.length ? 'Revisa las filas en rojo: cada nombre necesita un ● en su sitio.' : undefined, mal };
    },
    SUDOKU: (ap, st) => {
        const v = st.v || {};
        const vacias = [...ap.dadas].map((d, i) => (d === '0' ? i : -1)).filter((i) => i >= 0);
        const mal = vacias.filter((i) => v[i] && v[i] !== +ap.sol[i]);
        if (mal.length) return { ok: false, mal };
        if (vacias.some((i) => !v[i])) return { ok: false, msg: 'Lo que hay está bien, pero faltan casillas.', mal: [] };
        return { ok: true, mal: [] };
    },
    LABERINTO: (ap, st) => {
        const p = st.p || [];
        if (mismos(p, ap.camino)) return { ok: true, mal: [] };
        return { ok: false, msg: p.length ? 'El camino no llega a la meta o se sale del pasillo.' : 'Pinta el camino arrastrando.', mal: [] };
    },
    INTRUSO: (ap, st) => (st.sel === ap.sol ? { ok: true, msg: `¡Correcto! ${ap.motivo}`, mal: [] } : { ok: false, msg: st.sel === undefined ? 'Toca el que es diferente.' : 'Ese no es. Mira otra vez.', mal: [] }),
    SERIE: (ap, st) => ((ap.num ? +st.txt === ap.sol && st.txt !== '' : st.sel === ap.sol) ? { ok: true, mal: [] } : { ok: false, mal: ['x'] }),
    CONTAR: (ap, st) => {
        const mal = (st.marc || []).filter((i) => ap.celdas[i] !== ap.modelo);
        if (+st.num !== ap.sol || !st.num) mal.push('num');
        return { ok: !mal.length, mal };
    },
    DIFERENCIAS: (ap, st) => {
        const m = st.marc || [];
        const mal = m.filter((i) => !ap.dif.includes(i));
        if (mal.length) return { ok: false, mal };
        const hay = m.length;
        return hay === ap.dif.length ? { ok: true, mal: [] } : { ok: false, msg: `Llevas ${hay} de ${ap.dif.length}.`, mal: [] };
    },
    TAMANO: (ap, st) => {
        const nums = st.nums || [];
        const mal = ap.sol.map((v, i) => (nums[i] === v ? -1 : i)).filter((i) => i >= 0);
        return { ok: !mal.length, mal };
    },
    PAREJAS: (ap, st) => {
        const p = st.pares || {};
        const mal = ap.izq.map((id, i) => (p[i] !== undefined && ap.der[p[i]] === id ? -1 : i)).filter((i) => i >= 0);
        return { ok: !mal.length, mal };
    },
    SOPA: (ap, st) => {
        const e = (st.enc || []).length;
        return e === ap.pos.length ? { ok: true, mal: [] } : { ok: false, msg: `Llevas ${e} de ${ap.pos.length} palabras.`, mal: [] };
    },
    MENSAJE: (ap, st) => {
        const v = st.v || {}, mal = [];
        ap.frase.split(' ').forEach((pal, w) => [...pal].forEach((l, i) => { if (v[`${w}-${i}`] !== l) mal.push(`${w}-${i}`); }));
        return { ok: !mal.length, mal };
    },
    PIRAMIDE: (ap, st) => {
        const ver = new Set(ap.ver), v = st.v || {}, mal = [];
        ap.filas.forEach((fila, r) => fila.forEach((val, c) => { const k = `${r}-${c}`; if (!ver.has(k) && +v[k] !== val) mal.push(k); }));
        return { ok: !mal.length, mal };
    },
    REVUELTAS: (ap, st) => ((st.us || []).map((i) => ap.letras[i]).join('') === ap.palabra ? { ok: true, mal: [] } : { ok: false, mal: ['x'] }),
};

/* ─── Enlace con FichasImprimibles ────────────────────────────────────────── */

const VISTAS = {
    DESCARTE: VistaDescarte, ORDEN: VistaOrden, RELACIONA: VistaRelaciona, SUDOKU: VistaSudoku, LABERINTO: VistaLaberinto,
    INTRUSO: VistaIntruso, SERIE: VistaSerie, CONTAR: VistaContar, DIFERENCIAS: VistaDiferencias, TAMANO: VistaTamano,
    PAREJAS: VistaParejas, SOPA: VistaSopa, MENSAJE: VistaMensaje, PIRAMIDE: VistaPiramide, REVUELTAS: VistaRevueltas,
};

export const Vista = ({ ap, size = '1rem', sol = false, ui = null }) => {
    const V = VISTAS[ap?.k];
    if (!V) return null;
    return <div style={{ fontSize: size, color: TINTA, width: '100%', lineHeight: 1.25 }}><V ap={ap} sol={sol} ui={ui} /></div>;
};

const Enunciado = ({ ap, size }) => <Vista ap={ap} size={size} />;
const Solucion = ({ ap, size }) => <Vista ap={ap} size={size} sol />;

// En el monitor la ficha se rellena (tocando o escribiendo) y se comprueba.
// «Solución» la descubre entera.
const PizarraApartado = ({ ap, size, vis, max, fijar }) => {
    const [mem, setMem] = useState(() => ({ ap, st: {}, res: null }));
    let actual = mem;
    if (mem.ap !== ap) { actual = { ap, st: {}, res: null }; setMem(actual); } // otro apartado: hoja limpia
    const verSol = vis >= max;
    const set = (cambios) => setMem((m) => ({ ...m, res: null, st: { ...m.st, ...(typeof cambios === 'function' ? cambios(m.st) : cambios) } }));
    const comprobar = () => {
        despertarAudio();
        const r = (COMPROBAR[ap.k] || (() => ({ ok: false, mal: [] })))(ap, actual.st);
        if (r.ok) sonidoCorrecto(); else sonidoIncorrecto();
        setMem((m) => ({ ...m, res: r }));
    };
    const res = actual.res;
    const btn = (color, relleno) => ({ padding: '9px 16px', borderRadius: 22, border: `2px solid ${color}`, background: relleno ? color : 'white', color: relleno ? 'white' : color, fontWeight: 800, cursor: 'pointer', fontSize: '0.95rem', touchAction: 'manipulation' });
    return (
        <div>
            <Vista ap={ap} size={size} sol={verSol} ui={verSol ? null : { st: actual.st, set, mal: res && !res.ok ? res.mal || [] : [] }} />
            {res && !verSol && (
                <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 14, fontWeight: 800, background: res.ok ? '#dcfce7' : '#fee2e2', color: res.ok ? VERDE : '#b91c1c' }}>
                    {res.msg || (res.ok ? '¡Correcto! 🎉' : 'Hay algo que revisar (en rojo).')}
                </div>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {!verSol && <button onClick={comprobar} style={btn('#16a34a', true)}>✅ Comprobar</button>}
                {!verSol && <button onClick={() => setMem((m) => ({ ...m, st: {}, res: null }))} style={btn('#64748b')}>↺ Borrar</button>}
                <button onClick={() => fijar(verSol ? 0 : max)} style={btn(MORADO, !verSol)}>{verSol ? '🙈 Ocultar solución' : '👁 Solución'}</button>
            </div>
        </div>
    );
};

export const motorPasatiempos = {
    coleccion: 'fichas_pasatiempos',
    ruta: '/fichas/pasatiempos',
    nombre: 'Misterios y pasatiempos',
    tituloFicha: 'Misterios y pasatiempos',
    emoji: '🔎',
    volver: 'Generar en PDF',
    tipos: TIPOS,
    titulos: TITULOS,
    ejercicioInicial: { tipo: 'DESCARTE', nivel: 2, n: 1 },
    ejercicioNuevo: { tipo: 'LABERINTO', nivel: 2, n: 1 },
    // Etiquetas del selector de nivel (FichasImprimibles): el nivel es el curso
    niveles: [[1, '🧸 Infantil'], [2, '✏️ 1.º-2.º'], [3, '🎒 5.º-6.º']],
    etiquetaNivel: 'Curso:',
    textoOtros: '🎲 Otros nuevos',
    layout: (ej) => ({ cols: (COLS[ej.tipo] || [1, 1, 1])[(ej.nivel || 2) - 1], alto: 0 }),
    maxApartados: (ej) => (MAX[ej.tipo] || [2, 2, 2])[(ej.nivel || 2) - 1],
    generarApartados,
    usaNivel: () => true,
    categorias: () => TEMAS_LISTA,
    esTexto: (ap) => CASOS.includes(ap?.k) || ap?.k === 'MENSAJE' || ap?.k === 'LABERINTO',
    sizeHoja: () => '1rem',
    Enunciado,
    Solucion,
    pasosMax: () => 1,
    PizarraApartado,
};

export default motorPasatiempos;
