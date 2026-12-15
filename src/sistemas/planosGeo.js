// ─────────────────────────────────────────────────────────────────────────────
//  Geometría de un sistema de 3 ecuaciones lineales con 3 incógnitas (sin three.js):
//  cada ecuación es un plano a·x + b·y + c·z = d. Clasifica la posición relativa,
//  calcula las rectas en que se cortan dos a dos y recorta planos y rectas a un cubo.
//  A: filas [a, b, c, d]
// ─────────────────────────────────────────────────────────────────────────────
const EPS = 1e-9;
const resta = (u, v) => u.map((x, i) => x - v[i]);
const mas = (u, v) => u.map((x, i) => x + v[i]);
const por = (u, k) => u.map((x) => x * k);
const pe = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const vec = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norma = (u) => Math.sqrt(pe(u, u));
const nulo = (u) => norma(u) < EPS;
const det3 = (M) => pe(M[0], vec(M[1], M[2]));

// Rango de una matriz pequeña (eliminación con pivote parcial)
export const rango = (M0) => {
    const M = M0.map((f) => [...f]);
    let r = 0;
    for (let c = 0; c < M[0].length && r < M.length; c++) {
        let p = r;
        for (let i = r + 1; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
        if (Math.abs(M[p][c]) < 1e-9) continue;
        [M[p], M[r]] = [M[r], M[p]];
        for (let i = r + 1; i < M.length; i++) { const k = M[i][c] / M[r][c]; M[i] = M[i].map((v, j) => v - k * M[r][j]); }
        r++;
    }
    return r;
};

// Recta común a dos planos (n1·X = d1, n2·X = d2): punto más cercano al origen y dirección
export const rectaDe = (p1, p2) => {
    const n1 = p1.slice(0, 3), n2 = p2.slice(0, 3), d = vec(n1, n2);
    if (nulo(d)) return null;
    // X = (d1 (n2 × d) + d2 (d × n1)) / |d|²
    const P = por(mas(por(vec(n2, d), p1[3]), por(vec(d, n1), p2[3])), 1 / pe(d, d));
    return { P, d: por(d, 1 / norma(d)) };
};
const proporcionales = (u, v) => nulo(vec(u.slice(0, 3), v.slice(0, 3)));
const coinciden = (p, q) => {
    if (!proporcionales(p, q)) return false;
    const i = [0, 1, 2].find((k) => Math.abs(q[k]) > EPS);
    const k = p[i] / q[i];
    return Math.abs(p[3] - k * q[3]) < 1e-7;
};

/** Posición relativa de los tres planos */
export function analizar(A) {
    const r = rango(A.map((f) => f.slice(0, 3))), ra = rango(A);
    const pares = [[0, 1], [0, 2], [1, 2]];
    const iguales = pares.filter(([i, j]) => coinciden(A[i], A[j]));
    const paralelos = pares.filter(([i, j]) => proporcionales(A[i], A[j]) && !coinciden(A[i], A[j]));
    const rectas = pares.map(([i, j]) => ({ i, j, ...(rectaDe(A[i], A[j]) || {}) })).filter((q) => q.d && !iguales.some(([a, b]) => a === q.i && b === q.j));
    let sol = null, tipo, texto, comun = null;
    if (r === 3) {
        const D = det3(A.map((f) => f.slice(0, 3)));
        const col = (k) => A.map((f) => f.slice(0, 3).map((v, j) => (j === k ? f[3] : v)));
        sol = [0, 1, 2].map((k) => det3(col(k)) / D);
        tipo = 'SCD';
        texto = 'Los tres planos se cortan en un único punto: el sistema es compatible determinado (una solución).';
    } else if (r === ra) {
        tipo = 'SCI';
        if (r === 1) texto = 'Los tres planos son el mismo plano: compatible indeterminado (infinitas soluciones, que dependen de dos parámetros).';
        else {
            comun = rectas[0] || null;
            texto = iguales.length
                ? 'Dos de los planos coinciden y el tercero los corta en una recta: compatible indeterminado (infinitas soluciones, los puntos de esa recta).'
                : 'Los tres planos pasan por una misma recta (como las hojas de un libro abierto): compatible indeterminado (infinitas soluciones, los puntos de esa recta).';
        }
    } else {
        tipo = 'SI';
        if (r === 1) texto = iguales.length ? 'Dos planos coinciden y el otro es paralelo a ellos: no tienen ningún punto común. Incompatible.' : 'Los tres planos son paralelos: no tienen ningún punto común. Incompatible.';
        else if (paralelos.length) texto = `Los planos ${paralelos.map(([i, j]) => `(${i + 1}) y (${j + 1})`).join(' y ')} son paralelos; el otro los corta en dos rectas paralelas que no se tocan. No hay ningún punto común: incompatible.`;
        else texto = 'Los planos se cortan dos a dos en tres rectas paralelas (forman un «prisma» triangular): no hay ningún punto común a los tres. Incompatible.';
    }
    return { tipo, r, ra, sol, rectas, comun, paralelos, iguales, texto };
}

// Cubo de dibujo: centrado en el origen si se puede, con sitio para lo importante
// (los planos y las rectas pasan por esos puntos, así que siempre se ven dentro)
export function caja(info, A) {
    // con solución, todo pasa por ella: el cubo se centra en el origen (si queda cerca) o en la solución
    if (info.sol) {
        const m = Math.max(...info.sol.map(Math.abs));
        return m <= 9 ? { c: [0, 0, 0], h: Math.max(5, Math.ceil(m + 2)) } : { c: info.sol, h: Math.max(5, Math.ceil(m / 4)) };
    }
    const pie = (p) => { const n = p.slice(0, 3), k = p[3] / pe(n, n); return por(n, k); }; // punto del plano más cercano al origen
    const pts = [...info.rectas.map((q) => q.P), ...(A || []).map(pie)];
    const m = Math.max(0, ...pts.flat().map(Math.abs));
    const c = m <= 9 ? [0, 0, 0] : por(pts.reduce(mas), 1 / pts.length);
    const lejos = Math.max(0, ...pts.map((q) => Math.max(...q.map((v, i) => Math.abs(v - c[i])))));
    return { c, h: Math.max(5, Math.ceil(lejos + 2)) };
}

// Polígono de corte del plano con el cubo [c − h, c + h]³ (vértices ordenados)
export function poligono(p, { c, h }) {
    const n = p.slice(0, 3), d = p[3];
    const v = [];
    for (let m = 0; m < 8; m++) v.push([0, 1, 2].map((k) => c[k] + ((m >> k) & 1 ? h : -h)));
    const aristas = [];
    for (let a = 0; a < 8; a++) for (let k = 0; k < 3; k++) if (!((a >> k) & 1)) aristas.push([a, a | (1 << k)]);
    const pts = [];
    for (const [a, b] of aristas) {
        const fa = pe(n, v[a]) - d, fb = pe(n, v[b]) - d;
        if (Math.abs(fa) < 1e-12 && Math.abs(fb) < 1e-12) continue;
        if ((fa <= 0 && fb >= 0) || (fa >= 0 && fb <= 0)) {
            const t = fa / (fa - fb);
            const q = mas(v[a], por(resta(v[b], v[a]), t));
            if (!pts.some((o) => norma(resta(o, q)) < 1e-7)) pts.push(q);
        }
    }
    if (pts.length < 3) return [];
    const g = por(pts.reduce(mas), 1 / pts.length);
    const nn = por(n, 1 / norma(n));
    const u = resta(pts[0], g), w = vec(nn, u);
    return pts.sort((P, Q) => Math.atan2(pe(resta(P, g), w), pe(resta(P, g), u)) - Math.atan2(pe(resta(Q, g), w), pe(resta(Q, g), u)));
}

// Trozo de la recta P + t·d dentro del cubo, o null
export function segmento({ P, d }, { c, h }) {
    let t0 = -Infinity, t1 = Infinity;
    for (let k = 0; k < 3; k++) {
        const lo = c[k] - h, hi = c[k] + h;
        if (Math.abs(d[k]) < 1e-12) { if (P[k] < lo || P[k] > hi) return null; continue; }
        let a = (lo - P[k]) / d[k], b = (hi - P[k]) / d[k];
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    return t0 < t1 ? [mas(P, por(d, t0)), mas(P, por(d, t1))] : null;
}
