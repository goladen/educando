// ─────────────────────────────────────────────────────────────────────────────
//  Fichas · Sistemas de ecuaciones (mismos generadores que la app: src/sistemas/)
//  ap.sis: filas del sistema, que fuenteTexto pinta con su llave; los pasos son
//  los del motor ({ t, m, sis, mat }) y también los pinta fuenteTexto.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { TIPOS_SIS, METODO_LABEL, CATS_PROBLEMAS, ESTILOS_PICTO, generarSistema, pasosDe, textoSolucion, opcionesMC } from '../../sistemas/motorSistemas.js';
import { aTexto, T, pick } from '../../sistemas/nucleo.js';
import { CuadriculaPicto, GraficaSistema, VistaSistema, tieneGrafica } from '../../sistemas/UISistemas.jsx';

const DIF = { 1: 'facil', 2: 'medio', 3: 'dificil' };
// Claves del tema: «sistema2x2» y «problemas» ya existían en fichas guardadas
const CLAVE = { '2x2': 'sistema2x2', '2x2p': 'parentesis', '2x2c': 'denominadores', '2x2pd': 'parentesisDenominadores', visual: 'dibujos', '3x3': 'sistema3x3', '3x3c': 'sistema3x3Denominadores', clasif: 'clasificar', param: 'parametro', nlPot: 'potencias', nlRad: 'raices', nlFrac: 'racionales', nlExp: 'exponenciales', nlLog: 'logaritmicos', problemas: 'problemas' };
const TITULO = {
    '3x3c': 'Quita paréntesis y denominadores y resuelve los siguientes sistemas de tres incógnitas.',
    '2x2': 'Resuelve los siguientes sistemas.', '2x2p': 'Quita paréntesis y resuelve los siguientes sistemas.', '2x2c': 'Quita denominadores y resuelve los siguientes sistemas.',
    '2x2pd': 'Resuelve los siguientes sistemas con paréntesis y denominadores.', visual: '¿Cuánto vale cada dibujo? Averígualo y calcula la última línea.', '3x3': 'Resuelve los siguientes sistemas de tres incógnitas.',
    clasif: 'Clasifica los siguientes sistemas (compatible determinado, compatible indeterminado o incompatible).', param: 'Halla el valor del parámetro m que se pide en cada sistema.', nlPot: 'Resuelve los siguientes sistemas no lineales.',
    nlRad: 'Resuelve los siguientes sistemas con raíces y comprueba las soluciones.', nlFrac: 'Resuelve los siguientes sistemas con incógnitas en el denominador.', nlExp: 'Resuelve los siguientes sistemas exponenciales.', nlLog: 'Resuelve los siguientes sistemas logarítmicos.',
    problemas: 'Plantea un sistema y resuelve los siguientes problemas.',
};
const GRAF = [['no', 'Sin gráfica'], ['sol', '📈 Gráfica en la solución'], ['enun', '📈 Resolver gráficamente']];

const apartado = (e, metodo, grafica) => {
    const prob = e.tipo === 'problemas';
    const ap = { e: prob ? e.enunciado : (e.pregunta ? `${e.pregunta}\n` : '') + [...e.filas.map(aTexto), e.extra].filter(Boolean).join('\n'), s: prob && e.explicacion ? e.explicacion : textoSolucion(e) };
    if (prob) ap.largo = true;
    else if (e.picto) ap.v = { picto: { filas: e.filas, tabla: e.tabla, extra: e.extra, picto: true }, oculto: true };
    else { ap.sis = e.filas; if (e.pregunta) ap.pre = e.pregunta; }
    ap.pasos = pasosDe(e, metodo).map((p) => p);
    if (e.descartadas?.length) ap.s += `   (se descarta ${e.descartadas.map((s) => `(${s.map(T).join(' ; ')})`).join(', ')})`;
    if (e.opciones) ap.r = [{ etiqueta: 'Es:', tipo: 'opcion', v: e.opciones[e.correcta], opciones: e.opciones }];
    else if (e.sols.length === 1) ap.r = e.vars.map((v, i) => ({ etiqueta: prob ? `${e.incognitas[i]}:` : `${v} =`, tipo: 'frac', v: e.sols[0][i], unidad: e.unidades?.[i] || undefined, tol: e.tol || 0.006 }));
    else { const mc = opcionesMC(e); ap.r = [{ etiqueta: 'Soluciones:', tipo: 'pares', v: e.sols, vTxt: mc.opciones[mc.correcta], distractores: mc.opciones.filter((_, i) => i !== mc.correcta), placeholder: '(3 ; 1) (−2 ; 4)' }]; }
    if (grafica && grafica !== 'no' && !prob && tieneGrafica(e)) ap.v = { g: { filas: e.filas, sols: e.sols, descartadas: e.descartadas, vars: e.vars, correcta: e.correcta }, enSolucion: true, soloSolucion: grafica !== 'enun' };
    return ap;
};

const CON_GRAFICA = ['2x2', 'clasif', 'nlPot', 'nlRad', 'nlFrac'];
// 2×2: el «método» y la gráfica comparten selector
const categoriasDe = (t) => {
    if (t.id === 'problemas') return CATS_PROBLEMAS.map((c) => [c.id, c.label]);
    if (t.id === 'visual') return ESTILOS_PICTO.map((c) => [c.id, c.label]);
    if (t.metodos) return [['libre', 'Método libre'], ...t.metodos.map((m) => [m, METODO_LABEL[m]]), ...(t.id === '2x2' ? [['enun', '📈 Gráfico']] : [])];
    if (CON_GRAFICA.includes(t.id)) return GRAF;
    return null;
};
const gen = (t) => (nv, cat) => {
    const dif = DIF[nv] || 'facil', opc = t.id === 'problemas' || t.id === 'visual' ? cat : undefined;
    let e = generarSistema(t.id, dif, opc);
    // para dibujarlas a mano, rectas con solución entera y cercana
    for (let i = 0; cat === 'enun' && t.id === '2x2' && i < 200 && e.sols[0].some((v) => !Number.isInteger(v) || Math.abs(v) > 5); i++) e = generarSistema(t.id, dif);
    const metodo = t.metodos?.includes(cat) ? cat : t.id.startsWith('3x3') ? 'gaussEc' : t.metodos ? pick(['reduccion', 'sustitucion']) : undefined;
    return apartado(e, metodo, cat === 'enun' || cat === 'sol' ? cat : 'no');
};
const ANCHO1 = ['visual', 'problemas'];
const tipos = Object.fromEntries(TIPOS_SIS.filter((t) => t.gen).map((t) => [CLAVE[t.id], {
    label: t.label, titulo: TITULO[t.id], cols: t.id === 'problemas' ? 1 : 2,
    alto: { problemas: 200, visual: 90, '3x3': 260, '3x3c': 300, nlPot: 220, clasif: 110, param: 180 }[t.id] || 190,
    max: ANCHO1.includes(t.id) ? 8 : 12, categorias: categoriasDe(t), gen: gen(t),
}]));

// Dibujos (en el enunciado) y gráfica (en el enunciado o en la solución)
const VisualSistemas = ({ ap, size, solucion }) => {
    if (ap.v?.picto) return <VistaSistema e={ap.v.picto} size={`calc(${size} * ${ap.v.picto.tabla ? 0.95 : 0.85})`} color="#2c3e50" />;
    if (ap.v?.g) return <div style={{ width: '100%', maxWidth: 250 }}><GraficaSistema e={ap.v.g} ancho={250} marcar={!!solucion} /></div>;
    return null;
};
export { CuadriculaPicto };

export const SISTEMAS = {
    id: 'sistemas', nombre: 'Sistemas de ecuaciones', emoji: '🔗', color: '#16a085', etapas: ['eso', 'bach'],
    desc: 'Con dibujos, 2×2 por cualquier método, paréntesis y denominadores, 3×3, clasificación, parámetros, no lineales (potencias, raíces, x en el denominador, exponenciales y logarítmicos) y problemas',
    Visual: VisualSistemas,
    tipos: { sistema2x2: tipos.sistema2x2, ...tipos },
};
