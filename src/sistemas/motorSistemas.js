// ─────────────────────────────────────────────────────────────────────────────
//  Sistemas de ecuaciones · generadores de ejercicios (sin React)
//  Los usan la app (EcuacionSistemas.jsx), la teoría (TeoriaSistemas.jsx) y las
//  fichas PDF (fichas/fuentes/sistemas.jsx). Cada ejercicio:
//    { tipo, titulo, filas: [notación de MathRender], vars, sols: [[…], …],
//      pasos: […] o pasosPor(metodo), descartadas?, opciones? (se responde eligiendo),
//      S? (sistema lineal 2×2 con coeficientes enteros), grafica? }
// ─────────────────────────────────────────────────────────────────────────────
import {
    rInt, rNZ, pick, barajar, mcd, mcm, esEnt, MENOS, F, FP, T, term, suma, lin, cuad, fila, por, esCuad, raizC,
    sol2x2, pasos2x2, simplificar, gauss, despeje, aTexto, METODOS,
} from './nucleo.js';
import { generarPicto, ESTILOS_PICTO } from './pictos.js';
import { generarProblema, CATS_PROBLEMAS } from './problemas.js';

export { METODOS, ESTILOS_PICTO, CATS_PROBLEMAS };
const V2 = ['x', 'y'];
const V3 = ['x', 'y', 'z'];
const det2 = (a, b, c, d) => a * d - b * c;
const par = (x, y) => `x = ${T(x)},  y = ${T(y)}`;

// ═════════════════════════════════════════════════════════════════════════════
//  LINEALES 2×2
// ═════════════════════════════════════════════════════════════════════════════
const RANGO = {
    facil: { xy: [-4, 6], coef: [1, 1, 1, 2, 3, -1, -1, -2] },
    medio: { xy: [-6, 8], coef: [1, 2, 3, 4, 5, -1, -2, -3, -4] },
    dificil: { xy: [-9, 9], coef: [2, 3, 4, 5, 6, 7, 9, -2, -3, -4, -5, -7] },
};
const gen2x2 = (dif) => {
    const { xy, coef } = RANGO[dif] || RANGO.facil;
    let x = rInt(...xy), y = rInt(...xy);
    if (dif === 'dificil' && Math.random() < 0.3) { x += pick([0.5, -0.5]); } // alguna solución fraccionaria
    for (;;) {
        const [a, b, c, d] = [pick(coef), pick(coef), pick(coef), pick(coef)];
        if (!det2(a, b, c, d) || (a < 0 && dif === 'facil')) continue;
        const S = [a, b, a * x + b * y, c, d, c * x + d * y];
        if (!S.every(esEnt) || mcd(mcd(a, b), S[2]) > 1 || mcd(mcd(c, d), S[5]) > 1) { if (Math.random() < 0.02) { x = rInt(...xy); y = rInt(...xy); } continue; }
        return { filas: [fila([a, b], S[2], V2), fila([c, d], S[5], V2)], vars: V2, sols: [[x, y]], S };
    }
};

// Ecuación a partir de términos (k/d)·(ax + by + c). Devuelve texto, coeficientes y m.c.m.
const grupo = (g) => suma([g.a, 'x'], [g.b, 'y'], [g.c, '']);
const varios = (g) => [g.a, g.b, g.c].filter(Boolean).length > 1;
const escribir = (g, k, d, primero) => {
    const a = Math.abs(k), P = grupo(g);
    let cuerpo;
    if (d === 1) cuerpo = varios(g) ? (a === 1 && primero && k > 0 ? P : `${a === 1 ? '' : a}(${P})`) : null;
    else cuerpo = `FRAC(${varios(g) && a !== 1 ? `${a}(${P})` : varios(g) ? P : grupo({ a: g.a * a, b: g.b * a, c: g.c * a })},${d})`;
    if (cuerpo === null) return term(k * (g.a || g.b || g.c), g.a ? 'x' : g.b ? 'y' : '', primero);
    return (primero ? (k < 0 ? MENOS : '') : k < 0 ? ` ${MENOS} ` : ' + ') + cuerpo;
};
const ladoTxt = (L, f) => L.map((t, i) => escribir(t.g, f ? (t.k * f) / t.d : t.k, f ? 1 : t.d, i === 0)).join('') || '0';
const ecuacionDe = (izq, der) => {
    const M = [...izq, ...der].reduce((m, t) => mcm(m, t.d), 1);
    const co = [0, 0, 0];
    [[izq, 1], [der, -1]].forEach(([L, s]) => L.forEach((t) => ['a', 'b', 'c'].forEach((q, i) => { co[i] += (s * t.k * t.g[q] * M) / t.d; })));
    return { M, n: simplificar([co[0], co[1], -co[2]]), txt: `${ladoTxt(izq)} = ${ladoTxt(der)}`, sinDen: `${ladoTxt(izq, M)} = ${ladoTxt(der, M)}` };
};
const K = (c) => ({ k: c, d: 1, g: { a: 0, b: 0, c: 1 } });
const val = (t, x, y) => (t.k * (t.g.a * x + t.g.b * y + t.g.c)) / t.d;
const G = (a, b, c) => ({ a, b, c });
// Moldes de ecuaciones: devuelven [términos izquierda, términos derecha (sin el número final)]
const moldes = {
    par1: () => [[{ k: pick([2, 3, 4, 5]), d: 1, g: G(1, 0, rNZ(-5, 5)) }, { k: rNZ(-4, 4), d: 1, g: G(0, 1, 0) }], []],
    par2: () => [[{ k: pick([2, 3, 4]), d: 1, g: G(1, 0, rNZ(-5, 5)) }, { k: pick([2, 3, -2, -3]), d: 1, g: G(0, 1, rNZ(-5, 5)) }], []],
    par3: () => [[{ k: pick([2, 3, 4, 5]), d: 1, g: G(1, pick([1, -1]), 0) }, { k: pick([2, -2, 3, -1]), d: 1, g: G(pick([1, 2]), 0, rNZ(-4, 4)) }], [{ k: rNZ(-4, 4), d: 1, g: G(0, 1, 0) }]],
    par4: () => [[{ k: pick([2, 3, 4]), d: 1, g: G(pick([1, 2]), pick([-1, 1, 2]), rNZ(-4, 4)) }], [{ k: pick([2, 3, -2, 5]), d: 1, g: G(1, pick([1, -1]), 0) }]],
    den1: () => { const [p, q] = barajar([2, 3, 4, 5, 6]); return [[{ k: 1, d: p, g: G(1, 0, 0) }, { k: pick([1, -1]), d: q, g: G(0, 1, 0) }], []]; },
    simple: () => [[{ k: 1, d: 1, g: G(1, 0, 0) }, { k: rNZ(-3, 3), d: 1, g: G(0, 1, 0) }], []],
    den2: () => { const [p, q] = barajar([2, 3, 4, 5]); return [[{ k: 1, d: p, g: G(pick([1, 1, 2]), 0, rNZ(-5, 5)) }, { k: pick([1, -1]), d: q, g: G(0, pick([1, 1, 3]), rInt(-5, 5)) }], []]; },
    den3: () => { const [p, q] = barajar([2, 3, 4, 6]); return [[{ k: 1, d: p, g: G(1, pick([1, -1]), 0) }, { k: -1, d: q, g: G(pick([1, 2]), pick([1, -1]), rNZ(-3, 3)) }], []]; },
    den4: () => { const [p, q] = barajar([2, 3, 4, 5]); return [[{ k: 1, d: p, g: G(pick([1, 2]), 0, rNZ(-5, 5)) }, { k: -1, d: 1, g: G(0, 1, 0) }], [{ k: 1, d: q, g: G(pick([1, 3]), pick([1, -1]), 0) }]]; },
    pd1: () => { const [p, q] = barajar([2, 3, 4, 5]); return [[{ k: pick([2, 3]), d: p, g: G(1, 0, rNZ(-5, 5)) }, { k: pick([1, -1]), d: q, g: G(0, 1, rNZ(-4, 4)) }], []]; },
    pd2: () => { const [p, q] = barajar([2, 3, 4, 5, 6]); return [[{ k: pick([2, 3, 5]), d: p, g: G(1, 0, rNZ(-5, 5)) }, { k: pick([-2, -3, 2, 3]), d: q, g: G(0, 1, rNZ(-5, 5)) }], []]; },
    pd3: () => { const [p, q] = barajar([2, 3, 4, 6]); return [[{ k: pick([2, 3]), d: p, g: G(1, pick([1, -1]), rInt(-3, 3)) }, { k: -1, d: q, g: G(1, 0, rNZ(-4, 4)) }], [{ k: 1, d: 1, g: G(0, pick([1, 2]), 0) }]]; },
};
const NIVELES_MOLDE = {
    '2x2p': { facil: [['par1'], ['simple', 'par1']], medio: [['par2'], ['par1', 'par3']], dificil: [['par3', 'par4'], ['par4', 'par2']] },
    '2x2c': { facil: [['den1'], ['simple', 'simple', 'den1']], medio: [['den2', 'den1'], ['den1', 'simple', 'den2']], dificil: [['den3', 'den2'], ['den4', 'den2']] },
    '2x2pd': { facil: [['pd1'], ['simple', 'par1']], medio: [['pd1', 'pd2'], ['pd1', 'den1']], dificil: [['pd2', 'pd3'], ['pd3', 'pd2']] },
};
const genMolde = (tipo, dif) => {
    const niv = NIVELES_MOLDE[tipo][dif] || NIVELES_MOLDE[tipo].facil;
    for (;;) {
        const x = rInt(-7, 9), y = rInt(-7, 9);
        const eqs = [];
        for (const lista of niv) {
            for (let it = 0; it < 60; it++) {
                const [izq, der] = moldes[pick(lista)]();
                if ([...izq, ...der].some((t) => t.d > 1 && varios(t.g) && mcd(mcd(t.g.a, t.g.b), mcd(t.g.c, t.d)) > 1)) continue;
                if ([...izq, ...der].some((t) => t.d > 1 && mcd(t.k, t.d) > 1)) continue;
                const c = izq.reduce((s, t) => s + val(t, x, y), 0) - der.reduce((s, t) => s + val(t, x, y), 0);
                if (!esEnt(c) || Math.abs(c) > 40) continue;
                const e = ecuacionDe(izq, Math.abs(c) < 1e-9 && der.length ? der : [...der, K(Math.round(c))]);
                if (Math.max(...e.n.slice(0, 2).map(Math.abs)) > 30) continue;
                eqs.push(e);
                break;
            }
        }
        if (eqs.length < 2) continue;
        const S = [...eqs[0].n, ...eqs[1].n];
        if (!det2(S[0], S[1], S[3], S[4]) || !S[0] || !S[1] || !S[3] || !S[4]) continue;
        const previos = [];
        eqs.forEach((e, i) => { if (e.M > 1) previos.push({ t: `En la (${i + 1}) multiplicamos todo por el m.c.m. de los denominadores, ${e.M}:`, m: [e.sinDen] }); });
        previos.push({ t: 'Quitamos paréntesis, agrupamos y simplificamos. Queda el sistema en forma general:', sis: [fila(S.slice(0, 2), S[2], V2), fila(S.slice(3, 5), S[5], V2)] });
        return { filas: eqs.map((e) => e.txt), vars: V2, sols: [[x, y]], S, previos };
    }
};

// ═════════════════════════════════════════════════════════════════════════════
//  CLASIFICACIÓN Y PARÁMETROS
// ═════════════════════════════════════════════════════════════════════════════
export const OPC_CLASIF = ['Compatible determinado', 'Compatible indeterminado', 'Incompatible'];
const ABREV = { SCD: 0, SCI: 1, SI: 2 };
const genClasif = (dif, opc) => {
    const t = ['SCD', 'SCI', 'SI'].includes(opc) ? opc : pick(['SCD', 'SCI', 'SI']);
    if (dif === 'dificil') {
        for (;;) {
            const A = [0, 1].map(() => [rNZ(-3, 3), rNZ(-3, 3), rInt(-3, 3), rInt(-6, 8)]);
            const p = pick([1, 2, -1]), q = pick([1, -1, 2]);
            // incompatible: a veces con dos planos paralelos, a veces en «prisma»
            let f = t === 'SI' && Math.random() < 0.4 ? A[0].map((v) => p * v) : A[0].map((v, i) => p * v + q * A[1][i]);
            if (t === 'SI') f[3] += rNZ(-4, 4);
            if (t === 'SCD') f = [f[0], f[1], f[2] + rNZ(-2, 2), f[3]];
            const M = barajar([...A, f]);
            if (M.some((r) => r.slice(0, 3).filter(Boolean).length < 2)) continue;
            const g = gauss(M, V3);
            if (g.tipo !== t || (g.sol && !g.sol.every(esEnt))) continue;
            return { filas: M.map((r) => fila(r.slice(0, 3), r[3], V3)), vars: V3, sols: g.sol ? [g.sol] : [], pasos: [...g.pasos, ...(t === 'SCD' ? ['Tiene una única solución: es compatible determinado.'] : [])], opciones: OPC_CLASIF, correcta: ABREV[t], sinGrafica: true, planos: M };
        }
    }
    for (;;) {
        const a = rNZ(-5, 5), b = rNZ(-5, 5), x = rInt(-4, 5), y = rInt(-4, 5), c = a * x + b * y;
        if (mcd(a, b) > 1 || !c) continue;
        const k = dif === 'facil' ? pick([2, 3, -1, -2]) : pick([3, -2, 4, -3, 5]);
        let d = a * k, e = b * k, f = c * k;
        if (t === 'SI') f += rNZ(-6, 6);
        if (t === 'SCD') { d = rNZ(-5, 5); e = rNZ(-5, 5); if (!det2(a, b, d, e)) continue; f = d * x + e * y; }
        const S = [a, b, c, d, e, f];
        const r = (p, q) => `FRAC(${F(p)},${F(q)})`;
        const pasos = t === 'SCD'
            ? [{ t: 'Comparamos los coeficientes:', m: [`${r(a, d)} ≠ ${r(b, e)}`] }, 'Las rectas tienen distinta pendiente: se cortan en un punto. Es compatible determinado (una solución).', { t: 'La solución es:', m: [par(x, y)] }]
            : t === 'SCI'
                ? [{ t: 'Comparamos coeficientes y términos independientes:', m: [`${r(a, d)} = ${r(b, e)} = ${r(c, f)}`] }, `La segunda ecuación es la primera multiplicada por ${T(k)}: son la misma recta. Es compatible indeterminado (infinitas soluciones).`]
                : [{ t: 'Comparamos coeficientes y términos independientes:', m: [f ? `${r(a, d)} = ${r(b, e)} ≠ ${r(c, f)}` : `${r(a, d)} = ${r(b, e)}`] }, `Al multiplicar la primera por ${T(k)} los primeros miembros coinciden, pero ${T(c * k)} ≠ ${T(f)}: son rectas paralelas. Es incompatible (sin solución).`];
        return { filas: [fila([a, b], c, V2), fila([d, e], f, V2)], vars: V2, sols: t === 'SCD' ? [[x, y]] : [], pasos, opciones: OPC_CLASIF, correcta: ABREV[t], S };
    }
};
const genParam = (dif) => {
    if (dif !== 'dificil') {
        for (;;) {
            const a = rNZ(1, 4), b = rNZ(-5, 5), k = pick([2, 3, -1, -2, 4]), c = rNZ(-8, 8), ind = Math.random() < 0.5;
            const m = b * k, d = a * k, e = ind ? c * k : c * k + rNZ(-5, 5);
            const enX = dif === 'medio' && Math.random() < 0.5;
            const f2 = enX ? `${term(b * k, 'y', true)} + mx = ${F(e)}` : `${term(d, 'x', true)} + my = ${F(e)}`;
            const M = enX ? d : m;
            return {
                filas: [fila([a, b], c, V2), enX ? `mx${term(b * k, 'y', false)} = ${F(e)}` : f2], vars: ['m'], sols: [[M]], sinGrafica: true,
                pregunta: ind ? '¿Para qué valor de m el sistema es compatible indeterminado?' : '¿Para qué valor de m el sistema es incompatible?',
                pasos: [
                    { t: 'Los coeficientes de las incógnitas tienen que ser proporcionales (Δ = 0):', m: enX ? [`${F(a * b * k)} ${MENOS} ${FP(b)}·m = 0`, `m = ${F(M)}`] : [`${lin(a, -b * d, 'm')} = 0`, `m = ${F(M)}`] },
                    ind ? `Con m = ${T(M)} la segunda ecuación es la primera multiplicada por ${T(k)}: infinitas soluciones (S.C.I.).` : `Con m = ${T(M)} los primeros miembros son proporcionales (×${T(k)}), pero ${T(c * k)} ≠ ${T(e)}: no hay solución (S.I.).`,
                    `Para cualquier otro valor, m ≠ ${T(M)}, el sistema es compatible determinado.`,
                ],
            };
        }
    }
    for (;;) {
        const A = [0, 1].map(() => [rNZ(-2, 3), rNZ(-3, 3), rNZ(-3, 3)]), [p, q] = [rNZ(-3, 3), rNZ(-3, 3)];
        const al = det2(A[0][0], A[0][1], A[1][0], A[1][1]);
        // det desarrollado por la 3.ª fila: p·A31 − q·A32 + m·A33
        const be = p * det2(A[0][1], A[0][2], A[1][1], A[1][2]) - q * det2(A[0][0], A[0][2], A[1][0], A[1][2]);
        if (!al || Math.abs(be) > 30 || !esEnt(be / al)) continue;
        const m = -be / al || 0;
        if (Math.abs(m) > 9) continue;
        const b = [rInt(-5, 6), rInt(-5, 6), rInt(-5, 6)];
        const g = gauss([[...A[0], b[0]], [...A[1], b[1]], [p, q, m, b[2]]], V3);
        return {
            filas: [fila(A[0], b[0], V3), fila(A[1], b[1], V3), `${suma([p, 'x'], [q, 'y'])} + mz = ${F(b[2])}`], vars: ['m'], sols: [[m]], sinGrafica: true,
            planos: [[...A[0], b[0]], [...A[1], b[1]], [p, q, m, b[2]]], planosNota: `Con m = ${T(m)}:`,
            pregunta: '¿Para qué valor de m el sistema NO es compatible determinado?',
            pasos: [
                { t: 'Calculamos el determinante de la matriz de coeficientes:', mat: { pre: '|A| =', det: true, filas: [A[0], A[1], [p, q, 'm']] }, m: [`|A| = ${lin(al, be, 'm')}`] },
                { t: 'Igualamos a cero:', m: [`${lin(al, be, 'm')} = 0`, `m = ${F(m)}`] },
                `Si m ≠ ${T(m)}: rango(A) = rango(A*) = 3 = n.º de incógnitas → compatible determinado.`,
                g.tipo === 'SI' ? `Si m = ${T(m)}: rango(A) = ${g.rango} y rango(A*) = ${g.rango + 1} → incompatible (Rouché-Frobenius).` : `Si m = ${T(m)}: rango(A) = rango(A*) = ${g.rango} < 3 → compatible indeterminado (Rouché-Frobenius).`,
            ],
        };
    }
};

// ═════════════════════════════════════════════════════════════════════════════
//  3×3
// ═════════════════════════════════════════════════════════════════════════════
const det3 = (M) => M[0][0] * det2(M[1][1], M[1][2], M[2][1], M[2][2]) - M[0][1] * det2(M[1][0], M[1][2], M[2][0], M[2][2]) + M[0][2] * det2(M[1][0], M[1][1], M[2][0], M[2][1]);
const gen3x3 = (dif) => {
    const R = { facil: [[0, 5], [1, 1, 2, -1, 0, 1]], medio: [[-4, 5], [1, 2, -1, -2, 3, 1, 0]], dificil: [[-6, 7], [1, 2, 3, -1, -2, -3, 4, 5, -4]] }[dif] || [[0, 5], [1, 1, 2, -1]];
    for (;;) {
        const s = V3.map(() => rInt(...R[0]));
        const M = [0, 1, 2].map(() => V3.map(() => pick(R[1])));
        if (dif === 'facil' && M[0].some((v) => v !== 1 && v !== -1)) continue;
        if (M.some((f) => f.filter(Boolean).length < (dif === 'dificil' ? 3 : 2) || f.find(Boolean) < 0)) continue;
        const D = det3(M);
        if (!D || Math.abs(D) > (dif === 'dificil' ? 60 : 24)) continue;
        const b = M.map((f) => f.reduce((t, v, i) => t + v * s[i], 0));
        const A = M.map((f, i) => [...f, b[i]]);
        const res = resolver3(A);
        if (!res) continue;
        return { filas: A.map((f) => fila(f.slice(0, 3), f[3], V3)), vars: V3, sols: [s], pasosPor: res, matriz: A, planos: A, sinGrafica: true };
    }
};
// Pasos de un 3×3 compatible determinado por los tres métodos; null si las cuentas se disparan
const resolver3 = (A, previos = []) => {
    const M = A.map((f) => f.slice(0, 3)), b = A.map((f) => f[3]), D = det3(M);
    const g = gauss(A, V3), gEc = gauss(A, V3, true);
    if (!D || g.A.some((f) => f.some((v) => Math.abs(v) > 200))) return null;
    const col = (k) => M.map((f, i) => f.map((v, j) => (j === k ? b[i] : v)));
    const cramer = [
        { t: 'Determinante de la matriz de coeficientes (regla de Sarrus):', mat: { pre: '|A| =', det: true, filas: M }, m: [`|A| = ${F(D)} ≠ 0`] },
        ...V3.map((v, k) => ({ t: `Cambiamos la columna de ${v} por los términos independientes:`, mat: { pre: `Δ${v} =`, det: true, filas: col(k) }, m: [`Δ${v} = ${F(det3(col(k)))}`, `${v} = FRAC(${F(det3(col(k)))},${F(D)})${esEnt(det3(col(k)) / D) && Math.abs(D) !== 1 ? ` = ${F(det3(col(k)) / D)}` : ''}`] })),
    ];
    return (m) => [...previos, ...(m === 'cramer' ? cramer : m === 'gauss' ? g.pasos : gEc.pasos)];
};

// ── 3×3 con paréntesis y denominadores ───────────────────────────────────────
// Término (k/d)·(ax + by + cz + e); g = { x, y, z, c }
const grupo3 = (g) => suma([g.x, 'x'], [g.y, 'y'], [g.z, 'z'], [g.c, '']);
const varios3 = (g) => [g.x, g.y, g.z, g.c].filter(Boolean).length > 1;
const escribir3 = (g, k, d, primero) => {
    const a = Math.abs(k), P = grupo3(g);
    let cuerpo;
    if (d === 1) cuerpo = varios3(g) ? (a === 1 && primero && k > 0 ? P : `${a === 1 ? '' : a}(${P})`) : null;
    else cuerpo = `FRAC(${varios3(g) && a !== 1 ? `${a}(${P})` : varios3(g) ? P : grupo3({ x: g.x * a, y: g.y * a, z: g.z * a, c: g.c * a })},${d})`;
    if (cuerpo === null) { const v = ['x', 'y', 'z', 'c'].find((q) => g[q]); return term(k * g[v], v === 'c' ? '' : v, primero); }
    return (primero ? (k < 0 ? MENOS : '') : k < 0 ? ` ${MENOS} ` : ' + ') + cuerpo;
};
const lado3 = (L, f) => L.map((t, i) => escribir3(t.g, f ? (t.k * f) / t.d : t.k, f ? 1 : t.d, i === 0)).join('') || '0';
const termino3 = (dif) => {
    const vars = ['x', 'y', 'z'].filter((v) => barajar(['x', 'y', 'z']).slice(0, dif === 'facil' ? 1 : pick([1, 2, 2])).includes(v) || false);
    if (!vars.length) vars.push(pick(['x', 'y', 'z']));
    const g = { x: 0, y: 0, z: 0, c: 0 };
    vars.forEach((v) => { g[v] = pick([1, 1, 1, -1, 2]); });
    if (dif !== 'facil' && Math.random() < 0.55) g.c = rNZ(-5, 5);
    if (g[vars[0]] < 0) g[vars[0]] = -g[vars[0]];
    if (vars.length === 1 && !g.c) g[vars[0]] = 1; // un solo término: el número va en k
    const d = pick(dif === 'facil' ? [2, 3, 4, 1] : [2, 3, 4, 5, 6, 1]);
    const k = d === 1 ? pick([2, 3, -2]) : pick(dif === 'dificil' ? [1, 1, -1, 2, 3, -2] : [1, 1, -1]);
    return { k, d, g };
};
const gen3x3c = (dif) => {
    for (let vuelta = 0; ; vuelta++) {
        const s = [rInt(-4, 6), rInt(-4, 6), rInt(-4, 6)];
        const val3 = (t) => (t.k * (t.g.x * s[0] + t.g.y * s[1] + t.g.z * s[2] + t.g.c)) / t.d;
        const nDen = dif === 'facil' ? 2 : 3;
        const eqs = [];
        for (let e = 0; e < 3; e++) {
            const conDen = e < nDen;
            for (let it = 0; it < 80; it++) {
                const izq = conDen ? [termino3(dif), termino3(dif), ...(dif === 'dificil' && Math.random() < 0.3 ? [termino3(dif)] : [])] : [{ k: 1, d: 1, g: { x: pick([1, 2]), y: 0, z: 0, c: 0 } }, { k: pick([1, -1, 2]), d: 1, g: { x: 0, y: 1, z: 0, c: 0 } }, { k: pick([1, -1, 3]), d: 1, g: { x: 0, y: 0, z: 1, c: 0 } }];
                const der = conDen && dif === 'dificil' && Math.random() < 0.35 ? [termino3(dif)] : [];
                if (izq.length + der.length > 3) continue;
                const todos = [...izq, ...der];
                if (todos.some((t) => t.d > 1 && (mcd(t.k, t.d) > 1 || (varios3(t.g) && mcd(mcd(t.g.x, t.g.y), mcd(t.g.z, t.g.c)) > 1)))) continue;
                if (conDen && !todos.some((t) => t.d > 1)) continue;
                const c = izq.reduce((q, t) => q + val3(t), 0) - der.reduce((q, t) => q + val3(t), 0);
                if (!esEnt(c) || Math.abs(c) > 40) continue;
                const derTot = [...der, { k: Math.round(c), d: 1, g: { x: 0, y: 0, z: 0, c: 1 } }].filter((t) => t.k || !der.length);
                const M = todos.reduce((m, t) => mcm(m, t.d), 1);
                const co = [0, 0, 0, 0];
                [[izq, 1], [derTot, -1]].forEach(([L, sg]) => L.forEach((t) => ['x', 'y', 'z', 'c'].forEach((q, i) => { co[i] += (sg * t.k * t.g[q] * M) / t.d; })));
                const n = simplificar([co[0], co[1], co[2], -co[3]]);
                if (n.slice(0, 3).filter(Boolean).length < 2 || n.some((v) => Math.abs(v) > 40)) continue;
                eqs.push({ M, n, txt: `${lado3(izq)} = ${lado3(derTot)}`, sinDen: `${lado3(izq, M)} = ${lado3(derTot, M)}` });
                break;
            }
        }
        if (eqs.length < 3) continue;
        const A = barajar(eqs.map((e, i) => ({ ...e, i }))).map((e) => e);
        const Mat = A.map((e) => e.n);
        if (!det3(Mat.map((f) => f.slice(0, 3)))) continue;
        const previos = [];
        A.forEach((e, i) => { if (e.M > 1) previos.push({ t: `En la (${i + 1}) multiplicamos todo por el m.c.m. de los denominadores, ${e.M}:`, m: [e.sinDen] }); else if (e.sinDen !== e.txt) previos.push({ t: `En la (${i + 1}) quitamos paréntesis:`, m: [e.sinDen] }); });
        previos.push({ t: 'Quitamos paréntesis, agrupamos y simplificamos. El sistema queda en forma general:', sis: Mat.map((f) => fila(f.slice(0, 3), f[3], V3)) });
        const res = resolver3(Mat, previos);
        if (!res) continue;
        return { filas: A.map((e) => e.txt), vars: V3, sols: [s], pasosPor: res, matriz: Mat, planos: Mat, sinGrafica: true };
    }
};

// ═════════════════════════════════════════════════════════════════════════════
//  NO LINEALES
//  Cada ejercicio dice qué técnicas admite (e.metodos, la primera es la más natural)
//  y trae la resolución por cada una (e.pasosPor):
//    sustitucion → despejar una incógnita (o una expresión) y sustituirla en la otra
//    reduccion   → sumar o restar las ecuaciones (multiplicando alguna por un número)
//    cambio      → cambio de variable, resolver y deshacer el cambio
// ═════════════════════════════════════════════════════════════════════════════
const raicesTxt = (v, rs) => [...new Set(rs.map(F))].map((r) => `${v} = ${r}`).join('   ó   ');
// Ecuación de 2.º grado simplificada
const ec2 = (a, b, c, v = 'x') => { const [A, B, C] = simplificar([a, b, c]); return `${cuad(A, B, C, v)} = 0`; };
const unicos = (sols) => sols.filter((s, i) => sols.findIndex((t) => t.every((v, k) => Math.abs(v - s[k]) < 1e-9)) === i);
const yDeCada = (sols, v = 'y') => sols.map((t) => (v === 'y' ? `x = ${F(t[0])}   ⇒   y = ${F(t[1])}` : `y = ${F(t[1])}   ⇒   x = ${F(t[0])}`));
export const TECNICAS = { sustitucion: 'Sustitución', reduccion: 'Reducción', cambio: 'Cambio de variable' };
// { sustitucion: [...], reduccion: [...] } → metodos + pasosPor (la primera clave es la natural)
const tecnicas = (porMetodo) => {
    const metodos = Object.keys(porMetodo);
    return { metodos, pasosPor: (m) => porMetodo[metodos.includes(m) ? m : metodos[0]] };
};
// Sistema lineal en dos «bloques» (√x y √y, 1/x y 1/y, 2ˣ y 3ʸ, x² e y²…): las tres técnicas.
//   S: coeficientes enteros · Bq: los bloques · previo(nombres): pasos antes de resolver (p. ej. quitar
//   denominadores) · deshacer: paso final con los valores de los bloques
//   orig: los coeficientes tal como se ven (p. ej. con fracciones) para escribir el sistema del cambio
const bloques = (S, Bq, previo, deshacer, natural = 'cambio', orig = S) => {
    const txt = Bq.map(aTexto).join(' y ');
    const porMetodo = {
        cambio: [
            { t: `Cambio de variable: u = ${aTexto(Bq[0])}, v = ${aTexto(Bq[1])}. El sistema queda lineal:`, m: [`u = ${Bq[0]}`, `v = ${Bq[1]}`], sis: [fila(orig.slice(0, 2), orig[2], ['u', 'v']), fila(orig.slice(3, 5), orig[5], ['u', 'v'])] },
            ...previo(['u', 'v']),
            ...pasos2x2(S, 'reduccion', ['u', 'v'], false),
            deshacer('cambio'),
        ],
        reduccion: [
            `Sin cambiar de variable: ${txt} se tratan como si fueran incógnitas y se suman o restan las ecuaciones para que desaparezca una.`,
            ...previo(Bq),
            ...pasos2x2(S, 'reduccion', Bq, false),
            deshacer('otro'),
        ],
        sustitucion: [
            `Despejamos uno de los bloques (${txt}) en una ecuación y lo sustituimos en la otra.`,
            ...previo(Bq),
            ...pasos2x2(S, 'sustitucion', Bq, false),
            deshacer('otro'),
        ],
    };
    const orden = [natural, ...['cambio', 'reduccion', 'sustitucion'].filter((m) => m !== natural)];
    return tecnicas(Object.fromEntries(orden.map((m) => [m, porMetodo[m]])));
};
const nada = () => [];

// y = x² + bx + c con una recta
const genParabola = (dif) => {
    const r1 = rInt(-4, 4), r2 = dif === 'facil' ? r1 + rInt(1, 4) : Math.random() < 0.15 ? r1 : r1 + rInt(1, 6);
    const a = dif === 'dificil' ? pick([1, -1, 2]) : 1, m = rNZ(-3, 4), n = rInt(-5, 6);
    const B = -a * (r1 + r2) + m, C = a * r1 * r2 + n;
    const sols = unicos([[r1, m * r1 + n], [r2, m * r2 + n]]);
    const despejadas = dif === 'facil';
    const f1 = despejadas ? `y = ${cuad(a, B, C)}` : `${cuad(a, B, 0)} ${MENOS} y = ${F(-C)}`;
    const f2 = despejadas ? `y = ${lin(m, n)}` : `${suma([m, 'x'], [-1, 'y'])} = ${F(-n)}`;
    const final = [
        { t: 'Resolvemos la ecuación de segundo grado:', m: [ec2(a, -a * (r1 + r2), a * r1 * r2), raicesTxt('x', [r1, r2])] },
        { t: `Calculamos la y de cada solución con y = ${aTexto(lin(m, n))}:`, m: yDeCada(sols) },
        r1 === r2 ? 'Solo hay una solución: la recta es tangente a la parábola.' : 'Hay dos soluciones: la recta corta a la parábola en dos puntos.',
    ];
    return {
        filas: [f1, f2], vars: V2, sols,
        ...tecnicas({
            sustitucion: [
                { t: despejadas ? 'La y ya está despejada en las dos: sustituimos la de la recta en la parábola (es igualar):' : 'Despejamos y en las dos ecuaciones y sustituimos (igualamos):', m: [`${cuad(a, B, C)} = ${lin(m, n)}`] },
                ...final,
            ],
            reduccion: [
                { t: 'Restamos las dos ecuaciones: la y desaparece.', m: [despejadas ? `0 = ${cuad(a, B - m, C - n)}` : `${cuad(a, B - m, 0)} = ${F(-C + n)}`] },
                ...final,
            ],
        }),
    };
};
// x² + y² = r con una recta
const genCirc = (dif) => {
    if (dif !== 'dificil') {
        let p, q; do { p = rInt(-6, 7); q = rInt(-6, 7); } while (!p || !q || Math.abs(p) === Math.abs(q));
        const s = p + q, R = p * p + q * q, menos = Math.random() < 0.4; // x − y = s ó x + y = s
        const sols = menos ? [[p, -q], [q, -p]] : [[p, q], [q, p]];
        const des = menos ? `x = ${lin(1, s, 'y')}` : `x = ${suma([s, ''], [-1, 'y'])}`;
        return {
            filas: [`x² + y² = ${R}`, menos ? `x ${MENOS} y = ${F(s)}` : `x + y = ${F(s)}`], vars: V2, sols,
            ...tecnicas({
                sustitucion: [
                    { t: 'Despejamos x en la ecuación de primer grado:', m: [des] },
                    { t: 'Sustituimos en la primera y desarrollamos el cuadrado:', m: [`(${des.slice(4)})² + y² = ${R}`, ec2(2, menos ? 2 * s : -2 * s, s * s - R, 'y')] },
                    { t: 'Resolvemos la ecuación de segundo grado:', m: [raicesTxt('y', sols.map((t) => t[1]))] },
                    { t: 'Hallamos la x de cada una con el despeje:', m: yDeCada(sols, 'x') },
                ],
            }),
        };
    }
    for (;;) {
        const m = pick([2, -2, 3, -3]), x = rInt(-5, 5), y = rInt(-9, 9), n = y - m * x, R = x * x + y * y;
        const x2 = -(2 * m * n) / (1 + m * m) - x;
        if (!esEnt(x2) || x2 === x || R < 5) continue;
        const sols = [[x, y], [x2, m * x2 + n]];
        return {
            filas: [`x² + y² = ${R}`, `${suma([m, 'x'], [-1, 'y'])} = ${F(-n)}`], vars: V2, sols,
            ...tecnicas({
                sustitucion: [
                    { t: 'Despejamos y en la segunda:', m: [`y = ${lin(m, n)}`] },
                    { t: 'Sustituimos en la primera y agrupamos:', m: [`x² + (${lin(m, n)})² = ${R}`, ec2(1 + m * m, 2 * m * n, n * n - R)] },
                    { t: 'Resolvemos:', m: [raicesTxt('x', [x, x2])] },
                    { t: 'Hallamos la y de cada una:', m: yDeCada(sols) },
                ],
            }),
        };
    }
};
// xy = p con una recta
const genProducto = (dif) => {
    let p, q; do { p = rNZ(-8, 9); q = rNZ(-8, 9); } while (p === q || p === -q);
    if (dif === 'facil') {
        p = Math.abs(p); q = Math.abs(q); if (p === q) q = p + 1;
        return {
            filas: [`x + y = ${p + q}`, `xy = ${p * q}`], vars: V2, sols: [[p, q], [q, p]],
            ...tecnicas({
                sustitucion: [
                    { t: 'Despejamos y en la primera:', m: [`y = ${p + q} ${MENOS} x`] },
                    { t: 'Sustituimos en la segunda:', m: [`x(${p + q} ${MENOS} x) = ${p * q}`, ec2(1, -(p + q), p * q), raicesTxt('x', [p, q])] },
                    { t: 'Hallamos la y de cada una:', m: yDeCada([[p, q], [q, p]]) },
                ],
            }),
        };
    }
    for (;;) {
        const a = dif === 'medio' ? 1 : pick([2, 3, 1]), b = pick([1, -1, 2, -2]), x = rNZ(-7, 8), y = rNZ(-7, 8), c = a * x + b * y, k = x * y;
        const x2 = c / a - x;
        if (Math.abs(x2) < 1e-9 || Math.abs(x2 - x) < 1e-9 || !esEnt(2 * x2)) continue;
        const sols = [[x, y], [x2, k / x2]];
        return {
            filas: [fila([a, b], c, V2), `xy = ${F(k)}`], vars: V2, sols,
            ...tecnicas({
                sustitucion: [
                    { t: 'Despejamos y en la segunda (x ≠ 0):', m: [`y = ${k < 0 ? MENOS : ''}FRAC(${Math.abs(k)},x)`] },
                    { t: 'Sustituimos en la primera y multiplicamos todo por x:', m: [`${term(a, 'x', true)} ${b * k < 0 ? MENOS : '+'} FRAC(${Math.abs(b * k)},x) = ${F(c)}`, ec2(a, -c, b * k)] },
                    { t: 'Resolvemos la ecuación de segundo grado:', m: [raicesTxt('x', [x, x2])] },
                    { t: 'Hallamos la y de cada una:', m: yDeCada(sols) },
                ],
            }),
        };
    }
};
// ax² + by² = c ; dx² + ey² = f  (hasta 4 soluciones)
const genDosCuadrados = (dif) => {
    for (;;) {
        const x = rInt(dif === 'facil' ? 1 : 0, 6), y = rInt(1, 6), cf = dif === 'facil' ? [1, 1, 2, -1] : [1, 2, 3, -1, -2, -3, 4];
        const [a, b, c, d] = [pick(cf), pick(cf), pick(cf), pick(cf)];
        if (a < 0 || c < 0 || !det2(a, b, c, d)) continue;
        const S = [a, b, a * x * x + b * y * y, c, d, c * x * x + d * y * y];
        const sols = unicos([[x, y], [x, -y], [-x || 0, y], [-x || 0, -y]]);
        const W = ['x²', 'y²'];
        const raiz = (modo) => ({
            t: modo === 'cambio' ? 'Deshacemos el cambio (u = x², v = y²) haciendo la raíz cuadrada, ¡con los dos signos!' : 'Hacemos la raíz cuadrada, ¡con los dos signos!',
            m: [x ? `x² = ${x * x}   ⇒   x = ±${x}` : 'x² = 0   ⇒   x = 0', `y² = ${y * y}   ⇒   y = ±${y}`, `Combinando los signos salen ${sols.length} soluciones.`],
        });
        return { filas: [fila([a, b], S[2], W), fila([c, d], S[5], W)], vars: V2, sols, ...bloques(S, W, nada, raiz, 'reduccion') };
    }
};
// x² − y² = a ; x ± y = b  (identidad notable)
const genIdentidad = (dif) => {
    let x, y; do { x = rNZ(-8, 10); y = rNZ(-8, 9); } while (Math.abs(x) === Math.abs(y));
    const mas = Math.random() < 0.5, b = mas ? x + y : x - y, o = mas ? x - y : x + y, a = x * x - y * y;
    const k = dif === 'dificil' ? pick([2, 3]) : 1;
    const des = mas ? `x = ${suma([b, ''], [-1, 'y'])}` : `x = ${lin(1, b, 'y')}`;
    return {
        filas: [k === 1 ? `x² ${MENOS} y² = ${F(a)}` : `${k}x² ${MENOS} ${k}y² = ${F(k * a)}`, `x ${mas ? '+' : MENOS} y = ${F(b)}`], vars: V2, sols: [[x, y]],
        ...tecnicas({
            sustitucion: [
                ...(k === 1 ? [] : [{ t: `Dividimos la primera entre ${k}:`, m: [`x² ${MENOS} y² = ${F(a)}`] }]),
                { t: 'Factorizamos con «suma por diferencia» para que aparezca la expresión de la segunda ecuación:', m: [`(x + y)(x ${MENOS} y) = ${F(a)}`] },
                { t: `Sustituimos la expresión x ${mas ? '+' : MENOS} y = ${T(b)} (sin despejar ninguna letra):`, m: [mas ? `${F(b)}·(x ${MENOS} y) = ${F(a)}` : `(x + y)·${FP(b)} = ${F(a)}`, `x ${mas ? MENOS : '+'} y = ${F(o)}`] },
                { t: 'Ya es un sistema lineal; sumando las dos ecuaciones:', sis: [`x ${mas ? '+' : MENOS} y = ${F(b)}`, `x ${mas ? MENOS : '+'} y = ${F(o)}`], m: [`2x = ${F(b + o)}`, `x = ${F(x)}`, `y = ${F(y)}`] },
            ],
            ...(k === 1 ? {
                reduccion: [
                    'También se puede despejar una letra y sustituir (sustitución clásica):',
                    { t: 'Despejamos x en la segunda:', m: [des] },
                    { t: 'Sustituimos en la primera: el término en y² se va.', m: [`(${des.slice(4)})² ${MENOS} y² = ${F(a)}`, `${lin(mas ? -2 * b : 2 * b, b * b, 'y')} = ${F(a)}`, `y = ${F(y)}`] },
                    { t: 'Volvemos al despeje:', m: [`x = ${F(x)}`] },
                ],
            } : {}),
        }),
    };
};
// x² + y² = a ; xy = b
const genSimetrico = (dif) => {
    let x, y; do { x = rInt(1, 7); y = rNZ(-7, 7); } while (x === Math.abs(y));
    const R = x * x + y * y, P = x * y, s = x + y, d = x - y;
    const sols = unicos([[x, y], [y, x], [-x, -y], [-y, -x]]);
    const sust = [
        { t: 'Despejamos y en la segunda:', m: [`y = ${P < 0 ? MENOS : ''}FRAC(${Math.abs(P)},x)`] },
        { t: 'Sustituimos en la primera y multiplicamos por x²:', m: [`x² + FRAC(${P * P},x²) = ${R}`, `x⁴ ${MENOS} ${R}x² + ${P * P} = 0`] },
        { t: 'Es bicuadrada: hacemos el cambio t = x² (otra técnica dentro de esta):', m: [`t² ${MENOS} ${R}t + ${P * P} = 0`, raicesTxt('t', [x * x, y * y])] },
        { t: 'Deshacemos el cambio (x = ±√t) y hallamos y:', m: yDeCada(sols) },
    ];
    const red = [
        { t: 'Multiplicamos la segunda por 2 y la sumamos a la primera; después, la restamos:', m: [`x² + 2xy + y² = ${F(R)} + 2·${FP(P)} = ${s * s}`, `x² ${MENOS} 2xy + y² = ${F(R)} ${MENOS} 2·${FP(P)} = ${d * d}`] },
        { t: 'Son cuadrados de un binomio. Hacemos las raíces:', m: [`(x + y)² = ${s * s}   ⇒   x + y = ±${Math.abs(s)}`, `(x ${MENOS} y)² = ${d * d}   ⇒   x ${MENOS} y = ±${Math.abs(d)}`] },
        { t: 'Cada combinación de signos es un sistema lineal. Las soluciones son:', m: sols.map((q) => `x = ${F(q[0])},   y = ${F(q[1])}`) },
    ];
    return { filas: [`x² + y² = ${R}`, `xy = ${F(P)}`], vars: V2, sols, ...tecnicas(dif === 'dificil' ? { sustitucion: sust, reduccion: red } : { reduccion: red, sustitucion: sust }) };
};
// x² + xy = a ; x + y = s  (factor común)
const genFactor = () => {
    let x, s; do { x = rNZ(-7, 8); s = rNZ(-7, 9); } while (s === 1 || s === -1);
    const y = s - x, v = pick(['x', 'y']), w = v === 'x' ? 'y' : 'x', sol = v === 'x' ? [x, y] : [y, x];
    return {
        filas: [v === 'x' ? `x² + xy = ${F(x * s)}` : `y² + xy = ${F(x * s)}`, `x + y = ${F(s)}`], vars: V2, sols: [sol],
        ...tecnicas({
            sustitucion: [
                { t: `Sacamos factor común ${v} en la primera: aparece la expresión x + y.`, m: [`${v}(x + y) = ${F(x * s)}`] },
                { t: `Sustituimos la expresión x + y = ${T(s)}:`, m: [`${v}·${FP(s)} = ${F(x * s)}`, `${v} = ${F(x)}`] },
                { t: 'Sustituimos en la segunda:', m: [`x + y = ${F(s)}`, `${w} = ${F(y)}`] },
            ],
            reduccion: [
                'Despejando una letra también sale (sustitución clásica):',
                { t: `Despejamos ${w} en la segunda:`, m: [`${w} = ${suma([s, ''], [-1, v])}`] },
                { t: 'Sustituimos en la primera: el término en ' + v + '² se va.', m: [`${v}² + ${v}(${suma([s, ''], [-1, v])}) = ${F(x * s)}`, `${por(s, v)} = ${F(x * s)}`, `${v} = ${F(x)}`] },
                { t: 'Volvemos al despeje:', m: [`${w} = ${F(y)}`] },
            ],
        }),
    };
};
// y = kx³ con una recta por el origen
const genCubica = () => {
    const a = rInt(1, 4), k = pick([1, 1, 2]);
    const sols = [[-a, -k * a ** 3], [0, 0], [a, k * a ** 3]];
    const fin = [
        { t: 'Sacamos factor común (¡no dividas entre x, perderías una solución!):', m: [`${term(k, 'x', true)}(x² ${MENOS} ${a * a}) = 0`] },
        { t: 'Cada factor se iguala a cero:', m: ['x = 0', `x² = ${a * a}   ⇒   x = ±${a}`] },
        { t: 'Hallamos la y de cada una:', m: yDeCada(sols) },
    ];
    return {
        filas: [`y = ${term(k, 'x³', true)}`, `y = ${lin(k * a * a, 0)}`], vars: V2, sols,
        ...tecnicas({
            sustitucion: [{ t: 'Sustituimos la y de la recta en la otra (es igualar) y pasamos todo a un miembro:', m: [`${term(k, 'x³', true)} = ${lin(k * a * a, 0)}`, `${term(k, 'x³', true)} ${MENOS} ${lin(k * a * a, 0)} = 0`] }, ...fin],
            reduccion: [{ t: 'Restamos las dos ecuaciones: la y desaparece.', m: [`0 = ${term(k, 'x³', true)} ${MENOS} ${lin(k * a * a, 0)}`] }, ...fin],
        }),
    };
};
const POT = { parabola: genParabola, circ: genCirc, producto: genProducto, cuadrados: genDosCuadrados, simetrico: genSimetrico, factor: genFactor, cubica: genCubica, identidad: genIdentidad };
const genPotencias = (dif, opc) => (POT[opc] || {
    facil: () => pick([genParabola, genProducto, genIdentidad, genFactor, genDosCuadrados]),
    medio: () => pick([genParabola, genCirc, genProducto, genDosCuadrados, genSimetrico, genFactor, genIdentidad]),
    dificil: () => pick([genParabola, genCirc, genProducto, genDosCuadrados, genSimetrico, genCubica, genIdentidad]),
}[dif]?.() || genParabola)(dif);

// ── Con raíces ───────────────────────────────────────────────────────────────
// a√(x+p) + b√(y+q) = c …
const genRaicesCambio = (dif) => {
    for (;;) {
        const u = rInt(1, 6), v = rInt(0, 6), cf = dif === 'facil' ? [1, 1, 2, -1] : [1, 2, 3, -1, -2, -3];
        const [a, b, c, d] = [Math.abs(pick(cf)), pick(cf), Math.abs(pick(cf)), pick(cf)];
        if (!det2(a, b, c, d)) continue;
        const p = dif === 'dificil' ? rNZ(-5, 6) : 0, q = dif === 'dificil' ? rNZ(-5, 6) : 0;
        const S = [a, b, a * u + b * v, c, d, c * u + d * v], x = u * u - p, y = v * v - q;
        const rx = `SQRT(${lin(1, p)})`, ry = `SQRT(${lin(1, q, 'y')})`;
        const deshacer = (modo) => ({
            t: modo === 'cambio' ? 'Deshacemos el cambio y elevamos al cuadrado:' : 'Elevamos al cuadrado:',
            m: [`${rx} = ${u}   ⇒   ${lin(1, p)} = ${u * u}${p ? `   ⇒   x = ${F(x)}` : ''}`, `${ry} = ${v}   ⇒   ${lin(1, q, 'y')} = ${v * v}${q ? `   ⇒   y = ${F(y)}` : ''}`],
        });
        return { filas: [fila([a, b], S[2], [rx, ry]), fila([c, d], S[5], [rx, ry])], vars: V2, sols: [[x, y]], ...bloques(S, [rx, ry], nada, deshacer) };
    }
};
// √(ax + by + k) = r ; recta
const genRaizLineal = (dif) => {
    for (;;) {
        const x = rInt(-5, 9), y = rInt(-5, 9), a = pick([1, 1, 2, 3]), b = pick([1, -1, 2]), c = pick([1, 2]), d = pick([1, -1, -2]);
        const n = a * x + b * y, k = rNZ(-6, 6), r2 = n + (dif === 'facil' ? 0 : k);
        if (r2 < 1 || !esCuad(r2) || !det2(a, b, c, d)) continue;
        const r = raizC(r2), S = [a, b, n, c, d, c * x + d * y], dentro = dif === 'facil' ? suma([a, 'x'], [b, 'y']) : suma([a, 'x'], [b, 'y'], [k, '']);
        const ini = [{ t: 'Elevamos al cuadrado la primera ecuación y queda un sistema lineal:', m: [`${dentro} = ${r2}`], sis: [fila([a, b], n, V2), fila([c, d], S[5], V2)] }];
        const fin = `Comprobamos en la raíz: √${r2} = ${r} ✔`;
        return {
            filas: [`SQRT(${dentro}) = ${r}`, fila([c, d], S[5], V2)], vars: V2, sols: [[x, y]],
            ...tecnicas({ reduccion: [...ini, ...pasos2x2(S, 'reduccion', V2, false), fin], sustitucion: [...ini, ...pasos2x2(S, 'sustitucion', V2, false), fin] }),
        };
    }
};
// √(ax + b) = y ; y = x + c   → posible solución falsa
const genRaizRecta = () => {
    for (;;) {
        const r1 = rInt(-4, 9), r2 = rInt(-4, 9), c = rInt(-4, 5);
        if (r1 >= r2) continue;
        const a = r1 + r2 + 2 * c, b = c * c - r1 * r2;
        if (a < 1 || a > 12 || Math.abs(b) > 40) continue;
        const todas = [[r1, r1 + c], [r2, r2 + c]], sols = todas.filter((s) => s[1] >= 0), descartadas = todas.filter((s) => s[1] < 0);
        if (!sols.length) continue;
        const rz = `SQRT(${lin(a, b)})`;
        return {
            filas: [`${rz} = y`, c ? `${c > 0 ? `y ${MENOS} x` : `x ${MENOS} y`} = ${Math.abs(c)}` : `y ${MENOS} x = 0`], vars: V2, sols, descartadas,
            ...tecnicas({
                sustitucion: [
                    { t: 'Despejamos y en la segunda y sustituimos en la primera:', m: [`y = ${lin(1, c)}`, `${rz} = ${lin(1, c)}`] },
                    { t: 'Elevamos al cuadrado los dos miembros:', m: [`${lin(a, b)} = (${lin(1, c)})²`, ec2(1, 2 * c - a, c * c - b), raicesTxt('x', [r1, r2])] },
                    { t: 'Hallamos y:', m: todas.map((s) => `x = ${F(s[0])}   ⇒   y = ${F(s[1])}${s[1] < 0 ? '   ✘' : '   ✔'}`) },
                    descartadas.length ? `Una raíz cuadrada no puede dar un número negativo: se descarta (${descartadas[0].map(T).join(' ; ')}).` : 'Comprobamos: las dos cumplen la ecuación de la raíz.',
                ],
            }),
        };
    }
};
// √x + y = c ; x − y = d
const genRaizMixta = () => {
    const t = rInt(1, 6), x = t * t, y = rInt(-5, 8), c = t + y, d = x - y, t2 = -1 - t;
    const yDes = suma([c, ''], [-1, 'SQRT(x)']), yVal = `y = ${suma([c, ''], [-t, ''])} = ${F(y)}`.replace(/^y = (−?\d+) = \1$/, 'y = $1');
    const fin = (n) => [
        { t: `${n}Cambio de variable t = √x (x = t²):`, m: [`${cuad(1, 1, -(c + d), 't')} = 0`, raicesTxt('t', [t, t2])] },
        `t = √x no puede ser negativa: se descarta t = ${T(t2)}.`,
        { t: 'Deshacemos el cambio:', m: [`SQRT(x) = ${t}   ⇒   x = ${x}`, yVal] },
    ];
    return {
        filas: [`SQRT(x) + y = ${F(c)}`, `x ${MENOS} y = ${F(d)}`], vars: V2, sols: [[x, y]], descartadas: [[t2 * t2, c - t2]],
        ...tecnicas({
            reduccion: [{ t: 'Sumamos las dos ecuaciones: la y desaparece.', m: [`x + SQRT(x) = ${F(c + d)}`] }, ...fin('Queda una ecuación con raíz. ')],
            sustitucion: [{ t: 'Despejamos y en la primera y la sustituimos en la segunda:', m: [`y = ${yDes}`, `x ${MENOS} (${yDes}) = ${F(d)}`, `x + SQRT(x) = ${F(c + d)}`] }, ...fin('')],
            cambio: [
                { t: 'Desde el principio, cambio de variable t = √x (entonces x = t²):', sis: [`t + y = ${F(c)}`, `t² ${MENOS} y = ${F(d)}`] },
                { t: 'Sumamos las dos ecuaciones:', m: [`${cuad(1, 1, -(c + d), 't')} = 0`, raicesTxt('t', [t, t2])] },
                `t = √x no puede ser negativa: se descarta t = ${T(t2)}.`,
                { t: 'Deshacemos el cambio:', m: [`SQRT(x) = ${t}   ⇒   x = ${x}`, yVal] },
            ],
        }),
    };
};
const RAD = { cambio: genRaicesCambio, lineal: genRaizLineal, recta: genRaizRecta, mixta: genRaizMixta };
const genRaices = (dif, opc) => (RAD[opc] || {
    facil: () => pick([genRaicesCambio, genRaizLineal]),
    medio: () => pick([genRaicesCambio, genRaizLineal, genRaizMixta]),
    dificil: () => pick([genRaicesCambio, genRaizRecta, genRaizMixta]),
}[dif]?.() || genRaicesCambio)(dif);

// ── Con x en el denominador ──────────────────────────────────────────────────
const fracT = (k, den, primero) => `${primero ? (k < 0 ? MENOS : '') : k < 0 ? ` ${MENOS} ` : ' + '}FRAC(${Math.abs(k)},${den})`;
const genInversas = (dif) => {
    for (;;) {
        const X = rNZ(dif === 'facil' ? 1 : -5, 6), Y = rNZ(dif === 'facil' ? 1 : -5, 6); // valores de los denominadores
        const esc = dif === 'facil' ? 1 : 2;
        const a = rNZ(1, 4) * (X % 2 ? 1 : esc), b = rNZ(-4, 4) * esc, c = rNZ(1, 4) * esc, d = rNZ(-4, 4);
        if (!det2(a, b, c, d)) continue;
        const c1 = a / X + b / Y, c2 = c / X + d / Y;
        const D = [c1, c2].map((v) => Array.from({ length: 12 }, (_, i) => i + 1).find((n) => esEnt(v * n)));
        if (D.includes(undefined) || (dif === 'facil' && (D[0] > 6 || D[1] > 6))) continue;
        const p = dif === 'dificil' ? rNZ(-4, 4) : 0, q = dif === 'dificil' ? rNZ(-4, 4) : 0;
        const dx = lin(1, p), dy = lin(1, q, 'y');
        const S = [a * D[0], b * D[0], Math.round(c1 * D[0]), c * D[1], d * D[1], Math.round(c2 * D[1])];
        const Bq = [`FRAC(1,${dx})`, `FRAC(1,${dy})`];
        const previo = (N) => (D[0] > 1 || D[1] > 1 ? [{ t: 'Quitamos los denominadores numéricos (los del segundo miembro):', sis: [fila(S.slice(0, 2), S[2], N), fila(S.slice(3, 5), S[5], N)] }] : []);
        const deshacer = (modo) => ({
            t: modo === 'cambio' ? 'Deshacemos el cambio (si u = 1/(algo), ese algo es 1/u):' : 'Si 1/(algo) vale un número, ese algo es su inverso:',
            m: [`${dx} = ${F(X)}${p ? `   ⇒   x = ${F(X - p)}` : ''}`, `${dy} = ${F(Y)}${q ? `   ⇒   y = ${F(Y - q)}` : ''}`],
        });
        return {
            filas: [`${fracT(a, dx, true)}${fracT(b, dy)} = ${F(c1)}`, `${fracT(c, dx, true)}${fracT(d, dy)} = ${F(c2)}`], vars: V2, sols: [[X - p, Y - q]],
            ...bloques(S, Bq, previo, deshacer, 'cambio', [a, b, c1, c, d, c2]),
        };
    }
};
const genInvSuma = () => {
    let x, y; do { x = rInt(1, 10); y = rInt(1, 12); } while (x === y);
    const s = x + y, p = x * y;
    return {
        filas: [`FRAC(1,x) + FRAC(1,y) = ${F(s / p)}`, `x + y = ${s}`], vars: V2, sols: [[x, y], [y, x]],
        ...tecnicas({
            sustitucion: [
                { t: 'Sumamos las fracciones de la primera: aparece la expresión x + y.', m: [`FRAC(x + y,xy) = ${F(s / p)}`] },
                { t: `Sustituimos la expresión x + y = ${s}:`, m: [`FRAC(${s},xy) = ${F(s / p)}`, `xy = ${p}`] },
                { t: 'Ahora despejamos y en la segunda y sustituimos:', m: [`x(${s} ${MENOS} x) = ${p}`, ec2(1, -s, p), raicesTxt('x', [x, y])] },
                { t: 'Hallamos la y de cada una:', m: yDeCada([[x, y], [y, x]]) },
            ],
        }),
    };
};
const genHiperbola = () => {
    for (;;) {
        const r1 = rNZ(-6, 6), r2 = rNZ(-6, 6), p = Math.random() < 0.4 ? rNZ(-2, 2) : 0;
        const n = p - r1 - r2, k = -(r1 * r2) - n * p;
        if (r1 >= r2 || !k || r1 === p || r2 === p || Math.abs(n) > 9 || Math.abs(k) > 40) continue;
        const sols = [[r1, r1 + n], [r2, r2 + n]], den = lin(1, -p);
        return {
            filas: [`y = ${k < 0 ? MENOS : ''}FRAC(${Math.abs(k)},${den})`, `y = ${lin(1, n)}`], vars: V2, sols,
            ...tecnicas({
                sustitucion: [
                    { t: 'Sustituimos la y de una en la otra (igualamos):', m: [`${k < 0 ? MENOS : ''}FRAC(${Math.abs(k)},${den}) = ${lin(1, n)}`] },
                    { t: `Multiplicamos por ${den} (x ≠ ${T(p)}):`, m: [`${F(k)} = ${p ? `(${den})` : 'x'}${n ? `(${lin(1, n)})` : '·x'}`, ec2(1, n - p, -n * p - k), raicesTxt('x', [r1, r2])] },
                    { t: 'Hallamos la y de cada una:', m: yDeCada(sols) },
                    'Ninguna anula el denominador ✔',
                ],
            }),
        };
    }
};
// (x + a)/(y + b) = p/q ; recta
const genRazon = () => {
    for (;;) {
        const x = rInt(-4, 9), y = rInt(-4, 9), a = rInt(-3, 4), b = rInt(-3, 4), N = x + a, D = y + b;
        if (!N || !D) continue;
        const g = mcd(N, D) * (D < 0 ? -1 : 1), p = N / g, q = D / g, c = pick([1, 1, 2]), d = pick([1, -1, 2]);
        if (q === 1 && p === 1) continue;
        const S = [q, -p, p * b - q * a, c, d, c * x + d * y];
        if (!det2(S[0], S[1], c, d)) continue;
        const ini = [{ t: 'Multiplicamos en cruz la primera y queda un sistema lineal:', m: [`${por(q, a ? `(${lin(1, a)})` : 'x')} = ${por(p, b ? `(${lin(1, b, 'y')})` : 'y')}`], sis: [fila(S.slice(0, 2), S[2], V2), fila([c, d], S[5], V2)] }];
        const fin = `Comprobamos que el denominador no se anula: ${T(y)}${b ? ` ${b < 0 ? MENOS : '+'} ${Math.abs(b)}` : ''} = ${T(D)} ≠ 0 ✔`;
        return {
            filas: [`FRAC(${lin(1, a)},${lin(1, b, 'y')}) = ${F(p / q)}`, fila([c, d], S[5], V2)], vars: V2, sols: [[x, y]],
            ...tecnicas({ reduccion: [...ini, ...pasos2x2(S, 'reduccion', V2, false), fin], sustitucion: [...ini, ...pasos2x2(S, 'sustitucion', V2, false), fin] }),
        };
    }
};
const FRA = { inversas: genInversas, razon: genRazon, invSuma: genInvSuma, hiperbola: genHiperbola };
const genRacionales = (dif, opc) => (FRA[opc] || {
    facil: () => pick([genInversas, genRazon]),
    medio: () => pick([genInversas, genRazon, genInvSuma, genHiperbola]),
    dificil: () => pick([genInversas, genHiperbola, genInvSuma]),
}[dif]?.() || genInversas)(dif);

// ── Exponenciales y logarítmicos ─────────────────────────────────────────────
const genExpoIgualar = () => {
    for (;;) {
        const x = rInt(-2, 4), y = rInt(-2, 4), [p, q] = [pick([2, 3, 5]), pick([2, 3, 5])], a = pick([1, 2]), b = pick([1, -1]), c = 1, d = pick([1, -1, 2, -2]);
        const e1 = a * x + b * y, e2 = c * x + d * y;
        if (!det2(a, b, c, d) || e1 < 0 || e2 < 0 || p ** e1 > 700 || q ** e2 > 700) continue;
        const S = [a, b, e1, c, d, e2], E = (n, m) => suma([n, 'x'], [m, 'y']);
        const ini = [
            { t: 'Escribimos los segundos miembros como potencias de la misma base:', m: [`${p}^{${E(a, b)}} = ${p}^{${e1}}`, `${q}^{${E(c, d)}} = ${q}^{${e2}}`] },
            { t: 'Igualamos los exponentes y queda un sistema lineal:', sis: [fila([a, b], e1, V2), fila([c, d], e2, V2)] },
        ];
        return {
            filas: [`${p}^{${E(a, b)}} = ${p ** e1}`, `${q}^{${E(c, d)}} = ${q ** e2}`], vars: V2, sols: [[x, y]],
            ...tecnicas({ reduccion: [...ini, ...pasos2x2(S, 'reduccion', V2, false)], sustitucion: [...ini, ...pasos2x2(S, 'sustitucion', V2, false)] }),
        };
    }
};
const genExpoCambio = (dif) => {
    for (;;) {
        const x = rInt(0, 4), y = rInt(0, 3), [p, q] = pick([[2, 3], [2, 5], [3, 2], [5, 2], [3, 5]]), u = p ** x, v = q ** y;
        const cf = dif === 'dificil' ? [1, 2, 3, -1, -2, -3] : [1, 1, -1, 2];
        const [a, b, c, d] = [Math.abs(pick(cf)), pick(cf), Math.abs(pick(cf)), pick(cf)];
        if (!det2(a, b, c, d) || u > 130 || v > 130) continue;
        const S = [a, b, a * u + b * v, c, d, c * u + d * v], P = [`${p}^{x}`, `${q}^{y}`];
        const f = (k, m, n) => `${k === 1 ? '' : `${k}·`}${P[0]} ${m < 0 ? MENOS : '+'} ${Math.abs(m) === 1 ? '' : `${Math.abs(m)}·`}${P[1]} = ${F(n)}`;
        const deshacer = (modo) => ({ t: modo === 'cambio' ? 'Deshacemos el cambio escribiendo cada número como potencia:' : 'Escribimos cada número como potencia de la base:', m: [`${P[0]} = ${u} = ${p}^{${x}}   ⇒   x = ${x}`, `${P[1]} = ${v} = ${q}^{${y}}   ⇒   y = ${y}`] });
        return { filas: [f(a, b, S[2]), f(c, d, S[5])], vars: V2, sols: [[x, y]], ...bloques(S, P, nada, deshacer) };
    }
};
const EXP = { igualar: genExpoIgualar, cambio: genExpoCambio };
const genExpo = (dif, opc) => (EXP[opc] || (dif === 'facil' ? genExpoIgualar : genExpoCambio))(dif);

const genLogCambio = () => {
    for (;;) {
        const u = rInt(-1, 3), v = rInt(-1, 2), [a, b, c, d] = [pick([1, 2]), pick([1, -1]), pick([1, 1, 3]), pick([1, -1, 2])];
        if (!det2(a, b, c, d)) continue;
        const S = [a, b, a * u + b * v, c, d, c * u + d * v], W = ['log x', 'log y'];
        const f = (k, m, n) => `${k === 1 ? '' : `${k} `}log x ${m < 0 ? MENOS : '+'} ${Math.abs(m) === 1 ? '' : `${Math.abs(m)} `}log y = ${F(n)}`;
        const deshacer = (modo) => ({ t: modo === 'cambio' ? 'Deshacemos el cambio con la definición de logaritmo:' : 'Con la definición de logaritmo:', m: [`log x = ${F(u)}   ⇒   x = 10^{${F(u)}} = ${F(10 ** u)}`, `log y = ${F(v)}   ⇒   y = 10^{${F(v)}} = ${F(10 ** v)}`] });
        return { filas: [f(a, b, S[2]), f(c, d, S[5])], vars: V2, sols: [[10 ** u, 10 ** v]], ...bloques(S, W, nada, deshacer) };
    }
};
const genLogPropiedades = () => {
    const [x, y, e] = pick([[20, 5, 2], [25, 4, 2], [50, 2, 2], [5, 2, 1], [40, 25, 3], [50, 20, 3], [125, 8, 3], [200, 5, 3], [100, 10, 3], [250, 4, 3]]);
    if (Math.random() < 0.5) {
        const d = x - y, p = 10 ** e;
        return {
            filas: [`log x + log y = ${e}`, `x ${MENOS} y = ${d}`], vars: V2, sols: [[x, y]], descartadas: [[-y, -x]],
            ...tecnicas({
                sustitucion: [
                    { t: 'La suma de logaritmos es el logaritmo del producto:', m: [`log (xy) = ${e}`, `xy = 10^{${e}} = ${p}`] },
                    { t: 'Despejamos x en la segunda y sustituimos:', m: [`x = y + ${d}`, `(y + ${d})y = ${p}`, ec2(1, d, -p, 'y'), raicesTxt('y', [y, -x])] },
                    `No existe el logaritmo de un número negativo: se descarta y = ${T(-x)}.`,
                    { t: 'Hallamos x:', m: [`x = ${y} + ${d} = ${x}`] },
                ],
            }),
        };
    }
    const k = pick([1, 2]), yy = rInt(2, 9), xx = yy * 10 ** k, s = xx + yy;
    return {
        filas: [`log x ${MENOS} log y = ${k}`, `x + y = ${s}`], vars: V2, sols: [[xx, yy]],
        ...tecnicas({
            sustitucion: [
                { t: 'La resta de logaritmos es el logaritmo del cociente:', m: [`log FRAC(x,y) = ${k}`, `FRAC(x,y) = ${10 ** k}   ⇒   x = ${10 ** k}y`] },
                { t: 'Sustituimos en la segunda:', m: [`${10 ** k}y + y = ${s}`, ...despeje(10 ** k + 1, 'y', s)] },
                { t: 'Hallamos x:', m: [`x = ${10 ** k}·${yy} = ${xx}`] },
            ],
        }),
    };
};
const LOG = { cambio: genLogCambio, propiedades: genLogPropiedades };
const genLog = (dif, opc) => (LOG[opc] || (dif === 'facil' ? genLogCambio : pick([genLogCambio, genLogPropiedades, genLogPropiedades])))(dif);

// ═════════════════════════════════════════════════════════════════════════════
//  CATÁLOGO DE TIPOS
// ═════════════════════════════════════════════════════════════════════════════
export const FAMILIAS = [
    { id: 'dibujos', label: '🖼️ Con dibujos', color: '#e67e22' },
    { id: 'lineales', label: '⚡ Lineales 2×2', color: '#6c5ce7' },
    { id: 'bach', label: '🔮 3×3, clasificar y parámetros', color: '#0984e3' },
    { id: 'nolin', label: '🌀 No lineales', color: '#d63384' },
    { id: 'problemas', label: '📖 Problemas', color: '#00997a' },
];
export const CURSOS_SIS = [['2', '2.º ESO'], ['3', '3.º ESO'], ['4', '4.º ESO'], ['b1', '1.º Bach'], ['b2', '2.º Bach']];
const M3 = ['reduccion', 'sustitucion', 'igualacion'];
export const TIPOS_SIS = [
    { id: 'visual', fam: 'dibujos', label: '🖼️ Retos con dibujos', corto: 'Retos con dibujos', cursos: ['2', '3'], gen: generarPicto },
    { id: '2x2', fam: 'lineales', label: '⚡ Forma general', corto: 'Sistemas 2×2', cursos: ['2', '3', '4', 'b1', 'b2'], metodos: [...M3, 'cramer'], gen: gen2x2 },
    { id: '2x2p', fam: 'lineales', label: '( ) Con paréntesis', corto: '2×2 con paréntesis', cursos: ['2', '3', '4'], metodos: M3, gen: (d) => genMolde('2x2p', d) },
    { id: '2x2c', fam: 'lineales', label: '🧩 Con denominadores', corto: '2×2 con denominadores', cursos: ['2', '3', '4'], metodos: M3, gen: (d) => genMolde('2x2c', d) },
    { id: '2x2pd', fam: 'lineales', label: '🧗 Paréntesis y denominadores', corto: '2×2 con paréntesis y denominadores', cursos: ['3', '4', 'b1'], metodos: M3, gen: (d) => genMolde('2x2pd', d) },
    { id: 'grafico', fam: 'lineales', label: '📈 Método gráfico', corto: 'Método gráfico', cursos: ['2', '3', '4'] },
    { id: '3x3c', fam: 'bach', label: '🧩 3×3 con denominadores', corto: '3×3 con paréntesis y denominadores', cursos: ['4', 'b1', 'b2'], metodos: ['gaussEc', 'gauss', 'cramer'], gen: gen3x3c },
    { id: 'clasif', fam: 'bach', label: '🏷️ Clasificar sistemas', corto: 'Clasificar sistemas', cursos: ['3', '4', 'b1', 'b2'], gen: genClasif },
    { id: '3x3', fam: 'bach', label: '🔮 3×3 (Gauss y Cramer)', corto: 'Sistemas 3×3', cursos: ['4', 'b1', 'b2'], metodos: ['gaussEc', 'gauss', 'cramer'], gen: gen3x3 },
    { id: 'param', fam: 'bach', label: '🎚️ Con parámetro m', corto: 'Discutir con parámetro', cursos: ['b1', 'b2'], gen: genParam },
    { id: 'nlPot', fam: 'nolin', label: 'x² Con potencias', corto: 'No lineales con potencias', cursos: ['3', '4', 'b1'], gen: genPotencias },
    { id: 'nlRad', fam: 'nolin', label: '√x Con raíces', corto: 'No lineales con raíces', cursos: ['4', 'b1'], gen: genRaices },
    { id: 'nlFrac', fam: 'nolin', label: '1/x Con x en el denominador', corto: 'Con x en el denominador', cursos: ['4', 'b1'], gen: genRacionales },
    { id: 'nlExp', fam: 'nolin', label: '2ˣ Exponenciales', corto: 'Sistemas exponenciales', cursos: ['4', 'b1'], gen: genExpo },
    { id: 'nlLog', fam: 'nolin', label: 'log Logarítmicos', corto: 'Sistemas logarítmicos', cursos: ['4', 'b1'], gen: genLog },
    { id: 'problemas', fam: 'problemas', label: '📖 Problemas de enunciado', corto: 'Problemas de enunciado', cursos: ['2', '3', '4', 'b1', 'b2'], gen: generarProblema },
];
// Técnicas que admite un ejercicio concreto (los no lineales las traen ellos mismos)
export const metodosDe = (e) => e.metodos || tipoSis(e.tipo).metodos || null;
export const tipoSis = (id) => TIPOS_SIS.find((t) => t.id === id) || TIPOS_SIS[1];
export const METODO_LABEL = { ...Object.fromEntries(METODOS.map((m) => [m.id, m.label])), gaussEc: '📝 Gauss con ecuaciones', gauss: '🔮 Gauss con matrices', cambio: '🔁 Cambio de variable' };

let n = 0;
// opc: estilo de los pictos o categoría de los problemas
export const generarSistema = (id, dif = 'facil', opc) => {
    const t = tipoSis(id);
    const e = t.gen(dif, opc);
    if (e.descartadas && !e.descartadas.length) delete e.descartadas;
    return { tipo: t.id, titulo: t.corto, dif, id: e.id || `${t.id}_${++n}`, ...e };
};
// Pasos de la resolución según el método elegido
export const pasosDe = (e, metodo) => {
    if (e.pasosPor) return e.pasosPor(metodo);
    if (e.pasos) return e.pasos;
    const m = tipoSis(e.tipo).metodos || M3;
    return [...(e.previos || []), ...pasos2x2(e.S, m.includes(metodo) ? metodo : 'reduccion')];
};

// ── Respuestas ───────────────────────────────────────────────────────────────
// «3», «−2,5», «3/2», «1/10» → número (NaN si no se entiende)
export const leerValor = (txt) => {
    const s = String(txt ?? '').replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/^[a-zA-Z?]=/, '').replace(/[€%°]|cm|km|m$/g, '').replace(',', '.');
    const m = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
    if (m) return +m[2] ? +m[1] / +m[2] : NaN;
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
};
const tolDe = (e, v) => e.tol ?? (esEnt(v * 100) ? 1e-6 : 0.006);
const igual = (e, a, b) => a.every((v, i) => Math.abs(v - b[i]) <= tolDe(e, b[i]) + 1e-9);
/** filas: [[txt, txt], …] (una por solución) → { ok, mal: [índices], faltan, ilegible } */
export const corregir = (e, filas) => {
    const dadas = filas.map((f) => f.map(leerValor)).map((f, i) => ({ f, i })).filter(({ i }) => filas[i].some((t) => String(t ?? '').trim()));
    const ilegible = dadas.some(({ f }) => f.some(Number.isNaN)) || !dadas.length;
    const vistas = new Set(), mal = [];
    dadas.forEach(({ f, i }) => {
        const k = e.sols.findIndex((s) => igual(e, f, s));
        if (k < 0 || vistas.has(k)) mal.push(i); else vistas.add(k);
    });
    return { ok: !ilegible && !mal.length && vistas.size === e.sols.length, mal, faltan: e.sols.length - vistas.size, ilegible, bien: vistas.size };
};
export const textoSol = (e, s) => e.vars.map((v, i) => `${e.incognitas ? `${e.incognitas[i]}: ` : `${v} = `}${T(s[i])}${e.unidades?.[i] ? ` ${e.unidades[i]}` : ''}`).join(e.incognitas ? '  ·  ' : ',  ');
export const textoSolucion = (e) => (e.opciones ? e.opciones[e.correcta] : e.sols.length === 1 ? textoSol(e, e.sols[0]) : `${e.sols.length} soluciones: ${e.sols.map((s) => `(${s.map(T).join(' ; ')})`).join('  ')}`);

// Cuatro opciones A-D (mandos micro:bit y juegos)
export const opcionesMC = (e) => {
    if (e.opciones) return { opciones: e.opciones, correcta: e.correcta };
    const vars = e.vars, uno = e.sols.length === 1;
    const txt = (sols) => (uno ? (e.incognitas || vars).map((v, i) => `${v}${e.incognitas ? ': ' : ' = '}${T(sols[0][i])}`).join('  ·  ') : sols.map((s) => `(${s.map(T).join(' ; ')})`).join('  '));
    const ok = txt(e.sols), otras = new Set();
    const prueba = (f) => { const s = e.sols.map(f), t = txt(s); if (t !== ok && !s.some((q) => uno && igual(e, q, e.sols[0]))) otras.add(t); };
    if (vars.length > 1) prueba((s) => [...s].reverse());
    prueba((s) => s.map((v, i) => (i ? v : -v || 1)));
    prueba((s) => s.map((v, i) => (i === s.length - 1 ? -v || 1 : v)));
    prueba((s) => s.map((v, i) => (i ? v : v + 1)));
    prueba((s) => s.map((v, i) => (i === s.length - 1 ? v - 1 : v)));
    prueba((s) => s.map((v) => v + 2));
    prueba((s) => s.map((v, i) => (i ? v : v - 2)));
    const opciones = barajar([ok, ...barajar([...otras]).slice(0, 3)]);
    return { opciones, correcta: opciones.indexOf(ok) };
};
