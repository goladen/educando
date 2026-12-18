// ─────────────────────────────────────────────────────────────────────────────
//  📐 Dibujo técnico: geometría del tablero (unidades en mm, eje y hacia abajo).
//  Instrumentos (escuadra, cartabón, regla, compás), cortes entre trazos,
//  imán a puntos notables, apoyo de una regla en otra y corrección de retos.
// ─────────────────────────────────────────────────────────────────────────────

export const PAPEL = { w: 340, h: 230 };
export const TAU = Math.PI * 2;

export const v = (x, y) => ({ x, y });
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const cross = (a, b) => a.x * b.y - a.y * b.x;
export const len = (a) => Math.hypot(a.x, a.y);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const norm = (a) => { const l = len(a) || 1; return { x: a.x / l, y: a.y / l }; };
export const perp = (a) => ({ x: -a.y, y: a.x });
export const angulo = (a) => Math.atan2(a.y, a.x);
export const dir = (ang) => ({ x: Math.cos(ang), y: Math.sin(ang) });
export const rot = (a, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return { x: c * a.x - s * a.y, y: s * a.x + c * a.y }; };
export const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
/** Ángulo normalizado a (-π, π]. */
export const envolver = (a) => { let r = a % TAU; if (r > Math.PI) r -= TAU; if (r <= -Math.PI) r += TAU; return r; };
/** Pie de la perpendicular de p sobre la recta que pasa por a y b. */
export const proyectar = (p, a, b) => { const u = norm(sub(b, a)); return add(a, mul(u, dot(sub(p, a), u))); };

/** Distancia de p al segmento ab → { d, t (mm desde a, recortado), q (punto más cercano), tl (sin recortar) }. */
export function distSeg(p, a, b) {
    const ab = sub(b, a), l = len(ab) || 1e-9, u = mul(ab, 1 / l);
    const tl = dot(sub(p, a), u), t = Math.max(0, Math.min(l, tl));
    const q = add(a, mul(u, t));
    return { d: dist(p, q), t, tl, q, l, u };
}

export function centroide(vs) { let x = 0, y = 0; vs.forEach((p) => { x += p.x; y += p.y; }); return { x: x / vs.length, y: y / vs.length }; }

export function dentro(p, vs) {
    let c = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
        const a = vs[i], b = vs[j];
        if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
}

// ── Instrumentos ─────────────────────────────────────────────────────────────
// Escuadra 45°-45°-90°: catetos de 130 mm. Cartabón 30°-60°-90°: su cateto
// mayor mide lo mismo que la hipotenusa de la escuadra (como los de verdad).
const L_ESC = 130;
const L_CART = L_ESC * Math.SQRT2;
const S_CART = L_CART / Math.sqrt(3);
export const REGLA = { largo: 270, ancho: 28, cero: 10, cm: 25 };

export const FORMAS = {
    escuadra: {
        nombre: 'Escuadra', emoji: '📐', color: '#0284c7',
        vert: [v(0, 0), v(L_ESC, 0), v(0, -L_ESC)],
        bordes: ['cateto', 'hipotenusa', 'cateto'],
    },
    cartabon: {
        nombre: 'Cartabón', emoji: '📐', color: '#ea580c',
        vert: [v(0, 0), v(L_CART, 0), v(0, -S_CART)],
        bordes: ['cateto mayor', 'hipotenusa', 'cateto menor'],
    },
    regla: {
        nombre: 'Regla', emoji: '📏', color: '#ca8a04',
        vert: [v(0, 0), v(REGLA.largo, 0), v(REGLA.largo, -REGLA.ancho), v(0, -REGLA.ancho)],
        bordes: ['borde graduado', 'extremo', 'borde', 'extremo'],
    },
};

const localFlip = (pose, p) => (pose.flip ? { x: p.x, y: -p.y } : p);
export function aMundo(pose, p) { return add({ x: pose.x, y: pose.y }, rot(localFlip(pose, p), pose.ang)); }
export function aLocal(pose, w) { const q = rot(sub(w, pose), -pose.ang); return pose.flip ? { x: q.x, y: -q.y } : q; }
export function vertices(kind, pose) { return FORMAS[kind].vert.map((p) => aMundo(pose, p)); }
export function bordes(kind, pose) {
    const vs = vertices(kind, pose);
    return vs.map((a, i) => ({ a, b: vs[(i + 1) % vs.length], i }));
}
/** Pomo de giro: en el incentro (triángulos) o en el centro (regla). */
export function pomo(kind, pose) {
    if (kind === 'regla') return aMundo(pose, v(REGLA.largo / 2, -REGLA.ancho / 2));
    const [A, B, C] = FORMAS[kind].vert;
    const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c;
    return aMundo(pose, v((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s));
}
/** Agujero interior decorativo (triángulo reducido hacia el incentro). */
export function agujero(kind, pose) {
    if (kind === 'regla') return null;
    const vs = FORMAS[kind].vert;
    const [A, B, C] = vs;
    const a = dist(B, C), b = dist(A, C), c = dist(A, B), s = a + b + c;
    const I = v((a * A.x + b * B.x + c * C.x) / s, (a * A.y + b * B.y + c * C.y) / s);
    return vs.map((p) => aMundo(pose, lerp(I, p, 0.42)));
}

/** Gira una pose alrededor del punto m un ángulo d. */
export function girarPose(pose, m, d) { const t = add(m, rot(sub(pose, m), d)); return { ...pose, x: t.x, y: t.y, ang: pose.ang + d }; }
export function moverPose(pose, d) { return { ...pose, x: pose.x + d.x, y: pose.y + d.y }; }

/**
 * Coloca un instrumento con uno de sus bordes sobre una recta.
 * Q: punto de la recta donde queda el centro del borde; ang: dirección de la recta;
 * lado: +1/-1, lado de la recta (según perp(dir)) en el que queda el cuerpo.
 */
export function colocar(kind, { flip = false, borde, Q, ang, lado = 1, desp = 0 }) {
    const vs = FORMAS[kind].vert.map((p) => (flip ? v(p.x, -p.y) : p));
    const a = vs[borde], b = vs[(borde + 1) % vs.length];
    const angL = angulo(sub(b, a));
    const cL = centroide(vs), mL = mid(a, b);
    const u = dir(ang);
    for (const extra of [0, Math.PI]) {
        const g = ang - angL + extra;
        const rc = rot(sub(cL, mL), g);
        if (Math.sign(cross(u, rc)) === Math.sign(lado)) {
            const m = rot(mL, g);
            const Qd = add(Q, mul(u, desp));
            return { x: Qd.x - m.x, y: Qd.y - m.y, ang: g, flip };
        }
    }
    return { x: Q.x, y: Q.y, ang, flip };
}

// ── Compás ───────────────────────────────────────────────────────────────────
export const COMPAS = { pierna: 125, rMax: 210, rMin: 3 };
/** Partes del compás visto desde arriba: aguja P, mina L, bisagra y cabeza (pomo para girar). */
export function partesCompas(c) {
    const P = v(c.x, c.y), u = dir(c.th), L = add(P, mul(u, c.r));
    const n = v(u.y, -u.x);
    const h = Math.sqrt(Math.max(0, COMPAS.pierna ** 2 - (c.r / 2) ** 2)) * 0.36 + 8;
    const bis = add(mid(P, L), mul(n, h));
    const cab = add(bis, mul(n, 15));
    return { P, L, bis, cab, n, u };
}

// ── Elementos y cortes ───────────────────────────────────────────────────────
// {t:'p', x, y, et}            punto (dato o marcado por el alumno)
// {t:'s', a, b}                segmento recto
// {t:'arc', c, r, a0, da}      arco (radianes; |da| >= 2π → circunferencia)
// {t:'mano', pts}              trazo a mano alzada (no cuenta para cortes)

export function arcoCompleto(e) { return Math.abs(e.da) >= TAU - 1e-6; }
export function enArco(e, ang) {
    if (arcoCompleto(e)) return true;
    const ini = e.da >= 0 ? e.a0 : e.a0 + e.da;
    let d = (ang - ini) % TAU; if (d < 0) d += TAU;
    return d <= Math.abs(e.da) + 1e-6;
}
export function puntoArco(e, ang) { return add(e.c, mul(dir(ang), e.r)); }

function segSeg(a, b, c, d) {
    const r = sub(b, a), s = sub(d, c), den = cross(r, s);
    if (Math.abs(den) < 1e-9) return [];
    const t = cross(sub(c, a), s) / den, u = cross(sub(c, a), r) / den;
    const eps = 1e-6;
    if (t < -eps || t > 1 + eps || u < -eps || u > 1 + eps) return [];
    return [add(a, mul(r, t))];
}
function segCirc(a, b, c, r) {
    const d = sub(b, a), f = sub(a, c);
    const A = dot(d, d), B = 2 * dot(f, d), C = dot(f, f) - r * r;
    const disc = B * B - 4 * A * C;
    if (disc < 0 || A < 1e-12) return [];
    const sq = Math.sqrt(disc), out = [];
    for (const t of [(-B - sq) / (2 * A), (-B + sq) / (2 * A)]) if (t >= -1e-6 && t <= 1 + 1e-6) out.push(add(a, mul(d, t)));
    return out;
}
export function circCirc(c1, r1, c2, r2) {
    const d = dist(c1, c2);
    if (d < 1e-9 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = mul(sub(c2, c1), 1 / d), m = add(c1, mul(u, a)), n = perp(u);
    return h < 1e-9 ? [m] : [add(m, mul(n, h)), sub(m, mul(n, h))];
}
export function interseccion(e1, e2) {
    if (e1.t === 's' && e2.t === 's') return segSeg(e1.a, e1.b, e2.a, e2.b);
    if (e1.t === 's' && e2.t === 'arc') return segCirc(e1.a, e1.b, e2.c, e2.r).filter((p) => enArco(e2, angulo(sub(p, e2.c))));
    if (e1.t === 'arc' && e2.t === 's') return interseccion(e2, e1);
    if (e1.t === 'arc' && e2.t === 'arc') return circCirc(e1.c, e1.r, e2.c, e2.r).filter((p) => enArco(e1, angulo(sub(p, e1.c))) && enArco(e2, angulo(sub(p, e2.c))));
    return [];
}

/**
 * Puntos notables para el imán: puntos dados, marcas, extremos de segmentos,
 * centros de arcos y cortes entre trazos. `propio` = sale de un trazo del alumno.
 */
export function puntosNotables(datos, trazos) {
    const out = [];
    const meter = (p, k, propio) => {
        for (const q of out) if (Math.abs(q.x - p.x) < 0.05 && Math.abs(q.y - p.y) < 0.05) { if (propio) q.propio = true; if (k === 'corte') { q.corte = true; if (propio) q.cortePropio = true; } return; }
        out.push({ x: p.x, y: p.y, k, propio: !!propio, corte: k === 'corte', cortePropio: k === 'corte' && !!propio });
    };
    const lineas = [];
    datos.forEach((e) => {
        if (e.t === 'p') meter(e, 'dato', false);
        else if (e.t === 's') { meter(e.a, 'extremo', false); meter(e.b, 'extremo', false); lineas.push({ e, propio: false }); }
        else if (e.t === 'arc') { lineas.push({ e, propio: false }); }
    });
    trazos.forEach((e) => {
        if (e.t === 'p') meter(e, 'marca', true);
        else if (e.t === 's') { meter(e.a, 'extremo', false); meter(e.b, 'extremo', false); lineas.push({ e, propio: true }); }
        else if (e.t === 'arc') { meter(e.c, 'centro', false); lineas.push({ e, propio: true }); }
    });
    for (let i = 0; i < lineas.length; i++) for (let j = i + 1; j < lineas.length; j++) {
        const ps = interseccion(lineas[i].e, lineas[j].e);
        ps.forEach((p) => meter(p, 'corte', lineas[i].propio || lineas[j].propio));
    }
    return out;
}

/** Punto notable más cercano a p dentro de la tolerancia (o null). */
export function iman(p, notables, tol, excluir = null) {
    let mejor = null, md = tol;
    for (const q of notables) {
        if (excluir && dist(q, excluir) < 0.2) continue;
        const d = dist(p, q);
        if (d < md) { md = d; mejor = q; }
    }
    return mejor;
}

/** Marca de la regla graduada (cada mm) más cercana a p, si p está pegado al borde graduado. */
export function imanRegla(p, pose, tol) {
    if (!pose) return null;
    const l = aLocal(pose, p);
    if (Math.abs(l.y) > tol) return null;
    const mm = Math.round(l.x - REGLA.cero);
    if (mm < 0 || mm > REGLA.largo - 2 * REGLA.cero) return null;
    const q = aMundo(pose, v(REGLA.cero + mm, 0));
    return dist(q, p) < tol ? { x: q.x, y: q.y, mm } : null;
}

// ── Movimiento de instrumentos: apoyo, imán a puntos, giro ──────────────────
/**
 * Busca un borde de otro instrumento casi paralelo y pegado a un borde de este:
 * si lo hay, devuelve la pose «apoyada» (exactamente paralela y en contacto).
 */
// Un instrumento FIJADO (📌) atrae mucho más: se acepta más ángulo y más distancia,
// para que al acercar la otra pieza se alinee sola y quede deslizando pegada.
export const IMAN_FIJO = { ang: 16, dist: 9 };
export function buscarApoyo(kind, pose, otros, tol) {
    const mios = bordes(kind, pose), cA = centroide(vertices(kind, pose));
    let mejor = null;
    for (const o of otros) {
        const cB = centroide(vertices(o.kind, o.pose));
        const fijo = !!o.pose.fijo;
        const maxAng = Math.sin(((fijo ? IMAN_FIJO.ang : 4) * Math.PI) / 180), maxD = fijo ? Math.max(IMAN_FIJO.dist, tol * 2.5) : tol;
        for (const eB of bordes(o.kind, o.pose)) {
            const lB = dist(eB.a, eB.b), uB = norm(sub(eB.b, eB.a)), nB = perp(uB);
            const ladoB = Math.sign(dot(sub(cB, eB.a), nB));
            for (const eA of mios) {
                const uA = norm(sub(eA.b, eA.a));
                if (Math.abs(cross(uA, uB)) > maxAng) continue;
                const mA = mid(eA.a, eA.b);
                const d = dot(sub(mA, eB.a), nB);
                // con el borde inclinado, vale el extremo más cercano
                const dCerca = Math.min(Math.abs(d), Math.abs(dot(sub(eA.a, eB.a), nB)), Math.abs(dot(sub(eA.b, eB.a), nB)));
                if (dCerca > maxD) continue;
                if (Math.sign(dot(sub(cA, eB.a), nB)) === ladoB) continue; // deben quedar a lados opuestos
                const t1 = dot(sub(eA.a, eB.a), uB), t2 = dot(sub(eA.b, eB.a), uB);
                const solape = Math.min(lB, Math.max(t1, t2)) - Math.max(0, Math.min(t1, t2));
                if (solape < 10) continue;
                const nota = dCerca - (fijo ? 1000 : 0);
                if (!mejor || nota < mejor.nota) mejor = { d, nota, eA, eB, uA, uB, nB, mA, oKey: o.key, fijo };
            }
        }
    }
    if (!mejor) return null;
    // Girar para quedar paralelo y trasladar hasta el contacto.
    let g = angulo(mejor.uB) - angulo(mejor.uA);
    g = envolver(g); if (g > Math.PI / 2) g -= Math.PI; if (g < -Math.PI / 2) g += Math.PI;
    let p2 = girarPose(pose, mejor.mA, g);
    const eA2 = bordes(kind, p2)[mejor.eA.i];
    const d2 = dot(sub(mid(eA2.a, eA2.b), mejor.eB.a), mejor.nB);
    p2 = moverPose(p2, mul(mejor.nB, -d2));
    // n apuntando hacia fuera (hacia el lado de la pieza que se mueve)
    const cA2 = centroide(vertices(kind, p2));
    const nFuera = mul(mejor.nB, Math.sign(dot(sub(cA2, mejor.eB.a), mejor.nB)) || 1);
    return { pose: p2, u: mejor.uB, n: nFuera, bordeA: mejor.eA.i, oKey: mejor.oKey, fijo: mejor.fijo };
}

/**
 * Contacto actual (borde con borde, ya pegados) entre la pieza y otra visible.
 * → { bordeA, oKey, u (dirección del borde de apoyo), n (hacia la pieza), M (centro del tramo común) } | null
 */
export function contactoActual(kind, pose, otros, tolD = 0.6) {
    const cA = centroide(vertices(kind, pose));
    let mejor = null;
    for (const o of otros) {
        for (const eB of bordes(o.kind, o.pose)) {
            const lB = dist(eB.a, eB.b), uB = norm(sub(eB.b, eB.a)), nB = perp(uB);
            for (const eA of bordes(kind, pose)) {
                if (Math.abs(cross(norm(sub(eA.b, eA.a)), uB)) > 0.01) continue;
                const d = Math.max(Math.abs(dot(sub(eA.a, eB.a), nB)), Math.abs(dot(sub(eA.b, eB.a), nB)));
                if (d > tolD) continue;
                const t1 = dot(sub(eA.a, eB.a), uB), t2 = dot(sub(eA.b, eB.a), uB);
                const ini = Math.max(0, Math.min(t1, t2)), fin = Math.min(lB, Math.max(t1, t2));
                if (fin - ini < 5) continue;
                if (!mejor || d < mejor.d) {
                    const n = mul(nB, Math.sign(dot(sub(cA, eB.a), nB)) || 1);
                    mejor = { d, bordeA: eA.i, oKey: o.key, u: uB, n, M: add(eB.a, mul(uB, (ini + fin) / 2)) };
                }
            }
        }
    }
    return mejor;
}

/**
 * Darle la vuelta a la pieza SIN separarla de la regla en la que se apoya (como se hace
 * con el cartabón para trazar la inclinación contraria): simetría respecto a la
 * perpendicular al borde de apoyo por el centro del contacto. Sigue pegada por el mismo borde.
 */
export function voltearApoyada(pose, c) {
    const fi = angulo(perp(c.u));                 // dirección del espejo
    const P = sub(pose, c.M);
    const Pr = sub(P, mul(c.u, 2 * dot(P, c.u)));
    return { ...pose, x: c.M.x + Pr.x, y: c.M.y + Pr.y, ang: envolver(2 * fi - pose.ang), flip: !pose.flip };
}

/** Apoyar otro borde de la pieza en la misma recta de contacto (mismo lado, centrado en M). */
export function cambiarBordeApoyado(kind, pose, c, borde) {
    const lado = Math.sign(cross(c.u, c.n)) || 1;
    const p = colocar(kind, { flip: !!pose.flip, borde, Q: c.M, ang: angulo(c.u), lado });
    return { ...pose, x: p.x, y: p.y, ang: p.ang };
}

/** Si un borde pasa muy cerca de un punto notable, lo desplaza para que pase justo por él. */
export function imanBordePunto(kind, pose, notables, tol, saltarBorde = -1) {
    let mejor = null;
    for (const e of bordes(kind, pose)) {
        if (e.i === saltarBorde) continue;
        if (kind === 'regla' && (e.i === 1 || e.i === 3)) continue;
        const u = norm(sub(e.b, e.a)), n = perp(u), l = dist(e.a, e.b);
        for (const q of notables) {
            const t = dot(sub(q, e.a), u);
            if (t < 2 || t > l - 2) continue;
            const d = dot(sub(q, e.a), n);
            if (Math.abs(d) < tol && (!mejor || Math.abs(d) < Math.abs(mejor.d))) mejor = { d, n, u, q, i: e.i };
        }
    }
    return mejor;
}

/** Al girar alrededor de un pivote situado en un borde, encaja el borde con otro punto notable. */
export function imanGiro(kind, pose, piv, notables, tol) {
    const e = bordes(kind, pose)[piv.borde];
    if (!e) return 0;
    const phi = angulo(sub(e.b, e.a));
    let mejor = null;
    for (const q of notables) {
        const r = dist(q, piv); if (r < 6) continue;
        let df = envolver(angulo(sub(q, piv)) - phi);
        if (df > Math.PI / 2) df -= Math.PI; if (df < -Math.PI / 2) df += Math.PI;
        const lin = Math.abs(df) * r;
        if (lin < tol && (!mejor || lin < mejor.lin)) {
            // que el punto quede dentro del borde tras girar
            const p2 = girarPose(pose, piv, df), e2 = bordes(kind, p2)[piv.borde];
            const ds = distSeg(q, e2.a, e2.b);
            if (ds.tl > 1 && ds.tl < ds.l - 1) mejor = { df, lin };
        }
    }
    return mejor ? mejor.df : 0;
}

// ── Choques con piezas fijadas (sólido rígido) ──────────────────────────────
// Una pieza fijada (📌 o sujeta con un dedo) es un obstáculo: la que se arrastra
// no puede entrar en ella. Se arrastra desde el punto donde se cogió; si choca,
// el empuje en el punto de contacto la gira y la hace deslizar, como en la realidad.

function proyeccion(vs, n) { let mn = Infinity, mx = -Infinity; for (const p of vs) { const d = dot(p, n); if (d < mn) mn = d; if (d > mx) mx = d; } return { mn, mx }; }

/** Choque entre dos polígonos convexos (ejes separadores). → null o { n (de B hacia A), depth, p (punto de contacto) } */
export function choque(vA, vB) {
    let mejor = null;
    for (const [vs, deA] of [[vA, true], [vB, false]]) {
        for (let i = 0; i < vs.length; i++) {
            const e = sub(vs[(i + 1) % vs.length], vs[i]);
            const n = norm(perp(e));
            const a = proyeccion(vA, n), b = proyeccion(vB, n);
            const o = Math.min(a.mx - b.mn, b.mx - a.mn);
            if (o <= 1e-4) return null; // separados o solo tocándose
            if (!mejor || o < mejor.depth) mejor = { n, depth: o, deA };
        }
    }
    const cA = centroide(vA), cB = centroide(vB);
    if (dot(sub(cA, cB), mejor.n) < 0) mejor.n = mul(mejor.n, -1);
    let pts;
    if (!mejor.deA) { const ds = vA.map((p) => dot(p, mejor.n)); const mn = Math.min(...ds); pts = vA.filter((_, i) => ds[i] < mn + 0.05); }
    else { const ds = vB.map((p) => dot(p, mejor.n)); const mx = Math.max(...ds); pts = vB.filter((_, i) => ds[i] > mx - 0.05); }
    mejor.p = centroide(pts);
    return mejor;
}
/** El choque más profundo de la pieza con los obstáculos [{kind, pose}]. */
export function choqueMax(kind, pose, obst) {
    const vA = vertices(kind, pose);
    let mejor = null;
    for (const o of obst) { const c = choque(vA, vertices(o.kind, o.pose)); if (c && (!mejor || c.depth > mejor.depth)) mejor = c; }
    return mejor;
}
const INERCIA = {};
function inercia(kind) {
    if (!INERCIA[kind]) { const vs = FORMAS[kind].vert, c = centroide(vs); INERCIA[kind] = 0.5 * vs.reduce((s, p) => s + (p.x - c.x) ** 2 + (p.y - c.y) ** 2, 0) / vs.length; }
    return INERCIA[kind];
}

/**
 * Lleva el punto agarrado gL (coordenadas locales) de la pieza hacia el puntero p
 * sin atravesar los obstáculos. En contacto, el tirón gira la pieza alrededor del choque.
 */
export function moverConObstaculos(kind, pose, gL, p, obst) {
    if (!obst.length) return moverPose(pose, sub(p, aMundo(pose, gL)));
    const cU = centroide(FORMAS[kind].vert), I = inercia(kind);
    let th = pose.ang, c = aMundo(pose, cU);
    const aPose = () => { const r = rot(pose.flip ? v(cU.x, -cU.y) : cU, th); return { ...pose, x: c.x - r.x, y: c.y - r.y, ang: th }; };
    // corrección de posición en el punto q, en la dirección n, de tamaño s (traslación + giro)
    const aplicar = (q, n, s, girar) => {
        const rn = girar ? cross(sub(q, c), n) : 0;
        const l = s / (1 + (rn * rn) / I);
        c = add(c, mul(n, l)); th += (rn * l) / I;
    };
    const g0 = aMundo(pose, gL), total = sub(p, g0);
    const pasos = Math.min(80, Math.max(1, Math.ceil(len(total) / 1.5))); // pasos cortos: no atraviesa la regla
    for (let k = 1; k <= pasos; k++) {
        const t = add(g0, mul(total, k / pasos));
        for (let it = 0; it < 6; it++) {
            let P = aPose();
            const enContacto = !!choqueMax(kind, P, obst) || it > 0;
            const g = aMundo(P, gL), e = sub(t, g), le = len(e);
            if (le > 1e-5) aplicar(g, mul(e, 1 / le), enContacto ? le * 0.6 : le, enContacto);
            P = aPose();
            const col = choqueMax(kind, P, obst);
            if (!col) { if (!enContacto) break; continue; }
            aplicar(col.p, col.n, col.depth + 0.002, true);
        }
    }
    // Que no quede nada dentro (solo traslación)
    for (let it = 0; it < 10; it++) { const col = choqueMax(kind, aPose(), obst); if (!col) break; c = add(c, mul(col.n, col.depth + 0.002)); }
    return aPose();
}

// ── Corrección ───────────────────────────────────────────────────────────────
export const TOL = { d: 1.6, ang: (1.6 * Math.PI) / 180, punto: 1.8 };

function rectaCoincide(s, obj) {
    const u = norm(obj.d), n = perp(u);
    const us = norm(sub(s.b, s.a));
    if (dist(s.a, s.b) < 25) return false;
    if (Math.abs(cross(us, u)) > Math.sin(TOL.ang)) return false;
    return Math.abs(dot(sub(s.a, obj.p), n)) <= TOL.d && Math.abs(dot(sub(s.b, obj.p), n)) <= TOL.d;
}

/**
 * objetivos: [{tipo:'recta', p, d, nombre} | {tipo:'punto', p, nombre}]
 * requiere: { arcos: n } mínimo de arcos trazados con el compás.
 */
export function comprobar(objetivos, requiere, datos, trazos) {
    const notables = puntosNotables(datos, trazos);
    const segs = trazos.filter((e) => e.t === 's');
    const marcas = trazos.filter((e) => e.t === 'p');
    const res = objetivos.map((o) => {
        if (o.tipo === 'recta') {
            const ok = segs.some((s) => rectaCoincide(s, o));
            return { ok, msg: ok ? `✅ ${cap(o.nombre)}: correcta.` : `❌ No encuentro ${o.nombre}. Trázala con el lápiz apoyado en la regla o en la escuadra.` };
        }
        const cerca = marcas.filter((m) => dist(m, o.p) <= TOL.punto);
        if (!cerca.length) {
            const casi = marcas.some((m) => dist(m, o.p) <= 6);
            return { ok: false, msg: casi ? `❌ ${cap(o.nombre)}: tu punto está cerca, pero no en su sitio. Revisa los trazos.` : `❌ Falta marcar ${o.nombre} con la herramienta 📍 Punto.` };
        }
        const construido = cerca.some((m) => notables.some((q) => q.cortePropio && dist(q, m) < 0.6));
        return construido
            ? { ok: true, msg: `✅ ${cap(o.nombre)}: correcto.` }
            : { ok: false, msg: `❌ ${cap(o.nombre)}: está en su sitio, pero a ojo. Tiene que salir del cruce de tus trazos.` };
    });
    if (requiere?.arcos) {
        const n = trazos.filter((e) => e.t === 'arc').length;
        if (n < requiere.arcos) res.push({ ok: false, msg: `❌ Esta construcción se hace con el compás: traza al menos ${requiere.arcos} arcos.` });
    }
    return { ok: res.every((r) => r.ok), res };
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
