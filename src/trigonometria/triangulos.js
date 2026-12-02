// ─────────────────────────────────────────────────────────────────────────────
//  TRIGONOMETRÍA · resolución de triángulos
//  El esquema es siempre el mismo:
//   · Rectángulo → la ÚNICA razón que relaciona los dos datos con lo que busco
//     (con dos lados también se puede usar Pitágoras; los ángulos suman 180°).
//   · No rectángulo → ¿hay una pareja ángulo–lado opuesto conocida?
//       sí → teorema del seno · no → UNA vez el del coseno y después el del seno.
//  Lados a, b, c opuestos a los vértices A, B, C.
// ─────────────────────────────────────────────────────────────────────────────
import { R, pick, n, gr, f, raiz, P, sen, cos, tg, asen, acos, atg, resp, opcion, barajar, red, tolDe } from './nucleo.js';

export const VERT = ['A', 'B', 'C'];
export const ladoDe = (V) => V.toLowerCase();
const otros = (V) => VERT.filter((x) => x !== V);

// ── Resolver un triángulo cualquiera ─────────────────────────────────────────
/**
 * datos: { A?, B?, C?, a?, b?, c? } (ángulos en grados) →
 * { soluciones: [{ val, pasos, guia }], error? }. Con LLA puede haber 2 soluciones.
 */
export function resolver(datos) {
    const k = Object.fromEntries(Object.entries(datos).filter(([, v]) => Number.isFinite(v)));
    const angs = VERT.filter((V) => k[V] !== undefined), lados = VERT.filter((V) => k[ladoDe(V)] !== undefined);
    if (Object.values(k).some((v) => v <= 0)) return { soluciones: [], error: 'Todos los datos tienen que ser positivos.' };
    if (angs.some((V) => k[V] >= 180)) return { soluciones: [], error: 'Un ángulo de un triángulo mide menos de 180°.' };
    const sumaA = angs.reduce((s, V) => s + k[V], 0);
    if ((angs.length < 3 && sumaA >= 180) || (angs.length === 3 && Math.abs(sumaA - 180) > 0.01)) return { soluciones: [], error: 'Los ángulos de un triángulo suman 180°: estos datos no son posibles.' };
    if (!lados.length) return { soluciones: [], error: 'Hace falta al menos un lado: con solo los ángulos hay infinitos triángulos semejantes.' };
    if (angs.length + lados.length < 3) return { soluciones: [], error: 'Hacen falta tres datos (uno de ellos, al menos, un lado).' };
    if (lados.length === 3) {
        const [x, y, z] = lados.map((V) => k[ladoDe(V)]).sort((p, q) => p - q);
        if (z >= x + y) return { soluciones: [], error: `Ese triángulo no existe: el lado mayor (${n(z)}) tiene que ser menor que la suma de los otros dos (${n(x + y)}).` };
    }
    const recto = VERT.find((V) => Math.abs((k[V] ?? 0) - 90) < 1e-9) || (angs.length === 2 && Math.abs(sumaA - 90) < 1e-9 ? VERT.find((V) => k[V] === undefined) : null);
    const pitag = lados.length === 3 && !recto ? VERT.find((V) => { const [p, q] = otros(V); return Math.abs(k[ladoDe(V)] ** 2 - k[ladoDe(p)] ** 2 - k[ladoDe(q)] ** 2) < 1e-9 * k[ladoDe(V)] ** 2; }) : null;
    let estados;
    if (recto || pitag) estados = rectangulo({ ...k }, recto || pitag, !!pitag, recto && k[recto] === undefined);
    else estados = oblicuo({ ...k });
    const ok = estados.filter((e) => e.val && comprueba(e.val) && Object.entries(k).every(([key, v]) => Math.abs(e.val[key] - v) < 1e-6 * Math.max(1, v)));
    if (!ok.length) return { soluciones: [], error: estados[0]?.error || 'No existe ningún triángulo con esos datos.' };
    return { soluciones: ok, recto: recto || pitag || null };
}
const comprueba = (v) => [...VERT, 'a', 'b', 'c'].every((x) => v[x] > 1e-9) && Math.abs(v.A + v.B + v.C - 180) < 1e-5 && Math.abs(v.a * sen(v.B) - v.b * sen(v.A)) < 1e-5 * v.a;

// Nombre de un lado visto desde un ángulo agudo del triángulo rectángulo
export const papel = (lado, ang, recto) => (lado === ladoDe(recto) ? 'hipotenusa' : lado === ladoDe(ang) ? 'cateto opuesto' : 'cateto contiguo');
export const RAZON = { sen: ['cateto opuesto', 'hipotenusa'], cos: ['cateto contiguo', 'hipotenusa'], tg: ['cateto opuesto', 'cateto contiguo'] };
export const razonPara = (p, q) => Object.keys(RAZON).find((r) => RAZON[r].includes(p) && RAZON[r].includes(q));
const FN = { sen, cos, tg }, INV = { sen: asen, cos: acos, tg: atg };

/** Lado desconocido a partir de un ángulo agudo y otro lado */
export function pasoLado(k, ang, dato, busco, recto, u = '') {
    const pd = papel(dato, ang, recto), pb = papel(busco, ang, recto), r = razonPara(pd, pb);
    const arriba = RAZON[r][0] === pb ? busco : dato, abajo = arriba === busco ? dato : busco;
    const v = FN[r](k[ang]);
    const val = arriba === busco ? k[dato] * v : k[dato] / v;
    const num = (x) => (x === busco ? busco : n(k[x]));
    return {
        val, razon: r, pd, pb,
        paso: P(`Respecto a ${ang}: conozco ${dato} (${pd}) y busco ${busco} (${pb}). La única razón que los relaciona es ${r === 'sen' ? 'el seno' : r === 'cos' ? 'el coseno' : 'la tangente'}.`,
            `${r} ${ang} = ${f(arriba, abajo)}  →  ${r} ${gr(k[ang])} = ${f(num(arriba), num(abajo))}`,
            `${busco} = ${arriba === busco ? `${n(k[dato])} * ${r} ${gr(k[ang])}` : f(n(k[dato]), `${r} ${gr(k[ang])}`)} ≈ ${n(val)}${u ? ` ${u}` : ''}`),
    };
}
/** Ángulo agudo a partir de dos lados */
export function pasoAngulo(k, ang, l1, l2, recto) {
    const r = razonPara(papel(l1, ang, recto), papel(l2, ang, recto));
    const arriba = RAZON[r][0] === papel(l1, ang, recto) ? l1 : l2, abajo = arriba === l1 ? l2 : l1;
    const q = k[arriba] / k[abajo], val = INV[r](q);
    return {
        val, razon: r,
        paso: P(`Respecto a ${ang}: conozco ${arriba} (${papel(arriba, ang, recto)}) y ${abajo} (${papel(abajo, ang, recto)}). La razón que los relaciona es ${r === 'sen' ? 'el seno' : r === 'cos' ? 'el coseno' : 'la tangente'}.`,
            `${r} ${ang} = ${f(n(k[arriba]), n(k[abajo]))} ≈ ${n(q, 4)}`, `${ang} = arc${r} ${n(q, 4)} ≈ ${gr(val)}`),
    };
}
export const pasoSuma = (k, V) => { const [p, q] = otros(V); return P('Los tres ángulos suman 180°.', `${V} = 180° − ${gr(k[p])} − ${gr(k[q])} = ${gr(180 - k[p] - k[q])}`); };
export function pasoPitagoras(k, l, recto) {
    const h = ladoDe(recto), [p, q] = otros(recto).map(ladoDe);
    if (l === h) { const v = Math.hypot(k[p], k[q]); return { val: v, paso: P('Teorema de Pitágoras (busco la hipotenusa):', `${h}^{2} = ${p}^{2} + ${q}^{2}`, `${h} = ${raiz(`${n(k[p])}^{2} + ${n(k[q])}^{2}`)} ≈ ${n(v)}`) }; }
    const o = l === p ? q : p, v = Math.sqrt(k[h] ** 2 - k[o] ** 2);
    return { val: v, paso: P('Teorema de Pitágoras (busco un cateto):', `${l}^{2} = ${h}^{2} − ${o}^{2}`, `${l} = ${raiz(`${n(k[h])}^{2} − ${n(k[o])}^{2}`)} ≈ ${n(v)}`) };
}

function rectangulo(k, recto, porLados, porAngulos) {
    const pasos = [], h = ladoDe(recto), [p, q] = otros(recto);
    if (porLados) { const [x, y] = [ladoDe(p), ladoDe(q)]; pasos.push(P(`Se cumple el teorema de Pitágoras, así que es rectángulo en ${recto}.`, `${n(k[h])}^{2} = ${n(k[x])}^{2} + ${n(k[y])}^{2}`)); }
    if (porAngulos) pasos.push(pasoSuma(k, recto));
    k[recto] = 90;
    const tengo = () => [h, ladoDe(p), ladoDe(q)].filter((l) => k[l] !== undefined);
    const lados0 = tengo();
    // Ángulos agudos
    if (k[p] === undefined && k[q] === undefined) {
        if (lados0.length < 2) return [{ error: 'En un triángulo rectángulo hacen falta dos datos más (uno, al menos, un lado).' }];
        const [l1, l2] = lados0;
        if (k[h] !== undefined && lados0.some((l) => l !== h && k[l] >= k[h])) return [{ error: `La hipotenusa (${h}) tiene que ser el lado mayor.` }];
        // mejor el ángulo opuesto al cateto conocido; con los dos catetos, el primero
        const ang = lados0.includes(ladoDe(p)) ? p : q;
        const s = pasoAngulo(k, ang, l1, l2, recto); pasos.push(s.paso); k[ang] = s.val;
    }
    const falta = k[p] === undefined ? p : k[q] === undefined ? q : null;
    if (falta) { pasos.push(pasoSuma(k, falta)); k[falta] = 90 - k[falta === p ? q : p]; }
    // Lados
    if (lados0.length === 1) {
        const ang = k[p] <= 89 ? p : q, dato = lados0[0];
        [h, ladoDe(p), ladoDe(q)].filter((l) => l !== dato).forEach((l) => { const s = pasoLado(k, ang, dato, l, recto); pasos.push(s.paso); k[l] = s.val; });
    } else [h, ladoDe(p), ladoDe(q)].filter((l) => k[l] === undefined).forEach((l) => { const s = pasoPitagoras(k, l, recto); pasos.push(s.paso); k[l] = s.val; });
    return [{ val: k, pasos, tipo: 'rect' }];
}

const pareja = (k) => VERT.find((V) => k[V] !== undefined && k[ladoDe(V)] !== undefined);
export function pasoSenoLado(k, ref, V) {
    const l = ladoDe(V), r = ladoDe(ref), val = (k[r] * sen(k[V])) / sen(k[ref]);
    return { val, paso: P(`Conozco la pareja ${ref}–${r}: teorema del seno para hallar ${l}.`, `${f(l, `sen ${V}`)} = ${f(r, `sen ${ref}`)}  →  ${f(l, `sen ${gr(k[V])}`)} = ${f(n(k[r]), `sen ${gr(k[ref])}`)}`, `${l} = ${f(`${n(k[r])} * sen ${gr(k[V])}`, `sen ${gr(k[ref])}`)} ≈ ${n(val)}`) };
}
export function pasoSenoAngulo(k, ref, V) {
    const l = ladoDe(V), r = ladoDe(ref), s = (k[l] * sen(k[ref])) / k[r];
    return { s, val: asen(s), paso: P(`Conozco la pareja ${ref}–${r} y el lado ${l}: teorema del seno para hallar ${V}.`, `${f(`sen ${V}`, l)} = ${f(`sen ${ref}`, r)}  →  sen ${V} = ${f(`${n(k[l])} * sen ${gr(k[ref])}`, n(k[r]))} ≈ ${n(s, 4)}`) };
}
export function pasoCosenoLado(k, V) {
    const [p, q] = otros(V).map(ladoDe), l = ladoDe(V), val = Math.sqrt(k[p] ** 2 + k[q] ** 2 - 2 * k[p] * k[q] * cos(k[V]));
    return { val, paso: P(`No hay ninguna pareja ángulo–lado opuesto. Conozco dos lados y el ángulo que forman: teorema del coseno para hallar ${l}.`, `${l}^{2} = ${p}^{2} + ${q}^{2} − 2${p}${q} * cos ${V}`, `${l} = ${raiz(`${n(k[p])}^{2} + ${n(k[q])}^{2} − 2 * ${n(k[p])} * ${n(k[q])} * cos ${gr(k[V])}`)} ≈ ${n(val)}`) };
}
export function pasoCosenoAngulo(k, V) {
    const [p, q] = otros(V).map(ladoDe), l = ladoDe(V), c = (k[p] ** 2 + k[q] ** 2 - k[l] ** 2) / (2 * k[p] * k[q]), val = acos(c);
    return { val, paso: P(`No hay ninguna pareja ángulo–lado opuesto. Conozco los tres lados: teorema del coseno para hallar ${V}, el ángulo mayor (opuesto al lado mayor).`, `cos ${V} = ${f(`${p}^{2} + ${q}^{2} − ${l}^{2}`, `2${p}${q}`)} = ${f(`${n(k[p])}^{2} + ${n(k[q])}^{2} − ${n(k[l])}^{2}`, `2 * ${n(k[p])} * ${n(k[q])}`)} ≈ ${n(c, 4)}`, `${V} = arccos (${n(c, 4)}) ≈ ${gr(val)}`) };
}

function oblicuo(k0) {
    const k = k0, pasos = [];
    const faltaAng = () => VERT.filter((V) => k[V] === undefined), faltaLado = () => VERT.filter((V) => k[ladoDe(V)] === undefined);
    const sumar = () => { if (faltaAng().length === 1) { const V = faltaAng()[0]; pasos.push(pasoSuma(k, V)); k[V] = 180 - VERT.filter((x) => x !== V).reduce((s, x) => s + k[x], 0); } };
    const acabarLados = () => faltaLado().forEach((V) => { const s = pasoSenoLado(k, pareja(k), V); pasos.push(s.paso); k[ladoDe(V)] = s.val; });
    sumar();
    if (!faltaAng().length) { acabarLados(); return [{ val: k, pasos, tipo: 'seno' }]; }
    const ref = pareja(k);
    const conLado = faltaAng().filter((V) => k[ladoDe(V)] !== undefined);
    if (ref && conLado.length && Object.values(k).length < 6 && faltaLado().length) {
        // LLA: el arcoseno puede dar dos ángulos
        const V = conLado[0], s = pasoSenoAngulo(k, ref, V);
        if (s.s > 1 + 1e-9) return [{ error: `No existe: saldría sen ${V} ≈ ${n(s.s)}, y el seno nunca puede ser mayor que 1.` }];
        const unicos = Math.abs(s.s - 1) < 1e-9 ? [90] : [s.val, 180 - s.val];
        const validos = unicos.filter((x) => x + k[ref] < 180 - 1e-9);
        return validos.map((x) => {
            const extra = [...s.paso.m, unicos.length === 1 ? `${V} = 90°` : `${V} = ${gr(unicos[0])}  o bien  ${V} = 180° − ${gr(unicos[0])} = ${gr(unicos[1])}`];
            const rama = oblicuo({ ...k, [V]: x })[0];
            const nota = unicos.length < 2 ? [] : validos.length === 2 ? [P(`Las dos valen (sumadas a ${ref} no llegan a 180°): hay dos triángulos. Este es con ${V} ≈ ${gr(x)}.`)] : [P(`${gr(180 - x)} no vale: sumado a ${ref} = ${gr(k[ref])} llega o pasa de 180°. Solo queda ${V} ≈ ${gr(x)}.`)];
            return { ...rama, tipo: 'seno', ambiguo: validos.length === 2, pasos: [...pasos, P(s.paso.t, ...extra), ...nota, ...rama.pasos] };
        });
    }
    if (!ref) { // UNA vez el coseno
        if (!faltaLado().length) { const V = VERT.reduce((m, x) => (k[ladoDe(x)] > k[ladoDe(m)] ? x : m)); const s = pasoCosenoAngulo(k, V); pasos.push(s.paso); k[V] = s.val; }
        else { const V = VERT.find((x) => k[x] !== undefined); const s = pasoCosenoLado(k, V); pasos.push(s.paso); k[ladoDe(V)] = s.val; }
    }
    // Ya hay pareja y tres lados: seno con el ángulo MENOR (es agudo seguro, no hay duda)
    const r2 = pareja(k), V = faltaAng().reduce((m, x) => (k[ladoDe(x)] < k[ladoDe(m)] ? x : m));
    const s = pasoSenoAngulo(k, r2, V);
    pasos.push(P(`${s.paso.t} Elijo el ángulo menor, opuesto al lado menor, porque seguro que es agudo.`, ...s.paso.m, `${V} = arcsen ${n(s.s, 4)} ≈ ${gr(s.val)}`));
    k[V] = s.val;
    sumar();
    return [{ val: k, pasos, tipo: 'coseno' }];
}

// ── Dibujo (lo pinta Dibujos.jsx) ────────────────────────────────────────────
/** Triángulo con las etiquetas que se indiquen; `giro` en grados */
export function dibTri(v, et = {}, { giro = 0, extra = {} } = {}) {
    const g = giro * Math.PI / 180, rot = ([x, y]) => [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)];
    const pts = { A: rot([0, 0]), B: rot([v.c, 0]), C: rot([v.b * cos(v.A), v.b * sen(v.A)]) };
    return {
        pts, poli: [{ p: ['A', 'B', 'C'] }], nombres: ['A', 'B', 'C'],
        seg: [['B', 'C', et.a], ['A', 'C', et.b], ['A', 'B', et.c]].map(([p, q, t]) => ({ p, q, t })),
        ang: VERT.map((V) => { const [p, q] = otros(V); return Math.abs(v[V] - 90) < 1e-6 ? { v: V, p, q, recto: true } : { v: V, p, q, t: et[V] }; }),
        ...extra,
    };
}
const etiquetas = (v, datos, u, busco = []) => {
    const et = {};
    [...VERT, 'a', 'b', 'c'].forEach((x) => {
        const ang = x === x.toUpperCase();
        if (datos.includes(x)) et[x] = ang ? gr(v[x]) : `${x} = ${n(v[x])} ${u}`;
        else if (busco.includes(x)) et[x] = ang ? '?' : `${x} = ?`;
        else if (!ang) et[x] = x;
    });
    return et;
};
const U = ['cm', 'm', 'dm', 'km'];
const largoTxt = (d, u) => d.map(([k, v]) => (k === k.toUpperCase() ? `${k} = ${gr(v)}` : `${k} = ${n(v)} ${u}`)).join(', ');

// ── Guía (el esquema, pregunta a pregunta) ───────────────────────────────────
const QR = ['seno', 'coseno', 'tangente'];
const NOMBRE_R = { sen: 'seno', cos: 'coseno', tg: 'tangente' };
const PAPELES = ['cateto opuesto', 'cateto contiguo', 'hipotenusa'];
const G = (q, ok, ops, porque) => ({ q, ok, ops, porque });
const ES_RECT = (r) => G('¿Es un triángulo rectángulo?', r ? 'Sí' : 'No', ['Sí', 'No'], r ? 'Tiene un ángulo de 90°: razones trigonométricas, Pitágoras y suma de ángulos.' : 'No tiene ningún ángulo recto: teorema del seno o del coseno.');
const guiaRect = (ang, dato, busco, recto, angulo) => {
    const p1 = papel(dato, ang, recto), p2 = papel(busco, ang, recto), r = razonPara(p1, p2);
    return [ES_RECT(true),
        G(`Respecto al ángulo ${ang}, ¿qué es el lado ${dato}?`, p1, PAPELES, `El lado ${dato} es ${p1 === 'hipotenusa' ? 'la hipotenusa: está enfrente del ángulo recto' : p1 === 'cateto opuesto' ? `el cateto que está enfrente de ${ang}` : `el cateto que forma el ángulo ${ang}`}.`),
        G(`Y el lado ${busco}${angulo ? '' : ', el que busco,'} ¿qué es respecto a ${ang}?`, p2, PAPELES, `El lado ${busco} es ${p2 === 'hipotenusa' ? 'la hipotenusa' : `el ${p2}`}.`),
        G('¿Cuál es la única razón que los relaciona?', NOMBRE_R[r], QR, `${r} ${ang} = ${RAZON[r][0]} / ${RAZON[r][1]}.`)];
};
const HAY = (x) => G('¿Conozco alguna pareja formada por un ángulo y su lado opuesto?', x ? 'Sí' : 'No', ['Sí', 'No'], x ? 'Hay pareja ángulo–lado opuesto (o la tengo sumando 180°).' : 'Ningún ángulo conocido tiene su lado opuesto conocido.');
const TEO = (t) => G('Entonces, ¿qué aplico primero?', t, ['Teorema del seno', 'Teorema del coseno'], t === 'Teorema del seno' ? 'Con una pareja conocida, el teorema del seno da todo lo demás.' : 'Sin pareja: una sola vez el teorema del coseno y, en cuanto haya pareja, el del seno.');
/** Guía para un problema o un triángulo cualquiera (a partir de sus datos) */
export function guiaDe(datos) {
    const r = resolver(datos);
    if (!r.soluciones.length) return null;
    if (r.recto) return [ES_RECT(true), G('¿Qué puedo usar?', 'Razones trigonométricas', ['Razones trigonométricas', 'Teorema del coseno'], 'En los rectángulos bastan las razones, Pitágoras y que los ángulos suman 180°.')];
    const seno = r.soluciones[0].tipo === 'seno';
    return [ES_RECT(false), HAY(seno), TEO(seno ? 'Teorema del seno' : 'Teorema del coseno')];
}

// ═════════════════════════════════════════════════════════════════════════════
//  GENERADORES (formato de apartado de fichas/fuenteTexto)
// ═════════════════════════════════════════════════════════════════════════════
const med = (nv) => (nv === 1 ? R(4, 25) : red(R(30, 250) / 10, 1));
const angAgudo = (nv) => (nv === 1 ? R(4, 15) * 5 : R(18, 72));
const GIROS = [0, 0, 0, 180, 90, 270, 30, 150];
const rectBC = (nv) => { // rectángulo en A
    const B = (() => { let x; do x = angAgudo(nv); while (x === 45); return x; })(), a = med(nv);
    return { A: 90, B, C: 90 - B, a, b: a * sen(B), c: a * cos(B) };
};

/** Hallar un lado con una razón */
export function genRectLado(nv) {
    let v = rectBC(nv);
    const u = pick(U), ang = pick(['B', 'C']), dato = pick(['a', 'b', 'c']), busco = pick(['a', 'b', 'c'].filter((x) => x !== dato));
    const m = med(nv), esc = m / v[dato];
    v = { ...v, a: v.a * esc, b: v.b * esc, c: v.c * esc };
    v[dato] = m;
    const s = pasoLado(v, ang, dato, busco, 'A', u);
    const malos = Object.values(FN).flatMap((F) => [m * F(v[ang]), m / F(v[ang])]);
    const sol = `${busco} ≈ ${n(v[busco])} ${u}`;
    return { e: `Triángulo rectángulo en A, con ${largoTxt([[ang, v[ang]], [dato, m]], u)}. Halla ${busco}.`, largo: true, s: sol, pasos: [s.paso], r: [resp(`${busco} =`, v[busco], u, malos)], v: { dib: dibTri(v, etiquetas(v, [ang, dato], u, [busco]), { giro: pick(GIROS) }) }, guia: guiaRect(ang, dato, busco, 'A') };
}
/** Hallar un ángulo con una razón */
export function genRectAngulo(nv) {
    const u = pick(U), ang = pick(['B', 'C']), [l1, l2] = pick([['a', 'b'], ['a', 'c'], ['b', 'c']]);
    let x = med(nv), y = med(nv);
    while (Math.abs(x - y) < 1 || (l1 === 'a' && (y / x > 0.95 || y / x < 0.15)) || y / x > 6 || x / y > 6) { x = med(nv); y = med(nv); if (l1 === 'a' && y > x) [x, y] = [y, x]; }
    const v = { A: 90, [l1]: x, [l2]: y };
    if (l1 === 'a') v[l2 === 'b' ? 'c' : 'b'] = Math.sqrt(x * x - y * y); else v.a = Math.hypot(x, y);
    v.B = asen(v.b / v.a); v.C = 90 - v.B;
    const s = pasoAngulo(v, ang, l1, l2, 'A');
    return { e: `Triángulo rectángulo en A, con ${largoTxt([[l1, x], [l2, y]], u)}. Halla el ángulo ${ang}.`, largo: true, s: `${ang} ≈ ${gr(v[ang])}`, pasos: [s.paso], r: [resp(`${ang} =`, v[ang], '°', [90 - v[ang], atg(v[l1] / v[l2]), asen(Math.min(v[l1], v[l2]) / Math.max(v[l1], v[l2])), acos(Math.min(v[l1], v[l2]) / Math.max(v[l1], v[l2]))])], v: { dib: dibTri(v, etiquetas(v, [l1, l2], u, [ang]), { giro: pick(GIROS) }) }, guia: guiaRect(ang, l1, l2, 'A', true) };
}
const solucionTxt = (v, faltan, u) => faltan.map((x) => (x === x.toUpperCase() ? `${x} ≈ ${gr(v[x])}` : `${x} ≈ ${n(v[x])} ${u}`)).join(' ; ');
const ORDEN = ['A', 'B', 'C', 'a', 'b', 'c'];
const respuestas = (v, faltan, u) => faltan.map((x) => resp(`${x} =`, v[x], x === x.toUpperCase() ? '°' : u));
/** Resolver el rectángulo entero */
export function genRectResolver(nv) {
    const u = pick(U), a = pick([genRectLado, genRectAngulo])(nv), dib = a.v.dib;
    const datos = {}; // se leen del enunciado para no duplicar la generación
    [...a.e.matchAll(/([ABCabc]) = ([\d,]+)/g)].forEach(([, k, x]) => { datos[k] = Number(x.replace(',', '.')); });
    const uni = (a.e.match(/(cm|dm|km|m)\b/) || [null, u])[1], s = resolver({ ...datos, A: 90 }).soluciones[0];
    const faltan = ORDEN.filter((x) => datos[x] === undefined && x !== 'A');
    return { ...a, e: `Resuelve el triángulo rectángulo en A, con ${largoTxt(Object.entries(datos), uni)}.`, s: solucionTxt(s.val, faltan, uni), pasos: s.pasos, r: respuestas(s.val, faltan, uni), v: { dib: { ...dib, ...dibTri(s.val, etiquetas(s.val, Object.keys(datos), uni), {}) } } };
}
/** Suma de ángulos: 180° */
export function genSuma(nv) {
    const t = nv === 1 ? R(0, 1) : nv === 2 ? R(1, 3) : R(2, 5);
    if (t === 0) { const B = R(20, 80); return { e: `Un ángulo agudo de un triángulo rectángulo mide ${B}°. ¿Cuánto mide el otro?`, largo: true, s: `${90 - B}°`, pasos: [P('Los dos agudos suman 90°.', `90° − ${B}° = ${90 - B}°`)], r: [resp('Mide', 90 - B, '°', [180 - B])] }; }
    if (t === 1) { const A = R(25, 80), B = R(25, 85); return { e: `Dos ángulos de un triángulo miden ${A}° y ${B}°. ¿Cuánto mide el tercero?`, largo: true, s: `${180 - A - B}°`, pasos: [P('Los tres suman 180°.', `180° − ${A}° − ${B}° = ${180 - A - B}°`)], r: [resp('Mide', 180 - A - B, '°', [A + B])] }; }
    if (t === 2) { const D = R(10, 70) * 2; return { e: `El ángulo desigual de un triángulo isósceles mide ${D}°. ¿Cuánto miden los otros dos?`, largo: true, s: `${(180 - D) / 2}° cada uno`, pasos: [P('Los dos iguales se reparten lo que falta hasta 180°.', `${f(`180° − ${D}°`, 2)} = ${(180 - D) / 2}°`)], r: [resp('Cada uno', (180 - D) / 2, '°', [180 - D, D])] }; }
    if (t === 3) { const k = pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [3, 4, 5], [2, 3, 5], [1, 1, 2], [1, 4, 5]]), s = k.reduce((x, y) => x + y), u = 180 / s; return { e: `Los ángulos de un triángulo son proporcionales a ${k.join(', ')}. Halla el mayor.`, largo: true, s: `${k[2] * u}°`, pasos: [P('Son kx y suman 180°.', `${k.map((q) => `${q === 1 ? '' : q}x`).join(' + ')} = 180°  →  x = ${u}°`, `${k[2]} * ${u}° = ${k[2] * u}°`)], r: [resp('El mayor', k[2] * u, '°', k.slice(0, 2).map((q) => q * u))] }; }
    if (t === 4) { const m = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { e: `¿Cuánto mide cada ángulo interior de un polígono regular de ${m} lados?`, largo: true, s: `${n((m - 2) * 180 / m)}°`, pasos: [P(`Se descompone en ${m - 2} triángulos, cada uno de 180°.`, `${f(`(${m} − 2) * 180°`, m)} = ${n((m - 2) * 180 / m)}°`)], r: [resp('Mide', (m - 2) * 180 / m, '°', [360 / m, 180 - 180 / m])] }; }
    const A = R(30, 70), ext = R(A + 25, 160); return { e: `En un triángulo, A = ${A}° y el ángulo EXTERIOR en B mide ${ext}°. Halla C.`, largo: true, s: `C = ${ext - A}°`, pasos: [P('El exterior es igual a la suma de los dos interiores no contiguos.', `C = ${ext}° − ${A}° = ${ext - A}°`)], r: [resp('C =', ext - A, '°', [180 - A - ext, 180 - ext])] };
}
/** Teorema de Pitágoras */
export function genPitagoras(nv) {
    const u = pick(U);
    if (nv === 3) {
        const t = R(0, 3);
        if (t === 0) { const l = R(4, 20); return { e: `Halla la altura de un triángulo equilátero de ${l} ${u} de lado.`, largo: true, s: `h ≈ ${n(l * Math.sqrt(3) / 2)} ${u}`, pasos: [P('La altura parte la base en dos mitades.', `h = ${raiz(`${l}^{2} − ${n(l / 2)}^{2}`)} ≈ ${n(l * Math.sqrt(3) / 2)} ${u}`)], r: [resp('h =', l * Math.sqrt(3) / 2, u, [l / 2, Math.hypot(l, l / 2)])] }; }
        if (t === 1) { const [x, y, z] = [R(3, 12), R(3, 12), R(3, 12)], d = Math.hypot(x, y, z); return { e: `Halla la diagonal de un ortoedro de ${x} × ${y} × ${z} ${u}.`, largo: true, s: `D ≈ ${n(d)} ${u}`, pasos: [P('Pitágoras dos veces: la diagonal de la base y, con ella, la del ortoedro.', `D = ${raiz(`${x}^{2} + ${y}^{2} + ${z}^{2}`)} ≈ ${n(d)} ${u}`)], r: [resp('D =', d, u, [x + y + z, Math.hypot(x, y)])] }; }
        if (t === 2) { const r0 = R(5, 15), d = R(2, r0 - 2), c = 2 * Math.sqrt(r0 * r0 - d * d); return { e: `En una circunferencia de radio ${r0} ${u}, una cuerda está a ${d} ${u} del centro. ¿Cuánto mide la cuerda?`, largo: true, s: `${n(c)} ${u}`, pasos: [P('El radio es la hipotenusa y la media cuerda, un cateto.', `c = 2 * ${raiz(`${r0}^{2} − ${d}^{2}`)} ≈ ${n(c)} ${u}`)], r: [resp('Cuerda =', c, u, [c / 2])] }; }
        const l = R(6, 20), x = R(2, l - 2); const h = Math.sqrt(l * l - x * x), B = 2 * x + R(3, 10), b2 = B - 2 * x; return { e: `Un trapecio isósceles tiene bases de ${B} y ${b2} ${u} y lados iguales de ${l} ${u}. Halla su altura.`, largo: true, s: `h ≈ ${n(h)} ${u}`, pasos: [P(`El cateto es la mitad de la diferencia de las bases: ${x} ${u}.`, `h = ${raiz(`${l}^{2} − ${x}^{2}`)} ≈ ${n(h)} ${u}`)], r: [resp('h =', h, u, [Math.hypot(l, x)])] };
    }
    const busco = pick(['a', 'b', 'c']), T = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = R(1, 3);
    let v = nv === 1 ? { a: T[2] * k, b: T[0] * k, c: T[1] * k } : { b: red(R(20, 150) / 10, 1), c: red(R(20, 150) / 10, 1) };
    if (nv === 2) { v.a = red(Math.hypot(v.b, v.c), 1); if (busco === 'a') v.a = Math.hypot(v.b, v.c); else v[busco] = Math.sqrt(v.a ** 2 - v[busco === 'b' ? 'c' : 'b'] ** 2); }
    v = { ...v, A: 90, B: asen(v.b / v.a) }; v.C = 90 - v.B;
    const s = pasoPitagoras(v, busco, 'A'), dat = ['a', 'b', 'c'].filter((x) => x !== busco);
    const [p, q] = dat.map((x) => v[x]);
    return { e: `Triángulo rectángulo en A, con ${largoTxt(dat.map((x) => [x, v[x]]), u)}. Halla ${busco}.`, largo: true, s: `${busco} = ${n(v[busco])} ${u}`, pasos: [s.paso], r: [resp(`${busco} =`, v[busco], u, [Math.hypot(p, q), Math.sqrt(Math.abs(p * p - q * q)), p + q, Math.abs(p - q)])], v: { dib: dibTri(v, etiquetas(v, dat, u, [busco]), { giro: pick(GIROS) }) }, guia: [ES_RECT(true), G('Conozco dos lados y busco el tercero. ¿Qué aplico?', 'Teorema de Pitágoras', ['Teorema de Pitágoras', 'Una razón trigonométrica'], 'No interviene ningún ángulo agudo.'), G(`¿El lado ${busco} es la hipotenusa o un cateto?`, busco === 'a' ? 'Hipotenusa' : 'Cateto', ['Hipotenusa', 'Cateto'], busco === 'a' ? 'Hipotenusa: se suman los cuadrados.' : 'Cateto: se restan los cuadrados.')] };
}
/** Teoremas de la altura y del cateto. m, n: proyecciones de c y b sobre la hipotenusa */
export function genAltura(nv, cat) {
    const u = pick(U), tipo = cat === 'altura' || cat === 'cateto' ? cat : pick(['altura', 'cateto']);
    let m, k; // m = BH (junto a B, proyección de c) · k = HC (proyección de b)
    if (nv === 1) [m, k] = pick([[4, 9], [1, 4], [2, 8], [9, 16], [3, 12], [4, 16], [1, 9], [18, 32], [3, 27]]);
    else do { m = R(2, 20); k = R(2, 20); } while (m === k);
    if (Math.random() < 0.5) [m, k] = [k, m];
    const a = m + k, v = { A: 90, a, c: Math.sqrt(a * m), b: Math.sqrt(a * k) };
    v.B = asen(v.b / a); v.C = 90 - v.B;
    const h = Math.sqrt(m * k);
    const dib = (t) => ({ pts: { B: [0, 0], C: [a, 0], A: [m, h], H: [m, 0] }, poli: [{ p: ['A', 'B', 'C'] }], nombres: ['A', 'B', 'C', 'H'], seg: [{ p: 'A', q: 'B', t: t.c }, { p: 'A', q: 'C', t: t.b }, { p: 'B', q: 'H', t: t.m }, { p: 'H', q: 'C', t: t.n }, { p: 'A', q: 'H', t: t.h, guion: true }], ang: [{ v: 'A', p: 'B', q: 'C', recto: true }, { v: 'H', p: 'A', q: 'C', recto: true }] });
    const base = { m: `m = ${n(m)}`, n: `n = ${n(k)}`, h: 'h', b: 'b', c: 'c' };
    if (tipo === 'altura') {
        if (nv < 3 || Math.random() < 0.5) return { e: `La altura sobre la hipotenusa la divide en dos segmentos de ${m} ${u} y ${k} ${u}. Halla la altura h.`, largo: true, s: `h ≈ ${n(h)} ${u}`, pasos: [P('Teorema de la altura: h² = m · n', `h = ${raiz(`${m} * ${k}`)} = ${n(h)} ${u}`)], r: [resp('h =', h, u, [a / 2, m * k, a])], v: { dib: dib({ ...base, h: 'h = ?' }) } };
        return { e: `En un triángulo rectángulo, la altura sobre la hipotenusa mide ${n(h)} ${u} y la proyección de un cateto mide ${m} ${u}. Halla la proyección del otro cateto.`, largo: true, s: `n ≈ ${n(k)} ${u}`, pasos: [P('Teorema de la altura: h² = m · n', `n = ${f('h^{2}', 'm')} = ${f(`${n(h)}^{2}`, m)} ≈ ${n(k)} ${u}`)], r: [resp('n =', k, u, [h * h / k, h / m])], v: { dib: dib({ ...base, n: 'n = ?', h: `h = ${n(h)}` }) } };
    }
    const l = pick(['b', 'c']), pr = l === 'b' ? 'n' : 'm', pv = l === 'b' ? k : m;
    if (nv < 3 || Math.random() < 0.5) return { e: `La hipotenusa de un triángulo rectángulo mide a = ${a} ${u} y la proyección del cateto ${l} sobre ella mide ${pr} = ${pv} ${u}. Halla ${l}.`, largo: true, s: `${l} ≈ ${n(v[l])} ${u}`, pasos: [P('Teorema del cateto: cada cateto al cuadrado es la hipotenusa por su proyección.', `${l}^{2} = a * ${pr}  →  ${l} = ${raiz(`${a} * ${pv}`)} ≈ ${n(v[l])} ${u}`)], r: [resp(`${l} =`, v[l], u, [h, Math.sqrt(a * (a - pv))])], v: { dib: dib({ h: '', b: l === 'b' ? 'b = ?' : 'b', c: l === 'c' ? 'c = ?' : 'c', m: pr === 'm' ? `m = ${m}` : 'm', n: pr === 'n' ? `n = ${k}` : 'n' }) } };
    const lr = red(v[l], 2);
    return { e: `El cateto ${l} de un triángulo rectángulo mide ${n(lr)} ${u} y la hipotenusa, ${a} ${u}. ¿Cuánto mide la proyección de ese cateto sobre la hipotenusa?`, largo: true, s: `${pr} ≈ ${n(pv)} ${u}`, pasos: [P('Teorema del cateto:', `${pr} = ${f(`${l}^{2}`, 'a')} = ${f(`${n(lr)}^{2}`, a)} ≈ ${n(pv)} ${u}`)], r: [resp(`${pr} =`, pv, u, [a - pv])], v: { dib: dib({ h: 'h', b: l === 'b' ? `b = ${n(lr)}` : 'b', c: l === 'c' ? `c = ${n(lr)}` : 'c', m: pr === 'm' ? 'm = ?' : 'm', n: pr === 'n' ? 'n = ?' : 'n' }) } };
}
/** Triángulos no rectángulos. cat: alaLado|llaAng|lal|lll|mezcla · todo: resolver entero */
export function genOblicuo(nv, cat = 'mezcla', todo = false) {
    const c0 = cat === 'mezcla' || !cat ? pick(['ala', 'lla', 'lal', 'lll']) : cat, u = pick(U);
    for (let i = 0; i < 400; i++) {
        const ang = () => (nv === 1 ? R(5, 22) * 5 : R(22, 115));
        const [X, Y, Z] = barajar(VERT), [x, y, z] = [X, Y, Z].map(ladoDe);
        let d;
        if (c0 === 'ala') d = { [X]: ang(), [Y]: ang(), [pick([x, y, z])]: med(nv) };
        else if (c0 === 'lla') d = { [X]: ang(), [x]: med(nv), [y]: med(nv) };
        else if (c0 === 'lal') d = { [X]: ang(), [y]: med(nv), [z]: med(nv) };
        else d = { [x]: med(nv), [y]: med(nv), [z]: med(nv) };
        const s = resolver(d);
        if (s.soluciones.length !== 1 || s.recto) continue;
        const v = s.soluciones[0].val;
        if (VERT.some((V) => v[V] < 18 || v[V] > 135 || Math.abs(v[V] - 90) < 2)) continue;
        const faltan = ORDEN.filter((k) => d[k] === undefined), pasos = s.soluciones[0].pasos, claves = ORDEN.filter((k) => d[k] !== undefined);
        // con solo un dato: lo primero que se puede hallar con el teorema
        const primero = { ala: faltan.filter((k) => k !== k.toUpperCase())[0], lla: Y, lal: x, lll: VERT.reduce((m, V) => (v[ladoDe(V)] > v[ladoDe(m)] ? V : m)) }[c0];
        const pedir = todo ? faltan : [primero];
        let mis = pasos;
        if (!todo) { const iPaso = c0 === 'ala' ? pasos.findIndex((p) => p.m.some((l) => l.startsWith(`${primero} =`))) : pasos.findIndex((p) => /teorema/.test(p.t)); mis = pasos.slice(0, iPaso + 1); if (c0 === 'lla' && pasos[iPaso + 1]?.m.length === 0) mis.push(pasos[iPaso + 1]); }
        return { e: `${todo ? 'Resuelve el triángulo' : 'En el triángulo'} con ${largoTxt(claves.map((k) => [k, d[k]]), u)}${todo ? '.' : `, halla ${primero}.`}`, largo: true, s: solucionTxt(v, pedir, u), pasos: mis, r: respuestas(v, pedir, u), v: { dib: dibTri(v, etiquetas(v, claves, u, todo ? [] : pedir), { giro: pick([0, 0, 0, 180, 20, -15]) }) }, guia: guiaDe(d) };
    }
    return null;
}
/** ¿Cuántas soluciones tiene? (caso dudoso) */
export function genAmbiguo(nv) {
    const u = pick(U), obj = pick([0, 1, 2]);
    for (let i = 0; i < 600; i++) {
        const A = nv === 1 ? R(5, 14) * 5 : R(25, 75), a = R(4, 20), b = R(4, 24);
        const s = resolver({ A, a, b });
        if (s.recto || s.soluciones.length !== obj) continue;
        const sB = (b * sen(A)) / a;
        if (obj === 0 && (sB < 1.04 || sB > 1.6)) continue;
        if (obj > 0 && sB > 0.97) continue;
        const ok = ['Ninguna', 'Una', 'Dos'][obj];
        return { e: `¿Cuántos triángulos hay con A = ${A}°, a = ${a} ${u}, b = ${b} ${u}?`, largo: true, s: obj === 0 ? 'Ninguno' : s.soluciones.map((x, j) => `${obj === 2 ? `${j + 1}.º: ` : ''}B ≈ ${gr(x.val.B)}, C ≈ ${gr(x.val.C)}, c ≈ ${n(x.val.c)} ${u}`).join('  ·  '), pasos: obj === 0 ? [P('Teorema del seno:', `sen B = ${f(`${b} * sen ${A}°`, a)} ≈ ${n(sB)}`), P('El seno de un ángulo nunca es mayor que 1: no hay triángulo.')] : s.soluciones[0].pasos.slice(0, 2), r: [{ etiqueta: 'Soluciones:', tipo: 'opcion', v: ok, opciones: ['Ninguna', 'Una', 'Dos'] }], guia: [ES_RECT(false), HAY(true), TEO('Teorema del seno')] };
    }
    return null;
}
/** Área de un triángulo */
export function genArea(nv) {
    const u = pick(['cm', 'm', 'dm']);
    const C = nv === 1 ? R(5, 16) * 5 : R(28, 130), a = med(nv), b = med(nv);
    if (nv === 3 && Math.random() < 0.5) {
        const t = genOblicuo(2, 'lll', true);
        const L = [...t.e.matchAll(/[abc] = ([\d,]+)/g)].map((m) => Number(m[1].replace(',', '.'))), p = (L[0] + L[1] + L[2]) / 2, S = Math.sqrt(p * (p - L[0]) * (p - L[1]) * (p - L[2]));
        const uu = t.e.match(/(cm|dm|km|m)\b/)[1];
        return { e: `Halla el área del triángulo de lados ${L.map((x) => n(x)).join(', ')} ${uu}.`, largo: true, s: `S ≈ ${n(S)} ${uu}²`, pasos: [P(`Fórmula de Herón, con el semiperímetro p = ${n(p)}`, `S = ${raiz('p(p − a)(p − b)(p − c)')}`, `S = ${raiz(`${n(p)} * ${L.map((x) => n(p - x)).join(' * ')}`)} ≈ ${n(S)} ${uu}²`)], r: [resp('S =', S, `${uu}²`, [L[0] * L[1] / 2])], v: { dib: t.v.dib } };
    }
    const c = Math.sqrt(a * a + b * b - 2 * a * b * cos(C)), v = { a, b, c, C, A: acos((b * b + c * c - a * a) / (2 * b * c)) }; v.B = 180 - v.A - C;
    const S = a * b * sen(C) / 2;
    return { e: `Halla el área del triángulo con ${largoTxt([['a', a], ['b', b], ['C', C]], u)}.`, largo: true, s: `S ≈ ${n(S)} ${u}²`, pasos: [P('La altura sobre a es h = b · sen C, así que:', `S = ${f('a * b * sen C', 2)} = ${f(`${n(a)} * ${n(b)} * sen ${C}°`, 2)} ≈ ${n(S)} ${u}²`)], r: [resp('S =', S, `${u}²`, [a * b / 2, 2 * S, a * b * cos(C) / 2])], v: { dib: dibTri(v, etiquetas(v, ['a', 'b', 'C'], u)) } };
}
/** ¿Qué teorema aplico? (solo decidir) */
export function genDecide() {
    const t = pick(['rect', 'ala', 'lla', 'lal', 'lll', 'pit']);
    const base = t === 'rect' ? pick([genRectLado, genRectAngulo])(2) : t === 'pit' ? genPitagoras(2) : genOblicuo(2, t, true);
    if (!base) return null;
    const ok = { rect: 'Una razón trigonométrica', pit: 'Teorema de Pitágoras', ala: 'Teorema del seno', lla: 'Teorema del seno', lal: 'Teorema del coseno', lll: 'Teorema del coseno' }[t];
    return { ...base, e: `${base.e} ¿Qué aplicas primero?`, s: ok, r: [opcion(ok, ['Teorema del seno', 'Teorema del coseno', 'Una razón trigonométrica', 'Teorema de Pitágoras'])], pasos: base.guia.map((g) => `${g.q} ${g.ok}. ${g.porque}`), guia: null };
}
export { tolDe };
