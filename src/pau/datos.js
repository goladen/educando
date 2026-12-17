// Catálogo de exámenes de la PAU y utilidades comunes (grupos de elección,
// búsqueda de ejercicios, corrección de respuestas y reparto del tiempo).
import { EXAMENES_MAT2 } from './examenesMat2.js';
import { EXAMENES_CCSS } from './examenesCCSS.js';
import { EXAMENES_FIS } from './examenesFisica.js';
import { EXAMENES_QUI } from './examenesQuimica.js';
import { MODELOS_MAT2, MODELOS_CCSS } from './examenesModelosMates.js';
import { EXAMENES_IDIOMAS } from './examenesIdiomas.js';
import { EXAMENES_LENGUA } from './examenesLengua.js';
import { EXAMENES_BIO } from './examenesBiologia.js';
import { parsear, evaluar } from '../derivadas/simbolico.js';

// En Física y Química los resultados vienen redondeados (3 cifras): se acepta un 2 % de margen
const conMargen = (exs, rel) => exs.map((ex) => ({ ...ex, ejercicios: ex.ejercicios.map((ej) => ({ ...ej, aps: ej.aps.map((ap) => (ap.res ? { ...ap, res: ap.res.map((x) => (x.opciones || x.tol != null || x.rel != null ? x : { ...x, rel })) } : ap)) })) }));

export const EXAMENES = [...MODELOS_MAT2, ...EXAMENES_MAT2, ...MODELOS_CCSS, ...EXAMENES_CCSS, ...conMargen(EXAMENES_FIS, 0.02), ...conMargen(EXAMENES_QUI, 0.02), ...EXAMENES_IDIOMAS, ...EXAMENES_LENGUA, ...EXAMENES_BIO];

export const examenesDe = (asig) => EXAMENES.filter((e) => e.asig === asig).sort((a, b) => b.anio - a.anio || (a.conv < b.conv ? 1 : -1));
export const nombreExamen = (ex) => `${ex.conv} ${ex.anio}`;
export const examenDe = (idEj) => EXAMENES.find((ex) => ex.ejercicios.some((e) => e.id === idEj));
export const ejercicioPorId = (id) => { for (const ex of EXAMENES) { const e = ex.ejercicios.find((x) => x.id === id); if (e) return { ej: e, ex }; } return null; };
export const todosEjercicios = (asig) => EXAMENES.filter((ex) => !asig || ex.asig === asig).flatMap((ex) => ex.ejercicios.map((ej) => ({ ej, ex })));
export const deBloque = (lista, b) => lista.filter(({ ej }) => ej.bloque === b || (ej.tambien || []).includes(b));

// Grupos normalizados: { opciones: [[n, …], …], elegir, nombres? }
export const gruposDe = (ex) => ex.grupos.map((g) => (Array.isArray(g) ? { opciones: g.map((n) => [n]), elegir: 1 } : g));
export const porNumero = (ex, n) => ex.ejercicios.find((e) => e.n === n);
// Puntos máximos de una pregunta del examen (para la nota): obligatorias y elegidas
export const puntosGrupo = (ex, g) => g.opciones[0].reduce((s, n) => s + (porNumero(ex, n)?.pts || 0), 0) * g.elegir;
export const notaMaxima = (ex) => (ex.escala ? 10 : gruposDe(ex).reduce((s, g) => s + puntosGrupo(ex, g), 0));
// Nota sobre 10: Mates II suma directa; CCSS cada pregunta es sobre 10 y se divide entre 4
export const notaDe = (ex, puntos) => (ex.escala ? puntos / 4 : puntos);

// Minutos del examen: lectura + (la opción más larga de cada grupo) + repaso
export function planTiempo(ex) {
    const filas = [{ t: 'Leer todo el examen y elegir las opciones', min: ex.lectura || 5, tipo: 'leer' }];
    gruposDe(ex).forEach((g) => {
        const mins = g.opciones.map((op) => op.reduce((s, n) => s + (porNumero(ex, n)?.min || 0), 0));
        const titulo = g.opciones.length === 1 ? `Pregunta ${g.opciones[0][0]}` : g.nombres ? g.nombres.join(' o ') : g.opciones.map((o) => o.join('+')).join(' o ');
        filas.push({ t: g.elegir > 1 ? `Elige ${g.elegir}: ${titulo}` : titulo, min: Math.max(...mins), tipo: 'ej', g });
    });
    // Elegir 2 de 3 cuestiones: cuentan dos
    filas.forEach((f) => { if (f.g?.elegir > 1) { const ms = f.g.opciones.map((op) => op.reduce((s, n) => s + (porNumero(ex, n)?.min || 0), 0)).sort((a, b) => b - a); f.min = ms.slice(0, f.g.elegir).reduce((a, b) => a + b, 0); } });
    filas.push({ t: 'Repasar: cuentas, unidades, que se responde a lo que se pide', min: ex.repaso || 5, tipo: 'repaso' });
    return filas;
}

// ── Corrección de respuestas numéricas ─────────────────────────────────────
// Admite 4/3, 0,1945, −1755, 3.200.000, 3 200 000, π, e, sqrt(…), 6,93·10^3, 7,56×10^3, 7.56e3…
export function valorDe(txt) {
    let s = String(txt ?? '').trim().replace(/−/g, '-').replace(/\s+/g, '')
        // 10⁻⁷ escrito con superíndices → 10^-7
        .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, (m) => '^' + [...m].map((c) => '-0123456789'['⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]).join(''));
    if (!s) return null;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(/€|%$/g, '');
    // Notación científica: 6,93·10^3 · 7,56x10^-4 · 7.56e3 · 1,6·10−19
    s = s.replace(/(\d)\s*[·x×*]\s*10\^?\(?([+-]?\d+)\)?$/i, '$1*10^($2)').replace(/^([+-]?[\d.,]+)[eE]([+-]?\d+)$/, '$1*10^($2)');
    try { const v = evaluar(parsear(s), 0); return Number.isFinite(v) ? v : null; } catch { return null; }
}
// Respuestas de una palabra o expresión (léxico de Inglés y Francés): sin mayúsculas,
// tildes ni signos; vale cualquiera de las de `texto`.
export const normTxt = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`´]/g, "'").replace(/[.,;:!?¡¿"«»()]/g, ' ').replace(/\s+/g, ' ').trim();
export function corregirRes(res, valor) {
    if (res.opciones) return valor === '' || valor == null ? null : Number(valor) === res.ok;
    if (res.texto) { const v = normTxt(valor); return v ? res.texto.some((t) => normTxt(t) === v) : null; }
    const v = valorDe(valor);
    if (v == null) return null;
    const tol = res.tol ?? Math.max(1e-6, Math.abs(res.v) * (res.rel ?? 1e-4));
    return Math.abs(v - res.v) <= tol + 1e-9;
}
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const fmtNum = (v) => {
    // Muy grandes o muy pequeños (Física y Química): notación científica con 3 cifras
    if (v !== 0 && (Math.abs(v) >= 1e7 || Math.abs(v) < 1e-3)) {
        let e = Math.floor(Math.log10(Math.abs(v)));
        let m = Math.round((v / 10 ** e) * 100) / 100;
        if (Math.abs(m) >= 10) { m /= 10; e += 1; }
        return `${String(m).replace('.', ',')}·10${String(e).split('').map((c) => SUP[c]).join('')}`;
    }
    if (Number.isInteger(v)) return v.toLocaleString('es-ES');
    return String(Math.round(v * 10000) / 10000).replace('.', ',');
};
export const textoRes = (res) => (res.opciones ? res.opciones[res.ok] : res.texto ? res.texto[0] : fmtNum(res.v));
// Puntos de un ejercicio con lo marcado en los criterios. Con `elegirAps: N` (responde
// solo N de los apartados) cuentan los N mejores. marcados(k) → índices de criterio.
export function puntosEjercicio(ej, marcados) {
    const por = ej.aps.map((ap, k) => (marcados(k) || []).reduce((t, i) => t + (ap.crit?.[i]?.[1] || 0), 0));
    if (!ej.elegirAps) return por.reduce((a, b) => a + b, 0);
    return [...por].sort((a, b) => b - a).slice(0, ej.elegirAps).reduce((a, b) => a + b, 0);
}
export const fmtPts = (p) => String(Math.round(p * 100) / 100).replace('.', ',');
