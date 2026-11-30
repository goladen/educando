// Motor de Menseki 3D (volúmenes con prismas rectangulares).
//
// Un reto 3D tiene:
//   cajas: [{ id, x, y, z, w, h, d, vol }]   coordenadas visuales (no a escala)
//          x = largo (→), y = alto (↑), z = fondo (hacia quien mira). vol: número, "?" o null
//   cotas: [{ eje: 'x'|'y'|'z', desde: [x,y,z], hasta: [x,y,z], valor }]  valor: número o "?"
//   solucion, unidad ('cm' | 'cm²' | 'cm³'), pista, explicacion
//
// Aquí está lo común al tablero 3D, a la ficha PDF y al generador:
//   · rejilla (cortes de cada eje) y regiones que son unión exacta de cajas
//   · cara visible de cada caja desde la vista por defecto (delante-derecha-arriba)
//   · resolvedor por propagación que escribe la explicación paso a paso
//   · generador de retos al azar

export const EJES = ['x', 'y', 'z'];
const NOMBRE_EJE = { x: 'largo', y: 'alto', z: 'fondo' };
// cara = producto de dos ejes; se nombra por el plano
const CARAS = [['x', 'z', 'base'], ['x', 'y', 'cara de delante'], ['y', 'z', 'cara lateral']];
const LETRAS = 'ABCDEFGHIJKLMNOP';

const ini = (c, e) => (e === 'x' ? c.x : e === 'y' ? c.y : c.z);
const tam = (c, e) => (e === 'x' ? c.w : e === 'y' ? c.h : c.d);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ─── Rejilla ────────────────────────────────────────────────────────────────
export function construirRejilla(cajas) {
    const cortes = {};
    for (const e of EJES) {
        const s = new Set();
        cajas.forEach(c => { s.add(ini(c, e)); s.add(ini(c, e) + tam(c, e)); });
        cortes[e] = [...s].sort((a, b) => a - b);
    }
    const idx = (e, v) => cortes[e].indexOf(v);
    const rangos = cajas.map(c => ({
        id: c.id,
        x: [idx('x', c.x), idx('x', c.x + c.w)],
        y: [idx('y', c.y), idx('y', c.y + c.h)],
        z: [idx('z', c.z), idx('z', c.z + c.d)],
    }));
    // celda → caja
    const celda = new Map();
    rangos.forEach(r => {
        for (let i = r.x[0]; i < r.x[1]; i++) for (let j = r.y[0]; j < r.y[1]; j++) for (let k = r.z[0]; k < r.z[1]; k++) celda.set(`${i},${j},${k}`, r.id);
    });
    const n = { x: cortes.x.length - 1, y: cortes.y.length - 1, z: cortes.z.length - 1 };
    // regiones: prismas de la rejilla que son unión exacta de cajas
    const regiones = [];
    for (let x0 = 0; x0 < n.x; x0++) for (let x1 = x0 + 1; x1 <= n.x; x1++)
        for (let y0 = 0; y0 < n.y; y0++) for (let y1 = y0 + 1; y1 <= n.y; y1++)
            for (let z0 = 0; z0 < n.z; z0++) for (let z1 = z0 + 1; z1 <= n.z; z1++) {
                const ids = new Set();
                let ok = true;
                for (let i = x0; i < x1 && ok; i++) for (let j = y0; j < y1 && ok; j++) for (let k = z0; k < z1 && ok; k++) {
                    const id = celda.get(`${i},${j},${k}`);
                    if (!id) ok = false; else ids.add(id);
                }
                if (!ok) continue;
                for (const id of ids) {
                    const r = rangos.find(q => q.id === id);
                    if (r.x[0] < x0 || r.x[1] > x1 || r.y[0] < y0 || r.y[1] > y1 || r.z[0] < z0 || r.z[1] > z1) { ok = false; break; }
                }
                if (ok) regiones.push({ x: [x0, x1], y: [y0, y1], z: [z0, z1], ids: [...ids].sort(), key: `V:${x0},${x1},${y0},${y1},${z0},${z1}` });
            }
    return { cortes, n, rangos, regiones, idx };
}

// ─── Cara visible (vista delante-derecha-arriba) ────────────────────────────
// Devuelve 'z' (delante), 'y' (arriba), 'x' (derecha) o null si la caja queda tapada.
export function caraVisible(cajas, c) {
    const solapan = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
    const tapada = (e) => cajas.some(o => {
        if (o === c) return false;
        const [p, q] = EJES.filter(k => k !== e);
        return ini(o, e) === ini(c, e) + tam(c, e) &&
            solapan(ini(o, p), ini(o, p) + tam(o, p), ini(c, p), ini(c, p) + tam(c, p)) &&
            solapan(ini(o, q), ini(o, q) + tam(o, q), ini(c, q), ini(c, q) + tam(c, q));
    });
    for (const e of ['z', 'y', 'x']) if (!tapada(e)) return e;
    return null;
}

// ─── Vista por defecto y separación de las cotas ────────────────────────────
// Dirección desde la que se mira (igual en pantalla y en el PDF).
export const DIR_VISTA = (() => { const v = [1, 0.85, 1.3]; const n = Math.hypot(...v); return v.map(x => x / n); })();
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
const PANT_DER = unit(cruz([0, 1, 0], DIR_VISTA));
const PANT_ARR = cruz(DIR_VISTA, PANT_DER);
/** Proyección ortográfica a pantalla (x a la derecha, y hacia abajo). */
export const proyectar = ([x, y, z]) => [x * PANT_DER[0] + y * PANT_DER[1] + z * PANT_DER[2], -(x * PANT_ARR[0] + y * PANT_ARR[1] + z * PANT_ARR[2])];

/**
 * Vector (unitario, 3D) para separar una cota de la figura: hacia fuera del sólido
 * y eligiendo, entre las opciones posibles, la que más se aleja de la arista en pantalla.
 */
export function separacionCota(ct, max) {
    const e = ct.eje;
    const [p, q] = EJES.filter(k => k !== e);
    const signo = (k) => { const v = ct.desde[EJES.indexOf(k)]; return v >= max[k] ? 1 : v <= 0 ? -1 : Math.sign(v - max[k] / 2) || 1; };
    const vec = (k, s) => EJES.map(a => (a === k ? s : 0));
    const sp = signo(p), sq = signo(q);
    const opciones = [vec(p, sp), vec(q, sq), unit(EJES.map(a => (a === p ? sp : a === q ? sq : 0)))];
    const dirLinea = unit(proyectar(vec(e, 1)).concat(0)).slice(0, 2);
    // hacia fuera en pantalla: del centro de la figura al centro de la arista
    const mid = ct.desde.map((v, i) => (v + ct.hasta[i]) / 2);
    const [cx, cy] = proyectar([max.x / 2, max.y / 2, max.z / 2]);
    const [mx, my] = proyectar(mid);
    const fuera = unit([mx - cx, my - cy, 0]);
    let mejor = opciones[2], punt = -Infinity;
    for (const o of opciones) {
        const [ox, oy] = proyectar(o);
        const perp = Math.abs(ox * -dirLinea[1] + oy * dirLinea[0]); // separación en pantalla, perpendicular a la cota
        const p2 = perp + 0.5 * Math.max(0, ox * fuera[0] + oy * fuera[1]);
        if (p2 > punt + 0.05) { punt = p2; mejor = o; }
    }
    return mejor;
}

// ─── Nombres para la explicación ────────────────────────────────────────────
function nombreArista(rej, cajas, e, a, b) {
    const n = rej.n[e];
    const exacta = rej.rangos.filter(r => r[e][0] === a && r[e][1] === b);
    if (exacta.length) return `${NOMBRE_EJE[e]} de ${exacta[0].id}`;
    if (a === 0 && b === n) return `${NOMBRE_EJE[e]} total`;
    // cajas en fila que cubren el tramo
    const fila = rej.rangos.filter(r => r[e][0] >= a && r[e][1] <= b)
        .sort((p, q) => p[e][0] - q[e][0]);
    const cadena = [];
    let pos = a;
    for (const r of fila) if (r[e][0] === pos) { cadena.push(r.id); pos = r[e][1]; if (pos === b) break; }
    if (pos === b && cadena.length) return `${NOMBRE_EJE[e]} de ${cadena.join(' + ')}`;
    return `${NOMBRE_EJE[e]} (tramo ${a + 1}-${b})`;
}
const kArista = (e, a, b) => `${e}:${a},${b}`;
const kCara = (p, q, ip, iq) => `${p}${q}:${ip[0]},${ip[1]},${iq[0]},${iq[1]}`;

// ─── Resolvedor ─────────────────────────────────────────────────────────────
// datos: Map clave → valor. Devuelve { K, conflicto } (conflicto = el reto está mal construido).
export function resolver3d(rej, cajas, datos, objetivo = null) {
    const K = new Map();
    for (const [q, v] of datos) K.set(q, { val: v, deps: [], dato: true });
    let conflicto = null;
    const v = (q) => K.get(q)?.val;
    // de: prisma con el que se calcula. Si el paso usa una medida calculada en otro
    // prisma, se añade «(mismo alto que B)», «(misma base que D)»…
    const anadir = (q, val, deps, texto, pista, de = null) => {
        if (K.has(q)) { if (K.get(q).val !== val && !conflicto) conflicto = { q, a: K.get(q).val, b: val }; return false; }
        if (!Number.isInteger(val) || val <= 0) return false;
        let nota = '';
        if (de) {
            const frases = [];
            for (const d of deps) {
                const o = K.get(d);
                if (!o || o.dato || !o.de || o.de === de) continue;
                // si un prisma contiene al otro, la nota sobra
                const a1 = o.de.split(' + '), a2 = de.split(' + ');
                if (a1.every(x => a2.includes(x)) || a2.every(x => a1.includes(x))) continue;
                const tipo = d.split(':')[0];
                if (tipo.length === 1) frases.push(`mismo ${NOMBRE_EJE[tipo]} que ${o.de}`);
                else frases.push(`misma ${(CARAS.find(c => c[0] + c[1] === tipo) || [0, 0, 'cara'])[2]} que ${o.de}`);
            }
            if (frases.length) nota = ` (${frases.join(', ')})`;
        }
        K.set(q, { val, deps, texto: texto + nota, pista, de });
        return true;
    };
    const regs = [...rej.regiones].sort((a, b) => a.ids.length - b.ids.length);
    const nomReg = (r) => r.ids.join(' + ');
    const quien = (r) => (r.ids.length > 1 ? `los prismas ${nomReg(r)} juntos` : `el prisma ${nomReg(r)}`);

    const directo = () => {
        for (const R of regs) {
            const qV = R.key, V = v(qV);
            const ar = Object.fromEntries(EJES.map(e => [e, kArista(e, R[e][0], R[e][1])]));
            const A = Object.fromEntries(EJES.map(e => [e, v(ar[e])]));
            const nom = nomReg(R);
            // Se nombra por el prisma con el que se calcula (aunque otros compartan la medida).
            const nA = (e) => `${NOMBRE_EJE[e]} de ${nom}`;
            // V = a × b × c
            if (V == null && EJES.every(e => A[e] != null) &&
                anadir(qV, A.x * A.y * A.z, [ar.x, ar.y, ar.z], `Volumen de ${nom} = ${A.x} × ${A.y} × ${A.z} = ${A.x * A.y * A.z} cm³`, `Ya conoces las tres aristas de ${nom}.`, nom)) return true;
            for (const [p, q, nombreC] of CARAS) {
                const e = EJES.find(k => k !== p && k !== q); // arista perpendicular a la cara
                const qC = kCara(p, q, R[p], R[q]);
                const C = v(qC);
                const nC = `${nombreC} de ${nom}`;
                // V ÷ cara = arista
                if (V != null && C != null && A[e] == null && V % C === 0 &&
                    anadir(ar[e], V / C, [qV, qC], `${cap(nA(e))} = ${V} ÷ ${C} = ${V / C} cm`, `Fíjate en ${quien(R)}: conoces su volumen y el área de su ${nombreC}.`, nom)) return true;
                // V ÷ arista = cara
                if (V != null && A[e] != null && C == null && V % A[e] === 0 &&
                    anadir(qC, V / A[e], [qV, ar[e]], `${cap(nC)} = ${V} ÷ ${A[e]} = ${V / A[e]} cm²`, `Fíjate en ${quien(R)}: conoces su volumen y su ${NOMBRE_EJE[e]}.`, nom)) return true;
                // cara × arista = V
                if (V == null && C != null && A[e] != null &&
                    anadir(qV, C * A[e], [qC, ar[e]], `Volumen de ${nom} = ${C} × ${A[e]} = ${C * A[e]} cm³`, `Ya conoces el área de la ${nombreC} de ${nom} y su ${NOMBRE_EJE[e]}.`, nom)) return true;
                // cara ÷ arista = la otra arista
                if (C != null && A[p] != null && A[q] == null && C % A[p] === 0 &&
                    anadir(ar[q], C / A[p], [qC, ar[p]], `${cap(nA(q))} = ${C} ÷ ${A[p]} = ${C / A[p]} cm`, `Usa el área de la ${nombreC} de ${nom}.`, nom)) return true;
                if (C != null && A[q] != null && A[p] == null && C % A[q] === 0 &&
                    anadir(ar[p], C / A[q], [qC, ar[q]], `${cap(nA(p))} = ${C} ÷ ${A[q]} = ${C / A[q]} cm`, `Usa el área de la ${nombreC} de ${nom}.`, nom)) return true;
                // arista × arista = cara
                if (C == null && A[p] != null && A[q] != null &&
                    anadir(qC, A[p] * A[q], [ar[p], ar[q]], `${cap(nC)} = ${A[p]} × ${A[q]} = ${A[p] * A[q]} cm²`, `Calcula el área de la ${nombreC} de ${nom}.`, nom)) return true;
            }
        }
        return false;
    };
    const aristas = () => {
        for (const e of EJES) {
            const n = rej.n[e];
            for (let a = 0; a < n; a++) for (let b = a + 2; b <= n; b++) for (let c = a + 1; c < b; c++) {
                const T = kArista(e, a, b), P = kArista(e, a, c), Q = kArista(e, c, b);
                const [vt, vp, vq] = [v(T), v(P), v(Q)];
                const nT = nombreArista(rej, cajas, e, a, b), nP = nombreArista(rej, cajas, e, a, c), nQ = nombreArista(rej, cajas, e, c, b);
                if (vt == null && vp != null && vq != null &&
                    anadir(T, vp + vq, [P, Q], `${cap(nT)} = ${vp} + ${vq} = ${vp + vq} cm`, 'Suma dos aristas que ya conoces en la misma dirección.')) return true;
                if (vt != null && vp != null && vq == null &&
                    anadir(Q, vt - vp, [T, P], `${cap(nQ)} = ${vt} − ${vp} = ${vt - vp} cm`, 'A la medida total réstale la parte que ya conoces.')) return true;
                if (vt != null && vq != null && vp == null &&
                    anadir(P, vt - vq, [T, Q], `${cap(nP)} = ${vt} − ${vq} = ${vt - vq} cm`, 'A la medida total réstale la parte que ya conoces.')) return true;
            }
        }
        return false;
    };
    const porKey = new Map(rej.regiones.map(r => [r.key, r]));
    const volumenes = () => {
        for (const R of regs) {
            for (const e of EJES) for (let c = R[e][0] + 1; c < R[e][1]; c++) {
                const p = { ...R, [e]: [R[e][0], c] }, q = { ...R, [e]: [c, R[e][1]] };
                const kp = `V:${p.x[0]},${p.x[1]},${p.y[0]},${p.y[1]},${p.z[0]},${p.z[1]}`;
                const kq = `V:${q.x[0]},${q.x[1]},${q.y[0]},${q.y[1]},${q.z[0]},${q.z[1]}`;
                const rp = porKey.get(kp), rq = porKey.get(kq);
                if (!rp || !rq) continue;
                const [vT, vP, vQ] = [v(R.key), v(kp), v(kq)];
                if (vT == null && vP != null && vQ != null &&
                    anadir(R.key, vP + vQ, [kp, kq], `Volumen de ${nomReg(R)} = ${vP} + ${vQ} = ${vP + vQ} cm³`, `Junta ${nomReg(rp)} y ${nomReg(rq)} en un solo prisma.`)) return true;
                if (vT != null && vP != null && vQ == null &&
                    anadir(kq, vT - vP, [R.key, kp], `Volumen de ${nomReg(rq)} = ${vT} − ${vP} = ${vT - vP} cm³`, `Al volumen de ${nomReg(R)} réstale la parte que ya conoces.`)) return true;
                if (vT != null && vQ != null && vP == null &&
                    anadir(kp, vT - vQ, [R.key, kq], `Volumen de ${nomReg(rp)} = ${vT} − ${vQ} = ${vT - vQ} cm³`, `Al volumen de ${nomReg(R)} réstale la parte que ya conoces.`)) return true;
            }
        }
        return false;
    };
    for (let vuelta = 0; vuelta < 600; vuelta++) {
        if (objetivo && K.has(objetivo)) break;
        if (!(directo() || aristas() || volumenes())) break;
    }
    return { K, conflicto };
}

function pasosHasta(K, objetivo) {
    const orden = [...K.keys()];
    const pos = new Map(orden.map((q, i) => [q, i]));
    const usados = new Set();
    const pila = [objetivo];
    while (pila.length) {
        const q = pila.pop();
        if (usados.has(q)) continue;
        const e = K.get(q);
        if (!e || e.dato) continue;
        usados.add(q);
        pila.push(...e.deps);
    }
    return [...usados].sort((a, b) => pos.get(a) - pos.get(b)).map(q => K.get(q));
}

// Datos visibles de un reto 3D → claves del resolvedor (para comprobar retos escritos a mano).
export function datosDeReto(reto) {
    const rej = construirRejilla(reto.cajas);
    const datos = new Map();
    let objetivo = null;
    reto.cajas.forEach((c, i) => {
        const r = rej.rangos[i];
        const k = `V:${r.x[0]},${r.x[1]},${r.y[0]},${r.y[1]},${r.z[0]},${r.z[1]}`;
        if (typeof c.vol === 'number') datos.set(k, c.vol);
        if (c.vol === '?') objetivo = k;
    });
    for (const ct of reto.cotas || []) {
        const i = EJES.indexOf(ct.eje);
        const k = kArista(ct.eje, rej.idx(ct.eje, Math.min(ct.desde[i], ct.hasta[i])), rej.idx(ct.eje, Math.max(ct.desde[i], ct.hasta[i])));
        if (typeof ct.valor === 'number') datos.set(k, ct.valor);
        if (ct.valor === '?') objetivo = k;
    }
    return { rej, datos, objetivo };
}

/** Comprueba un reto escrito a mano: ¿se resuelve y da la solución indicada? */
export function comprobarReto3d(reto) {
    const { rej, datos, objetivo } = datosDeReto(reto);
    const { K, conflicto } = resolver3d(rej, reto.cajas, datos);
    const e = K.get(objetivo);
    return { ok: !!e && e.val === reto.solucion && !conflicto, valor: e?.val, conflicto, pasos: e ? pasosHasta(K, objetivo).map(p => p.texto) : [] };
}

// ─── Generador ──────────────────────────────────────────────────────────────
const PERFILES = {
    primaria: {
        1: { tam: [[2, 1, 1], [1, 2, 1]], val: [2, 6], pasos: [2, 3] },
        2: { tam: [[2, 2, 1], [2, 1, 2], [3, 1, 1], [1, 3, 1]], val: [2, 6], pasos: [3, 4] },
        3: { tam: [[2, 2, 1], [2, 1, 2], [3, 2, 1]], val: [2, 7], pasos: [4, 6] },
    },
    secundaria: {
        1: { tam: [[2, 2, 1], [2, 1, 2], [3, 1, 1]], val: [2, 8], pasos: [3, 4] },
        2: { tam: [[2, 2, 2], [3, 2, 1], [2, 1, 3]], val: [2, 9], pasos: [5, 7] },
        3: { tam: [[2, 2, 2], [3, 2, 1], [3, 1, 2]], val: [2, 9], pasos: [6, 11] }, // máx. 8 piezas: se lee bien en el PDF
    },
};
const azar = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sumaRango = (arr, a, b) => arr.slice(a, b).reduce((s, x) => s + x, 0);

// Tamaño visual de cada tramo: 2 o 3 unidades según sea pequeño o grande (no a escala).
function visual(vals) {
    const orden = [...vals].sort((a, b) => a - b);
    const med = orden[Math.floor(orden.length / 2)];
    const t = vals.map(v => (v > med ? 3 : 2));
    const P = [0]; t.forEach(x => P.push(P[P.length - 1] + x));
    return P;
}

let contador = 0;

export function generarReto3D(nivel = 'primaria', dificultad = 2) {
    const perfil = (PERFILES[nivel] || PERFILES.primaria)[dificultad] || PERFILES.primaria[2];
    let mejor = null;
    for (let intento = 0; intento < 250; intento++) {
        const [nx, ny, nz] = elegir(perfil.tam);
        const R = { x: Array.from({ length: nx }, () => azar(...perfil.val)), y: Array.from({ length: ny }, () => azar(...perfil.val)), z: Array.from({ length: nz }, () => azar(...perfil.val)) };
        const P = { x: visual(R.x), y: visual(R.y), z: visual(R.z) };
        const cajas = [];
        for (let j = 0; j < ny; j++) for (let k = nz - 1; k >= 0; k--) for (let i = 0; i < nx; i++) {
            cajas.push({ id: LETRAS[cajas.length], x: P.x[i], y: P.y[j], z: P.z[k], w: P.x[i + 1] - P.x[i], h: P.y[j + 1] - P.y[j], d: P.z[k + 1] - P.z[k], _i: i, _j: j, _k: k });
        }
        // letras en orden de lectura: de arriba abajo, de delante atrás, de izquierda a derecha
        cajas.sort((a, b) => b._j - a._j || b._k - a._k || a._i - b._i).forEach((c, n) => { c.id = LETRAS[n]; });
        const volReal = (c) => R.x[c._i] * R.y[c._j] * R.z[c._k];
        const rej = construirRejilla(cajas);
        const visibles = new Set(cajas.filter(c => caraVisible(cajas, c)).map(c => c.id));

        // cotas posibles: cada tramo y el total de cada eje, en aristas exteriores visibles
        const X = P.x[nx], Y = P.y[ny], Z = P.z[nz];
        const posiblesCotas = [];
        for (const e of EJES) {
            const n = e === 'x' ? nx : e === 'y' ? ny : nz;
            const tramos = []; for (let a = 0; a < n; a++) tramos.push([a, a + 1]); if (n > 1) tramos.push([0, n]);
            for (const [a, b] of tramos) {
                const v0 = P[e][a], v1 = P[e][b];
                // alto en la arista trasera-derecha: en pantalla queda en el contorno de la figura
                const desde = e === 'x' ? [v0, 0, Z] : e === 'y' ? [X, v0, 0] : [X, 0, v0];
                const hasta = e === 'x' ? [v1, 0, Z] : e === 'y' ? [X, v1, 0] : [X, 0, v1];
                posiblesCotas.push({ q: kArista(e, a, b), eje: e, desde, hasta, val: sumaRango(R[e], a, b) });
            }
        }
        const cajaVol = (c) => { const r = rej.rangos[cajas.indexOf(c)]; return `V:${r.x[0]},${r.x[1]},${r.y[0]},${r.y[1]},${r.z[0]},${r.z[1]}`; };

        const buscaVol = Math.random() < 0.75;
        let objetivo, cajaObj = null, cotaObj = null;
        if (buscaVol) { cajaObj = elegir(cajas.filter(c => visibles.has(c.id))); objetivo = cajaVol(cajaObj); }
        else { cotaObj = elegir(posiblesCotas); objetivo = cotaObj.q; }

        const datosVol = cajas.filter(c => c !== cajaObj && visibles.has(c.id)).map(c => ({ tipo: 'vol', c, q: cajaVol(c), val: volReal(c) }));
        const datosCota = posiblesCotas.filter(c => c !== cotaObj).map(c => ({ tipo: 'cota', c, q: c.q, val: c.val }));
        const mapa = (l) => new Map(l.map(d => [d.q, d.val]));
        const resuelve = (l) => resolver3d(rej, cajas, mapa(l), objetivo).K.has(objetivo);
        let lista = [...datosVol, ...datosCota];
        if (!resuelve(lista)) continue;
        const minVol = Math.ceil(visibles.size / 2);
        for (const d of barajar([...datosCota, ...datosVol])) {
            const sin = lista.filter(x => x !== d);
            if (d.tipo === 'vol' && sin.filter(x => x.tipo === 'vol').length < minVol) continue;
            if (resuelve(sin)) lista = sin;
        }
        const { K } = resolver3d(rej, cajas, mapa(lista), objetivo);
        const pasos = pasosHasta(K, objetivo);
        const [pmin, pmax] = perfil.pasos;
        const puntua = Math.abs(pasos.length - (pmin + pmax) / 2);
        if (!mejor || puntua < mejor.puntua) mejor = { cajas, lista, pasos, cajaObj, cotaObj, volReal, puntua };
        if (pasos.length >= pmin && pasos.length <= pmax) break;
    }
    if (!mejor) return null;
    const { cajas, lista, pasos, cajaObj, cotaObj, volReal } = mejor;
    const conVol = new Set(lista.filter(d => d.tipo === 'vol').map(d => d.c.id));
    const n = pasos.length;
    contador++;
    return {
        id: `gen3d-${Date.now().toString(36)}-${contador}`,
        nivel,
        generado: true,
        dificultad: n <= 2 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : n <= 7 ? 4 : 5,
        titulo: 'Reto generado',
        cajas: cajas.map(c => ({ id: c.id, x: c.x, y: c.y, z: c.z, w: c.w, h: c.h, d: c.d, vol: c === cajaObj ? '?' : conVol.has(c.id) ? volReal(c) : null })),
        cotas: [
            ...lista.filter(d => d.tipo === 'cota').map(d => ({ eje: d.c.eje, desde: d.c.desde, hasta: d.c.hasta, valor: d.val })),
            ...(cotaObj ? [{ eje: cotaObj.eje, desde: cotaObj.desde, hasta: cotaObj.hasta, valor: '?' }] : []),
        ],
        solucion: cajaObj ? volReal(cajaObj) : cotaObj.val,
        unidad: cajaObj ? 'cm³' : 'cm',
        pista: pasos[0]?.pista || 'Busca un prisma del que conozcas el volumen y dos aristas.',
        explicacion: pasos.map(p => p.texto).join('. ') + '.',
    };
}

export function generarVarios3D(n, nivel, dificultad) {
    const res = [];
    const vistos = new Set();
    for (let i = 0; i < n * 4 && res.length < n; i++) {
        const r = generarReto3D(nivel, dificultad);
        if (!r) continue;
        const firma = JSON.stringify([r.cajas.map(c => [c.x, c.y, c.z, c.vol]), r.cotas.map(c => c.valor)]);
        if (vistos.has(firma)) continue;
        vistos.add(firma); res.push(r);
    }
    return res;
}
