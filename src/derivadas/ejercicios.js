// ─────────────────────────────────────────────────────────────────────────────
//  📈 DERIVADAS · generadores de ejercicios (app, teoría y práctica)
//  Cada ejercicio: { tipo, e (enunciado), m (fórmula), r:[respuestas], sm/s (solución),
//                    pasos, graf? (gráfica del enunciado), grafSol? (al corregir) }
//  Respuestas: expr {v: árbol} · num {v} · opcion {opciones, v} · grafica {opciones:[graf], v}
// ─────────────────────────────────────────────────────────────────────────────
import { parsear, derivar, derivada, simp, M, aTexto, evaluar, equivalentes, R, X, suma, prod, pot, fn, limpia } from './simbolico.js';

export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
const nz = (a, b) => { let v = 0; while (v === 0) v = ri(a, b); return v; };
const mezcla = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const fmt = (v) => { const r = Math.round(v * 100) / 100; return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ','); };
const sg = (k) => (k < 0 ? `- ${-k}` : `+ ${k}`); // «+ 3» / «- 3» dentro de un texto para el parser
const K = (k) => (k === 1 ? '' : k === -1 ? '-' : `${k}`);

// Sustituye x por un número y simplifica (valores exactos: f(2) = 7, f(0) = e^0 = 1…)
export function sustituir(n, v) {
    const s = (h) => (h.t === 'x' ? v : h.t === 'n' || h.t === 'c' ? h : h.t === 'f' ? fn(h.f, s(h.a)) : h.t === '^' ? pot(s(h.b), s(h.e)) : { t: h.t, a: h.a.map(s) });
    return simp(s(n));
}
const num = (v) => (Number.isInteger(v) ? R(v) : R(Math.round(v * 1000), 1000));
const valorExacto = (n, a) => sustituir(n, num(a));

// ── Ejercicios de derivar ────────────────────────────────────────────────────
function derEj(tipo, texto) {
    const f = parsear(texto);
    const { d, pasos } = derivar(f);
    return { tipo, e: 'Calcula la derivada:', m: `f(x) = ${M(f)}`, f, r: [{ tipo: 'expr', etiqueta: "f'(x) =", v: d }], sm: `f'(x) = ${M(d)}`, s: aTexto(`f'(x) = ${M(d)}`), pasos };
}
const G = {
    potencias: (l) => l === 1 ? pick([`${K(nz(-6, 9))}x^${ri(2, 7)}`, `x^${ri(2, 9)}`, `${nz(2, 9)}x`])
        : l === 2 ? pick([`${nz(-6, 8)}/x^${ri(2, 4)}`, `${K(nz(-5, 6))}sqrt(x)`, `${nz(2, 9)}/x`, `${K(nz(-4, 6))}x^-${ri(2, 5)}`])
            : pick([`${K(nz(-4, 6))}x^(${pick([2, 4, 5])}/3)`, `${nz(2, 8)}/sqrt(x)`, `x^(${pick([3, 5, 7])}/2)`, `${nz(2, 6)}/x^(1/3)`, `${K(nz(2, 5))}sqrt(x^3)`]),
    polinomios: (l) => l === 1 ? `${K(nz(-5, 6))}x^3 ${sg(nz(-7, 7))}x^2 ${sg(nz(-9, 9))}x ${sg(nz(-9, 9))}`
        : l === 2 ? pick([`x^4/4 ${sg(nz(-5, 5))}x^3/3 ${sg(nz(-6, 6))}x`, `${K(nz(-4, 4))}x^5 ${sg(nz(-6, 6))}x^2 ${sg(nz(-9, 9))}/x`, `x^3/${ri(2, 6)} ${sg(nz(-5, 5))}x^2/2 ${sg(nz(-9, 9))}`])
            : `${K(nz(-4, 5))}x^3 ${sg(nz(-6, 6))}sqrt(x) ${sg(nz(-5, 5))}/x^2 ${sg(nz(-9, 9))}`,
    expLog: (l) => l === 1 ? pick([`${K(nz(-5, 6))}e^x ${sg(nz(-6, 6))}ln x`, `${K(nz(-4, 6))}e^x ${sg(nz(-5, 5))}x^2`, `${K(nz(-5, 6))}ln x ${sg(nz(-9, 9))}x`])
        : l === 2 ? pick([`${pick([2, 3, 5, 10])}^x ${sg(nz(-5, 5))}ln x`, `log x + ${K(nz(2, 5))}e^x`, `${K(nz(-4, 5))}e^x - log x`])
            : pick([`e^x/${ri(2, 5)} + ${pick([2, 3, 5])}^x`, `ln x^${ri(2, 5)} + ${K(nz(2, 4))}e^x`, `${pick([2, 3])}^x ${sg(nz(-4, 4))}log x`]),
    trigo: (l) => l === 1 ? `${K(nz(-5, 6))}sen x ${sg(nz(-6, 6))}cos x`
        : l === 2 ? pick([`${K(nz(-4, 5))}tg x ${sg(nz(-5, 5))}sen x`, `sen x + cos x + tg x`, `${K(nz(-3, 4))}cos x ${sg(nz(-5, 5))}x^2`])
            : pick([`arcsen x + arctg x`, `${K(nz(-5, 5))}arctg x ${sg(nz(-4, 4))}x`, `arccos x ${sg(nz(-4, 4))}tg x`]),
    producto: (l) => l === 1 ? pick([`x^${ri(2, 4)} e^x`, `x sen x`, `x cos x`, `(${nz(1, 5)}x ${sg(nz(-6, 6))})(${nz(1, 5)}x ${sg(nz(-6, 6))})`])
        : l === 2 ? pick([`x^2 ln x`, `e^x sen x`, `x^${ri(2, 4)} cos x`, `(x^2 ${sg(nz(-5, 5))}) e^x`, `x ln x`])
            : pick([`x e^x sen x`, `sqrt(x) ln x`, `x^2 e^x cos x`, `e^x tg x`]),
    cociente: (l) => {
        if (l === 1) { const a = nz(1, 5), b = nz(-6, 6), c = nz(1, 5); let d = nz(-6, 6); while (a * d === b * c) d = nz(-6, 6); return pick([`(${a}x ${sg(b)})/(${c}x ${sg(d)})`, `x/(x ${sg(nz(-6, 6))})`]); }
        return l === 2 ? pick([`(x^2 ${sg(nz(-5, 5))})/(x ${sg(nz(-5, 5))})`, `sen x/x`, `e^x/x`, `x^2/(x^2 + ${ri(1, 6)})`, `ln x/x`])
            : pick([`ln x/x^2`, `e^x/(1+e^x)`, `sen x/(1 + cos x)`, `x/ln x`, `(e^x - 1)/(e^x + 1)`]);
    },
    cadenaPot: (l) => l === 1 ? `(${nz(-5, 6)}x ${sg(nz(-7, 7))})^${ri(2, 6)}`
        : l === 2 ? pick([`(x^2 ${sg(nz(-5, 5))})^${ri(2, 5)}`, `sqrt(${nz(1, 6)}x ${sg(nz(-5, 5))})`, `1/(${nz(1, 5)}x ${sg(nz(-5, 5))})`])
            : pick([`sqrt(x^2 + ${ri(1, 9)})`, `1/(x^2 + ${ri(1, 5)})^2`, `(x^3 ${sg(nz(-5, 5))}x)^${ri(2, 4)}`, `(${nz(1, 5)}x ${sg(nz(-4, 4))})^(1/3)`]),
    cadenaFun: (l) => l === 1 ? pick([`e^(${nz(-5, 6)}x)`, `sen(${nz(2, 7)}x)`, `cos(${nz(2, 7)}x)`, `ln(${nz(1, 6)}x ${sg(nz(-5, 5))})`])
        : l === 2 ? pick([`e^(x^2)`, `cos(x^2 ${sg(nz(-5, 5))})`, `ln(x^2 + ${ri(1, 6)})`, `sen(${nz(2, 5)}x^2)`, `e^(-${ri(2, 5)}x)`, `tg(${nz(2, 5)}x)`])
            : pick([`sen^2 x`, `ln(sen x)`, `e^(sen x)`, `cos^3(${ri(2, 4)}x)`, `arctg(x^2)`, `ln(ln x)`, `sqrt(sen x)`, `ln(cos x)`]),
    mixtas: (l) => l === 1 ? pick([`x e^(${nz(2, 4)}x)`, `${K(nz(2, 4))}x^2 + sen(${nz(2, 5)}x)`, `x^2 + e^(${nz(-3, 4)}x)`])
        : l === 2 ? pick([`x^2 sen(${nz(2, 4)}x)`, `e^x cos(${nz(2, 4)}x)`, `ln(x^2+1)/x`, `x sqrt(x^2+1)`, `x^2 e^(-x)`])
            : pick([`e^(${nz(2, 3)}x) sen(x^2)`, `ln((x+1)/(x-1))`, `sqrt((x+1)/x)`, `x^2 ln(sen x)`, `e^(x^2)/x`]),
    logaritmica: () => pick([`x^x`, `x^(sen x)`, `(sen x)^x`, `x^(ln x)`, `(x^2+1)^x`, `x^(1/x)`, `x^(x^2)`]),
};

// ── Gráficas ─────────────────────────────────────────────────────────────────
//  graf: { fns:[{n, color, nombre}], ventana:{x0,x1,y0,y1}, puntos:[{x,y,et,color}], rectas:[{m,x,y,color,dash}] }
const AZUL = '#2563eb', ROJO = '#dc2626', VERDE = '#16a34a', NAR = '#ea580c', MOR = '#7c3aed';
export function ventanaDe(ns, x0, x1, extra = [], maxAlto = Infinity) {
    let lo = Infinity, hi = -Infinity;
    const vals = [];
    ns.forEach((n) => { for (let i = 0; i <= 80; i++) { const y = evaluar(n, x0 + ((x1 - x0) * i) / 80); if (Number.isFinite(y) && Math.abs(y) < 1e4) { lo = Math.min(lo, y); hi = Math.max(hi, y); vals.push(y); } } });
    extra.forEach((y) => { lo = Math.min(lo, y); hi = Math.max(hi, y); });
    if (!Number.isFinite(lo)) { lo = -5; hi = 5; }
    // Funciones que se disparan (e^{x²}, 1/x…): ventana alrededor de la mediana
    if (hi - lo > maxAlto && vals.length) { vals.sort((p, q) => p - q); const med = vals[Math.floor(vals.length / 2)]; lo = Math.max(lo, med - maxAlto / 2); hi = Math.min(hi, lo + maxAlto); lo = Math.min(lo, hi - maxAlto); }
    const m = Math.max(1, (hi - lo) * 0.12);
    return { x0, x1, y0: Math.floor(lo - m), y1: Math.ceil(hi + m) };
}
const unaGraf = (n, color = AZUL, nombre = 'f') => ({ n, color, nombre });

// Cúbica con extremos en r1 < r2: f'(x) = 6s(x − r1)(x − r2)
function cubica(nivel) {
    const r1 = ri(-3, 1), r2 = r1 + ri(1, 3), s = nivel === 1 ? 1 : pick([1, -1]), c = ri(-4, 4);
    const f = limpia(parsear(`${K(2 * s)}x^3 ${sg(-3 * s * (r1 + r2))}x^2 ${sg(6 * s * r1 * r2)}x ${sg(c)}`));
    return { f, r1, r2, s };
}

const PASO = (t, m = [], res) => ({ niv: 0, t, m, res });
const pN = (n) => { const s = M(n); return s.startsWith('−') ? `(${s})` : s; };

const GRAF = {
    valor: (l) => {
        for (let k = 0; k < 30; k++) {
            const txt = l === 1 ? G.polinomios(1) : l === 2 ? pick([G.producto(1), G.cociente(1), G.potencias(2)]) : pick([G.cadenaPot(2), G.cadenaFun(1), G.mixtas(1)]);
            const a = ri(-2, 3);
            const f = parsear(txt), { d, pasos } = derivar(f);
            const v = evaluar(d, a);
            if (!Number.isFinite(v) || Math.abs(v) > 500) continue;
            const ex = valorExacto(d, a);
            return { e: `Calcula f′(${a}):`, m: `f(x) = ${M(f)}`, r: [{ tipo: 'num', etiqueta: `f′(${a}) =`, v }], sm: `f'(${a}) = ${M(ex)}${ex.t === 'n' && ex.q === 1 ? '' : ` ≈ ${fmt(v)}`}`, s: `f′(${a}) = ${fmt(v)}`, pasos: [...pasos, PASO(`Sustituimos x = ${a}`, [`f'(${a}) = ${M(ex)}`])] };
        }
        return GRAF.valor(1);
    },
    tvm: (l) => {
        const f = l === 1 ? parsear(`${K(nz(-2, 2))}x^2 ${sg(nz(-4, 4))}x ${sg(ri(-3, 3))}`) : parsear(`${pick(['x^3/3', 'x^3', '-x^3'])} ${sg(nz(-3, 3))}x^2 ${sg(ri(-3, 3))}`);
        const a = ri(-3, 1), b = a + ri(1, 3);
        const fa = valorExacto(f, a), fb = valorExacto(f, b);
        const v = (evaluar(f, b) - evaluar(f, a)) / (b - a);
        const tv = simp(prod(suma(fb, prod(R(-1), fa)), R(1, b - a)));
        const vent = ventanaDe([f], Math.min(-4, a - 1), Math.max(4, b + 1), [evaluar(f, a), evaluar(f, b)]);
        const graf = { fns: [unaGraf(f)], ventana: vent, puntos: [{ x: a, y: evaluar(f, a), et: 'A', color: NAR }, { x: b, y: evaluar(f, b), et: 'B', color: NAR }] };
        return {
            e: `Calcula la tasa de variación media de f en el intervalo [${a}, ${b}]. Es la pendiente de la recta secante AB.`, m: `f(x) = ${M(f)}`,
            r: [{ tipo: 'num', etiqueta: 'TVM =', v }], sm: `TVM[${a}, ${b}] = ${M(tv)}`, s: `TVM = ${fmt(v)}`, graf,
            grafSol: { ...graf, rectas: [{ m: v, x: a, y: evaluar(f, a), color: NAR, dash: true }] },
            pasos: [PASO('Fórmula de la tasa de variación media', [`TVM[a, b] = FRAC(f(b) − f(a),b − a)`]), PASO('Calculamos f en los extremos', [`f(${b}) = ${M(fb)}    f(${a}) = ${M(fa)}`]), PASO('Sustituimos', [`TVM[${a}, ${b}] = FRAC(${M(fb)} − (${M(fa)}),${b} − (${a}))`], M(tv))],
        };
    },
    pendiente: (l) => {
        const a = ri(-2, 2), m = nz(-3, 3), k = ri(-2, 3);
        const c = l === 1 ? pick([1, -1]) : pick([0.5, -0.5, 1, -1]);
        // f(x) = c(x − a)² + m(x − a) + k  (o cúbica en el nivel 3) → f(a) = k, f'(a) = m
        const txt = l === 3 ? `${c}(x ${sg(-a)})^3 ${sg(-1)}(x ${sg(-a)})^2 ${sg(m)}(x ${sg(-a)}) ${sg(k)}` : `${c}(x ${sg(-a)})^2 ${sg(m)}(x ${sg(-a)}) ${sg(k)}`;
        const f = simp(parsear(txt.replace('0.5', '1/2')));
        const vent = { x0: a - 4, x1: a + 4, y0: k - 5, y1: k + 5 };
        const graf = { fns: [unaGraf(f)], ventana: vent, puntos: [{ x: a, y: k, et: 'P', color: NAR }], rectas: [{ m, x: a, y: k, color: ROJO }], cuadricula: true };
        return {
            e: `La recta roja es la tangente a la gráfica de f en el punto P(${a}, ${k}). ¿Cuánto vale f′(${a})?`,
            r: [{ tipo: 'num', etiqueta: `f′(${a}) =`, v: m }], s: `f′(${a}) = ${m}`, sm: `f'(${a}) = ${M(R(m))}`, graf,
            grafSol: { ...graf, puntos: [...graf.puntos, { x: a + 1, y: k + m, et: '', color: ROJO }], escalon: { x: a, y: k, m } },
            pasos: [PASO('f′(a) es la pendiente de la recta tangente en x = a.'), PASO('Desde P avanzamos 1 unidad a la derecha y contamos cuánto sube (o baja) la recta.', [`P(${a}, ${k}) → (${a + 1}, ${k + m})`]), PASO(`La recta ${m > 0 ? 'sube' : 'baja'} ${Math.abs(m)} por cada unidad que avanza`, [`pendiente = FRAC(${M(R(m))},1) = ${M(R(m))}`], `f'(${a}) = ${M(R(m))}`)],
        };
    },
    tangente: (l) => {
        const op = l === 1 ? [() => [`${K(nz(-3, 3))}x^2 ${sg(nz(-5, 5))}x ${sg(ri(-5, 5))}`, ri(-2, 2)], () => [`x^3 ${sg(nz(-4, 4))}x`, ri(-2, 2)]]
            : l === 2 ? [() => [`${nz(1, 6)}/x`, pick([1, 2, -1])], () => [`sqrt(x)`, pick([1, 4, 9])], () => [`x^3 ${sg(nz(-3, 3))}x^2 ${sg(ri(-4, 4))}`, ri(-1, 2)], () => [`(x+1)/(x-1)`, pick([0, 2, 3])]]
                : [() => [`e^x`, 0], () => [`ln x`, 1], () => [`x e^x`, 0], () => [`sen x`, 0], () => [`x ln x`, 1], () => [`e^(2x) + x`, 0]];
        const [txt, a] = pick(op)();
        const f = parsear(txt), { d, pasos } = derivar(f);
        const fa = valorExacto(f, a), ma = valorExacto(d, a);
        const recta = simp(suma(prod(ma, X), fa, prod(R(-1), ma, R(a))));
        const vf = evaluar(f, a), vm = evaluar(d, a);
        const vent = ventanaDe([f], a - 4, a + 4, [vf - 3, vf + 3], 16);
        return {
            e: `Halla la ecuación de la recta tangente a la gráfica de f en x = ${a}.`, m: `f(x) = ${M(f)}`,
            r: [{ tipo: 'expr', etiqueta: 'y =', v: recta, placeholder: 'p. ej. 3x − 2' }], sm: `y = ${M(recta)}`, s: aTexto(`y = ${M(recta)}`),
            grafSol: { fns: [unaGraf(f)], ventana: vent, puntos: [{ x: a, y: vf, et: '', color: NAR }], rectas: [{ m: vm, x: a, y: vf, color: ROJO }] },
            pasos: [PASO('Ecuación de la recta tangente en x = a', ["y − f(a) = f'(a)·(x − a)"]), PASO(`Punto de tangencia: f(${a})`, [`f(${a}) = ${M(fa)}`]), PASO('Derivamos', [`f'(x) = ${M(d)}`]), ...pasos.slice(0, -1).map((p) => ({ ...p, niv: p.niv + 1 })), PASO(`Pendiente: f′(${a})`, [`f'(${a}) = ${M(ma)}`]), PASO('Sustituimos en la ecuación', [`y − ${pN(fa)} = ${pN(ma)}·(x − ${pN(R(a))})`], `y = ${M(recta)}`)],
        };
    },
    horizontal: (l) => {
        if (l === 1) {
            const a = pick([1, -1, 2, -2]), x0 = ri(-3, 3), k = ri(-4, 4);
            const f = simp(parsear(`${a}(x ${sg(-x0)})^2 ${sg(k)}`));
            const { d, pasos } = derivar(f);
            return { e: '¿En qué punto x la recta tangente a la gráfica de f es horizontal?', m: `f(x) = ${M(f)}`, r: [{ tipo: 'num', etiqueta: 'x =', v: x0 }], s: `x = ${x0}`, sm: `x = ${x0}`,
                grafSol: { fns: [unaGraf(f)], ventana: ventanaDe([f], x0 - 4, x0 + 4), rectas: [{ m: 0, x: x0, y: k, color: ROJO }], puntos: [{ x: x0, y: k, color: NAR }] },
                pasos: [PASO('Tangente horizontal ⇔ pendiente 0 ⇔ f′(x) = 0'), ...pasos.slice(0, -1), PASO('Resolvemos f′(x) = 0', [`${M(d)} = 0`], `x = ${x0}`)] };
        }
        const { f, r1, r2 } = cubica(l);
        const { d, pasos } = derivar(f);
        return { e: '¿En qué puntos la recta tangente a la gráfica de f es horizontal? (de menor a mayor)', m: `f(x) = ${M(f)}`, r: [{ tipo: 'num', etiqueta: 'x₁ =', v: r1 }, { tipo: 'num', etiqueta: 'x₂ =', v: r2 }], s: `x = ${r1} y x = ${r2}`, sm: `x_1 = ${r1}    x_2 = ${r2}`,
            grafSol: { fns: [unaGraf(f)], ventana: ventanaDe([f], r1 - 1.5, r2 + 1.5), rectas: [r1, r2].map((x) => ({ m: 0, x, y: evaluar(f, x), color: ROJO })), puntos: [r1, r2].map((x) => ({ x, y: evaluar(f, x), color: NAR })) },
            pasos: [PASO('Tangente horizontal ⇔ f′(x) = 0'), ...pasos.slice(0, -1), PASO('Resolvemos la ecuación de 2.º grado f′(x) = 0', [`${M(d)} = 0`, `x = FRAC(−b ± SQRT(b^{2} − 4ac),2a)`], `x_1 = ${r1}    x_2 = ${r2}`)] };
    },
    monotonia: (l) => {
        const { f, r1, r2, s } = cubica(l);
        const { d, pasos } = derivar(f);
        const mx = s > 0 ? r1 : r2, mn = s > 0 ? r2 : r1;
        const sig = (x) => (evaluar(d, x) > 0 ? '+' : '−');
        const tabla = `(−∞, ${r1}): f′ ${sig(r1 - 1)}  ${sig(r1 - 1) === '+' ? '↗' : '↘'}    (${r1}, ${r2}): f′ ${sig((r1 + r2) / 2)}  ${sig((r1 + r2) / 2) === '+' ? '↗' : '↘'}    (${r2}, +∞): f′ ${sig(r2 + 1)}  ${sig(r2 + 1) === '+' ? '↗' : '↘'}`;
        return { e: 'Estudia el crecimiento de f. ¿En qué x tiene un máximo relativo? ¿Y un mínimo relativo?', m: `f(x) = ${M(f)}`, r: [{ tipo: 'num', etiqueta: 'Máximo en x =', v: mx }, { tipo: 'num', etiqueta: 'Mínimo en x =', v: mn }], s: `Máximo en x = ${mx}; mínimo en x = ${mn}`,
            grafSol: { fns: [unaGraf(f), { n: d, color: ROJO, nombre: "f'", dash: true }], ventana: ventanaDe([f], r1 - 1.5, r2 + 1.5), puntos: [{ x: mx, y: evaluar(f, mx), et: 'Máx', color: VERDE }, { x: mn, y: evaluar(f, mn), et: 'Mín', color: MOR }] },
            pasos: [PASO('1) Derivamos'), ...pasos.slice(0, -1).map((p) => ({ ...p, niv: 1 })), PASO('2) Puntos críticos: f′(x) = 0', [`${M(d)} = 0`], `x = ${r1}    x = ${r2}`), PASO('3) Signo de f′ en cada intervalo (probando un valor de cada uno)', [tabla]), PASO('4) Conclusión: pasa de crecer a decrecer → máximo; de decrecer a crecer → mínimo', [], `Máximo en x = ${mx}    Mínimo en x = ${mn}`)] };
    },
    graficaDerivada: (l) => {
        const inversa = l === 3;
        const op = [() => parsear(`${pick([1, -1])}(x ${sg(-ri(-2, 2))})^2 ${sg(ri(-3, 2))}`), () => cubica(2).f, () => parsear(`${pick([2, 3])}sen x`), () => parsear('x^3/3 - x')];
        let f;
        for (let k = 0; k < 20; k++) { f = pick(op)(); if (Math.abs(evaluar(f, 1)) < 30) break; }
        const d = derivada(f);
        const vent = (n) => ventanaDe([n], -3, 3, [], 30);
        const base = inversa ? d : f;
        const correcta = inversa ? f : d;
        const opciones = mezcla([{ n: correcta, ok: true }, { n: simp(prod(R(-1), correcta)) }, { n: inversa ? derivada(d) : base }]);
        const v = opciones.findIndex((o) => o.ok);
        const letras = ['A', 'B', 'C'];
        return {
            e: inversa ? 'Esta es la gráfica de la DERIVADA f′. ¿Cuál de las tres puede ser la gráfica de f?' : 'Esta es la gráfica de f. ¿Cuál de las tres es la gráfica de su derivada f′?',
            graf: { fns: [unaGraf(base, inversa ? ROJO : AZUL, inversa ? "f'" : 'f')], ventana: vent(base) },
            r: [{ tipo: 'grafica', opciones: opciones.map((o, i) => ({ et: letras[i], fns: [unaGraf(o.n, inversa ? AZUL : ROJO, letras[i])], ventana: vent(o.n) })), v: letras[v], letras }],
            s: `La gráfica ${letras[v]}`, sm: inversa ? `f(x) = ${M(f)}    f'(x) = ${M(d)}` : `f(x) = ${M(f)}    f'(x) = ${M(d)}`,
            grafSol: { fns: [unaGraf(f), { n: d, color: ROJO, nombre: "f'" }], ventana: ventanaDe([f, d], -3, 3, [], 30) },
            pasos: [PASO('Donde f crece, f′ es positiva (por encima del eje X); donde f decrece, f′ es negativa.'), PASO('En los máximos y mínimos de f (tangente horizontal), f′ corta al eje X: vale 0.'), PASO(inversa ? 'Busca la gráfica que crece donde f′ > 0 y tiene sus extremos donde f′ corta el eje.' : 'Busca la gráfica que está por encima del eje justo donde f sube.', [], `La gráfica ${letras[v]}`)],
        };
    },
    signo: (l) => {
        const { f, r1, r2 } = cubica(l);
        const d = derivada(f);
        // asegura un punto de cada clase: f′ > 0, f′ < 0 y f′ = 0
        const clase = (x) => { const v = evaluar(d, x); return Math.abs(v) < 1e-9 ? 'cero' : v > 0 ? 'pos' : 'neg'; };
        let pts = [r1 - 1, (r1 + r2) / 2, pick([r1, r2])];
        if (clase(pts[0]) === clase(pts[1])) pts[1] = r2 + 1;
        pts = mezcla(pts);
        const letras = ['A', 'B', 'C'];
        const pregunta = pick([['neg', 'negativa'], ['pos', 'positiva'], ['cero', 'igual a 0']]);
        const v = letras[pts.findIndex((x) => clase(x) === pregunta[0])];
        const graf = { fns: [unaGraf(f)], ventana: ventanaDe([f], r1 - 1.5, r2 + 1.5), puntos: pts.map((x, i) => ({ x, y: evaluar(f, x), et: letras[i], color: NAR })) };
        return {
            e: `Observa la gráfica de f. ¿En cuál de los puntos A, B o C la derivada f′ es ${pregunta[1]}?`, graf,
            r: [{ tipo: 'opcion', opciones: letras, v }], s: `En el punto ${v}`,
            grafSol: { ...graf, rectas: pts.map((x) => ({ m: evaluar(d, x), x, y: evaluar(f, x), color: ROJO, corta: true })) },
            pasos: [PASO('El signo de f′ dice si la gráfica sube o baja:', ["f'(a) > 0 → f crece en a (tangente subiendo)", "f'(a) < 0 → f decrece en a (tangente bajando)", "f'(a) = 0 → tangente horizontal (máximo o mínimo)"]), PASO('Mira la recta tangente en cada punto.', [], `En el punto ${v}`)],
        };
    },
    movimiento: (l) => {
        const op = [
            () => { const v0 = ri(10, 30), h = ri(0, 40); return [`-5t^2 + ${v0}t + ${h}`, `Se lanza una pelota hacia arriba. Su altura (en metros) a los t segundos es`, 'altura']; },
            () => { const a = pick([1, 2]), b = ri(2, 6); return [`${K(a)}t^3 - ${3 * a * b}t^2 + ${ri(10, 40)}t`, 'Un móvil se desplaza en línea recta. Su posición (en metros) a los t segundos es', 'posición']; },
            () => [`${ri(2, 6)}t^2 + ${ri(1, 9)}t`, 'Un coche arranca. La distancia recorrida (en metros) a los t segundos es', 'distancia'],
        ];
        const [txt, ctx] = pick(op)();
        const t0 = ri(1, 4);
        const f = parsear(txt.replace(/t/g, 'x'));
        const v = derivada(f), a = derivada(v);
        const mt = (n) => M(n).replace(/x/g, 't');
        const vv = evaluar(v, t0), aa = evaluar(a, t0);
        const r = [{ tipo: 'num', etiqueta: `v(${t0}) =`, v: vv, unidad: 'm/s' }];
        if (l > 1) r.push({ tipo: 'num', etiqueta: `a(${t0}) =`, v: aa, unidad: 'm/s²' });
        return {
            e: `${ctx} s(t) = ${aTexto(mt(f))}. Calcula la velocidad${l > 1 ? ' y la aceleración' : ''} en t = ${t0} s.`, m: `s(t) = ${mt(f)}`, r,
            s: `v(${t0}) = ${fmt(vv)} m/s${l > 1 ? ` · a(${t0}) = ${fmt(aa)} m/s²` : ''}`,
            grafSol: { fns: [unaGraf(f, AZUL, 's'), { n: v, color: ROJO, nombre: 'v', dash: true }], ventana: ventanaDe([f, v], 0, Math.max(6, t0 + 2)), puntos: [{ x: t0, y: evaluar(f, t0), color: NAR }], rectas: [{ m: vv, x: t0, y: evaluar(f, t0), color: ROJO }], ejes: ['t', 's'] },
            pasos: [PASO('La velocidad es la derivada de la posición; la aceleración, la derivada de la velocidad.', ["v(t) = s'(t)    a(t) = v'(t) = s''(t)"]), PASO('Derivamos', [`v(t) = ${mt(v)}`, `a(t) = ${mt(a)}`]), PASO(`Sustituimos t = ${t0}`, [`v(${t0}) = ${fmt(vv)} m/s`, ...(l > 1 ? [`a(${t0}) = ${fmt(aa)} m/s^{2}`] : [])])],
        };
    },
    optimizacion: (l) => {
        const P = [
            () => { const S = 2 * ri(5, 30); return { e: `Dos números positivos suman ${S}. ¿Cuál es el mayor producto posible?`, v: (S / 2) ** 2, f: `x(${S} - x)`, x: S / 2, pasos: [PASO('Llamamos x a un número; el otro es ' + `${S} − x.`, [`P(x) = x·(${S} − x) = ${S}x − x^{2}`]), PASO('Derivamos e igualamos a 0', [`P'(x) = ${S} − 2x = 0`], `x = ${S / 2}`), PASO("P''(x) = −2 < 0 → es un máximo"), PASO('Producto máximo', [`P(${S / 2}) = ${S / 2}·${S / 2} = ${(S / 2) ** 2}`])] }; },
            () => { const L = 4 * ri(10, 60); return { e: `Queremos vallar un terreno rectangular junto a un río (ese lado no se valla) con ${L} m de valla. ¿Cuál es el área máxima (m²)?`, v: (L * L) / 8, f: `x(${L} - 2x)`, x: L / 4, pasos: [PASO('x = lados perpendiculares al río; el lado paralelo mide ' + `${L} − 2x.`, [`A(x) = x·(${L} − 2x) = ${L}x − 2x^{2}`]), PASO('Derivamos e igualamos a 0', [`A'(x) = ${L} − 4x = 0`], `x = ${L / 4} m`), PASO("A''(x) = −4 < 0 → máximo"), PASO('Área máxima', [`A(${L / 4}) = ${L / 4}·${L / 2} = ${(L * L) / 8} m^{2}`])] }; },
            () => { const a = 6 * ri(2, 8); return { e: `De una lámina cuadrada de ${a} cm de lado se cortan cuadrados iguales en las esquinas para hacer una caja sin tapa. ¿Cuánto debe medir el lado del cuadrado cortado para que el volumen sea máximo (cm)?`, v: a / 6, f: `x(${a} - 2x)^2`, x: a / 6, pasos: [PASO('Si cortamos cuadrados de lado x, la base mide ' + `${a} − 2x y la altura x.`, [`V(x) = x·(${a} − 2x)^{2}`]), PASO('Derivamos (producto y cadena)', [`V'(x) = (${a} − 2x)^{2} − 4x·(${a} − 2x) = (${a} − 2x)(${a} − 6x)`]), PASO("V'(x) = 0", [], `x = ${a / 6} (x = ${a / 2} da volumen 0)`), PASO('Volumen máximo', [`V(${a / 6}) = ${(a / 6) * (a - a / 3) ** 2} cm^{3}`])] }; },
            () => { const b = 2 * ri(20, 80), c = ri(100, 900); return { e: `El beneficio (en €) de vender x unidades de un producto es B(x) = −x² + ${b}x − ${c}. ¿Cuántas unidades hay que vender para que el beneficio sea máximo?`, v: b / 2, f: `-x^2 + ${b}x - ${c}`, x: b / 2, pasos: [PASO('Derivamos e igualamos a 0', [`B'(x) = −2x + ${b} = 0`], `x = ${b / 2}`), PASO("B''(x) = −2 < 0 → máximo"), PASO('Beneficio máximo', [`B(${b / 2}) = ${(b / 2) * (b / 2) - c} €`])] }; },
            () => { const P2 = 4 * ri(5, 40); return { e: `De todos los rectángulos de perímetro ${P2} cm, ¿cuál es el área del que tiene área máxima (cm²)?`, v: (P2 / 4) ** 2, f: `x(${P2 / 2} - x)`, x: P2 / 4, pasos: [PASO('Base x, altura ' + `${P2 / 2} − x (el semiperímetro es ${P2 / 2}).`, [`A(x) = x·(${P2 / 2} − x)`]), PASO("A'(x) = " + `${P2 / 2} − 2x = 0`, [], `x = ${P2 / 4}: es un cuadrado`), PASO('Área máxima', [`A = ${P2 / 4}^{2} = ${(P2 / 4) ** 2} cm^{2}`])] }; },
            () => { const k = pick([4, 9, 16, 25, 36]); return { e: `Halla el número positivo x tal que la suma de x y ${k}/x sea mínima.`, v: Math.sqrt(k), f: `x + ${k}/x`, x: Math.sqrt(k), pasos: [PASO('Función a minimizar', [`S(x) = x + FRAC(${k},x)`]), PASO('Derivamos e igualamos a 0', [`S'(x) = 1 − FRAC(${k},x^{2}) = 0  →  x^{2} = ${k}`], `x = ${Math.sqrt(k)}`), PASO(`S''(x) = FRAC(${2 * k},x^{3}) > 0 → mínimo`)] }; },
            () => { const V = pick([250, 500, 1000, 330]); const r = Math.cbrt(V / (2 * Math.PI)); return { e: `Una lata cilíndrica debe tener ${V} cm³. ¿Qué radio (cm) hace mínima la cantidad de chapa (superficie total)? Con dos decimales.`, v: r, f: `2pi x^2 + ${2 * V}/x`, x: r, pasos: [PASO('Altura en función del radio', [`V = πr^{2}h = ${V}  →  h = FRAC(${V},πr^{2})`]), PASO('Superficie', [`S(r) = 2πr^{2} + 2πr·h = 2πr^{2} + FRAC(${2 * V},r)`]), PASO('Derivamos e igualamos a 0', [`S'(r) = 4πr − FRAC(${2 * V},r^{2}) = 0  →  r^{3} = FRAC(${V},2π)`], `r ≈ ${fmt(r)} cm`)] }; },
        ];
        const lista = l === 1 ? P.slice(0, 2) : l === 2 ? P.slice(0, 6) : P.slice(2);
        const p = pick(lista)();
        const fx = parsear(p.f);
        const vent = ventanaDe([fx], 0, p.x * 2, [0]);
        return { e: p.e, r: [{ tipo: 'num', etiqueta: 'Solución:', v: p.v }], s: fmt(p.v), pasos: p.pasos, grafSol: { fns: [unaGraf(fx, AZUL, 'f')], ventana: { ...vent, y0: Math.min(vent.y0, 0) }, puntos: [{ x: p.x, y: evaluar(fx, p.x), et: 'óptimo', color: VERDE }] } };
    },
};

// ── Catálogo ─────────────────────────────────────────────────────────────────
export const NIVELES = [[1, '🟢 Básico'], [2, '🟡 Medio'], [3, '🔴 Avanzado']];
export const GRUPOS = [
    { id: 'inm', label: '🧱 Derivadas inmediatas', color: '#2563eb' },
    { id: 'ope', label: '✖️ Producto y cociente', color: '#7c3aed' },
    { id: 'cad', label: '🔗 Regla de la cadena', color: '#db2777' },
    { id: 'graf', label: '📈 Gráficas', color: '#ea580c' },
    { id: 'apl', label: '🌍 Aplicaciones', color: '#16a34a' },
];
const T = (id, grupo, label, gen) => ({ id, grupo, label, gen });
export const TIPOS = [
    T('potencias', 'inm', 'Potencias y raíces', (l) => derEj('potencias', G.potencias(l))),
    T('polinomios', 'inm', 'Polinomios y sumas', (l) => derEj('polinomios', G.polinomios(l))),
    T('expLog', 'inm', 'Exponenciales y logaritmos', (l) => derEj('expLog', G.expLog(l))),
    T('trigo', 'inm', 'Trigonométricas', (l) => derEj('trigo', G.trigo(l))),
    T('producto', 'ope', 'Regla del producto', (l) => derEj('producto', G.producto(l))),
    T('cociente', 'ope', 'Regla del cociente', (l) => derEj('cociente', G.cociente(l))),
    T('cadenaPot', 'cad', 'Potencias y raíces de funciones', (l) => derEj('cadenaPot', G.cadenaPot(l))),
    T('cadenaFun', 'cad', 'Funciones compuestas', (l) => derEj('cadenaFun', G.cadenaFun(l))),
    T('mixtas', 'cad', 'Mezcla de reglas', (l) => derEj('mixtas', G.mixtas(l))),
    T('logaritmica', 'cad', 'Derivación logarítmica (xˣ…)', () => derEj('logaritmica', G.logaritmica())),
    T('pendiente', 'graf', 'Leer f′(a) en la gráfica', (l) => GRAF.pendiente(l)),
    T('signo', 'graf', 'Signo de f′ en la gráfica', (l) => GRAF.signo(l)),
    T('graficaDerivada', 'graf', '¿Cuál es la gráfica de f′?', (l) => GRAF.graficaDerivada(l)),
    T('tvm', 'graf', 'Tasa de variación media', (l) => GRAF.tvm(l)),
    T('valor', 'graf', 'Valor de f′ en un punto', (l) => GRAF.valor(l)),
    T('tangente', 'apl', 'Recta tangente', (l) => GRAF.tangente(l)),
    T('horizontal', 'apl', 'Tangente horizontal', (l) => GRAF.horizontal(l)),
    T('monotonia', 'apl', 'Crecimiento, máximos y mínimos', (l) => GRAF.monotonia(l)),
    T('movimiento', 'apl', 'Velocidad y aceleración', (l) => GRAF.movimiento(l)),
    T('optimizacion', 'apl', 'Problemas de optimización', (l) => GRAF.optimizacion(l)),
];
export const tipoDe = (id) => TIPOS.find((t) => t.id === id) || TIPOS[0];
export function generar(tipo, nivel, anterior) {
    for (let k = 0; k < 12; k++) {
        try {
            const e = { ...tipoDe(tipo).gen(nivel), tipo };
            const clave = `${e.m || ''}|${e.e}`;
            if (clave !== anterior || k > 8) return { ...e, clave };
        } catch (err) { if (k > 10) throw err; }
    }
    return { ...tipoDe(tipo).gen(nivel), tipo };
}

// Comprueba una respuesta escrita
export function corregir(q, texto) {
    const t = String(texto ?? '').trim();
    if (!t) return null;
    if (q.tipo === 'opcion' || q.tipo === 'grafica') return t === q.v;
    let n;
    try { n = parsear(t); } catch { return false; }
    if (q.tipo === 'expr') return equivalentes(q.v, n);
    const v = evaluar(n, 0);
    if (!Number.isFinite(v)) return false;
    return Math.abs(v - q.v) <= (Number.isInteger(q.v) ? 1e-6 : Math.max(0.011, Math.abs(q.v) * 1e-3));
}
