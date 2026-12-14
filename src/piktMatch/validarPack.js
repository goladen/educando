// Comprueba que un pack de PiKT Match no tenga ambigüedades:
//  - un mismo elemento en dos categorías (sin mirar mayúsculas ni tildes) → error
//  - con regla 'multiplo': el número debe ser múltiplo de SU n y de ningún otro n del pack → error
//  - con regla 'valor': la operación debe dar SU n (y por tanto ningún otro) → error
//  - menos de 3 elementos en una categoría → error; menos de 6 → aviso (se repiten)
// Devuelve { errores: [...], avisos: [...], ok }.

export const normalizar = (s) => String(s ?? '').trim().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

// Evaluador seguro de + − × ÷ y paréntesis (sin eval). Devuelve null si no se entiende.
export function evaluarOperacion(texto) {
    const s = String(texto ?? '').replace(/%/g, '/100').replace(/[×xX*·]/g, '*').replace(/[÷:/]/g, '/').replace(/[−–]/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (!s || /[^0-9.+\-*/()]/.test(s)) return null;
    let i = 0;
    const num = () => {
        const m = /^\d+(\.\d+)?/.exec(s.slice(i));
        if (!m) throw new Error('num');
        i += m[0].length;
        return parseFloat(m[0]);
    };
    const factor = () => {
        if (s[i] === '-') { i++; return -factor(); }
        if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw new Error(')'); i++; return v; }
        return num();
    };
    const termino = () => {
        let v = factor();
        while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const d = factor(); v = op === '*' ? v * d : v / d; }
        return v;
    };
    function expr() {
        let v = termino();
        while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const d = termino(); v = op === '+' ? v + d : v - d; }
        return v;
    }
    try {
        const v = expr();
        return i === s.length && Number.isFinite(v) ? v : null;
    } catch { return null; }
}

export function validarPack(pack) {
    const errores = [];
    const avisos = [];
    const cats = Array.isArray(pack?.categorias) ? pack.categorias : [];
    if (!String(pack?.titulo ?? '').trim()) errores.push('Falta el título.');
    if (cats.length < 3) errores.push('Hacen falta al menos 3 categorías.');
    if (cats.length > 6) errores.push('Como mucho 6 categorías.');

    const vistos = new Map(); // texto normalizado → nombre de categoría
    const multiplos = cats.map(c => (c.regla?.tipo === 'multiplo' ? Number(c.regla.n) : null));

    cats.forEach((cat, ci) => {
        const nombre = String(cat.nombre ?? '').trim() || `Categoría ${ci + 1}`;
        if (!String(cat.nombre ?? '').trim()) errores.push(`La categoría ${ci + 1} no tiene nombre.`);
        const items = (cat.items || []).map(x => String(x).trim()).filter(Boolean);
        if (items.length < 3) errores.push(`«${nombre}» necesita al menos 3 elementos.`);
        else if (items.length < 6) avisos.push(`«${nombre}» tiene ${items.length} elementos: se repetirán bastante (mejor 8 o más).`);
        const enEsta = new Set();
        items.forEach(it => {
            const k = normalizar(it);
            if (enEsta.has(k)) { avisos.push(`«${it}» está repetido en «${nombre}».`); return; }
            enEsta.add(k);
            if (vistos.has(k) && vistos.get(k) !== nombre) errores.push(`«${it}» está en «${vistos.get(k)}» y en «${nombre}».`);
            else vistos.set(k, nombre);
            if (it.length > 22) avisos.push(`«${it}» es muy largo: en la ficha saldrá con letra pequeña.`);

            const r = cat.regla;
            if (r?.tipo === 'multiplo') {
                const n = Number(it);
                if (!Number.isInteger(n)) errores.push(`«${it}» (${nombre}) no es un número entero.`);
                else {
                    if (n % r.n !== 0) errores.push(`${n} no es múltiplo de ${r.n}.`);
                    multiplos.forEach((m, mi) => {
                        if (mi !== ci && m && n % m === 0) errores.push(`${n} es múltiplo de ${r.n} y también de ${m}: es ambiguo.`);
                    });
                }
            } else if (r?.tipo === 'valor') {
                const v = evaluarOperacion(it);
                if (v === null) errores.push(`No entiendo la operación «${it}».`);
                else if (Math.abs(v - r.n) > 1e-9) errores.push(`«${it}» da ${+v.toFixed(4)}, no ${r.n}.`);
            }
        });
    });
    return { errores, avisos, ok: errores.length === 0 };
}
