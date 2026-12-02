// ─────────────────────────────────────────────────────────────────────────────
//  Sistemas con dibujos (pictos): de 2 a 5 objetos y de 2 a 5 líneas.
//  Estilos: cascada (cada línea descubre un objeto) · mezcla (hay que combinar
//  líneas) · balanza (igualdades entre objetos) · cuadrícula (sumas de filas y columnas).
// ─────────────────────────────────────────────────────────────────────────────
import { rInt, pick, barajar, dec, MENOS } from './nucleo.js';

export const TEMAS_PICTO = {
    Frutas: ['🍎', '🍌', '🍓', '🍇', '🍍', '🥝', '🍒', '🍑'],
    Animales: ['🐶', '🐱', '🐰', '🦊', '🐼', '🐸', '🦁', '🐵'],
    Deportes: ['⚽', '🏀', '🎾', '🏐', '🏈', '🎳', '🏓', '🥊'],
    Espacio: ['🚀', '🪐', '🛸', '🌙', '⭐', '🌍', '👽', '☄️'],
    Comida: ['🍕', '🍔', '🌭', '🍟', '🌮', '🍩', '🧁', '🍦'],
    Música: ['🎸', '🥁', '🎹', '🎺', '🎻', '🎤', '🎧', '🎷'],
    Clase: ['📚', '✏️', '📐', '🎒', '📌', '📎', '🔬', '🧮'],
    Mar: ['🐙', '🐬', '🦀', '🐠', '🐚', '🦈', '🐢', '🦑'],
    Vehículos: ['🚗', '🚲', '🚂', '✈️', '⛵', '🚁', '🛵', '🚜'],
    Misterio: ['👻', '🎃', '🦇', '🧙', '🧛', '🧟', '💀', '🐺'],
    Navidad: ['🎄', '🎅', '🎁', '⛄', '🔔', '🦌', '🧦', '🍪'],
    Fantasía: ['🦄', '🐉', '🧚', '🏰', '🔮', '🪄', '👑', '🧞'],
};
export const ESTILOS_PICTO = [
    { id: 'todos', label: '🎲 De todo' }, { id: 'cascada', label: '🪜 En cascada' }, { id: 'mezcla', label: '🔀 Combinar líneas' },
    { id: 'balanza', label: '⚖️ Igualdades' }, { id: 'cuadricula', label: '🔢 Cuadrícula' },
];

// Escribe un miembro: los objetos repetidos se dibujan (🍎 + 🍎) o con coeficiente si son muchos
const lado = (coefs, objs, desordenar) => {
    let t = [];
    coefs.forEach((c, i) => {
        const a = Math.abs(c);
        if (a <= 2) for (let k = 0; k < a; k++) t.push([c < 0, objs[i]]);
        else t.push([c < 0, `${a} × ${objs[i]}`]);
    });
    if (desordenar) t = barajar(t);
    t.sort((p, q) => p[0] - q[0]); // los positivos, delante
    return t.map(([neg, s], i) => (i ? ` ${neg ? MENOS : '+'} ` : neg ? MENOS : '') + s).join('');
};
const unaFila = (f, objs) => `${lado(f.k, objs, true)} = ${dec(f.c)}`;

// Resolución «razonada»: línea con una sola incógnita o combinación de dos líneas.
// nombres: cómo se llama cada línea. null si no se puede razonar así.
const resolver = (filas, objs, nombres) => {
    const n = objs.length, val = Array(n).fill(null), pasos = [];
    const R = filas.map((f, i) => ({ k: [...f.k], c: f.c, n: nombres[i] }));
    const txt = (k, c) => `${lado(k, objs)} = ${dec(c)}`;
    const inc = (k) => k.map((v, i) => i).filter((i) => k[i] && val[i] === null);
    for (let vuelta = 0; vuelta < 14 && val.includes(null); vuelta++) {
        const r = R.find((x) => inc(x.k).length === 1);
        if (r) {
            const i = inc(r.k)[0], k = r.k[i];
            const sabidos = r.k.map((v, j) => j).filter((j) => r.k[j] && j !== i);
            const s = r.c - sabidos.reduce((t, j) => t + r.k[j] * val[j], 0);
            val[i] = s / k;
            pasos.push(`${r.n}: ${txt(r.k, r.c)}. ${sabidos.length ? `Ya sabes que ${sabidos.map((j) => `${objs[j]} = ${dec(val[j])}`).join(' y ')}, así que ${k === 1 ? '' : k === -1 ? MENOS : `${dec(k)} × `}${objs[i]} = ${dec(s)}. ` : ''}→ ${objs[i]} = ${dec(val[i])}`);
            continue;
        }
        // combinar dos líneas para que queden menos incógnitas
        let mejor = null;
        for (let a = 0; a < R.length; a++) for (let b = 0; b < R.length; b++) {
            if (a === b) continue;
            for (const p of [1, 2, 3]) for (const q of [1, -1, 2, -2, 3, -3]) {
                if (p === Math.abs(q) && p !== 1) continue;
                const k = R[a].k.map((v, i) => p * v + q * R[b].k[i]), m = inc(k).length;
                if (!m || m >= Math.max(inc(R[a].k).length, inc(R[b].k).length)) continue;
                if (R.some((x) => x.k.every((v, i) => v === k[i]) || x.k.every((v, i) => v === -k[i]))) continue;
                const peso = m * 100 + p + Math.abs(q);
                if (!mejor || peso < mejor.peso) mejor = { peso, k, c: p * R[a].c + q * R[b].c, p, q, a: R[a], b: R[b] };
            }
        }
        if (!mejor) return null;
        const nombre = `Línea nueva ${String.fromCharCode(65 + R.length - filas.length)}`;
        const { p, q } = mejor;
        const L = (x, v) => `${Math.abs(v) === 1 ? '' : `${Math.abs(v)} veces `}«${x.n}»`;
        let { k, c } = mejor;
        if (k.find((v) => v) < 0) { k = k.map((v) => -v || 0); c = -c; }
        pasos.push(`${q > 0 ? `Suma ${L(mejor.a, p)} y ${L(mejor.b, q)}` : `A ${L(mejor.a, p)} réstale ${L(mejor.b, q)}`}. ${nombre}: ${txt(k, c)}`);
        R.push({ k, c, n: nombre });
    }
    return val.includes(null) ? null : { val, pasos };
};

const NIVEL = { facil: { n: [2, 2], v: [1, 10] }, medio: { n: [3, 3], v: [1, 12] }, dificil: { n: [4, 5], v: [2, 15] } };
export const generarPicto = (dif = 'facil', estilo = 'todos') => {
    const cfg = NIVEL[dif] || NIVEL.facil;
    for (let intento = 0; ; intento++) {
        const tema = pick(Object.keys(TEMAS_PICTO));
        const n = rInt(...cfg.n);
        const est = intento > 800 ? 'cascada' : estilo && estilo !== 'todos' ? estilo : pick(['cascada', 'mezcla', 'balanza', 'cuadricula']);
        const objs = barajar(TEMAS_PICTO[tema]).slice(0, n);
        const val = barajar(Array.from({ length: cfg.v[1] - cfg.v[0] + 1 }, (_, i) => i + cfg.v[0])).slice(0, n);
        const ev = (k) => k.reduce((s, v, i) => s + v * val[i], 0);
        const filas = [];
        let textos = [], tabla = null, nombres = null;
        if (est === 'cascada') {
            for (let i = 0; i < n; i++) {
                const k = Array(n).fill(0);
                k[i] = i === 0 ? rInt(2, 3) : rInt(1, dif === 'facil' ? 2 : 3);
                if (i > 0) k[rInt(0, i - 1)] = dif !== 'facil' && Math.random() < 0.35 ? -1 : rInt(1, 2);
                if (i > 1 && Math.random() < 0.6) { const otro = rInt(0, i - 1); if (!k[otro]) k[otro] = 1; }
                filas.push({ k, c: ev(k) });
            }
        } else if (est === 'mezcla') {
            for (let i = 0; i < n; i++) {
                const k = Array(n).fill(0);
                const usados = barajar([...Array(n).keys()]).slice(0, n === 2 ? 2 : rInt(2, 3));
                usados.forEach((u) => { k[u] = rInt(1, n > 3 ? 2 : 3); });
                if (dif !== 'facil' && Math.random() < 0.3) k[usados[0]] = -1;
                filas.push({ k, c: ev(k) });
            }
        } else if (est === 'balanza') {
            // n − 1 igualdades entre objetos y una línea con el total
            for (let i = 1; i < n; i++) {
                const j = rInt(0, i - 1), p = rInt(1, 2), q = rInt(1, 3), d = p * val[i] - q * val[j];
                if (Math.abs(d) > 12 || (p === q && p > 1)) break;
                const k = Array(n).fill(0), L = Array(n).fill(0), Rm = Array(n).fill(0);
                k[i] = p; k[j] = -q; L[i] = p; Rm[j] = q;
                filas.push({ k, c: d });
                textos.push(`${lado(L, objs)}${d < 0 ? ` + ${-d}` : ''} = ${lado(Rm, objs)}${d > 0 ? ` + ${d}` : ''}`);
            }
            if (filas.length !== n - 1) continue;
            const k = Array(n).fill(1);
            filas.push({ k, c: ev(k) });
            textos.push(unaFila(filas[n - 1], objs));
        } else {
            const L = n <= 3 ? 3 : 4;
            const bolsa = barajar([...Array(n).keys(), ...Array.from({ length: L * L - n }, () => rInt(0, n - 1))]);
            const celdas = Array.from({ length: L }, (_, f) => bolsa.slice(f * L, f * L + L));
            [...celdas, ...Array.from({ length: L }, (_, c) => celdas.map((f) => f[c]))].forEach((l) => {
                const k = Array(n).fill(0);
                l.forEach((o) => { k[o] += 1; });
                filas.push({ k, c: ev(k) });
            });
            tabla = { celdas: celdas.map((f) => f.map((o) => objs[o])), filas: filas.slice(0, L).map((f) => f.c), cols: filas.slice(L).map((f) => f.c) };
            textos = tabla.celdas.map((f, i) => `${f.join(' + ')} = ${tabla.filas[i]}`);
            textos.push(...tabla.cols.map((c, i) => `${tabla.celdas.map((f) => f[i]).join(' + ')} = ${c}`));
            nombres = filas.map((_, i) => (i < L ? `Fila ${i + 1}` : `Columna ${i - L + 1}`));
        }
        if (est !== 'balanza' && filas.some((f) => f.c <= 0)) continue;
        if (!textos.length) textos = filas.map((f) => unaFila(f, objs));
        // solución única que se pueda razonar en pocos pasos
        const res = resolver(filas, objs, nombres || filas.map((_, i) => `Línea ${i + 1}`));
        if (!res || res.val.some((v, i) => Math.abs(v - val[i]) > 1e-9) || res.pasos.length > 11) continue;
        // Última línea «= ?» con prioridad de operaciones
        const orden = barajar([...Array(n).keys()]);
        const [a, b] = orden, c = orden[2] ?? a;
        const op = pick(['a + b × c', 'a × b + c', ...(n > 2 ? ['a × b − c', '(a + b) × c'] : [])]);
        const V = { a: val[a], b: val[b], c: val[c] }, O = { a: objs[a], b: objs[b], c: objs[c] };
        const r = { 'a + b × c': V.a + V.b * V.c, 'a × b − c': V.a * V.b - V.c, 'a × b + c': V.a * V.b + V.c, '(a + b) × c': (V.a + V.b) * V.c }[op];
        return {
            tipo: 'visual', titulo: `${tema} · ${n} objetos`, picto: true, filas: textos, tabla,
            extra: `${op.replace(/[abc]/g, (l) => O[l])} = ?`,
            vars: [...objs, '?'], sols: [[...val, r]],
            pasos: [...res.pasos, `Última línea (${op[0] === '(' ? 'primero el paréntesis' : 'primero la multiplicación'}): ${op.replace(/[abc]/g, (l) => dec(V[l]))} = ${dec(r)}`],
            lineal: filas.map((f) => [...f.k, f.c]), estilo: est,
        };
    }
};
