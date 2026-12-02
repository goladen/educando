import React from 'react';
import { generarProblema } from '../CalculoMental';
import { generarProblemasNumeros, textoRespuestaNum, leerNumeroEs } from '../generadorProblemasNumeros';
import { generarColumna, construirColumna, claveColumna, resultadoColumna } from '../utils/calculoColumna';
import OperacionColumna from '../components/OperacionColumna';

// ─────────────────────────────────────────────────────────────────────────────
//  Motor de CÁLCULO MENTAL para las fichas imprimibles (ver FichasImprimibles.jsx)
//  Operaciones (naturales, enteros, decimales, combinadas) + problemas de números.
//  Firestore: fichas_calculo · enlace público: /calculo?ficha=ID
// ─────────────────────────────────────────────────────────────────────────────

const ROJO = '#E91E63';

const TIPOS = {
    suma:          { label: '➕ Sumas', color: '#3498db' },
    resta:         { label: '➖ Restas', color: '#e74c3c' },
    mult:          { label: '✖️ Multiplicaciones', color: '#f39c12' },
    div:           { label: '➗ Divisiones exactas', color: '#9b59b6' },
    enteros:       { label: '± Enteros', color: '#c0392b' },
    decimales:     { label: '🔢 Decimales', color: '#16a085' },
    combinadas:    { label: '🧮 Combinadas', color: '#00897b' },
    combEnteros:   { label: '🧮 Combinadas con enteros', color: '#6d4c41' },
    probNaturales: { label: '📖 Problemas · naturales', color: '#2980b9' },
    probEnteros:   { label: '📖 Problemas · enteros', color: '#c0392b' },
    probDecimales: { label: '📖 Problemas · precios', color: '#27ae60' },
};

const TITULOS = {
    suma: 'Calcula las siguientes sumas.',
    resta: 'Calcula las siguientes restas.',
    mult: 'Calcula los siguientes productos.',
    div: 'Calcula las siguientes divisiones.',
    enteros: 'Calcula estas operaciones con números enteros.',
    decimales: 'Calcula estas operaciones con números decimales.',
    combinadas: 'Realiza las siguientes operaciones combinadas.',
    combEnteros: 'Realiza las siguientes operaciones combinadas con números enteros.',
    probNaturales: 'Resuelve los siguientes problemas.',
    probEnteros: 'Resuelve los siguientes problemas con números enteros.',
    probDecimales: 'Resuelve los siguientes problemas.',
};

const CAT_PROB = { probNaturales: 'naturales', probEnteros: 'enteros', probDecimales: 'decimales' };
const esProblema = (tipo) => !!CAT_PROB[tipo];
const esComb = (ap) => ap.tipo === 'combinadas' || ap.tipo === 'combEnteros';

// Operaciones en columna (método clásico): formato elegido con las categorías del ejercicio (catProb)
const OP_COLUMNA = { suma: 'suma', resta: 'resta', mult: 'mult', div: 'div' };
const FORMATOS = {
    suma: [['linea', '➡️ En línea'], ['columna', '🧱 En columna'], ['columnaDec', '🧱 En columna · decimales']],
    resta: [['linea', '➡️ En línea'], ['columna', '🧱 En columna'], ['columnaDec', '🧱 En columna · decimales']],
    mult: [['linea', '➡️ En línea'], ['columna', '🧱 En columna'], ['columnaDecEntero', '🧱 En columna · decimal × entero'], ['columnaDec', '🧱 En columna · decimal × decimal']],
    div: [['linea', '➡️ En línea (exactas)'], ['columna', '🧱 En columna (con resto)'], ['columnaExacta', '🧱 En columna (exactas)'],
        ['columnaDec', '🧱 En columna · dividendo decimal'], ['columnaDecSacar', '🧱 En columna · sacar decimales'], ['columnaDecDivisor', '🧱 En columna · divisor decimal']],
};
// Variante con decimales (multiplicación y división) de cada formato
const TIPOS_DEC = { columnaDec: ['decimal', 'dividendo'], columnaDecEntero: ['entero'], columnaDecSacar: ['sacar'], columnaDecDivisor: ['divisor'] };
const esDec = (ej) => String(ej.catProb || '').startsWith('columnaDec');
const enColumna = (ej) => !!OP_COLUMNA[ej.tipo] && String(ej.catProb || '').startsWith('columna');
const esCol = (ap) => !!ap.columna;
const celdaDe = (size) => Math.round((parseFloat(size) || 1.3) * 16 * 1.15);

// Configuración de generarProblema (CalculoMental) para cada tipo y nivel
const OPS_NO = { suma: false, resta: false, multiplicacion: false, division: false, combinadas: false };
const TODAS = { suma: true, resta: true, multiplicacion: true, division: true, combinadas: false };
const POS = { positivos: true, negativos: false, decimales: false, fracciones: false };
const cfgDe = (tipo, nivel) => {
    const max = [20, 100, 1000][nivel - 1] || 20;
    const comb = { combMax: [3, 4, 6][nivel - 1], combParentesis: nivel > 1, combDivision: true };
    switch (tipo) {
        case 'suma': return { minNum: 1, maxNum: max, tipos: POS, operaciones: { ...OPS_NO, suma: true } };
        case 'resta': return { minNum: 1, maxNum: max, tipos: POS, operaciones: { ...OPS_NO, resta: true } };
        case 'mult': return { minNum: 2, maxNum: [10, 12, 20][nivel - 1], tipos: POS, operaciones: { ...OPS_NO, multiplicacion: true } };
        case 'div': return { minNum: 1, maxNum: [50, 100, 500][nivel - 1], tipos: POS, operaciones: { ...OPS_NO, division: true } };
        case 'enteros': return { minNum: 1, maxNum: [10, 30, 100][nivel - 1], tipos: { ...POS, positivos: false, negativos: true }, operaciones: TODAS };
        case 'decimales': return { minNum: 1, maxNum: [30, 100, 500][nivel - 1], tipos: { ...POS, positivos: false, decimales: true }, operaciones: TODAS };
        case 'combEnteros': return { minNum: 1, maxNum: 20, tipos: { ...POS, negativos: true }, operaciones: { ...OPS_NO, combinadas: true }, ...comb };
        default: return { minNum: 1, maxNum: 20, tipos: POS, operaciones: { ...OPS_NO, combinadas: true }, ...comb };
    }
};

// Formato español: coma decimal y signo «−» (× y ÷ como en el resto de Cálculo Mental)
const fmt = (t) => String(t).replace(/(\d)\.(\d)/g, '$1,$2').replace(/-(\d)/g, '−$1');

const generarApartados = (ej, n, existentes = []) => {
    if (esProblema(ej.tipo)) {
        return generarProblemasNumeros([CAT_PROB[ej.tipo]], n, ej.nivel, existentes.map(a => a.problema))
            .map(p => ({ tipo: ej.tipo, problema: p }));
    }
    if (enColumna(ej)) {
        const opts = { decimales: esDec(ej), exacta: ej.catProb === 'columnaExacta' || esDec(ej), tiposDec: TIPOS_DEC[ej.catProb] };
        const vistos = new Set(existentes.map(a => (a.columna ? claveColumna(a.columna) : a.text)));
        const out = [];
        for (let i = 0; out.length < n && i < n * 40; i++) {
            const d = generarColumna(OP_COLUMNA[ej.tipo], ej.nivel, opts);
            if (vistos.has(claveColumna(d))) continue;
            vistos.add(claveColumna(d));
            out.push({ tipo: ej.tipo, columna: d });
        }
        return out;
    }
    const cfg = cfgDe(ej.tipo, ej.nivel);
    const vistos = new Set(existentes.map(a => a.text));
    const out = [];
    for (let i = 0; out.length < n && i < n * 40; i++) {
        const p = generarProblema(cfg);
        if (vistos.has(p.text)) continue;
        vistos.add(p.text);
        out.push({ tipo: ej.tipo, text: p.text, answer: p.answer, displayAnswer: p.displayAnswer, ...(p.pasos ? { pasos: p.pasos } : {}) });
    }
    return out;
};

// ─── Enunciado / solución ────────────────────────────────────────────────────
const Enunciado = ({ ap, size = '1.4rem', marca }) => {
    // En la pizarra (marca = { vis }) se van rellenando las casillas paso a paso
    if (esCol(ap)) return <OperacionColumna lay={construirColumna(ap.columna)} celda={celdaDe(size)} modo={marca ? 'solucion' : 'vacio'} vis={marca?.vis ?? 0} colorSol={ROJO} />;
    if (esProblema(ap.tipo)) {
        return <p style={{ margin: 0, fontSize: `calc(${size} * 0.62)`, lineHeight: 1.5, color: '#2c3e50', fontWeight: 600 }}>{ap.problema?.texto}</p>;
    }
    return <span style={{ fontSize: `calc(${size} * 0.85)`, fontWeight: 800, color: '#2c3e50', whiteSpace: esComb(ap) ? 'normal' : 'nowrap' }}>{fmt(ap.text)} =</span>;
};

const Solucion = ({ ap }) => {
    if (esCol(ap)) {
        const r = resultadoColumna(ap.columna);
        return (
            <div>
                <OperacionColumna lay={construirColumna(ap.columna)} celda={celdaDe('1.2rem')} modo="solucion" cuadricula={false} />
                {ap.columna.op === 'div' && <div style={{ color: '#c0392b', fontSize: '0.8rem', fontWeight: 800, marginTop: 2 }}>c = {fmt(r.cociente)} · r = {fmt(r.resto)}</div>}
            </div>
        );
    }
    if (esProblema(ap.tipo)) {
        const p = ap.problema;
        return (
            <div style={{ color: '#c0392b', fontSize: '0.82rem', fontWeight: 700, lineHeight: 1.5 }}>
                {p.preguntas.map((q, i) => <div key={i}>• {q.p} → <b>{textoRespuestaNum(q)}</b></div>)}
                <div style={{ color: '#7f8c8d', fontWeight: 600, marginTop: 4 }}>{p.explicacion.join(' · ')}</div>
            </div>
        );
    }
    if (esComb(ap) && ap.pasos) return (
        <div style={{ color: '#c0392b', fontSize: '0.92rem', fontWeight: 700, lineHeight: 1.6 }}>
            {ap.pasos.slice(1).map((p, i) => <div key={i}>= {fmt(p)}</div>)}
        </div>
    );
    return <span style={{ color: '#c0392b', fontSize: '1.1rem', fontWeight: 900 }}>{fmt(ap.displayAnswer)}</span>;
};

// ─── Pizarra ─────────────────────────────────────────────────────────────────
const pasosMax = (ap) => {
    if (esCol(ap)) return construirColumna(ap.columna).pasos; // una columna / fila / cifra del cociente por clic
    if (esProblema(ap.tipo)) return (ap.problema?.preguntas.length || 0) + 1;
    if (esComb(ap) && ap.pasos) return ap.pasos.length - 1; // una línea por clic
    return 1;
};

const RespuestaInline = ({ ap, vis, size }) => (
    !esProblema(ap.tipo) && !esCol(ap) && !(esComb(ap) && ap.pasos) && vis >= 1
        ? <span style={{ fontSize: `calc(${size} * 0.85)`, fontWeight: 900, color: ROJO }}>{fmt(ap.displayAnswer)}</span>
        : null
);

const Revelado = ({ ap, vis, size, zoom }) => {
    if (vis < 1) return null;
    if (esCol(ap)) {
        if (ap.columna.op !== 'div' || vis < construirColumna(ap.columna).pasos) return null;
        const r = resultadoColumna(ap.columna);
        return <div style={{ marginTop: 8, fontSize: `${1.05 * zoom}rem`, fontWeight: 800, color: '#2c3e50' }}>Cociente <span style={{ color: ROJO }}>{fmt(r.cociente)}</span> · Resto <span style={{ color: ROJO }}>{fmt(r.resto)}</span></div>;
    }
    if (esComb(ap) && ap.pasos) return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10, paddingLeft: 10 }}>
            {ap.pasos.slice(1, vis + 1).map((p, i) => (
                <div key={i} style={{ fontSize: `calc(${size} * 0.85)`, fontWeight: 800, color: i === ap.pasos.length - 2 ? ROJO : '#2c3e50' }}>
                    <span style={{ color: '#95a5a6' }}>= </span>{fmt(p)}
                </div>
            ))}
        </div>
    );
    if (!esProblema(ap.tipo)) return null;
    const prob = ap.problema;
    return (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, fontSize: `${1.05 * zoom}rem` }}>
            {prob.preguntas.slice(0, vis).map((q, i) => (
                <div key={i} style={{ fontWeight: 700, color: '#2c3e50' }}>
                    {i + 1}) {q.p} → <span style={{ color: ROJO, fontWeight: 900 }}>{textoRespuestaNum(q)}</span>
                </div>
            ))}
            {vis > prob.preguntas.length && (
                <div style={{ marginTop: 8, background: '#e8f5e9', borderRadius: 12, padding: '10px 12px' }}>
                    <ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.6, fontWeight: 600 }}>
                        {prob.explicacion.map((t, i) => <li key={i}>{t}</li>)}
                    </ol>
                </div>
            )}
        </div>
    );
};

// ─── Comprobación de respuestas en la pizarra («✏️ Responder») ───────────────
const comprobarNumero = (r, tol = 0.005) => (txt) => {
    const v = leerNumeroEs(txt);
    return Number.isNaN(v) ? null : { ok: Math.abs(v - r) < tol };
};
const respuestas = (ap) => {
    if (esProblema(ap.tipo)) {
        return (ap.problema?.preguntas || []).map(q => ({
            etiqueta: q.p, tipo: q.tipo, unidad: q.unidad, opciones: q.opciones, v: q.r,
            comprobar: q.tipo === 'opcion' ? (o) => ({ ok: o === q.r }) : comprobarNumero(q.r),
        }));
    }
    if (esCol(ap)) {
        const r = resultadoColumna(ap.columna);
        if (ap.columna.op === 'div') return [{ etiqueta: 'Cociente', tipo: 'num', v: r.cociente, comprobar: comprobarNumero(r.cociente, 1e-7) }, { etiqueta: 'Resto', tipo: 'num', v: r.resto, comprobar: comprobarNumero(r.resto, 1e-7) }];
        return [{ tipo: 'num', v: r, comprobar: comprobarNumero(r, 1e-7) }];
    }
    return [{ tipo: 'num', v: ap.answer, comprobar: comprobarNumero(ap.answer) }];
};

export const motorCalculo = {
    coleccion: 'fichas_calculo',
    ruta: '/calculo',
    nombre: 'Fichas de cálculo',
    tituloFicha: 'Ficha de cálculo',
    emoji: '🧠',
    volver: 'Cálculo Mental',
    tipos: TIPOS,
    titulos: TITULOS,
    ejercicioInicial: { tipo: 'combinadas', nivel: 2, n: 4 },
    ejercicioNuevo: { tipo: 'probDecimales', nivel: 2, n: 2 },
    layout: (ej) => {
        if (esProblema(ej.tipo)) return { cols: 1, alto: 190 };
        if (enColumna(ej)) {
            if (ej.tipo === 'div') return { cols: ej.nivel === 1 && !esDec(ej) ? 3 : 2, alto: 14 };
            if (ej.tipo === 'mult') return { cols: 3, alto: 14 };
            return { cols: ej.nivel === 3 || esDec(ej) ? 3 : 4, alto: 14 };
        }
        if (ej.tipo === 'combinadas' || ej.tipo === 'combEnteros') return ej.nivel === 3 ? { cols: 1, alto: 150 } : { cols: 2, alto: 130 };
        return { cols: 3, alto: 40 };
    },
    generarApartados,
    maxApartados: (ej) => (esProblema(ej.tipo) ? 8 : enColumna(ej) ? 12 : 15),
    usaNivel: () => true,
    esTexto: (ap) => esProblema(ap.tipo) || esCol(ap),
    categorias: (tipo) => FORMATOS[tipo] || null,
    marcaEnunciado: (ap, vis) => (esCol(ap) ? { vis } : null),
    sizeHoja: () => '1.3rem',
    Enunciado, Solucion, pasosMax, RespuestaInline, Revelado, respuestas,
};
