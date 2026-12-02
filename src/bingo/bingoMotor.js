// ─── Motor del Bingo (90 bolas) ─────────────────────────────────────────────
// Lo usan el cantor (BingoCantor.jsx), la impresión de cartones
// (cartonesBingo.js) y el script que graba las voces
// (scripts/generar-audios-bingo.mjs). Sin dependencias de React.
//
// · Cartones españoles de 90 bolas: 3 filas × 9 columnas, 5 números por fila
//   (15 en total). La columna 1 lleva del 1 al 9, la 2 del 10 al 19… y la
//   última del 80 al 90. Cada cartón se genera con una semilla a partir de la
//   SERIE y su número, así el profe comprueba un cartón impreso tecleando su nº.
// · Los modos de operaciones usan los MISMOS cartones: en la bola sale una
//   operación y en el cartón se marca su resultado.

import { aleatorioConSemilla } from '../utils/semilla.js';

export const MODOS_BINGO = [
    { id: 'CLASICO', nombre: 'Clásico', emoji: '🎱', color: '#e11d48', desc: 'Los números del 1 al 90, con sus frases de toda la vida.' },
    { id: 'SUMAS', nombre: 'Sumas', emoji: '➕', color: '#16a34a', desc: 'Sale una suma: marca el resultado en tu cartón.' },
    { id: 'RESTAS', nombre: 'Restas', emoji: '➖', color: '#2563eb', desc: 'Sale una resta: marca el resultado.' },
    { id: 'MULTI', nombre: 'Multiplicaciones y divisiones', emoji: '✖️', color: '#9333ea', desc: 'Tablas de multiplicar y, cuando no se puede, una división exacta.' },
    { id: 'DIVISIONES', nombre: 'Divisiones', emoji: '➗', color: '#ea580c', desc: 'Divisiones exactas: el cociente está en el cartón.' },
    { id: 'VOCAB', nombre: 'Vocabulario', emoji: '🖼️', color: '#0d9488', desc: '90 palabras en inglés o francés: se dicen o sale su imagen. Cartones grandes con palabras o dibujos.' },
    { id: 'MEZCLA', nombre: 'Mezcla', emoji: '🎲', color: '#0891b2', desc: 'Sumas, restas, multiplicaciones y divisiones mezcladas.' },
];

export const modoBingo = (id) => MODOS_BINGO.find(m => m.id === id) || MODOS_BINGO[0];

// ── Operaciones ─────────────────────────────────────────────────────────────
export const SIGNOS = { mas: '+', menos: '−', por: '×', entre: ':' };
export const MAX_OPERANDO = 200;   // hay voz grabada para los números 0-200

const entero = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

function opSuma(r, rnd, dificil) {
    if (r === 1) return { a: 1, op: 'mas', b: 0 };
    let a;
    if (dificil && r >= 20) a = entero(rnd, 10, r - 10);
    else if (r <= 10) a = entero(rnd, 1, r - 1);
    else a = rnd() < 0.5 ? entero(rnd, 1, 9) : r - entero(rnd, 1, 9);
    return { a, op: 'mas', b: r - a };
}

function opResta(r, rnd, dificil) {
    const b = dificil ? entero(rnd, 10, 60) : entero(rnd, 1, 9);
    return { a: r + b, op: 'menos', b };
}

function opDivision(r, rnd, dificil) {
    const topeDividendo = dificil ? MAX_OPERANDO : 100;
    const maxD = Math.max(2, Math.min(dificil ? 9 : 5, Math.floor(topeDividendo / r)));
    const d = entero(rnd, 2, maxD);
    return { a: r * d, op: 'entre', b: d };
}

function opMulti(r, rnd, dificil) {
    const pares = [];
    for (let a = 2; a <= 10; a++) if (r % a === 0 && r / a >= 2 && r / a <= 10) pares.push([a, r / a]);
    if (pares.length && rnd() < (dificil ? 0.6 : 0.85)) {
        const [a, b] = pares[Math.floor(rnd() * pares.length)];
        return { a, op: 'por', b };
    }
    return opDivision(r, rnd, dificil);
}

/** Operación cuyo resultado es r (o null en el modo clásico). */
export function operacionPara(r, modo, rnd = Math.random, dificil = false) {
    if (modo === 'SUMAS') return opSuma(r, rnd, dificil);
    if (modo === 'RESTAS') return opResta(r, rnd, dificil);
    if (modo === 'MULTI') return opMulti(r, rnd, dificil);
    if (modo === 'DIVISIONES') return opDivision(r, rnd, dificil);
    if (modo === 'MEZCLA') {
        const f = [opSuma, opResta, opMulti, opDivision][Math.floor(rnd() * 4)];
        return f(r, rnd, dificil);
    }
    return null;
}

export const textoOperacion = (o) => (o ? `${o.a} ${SIGNOS[o.op]} ${o.b}` : '');

/** Bombo barajado: [{ n, op }] con las 90 bolas. */
export function prepararBombo(modo, dificil = false, rnd = Math.random, numeros = null) {
    const bolas = numeros ? [...numeros] : Array.from({ length: 90 }, (_, i) => i + 1);
    for (let i = bolas.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [bolas[i], bolas[j]] = [bolas[j], bolas[i]];
    }
    return bolas.map(n => ({ n, op: operacionPara(n, modo, rnd, dificil) }));
}

// ── Cartones ────────────────────────────────────────────────────────────────
const RANGO_COL = (c) => (c === 0 ? [1, 9] : c === 8 ? [80, 90] : [c * 10, c * 10 + 9]);

/** Semilla de la serie (texto) + nº de cartón → entero. */
function semillaCarton(serie, num) {
    const s = `${String(serie || '').toUpperCase()}#${num}`;
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) || 1;
}

/**
 * Cartón nº `num` de la serie: matriz 3×9 con números o null.
 * Siempre sale el mismo con la misma serie y número.
 */
export function generarCarton(serie, num) {
    const rnd = aleatorioConSemilla(semillaCarton(serie, num));
    for (let intento = 0; intento < 500; intento++) {
        // 1) cuántos números lleva cada columna (1-3, total 15)
        const cuenta = Array(9).fill(1);
        let extra = 6;
        while (extra > 0) {
            const c = Math.floor(rnd() * 9);
            if (cuenta[c] < 3) { cuenta[c]++; extra--; }
        }
        // 2) en qué filas va cada número (5 por fila); primero las columnas más llenas
        const filas = [0, 0, 0];
        const huecos = Array.from({ length: 9 }, () => []);
        const orden = [...Array(9).keys()].sort((a, b) => cuenta[b] - cuenta[a] || rnd() - 0.5);
        let ok = true;
        for (const c of orden) {
            const libres = [0, 1, 2].filter(f => filas[f] < 5)
                .sort((a, b) => filas[a] - filas[b] || rnd() - 0.5);
            if (libres.length < cuenta[c]) { ok = false; break; }
            const elegidas = libres.slice(0, cuenta[c]);
            elegidas.forEach(f => { filas[f]++; huecos[c].push(f); });
        }
        if (!ok || filas.some(f => f !== 5)) continue;
        // 3) números de cada columna, ordenados de arriba abajo
        const m = [Array(9).fill(null), Array(9).fill(null), Array(9).fill(null)];
        for (let c = 0; c < 9; c++) {
            const [lo, hi] = RANGO_COL(c);
            const disp = [];
            for (let v = lo; v <= hi; v++) disp.push(v);
            const nums = [];
            while (nums.length < huecos[c].length) {
                const v = disp.splice(Math.floor(rnd() * disp.length), 1)[0];
                nums.push(v);
            }
            nums.sort((a, b) => a - b);
            huecos[c].sort((a, b) => a - b).forEach((f, i) => { m[f][c] = nums[i]; });
        }
        return m;
    }
    throw new Error('No se pudo generar el cartón');
}

/** Comprueba un cartón con las bolas que han salido. */
export function comprobarCarton(carton, salidas) {
    const s = salidas instanceof Set ? salidas : new Set(salidas);
    const filas = carton.map(f => f.filter(v => v != null));
    const lineas = filas.map((f, i) => (f.every(v => s.has(v)) ? i : -1)).filter(i => i >= 0);
    const todos = filas.flat();
    const faltan = todos.filter(v => !s.has(v));
    return { lineas, bingo: faltan.length === 0, faltan, aciertos: todos.length - faltan.length };
}

const LETRAS_SERIE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const nuevaSerie = () => Array.from({ length: 4 }, () => LETRAS_SERIE[Math.floor(Math.random() * LETRAS_SERIE.length)]).join('');
export const limpiarSerie = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
