// Motor del modo «Disparo» de PiKT Match: lógica PURA (sin React ni canvas).
// Rejilla hexagonal de burbujas: cada burbuja es un elemento de una categoría. Se dispara una
// burbuja y, si toca a 2 o más de su MISMA categoría (grupo de 3+ conectadas), explotan; las que
// quedan sueltas del techo caen. Cada `bajarCada` fallos baja el techo una fila.
//
// Coordenadas lógicas con radio R: la fila r está desplazada R a la derecha si (r + par) es impar.
// Todas las filas tienen `cols` casillas; ancho = 2R·cols + R.

export const R = 30;
export const ALTO_FILA = R * Math.sqrt(3);

const entero = (rng, n) => Math.floor(rng() * n);
let ultimoId = 0;

export function geometria(cols, filasMax) {
    const ancho = 2 * R * cols + R;
    const linea = R + filasMax * ALTO_FILA - ALTO_FILA / 2; // si una burbuja pasa de aquí, se pierde
    const alto = linea + R * 4.6;
    return { ancho, alto, linea, cañon: { x: ancho / 2, y: alto - R * 1.7 } };
}

export function configNivelDisparo(nivel) {
    return {
        filasIniciales: Math.min(3 + nivel, 8),
        bajarCada: Math.max(3, 8 - nivel),
    };
}

const desplazada = (e, r) => ((r + e.par) % 2) === 1;
export const posCelda = (e, r, c) => ({ x: R + c * 2 * R + (desplazada(e, r) ? R : 0), y: R + r * ALTO_FILA });

function vecinos(e, r, c) {
    const v = [[r, c - 1], [r, c + 1]];
    const d = desplazada(e, r) ? [c, c + 1] : [c - 1, c];
    d.forEach(cc => { v.push([r - 1, cc]); v.push([r + 1, cc]); });
    return v.filter(([rr, cc]) => rr >= 0 && cc >= 0 && cc < e.cols);
}

const celda = (e, r, c) => e.filas[r]?.[c] || null;

function elegirTexto(pack, cat, e, rng) {
    const items = pack.categorias[cat].items;
    const uso = e.uso;
    let min = Infinity;
    items.forEach(it => { min = Math.min(min, uso.get(it) || 0); });
    const cand = items.filter(it => (uso.get(it) || 0) === min);
    const texto = cand[entero(rng, cand.length)];
    uso.set(texto, (uso.get(texto) || 0) + 1);
    return texto;
}

export function nuevaBurbuja(pack, cat, e, rng) {
    return { id: ++ultimoId, cat, texto: elegirTexto(pack, cat, e, rng), tinte: entero(rng, 6) };
}

function filaNueva(pack, e, rng, r) {
    const n = pack.categorias.length;
    const fila = [];
    for (let c = 0; c < e.cols; c++) {
        // Con frecuencia repite la categoría de la vecina: salen parejas y el tablero se puede jugar
        let cat = entero(rng, n);
        const izq = fila[c - 1];
        const arriba = r > 0 ? celda(e, r - 1, c) : null;
        if (izq && rng() < 0.35) cat = izq.cat;
        else if (arriba && rng() < 0.25) cat = arriba.cat;
        fila.push(nuevaBurbuja(pack, cat, e, rng));
    }
    return fila;
}

export function crearDisparo(pack, { cols = 9, filasMax = 11, filasIniciales = 5 }, rng) {
    const e = { cols, filasMax, par: 0, filas: [], uso: new Map() };
    for (let r = 0; r < filasIniciales; r++) e.filas.push(filaNueva(pack, e, rng, r));
    return e;
}

export function contarPorCategoria(e, n) {
    const cuenta = Array(n).fill(0);
    e.filas.forEach(f => f.forEach(b => { if (b) cuenta[b.cat]++; }));
    return cuenta;
}

export const vacio = (e) => e.filas.every(f => f.every(b => !b));

/** Categoría para la siguiente burbuja: solo de las que quedan en el tablero. */
export function catMunicion(e, pack, rng) {
    const cuenta = contarPorCategoria(e, pack.categorias.length);
    const hay = cuenta.map((v, i) => (v > 0 ? i : -1)).filter(i => i >= 0);
    return hay.length ? hay[entero(rng, hay.length)] : entero(rng, pack.categorias.length);
}

/** Avanza la bala un paso (con rebotes en las paredes). Devuelve true si choca. */
export function moverBala(e, b, ancho, pasos = 3) {
    for (let i = 0; i < pasos; i++) {
        b.x += b.vx / pasos;
        b.y += b.vy / pasos;
        if (b.x < R) { b.x = 2 * R - b.x; b.vx = -b.vx; }
        if (b.x > ancho - R) { b.x = 2 * (ancho - R) - b.x; b.vx = -b.vx; }
        if (b.y <= R) return true;
        const rAprox = Math.round((b.y - R) / ALTO_FILA);
        for (let r = Math.max(0, rAprox - 1); r <= rAprox + 1; r++) {
            const fila = e.filas[r];
            if (!fila) continue;
            for (let c = 0; c < e.cols; c++) {
                if (!fila[c]) continue;
                const p = posCelda(e, r, c);
                if (Math.hypot(p.x - b.x, p.y - b.y) < 2 * R * 0.86) return true;
            }
        }
    }
    return false;
}

/** Recorrido de la guía de tiro (con rebotes) hasta chocar. */
export function trayectoria(e, x, y, ang, ancho, maxRebotes = 2, maxLargo = Infinity) {
    const b = { x, y, vx: Math.cos(ang) * 8, vy: Math.sin(ang) * 8 };
    const puntos = [{ x, y }];
    let rebotes = 0, largo = 0;
    for (let i = 0; i < 400; i++) {
        const vxAntes = b.vx;
        const choca = moverBala(e, b, ancho, 1);
        largo += 8;
        if (Math.sign(b.vx) !== Math.sign(vxAntes)) { rebotes++; puntos.push({ x: b.x, y: b.y }); if (rebotes > maxRebotes) break; }
        if (choca || largo > maxLargo) break;
    }
    puntos.push({ x: b.x, y: b.y });
    return puntos;
}

/** Coloca la burbuja en la casilla libre más cercana al punto de choque. */
export function colocar(e, x, y, burbuja) {
    let mejor = null, dist = Infinity;
    const rMax = Math.max(e.filas.length + 1, 1);
    for (let r = 0; r <= rMax; r++) {
        for (let c = 0; c < e.cols; c++) {
            if (celda(e, r, c)) continue;
            const pegada = r === 0 || vecinos(e, r, c).some(([rr, cc]) => celda(e, rr, cc));
            if (!pegada) continue;
            const p = posCelda(e, r, c);
            const d = Math.hypot(p.x - x, p.y - y);
            if (d < dist) { dist = d; mejor = [r, c]; }
        }
    }
    const [r, c] = mejor || [0, Math.max(0, Math.min(e.cols - 1, Math.round((x - R) / (2 * R))))];
    while (e.filas.length <= r) e.filas.push(Array(e.cols).fill(null));
    e.filas[r][c] = burbuja;
    return { r, c };
}

/** Tras colocar en (r,c): grupo de 3+ de la misma categoría y burbujas sueltas. */
export function resolver(e, r, c) {
    const b = celda(e, r, c);
    const grupo = [];
    const visto = new Set([`${r},${c}`]);
    const cola = [[r, c]];
    while (cola.length) {
        const [rr, cc] = cola.shift();
        grupo.push([rr, cc]);
        vecinos(e, rr, cc).forEach(([r2, c2]) => {
            const k = `${r2},${c2}`;
            if (visto.has(k)) return;
            const v = celda(e, r2, c2);
            if (v && v.cat === b.cat) { visto.add(k); cola.push([r2, c2]); }
        });
    }
    if (grupo.length < 3) return { explotadas: [], caidas: [] };

    const explotadas = grupo.map(([rr, cc]) => {
        const bb = e.filas[rr][cc];
        e.filas[rr][cc] = null;
        return { b: bb, ...posCelda(e, rr, cc) };
    });
    // Las que ya no cuelgan del techo caen
    const unidas = new Set();
    const pila = [];
    (e.filas[0] || []).forEach((v, cc) => { if (v) { unidas.add(`0,${cc}`); pila.push([0, cc]); } });
    while (pila.length) {
        const [rr, cc] = pila.pop();
        vecinos(e, rr, cc).forEach(([r2, c2]) => {
            const k = `${r2},${c2}`;
            if (!unidas.has(k) && celda(e, r2, c2)) { unidas.add(k); pila.push([r2, c2]); }
        });
    }
    const caidas = [];
    e.filas.forEach((fila, rr) => fila.forEach((v, cc) => {
        if (v && !unidas.has(`${rr},${cc}`)) {
            caidas.push({ b: v, ...posCelda(e, rr, cc) });
            fila[cc] = null;
        }
    }));
    recortar(e);
    return { explotadas, caidas };
}

function recortar(e) {
    while (e.filas.length && e.filas[e.filas.length - 1].every(v => !v)) e.filas.pop();
}

/** Baja el techo: entra una fila nueva por arriba. */
export function bajarTecho(e, pack, rng) {
    e.par ^= 1;
    e.filas.unshift(Array(e.cols).fill(null));
    e.filas[0] = filaNueva(pack, e, rng, 0);
}

/** ¿Alguna burbuja ha pasado la línea? */
export const perdido = (e) => e.filas.some((f, r) => r >= e.filasMax && f.some(Boolean));
