// Motor de PiKT Match: lógica PURA (sin React ni DOM).
//
// Tablero = matriz filas×cols de fichas { id, cat, texto, especial, tinte, desde? }.
//   cat: índice de categoría (-1 para el Núcleo PiKT, que no tiene categoría)
//   especial: null | 'fila' | 'col' (ficha cargada) | 'nucleo'
//   desde: fila de la que cae una ficha nueva (negativa, por encima del tablero)
//
// jugar() calcula TODA la jugada de una vez y devuelve una lista de pasos
// (swap, borrar, caer, barajar), cada uno con una copia del tablero. El componente
// solo reproduce los pasos con transiciones CSS: el estado de React no se toca
// en cada fotograma y la lógica se puede probar con node.

export function crearRng(semilla = Date.now()) {
    let a = (semilla >>> 0) || 1;
    return () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const entero = (rng, n) => Math.floor(rng() * n);
let ultimoId = 0;
const nuevoId = () => ++ultimoId;
export const NUM_TINTES = 6;

export const clonar = (t) => t.map(fila => fila.slice());
const filasDe = (t) => t.length;
const colsDe = (t) => t[0].length;
const k = (r, c) => r * 100 + c;
const deK = (x) => [Math.floor(x / 100), x % 100];

// Elige el texto menos usado en el tablero de esa categoría (para que no se repitan).
function elegirTexto(pack, cat, uso, rng) {
    const items = pack.categorias[cat].items;
    let min = Infinity;
    items.forEach(it => { min = Math.min(min, uso.get(it) || 0); });
    const candidatos = items.filter(it => (uso.get(it) || 0) === min);
    const texto = candidatos[entero(rng, candidatos.length)];
    uso.set(texto, (uso.get(texto) || 0) + 1);
    return texto;
}

function contarUso(t) {
    const uso = new Map();
    t.forEach(fila => fila.forEach(f => { if (f && f.cat >= 0) uso.set(f.texto, (uso.get(f.texto) || 0) + 1); }));
    return uso;
}

function nuevaFicha(pack, cat, uso, rng) {
    return { id: nuevoId(), cat, texto: elegirTexto(pack, cat, uso, rng), especial: null, tinte: entero(rng, NUM_TINTES) };
}

const catEn = (t, r, c) => {
    const f = t[r]?.[c];
    return f && f.cat >= 0 ? f.cat : -2;
};

// Categorías que harían trío con lo que ya hay a la izquierda/arriba/abajo (para rellenar sin tríos).
function catsProhibidas(t, r, c) {
    const p = new Set();
    if (c >= 2 && catEn(t, r, c - 1) === catEn(t, r, c - 2) && catEn(t, r, c - 1) >= 0) p.add(catEn(t, r, c - 1));
    if (r >= 2 && catEn(t, r - 1, c) === catEn(t, r - 2, c) && catEn(t, r - 1, c) >= 0) p.add(catEn(t, r - 1, c));
    if (catEn(t, r + 1, c) >= 0 && catEn(t, r + 1, c) === catEn(t, r + 2, c)) p.add(catEn(t, r + 1, c));
    if (c + 2 < (t[r]?.length || 0) && catEn(t, r, c + 1) >= 0 && catEn(t, r, c + 1) === catEn(t, r, c + 2)) p.add(catEn(t, r, c + 1));
    if (catEn(t, r, c - 1) >= 0 && catEn(t, r, c - 1) === catEn(t, r, c + 1)) p.add(catEn(t, r, c - 1));
    return p;
}

function catAleatoria(pack, rng, prohibidas) {
    const n = pack.categorias.length;
    const libres = [];
    for (let i = 0; i < n; i++) if (!prohibidas.has(i)) libres.push(i);
    return libres.length ? libres[entero(rng, libres.length)] : entero(rng, n);
}

export function crearTablero(pack, filas, cols, rng) {
    for (let intento = 0; intento < 50; intento++) {
        const t = Array.from({ length: filas }, () => Array(cols).fill(null));
        const uso = new Map();
        for (let r = 0; r < filas; r++) {
            for (let c = 0; c < cols; c++) {
                t[r][c] = nuevaFicha(pack, catAleatoria(pack, rng, catsProhibidas(t, r, c)), uso, rng);
            }
        }
        if (!buscarGrupos(t).length && hayMovimiento(t)) return t;
    }
    throw new Error('No se pudo crear el tablero');
}

// Líneas de 3+ de la misma categoría, unidas en grupos cuando comparten ficha (L y T).
export function buscarGrupos(t) {
    const F = filasDe(t), C = colsDe(t);
    const lineas = [];
    for (let r = 0; r < F; r++) {
        let c = 0;
        while (c < C) {
            const cat = catEn(t, r, c);
            let e = c + 1;
            if (cat >= 0) while (e < C && catEn(t, r, e) === cat) e++;
            if (cat >= 0 && e - c >= 3) lineas.push({ dir: 'h', cat, celdas: Array.from({ length: e - c }, (_, i) => k(r, c + i)) });
            c = e;
        }
    }
    for (let c = 0; c < C; c++) {
        let r = 0;
        while (r < F) {
            const cat = catEn(t, r, c);
            let e = r + 1;
            if (cat >= 0) while (e < F && catEn(t, e, c) === cat) e++;
            if (cat >= 0 && e - r >= 3) lineas.push({ dir: 'v', cat, celdas: Array.from({ length: e - r }, (_, i) => k(r + i, c)) });
            r = e;
        }
    }
    // Unir líneas que comparten celdas
    const grupos = [];
    lineas.forEach(l => {
        const unidos = grupos.filter(g => g.cat === l.cat && l.celdas.some(x => g.celdas.has(x)));
        const g = { cat: l.cat, celdas: new Set(l.celdas), lineas: [l] };
        unidos.forEach(u => { u.celdas.forEach(x => g.celdas.add(x)); g.lineas.push(...u.lineas); grupos.splice(grupos.indexOf(u), 1); });
        grupos.push(g);
    });
    return grupos;
}

// ¿Qué ficha especial crea un grupo y dónde?
function especialDeGrupo(g, preferidas) {
    const larga = g.lineas.reduce((a, b) => (b.celdas.length > a.celdas.length ? b : a));
    const tieneH = g.lineas.some(l => l.dir === 'h');
    const tieneV = g.lineas.some(l => l.dir === 'v');
    let tipo = null;
    if (larga.celdas.length >= 5 || (tieneH && tieneV)) tipo = 'nucleo';
    else if (larga.celdas.length === 4) tipo = larga.dir === 'h' ? 'fila' : 'col';
    if (!tipo) return null;
    let celda = preferidas.find(x => g.celdas.has(x));
    if (celda === undefined && tieneH && tieneV) {
        const h = g.lineas.filter(l => l.dir === 'h').flatMap(l => l.celdas);
        celda = g.lineas.filter(l => l.dir === 'v').flatMap(l => l.celdas).find(x => h.includes(x));
    }
    if (celda === undefined) celda = larga.celdas[Math.floor(larga.celdas.length / 2)];
    return { tipo, celda };
}

function formaLinea(t, r, c) {
    const cat = catEn(t, r, c);
    if (cat < 0) return false;
    let h = 1, v = 1;
    for (let i = c - 1; catEn(t, r, i) === cat; i--) h++;
    for (let i = c + 1; catEn(t, r, i) === cat; i++) h++;
    for (let i = r - 1; catEn(t, i, c) === cat; i--) v++;
    for (let i = r + 1; catEn(t, i, c) === cat; i++) v++;
    return h >= 3 || v >= 3;
}

/** Primer movimiento válido que encuentra (para la pista) o null. */
export function buscarMovimiento(t) {
    const F = filasDe(t), C = colsDe(t);
    for (let r = 0; r < F; r++) {
        for (let c = 0; c < C; c++) {
            if (t[r][c]?.especial === 'nucleo') {
                const v = c + 1 < C ? { r, c: c + 1 } : (c > 0 ? { r, c: c - 1 } : (r + 1 < F ? { r: r + 1, c } : { r: r - 1, c }));
                return [{ r, c }, v];
            }
            for (const [dr, dc] of [[0, 1], [1, 0]]) {
                const r2 = r + dr, c2 = c + dc;
                if (r2 >= F || c2 >= C) continue;
                const a = t[r][c], b = t[r2][c2];
                t[r][c] = b; t[r2][c2] = a;
                const ok = formaLinea(t, r, c) || formaLinea(t, r2, c2);
                t[r][c] = a; t[r2][c2] = b;
                if (ok) return [{ r, c }, { r: r2, c: c2 }];
            }
        }
    }
    return null;
}

export const hayMovimiento = (t) => buscarMovimiento(t) !== null;

export function barajar(t, pack, rng) {
    const F = filasDe(t), C = colsDe(t);
    const fichas = t.flat().filter(Boolean);
    for (let intento = 0; intento < 80; intento++) {
        for (let i = fichas.length - 1; i > 0; i--) {
            const j = entero(rng, i + 1);
            [fichas[i], fichas[j]] = [fichas[j], fichas[i]];
        }
        const n = Array.from({ length: F }, (_, r) => fichas.slice(r * C, r * C + C));
        if (!buscarGrupos(n).length && hayMovimiento(n)) return n;
    }
    return crearTablero(pack, F, C, rng);
}

// Caída: compacta cada columna hacia abajo y rellena por arriba.
// Las fichas nuevas evitan formar trío de inmediato en el 65 % de los casos
// (con pocas categorías, si no, las cascadas no acabarían nunca).
function gravedad(t, pack, rng) {
    const F = filasDe(t), C = colsDe(t);
    const uso = contarUso(t);
    for (let c = 0; c < C; c++) {
        let w = F - 1;
        for (let r = F - 1; r >= 0; r--) {
            if (t[r][c]) {
                if (r !== w) { t[w][c] = t[r][c]; t[r][c] = null; }
                w--;
            }
        }
        const huecos = w + 1;
        for (let r = w; r >= 0; r--) {
            const prohibidas = rng() < 0.65 ? catsProhibidas(t, r, c) : new Set();
            const f = nuevaFicha(pack, catAleatoria(pack, rng, prohibidas), uso, rng);
            f.desde = r - huecos;
            t[r][c] = f;
        }
    }
}

const PUNTOS_TRIO = 100;
const PUNTOS_EXTRA = 30;   // por ficha de más en el grupo
const PUNTOS_FICHA = 10;   // por ficha arrastrada por una especial

/**
 * Juega el intercambio a↔b. Devuelve { valido, pasos, tablero }.
 * Pasos: { tipo: 'swap' | 'volver' | 'borrar' | 'caer' | 'barajar', tablero, ... }
 *   borrar: { borradas: [{ficha, r, c}], grupos: [{cat, textos, n, nucleo?}], activadas: [{tipo, r, c}], combo, puntos }
 */
export function jugar(t0, a, b, pack, rng) {
    const pasos = [];
    const tab = clonar(t0);
    const fa = tab[a.r][a.c], fb = tab[b.r][b.c];
    tab[a.r][a.c] = fb; tab[b.r][b.c] = fa;
    pasos.push({ tipo: 'swap', tablero: clonar(tab) });

    const esNucleo = (f) => f?.especial === 'nucleo';
    const F = filasDe(tab), C = colsDe(tab);
    let grupos;
    let borrarInicial = null;
    let yaNucleo = new Set(); // núcleos ya usados al intercambiar (no se reactivan)
    let gruposNucleo = [];

    if (esNucleo(fa) || esNucleo(fb)) {
        borrarInicial = new Set();
        if (esNucleo(fa) && esNucleo(fb)) {
            for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) borrarInicial.add(k(r, c));
            yaNucleo = new Set(borrarInicial);
            gruposNucleo = [{ cat: -1, textos: [], n: F * C, nucleo: true, todo: true }];
        } else {
            const otra = esNucleo(fa) ? fb : fa;
            const posN = esNucleo(fa) ? b : a; // el núcleo ya está en la casilla contraria
            borrarInicial.add(k(posN.r, posN.c));
            yaNucleo.add(k(posN.r, posN.c));
            const textos = [];
            for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
                if (tab[r][c]?.cat === otra.cat) { borrarInicial.add(k(r, c)); textos.push(tab[r][c].texto); }
            }
            gruposNucleo = [{ cat: otra.cat, textos, n: textos.length, nucleo: true }];
        }
        grupos = [];
    } else {
        grupos = buscarGrupos(tab);
        if (!grupos.length) {
            pasos.push({ tipo: 'volver', tablero: clonar(t0) });
            return { valido: false, pasos, tablero: t0 };
        }
    }

    let combo = 0;
    let preferidas = [k(a.r, a.c), k(b.r, b.c)];
    for (let vuelta = 0; vuelta < 60; vuelta++) {
        combo++;
        const borrar = borrarInicial || new Set();
        const gruposInfo = [...gruposNucleo];
        const nuevasEspeciales = [];
        let puntos = 0;
        grupos.forEach(g => {
            g.celdas.forEach(x => borrar.add(x));
            const textos = [...g.celdas].map(x => { const [r, c] = deK(x); return tab[r][c].texto; });
            gruposInfo.push({ cat: g.cat, textos, n: g.celdas.size });
            puntos += PUNTOS_TRIO + PUNTOS_EXTRA * (g.celdas.size - 3);
            const esp = especialDeGrupo(g, preferidas);
            if (esp) nuevasEspeciales.push(esp);
        });
        if (borrarInicial) puntos += PUNTOS_TRIO + PUNTOS_FICHA * borrarInicial.size;
        borrarInicial = null;
        gruposNucleo = [];

        // Las casillas donde nace una especial no se borran
        const conservar = new Set(nuevasEspeciales.map(e => e.celda));
        conservar.forEach(x => borrar.delete(x));

        // Reacción en cadena de las especiales que se borran
        const activadas = [];
        const yaActivadas = yaNucleo;
        yaNucleo = new Set();
        let cambia = true;
        while (cambia) {
            cambia = false;
            [...borrar].forEach(x => {
                if (yaActivadas.has(x)) return;
                const [r, c] = deK(x);
                const f = tab[r][c];
                if (!f?.especial) return;
                yaActivadas.add(x);
                activadas.push({ tipo: f.especial, r, c });
                const antes = borrar.size;
                if (f.especial === 'fila') for (let i = 0; i < C; i++) borrar.add(k(r, i));
                if (f.especial === 'col') for (let i = 0; i < F; i++) borrar.add(k(i, c));
                if (f.especial === 'nucleo') {
                    // Arrastrado por otra explosión: se lleva la categoría más abundante
                    const cuenta = new Map();
                    tab.forEach((fila, rr) => fila.forEach((g, cc) => { if (g && g.cat >= 0 && !borrar.has(k(rr, cc))) cuenta.set(g.cat, (cuenta.get(g.cat) || 0) + 1); }));
                    let mejor = -1, max = 0;
                    cuenta.forEach((v, cat) => { if (v > max) { max = v; mejor = cat; } });
                    const textos = [];
                    if (mejor >= 0) tab.forEach((fila, rr) => fila.forEach((g, cc) => { if (g?.cat === mejor && !borrar.has(k(rr, cc))) { borrar.add(k(rr, cc)); textos.push(g.texto); } }));
                    if (mejor >= 0) gruposInfo.push({ cat: mejor, textos, n: textos.length, nucleo: true });
                }
                conservar.forEach(y => borrar.delete(y));
                puntos += PUNTOS_FICHA * (borrar.size - antes);
                cambia = true;
            });
        }

        const borradas = [];
        borrar.forEach(x => {
            const [r, c] = deK(x);
            if (tab[r][c]) { borradas.push({ ficha: tab[r][c], r, c }); tab[r][c] = null; }
        });
        nuevasEspeciales.forEach(e => {
            const [r, c] = deK(e.celda);
            const f = tab[r][c];
            if (!f) return;
            tab[r][c] = e.tipo === 'nucleo'
                ? { ...f, cat: -1, texto: 'π', especial: 'nucleo', desde: undefined }
                : { ...f, especial: e.tipo, desde: undefined };
        });
        puntos *= combo;
        pasos.push({ tipo: 'borrar', tablero: clonar(tab), borradas, grupos: gruposInfo, activadas, combo, puntos, especiales: nuevasEspeciales.map(e => ({ tipo: e.tipo, r: deK(e.celda)[0], c: deK(e.celda)[1] })) });

        gravedad(tab, pack, rng);
        pasos.push({ tipo: 'caer', tablero: clonar(tab) });

        grupos = buscarGrupos(tab);
        preferidas = [];
        if (!grupos.length) break;
    }

    let final = tab;
    if (!hayMovimiento(final)) {
        final = barajar(final, pack, rng);
        pasos.push({ tipo: 'barajar', tablero: clonar(final) });
    }
    return { valido: true, pasos, tablero: final };
}

/** Objetivos y movimientos de cada nivel. */
export function configNivel(nivel, numCats) {
    const porCat = Math.min(2 + nivel, 9);
    return { porCat, movimientos: 14 + porCat * numCats - Math.min(nivel, 6) };
}
