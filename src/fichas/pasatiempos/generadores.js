// ─────────────────────────────────────────────────────────────────────────────
//  Generadores de «Misterios y pasatiempos» (fichas/motorPasatiempos.jsx).
//  Lógica pura: cada función devuelve un apartado serializable (va a JSON).
//  nivel: 1 = Infantil (5 años) · 2 = 1.º-2.º de Primaria · 3 = 5.º-6.º de Primaria
//  Los casos (orden, relaciona) se comprueban por fuerza bruta:
//  siempre tienen UNA sola solución y se quitan las pistas que sobran.
// ─────────────────────────────────────────────────────────────────────────────
import { TEMAS, NOMBRES, COLORES, CATEGORIAS_PALABRAS } from './temas';
import { DIBUJOS, TRAMAS, nombreDe, conArticulo } from './dibujos';
import { generarSudokuUnico } from '../../utils/sudoku';

export const rnd = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rnd(a.length)];
export const barajar = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
};
const muestra = (arr, k) => barajar(arr).slice(0, k);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// «de el» → «del», «a el» → «al» (no toca «El» al principio de frase)
const contraer = (s) => s.replace(/ de el /g, ' del ').replace(/ a el /g, ' al ');
const LETRAS = 'ABCDEFGHIJKLMNOP';
// Mayúsculas sin tildes (conserva la Ñ)
export const sinTildes = (s) => String(s).toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');
const tema = (t) => TEMAS[t] || TEMAS.navidad;

const permutaciones = (n) => {
    const out = [];
    const rec = (p, usados) => {
        if (p.length === n) { out.push([...p]); return; }
        for (let i = 0; i < n; i++) if (!usados[i]) { usados[i] = true; p.push(i); rec(p, usados); p.pop(); usados[i] = false; }
    };
    rec([], []);
    return out;
};

// Añade pistas (de un monton barajado) hasta que solo quede una solución y
// después quita las que sobran. cumple(pista, mundo) → bool
function pistasMinimas(pool, mundos, cumple) {
    const elegidas = [];
    let vivos = mundos;
    for (const p of pool) {
        if (vivos.length <= 1) break;
        const quedan = vivos.filter((m) => cumple(p, m));
        if (quedan.length < vivos.length) { elegidas.push(p); vivos = quedan; }
    }
    // Quitar redundantes (en orden aleatorio)
    for (const p of barajar([...elegidas])) {
        const resto = elegidas.filter((q) => q !== p);
        const n = mundos.filter((m) => resto.every((q) => cumple(q, m))).length;
        if (n === 1) elegidas.splice(elegidas.indexOf(p), 1);
    }
    return elegidas;
}

/* ═══ 1. CASO: descartar (tabla de objetos + pistas) ═══════════════════════ */

const unUna = (id) => (DIBUJOS[id]?.art === 'la' ? 'una' : 'un');

function pistaNumero(nivel) {
    if (nivel === 2) {
        const f = pick(['suma', 'doble', 'mitad']);
        if (f === 'suma') { const a = 3 + rnd(9), b = 2 + rnd(8); return { v: a + b, txt: `es ${a} + ${b}` }; }
        if (f === 'doble') { const a = 3 + rnd(10); return { v: 2 * a, txt: `es el doble de ${a}` }; }
        const a = 2 * (3 + rnd(10)); return { v: a / 2, txt: `es la mitad de ${a}` };
    }
    const f = pick(['pct50', 'pct25', 'pct10', 'frac', 'comb']);
    if (f === 'pct50') { const a = 2 * (10 + rnd(40)); return { v: a / 2, txt: `es el 50 % de ${a}` }; }
    if (f === 'pct25') { const a = 4 * (5 + rnd(20)); return { v: a / 4, txt: `es el 25 % de ${a}` }; }
    if (f === 'pct10') { const a = 10 * (3 + rnd(15)); return { v: a / 10, txt: `es el 10 % de ${a}` }; }
    if (f === 'frac') { const d = pick([3, 4, 5]), n = 1 + rnd(d - 1), b = d * (3 + rnd(8)); return { v: (b / d) * n, txt: `es ${n}/${d} de ${b}` }; }
    const a = 3 + rnd(7), b = 3 + rnd(7), c = 1 + rnd(a * b - 2); return { v: a * b - c, txt: `es ${a} × ${b} − ${c}` };
}

export function genDescarte(nivel, t) {
    const T = tema(t);
    const esc = pick(T.casos);
    const N = [3, 5, 8][nivel - 1];
    const attrs = nivel === 1 ? ['obj', 'trama'] : nivel === 2 ? ['obj', 'trama', 'num'] : ['obj', 'trama', 'color', 'num'];
    const vals = {
        obj: muestra(T.dibujos.filter((id) => nombreDe(id) !== esc.obj.toLowerCase()), 4),
        trama: muestra(Object.keys(TRAMAS), 4),
        color: muestra(COLORES, 4),
    };
    const num = attrs.includes('num') ? pistaNumero(nivel) : null;
    const objetivo = { obj: vals.obj[0], trama: vals.trama[0], color: vals.color[0], num: num?.v };
    // Cada fila falsa se diferencia del objetivo en UNA característica (todas se usan)
    const reparto = [];
    const orden = barajar(attrs);
    for (let i = 0; i < N - 1; i++) reparto.push(orden[i % orden.length]);
    const usados = { obj: 1, trama: 1, color: 1 };
    const numsUsados = new Set([num?.v]);
    const falsas = reparto.map((a) => {
        const f = { ...objetivo };
        if (a === 'num') {
            let v;
            do { v = Math.max(1, num.v + pick([-10, -5, -2, -1, 1, 2, 5, 10, num.v])); } while (numsUsados.has(v));
            numsUsados.add(v); f.num = v;
        } else { f[a] = vals[a][usados[a]++]; }
        f.dif = a;
        return f;
    });
    const filas = barajar([{ ...objetivo, dif: null }, ...falsas]).map((f, i) => ({ ...f, l: LETRAS[i] }));
    const sol = filas.find((f) => !f.dif).l;
    const nomAttr = { obj: esc.obj, trama: esc.trama, color: esc.color, num: 'Código' };
    const pistas = ['obj', 'trama', 'color'].filter((a) => attrs.includes(a)).sort(() => Math.random() - 0.5).concat(num ? ['num'] : []).map((a) => {
        const malas = filas.filter((f) => f.dif === a);
        const distintos = [...new Set(malas.map((f) => f[a]))];
        const neg = a !== 'num' && distintos.length === 1 && Math.random() < 0.5;
        const v = neg ? distintos[0] : objetivo[a];
        let txt;
        if (a === 'obj') txt = `${esc.obj}: ${neg ? 'no es' : 'es'} ${unUna(v)} ${nombreDe(v)}.`;
        else if (a === 'trama') txt = `${esc.trama}: ${neg ? 'no es ' : ''}${v === 'liso' ? 'liso' : `de ${TRAMAS[v].nom}`}.`;
        else if (a === 'color') txt = `${esc.color}: ${neg ? 'no es ' : ''}${v}.`;
        else txt = `El código ${num.txt}.`;
        return { txt, ic: a === 'obj' ? v : null, tr: a === 'trama' ? v : null, elim: malas.map((f) => f.l).join(', ') };
    });
    return {
        k: 'DESCARTE', nivel, tema: t, lugar: esc.lugar, titulo: esc.titulo, texto: esc.texto,
        fila: esc.fila, attrs, nomAttr, filas: filas.map(({ dif, ...f }) => f), pistas, sol,
        respuesta: `${esc.fila} ${sol}`,
    };
}

/* ═══ 2. CASO: ordenar con pistas ═══════════════════════════════════════════ */

export function genOrden(nivel, t) {
    const T = tema(t);
    const N = [3, 4, 5][nivel - 1];
    const items = muestra(T.dibujos, N);
    const sol = barajar(items.map((_, i) => i)); // sol[puesto] = índice del objeto
    const pos = (m, a) => m.indexOf(a);
    const tipos = nivel === 1 ? ['pos', 'antes'] : nivel === 2 ? ['pos', 'antes', 'justo', 'noPos'] : ['justo', 'entre', 'antes', 'noPos'];
    const pool = [];
    for (let a = 0; a < N; a++) {
        if (tipos.includes('pos')) pool.push({ t: 'pos', a, k: pos(sol, a) });
        if (tipos.includes('noPos')) for (let k = 0; k < N; k++) if (k !== pos(sol, a)) pool.push({ t: 'noPos', a, k });
        for (let b = 0; b < N; b++) {
            if (a === b) continue;
            const d = pos(sol, b) - pos(sol, a);
            if (tipos.includes('antes') && d > 0) pool.push({ t: 'antes', a, b });
            if (tipos.includes('justo') && d === 1) pool.push({ t: 'justo', a, b });
            if (tipos.includes('entre') && d === 2) pool.push({ t: 'entre', a, b });
        }
    }
    const cumple = (c, m) => {
        const pa = pos(m, c.a), pb = c.b !== undefined ? pos(m, c.b) : 0;
        if (c.t === 'pos') return pa === c.k;
        if (c.t === 'noPos') return pa !== c.k;
        if (c.t === 'antes') return pa < pb;
        if (c.t === 'justo') return pb - pa === 1;
        return pb - pa === 2;
    };
    // En 5.º-6.º, las pistas de posición exacta solo si hacen falta
    let barajado = barajar(pool);
    if (nivel === 3) barajado = [...barajado.filter((c) => c.t !== 'noPos'), ...barajado.filter((c) => c.t === 'noPos')];
    const mundos = permutaciones(N);
    let pistas = pistasMinimas(barajado, mundos, cumple);
    if (mundos.filter((m) => pistas.every((c) => cumple(c, m))).length !== 1) {
        // (no debería pasar) último recurso: posiciones exactas
        pistas = pistasMinimas(barajar(items.map((_, a) => ({ t: 'pos', a, k: pos(sol, a) }))), mundos, cumple);
    }
    const nom = (i) => conArticulo(items[i]);
    const puesto = (k) => (k === 0 ? 'el primero' : k === N - 1 ? 'el último' : `en el puesto ${k + 1}`);
    const textos = pistas.map((c) => {
        if (c.t === 'pos') return `${cap(nom(c.a))} va ${puesto(c.k)}.`;
        if (c.t === 'noPos') return `${cap(nom(c.a))} no va ${puesto(c.k)}.`;
        if (c.t === 'antes') return `${cap(nom(c.a))} va antes que ${nom(c.b)}.`;
        if (c.t === 'justo') return `${cap(nom(c.b))} va justo después de ${nom(c.a)}.`;
        return `Entre ${nom(c.a)} y ${nom(c.b)} hay un solo puesto (${nom(c.a)} va antes).`;
    });
    return { k: 'ORDEN', nivel, tema: t, ...T.orden, items, pistas: textos.map(contraer), sol: sol.map((i) => items[i]) };
}

/* ═══ 3. CASO: relacionar (rejilla de lógica) ═══════════════════════════════ */

export function genRelaciona(nivel, t) {
    const T = tema(t);
    const N = nivel === 1 ? 3 : 4;
    const K = nivel === 3 ? 2 : 1;
    const nombres = muestra(NOMBRES, N);
    const cats = [{ nom: T.casos[0].obj, dib: true, items: muestra(T.dibujos, N) }];
    if (K === 2) cats.push({ nom: 'Color', dib: false, items: muestra(COLORES, N) });
    const sols = cats.map(() => barajar([...Array(N).keys()])); // sols[k][persona] = índice del objeto
    const perms = permutaciones(N);
    const mundos = K === 1 ? perms.map((p) => [p]) : perms.flatMap((p) => perms.map((q) => [p, q]));
    const pool = [];
    for (let i = 0; i < N; i++) {
        for (let k = 0; k < K; k++) {
            for (let v = 0; v < N; v++) {
                if (sols[k][i] === v) pool.push({ t: 'tiene', i, k, v, w: nivel === 3 ? 1 : 0 });
                else pool.push({ t: 'no', i, k, v, w: 0 });
            }
        }
    }
    if (K === 2) {
        for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
            const mismo = sols[0].indexOf(a) === sols[1].indexOf(b);
            pool.push({ t: mismo ? 'liga' : 'noLiga', a, b, w: 0 });
        }
    }
    const cumple = (c, m) => {
        if (c.t === 'tiene') return m[c.k][c.i] === c.v;
        if (c.t === 'no') return m[c.k][c.i] !== c.v;
        const mismo = m[0].indexOf(c.a) === m[1].indexOf(c.b);
        return c.t === 'liga' ? mismo : !mismo;
    };
    // Primero las pistas «que hacen pensar» (negativas, enlaces); las directas al final
    const ordenado = [...barajar(pool.filter((c) => c.w === 0)), ...barajar(pool.filter((c) => c.w === 1))];
    // En Infantil y 1.º-2.º se mezclan para que no salgan solo negativas
    const monton = nivel === 3 ? ordenado : barajar(pool);
    const pistas = pistasMinimas(monton, mundos, cumple);
    const verbo = T.relaciona.verbo;
    const obj = (v) => conArticulo(cats[0].items[v]);
    const textos = barajar(pistas).map((c) => {
        if (c.t === 'tiene') return c.k === 0 ? `${nombres[c.i]} ${verbo} ${obj(c.v)}.` : `El color de ${nombres[c.i]} es el ${cats[1].items[c.v]}.`;
        if (c.t === 'no') return c.k === 0 ? `${nombres[c.i]} no ${verbo} ${obj(c.v)}.` : `El color de ${nombres[c.i]} no es el ${cats[1].items[c.v]}.`;
        if (c.t === 'liga') return `Quien ${verbo} ${obj(c.a)} tiene el color ${cats[1].items[c.b]}.`;
        return `Quien ${verbo} ${obj(c.a)} no tiene el color ${cats[1].items[c.b]}.`;
    });
    return {
        k: 'RELACIONA', nivel, tema: t, ...T.relaciona, nombres,
        cats: cats.map((c, k) => ({ ...c, sol: sols[k] })), pistas: textos.map(contraer),
    };
}

/* ═══ 4. Mini sudoku (motor compartido utils/sudoku.js) ═══════════════════ */

// Infantil: 4×4 con dibujos · 1.º-2.º: 4×4 con números · 5.º-6.º: 6×6
export function genSudoku(nivel, t) {
    const n = nivel === 3 ? 6 : 4;
    const { initial, full, br, bc } = generarSudokuUnico({ n, dejar: [10, 6, 14][nivel - 1] });
    const sol = full.flat(), dadas = initial.flat().map((v) => (v ? 1 : 0));
    const vacias = dadas.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0);
    const dib = nivel === 1 ? muestra(tema(t).dibujos, 4) : null;
    return { k: 'SUDOKU', nivel, tema: t, n, br, bc, sol: sol.join(''), dadas: dadas.join(''), clave: pick(vacias), dib };
}

/* ═══ 5. Laberinto ══════════════════════════════════════════════════════════ */

export function genLaberinto(nivel, t) {
    const T = tema(t);
    const n = [5, 8, 12][nivel - 1];
    const der = Array(n * n).fill(true), aba = Array(n * n).fill(true);
    const visto = Array(n * n).fill(false);
    const pila = [0]; visto[0] = true;
    while (pila.length) {
        const i = pila[pila.length - 1];
        const r = Math.floor(i / n), c = i % n;
        const vec = [];
        if (r > 0 && !visto[i - n]) vec.push(['N', i - n]);
        if (r < n - 1 && !visto[i + n]) vec.push(['S', i + n]);
        if (c > 0 && !visto[i - 1]) vec.push(['O', i - 1]);
        if (c < n - 1 && !visto[i + 1]) vec.push(['E', i + 1]);
        if (!vec.length) { pila.pop(); continue; }
        const [d, j] = pick(vec);
        if (d === 'N') aba[j] = false; else if (d === 'S') aba[i] = false; else if (d === 'O') der[j] = false; else der[i] = false;
        visto[j] = true; pila.push(j);
    }
    // Camino de la salida (0) a la meta (último)
    const prev = Array(n * n).fill(-1); prev[0] = 0;
    const cola = [0];
    while (cola.length) {
        const i = cola.shift(), r = Math.floor(i / n), c = i % n;
        const sig = [];
        if (c < n - 1 && !der[i]) sig.push(i + 1);
        if (c > 0 && !der[i - 1]) sig.push(i - 1);
        if (r < n - 1 && !aba[i]) sig.push(i + n);
        if (r > 0 && !aba[i - n]) sig.push(i - n);
        sig.forEach((j) => { if (prev[j] < 0) { prev[j] = i; cola.push(j); } });
    }
    const camino = [];
    for (let i = n * n - 1; i !== 0; i = prev[i]) camino.unshift(i);
    camino.unshift(0);
    const muros = der.map((d, i) => (d ? 1 : 0) + (aba[i] ? 2 : 0)).join('');
    return { k: 'LABERINTO', nivel, tema: t, n, muros, camino, de: T.laberinto.de, a: T.laberinto.a, texto: T.laberinto.texto };
}

/* ═══ 6. El intruso ═════════════════════════════════════════════════════════ */

export function genIntruso(nivel, t) {
    if (nivel === 3) {
        const [A, B] = muestra(CATEGORIAS_PALABRAS, 2);
        const items = muestra(A.p, 4);
        const sol = rnd(5);
        items.splice(sol, 0, pick(B.p));
        return { k: 'INTRUSO', nivel, tema: t, palabras: true, items, sol, motivo: `No es de ${A.nom} (es de ${B.nom}).` };
    }
    const [a, b] = muestra(tema(t).dibujos, 2);
    const N = nivel === 1 ? 4 : 5;
    const sol = rnd(N);
    const items = Array.from({ length: N }, (_, i) => (i === sol ? b : a));
    return { k: 'INTRUSO', nivel, tema: t, palabras: false, items, sol, motivo: `${cap(conArticulo(b))} es diferente.` };
}

/* ═══ 7. Series ═════════════════════════════════════════════════════════════ */

export function genSerie(nivel, t) {
    if (nivel === 3 && Math.random() < 0.5) {
        const f = pick(['suma', 'resta', 'doble', 'alterna']);
        let x = f === 'resta' ? 60 + rnd(40) : 1 + rnd(9);
        const a = 2 + rnd(8), b = 1 + rnd(4);
        const s = [];
        for (let i = 0; i < 6; i++) {
            s.push(x);
            if (f === 'suma') x += a; else if (f === 'resta') x -= a; else if (f === 'doble') x *= 2; else x += i % 2 ? -b : a;
        }
        const regla = f === 'suma' ? `+${a}` : f === 'resta' ? `−${a}` : f === 'doble' ? '×2' : `+${a}, −${b}`;
        return { k: 'SERIE', nivel, tema: t, num: true, items: s.slice(0, 5), sol: s[5], regla };
    }
    const patrones = nivel === 1 ? ['AB', 'ABC', 'AAB'] : nivel === 2 ? ['AAB', 'ABB', 'ABC', 'AABB', 'ABAC'] : ['AABC', 'ABCD', 'ABBC', 'AABBC', 'ABCBA'];
    const pat = pick(patrones);
    const letras = [...new Set(pat)];
    const dib = muestra(tema(t).dibujos, letras.length + 1);
    const mapa = Object.fromEntries(letras.map((l, i) => [l, dib[i]]));
    const largo = nivel === 1 ? 6 : nivel === 2 ? 8 : 9;
    const serie = Array.from({ length: largo + 1 }, (_, i) => mapa[pat[i % pat.length]]);
    const sol = serie[largo];
    const opciones = barajar([sol, ...muestra(dib.filter((d) => d !== sol), 2)]);
    return { k: 'SERIE', nivel, tema: t, num: false, items: serie.slice(0, largo), opciones, sol, regla: pat.split('').join('-') };
}

/* ═══ 8. ¿Cuántos hay? (busca el modelo) ════════════════════════════════════ */

export function genContar(nivel, t) {
    const n = [4, 5, 6][nivel - 1];
    const dib = muestra(tema(t).dibujos, nivel === 1 ? 4 : 6);
    const modelo = dib[0];
    const cuantos = [3, 4, 5][nivel - 1] + rnd(nivel + 2);
    const celdas = barajar(Array.from({ length: n * n }, (_, i) => (i < cuantos ? modelo : pick(dib.slice(1)))));
    return { k: 'CONTAR', nivel, tema: t, n, modelo, celdas, sol: cuantos };
}

/* ═══ 9. ¿Qué ha cambiado? (diferencias) ════════════════════════════════════ */

export function genDiferencias(nivel, t) {
    const [f, c] = [[3, 3], [3, 4], [4, 4]][nivel - 1];
    const k = nivel + 1;
    const dib = tema(t).dibujos;
    const a = Array.from({ length: f * c }, () => pick(dib));
    const b = [...a];
    const dif = muestra([...a.keys()], k).sort((x, y) => x - y);
    dif.forEach((i) => { b[i] = pick(dib.filter((d) => d !== a[i])); });
    return { k: 'DIFERENCIAS', nivel, tema: t, f, c, a, b, dif };
}

/* ═══ 10. Del más pequeño al más grande ═════════════════════════════════════ */

export function genTamano(nivel, t) {
    const N = [3, 4, 5][nivel - 1];
    const id = pick(tema(t).dibujos);
    const escalas = Array.from({ length: N }, (_, i) => +(0.4 + (0.6 * i) / (N - 1)).toFixed(2));
    let orden = barajar([...Array(N).keys()]);
    while (orden.every((v, i) => v === i)) orden = barajar(orden);
    return { k: 'TAMANO', nivel, tema: t, id, escalas: orden.map((i) => escalas[i]), sol: orden.map((i) => i + 1) };
}

/* ═══ 11. Parejas (iguales o sombras) ═══════════════════════════════════════ */

export function genParejas(nivel, t) {
    const N = [4, 5, 6][nivel - 1];
    const izq = muestra(tema(t).dibujos, N);
    let der = barajar(izq);
    while (der.some((d, i) => d === izq[i])) der = barajar(izq);
    return { k: 'PAREJAS', nivel, tema: t, izq, der, sombra: nivel > 1 };
}

/* ═══ 12. Sopa de letras ════════════════════════════════════════════════════ */

const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
export function genSopa(nivel, t) {
    const n = [6, 9, 12][nivel - 1];
    const cuantas = [4, 6, 8][nivel - 1];
    const dirs = nivel === 1 ? DIRS.slice(0, 1) : nivel === 2 ? DIRS.slice(0, 2) : DIRS;
    for (let intento = 0; intento < 30; intento++) {
        const g = Array(n * n).fill('');
        const cand = barajar(tema(t).palabras.map(sinTildes).filter((w) => w.length <= n && (nivel > 1 || w.length <= 5)));
        const pos = [];
        for (const w of cand) {
            if (pos.length >= cuantas) break;
            let ok = false;
            for (let k = 0; k < 80 && !ok; k++) {
                const [dr, dc] = pick(dirs);
                const r = rnd(n), c = rnd(n);
                const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
                if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
                if ([...w].every((ch, i) => { const x = g[(r + dr * i) * n + c + dc * i]; return !x || x === ch; })) {
                    [...w].forEach((ch, i) => { g[(r + dr * i) * n + c + dc * i] = ch; });
                    pos.push({ w, r, c, dr, dc }); ok = true;
                }
            }
        }
        if (pos.length < cuantas) continue;
        const ABC = 'ABCDEFGHIJLMNOPRSTUV';
        const rejilla = g.map((x) => x || ABC[rnd(ABC.length)]).join('');
        return { k: 'SOPA', nivel, tema: t, n, rejilla, pos: pos.sort((a, b) => a.w.localeCompare(b.w)) };
    }
    return null;
}

/* ═══ 13. Mensaje secreto ═══════════════════════════════════════════════════ */

export function genMensaje(nivel, t) {
    const frase = pick(tema(t).frases[nivel - 1]);
    const letras = [...new Set(frase.replace(/ /g, ''))];
    const extra = nivel === 3 ? muestra([...'ABCDEFGHIJLMNOPRSTUVZ'].filter((l) => !letras.includes(l)), 3) : [];
    const todas = [...letras, ...extra].sort((a, b) => a.localeCompare(b, 'es'));
    const tope = nivel === 1 ? 9 : 30;
    const nums = muestra([...Array(tope).keys()].map((x) => x + 1), todas.length);
    return { k: 'MENSAJE', nivel, tema: t, frase, clave: todas.map((l, i) => ({ l, n: nums[i] })) };
}

/* ═══ 14. Pirámide de sumas ═════════════════════════════════════════════════ */

export function genPiramide(nivel, t) {
    const n = [3, 4, 5][nivel - 1];
    const max = [5, 10, 15][nivel - 1];
    const filas = [Array.from({ length: n }, () => 1 + rnd(max))];
    for (let r = 1; r < n; r++) filas.push(filas[r - 1].slice(1).map((v, i) => v + filas[r - 1][i]));
    const ver = filas[0].map((_, c) => `0-${c}`);
    if (nivel === 3) {
        // Falta un número de la base: se deduce restando con el que tiene encima
        const j = rnd(n - 1);
        const quitar = Math.random() < 0.5 ? j : j + 1;
        ver.splice(ver.indexOf(`0-${quitar}`), 1);
        ver.push(`1-${j}`);
    }
    return { k: 'PIRAMIDE', nivel, tema: t, filas, ver, id: pick(tema(t).dibujos) };
}

/* ═══ 15. Letras revueltas ══════════════════════════════════════════════════ */

export function genRevueltas(nivel, t) {
    const T = tema(t);
    let palabra, dib = null;
    if (nivel < 3) {
        const ids = T.dibujos.filter((id) => !nombreDe(id).includes(' ') && (nivel === 2 || nombreDe(id).length <= 6));
        dib = pick(ids.length ? ids : T.dibujos);
        palabra = sinTildes(nombreDe(dib).split(' ')[0]);
    } else {
        palabra = pick(T.palabras.filter((w) => w.length >= 5));
    }
    let letras = barajar([...palabra]);
    for (let k = 0; k < 10 && letras.join('') === palabra; k++) letras = barajar(letras);
    return { k: 'REVUELTAS', nivel, tema: t, palabra, letras: letras.join(''), dib };
}

export const GENERADORES = {
    DESCARTE: genDescarte, ORDEN: genOrden, RELACIONA: genRelaciona,
    SUDOKU: genSudoku, LABERINTO: genLaberinto, INTRUSO: genIntruso, SERIE: genSerie, CONTAR: genContar,
    DIFERENCIAS: genDiferencias, TAMANO: genTamano, PAREJAS: genParejas, SOPA: genSopa,
    MENSAJE: genMensaje, PIRAMIDE: genPiramide, REVUELTAS: genRevueltas,
};
