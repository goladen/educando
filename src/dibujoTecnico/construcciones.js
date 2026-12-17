// ─────────────────────────────────────────────────────────────────────────────
//  📐 Construcciones de dibujo técnico: cada una genera su figura, los pasos
//  (con la posición de escuadra, cartabón, regla y compás para la explicación)
//  y los objetivos con los que se corrige el reto en el tablero.
// ─────────────────────────────────────────────────────────────────────────────
import {
    PAPEL, TAU, v, add, sub, mul, dot, cross, dist, norm, perp, angulo, dir, rot, mid, lerp, envolver,
    proyectar, centroide, colocar, bordes, vertices, moverPose, circCirc,
} from './geometria.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
const gr = (d) => (d * Math.PI) / 180;
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub_ = (n) => String(n).split('').map((c) => SUB[+c]).join('');

// Elementos
const P = (p, et, o = {}) => ({ t: 'p', x: p.x, y: p.y, et, ...o });
const S = (a, b, o = {}) => ({ t: 's', a, b, ...o });
const ARC = (c, r, a0, da, o = {}) => ({ t: 'arc', c, r, a0, da, ...o });
const AUX = { est: 'aux' };
const RES = { est: 'res' };

/** Arco corto del compás centrado en C que pasa por X. */
function arcoEn(C, r, X, o = AUX) { const span = Math.min(0.8, 30 / r); return ARC(C, r, angulo(sub(X, C)) - span / 2, span, o); }
/** Segmento sobre la recta (p, u) que cubre las proyecciones de los puntos dados, con margen. */
function lineaCubriendo(p, u, pts, margen = 14, o = RES) {
    const ts = pts.map((q) => dot(sub(q, p), u));
    return S(add(p, mul(u, Math.min(...ts) - margen)), add(p, mul(u, Math.max(...ts) + margen)), o);
}
/** Recorta la recta (p, u) al papel con un margen. */
function recortarPapel(p, u, m = 10) {
    const ts = [];
    if (Math.abs(u.x) > 1e-9) for (const x of [m, PAPEL.w - m]) ts.push((x - p.x) / u.x);
    if (Math.abs(u.y) > 1e-9) for (const y of [m, PAPEL.h - m]) ts.push((y - p.y) / u.y);
    const dentro = ts.map((t) => add(p, mul(u, t))).filter((q) => q.x >= m - 1e-6 && q.x <= PAPEL.w - m + 1e-6 && q.y >= m - 1e-6 && q.y <= PAPEL.h - m + 1e-6);
    const tt = dentro.map((q) => dot(sub(q, p), u));
    return [add(p, mul(u, Math.min(...tt))), add(p, mul(u, Math.max(...tt)))];
}
const reglaEn = (p1, p2, lado = 1) => colocar('regla', { borde: 0, Q: mid(p1, p2), ang: angulo(sub(p2, p1)), lado });
const compasEn = (C, r, haciaX) => ({ x: C.x, y: C.y, r, th: angulo(sub(haciaX, C)) });

// ── Kits de escuadra y cartabón ──────────────────────────────────────────────
/** Paralelas a la recta R1R2 por los puntos dados (todos al mismo lado). */
export function kitParalela(R1, R2, puntos) {
    const u = norm(sub(R2, R1)), n = perp(u);
    const ds = puntos.map((q) => dot(sub(q, R1), n));
    let f = 0; ds.forEach((d, i) => { if (Math.abs(d) > Math.abs(ds[f])) f = i; });
    const sP = Math.sign(ds[f]) || 1, nP = mul(n, sP);
    const foot = proyectar(puntos[f], R1, R2);
    let E0 = colocar('escuadra', { borde: 1, Q: foot, ang: angulo(u), lado: -sP });
    const legP = bordes('escuadra', E0)[2];
    const w = norm(sub(legP.b, legP.a));
    const k = dot(w, nP);
    const sF = Math.abs(ds[f]) / k;
    E0 = moverPose(E0, mul(u, -dot(mul(w, sF), u)));
    const E = (q) => moverPose(E0, mul(w, Math.abs(dot(sub(q, R1), n)) / k));
    const leg = bordes('escuadra', E0)[2], cE = centroide(vertices('escuadra', E0));
    const lado = -Math.sign(cross(w, sub(cE, leg.a)));
    const C = colocar('cartabon', { borde: 1, Q: add(mid(leg.a, leg.b), mul(w, sF / 2)), ang: angulo(w), lado });
    return { E0, C, E };
}

/** Perpendicular a la recta R1R2 por P: escuadra sobre r, cartabón apoyado, giro y deslizamiento. */
export function kitPerpendicular(R1, R2, Pt) {
    const u = norm(sub(R2, R1)), n = perp(u);
    const sP = Math.sign(dot(sub(Pt, R1), n)) || 1;
    const foot = proyectar(Pt, R1, R2);
    const montar = (k) => {
        const E0 = colocar('escuadra', { borde: 1, Q: add(foot, mul(u, k)), ang: angulo(u), lado: -sP });
        const leg = bordes('escuadra', E0)[2], w = norm(sub(leg.b, leg.a));
        const cE = centroide(vertices('escuadra', E0));
        const ladoE = Math.sign(cross(w, sub(cE, leg.a)));
        const E1a = colocar('escuadra', { borde: 0, Q: mid(leg.a, leg.b), ang: angulo(w), lado: ladoE });
        const h = bordes('escuadra', E1a)[1], nh = perp(norm(sub(h.b, h.a)));
        const E1 = moverPose(E1a, mul(w, dot(sub(Pt, h.a), nh) / dot(w, nh)));
        const h1 = bordes('escuadra', E1)[1];
        return { E0, E1a, E1, w, leg, H: mid(h1.a, h1.b) };
    };
    const D = mid(Pt, foot);
    const b0 = montar(0), b1 = montar(10);
    const e0 = dot(sub(D, b0.H), n), e1 = dot(sub(D, b1.H), n);
    const b = montar(Math.abs(e1 - e0) > 1e-6 ? (-e0 * 10) / (e1 - e0) : 0);
    const l1 = bordes('escuadra', b.E1)[0];
    const ts = [b.leg.a, b.leg.b, l1.a, l1.b].map((q) => dot(sub(q, b.leg.a), b.w));
    const cE = centroide(vertices('escuadra', b.E0));
    const lado = -Math.sign(cross(b.w, sub(cE, b.leg.a)));
    const C = colocar('cartabon', { borde: 1, Q: add(b.leg.a, mul(b.w, (Math.min(...ts) + Math.max(...ts)) / 2)), ang: angulo(b.w), lado });
    return { E0: b.E0, E1a: b.E1a, E1: b.E1, C, foot };
}

// ── Piezas reutilizables ─────────────────────────────────────────────────────
function mediatrizDe(A, B, cubrir = [], factor = 0.66) {
    const r = dist(A, B) * factor;
    const [I1, I2] = circCirc(A, r, B, r);
    const arcos = [arcoEn(A, r, I1), arcoEn(A, r, I2), arcoEn(B, r, I1), arcoEn(B, r, I2)];
    const u = norm(sub(I2, I1));
    return { r, I1, I2, arcos, M: mid(A, B), u, linea: lineaCubriendo(I1, u, [I1, I2, ...cubrir], 12) };
}
function bisectrizDe(V, X1, X2, cubrir = [], r1 = null) {
    const d1 = norm(sub(X1, V)), d2 = norm(sub(X2, V));
    r1 = r1 ?? Math.min(55, dist(V, X1) * 0.45, dist(V, X2) * 0.45);
    const P1 = add(V, mul(d1, r1)), P2 = add(V, mul(d2, r1));
    const a1 = angulo(d1), da = envolver(angulo(d2) - a1), sg = Math.sign(da) || 1;
    const arco1 = ARC(V, r1, a1 - 0.15 * sg, da + 0.3 * sg, AUX);
    const r2 = Math.max(dist(P1, P2) * 0.75, 28);
    const Q = circCirc(P1, r2, P2, r2).sort((a, b) => dist(b, V) - dist(a, V))[0];
    const ub = norm(sub(Q, V));
    return { r1, r2, P1, P2, Q, arco1, arcoP1: arcoEn(P1, r2, Q), arcoP2: arcoEn(P2, r2, Q), ub, linea: lineaCubriendo(V, ub, [V, Q, ...cubrir], 0) };
}

// ── Generadores de figuras ───────────────────────────────────────────────────
const enPapel = (pts, m = 14) => pts.every((p) => p.x >= m && p.x <= PAPEL.w - m && p.y >= m && p.y <= PAPEL.h - m);
function centrarEn(pts, c) { const g = centroide(pts); const d = sub(c, g); return pts.map((p) => add(p, d)); }
function etiquetaFuera(p, centro, et) { return P(p, et, { lado: norm(sub(p, centro)) }); }

function rectaYPunto(nivel, dmin, dmax) {
    const ang = nivel === 'facil' ? 0 : nivel === 'medio' ? gr(rnd(-35, 35)) : gr(elegir([rnd(-75, -35), rnd(35, 75), rnd(-30, 30)]));
    const u = dir(ang), n = perp(u);
    const C0 = v(170 + rnd(-15, 15), 125 + rnd(-10, 10));
    const [R1, R2] = recortarPapel(C0, u, 12);
    const lado = Math.random() < 0.5 ? -1 : 1;
    const Pt = add(add(C0, mul(u, rnd(-45, 45))), mul(n, lado * rnd(dmin, dmax)));
    return { R1, R2, Pt, u, n };
}

function trianguloAl(nivel, tipo) {
    for (let k = 0; k < 400; k++) {
        const base = rnd(135, 175);
        const ang = nivel === 'facil' ? 0 : gr(rnd(-25, 25));
        const obtuso = nivel === 'dificil' && (tipo === 'ortocentro' || tipo === 'circuncentro') && Math.random() < 0.6;
        const t = obtuso ? elegir([rnd(-0.3, -0.05), rnd(1.05, 1.3)]) : rnd(0.22, 0.78);
        const h = obtuso ? rnd(70, 95) : rnd(95, 130);
        let B = v(0, 0), C = v(base, 0), A = v(base * t, -h);
        [A, B, C] = [A, B, C].map((p) => rot(p, ang));
        [A, B, C] = centrarEn([A, B, C], v(170, 122));
        const angs = [[A, B, C], [B, C, A], [C, A, B]].map(([X, Y, Z]) => Math.acos(dot(norm(sub(Y, X)), norm(sub(Z, X)))) * 180 / Math.PI);
        const max = Math.max(...angs), min = Math.min(...angs);
        if (obtuso ? (max < 100 || max > 128 || min < 18) : (max > 82 || min < 38)) continue;
        const O = circuncentro(A, B, C), H = sub(add(add(A, B), C), mul(O, 2));
        const extra = tipo === 'ortocentro' ? [H] : tipo === 'circuncentro' ? [O] : [];
        if (!enPapel([A, B, C, ...extra], 18)) continue;
        if (tipo === 'circuncentro' && nivel !== 'dificil' && (O.y - dist(O, A) < 4 || O.y + dist(O, A) > PAPEL.h - 4)) continue;
        return { A, B, C };
    }
    return { A: v(170, 50), B: v(95, 180), C: v(250, 180) };
}
export function circuncentro(A, B, C) {
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a2 = A.x ** 2 + A.y ** 2, b2 = B.x ** 2 + B.y ** 2, c2 = C.x ** 2 + C.y ** 2;
    return v((a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d, (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d);
}
function datosTriangulo({ A, B, C }) {
    const g = centroide([A, B, C]);
    return [S(A, B), S(B, C), S(C, A), etiquetaFuera(A, g, 'A'), etiquetaFuera(B, g, 'B'), etiquetaFuera(C, g, 'C')];
}

// ── Catálogo ─────────────────────────────────────────────────────────────────
export const CONSTRUCCIONES = [
    {
        id: 'paralela', nombre: 'Paralela por un punto', emoji: '🟰', color: '#0284c7',
        def: 'Dos rectas son paralelas si nunca se cortan: mantienen siempre la misma distancia.',
        instrumentos: 'Escuadra y cartabón',
        generar(nivel) { const f = rectaYPunto(nivel, 35, 65); return { ...f, datos: [S(f.R1, f.R2, { et: 'r' }), P(f.Pt, 'P', { lado: f.n })] }; },
        enunciado: () => 'Traza la recta paralela a r que pasa por el punto P.',
        pasos(f) {
            const k = kitParalela(f.R1, f.R2, [f.Pt]), E1 = k.E(f.Pt);
            return [
                { t: 'Coloca la hipotenusa (el lado largo) de la escuadra justo encima de la recta r.', inst: { escuadra: k.E0 } },
                { t: 'Apoya el cartabón contra uno de los catetos de la escuadra. Desde ahora el cartabón no se mueve: sujétalo bien (en el tablero, 📌 Fijar).', inst: { escuadra: k.E0, cartabon: k.C } },
                { t: 'Desliza la escuadra sobre el cartabón, sin separarlas, hasta que la hipotenusa pase por el punto P. Al deslizar, la hipotenusa se mantiene paralela a r.', inst: { escuadra: E1, cartabon: k.C } },
                { t: 'Apoya el lápiz en la hipotenusa y traza la recta: es la paralela a r que pasa por P.', el: [S(sub(f.Pt, mul(f.u, 88)), add(f.Pt, mul(f.u, 88)), RES)], inst: { escuadra: E1, cartabon: k.C } },
            ];
        },
        objetivos: (f) => [{ tipo: 'recta', p: f.Pt, d: f.u, nombre: 'la paralela a r por P' }],
    },
    {
        id: 'perpendicular', nombre: 'Perpendicular por un punto', emoji: '⊥', color: '#7c3aed',
        def: 'Dos rectas son perpendiculares si al cortarse forman cuatro ángulos rectos (90°).',
        instrumentos: 'Escuadra y cartabón',
        generar(nivel) { const f = rectaYPunto(nivel, 40, 70); return { ...f, datos: [S(f.R1, f.R2, { et: 'r' }), P(f.Pt, 'P', { lado: f.n })] }; },
        enunciado: () => 'Traza la recta perpendicular a r que pasa por el punto P.',
        pasos(f) {
            const k = kitPerpendicular(f.R1, f.R2, f.Pt);
            return [
                { t: 'Coloca la hipotenusa de la escuadra sobre la recta r y apoya el cartabón contra uno de sus catetos.', inst: { escuadra: k.E0, cartabon: k.C } },
                { t: 'Sujeta el cartabón y gira la escuadra hasta apoyar en él su OTRO cateto. Como los catetos forman 90°, ahora la hipotenusa es perpendicular a r.', inst: { escuadra: k.E1a, cartabon: k.C } },
                { t: 'Desliza la escuadra sobre el cartabón hasta que la hipotenusa pase por P.', inst: { escuadra: k.E1, cartabon: k.C } },
                { t: 'Traza la recta apoyando el lápiz en la hipotenusa: es la perpendicular a r por P.', el: [lineaCubriendo(f.Pt, f.n, [f.Pt, k.foot], 22), P(k.foot, '', { mini: true })], inst: { escuadra: k.E1, cartabon: k.C } },
            ];
        },
        objetivos: (f) => [{ tipo: 'recta', p: f.Pt, d: f.n, nombre: 'la perpendicular a r por P' }],
    },
    {
        id: 'mediatriz', nombre: 'Mediatriz de un segmento', emoji: '↕️', color: '#059669',
        def: 'La mediatriz de un segmento es la recta perpendicular que pasa por su punto medio. Cada punto de la mediatriz está a la misma distancia de A que de B.',
        instrumentos: 'Compás y regla',
        generar(nivel) {
            const l = nivel === 'facil' ? rnd(120, 150) : rnd(nivel === 'medio' ? 100 : 70, 165);
            const ang = nivel === 'facil' ? 0 : gr(rnd(-70, 70));
            const c = v(170 + rnd(-20, 20), 118 + rnd(-12, 12)), u = dir(ang);
            const A = sub(c, mul(u, l / 2)), B = add(c, mul(u, l / 2)), n = perp(u);
            return { A, B, datos: [S(A, B), P(A, 'A', { lado: mul(u, -1) }), P(B, 'B', { lado: u })], n };
        },
        enunciado: () => 'Construye la mediatriz del segmento AB.',
        pasos(f) {
            const m = mediatrizDe(f.A, f.B);
            return [
                { t: 'Pincha el compás en A y ábrelo MÁS de la mitad del segmento (si no, los arcos no se cortarán).', inst: { compas: compasEn(f.A, m.r, m.I1) } },
                { t: 'Gira el compás y traza un arco por encima del segmento y otro por debajo.', el: m.arcos.slice(0, 2), inst: { compas: compasEn(f.A, m.r, m.I2) } },
                { t: 'Sin cambiar la abertura, pincha en B y traza otros dos arcos que corten a los anteriores.', el: m.arcos.slice(2), inst: { compas: compasEn(f.B, m.r, m.I1) } },
                { t: 'Los arcos se cortan en dos puntos. Coloca la regla pasando por los dos y traza la recta: es la mediatriz. Corta a AB justo en su punto medio M.', el: [m.linea, P(m.M, 'M', { lado: norm(sub(f.B, f.A)), mini: true })], inst: { regla: reglaEn(m.I1, m.I2, 1) } },
            ];
        },
        objetivos: (f) => [{ tipo: 'recta', p: mid(f.A, f.B), d: perp(norm(sub(f.B, f.A))), nombre: 'la mediatriz de AB' }],
        requiere: { arcos: 2 },
    },
    {
        id: 'bisectriz', nombre: 'Bisectriz de un ángulo', emoji: '📐', color: '#db2777',
        def: 'La bisectriz de un ángulo es la semirrecta que lo divide en dos ángulos iguales. Cada punto de la bisectriz está a la misma distancia de los dos lados.',
        instrumentos: 'Compás y regla',
        generar(nivel) {
            const amp = gr(nivel === 'facil' ? rnd(50, 100) : nivel === 'medio' ? rnd(35, 130) : rnd(25, 150));
            const a1 = nivel === 'facil' ? 0 : gr(rnd(-60, 60));
            const L = 150;
            let V = v(0, 0), X1 = dir(a1), X2 = dir(a1 - amp);
            X1 = mul(X1, L); X2 = mul(X2, L);
            const g = centroide([V, X1, X2]);
            const d = sub(v(170, 118), g);
            V = add(V, d); X1 = add(X1, d); X2 = add(X2, d);
            const ub = norm(add(norm(sub(X1, V)), norm(sub(X2, V))));
            return { V, X1, X2, ub, datos: [S(V, X1), S(V, X2), P(V, 'V', { lado: mul(ub, -1) })] };
        },
        enunciado: () => 'Construye la bisectriz del ángulo de vértice V.',
        pasos(f) {
            const b = bisectrizDe(f.V, f.X1, f.X2, [add(f.V, mul(f.ub, 140))]);
            return [
                { t: 'Pincha el compás en el vértice V y, con cualquier abertura, traza un arco que corte a los dos lados del ángulo. Llama P₁ y P₂ a los cortes.', el: [b.arco1, P(b.P1, 'P₁', { lado: perp(norm(sub(f.X1, f.V))), mini: true }), P(b.P2, 'P₂', { lado: mul(perp(norm(sub(f.X2, f.V))), -1), mini: true })], inst: { compas: compasEn(f.V, b.r1, b.P2) } },
                { t: 'Pincha en P₁ y, con una abertura mayor que la mitad de la distancia P₁P₂, traza un arco dentro del ángulo.', el: [b.arcoP1], inst: { compas: compasEn(b.P1, b.r2, b.Q) } },
                { t: 'Con la MISMA abertura, pincha en P₂ y traza otro arco que corte al anterior. Llama Q al corte.', el: [b.arcoP2, P(b.Q, 'Q', { lado: perp(b.ub), mini: true })], inst: { compas: compasEn(b.P2, b.r2, b.Q) } },
                { t: 'Une V con Q usando la regla: esa semirrecta es la bisectriz, y divide el ángulo en dos ángulos iguales.', el: [b.linea], inst: { regla: reglaEn(f.V, b.Q, 1) } },
            ];
        },
        objetivos: (f) => [{ tipo: 'recta', p: f.V, d: f.ub, nombre: 'la bisectriz del ángulo' }],
        requiere: { arcos: 3 },
    },
    {
        id: 'dividir', nombre: 'Dividir un segmento en partes iguales', emoji: '✂️', color: '#ca8a04',
        def: 'Para dividir un segmento en partes iguales sin medir se usa el teorema de Tales: si unas rectas paralelas cortan a dos rectas, los trozos que determinan son proporcionales.',
        instrumentos: 'Regla, compás, escuadra y cartabón',
        generar(nivel) {
            const n = nivel === 'facil' ? elegir([3, 4]) : nivel === 'medio' ? elegir([3, 4, 5]) : elegir([5, 6, 7]);
            const l = rnd(150, 185), ang = nivel === 'facil' ? 0 : gr(rnd(-25, 25));
            const u = dir(ang), c = v(170 + rnd(-10, 10), 150 + rnd(-8, 8));
            const A = sub(c, mul(u, l / 2)), B = add(c, mul(u, l / 2));
            return { A, B, n, u, datos: [S(A, B), P(A, 'A', { lado: mul(u, -1) }), P(B, 'B', { lado: u })] };
        },
        enunciado: (f) => `Divide el segmento AB en ${f.n} partes iguales (marca los ${f.n - 1} puntos de división).`,
        pasos(f) {
            const l = dist(f.A, f.B), w = rot(f.u, gr(-35)), k = (l * 0.82) / f.n;
            const marcas = Array.from({ length: f.n }, (_, i) => add(f.A, mul(w, k * (i + 1))));
            const Pn = marcas[f.n - 1];
            const kit = kitParalela(Pn, f.B, marcas.slice(0, -1));
            const divs = Array.from({ length: f.n - 1 }, (_, i) => lerp(f.A, f.B, (i + 1) / f.n));
            const uPB = norm(sub(f.B, Pn));
            const nA = perp(f.u);
            return [
                { t: 'Desde A, traza con la regla una semirrecta auxiliar con cualquier inclinación (por ejemplo, unos 35°).', el: [S(f.A, add(f.A, mul(w, k * f.n + 18)), AUX)], inst: { regla: colocar('regla', { borde: 0, Q: add(f.A, mul(w, (k * f.n) / 2)), ang: angulo(w), lado: -Math.sign(cross(w, f.u)) || 1 }) } },
                { t: `Abre el compás con una medida cualquiera y llévala ${f.n} veces sobre la semirrecta: pincha en A y marca 1; pincha en 1 y marca 2; y así hasta ${f.n}.`, el: [...marcas.map((m, i) => arcoEn(i === 0 ? f.A : marcas[i - 1], k, m)), ...marcas.map((m, i) => P(m, String(i + 1), { lado: perp(w), mini: true }))], inst: { compas: compasEn(marcas[f.n - 2] || f.A, k, Pn) } },
                { t: `Une la última marca (${f.n}) con el extremo B. Para las paralelas, coloca la hipotenusa de la escuadra sobre esa línea y apoya el cartabón en un cateto.`, el: [S(Pn, add(f.B, mul(uPB, 10)), AUX)], inst: { escuadra: kit.E0, cartabon: kit.C } },
                { t: 'Sujeta el cartabón y desliza la escuadra hasta cada marca: traza por cada una la paralela, hasta cortar a AB.', el: marcas.slice(0, -1).map((m, i) => S(m, add(divs[i], mul(uPB, 6)), AUX)), inst: { escuadra: kit.E(marcas[Math.floor((f.n - 2) / 2)]), cartabon: kit.C } },
                { t: `Los cortes con AB lo dividen en ${f.n} partes iguales (teorema de Tales). Márcalos con 📍.`, el: divs.map((d, i) => P(d, `D${sub_(i + 1)}`, { lado: nA, est: 'res' })) },
            ];
        },
        objetivos: (f) => Array.from({ length: f.n - 1 }, (_, i) => ({ tipo: 'punto', p: lerp(f.A, f.B, (i + 1) / f.n), nombre: `el punto de división D${sub_(i + 1)}` })),
    },
    {
        id: 'circuncentro', nombre: 'Circuncentro', emoji: '⭕', color: '#dc2626',
        def: 'El circuncentro O es el punto donde se cortan las tres mediatrices de un triángulo. Está a la misma distancia de los tres vértices: es el centro de la circunferencia circunscrita (la que pasa por A, B y C).',
        instrumentos: 'Compás y regla',
        generar(nivel) { const t = trianguloAl(nivel, 'circuncentro'); return { ...t, datos: datosTriangulo(t) }; },
        enunciado: () => 'Halla el circuncentro O del triángulo ABC y márcalo con 📍.',
        pasos(f) {
            const O = circuncentro(f.A, f.B, f.C);
            const m1 = mediatrizDe(f.A, f.B, [O]), m2 = mediatrizDe(f.B, f.C, [O]);
            return [
                { t: 'Traza la mediatriz del lado AB: dos arcos desde A y dos desde B con la misma abertura, y une los cortes con la regla.', el: [...m1.arcos, m1.linea], inst: { compas: compasEn(f.B, m1.r, m1.I2) } },
                { t: 'Haz lo mismo con el lado BC.', el: [...m2.arcos, m2.linea], inst: { regla: reglaEn(m2.I1, m2.I2, 1) } },
                { t: 'Las dos mediatrices se cortan en el circuncentro O. (La tercera mediatriz también pasaría por O.) Márcalo con 📍.', el: [P(O, 'O', { lado: v(0.7, -0.7), est: 'res' })] },
                { t: 'Comprobación: pincha el compás en O y ábrelo hasta un vértice. La circunferencia pasa por A, B y C: es la circunscrita.', el: [ARC(O, dist(O, f.A), 0, TAU, AUX)], inst: { compas: compasEn(O, dist(O, f.A), f.A) } },
            ];
        },
        objetivos: (f) => [{ tipo: 'punto', p: circuncentro(f.A, f.B, f.C), nombre: 'el circuncentro O' }],
        requiere: { arcos: 4 },
    },
    {
        id: 'baricentro', nombre: 'Baricentro', emoji: '⚖️', color: '#0d9488',
        def: 'El baricentro G es el punto donde se cortan las tres medianas (cada mediana une un vértice con el punto medio del lado opuesto). Es el centro de gravedad del triángulo y está a 2/3 de cada vértice.',
        instrumentos: 'Compás y regla',
        generar(nivel) { const t = trianguloAl(nivel, 'baricentro'); return { ...t, datos: datosTriangulo(t) }; },
        enunciado: () => 'Halla el baricentro G del triángulo ABC y márcalo con 📍.',
        pasos(f) {
            const G = centroide([f.A, f.B, f.C]);
            const ma = mediatrizDe(f.B, f.C), mb = mediatrizDe(f.A, f.C);
            const g = G;
            return [
                { t: 'Halla el punto medio Mₐ del lado BC con su mediatriz (arcos desde B y desde C, y la recta que une los cortes).', el: [...ma.arcos, { ...ma.linea, est: 'aux' }, P(ma.M, 'Mₐ', { lado: norm(sub(ma.M, g)), mini: true })], inst: { compas: compasEn(f.C, ma.r, ma.I1) } },
                { t: 'Une el vértice A con Mₐ: es la mediana que sale de A.', el: [S(f.A, ma.M, RES)], inst: { regla: reglaEn(f.A, ma.M, 1) } },
                { t: 'Repite con otro lado: punto medio M_b de AC y mediana desde B.', el: [...mb.arcos, { ...mb.linea, est: 'aux' }, P(mb.M, 'M_b', { lado: norm(sub(mb.M, g)), mini: true }), S(f.B, mb.M, RES)], inst: { regla: reglaEn(f.B, mb.M, -1) } },
                { t: 'Las medianas se cortan en el baricentro G. Fíjate: G está al doble de distancia del vértice que del punto medio. Márcalo con 📍.', el: [P(G, 'G', { lado: v(0.7, -0.7), est: 'res' })] },
            ];
        },
        objetivos: (f) => [{ tipo: 'punto', p: centroide([f.A, f.B, f.C]), nombre: 'el baricentro G' }],
        requiere: { arcos: 4 },
    },
    {
        id: 'ortocentro', nombre: 'Ortocentro', emoji: '📍', color: '#9333ea',
        def: 'El ortocentro H es el punto donde se cortan las tres alturas. Cada altura es la perpendicular a un lado que pasa por el vértice opuesto. Si el triángulo es obtusángulo, H queda fuera: hay que prolongar lados y alturas.',
        instrumentos: 'Escuadra y cartabón',
        generar(nivel) { const t = trianguloAl(nivel, 'ortocentro'); return { ...t, datos: datosTriangulo(t) }; },
        enunciado: () => 'Halla el ortocentro H del triángulo ABC y márcalo con 📍.',
        pasos(f) {
            const O = circuncentro(f.A, f.B, f.C), H = sub(add(add(f.A, f.B), f.C), mul(O, 2));
            const ka = kitPerpendicular(f.B, f.C, f.A);
            const na = perp(norm(sub(f.C, f.B))), nb = perp(norm(sub(f.C, f.A)));
            const footB = proyectar(f.B, f.A, f.C);
            const fa = ka.foot;
            // Si el pie de la altura cae fuera del lado, se prolonga el lado (triángulo obtusángulo).
            const prolongar = (X, Y, pie) => { const t = dot(sub(pie, X), norm(sub(Y, X))), l = dist(X, Y); return t < 0 || t > l ? [S(t < 0 ? X : Y, add(pie, mul(norm(sub(pie, t < 0 ? X : Y)), 10)), { est: 'aux', disc: true })] : []; };
            const extA = prolongar(f.B, f.C, fa), extB = prolongar(f.A, f.C, footB);
            return [
                { t: 'La altura desde A es la perpendicular al lado BC que pasa por A. Coloca la hipotenusa de la escuadra sobre BC y apoya el cartabón en un cateto.', inst: { escuadra: ka.E0, cartabon: ka.C } },
                { t: 'Sujeta el cartabón, gira la escuadra para apoyar su otro cateto y deslízala hasta que la hipotenusa pase por A. Traza la altura.', el: [...extA, lineaCubriendo(f.A, na, [f.A, fa, H], 12)], inst: { escuadra: ka.E1, cartabon: ka.C } },
                { t: 'Repite con el vértice B: la perpendicular al lado AC que pasa por B.', el: [...extB, lineaCubriendo(f.B, nb, [f.B, footB, H], 12)] },
                { t: 'Las alturas se cortan en el ortocentro H. Márcalo con 📍.', el: [P(H, 'H', { lado: v(0.7, -0.7), est: 'res' })] },
            ];
        },
        objetivos: (f) => { const O = circuncentro(f.A, f.B, f.C); return [{ tipo: 'punto', p: sub(add(add(f.A, f.B), f.C), mul(O, 2)), nombre: 'el ortocentro H' }]; },
    },
    {
        id: 'incentro', nombre: 'Incentro', emoji: '🎯', color: '#2563eb',
        def: 'El incentro I es el punto donde se cortan las tres bisectrices de un triángulo. Está a la misma distancia de los tres lados: es el centro de la circunferencia inscrita (la que toca los tres lados por dentro).',
        instrumentos: 'Compás y regla',
        generar(nivel) { const t = trianguloAl(nivel, 'incentro'); return { ...t, datos: datosTriangulo(t) }; },
        enunciado: () => 'Halla el incentro I del triángulo ABC y márcalo con 📍.',
        pasos(f) {
            const I = incentro(f.A, f.B, f.C);
            const bA = bisectrizDe(f.A, f.B, f.C, [I], 35), bB = bisectrizDe(f.B, f.A, f.C, [I], 35);
            bA.linea = lineaCubriendo(f.A, bA.ub, [f.A, bA.Q, I], 0); bA.linea.b = add(bA.linea.b, mul(bA.ub, 14));
            bB.linea = lineaCubriendo(f.B, bB.ub, [f.B, bB.Q, I], 0); bB.linea.b = add(bB.linea.b, mul(bB.ub, 14));
            const F = proyectar(I, f.B, f.C), r = dist(I, F);
            return [
                { t: 'Traza la bisectriz del ángulo A: un arco desde A que corte los dos lados y, desde esos cortes, dos arcos iguales que se crucen. Une A con el cruce.', el: [bA.arco1, bA.arcoP1, bA.arcoP2, bA.linea], inst: { compas: compasEn(bA.P2, bA.r2, bA.Q) } },
                { t: 'Haz lo mismo con el ángulo B.', el: [bB.arco1, bB.arcoP1, bB.arcoP2, bB.linea], inst: { regla: reglaEn(f.B, bB.Q, 1) } },
                { t: 'Las bisectrices se cortan en el incentro I. Márcalo con 📍.', el: [P(I, 'I', { lado: v(0.7, -0.7), est: 'res' })] },
                { t: 'Para la circunferencia inscrita, el radio es la distancia de I a un lado: traza la perpendicular de I a un lado y pincha el compás en I hasta el pie. Toca los tres lados.', el: [S(I, F, { est: 'aux', disc: true }), ARC(I, r, 0, TAU, AUX)], inst: { compas: compasEn(I, r, F) } },
            ];
        },
        objetivos: (f) => [{ tipo: 'punto', p: incentro(f.A, f.B, f.C), nombre: 'el incentro I' }],
        requiere: { arcos: 6 },
    },
];
export function incentro(A, B, C) {
    const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c;
    return v((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s);
}
export const construccion = (id) => CONSTRUCCIONES.find((c) => c.id === id);

/** Todos los elementos de la solución (para superponerla en el tablero). */
export function solucionCompleta(c, f) { return c.pasos(f).flatMap((p) => p.el || []); }
