// ─────────────────────────────────────────────────────────────────────────────
//  Problemas de sistemas de ecuaciones (generados, con números nuevos cada vez)
//  Cada problema: { tipo:'problemas', cat, titulo, enunciado, incognitas, unidades,
//  vars, filas (el sistema planteado), sols, pasos, explicacion, tol? }
//  nv: niveles en los que sale (1 fácil · 2 medio · 3 difícil)
// ─────────────────────────────────────────────────────────────────────────────
import { rInt, pick, mcd, esEnt, MENOS, F, T, dec, fila, lin, cuad, sol2x2, pasos2x2, simplificar, gauss, aTexto } from './nucleo.js';
import BANCO from '../data/problemasSistemas.json';

export const CATS_PROBLEMAS = [
    { id: 'todos', label: '🎲 De todo' },
    { id: 'numeros', label: '🔢 Números' },
    { id: 'cifras', label: '🔄 Cifras que se invierten' },
    { id: 'edades', label: '🎂 Edades' },
    { id: 'compras', label: '🛒 Compras y repartos' },
    { id: 'mezclas', label: '🧪 Mezclas y aleaciones' },
    { id: 'moviles', label: '🚗 Móviles' },
    { id: 'inversa', label: '👷 Proporcionalidad inversa' },
    { id: 'geometria', label: '📐 Ángulos y perímetros' },
    { id: 'areas', label: '⬛ Áreas' },
    { id: 'volumenes', label: '🧊 Volúmenes' },
    { id: 'fisica', label: '⚛️ Física' },
    { id: 'quimica', label: '⚗️ Química' },
    { id: 'economia', label: '💶 Economía' },
    { id: 'tres', label: '3️⃣ Tres incógnitas' },
    { id: 'clasicos', label: '📚 Colección clásica (15)' },
];
const V = ['x', 'y'];

// Problema con sistema lineal 2×2: S = coeficientes enteros de la forma general
const L = (titulo, enunciado, incognitas, unidades, filas, S, plan, explica) => {
    const s = simplificar(S.slice(0, 3)).concat(simplificar(S.slice(3)));
    const general = [fila(s.slice(0, 2), s[2], V), fila(s.slice(3, 5), s[5], V)];
    const sol = sol2x2(s);
    const metodo = [s[0], s[1], s[3], s[4]].some((v) => Math.abs(v) === 1) ? 'sustitucion' : 'reduccion';
    return {
        titulo, enunciado, incognitas, unidades, filas, sols: [sol], S: s,
        pasos: [...plan, { t: 'El sistema es:', sis: filas }, ...(general.join() === filas.join() ? [] : [{ t: 'En forma general (simplificado):', sis: general }]), ...pasos2x2(s, metodo, V, false)],
        explicacion: explica(...sol.map((v) => T(v))),
    };
};
// Problema con sistema no lineal: los pasos van a mano
const Q = (titulo, enunciado, incognitas, unidades, filas, sols, pasos, explicacion, extra = {}) => ({
    titulo, enunciado, incognitas, unidades, filas, sols, explicacion, pasos: [{ t: 'Planteamos el sistema:', sis: filas }, ...pasos], ...extra,
});
const P = (cat, nv, gen) => ({ cat, nv, gen });
const raices = (v, a, b) => `${v} = ${F(a)}   ó   ${v} = ${F(b)}`;
const ec2 = (a, b, c, v = 'x') => `${cuad(...simplificar([a, b, c]), v)} = 0`;
const nombre = () => pick(['Ana', 'Leo', 'Marta', 'Hugo', 'Noa', 'Pablo', 'Sara', 'Iván', 'Lucía', 'Omar']);
const VECES = { 2: 'el doble', 3: 'el triple', 4: 'el cuádruple', 5: 'el quíntuple' };
const E = (v) => `${esEnt(v) ? dec(v) : v.toFixed(2).replace('.', ',')} €`;

const LISTA = [
    // ── NÚMEROS ──────────────────────────────────────────────────────────────
    P('numeros', [1], () => {
        const x = rInt(15, 60), y = rInt(4, x - 2);
        return L('Suma y diferencia', `La suma de dos números es ${x + y} y su diferencia es ${x - y}. ¿Cuáles son?`, ['Número mayor', 'Número menor'], ['', ''],
            [`x + y = ${x + y}`, `x ${MENOS} y = ${x - y}`], [1, 1, x + y, 1, -1, x - y], ['Llamamos x al número mayor e y al menor.'], (a, b) => `Los números son ${a} y ${b}.`);
    }),
    P('numeros', [1, 2], () => {
        const y = rInt(4, 15), k = rInt(2, 4), d = rInt(1, 9), x = k * y + d, m = rInt(2, 3);
        return L('Relación entre dos números', `Un número es ${d} unidades mayor que ${VECES[k]} de otro. Si al primero le sumamos ${VECES[m]} del segundo se obtiene ${x + m * y}. ¿Qué números son?`, ['Primer número', 'Segundo número'], ['', ''],
            [`x = ${k}y + ${d}`, `x + ${m}y = ${x + m * y}`], [1, -k, d, 1, m, x + m * y], ['Llamamos x al primer número e y al segundo.'], (a, b) => `Los números son ${a} y ${b}.`);
    }),
    P('numeros', [2], () => {
        const y = rInt(4, 12), c = rInt(2, 6), r = rInt(1, y - 1), x = c * y + r;
        return L('División con resto', `Al dividir un número entre otro se obtiene ${c} de cociente y ${r} de resto. Si los dos números suman ${x + y}, ¿cuáles son?`, ['Dividendo', 'Divisor'], ['', ''],
            [`x = ${c}y + ${r}`, `x + y = ${x + y}`], [1, -c, r, 1, 1, x + y], ['Dividendo = divisor · cociente + resto.', 'x es el dividendo e y el divisor.'], (a, b) => `El dividendo es ${a} y el divisor, ${b}.`);
    }),
    P('numeros', [2, 3], () => {
        for (;;) {
            const x = rInt(2, 11), y = rInt(3, 15), a = rInt(1, 6), b = rInt(1, 6);
            const g = mcd(x + a, y + a), h = mcd(x + b, y - b > 0 ? y - b : 1);
            if (x >= y || g < 2 || y - b < 2 || h < 2 || mcd(x, y) > 1) continue;
            const [p, q] = [(x + a) / g, (y + a) / g], [r, s] = [(x + b) / h, (y - b) / h];
            if (s === 1 || q === 1 || p * s === r * q) continue;
            return L('La fracción escondida', `Si a los dos términos de una fracción les sumamos ${a}, la fracción equivale a ${p}/${q}. Si al numerador le sumamos ${b} y al denominador le restamos ${b}, equivale a ${r}/${s}. ¿Qué fracción es?`, ['Numerador', 'Denominador'], ['', ''],
                [`FRAC(x + ${a},y + ${a}) = FRAC(${p},${q})`, `FRAC(x + ${b},y ${MENOS} ${b}) = FRAC(${r},${s})`], [q, -p, p * a - q * a, s, -r, -r * b - s * b],
                ['La fracción es x/y. Planteamos las dos igualdades y multiplicamos en cruz.'], (m, n) => `La fracción es ${m}/${n}.`);
        }
    }),
    P('numeros', [3], () => {
        const x = rInt(6, 14), y = rInt(2, x - 1), s = x + y, d = x * x - y * y;
        return Q('Suma y diferencia de cuadrados', `La suma de dos números positivos es ${s} y la diferencia de sus cuadrados es ${d}. ¿Qué números son?`, ['Número mayor', 'Número menor'], ['', ''],
            [`x + y = ${s}`, `x² ${MENOS} y² = ${d}`], [[x, y]],
            [{ t: 'Suma por diferencia:', m: [`(x + y)(x ${MENOS} y) = ${d}`, `${s}·(x ${MENOS} y) = ${d}   ⇒   x ${MENOS} y = ${x - y}`] }, ...pasos2x2([1, 1, s, 1, -1, x - y], 'reduccion', V, false)], `Los números son ${x} y ${y}.`);
    }),
    P('numeros', [3], () => {
        const x = rInt(5, 12), y = rInt(2, x - 1);
        return Q('Producto y suma de cuadrados', `El producto de dos números positivos es ${x * y} y la suma de sus cuadrados es ${x * x + y * y}. ¿Qué números son?`, ['Número mayor', 'Número menor'], ['', ''],
            [`xy = ${x * y}`, `x² + y² = ${x * x + y * y}`], [[x, y]],
            [{ t: 'Usamos los cuadrados de la suma y de la diferencia:', m: [`(x + y)² = ${x * x + y * y} + 2·${x * y} = ${(x + y) ** 2}   ⇒   x + y = ${x + y}`, `(x ${MENOS} y)² = ${x * x + y * y} ${MENOS} 2·${x * y} = ${(x - y) ** 2}   ⇒   x ${MENOS} y = ${x - y}`] }, ...pasos2x2([1, 1, x + y, 1, -1, x - y], 'reduccion', V, false)], `Los números son ${x} y ${y}.`);
    }),
    P('numeros', [3], () => {
        const x = rInt(2, 6), y = pick([7, 8, 9, 10, 12].filter((v) => v > x)), s = x + y, p = x * y, g = mcd(s, p);
        return Q('Suma de inversos', `Dos números naturales suman ${s} y la suma de sus inversos es ${s / g}/${p / g}. ¿Cuáles son?`, ['Número mayor', 'Número menor'], ['', ''],
            [`x + y = ${s}`, `FRAC(1,x) + FRAC(1,y) = ${F(s / p)}`], [[y, x]],
            [{ t: 'Sumamos las fracciones y sustituimos la suma:', m: [`FRAC(x + y,xy) = ${F(s / p)}`, `FRAC(${s},xy) = ${F(s / p)}   ⇒   xy = ${p}`] }, { t: 'Con y = suma − x:', m: [`x(${s} ${MENOS} x) = ${p}`, ec2(1, -s, p), raices('x', x, y)] }], `Los números son ${y} y ${x}.`);
    }),

    // ── CIFRAS ───────────────────────────────────────────────────────────────
    P('cifras', [1, 2], () => {
        let x, y; do { x = rInt(1, 8); y = rInt(2, 9); } while (y <= x);
        return L('Cifras invertidas', `Las dos cifras de un número suman ${x + y}. Si invertimos el orden de sus cifras, el número aumenta en ${9 * (y - x)} unidades. ¿Qué número es?`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
            [`x + y = ${x + y}`, `10y + x = 10x + y + ${9 * (y - x)}`], [1, 1, x + y, -9, 9, 9 * (y - x)],
            ['x es la cifra de las decenas e y la de las unidades: el número vale 10x + y y, al invertirlo, 10y + x.'], (a, b) => `El número es ${a}${b} (invertido, ${b}${a}).`);
    }),
    P('cifras', [1, 2], () => {
        let x, y; do { x = rInt(2, 9); y = rInt(1, 8); } while (x <= y);
        return L('Al invertir, disminuye', `La cifra de las decenas de un número de dos cifras supera en ${x - y} a la de las unidades. Si al número se le suma el que resulta de invertir sus cifras se obtiene ${11 * (x + y)}. Calcula el número.`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
            [`x ${MENOS} y = ${x - y}`, `(10x + y) + (10y + x) = ${11 * (x + y)}`], [1, -1, x - y, 11, 11, 11 * (x + y)],
            ['El número es 10x + y; al invertir sus cifras se convierte en 10y + x.'], (a, b) => `El número es ${a}${b}.`);
    }),
    P('cifras', [2], () => {
        const [x, y, k] = pick([[1, 2, 2], [1, 3, 3], [2, 4, 2], [2, 6, 3], [3, 6, 2], [4, 8, 2], [3, 9, 3], [1, 4, 4], [2, 8, 4], [1, 5, 5]]);
        return L('Una cifra es múltiplo de la otra', `En un número de dos cifras, la de las unidades es ${VECES[k]} de la de las decenas. Si se intercambian, el número aumenta en ${9 * (y - x)}. ¿De qué número se trata?`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
            [`y = ${k}x`, `10y + x ${MENOS} (10x + y) = ${9 * (y - x)}`], [k, -1, 0, -9, 9, 9 * (y - x)],
            ['Número: 10x + y. Número invertido: 10y + x. La diferencia entre los dos es el aumento.'], (a, b) => `El número es ${a}${b}.`);
    }),
    P('cifras', [2, 3], () => {
        for (;;) {
            const x = rInt(1, 9), y = rInt(1, 9), n = 10 * x + y, s = x + y, q = Math.floor(n / s), r = n - q * s;
            if (x === y || r < 1 || q < 2) continue;
            const dif = 9 * (x - y);
            return L('Dividir entre la suma de sus cifras', `Al dividir un número de dos cifras entre la suma de ellas se obtiene ${q} de cociente y ${r} de resto. Al invertir sus cifras el número ${dif > 0 ? 'disminuye' : 'aumenta'} en ${Math.abs(dif)}. ¿Qué número es?`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
                [`10x + y = ${q}(x + y) + ${r}`, dif > 0 ? `10x + y ${MENOS} (10y + x) = ${dif}` : `10y + x ${MENOS} (10x + y) = ${-dif}`], [10 - q, 1 - q, r, 9, -9, dif],
                ['Dividendo = divisor · cociente + resto, con divisor x + y.'], (a, b) => `El número es ${a}${b}.`);
        }
    }),
    P('cifras', [3], () => {
        let x, y; do { x = rInt(1, 9); y = rInt(1, 9); } while (x >= y);
        return Q('Producto de las cifras', `El producto de las dos cifras de un número es ${x * y}. Si se invierte su orden, el número aumenta en ${9 * (y - x)}. ¿Qué número es?`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
            [`xy = ${x * y}`, `10y + x ${MENOS} (10x + y) = ${9 * (y - x)}`], [[x, y]],
            [{ t: 'Simplificamos la segunda (dividiendo entre 9) y despejamos:', m: [`y ${MENOS} x = ${y - x}`, `y = x + ${y - x}`] }, { t: 'Sustituimos en la primera:', m: [`x(x + ${y - x}) = ${x * y}`, ec2(1, y - x, -x * y), raices('x', x, -y)] }, 'Una cifra no puede ser negativa.'], `El número es ${x}${y}.`);
    }),
    P('cifras', [3], () => {
        let x, y; do { x = rInt(1, 9); y = rInt(1, 9); } while (x === y);
        const dif = 9 * (x - y);
        return Q('Suma de los cuadrados de las cifras', `La suma de los cuadrados de las dos cifras de un número es ${x * x + y * y}. Al invertir sus cifras, el número ${dif > 0 ? 'disminuye' : 'aumenta'} en ${Math.abs(dif)}. Calcúlalo.`, ['Cifra de las decenas', 'Cifra de las unidades'], ['', ''],
            [`x² + y² = ${x * x + y * y}`, dif > 0 ? `10x + y ${MENOS} (10y + x) = ${dif}` : `10y + x ${MENOS} (10x + y) = ${-dif}`], [[x, y]],
            [{ t: 'La segunda se simplifica dividiendo entre 9:', m: [`x = ${lin(1, x - y, 'y')}`] }, { t: 'Sustituimos en la primera:', m: [`(${lin(1, x - y, 'y')})² + y² = ${x * x + y * y}`, ec2(2, 2 * (x - y), (x - y) ** 2 - x * x - y * y, 'y'), raices('y', y, -x)] }, 'Una cifra no puede ser negativa.'], `El número es ${x}${y}.`);
    }),
    P('cifras', [3], () => {
        let a, b, c; do { a = rInt(1, 8); b = rInt(0, 9); c = rInt(1, 9); } while (c <= a || b === a + c);
        const V3 = ['x', 'y', 'z'], A = [[1, 1, 1, a + b + c], [-1, 0, 1, c - a], [1, -1, 1, a - b + c]];
        const g = gauss(A, V3);
        return {
            titulo: 'Número de tres cifras', vars: V3, incognitas: ['Centenas', 'Decenas', 'Unidades'], unidades: ['', '', ''], sols: [[a, b, c]],
            enunciado: `Las tres cifras de un número suman ${a + b + c}. Si se invierte el orden de sus cifras, el número aumenta en ${99 * (c - a)}. Además, la suma de las centenas y las unidades ${a + c > b ? `supera en ${a + c - b} a` : `es ${b - a - c} menos que`} la cifra de las decenas. ¿Qué número es?`,
            filas: [`x + y + z = ${a + b + c}`, `100z + 10y + x = 100x + 10y + z + ${99 * (c - a)}`, `x ${MENOS} y + z = ${F(a - b + c)}`],
            pasos: ['El número es 100x + 10y + z y, al invertirlo, 100z + 10y + x.', { t: 'La segunda ecuación se simplifica dividiendo entre 99. El sistema queda:', sis: A.map((f) => fila(f.slice(0, 3), f[3], V3)) }, ...g.pasos],
            explicacion: `El número es ${a}${b}${c}.`,
        };
    }),

    // ── EDADES ───────────────────────────────────────────────────────────────
    P('edades', [1], () => {
        const h = rInt(4, 14), k = rInt(3, 4), p = h * k;
        return L('Madre e hijo', `La edad de una madre es ${VECES[k]} de la de su hijo y entre los dos suman ${p + h} años. ¿Qué edad tiene cada uno?`, ['Edad de la madre', 'Edad del hijo'], ['años', 'años'],
            [`x = ${k}y`, `x + y = ${p + h}`], [1, -k, 0, 1, 1, p + h], [`x: edad de la madre; y: edad del hijo.`], (a, b) => `La madre tiene ${a} años y el hijo, ${b}.`);
    }),
    P('edades', [1, 2], () => {
        for (;;) {
            const y = rInt(6, 14), k = rInt(3, 5), x = k * y, t = rInt(3, 20), m = (x + t) / (y + t);
            if (m !== 2 || x > 60 || x - y < 20) continue;
            return L('Dentro de unos años', `La edad de un padre es ahora ${VECES[k]} de la de su hija. Dentro de ${t} años será el doble. ¿Qué edad tiene cada uno?`, ['Edad del padre', 'Edad de la hija'], ['años', 'años'],
                [`x = ${k}y`, `x + ${t} = 2(y + ${t})`], [1, -k, 0, 1, -2, t], [`Dentro de ${t} años tendrán x + ${t} e y + ${t}.`], (a, b) => `El padre tiene ${a} años y la hija, ${b}.`);
        }
    }),
    P('edades', [2, 3], () => {
        for (;;) {
            const x = rInt(30, 58), y = rInt(8, 25), a = rInt(2, 7), b = rInt(3, 15), p = (x - a) / (y - a), q = (x + b) / (y + b);
            if (!esEnt(p) || !esEnt(q) || p < 3 || p > 5 || q < 2 || p === q) continue;
            return L('Antes y después', `Hace ${a} años la edad de Elena era ${VECES[p]} de la de su sobrino. Dentro de ${b} años será ${VECES[q]}. ¿Qué edad tiene cada persona hoy?`, ['Edad de Elena', 'Edad del sobrino'], ['años', 'años'],
                [`x ${MENOS} ${a} = ${p}(y ${MENOS} ${a})`, `x + ${b} = ${q}(y + ${b})`], [1, -p, a - p * a, 1, -q, q * b - b],
                [`Hace ${a} años tenían x − ${a} e y − ${a}; dentro de ${b}, x + ${b} e y + ${b}.`], (m, n) => `Elena tiene ${m} años y su sobrino, ${n}.`);
        }
    }),
    P('edades', [3], () => {
        const y = rInt(5, 12), x = y + rInt(2, 8);
        return Q('Producto de edades', `Dos hermanos se llevan ${x - y} años y el producto de sus edades es ${x * y}. ¿Cuántos años tiene cada uno?`, ['Edad del mayor', 'Edad del menor'], ['años', 'años'],
            [`x ${MENOS} y = ${x - y}`, `xy = ${x * y}`], [[x, y]], [{ t: 'Despejamos x y sustituimos:', m: [`x = y + ${x - y}`, `(y + ${x - y})y = ${x * y}`, ec2(1, x - y, -x * y, 'y'), raices('y', y, -x)] }, 'Una edad no puede ser negativa.'], `Tienen ${x} y ${y} años.`);
    }),

    // ── COMPRAS Y REPARTOS ───────────────────────────────────────────────────
    P('compras', [1], () => {
        const g = rInt(6, 30), c = rInt(5, 25);
        return L('Granja', `En una granja hay gallinas y conejos: en total, ${g + c} cabezas y ${2 * g + 4 * c} patas. ¿Cuántos animales hay de cada clase?`, ['Gallinas', 'Conejos'], ['', ''],
            [`x + y = ${g + c}`, `2x + 4y = ${2 * g + 4 * c}`], [1, 1, g + c, 2, 4, 2 * g + 4 * c], ['Cada gallina tiene 2 patas y cada conejo, 4.'], (a, b) => `Hay ${a} gallinas y ${b} conejos.`);
    }),
    P('compras', [1], () => {
        const a = rInt(5, 25), b = rInt(4, 20), [p, q] = pick([[5, 10], [10, 20], [5, 20], [20, 50]]);
        return L('Billetes', `Tengo ${a + b} billetes, unos de ${p} € y otros de ${q} €, que suman ${p * a + q * b} €. ¿Cuántos billetes tengo de cada clase?`, [`Billetes de ${p} €`, `Billetes de ${q} €`], ['', ''],
            [`x + y = ${a + b}`, `${p}x + ${q}y = ${p * a + q * b}`], [1, 1, a + b, p, q, p * a + q * b], ['Una ecuación cuenta los billetes y la otra, el dinero.'], (m, n) => `Tengo ${m} billetes de ${p} € y ${n} de ${q} €.`);
    }),
    P('compras', [1, 2], () => {
        for (;;) {
            const pc = rInt(6, 14) * 20, pb = rInt(8, 20) * 25, [a, b, c, d] = [rInt(2, 5), rInt(2, 4), rInt(2, 4), rInt(2, 5)];
            if (a * d === b * c) continue;
            const [u, v, t, u1, v1] = pick([['cafés', 'bocadillos', 'cantina', 'café', 'bocadillo'], ['cuadernos', 'rotuladores', 'papelería', 'cuaderno', 'rotulador'], ['zumos', 'cruasanes', 'cafetería', 'zumo', 'cruasán']]);
            const x = pc / 100, y = pb / 100;
            return L('Dos tickets', `En una ${t}, ${a} ${u} y ${b} ${v} cuestan ${E(a * x + b * y)}; y ${c} ${u} y ${d} ${v}, ${E(c * x + d * y)}. ¿Cuánto vale cada producto?`, [`Precio de un ${u1}`, `Precio de un ${v1}`], ['€', '€'],
                [`${a}x + ${b}y = ${dec(a * x + b * y, 2)}`.replace(/\b1([xy])/g, '$1'), `${c}x + ${d}y = ${dec(c * x + d * y, 2)}`.replace(/\b1([xy])/g, '$1')], [100 * a, 100 * b, a * pc + b * pb, 100 * c, 100 * d, c * pc + d * pb],
                ['Cada ticket es una ecuación: unidades · precio.'], (m, n) => `Cuestan ${m} € y ${n} €, respectivamente.`);
        }
    }),
    P('compras', [1, 2], () => {
        const n = rInt(12, 30), x = rInt(6, n - 4), ok = pick([3, 4, 5]), mal = pick([1, 2]), tot = ok * x - mal * (n - x);
        return L('Test con penalización', `En un test de ${n} preguntas cada acierto suma ${ok} puntos y cada fallo resta ${mal}. ${nombre()} ha contestado a todas y ha sacado ${dec(tot)} puntos. ¿Cuántos aciertos y fallos ha tenido?`, ['Aciertos', 'Fallos'], ['', ''],
            [`x + y = ${n}`, `${ok}x ${MENOS} ${mal === 1 ? '' : mal}y = ${F(tot)}`], [1, 1, n, ok, -mal, tot], ['x: aciertos; y: fallos.'], (a, b) => `${a} aciertos y ${b} fallos.`);
    }),
    P('compras', [2], () => {
        const d = rInt(5, 14), t = rInt(4, 12), tot = 2 * d + 3 * t;
        return L('Habitaciones', `Un hotel tiene habitaciones dobles y triples. En total son ${d + t} habitaciones y ${tot} camas. ¿Cuántas hay de cada tipo?`, ['Dobles', 'Triples'], ['', ''],
            [`x + y = ${d + t}`, `2x + 3y = ${tot}`], [1, 1, d + t, 2, 3, tot], ['x: habitaciones dobles; y: triples.'], (a, b) => `${a} dobles y ${b} triples.`);
    }),
    P('compras', [2, 3], () => {
        const x = rInt(3, 9) * 10, y = rInt(2, 8) * 10, r = pick([10, 20, 30, 40]), s = pick([10, 20, 25, 50].filter((v) => v !== r)), p = x * (1 - r / 100) + y * (1 - s / 100);
        return L('Rebajas', `Un pantalón y una camisa costaban ${x + y} €. En las rebajas el pantalón baja un ${r} % y la camisa un ${s} %, y por los dos se pagan ${E(p)}. ¿Cuánto costaba cada prenda?`, ['Pantalón', 'Camisa'], ['€', '€'],
            [`x + y = ${x + y}`, `${dec(1 - r / 100)}x + ${dec(1 - s / 100)}y = ${dec(p, 2)}`], [1, 1, x + y, 100 - r, 100 - s, Math.round(p * 100)],
            [`Bajar un ${r} % es multiplicar por ${dec(1 - r / 100)}, y un ${s} %, por ${dec(1 - s / 100)}.`], (a, b) => `El pantalón costaba ${a} € y la camisa, ${b} €.`);
    }),
    P('compras', [2, 3], () => {
        for (;;) {
            const a = rInt(2, 9), n = rInt(5, 30), b = rInt(1, 4), c = a * n + rInt(3, 20), d = (a + b) * n - c;
            if (d < 2 || a < 2) continue;
            return L('Reparto que sobra o falta', `Si una profesora da ${a} caramelos a cada alumno, le sobran ${c - a * n}. Si les da ${a + b}, le faltan ${d}. ¿Cuántos alumnos y cuántos caramelos hay?`, ['Alumnos', 'Caramelos'], ['', ''],
                [`y = ${a}x + ${c - a * n}`, `y = ${a + b}x ${MENOS} ${d}`], [-a, 1, c - a * n, -(a + b), 1, -d], ['x: alumnos; y: caramelos.'], (m, p) => `Hay ${m} alumnos y ${p} caramelos.`);
        }
    }),

    // ── MEZCLAS ──────────────────────────────────────────────────────────────
    P('mezclas', [1, 2], () => {
        for (;;) {
            const p = rInt(4, 9), q = p + rInt(2, 6), x = rInt(2, 9) * 5, y = rInt(2, 9) * 5, m = (p * x + q * y) / (x + y);
            if (!esEnt(m * 10)) continue;
            return L('Mezcla de cafés', `Se mezcla café de ${p} €/kg con otro de ${q} €/kg para obtener ${x + y} kg de mezcla a ${dec(m)} €/kg. ¿Cuántos kilos se ponen de cada clase?`, [`Café de ${p} €/kg`, `Café de ${q} €/kg`], ['kg', 'kg'],
                [`x + y = ${x + y}`, `${p}x + ${q}y = ${p * x + q * y}`], [1, 1, x + y, p, q, p * x + q * y], [`Coste total de la mezcla: ${x + y} · ${dec(m)} = ${p * x + q * y} €.`], (a, b) => `${a} kg del barato y ${b} kg del caro.`);
        }
    }),
    P('mezclas', [2], () => {
        for (;;) {
            const [a, b] = pick([[10, 40], [20, 50], [15, 60], [30, 80], [5, 25], [12, 36]]), x = rInt(1, 9) * 10, y = rInt(1, 9) * 10, g = (a * x + b * y) / (x + y);
            if (!esEnt(g)) continue;
            return L('Mezcla de alcoholes', `¿Cuántos mililitros de una disolución de alcohol al ${a} % y de otra al ${b} % hay que mezclar para obtener ${x + y} ml al ${g} %?`, [`Disolución al ${a} %`, `Disolución al ${b} %`], ['ml', 'ml'],
                [`x + y = ${x + y}`, `${dec(a / 100)}x + ${dec(b / 100)}y = ${dec((g / 100) * (x + y))}`], [1, 1, x + y, a, b, g * (x + y)], ['La segunda ecuación cuenta los mililitros de alcohol puro.'], (m, n) => `${m} ml al ${a} % y ${n} ml al ${b} %.`);
        }
    }),
    P('mezclas', [2, 3], () => {
        for (;;) {
            const a = pick([0.5, 0.6, 0.7, 0.75]), b = pick([0.8, 0.9, 0.95]), x = rInt(1, 8) * 10, y = rInt(1, 8) * 10, l = (a * x + b * y) / (x + y);
            if (!esEnt(l * 100)) continue;
            return L('Aleación de oro', `Se funde oro de ley ${dec(a)} con oro de ley ${dec(b)} para fabricar un lingote de ${x + y} g de ley ${dec(l)}. ¿Cuántos gramos se usan de cada uno?`, [`Oro de ley ${dec(a)}`, `Oro de ley ${dec(b)}`], ['g', 'g'],
                [`x + y = ${x + y}`, `${dec(a)}x + ${dec(b)}y = ${dec(l * (x + y))}`], [1, 1, x + y, Math.round(100 * a), Math.round(100 * b), Math.round(100 * l * (x + y))], ['Oro puro = ley · peso.'], (m, n) => `${m} g de ley ${dec(a)} y ${n} g de ley ${dec(b)}.`);
        }
    }),
    P('mezclas', [2, 3], () => {
        for (;;) {
            const a = rInt(1, 4) * 5 + 5, b = rInt(5, 8) * 10, x = rInt(2, 8) * 5, y = rInt(2, 8) * 5, t = (a * x + b * y) / (x + y);
            if (!esEnt(t)) continue;
            return L('Agua fría y caliente', `Se mezcla agua a ${a} °C con agua a ${b} °C y se obtienen ${x + y} litros a ${t} °C. ¿Cuántos litros había de cada una?`, ['Agua fría', 'Agua caliente'], ['L', 'L'],
                [`x + y = ${x + y}`, `${a}x + ${b}y = ${t * (x + y)}`], [1, 1, x + y, a, b, t * (x + y)], [`En la mezcla, masa·temperatura se conserva: ${a}x + ${b}y = ${t}·${x + y}.`], (m, n) => `${m} L de agua fría y ${n} L de agua caliente.`);
        }
    }),

    // ── MÓVILES ──────────────────────────────────────────────────────────────
    P('moviles', [1, 2], () => {
        const v = rInt(6, 10) * 10, w = rInt(11, 14) * 10, t = pick([0.5, 1, 1.5, 2, 2.5, 3]), D = (v + w) * t;
        return L('Encuentro', `Dos coches salen a la vez, uno hacia el otro, desde ciudades separadas ${dec(D)} km. Uno va a ${v} km/h y el otro a ${w} km/h. ¿Cuánto tardan en encontrarse y a qué distancia de la ciudad de la que salió el primero?`, ['Tiempo', 'Distancia'], ['h', 'km'],
            [`y = ${v}x`, `${dec(D)} ${MENOS} y = ${w}x`], [v, -1, 0, w, 1, D], ['x: tiempo en horas; y: distancia recorrida por el primero. El segundo recorre el resto.'], (a, b) => `Se encuentran a las ${a} h, a ${b} km de la primera ciudad.`);
    }),
    P('moviles', [2], () => {
        for (;;) {
            const v = rInt(6, 9) * 10, w = v + rInt(1, 5) * 10, h = pick([0.5, 1, 1.5, 2]), t = (v * h) / (w - v);
            if (!esEnt(t * 2) || t > 6) continue;
            return L('Persecución', `Un camión sale a ${v} km/h. ${h === 0.5 ? 'Media hora' : h === 1 ? 'Una hora' : `${dec(h)} horas`} después sale un coche desde el mismo sitio a ${w} km/h. ¿Cuánto tarda el coche en alcanzarlo y qué distancia ha recorrido?`, ['Tiempo del coche', 'Distancia'], ['h', 'km'],
                [`y = ${w}x`, `y = ${v}(x + ${dec(h)})`], [2 * w, -2, 0, 2 * v, -2, -2 * v * h], [`x: tiempo del coche. El camión lleva circulando x + ${dec(h)} horas.`], (a, b) => `Lo alcanza en ${a} h, tras recorrer ${b} km.`);
        }
    }),
    P('moviles', [2, 3], () => {
        const b = rInt(8, 20), c = rInt(2, 5), t = rInt(2, 4), d1 = (b + c) * t, d2 = (b - c) * t;
        return L('Barco en el río', `En ${t} horas una barca recorre ${d1} km río abajo y, en el mismo tiempo, solo ${d2} km río arriba. Calcula la velocidad de la barca en aguas tranquilas y la de la corriente.`, ['Velocidad de la barca', 'Velocidad de la corriente'], ['km/h', 'km/h'],
            [`${t}(x + y) = ${d1}`, `${t}(x ${MENOS} y) = ${d2}`], [t, t, d1, t, -t, d2], ['A favor de la corriente las velocidades se suman; en contra, se restan.'], (m, n) => `Barca: ${m} km/h; corriente: ${n} km/h.`);
    }),
    P('moviles', [3], () => {
        for (;;) {
            const x = rInt(6, 12) * 10, t = rInt(2, 6), d = x * t, dv = pick([10, 15, 20, 30]), t2 = d / (x + dv), m = (t - t2) * 60;
            if (!esEnt(m) || m % 10 || m < 20) continue;
            return Q('Más deprisa, menos tiempo', `Un tren recorre ${d} km. Si hubiera ido ${dv} km/h más deprisa habría tardado ${m % 60 ? `${dec(m)} minutos` : `${dec(m / 60)} h`} menos. ¿A qué velocidad ha ido y cuánto ha tardado?`, ['Velocidad', 'Tiempo'], ['km/h', 'h'],
                [`xy = ${d}`, `(x + ${dv})(y ${MENOS} ${F(m / 60)}) = ${d}`], [[x, t]],
                [{ t: 'Desarrollamos la segunda y restamos la primera:', m: [`xy ${MENOS} ${F(m / 60)}x + ${dv}y ${MENOS} ${F((dv * m) / 60)} = ${d}`, `${MENOS}${F(m / 60)}x + ${dv}y = ${F((dv * m) / 60)}`] }, { t: 'Sustituimos x = distancia/y y multiplicamos por y:', m: [ec2(dv * 60, -dv * m, -d * m, 'y'), `y = ${t}   (la otra solución es negativa)`] }, { t: 'Hallamos la velocidad:', m: [`x = FRAC(${d},${t}) = ${x}`] }], `Ha ido a ${x} km/h y ha tardado ${t} h.`);
        }
    }),

    // ── PROPORCIONALIDAD INVERSA ─────────────────────────────────────────────
    P('inversa', [1, 2, 3], () => {
        for (;;) {
            const n = rInt(4, 20), k = rInt(1, 5), c = rInt(6, 40), d = (n * c) / (n - k) - c;
            if (!esEnt(d) || d < 1 || d > 25 || n - k < 2) continue;
            const r = (-n * 1 + k); // raíz negativa: −(n − k)
            return Q('Gasto entre amigos', `Un grupo de amigos alquila una casa por ${n * c} €. A última hora ${k === 1 ? 'uno no puede ir' : `${k} no pueden ir`} y cada uno de los demás tiene que pagar ${d} € más. ¿Cuántos eran al principio y cuánto iba a pagar cada uno?`, ['Amigos al principio', 'Pago de cada uno'], ['', '€'],
                [`xy = ${n * c}`, `(x ${MENOS} ${k})(y + ${d}) = ${n * c}`], [[n, c]],
                [{ t: 'Número de amigos y pago son inversamente proporcionales: su producto es constante. Desarrollamos la segunda y restamos la primera:', m: [`xy + ${d}x ${MENOS} ${k}y ${MENOS} ${k * d} = ${n * c}`, `${lin(d, -k * d)} ${MENOS} ${k === 1 ? '' : k}y = 0`] }, { t: 'Sustituimos y = total/x, multiplicamos por x y simplificamos:', m: [ec2(d, -k * d, -k * n * c), raices('x', n, r)] }, { t: 'La solución negativa no sirve. Hallamos y:', m: [`y = FRAC(${n * c},${n}) = ${c}`] }], `Eran ${n} amigos y cada uno iba a pagar ${c} €.`);
        }
    }),
    P('inversa', [2, 3], () => {
        for (;;) {
            const x = rInt(2, 12), y = rInt(3, 15), t = (x * y) / (x + y);
            if (x >= y || !esEnt(t)) continue;
            const s = y - x;
            return Q('Dos grifos', `Dos grifos juntos llenan un depósito en ${t} h. Por separado, el segundo tarda ${s} ${s === 1 ? 'hora' : 'horas'} más que el primero. ¿Cuánto tarda cada uno solo?`, ['Primer grifo', 'Segundo grifo'], ['h', 'h'],
                [`FRAC(1,x) + FRAC(1,y) = FRAC(1,${t})`, `y = x + ${s}`], [[x, y]],
                ['En una hora el primer grifo llena 1/x del depósito y el segundo, 1/y.', { t: 'Sustituimos y en la primera:', m: [`FRAC(1,x) + FRAC(1,x + ${s}) = FRAC(1,${t})`] }, { t: 'Multiplicamos por el m.c.m.:', m: [`${t}(x + ${s}) + ${t === 1 ? '' : t}x = x(x + ${s})`, ec2(1, s - 2 * t, -t * s), raices('x', x, -t * s / x)] }, 'El tiempo no puede ser negativo.'], `El primero tarda ${x} h y el segundo, ${y} h.`);
        }
    }),
    P('inversa', [2, 3], () => {
        const [a, b, x, y] = pick([[2, 3, 6, 4], [3, 2, 12, 6], [4, 5, 12, 15], [2, 4, 4, 8], [3, 6, 6, 12], [5, 2, 10, 15], [2, 6, 8, 12]]);
        // x, y: horas que tarda cada uno; trabajan a y b horas
        const juntos = 1 / x + 1 / y, parte = a / x + b / y;
        return Q('Dos trabajadores', `Dos pintores juntos hacen en una hora ${aTexto(F(juntos))} de un trabajo. Si el primero trabaja ${a} h y el segundo ${b} h, hacen ${parte === 1 ? 'el trabajo completo' : `${aTexto(F(parte))} del trabajo`}. ¿Cuántas horas tardaría cada uno en hacerlo solo?`, ['Primer pintor', 'Segundo pintor'], ['h', 'h'],
            [`FRAC(1,x) + FRAC(1,y) = ${F(juntos)}`, `FRAC(${a},x) + FRAC(${b},y) = ${F(parte)}`], [[x, y]],
            [{ t: 'Cambio de variable: u = 1/x, v = 1/y (parte del trabajo que hace cada uno en una hora):', sis: [`u + v = ${F(juntos)}`, `${a}u + ${b}v = ${F(parte)}`] }, { t: `Multiplicamos la primera por ${a} y la restamos de la segunda:`, m: [`${b - a < 0 ? MENOS : ''}${Math.abs(b - a) === 1 ? '' : Math.abs(b - a)}v = ${F(parte - a * juntos)}   ⇒   v = ${F(1 / y)}`, `u = ${F(juntos)} ${MENOS} ${F(1 / y)} = ${F(1 / x)}`] }, { t: 'Deshacemos el cambio:', m: [`x = ${x}`, `y = ${y}`] }], `El primero tardaría ${x} h y el segundo, ${y} h.`);
    }),
    P('inversa', [2, 3], () => {
        for (;;) {
            const x = rInt(6, 20), y = rInt(5, 25), a = rInt(1, 6), b = rInt(1, 6), c = rInt(1, 5), d = rInt(1, 6);
            // (x + a)(y − b) = xy ; (x − c)(y + d) = xy
            if ((x + a) * (y - b) !== x * y || (x - c) * (y + d) !== x * y || a * d === b * c) continue;
            return Q('Obreros y días', `Un grupo de obreros tarda cierto número de días en hacer una obra. Con ${a} ${a === 1 ? 'obrero' : 'obreros'} más tardarían ${b} ${b === 1 ? 'día' : 'días'} menos; con ${c} menos, tardarían ${d} ${d === 1 ? 'día' : 'días'} más. ¿Cuántos obreros son y cuántos días tardan?`, ['Obreros', 'Días'], ['', 'días'],
                [`(x + ${a})(y ${MENOS} ${b}) = xy`, `(x ${MENOS} ${c})(y + ${d}) = xy`], [[x, y]],
                [{ t: 'Son magnitudes inversamente proporcionales (obreros · días = constante). Al desarrollar se cancela xy:', sis: [fila([-b, a], a * b, V), fila([d, -c], c * d, V)] }, ...pasos2x2([-b, a, a * b, d, -c, c * d], 'reduccion', V, false)], `Son ${x} obreros y tardan ${y} días.`);
        }
    }),
    P('inversa', [1, 2], () => {
        const k = rInt(2, 4), v = rInt(4, 9) * 10, t = rInt(2, 5);
        return L('Dos partes inversamente proporcionales', `Reparte ${v * (k + t)} € en dos partes inversamente proporcionales a ${k} y ${t}.`, [`Parte de ${k}`, `Parte de ${t}`], ['€', '€'],
            [`x + y = ${v * (k + t)}`, `${k}x = ${t}y`], k === t ? [1, 1, v * 2 * k, 1, -1, 0] : [1, 1, v * (k + t), k, -t, 0], ['Inversamente proporcionales: parte · número = constante.'], (a, b) => `Las partes son ${a} € y ${b} €.`);
    }),

    // ── ÁNGULOS Y PERÍMETROS ─────────────────────────────────────────────────
    P('geometria', [1], () => {
        const d = rInt(2, 30) * 2, s = pick([[90, 'complementarios'], [180, 'suplementarios']]);
        return L('Ángulos', `Dos ángulos son ${s[1]} (suman ${s[0]}°) y uno mide ${d}° más que el otro. ¿Cuánto mide cada uno?`, ['Ángulo mayor', 'Ángulo menor'], ['°', '°'],
            [`x + y = ${s[0]}`, `x ${MENOS} y = ${d}`], [1, 1, s[0], 1, -1, d], ['x: ángulo mayor; y: ángulo menor.'], (a, b) => `Miden ${a}° y ${b}°.`);
    }),
    P('geometria', [1], () => {
        const y = rInt(4, 15), d = rInt(2, 12), x = y + d;
        return L('Perímetro de un rectángulo', `El perímetro de un rectángulo es ${2 * (x + y)} cm y su base mide ${d} cm más que su altura. Calcula sus dimensiones.`, ['Base', 'Altura'], ['cm', 'cm'],
            [`2x + 2y = ${2 * (x + y)}`, `x = y + ${d}`], [2, 2, 2 * (x + y), 1, -1, d], ['x: base; y: altura.'], (a, b) => `La base mide ${a} cm y la altura, ${b} cm.`);
    }),
    P('geometria', [1, 2], () => {
        const y = rInt(4, 14), x = y + rInt(2, 9), dif = pick([['más', 1], ['menos', -1]]);
        const a = dif[1] > 0 ? x : y, b = dif[1] > 0 ? y : x;
        if (2 * a <= b) return null;
        return L('Triángulo isósceles', `El perímetro de un triángulo isósceles es ${2 * a + b} cm. Cada uno de los lados iguales mide ${x - y} cm ${dif[0]} que el desigual. ¿Cuánto miden los lados?`, ['Lados iguales', 'Lado desigual'], ['cm', 'cm'],
            [`2x + y = ${2 * a + b}`, `x = y ${dif[1] > 0 ? '+' : MENOS} ${x - y}`], [2, 1, 2 * a + b, 1, -1, dif[1] * (x - y)], ['x: cada lado igual; y: el lado desigual.'], (m, n) => `Los lados iguales miden ${m} cm y el desigual, ${n} cm.`);
    }),
    P('geometria', [2], () => {
        const b = rInt(3, 10), k = rInt(2, 3), B = k * b, h = rInt(2, 6) * 2;
        return L('Bases de un trapecio', `El área de un trapecio de ${h} cm de altura es ${((B + b) * h) / 2} cm² y su base mayor es ${VECES[k]} de la menor. Calcula las dos bases.`, ['Base mayor', 'Base menor'], ['cm', 'cm'],
            [`FRAC((x + y)·${h},2) = ${((B + b) * h) / 2}`, `x = ${k}y`], [h, h, (B + b) * h, 1, -k, 0], ['Área del trapecio = (B + b)·h/2.'], (m, n) => `Las bases miden ${m} cm y ${n} cm.`);
    }),
    P('geometria', [2, 3], () => {
        const x = rInt(5, 14), y = rInt(3, x - 1), a = rInt(1, 4), b = rInt(1, 4);
        const d1 = a * y + b * x + a * b;
        return L('Al cambiar las dimensiones', `El perímetro de un rectángulo es ${2 * (x + y)} cm. Si se aumenta la base ${a} cm y la altura ${b} cm, su área aumenta ${d1} cm². ¿Cuáles son sus dimensiones?`, ['Base', 'Altura'], ['cm', 'cm'],
            [`2x + 2y = ${2 * (x + y)}`, `(x + ${a})(y + ${b}) = xy + ${d1}`], a === b ? [2, 2, 2 * (x + y), b, -a, b * x - a * y] : [2, 2, 2 * (x + y), b, a, d1 - a * b],
            ['Al desarrollar el producto, los términos xy se cancelan y queda una ecuación lineal.'], (m, n) => `Mide ${m} cm de base y ${n} cm de altura.`);
    }),

    // ── ÁREAS ────────────────────────────────────────────────────────────────
    P('areas', [1, 2], () => {
        const y = rInt(3, 12), x = y + rInt(1, 10);
        return Q('Área y perímetro', `Un rectángulo tiene ${2 * (x + y)} m de perímetro y ${x * y} m² de área. ¿Cuánto miden la base y la altura? (base > altura)`, ['Base', 'Altura'], ['m', 'm'],
            [`2x + 2y = ${2 * (x + y)}`, `xy = ${x * y}`], [[x, y]], [{ t: 'Simplificamos la primera y despejamos:', m: [`y = ${x + y} ${MENOS} x`] }, { t: 'Sustituimos en la segunda:', m: [`x(${x + y} ${MENOS} x) = ${x * y}`, ec2(1, -(x + y), x * y), raices('x', x, y)] }, 'Como la base es el lado mayor, nos quedamos con la primera.'], `Mide ${x} m de base y ${y} m de altura.`);
    }),
    P('areas', [1, 2], () => {
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29]]);
        return Q('Catetos', `La hipotenusa de un triángulo rectángulo mide ${c} cm y un cateto mide ${b - a} cm más que el otro. Calcula los catetos.`, ['Cateto mayor', 'Cateto menor'], ['cm', 'cm'],
            [`x² + y² = ${c * c}`, `x = y + ${b - a}`], [[b, a]], [{ t: 'Es el teorema de Pitágoras. Sustituimos x:', m: [`(y + ${b - a})² + y² = ${c * c}`, ec2(2, 2 * (b - a), (b - a) ** 2 - c * c, 'y'), raices('y', a, -b)] }, 'Una longitud no puede ser negativa.'], `Los catetos miden ${b} cm y ${a} cm.`);
    }),
    P('areas', [2], () => {
        const y = rInt(3, 9), x = y + rInt(1, 7), d = x * x - y * y;
        return Q('Dos cuadrados', `Las áreas de dos cuadrados se diferencian en ${d} cm² y sus perímetros, en ${4 * (x - y)} cm. ¿Cuánto miden sus lados?`, ['Lado mayor', 'Lado menor'], ['cm', 'cm'],
            [`x² ${MENOS} y² = ${d}`, `4x ${MENOS} 4y = ${4 * (x - y)}`], [[x, y]], [{ t: 'De la segunda, x − y. Factorizamos la primera:', m: [`(x + y)(x ${MENOS} y) = ${d}`, `(x + y)·${x - y} = ${d}   ⇒   x + y = ${x + y}`] }, ...pasos2x2([1, 1, x + y, 1, -1, x - y], 'reduccion', V, false)], `Los lados miden ${x} cm y ${y} cm.`);
    }),
    P('areas', [2, 3], () => {
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]);
        return Q('Rectángulo con su diagonal', `La diagonal de un rectángulo mide ${c} cm y su perímetro, ${2 * (a + b)} cm. Calcula la base y la altura (base > altura).`, ['Base', 'Altura'], ['cm', 'cm'],
            [`x² + y² = ${c * c}`, `2x + 2y = ${2 * (a + b)}`], [[b, a]], [{ t: 'Despejamos en la segunda y sustituimos:', m: [`y = ${a + b} ${MENOS} x`, `x² + (${a + b} ${MENOS} x)² = ${c * c}`, ec2(2, -2 * (a + b), (a + b) ** 2 - c * c), raices('x', b, a)] }], `Mide ${b} cm × ${a} cm.`);
    }),
    P('areas', [2, 3], () => {
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]);
        return Q('Rombo', `El lado de un rombo mide ${c} cm y su área es ${2 * a * b} cm². Calcula sus diagonales.`, ['Diagonal mayor', 'Diagonal menor'], ['cm', 'cm'],
            [`FRAC(xy,2) = ${2 * a * b}`, `FRAC(x²,4) + FRAC(y²,4) = ${c * c}`], [[2 * b, 2 * a]],
            ['Las mitades de las diagonales y el lado forman un triángulo rectángulo: (x/2)² + (y/2)² = lado².', { t: 'Quitamos denominadores:', m: [`xy = ${4 * a * b}`, `x² + y² = ${4 * c * c}`] }, { t: 'Cuadrado de la suma y de la diferencia:', m: [`(x + y)² = ${4 * c * c} + 2·${4 * a * b} = ${4 * (a + b) ** 2}   ⇒   x + y = ${2 * (a + b)}`, `(x ${MENOS} y)² = ${4 * c * c} ${MENOS} 2·${4 * a * b} = ${4 * (b - a) ** 2}   ⇒   x ${MENOS} y = ${2 * (b - a)}`] }, ...pasos2x2([1, 1, 2 * (a + b), 1, -1, 2 * (b - a)], 'reduccion', V, false)], `Las diagonales miden ${2 * b} cm y ${2 * a} cm.`);
    }),
    P('areas', [3], () => {
        const R = rInt(4, 10), r = rInt(1, R - 2), d = R * R - r * r;
        return Q('Corona circular', `El área de una corona circular es ${d}π cm² y los radios de las dos circunferencias suman ${R + r} cm. ¿Cuánto miden los radios?`, ['Radio mayor', 'Radio menor'], ['cm', 'cm'],
            [`πx² ${MENOS} πy² = ${d}π`, `x + y = ${R + r}`], [[R, r]], [{ t: 'Dividimos entre π y factorizamos:', m: [`(x + y)(x ${MENOS} y) = ${d}`, `${R + r}·(x ${MENOS} y) = ${d}   ⇒   x ${MENOS} y = ${R - r}`] }, ...pasos2x2([1, 1, R + r, 1, -1, R - r], 'reduccion', V, false)], `Los radios miden ${R} cm y ${r} cm.`);
    }),
    P('areas', [3], () => {
        for (;;) {
            const x = rInt(6, 20), y = rInt(4, 16), a = rInt(1, 4), n = (x + 2 * a) * (y + 2 * a) - x * y;
            if (x <= y) continue;
            return Q('Jardín con camino', `Un jardín rectangular de ${x * y} m² está rodeado por un camino de ${a} m de ancho. El camino ocupa ${n} m². ¿Qué dimensiones tiene el jardín? (largo > ancho)`, ['Largo', 'Ancho'], ['m', 'm'],
                [`xy = ${x * y}`, `(x + ${2 * a})(y + ${2 * a}) = ${x * y + n}`], [[x, y]], [{ t: 'Desarrollamos la segunda y sustituimos xy:', m: [`xy + ${2 * a}x + ${2 * a}y + ${4 * a * a} = ${x * y + n}`, `x + y = ${x + y}`] }, { t: 'Con suma y producto:', m: [ec2(1, -(x + y), x * y), raices('x', x, y)] }], `El jardín mide ${x} m × ${y} m.`);
        }
    }),

    // ── VOLÚMENES ────────────────────────────────────────────────────────────
    P('volumenes', [1, 2], () => {
        const y = rInt(3, 9), x = y + rInt(1, 6), h = rInt(2, 10);
        return Q('Caja', `Una caja de ${h} cm de altura tiene ${x * y * h} cm³ de volumen. El perímetro de su base es ${2 * (x + y)} cm. Calcula el largo y el ancho (largo > ancho).`, ['Largo', 'Ancho'], ['cm', 'cm'],
            [`xy·${h} = ${x * y * h}`, `2x + 2y = ${2 * (x + y)}`], [[x, y]], [{ t: 'Simplificamos las dos:', m: [`xy = ${x * y}`, `x + y = ${x + y}`] }, { t: 'Despejamos y, y sustituimos:', m: [`x(${x + y} ${MENOS} x) = ${x * y}`, ec2(1, -(x + y), x * y), raices('x', x, y)] }], `Mide ${x} cm de largo y ${y} cm de ancho.`);
    }),
    P('volumenes', [2], () => {
        const r = rInt(2, 8), h = rInt(3, 12);
        return Q('Cilindro', `El volumen de un cilindro es ${r * r * h}π cm³ y su área lateral, ${2 * r * h}π cm². Calcula el radio y la altura.`, ['Radio', 'Altura'], ['cm', 'cm'],
            [`πx²y = ${r * r * h}π`, `2πxy = ${2 * r * h}π`], [[r, h]], ['Volumen = πr²h; área lateral = 2πrh. Llamamos x al radio e y a la altura.', { t: 'Dividimos la primera ecuación entre la segunda:', m: [`FRAC(πx²y,2πxy) = FRAC(${r * r * h},${2 * r * h})`, `FRAC(x,2) = ${F(r / 2)}   ⇒   x = ${r}`] }, { t: 'Sustituimos en la segunda:', m: [`2·${r}·y = ${2 * r * h}   ⇒   y = ${h}`] }], `El radio mide ${r} cm y la altura, ${h} cm.`);
    }),
    P('volumenes', [2, 3], () => {
        const a = rInt(2, 9), h = rInt(3, 12);
        return Q('Prisma de base cuadrada', `Un prisma recto de base cuadrada tiene ${a * a * h} cm³ de volumen y ${4 * a * h} cm² de área lateral. ¿Cuánto miden la arista de la base y la altura?`, ['Arista de la base', 'Altura'], ['cm', 'cm'],
            [`x²y = ${a * a * h}`, `4xy = ${4 * a * h}`], [[a, h]], [{ t: 'Dividimos la primera entre la segunda:', m: [`FRAC(x²y,4xy) = FRAC(${a * a * h},${4 * a * h})`, `FRAC(x,4) = ${F(a / 4)}   ⇒   x = ${a}`] }, { t: 'Sustituimos:', m: [`4·${a}·y = ${4 * a * h}   ⇒   y = ${h}`] }], `La arista mide ${a} cm y la altura, ${h} cm.`);
    }),
    P('volumenes', [3], () => {
        const y = rInt(1, 5), x = y + rInt(1, 4), s = x + y, d = x ** 3 + y ** 3;
        return Q('Dos cubos', `Las aristas de dos cubos suman ${s} cm y sus volúmenes, ${d} cm³. ¿Cuánto mide cada arista?`, ['Arista mayor', 'Arista menor'], ['cm', 'cm'],
            [`x + y = ${s}`, `x³ + y³ = ${d}`], [[x, y]], [{ t: 'Usamos (x + y)³ = x³ + y³ + 3xy(x + y):', m: [`${s ** 3} = ${d} + 3xy·${s}`, `xy = FRAC(${s ** 3 - d},${3 * s}) = ${x * y}`] }, { t: 'Con suma y producto:', m: [ec2(1, -s, x * y), raices('x', x, y)] }], `Las aristas miden ${x} cm e ${y} cm.`.replace(' e ', ' y '));
    }),
    P('volumenes', [3], () => {
        const [r, h, g] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]);
        return Q('Cono', `La generatriz de un cono mide ${g} cm y su altura es ${h - r} cm mayor que el radio. Calcula el radio y la altura.`, ['Radio', 'Altura'], ['cm', 'cm'],
            [`x² + y² = ${g * g}`, `y = x + ${h - r}`], [[r, h]], ['El radio, la altura y la generatriz forman un triángulo rectángulo.', { t: 'Sustituimos:', m: [`x² + (x + ${h - r})² = ${g * g}`, ec2(2, 2 * (h - r), (h - r) ** 2 - g * g), raices('x', r, -h)] }], `El radio mide ${r} cm y la altura, ${h} cm (volumen: ${dec((r * r * h) / 3)}π cm³).`);
    }),

    // ── FÍSICA ───────────────────────────────────────────────────────────────
    P('fisica', [1, 2], () => {
        const v0 = rInt(2, 15), a = rInt(1, 5), t1 = rInt(2, 4), t2 = t1 + rInt(2, 5);
        return L('M.R.U.A.: velocidad y tiempo', `Un móvil con aceleración constante lleva ${v0 + a * t1} m/s a los ${t1} s y ${v0 + a * t2} m/s a los ${t2} s. Calcula su velocidad inicial y su aceleración (v = v₀ + a·t).`, ['Velocidad inicial', 'Aceleración'], ['m/s', 'm/s²'],
            [`x + ${t1}y = ${v0 + a * t1}`, `x + ${t2}y = ${v0 + a * t2}`], [1, t1, v0 + a * t1, 1, t2, v0 + a * t2], ['x: velocidad inicial; y: aceleración. Sustituimos los datos en v = v₀ + a·t.'], (m, n) => `v₀ = ${m} m/s y a = ${n} m/s².`);
    }),
    P('fisica', [2, 3], () => {
        const v0 = rInt(1, 10), a = rInt(1, 4) * 2, t1 = rInt(1, 3), t2 = t1 + rInt(1, 4), e = (t) => v0 * t + (a * t * t) / 2;
        return L('M.R.U.A.: espacio y tiempo', `Un móvil parte con cierta velocidad y aceleración constante. A ${t1 === 1 ? 'l segundo' : `los ${t1} s`} ha recorrido ${e(t1)} m y a los ${t2} s, ${e(t2)} m. Calcula la velocidad inicial y la aceleración (e = v₀t + ½at²).`.replace('A l segundo', 'Al primer segundo'), ['Velocidad inicial', 'Aceleración'], ['m/s', 'm/s²'],
            [`${t1 === 1 ? '' : t1}x + ${F((t1 * t1) / 2)}y = ${e(t1)}`.replace('+ 1y', '+ y'), `${t2}x + ${F((t2 * t2) / 2)}y = ${e(t2)}`], [2 * t1, t1 * t1, 2 * e(t1), 2 * t2, t2 * t2, 2 * e(t2)], ['x: velocidad inicial; y: aceleración. Sustituimos los datos en e = v₀t + ½at².'], (m, n) => `v₀ = ${m} m/s y a = ${n} m/s².`);
    }),
    P('fisica', [1, 2], () => {
        const k = rInt(2, 9), l0 = rInt(10, 30), p1 = rInt(1, 4), p2 = p1 + rInt(2, 5);
        return L('Muelle (ley de Hooke)', `Un muelle mide ${l0 + k * p1} cm cuando se cuelga un peso de ${p1} N y ${l0 + k * p2} cm cuando se cuelgan ${p2} N. ¿Cuánto mide sin carga y cuánto se alarga por cada newton?`, ['Longitud sin carga', 'Alargamiento por newton'], ['cm', 'cm/N'],
            [`x + ${p1 === 1 ? '' : p1}y = ${l0 + k * p1}`, `x + ${p2}y = ${l0 + k * p2}`], [1, p1, l0 + k * p1, 1, p2, l0 + k * p2], ['El alargamiento es proporcional a la fuerza: longitud = longitud inicial + alargamiento por newton · peso.'], (m, n) => `Sin carga mide ${m} cm y se alarga ${n} cm por newton.`);
    }),
    P('fisica', [2], () => {
        const g = rInt(1, 5), p = rInt(1, 5) * 10, q = p * g;
        return L('Palanca', `Dos personas sostienen una barra por sus extremos. Entre las dos soportan ${p + q} N y la carga está ${g === 1 ? 'justo en el centro' : `${g} veces más lejos de la primera que de la segunda`}. ¿Qué fuerza hace cada una?`, ['Primera persona', 'Segunda persona'], ['N', 'N'],
            [`x + y = ${p + q}`, `${g === 1 ? '' : g}x = y`], [1, 1, p + q, g, -1, 0], [`Equilibrio de fuerzas y de momentos respecto a la carga: x·${g === 1 ? '' : `${g}`}d = y·d.`], (a, b) => `Fuerzas: ${a} N y ${b} N.`);
    }),
    P('fisica', [2, 3], () => {
        const [r1, r2] = pick([[3, 6], [4, 12], [6, 12], [10, 15], [20, 30], [5, 20], [12, 24], [10, 40]]);
        const par_ = (r1 * r2) / (r1 + r2);
        return Q('Resistencias en serie y en paralelo', `Dos resistencias conectadas en serie equivalen a ${r1 + r2} Ω y, en paralelo, a ${dec(par_)} Ω. ¿Cuánto vale cada una?`, ['Resistencia mayor', 'Resistencia menor'], ['Ω', 'Ω'],
            [`x + y = ${r1 + r2}`, `FRAC(1,x) + FRAC(1,y) = FRAC(1,${par_})`], [[r2, r1]], ['En serie: R = R₁ + R₂. En paralelo: 1/R = 1/R₁ + 1/R₂.', { t: 'Sumamos las fracciones y sustituimos la suma:', m: [`FRAC(x + y,xy) = FRAC(1,${par_})`, `xy = ${par_}·${r1 + r2} = ${r1 * r2}`] }, { t: 'Con suma y producto:', m: [ec2(1, -(r1 + r2), r1 * r2), raices('x', r2, r1)] }], `Las resistencias son de ${r2} Ω y ${r1} Ω.`);
    }),
    P('fisica', [3], () => {
        const R1 = rInt(1, 6), R2 = rInt(1, 6), R3 = rInt(1, 5), x = rInt(1, 4), y = rInt(1, 4), e1 = R1 * x + R3 * (x + y), e2 = R2 * y + R3 * (x + y);
        return L('Leyes de Kirchhoff', `En un circuito de dos mallas, la pila de ${e1} V está en serie con una resistencia de ${R1} Ω y la de ${e2} V con una de ${R2} Ω. Las dos corrientes, x e y, se suman en la rama común, de ${R3} Ω. Calcula las intensidades x e y.`, ['Intensidad x', 'Intensidad y'], ['A', 'A'],
            [`${R1 === 1 ? '' : R1}x + ${R3 === 1 ? '' : R3}(x + y) = ${e1}`, `${R2 === 1 ? '' : R2}y + ${R3 === 1 ? '' : R3}(x + y) = ${e2}`], [R1 + R3, R3, e1, R3, R2 + R3, e2], ['En cada malla, la fuerza electromotriz es la suma de las caídas de tensión (V = I·R).'], (m, n) => `Las intensidades son x = ${m} A e y = ${n} A.`);
    }),
    P('fisica', [3], () => {
        for (;;) {
            const m1 = rInt(1, 5), m2 = rInt(1, 5), u1 = rInt(2, 10), u2 = -rInt(0, 6), M = m1 + m2;
            const v1 = ((m1 - m2) * u1 + 2 * m2 * u2) / M, v2 = ((m2 - m1) * u2 + 2 * m1 * u1) / M;
            if (!esEnt(v1) || !esEnt(v2) || m1 === m2) continue;
            return L('Choque elástico', `Una bola de ${m1} kg que va a ${u1} m/s choca frontalmente con otra de ${m2} kg ${u2 ? `que viene en sentido contrario a ${-u2} m/s` : 'en reposo'}. El choque es elástico. Calcula las velocidades después del choque (positivas en el sentido de la primera).`, ['Velocidad de la primera', 'Velocidad de la segunda'], ['m/s', 'm/s'],
                [`${m1 === 1 ? '' : m1}x + ${m2 === 1 ? '' : m2}y = ${F(m1 * u1 + m2 * u2)}`, `y ${MENOS} x = ${u1 - u2}`], [m1, m2, m1 * u1 + m2 * u2, -1, 1, u1 - u2], ['Se conserva la cantidad de movimiento: m₁v₁ + m₂v₂ = constante.', 'En un choque elástico la velocidad relativa cambia de sentido: v₂′ − v₁′ = v₁ − v₂.'], (a, b) => `Después del choque: ${a} m/s y ${b} m/s.`);
        }
    }),
    P('fisica', [3], () => {
        const g = 10, m1 = rInt(2, 8), a = pick([2, 2.5, 4, 5, 1, 6]), m2 = m1 * (g + a) / (g - a);
        if (!esEnt(m2)) return null;
        return L('Máquina de Atwood', `De los extremos de una cuerda que pasa por una polea sin rozamiento cuelgan dos masas de ${m2} kg y ${m1} kg. Calcula la aceleración del sistema y la tensión de la cuerda (g = 10 m/s²).`, ['Aceleración', 'Tensión'], ['m/s²', 'N'],
            [`${m2 * g} ${MENOS} y = ${m2 === 1 ? '' : m2}x`, `y ${MENOS} ${m1 * g} = ${m1 === 1 ? '' : m1}x`], [m2, 1, m2 * g, m1, -1, -m1 * g], ['Segunda ley de Newton en cada masa: P₂ − T = m₂·a y T − P₁ = m₁·a.'], (p, q) => `a = ${p} m/s² y T = ${q} N.`);
    }),
    P('fisica', [2], () => {
        const d1 = pick([2, 3, 4, 5]), d2 = pick([6, 8, 9, 10]), x = rInt(2, 12) * 5, y = rInt(1, 8) * 5;
        return L('Densidades', `Una pieza de ${d1 * x + d2 * y} g y ${x + y} cm³ está hecha con dos materiales de densidades ${d1} g/cm³ y ${d2} g/cm³. ¿Qué volumen hay de cada uno?`, [`Material de ${d1} g/cm³`, `Material de ${d2} g/cm³`], ['cm³', 'cm³'],
            [`x + y = ${x + y}`, `${d1}x + ${d2}y = ${d1 * x + d2 * y}`], [1, 1, x + y, d1, d2, d1 * x + d2 * y], ['masa = densidad · volumen.'], (a, b) => `${a} cm³ del primero y ${b} cm³ del segundo.`);
    }),
    P('fisica', [3], () => {
        const m = rInt(1, 5) * 2, v = rInt(2, 9), p = m * v, ec = (m * v * v) / 2;
        return Q('Energía y cantidad de movimiento', `Un cuerpo tiene una cantidad de movimiento de ${p} kg·m/s y una energía cinética de ${ec} J. Calcula su masa y su velocidad (p = m·v, Ec = ½mv²).`, ['Masa', 'Velocidad'], ['kg', 'm/s'],
            [`xy = ${p}`, `FRAC(1,2)xy² = ${ec}`], [[m, v]], [{ t: 'Dividimos la segunda ecuación entre la primera:', m: [`FRAC(y,2) = FRAC(${ec},${p}) = ${F(v / 2)}`, `y = ${v}`] }, { t: 'Sustituimos en la primera:', m: [`x·${v} = ${p}   ⇒   x = ${m}`] }], `La masa es ${m} kg y la velocidad, ${v} m/s.`);
    }),
    P('fisica', [3], () => {
        const V0 = rInt(2, 6) * 10, t = V0 / 10, h = (V0 * V0) / 20;
        const k = rInt(1, t - 1), y = V0 * k - 5 * k * k, v = V0 - 10 * k;
        return Q('Lanzamiento vertical', `Se lanza una pelota hacia arriba a ${V0} m/s. ¿En qué instante, mientras sube, está a ${y} m de altura y qué velocidad lleva? (g = 10 m/s²)`, ['Tiempo', 'Velocidad'], ['s', 'm/s'],
            [`y = ${V0} ${MENOS} 10x`, `${V0}x ${MENOS} 5x² = ${y}`], [[k, v]], ['x: tiempo; y: velocidad. v = v₀ − gt; altura = v₀t − ½gt².', { t: 'La segunda solo tiene una incógnita:', m: [ec2(5, -V0, y), raices('x', k, 2 * t - k)] }, 'Mientras sube, el tiempo es el menor de los dos.', { t: 'Sustituimos en la primera:', m: [`y = ${V0} ${MENOS} 10·${k} = ${v}`] }], `A los ${k} s, con ${v} m/s (la altura máxima será ${h} m).`);
    }),

    // ── QUÍMICA ──────────────────────────────────────────────────────────────
    P('quimica', [1, 2], () => {
        const [f1, f2, a1, b1, a2, b2, e1, e2, A, B] = pick([['CO', 'CO₂', 1, 1, 1, 2, 'C', 'O', 12, 16], ['NO', 'NO₂', 1, 1, 1, 2, 'N', 'O', 14, 16], ['SO₂', 'SO₃', 1, 2, 1, 3, 'S', 'O', 32, 16], ['CH₄', 'C₂H₆', 1, 4, 2, 6, 'C', 'H', 12, 1], ['FeO', 'Fe₂O₃', 1, 1, 2, 3, 'Fe', 'O', 56, 16]]);
        const M1 = a1 * A + b1 * B, M2 = a2 * A + b2 * B;
        const ns = (k) => (k === 1 ? '' : k);
        return L('Masas atómicas', `La masa molecular del ${f1} es ${M1} u y la del ${f2}, ${M2} u. Calcula las masas atómicas del ${e1} y del ${e2}.`, [`Masa de ${e1}`, `Masa de ${e2}`], ['u', 'u'],
            [`${ns(a1)}x + ${ns(b1)}y = ${M1}`, `${ns(a2)}x + ${ns(b2)}y = ${M2}`], [a1, b1, M1, a2, b2, M2], ['La masa molecular es la suma de las masas de sus átomos.'], (m, n) => `${e1}: ${m} u; ${e2}: ${n} u.`);
    }),
    P('quimica', [2, 3], () => {
        const [c1, c2, M1, M2] = pick([['CO', 'CO₂', 28, 44], ['SO₂', 'SO₃', 64, 80], ['NO', 'NO₂', 30, 46]]);
        const x = rInt(1, 9), y = rInt(1, 9);
        return L('Moles en una mezcla', `Una mezcla de ${c1} (${M1} g/mol) y ${c2} (${M2} g/mol) tiene ${x + y} moles y pesa ${M1 * x + M2 * y} g. ¿Cuántos moles hay de cada gas?`, [`Moles de ${c1}`, `Moles de ${c2}`], ['mol', 'mol'],
            [`x + y = ${x + y}`, `${M1}x + ${M2}y = ${M1 * x + M2 * y}`], [1, 1, x + y, M1, M2, M1 * x + M2 * y], ['masa = moles · masa molar.'], (a, b) => `${a} mol de ${c1} y ${b} mol de ${c2}.`);
    }),
    P('quimica', [2, 3], () => {
        const [el, i, j, m] = pick([['cloro', 35, 37, 35.5], ['cobre', 63, 65, 63.5], ['boro', 10, 11, 10.8], ['galio', 69, 71, 69.8], ['plata', 107, 109, 107.96]]);
        return L('Isótopos', `El ${el === 'plata' ? 'elemento plata' : el} natural es una mezcla de dos isótopos, de masas ${i} u y ${j} u, y su masa atómica es ${dec(m)} u. ¿Qué porcentaje hay de cada uno?`, [`Isótopo de ${i} u`, `Isótopo de ${j} u`], ['%', '%'],
            [`x + y = 100`, `${i}x + ${j}y = ${dec(m * 100)}`], [1, 1, 100, i, j, Math.round(m * 100)], ['La masa atómica es la media ponderada de las masas de los isótopos.'], (a, b) => `${a} % y ${b} %.`);
    }),
    P('quimica', [1, 2, 3], () => {
        for (;;) {
            const a = rInt(1, 4) * 5, b = rInt(5, 9) * 10, x = rInt(1, 9) * 20, y = rInt(1, 9) * 20, c = (a * x + b * y) / (x + y);
            if (!esEnt(c)) continue;
            return L('Disoluciones', `¿Qué masas de dos disoluciones de ácido, al ${a} % y al ${b} %, hay que mezclar para preparar ${x + y} g al ${c} %?`, [`Disolución al ${a} %`, `Disolución al ${b} %`], ['g', 'g'],
                [`x + y = ${x + y}`, `${dec(a / 100)}x + ${dec(b / 100)}y = ${dec((c * (x + y)) / 100)}`], [1, 1, x + y, a, b, c * (x + y)], ['La segunda ecuación cuenta los gramos de ácido puro.'], (m, n) => `${m} g de la primera y ${n} g de la segunda.`);
        }
    }),

    // ── ECONOMÍA ─────────────────────────────────────────────────────────────
    P('economia', [1, 2], () => {
        const p = rInt(3, 20), a = rInt(2, 6), b = rInt(1, 5), q = a * p + rInt(-10, 20), c = q - a * p, d = q + b * p;
        if (q < 5) return null;
        return L('Oferta y demanda', `La oferta de un producto es q = ${aTexto(lin(a, c, 'p'))} y la demanda, q = ${d} − ${b === 1 ? '' : b}p (p: precio en €; q: unidades). Calcula el precio y la cantidad de equilibrio.`, ['Precio', 'Cantidad'], ['€', 'uds.'],
            [`y = ${lin(a, c)}`, `y = ${d} ${MENOS} ${b === 1 ? '' : b}x`], [-a, 1, c, b, 1, d], ['En el equilibrio la oferta es igual a la demanda. x: precio; y: cantidad.'], (m, n) => `El equilibrio está en ${m} € y ${n} unidades.`);
    }),
    P('economia', [2], () => {
        const x = rInt(2, 12) * 500, y = rInt(2, 12) * 500, [p, q] = pick([[2, 3], [1, 4], [2, 5], [3, 4], [3, 5]]), b = (p * x + q * y) / 100;
        return L('Dos inversiones', `Se invierten ${x + y} € en dos fondos: uno da el ${p} % anual y el otro, el ${q} %. Al cabo de un año se han ganado ${E(b)}. ¿Cuánto se invirtió en cada uno?`, [`Fondo al ${p} %`, `Fondo al ${q} %`], ['€', '€'],
            [`x + y = ${x + y}`, `${dec(p / 100)}x + ${dec(q / 100)}y = ${dec(b, 2)}`], [1, 1, x + y, p, q, Math.round(100 * b)], ['Interés de un año = capital · tanto por ciento / 100.'], (m, n) => `${m} € al ${p} % y ${n} € al ${q} %.`);
    }),
    P('economia', [1, 2], () => {
        const fa = rInt(5, 20), ca = rInt(2, 6), k = rInt(5, 20), cb = ca + rInt(1, 4), fb = fa - (cb - ca) * k;
        const f2 = fb + 100; // cuota de la segunda
        return L('Dos tarifas', `Un gimnasio cobra ${fa + 100} € de matrícula y ${ca} € por clase; otro, ${f2} € de matrícula y ${cb} € por clase. ¿Con cuántas clases cuestan lo mismo y cuánto se paga?`, ['Clases', 'Coste'], ['', '€'],
            [`y = ${ca}x + ${fa + 100}`, `y = ${cb}x ${f2 < 0 ? MENOS : '+'} ${Math.abs(f2)}`], [-ca, 1, fa + 100, -cb, 1, f2], ['x: número de clases; y: coste total.'], (m, n) => `Con ${m} clases, los dos cuestan ${n} €.`);
    }),
    P('economia', [3], () => {
        for (;;) {
            const x = rInt(10, 60), y = rInt(4, 20), k = rInt(2, 15), d = rInt(1, 6);
            if ((x + k) * (y - d) !== x * y) continue;
            return Q('Precio y ventas', `Con ${x * y} € de ingresos, una tienda ha vendido cierto número de camisetas. Si bajara el precio ${d} €, tendría que vender ${k} más para ingresar lo mismo. ¿Cuántas ha vendido y a qué precio?`, ['Camisetas', 'Precio'], ['', '€'],
                [`xy = ${x * y}`, `(x + ${k})(y ${MENOS} ${d}) = ${x * y}`], [[x, y]], [{ t: 'Desarrollamos la segunda y restamos la primera:', m: [`${MENOS}${d === 1 ? '' : d}x + ${k}y = ${k * d}`] }, { t: 'Sustituimos x = ingresos/y y multiplicamos por y:', m: [ec2(k, -k * d, -d * x * y, 'y'), raices('y', y, d - y)] }, { t: 'La negativa no sirve:', m: [`x = FRAC(${x * y},${y}) = ${x}`] }], `Ha vendido ${x} camisetas a ${y} €.`);
        }
    }),

    // ── TRES INCÓGNITAS ──────────────────────────────────────────────────────
    ...[
        () => { const s = [rInt(2, 6), rInt(1, 5), rInt(2, 7)], [a, b] = [[2, 1, 1], [1, 3, 2]]; return { titulo: 'Tres productos', s, inc: ['Precio de la camiseta', 'Precio de la gorra', 'Precio del póster'], uni: ['€', '€', '€'], M: [[1, 1, 1], a, b], esc: 5, e: (c) => `En la tienda de un concierto, una camiseta, una gorra y un póster cuestan ${c[0]} €. Dos camisetas, una gorra y un póster, ${c[1]} €. Una camiseta, tres gorras y dos pósteres, ${c[2]} €. ¿Cuánto vale cada cosa?` }; },
        () => { const z = rInt(4, 12), y = z + rInt(2, 5), x = rInt(30, 44); return { titulo: 'Tres edades', s: [x, y, z], inc: ['Edad de la madre', 'Edad del hijo mayor', 'Edad del hijo menor'], uni: ['años', 'años', 'años'], M: [[1, 1, 1], [0, 1, -1], [1, -1, -1]], e: (c) => `Las edades de una madre y sus dos hijos suman ${c[0]} años. Los hijos se llevan ${c[1]} años y la edad de la madre supera en ${c[2]} a la suma de las de sus hijos. ¿Qué edad tiene cada persona?` }; },
        () => { const z = rInt(2, 6) * 10, y = z + rInt(1, 4) * 5, x = 180 - y - z; return { titulo: 'Ángulos de un triángulo', s: [x, y, z], inc: ['Ángulo x', 'Ángulo y', 'Ángulo z'], uni: ['°', '°', '°'], M: [[1, 1, 1], [0, 1, -1], [1, -1, 1]], e: (c) => `Los ángulos de un triángulo son x, y, z. El ángulo y mide ${c[1]}° más que z, y la suma de x y z ${c[2] >= 0 ? `supera en ${c[2]}° a` : `es ${-c[2]}° menor que`} y. Calcula los tres.` }; },
        () => { const s = [rInt(2, 9), rInt(2, 9), rInt(2, 9)]; return { titulo: 'Monedas', s, inc: ['Monedas de 2 €', 'Monedas de 1 €', 'Monedas de 0,50 €'], uni: ['', '', ''], M: [[1, 1, 1], [4, 2, 1], [1, -1, 0]], e: (c) => `Una hucha tiene ${c[0]} monedas de 2 €, 1 € y 0,50 € que suman ${dec(c[1] / 2, 2)} €. La diferencia entre las de 2 € y las de 1 € (de 2 € menos de 1 €) es ${dec(c[2])}. ¿Cuántas hay de cada clase?` }; },
        () => { const s = [rInt(1, 4), rInt(-5, 5) || 1, rInt(-6, 6)]; return { titulo: 'Parábola por tres puntos', s, inc: ['Coeficiente a', 'Coeficiente b', 'Coeficiente c'], uni: ['', '', ''], M: [[1, 1, 1], [1, -1, 1], [4, 2, 1]], e: (c) => `La parábola y = ax² + bx + c pasa por los puntos (1, ${dec(c[0])}), (−1, ${dec(c[1])}) y (2, ${dec(c[2])}). Calcula a, b y c (llama x, y, z a los coeficientes).` }; },
    ].map((crear) => P('tres', [1, 2, 3], () => {
        const { titulo, s, inc, uni, M, e, esc = 1 } = crear();
        const sol = s.map((v) => v * esc), c = M.map((f) => f.reduce((t, v, i) => t + v * sol[i], 0)), V3 = ['x', 'y', 'z'];
        const filas = M.map((f, i) => fila(f, c[i], V3));
        return { titulo, enunciado: e(c), vars: V3, incognitas: inc, unidades: uni, filas, sols: [sol], pasos: [{ t: 'Planteamos el sistema:', sis: filas }, ...gauss(M.map((f, i) => [...f, c[i]]), V3, true).pasos], metodos: ['gaussEc', 'gauss'], planos: M.map((f, i) => [...f, c[i]]),
            pasosPor: (m) => [{ t: 'Planteamos el sistema:', sis: filas }, ...gauss(M.map((f, i) => [...f, c[i]]), V3, m !== 'gauss').pasos], explicacion: `Solución: ${inc.map((n, i) => `${n.toLowerCase()} ${dec(sol[i])}${uni[i] === '°' ? '°' : uni[i] ? ` ${uni[i]}` : ''}`).join('; ')}.` };
    })),
];

// ── Los 15 problemas de siempre (data/problemasSistemas.json) ────────────────
const aNotacion = (s) => s.replace(/-/g, MENOS).replace(/\b([xy])\/(\d+)/g, 'FRAC($1,$2)');
export const CLASICOS = BANCO.map((p) => ({
    tipo: 'problemas', cat: 'clasicos', id: p.id, titulo: p.titulo, enunciado: p.enunciado, vars: V, unidades: ['', ''],
    incognitas: V.map((v) => p.incognitas[v]), filas: p.sistema.map(aNotacion), sols: [[p.solucion.x, p.solucion.y]],
    pasos: p.pasos, explicacion: p.explicacion, tol: 0.05,
}));

const NV = { facil: 1, medio: 2, dificil: 3 };
let ultimo = null;
export const generarProblema = (dif = 'facil', cat = 'todos') => {
    if (cat === 'clasicos') return { ...pick(CLASICOS) };
    const n = NV[dif] || 1;
    const deCat = LISTA.filter((p) => !cat || cat === 'todos' || p.cat === cat);
    const deNivel = deCat.filter((p) => p.nv.includes(n));
    let pool = deNivel.length ? deNivel : deCat;
    if (pool.length > 2) pool = pool.filter((p) => p !== ultimo);
    // con «de todo», primero se elige la categoría (para que no manden las que tienen más problemas)
    if (!cat || cat === 'todos') { const c = pick([...new Set(pool.map((p) => p.cat).filter((k) => k !== 'tres' || n > 1))]); pool = pool.filter((p) => p.cat === c); }
    for (let i = 0; i < 400; i++) {
        const p = pick(pool), e = p.gen();
        if (!e) continue;
        ultimo = p;
        const uno = (t) => t.replace(/(?<![\d,.])1(?=[xy])/g, ''); // 1x → x
        return {
            tipo: 'problemas', cat: p.cat, vars: V, ...e, filas: e.filas.map(uno),
            pasos: e.pasos.map((q) => (typeof q === 'string' ? q : { ...q, ...(q.m ? { m: q.m.map(uno) } : {}), ...(q.sis ? { sis: q.sis.map(uno) } : {}) })),
        };
    }
    return generarProblema('facil', 'numeros');
};
export const N_PROBLEMAS = LISTA.length + CLASICOS.length;
export const _LISTA = LISTA; // pruebas
