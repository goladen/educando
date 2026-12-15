// ─────────────────────────────────────────────────────────────────────────────
//  📈 DERIVADAS · motor simbólico (sin dependencias)
//  parsear(texto) → árbol · simp(árbol) · imprimir(árbol) en notación MathRender
//  derivar(árbol) → { d, pasos } con la regla usada en cada paso · compilar → función
//
//  Árbol: { t:'n', p, q } racional · { t:'x' } · { t:'c', v:'pi'|'e' }
//         { t:'+', a:[...] } · { t:'*', a:[...] } · { t:'^', b, e } · { t:'f', f, a }
//  Restar = sumar por −1 · dividir = multiplicar por ^−1 (el cociente se reconoce
//  al derivar e imprimir por los exponentes negativos).
// ─────────────────────────────────────────────────────────────────────────────

const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const R = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q); return { t: 'n', p: p / g, q: q / g }; };
const rSum = (a, b) => R(a.p * b.q + b.p * a.q, a.q * b.q);
const rMul = (a, b) => R(a.p * b.p, a.q * b.q);
const rPot = (a, k) => (k >= 0 ? R(a.p ** k, a.q ** k) : R(a.q ** -k, a.p ** -k));
const esN = (n, v) => n.t === 'n' && (v === undefined || n.p === v * n.q);
const valor = (n) => n.p / n.q;

export const X = { t: 'x' };
export const C = (v) => ({ t: 'c', v });
export const suma = (...a) => ({ t: '+', a });
export const prod = (...a) => ({ t: '*', a });
export const pot = (b, e) => ({ t: '^', b, e: typeof e === 'number' ? R(e) : e });
export const fn = (f, a) => ({ t: 'f', f, a });
export const neg = (a) => prod(R(-1), a);
export const resta = (a, b) => suma(a, neg(b));
export const divi = (a, b) => prod(a, pot(b, R(-1)));
const num = (v) => (typeof v === 'number' ? R(v) : v);

export const ser = (n) => {
    switch (n.t) {
        case 'n': return n.q === 1 ? `${n.p}` : `${n.p}/${n.q}`;
        case 'x': return 'x';
        case 'c': return n.v;
        case 'f': return `${n.f}(${ser(n.a)})`;
        case '^': return `(${ser(n.b)})^(${ser(n.e)})`;
        default: return `${n.t}[${n.a.map(ser).join(',')}]`;
    }
};
export const esConst = (n) => (n.t === 'x' ? false : n.t === 'n' || n.t === 'c' ? true : n.t === 'f' ? esConst(n.a) : n.t === '^' ? esConst(n.b) && esConst(n.e) : n.a.every(esConst));

// ── Parser: lo que escribe un alumno ─────────────────────────────────────────
const NOMBRES = ['arcsen', 'arcsin', 'arccos', 'arctg', 'arctan', 'sen', 'sin', 'cos', 'tg', 'tan', 'ln', 'log', 'sqrt', 'raiz', 'exp', 'pi', 'e', 'x'];
const FUNC = { arcsen: 'asin', arcsin: 'asin', arccos: 'acos', arctg: 'atan', arctan: 'atan', sen: 'sin', sin: 'sin', cos: 'cos', tg: 'tan', tan: 'tan', ln: 'ln', log: 'log', sqrt: 'sqrt', raiz: 'sqrt', exp: 'exp' };

function tokens(texto) {
    let s = String(texto).toLowerCase()
        .replace(/[−–—]/g, '-').replace(/[·×*]/g, '*').replace(/÷/g, '/').replace(/,/g, '.')
        .replace(/²/g, '^2').replace(/³/g, '^3').replace(/[[{]/g, '(').replace(/[\]}]/g, ')')
        .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/raíz/g, 'raiz').replace(/ /g, ' ');
    s = s.replace(/^\s*(y'*|f'*\s*\(\s*x\s*\)|f'*)\s*=/, '');
    const out = [];
    let i = 0;
    while (i < s.length) {
        const c = s[i];
        if (/\s/.test(c)) { i++; continue; }
        const mNum = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
        if (mNum) { out.push({ k: 'num', v: mNum[1] }); i += mNum[1].length; continue; }
        if ('+-*/^()'.includes(c)) { out.push({ k: c }); i++; continue; }
        if (/[a-záéíóú]/.test(c)) {
            const nom = NOMBRES.find((w) => s.startsWith(w, i));
            if (!nom) throw new Error(`No entiendo «${s.slice(i).match(/^[a-záéíóú]+/)[0]}». Usa x, sen, cos, tg, ln, e, √…`);
            out.push(FUNC[nom] ? { k: 'fun', v: FUNC[nom] } : nom === 'x' ? { k: 'x' } : { k: 'cte', v: nom });
            i += nom.length; continue;
        }
        throw new Error(`Sobra el símbolo «${c}».`);
    }
    return out;
}
const decimal = (t) => { const [e, d = ''] = t.split('.'); return R(Number(e + d), 10 ** d.length); };

export function parsear(texto) {
    const tk = tokens(texto);
    if (!tk.length) throw new Error('Escribe una expresión.');
    let i = 0;
    const ver = () => tk[i];
    const toma = (k) => { if (tk[i]?.k !== k) throw new Error(k === ')' ? 'Falta cerrar un paréntesis.' : `Falta «${k}».`); i++; };
    const empiezaAtomo = (t) => t && (t.k === 'num' || t.k === 'x' || t.k === 'cte' || t.k === 'fun' || t.k === '(');
    function expr() {
        let n = termino(); const a = [n];
        while (ver() && (ver().k === '+' || ver().k === '-')) { const op = tk[i++].k; const t = termino(); a.push(op === '-' ? neg(t) : t); }
        return a.length === 1 ? n : suma(...a);
    }
    function termino() {
        const a = [unario()];
        for (;;) {
            const t = ver();
            if (t && t.k === '*') { i++; a.push(unario()); }
            else if (t && t.k === '/') { i++; a.push(pot(unario(), R(-1))); }
            else if (empiezaAtomo(t)) a.push(potencia());
            else break;
        }
        return a.length === 1 ? a[0] : prod(...a);
    }
    function unario() {
        const t = ver();
        if (t && t.k === '-') { i++; return neg(unario()); }
        if (t && t.k === '+') { i++; return unario(); }
        return potencia();
    }
    function potencia() {
        const b = atomo();
        if (ver() && ver().k === '^') { i++; const e = unario(); return b.t === 'c' && b.v === 'e' ? fn('exp', e) : pot(b, e); }
        return b;
    }
    function argumento() {
        if (ver() && ver().k === '(') { i++; const e = expr(); toma(')'); return e; }
        const t = ver();
        if (!t || !(t.k === 'num' || t.k === 'x' || t.k === 'cte')) throw new Error('Falta el argumento de la función: sen(x), ln(x)…');
        const a = [potencia()];
        while (ver() && (ver().k === 'num' || ver().k === 'x' || ver().k === 'cte')) a.push(potencia());
        return a.length === 1 ? a[0] : prod(...a);
    }
    function atomo() {
        const t = tk[i];
        if (!t) throw new Error('La expresión está incompleta.');
        i++;
        if (t.k === 'num') return decimal(t.v);
        if (t.k === 'x') return X;
        if (t.k === 'cte') return C(t.v);
        if (t.k === '(') { const e = expr(); toma(')'); return e; }
        if (t.k === 'fun') {
            let ex = null;
            if (ver() && ver().k === '^') { i++; ex = unario(); }
            const f = fn(t.v, argumento());
            return ex ? pot(f, ex) : f;
        }
        throw new Error(t.k === ')' ? 'Sobra un paréntesis «)».' : `Falta algo antes de «${t.k}».`);
    }
    const r = expr();
    if (i < tk.length) throw new Error(tk[i].k === ')' ? 'Sobra un paréntesis «)».' : `No entiendo lo que va después de la posición ${i}.`);
    return limpia(r);
}

// Normaliza sin cambiar la forma: aplana sumas/productos y junta números
export function limpia(n) {
    if (n.t === 'n' || n.t === 'x' || n.t === 'c') return n;
    if (n.t === 'f') return fn(n.f, limpia(n.a));
    if (n.t === '^') {
        const b = limpia(n.b), e = limpia(n.e);
        if (b.t === 'c' && b.v === 'e') return fn('exp', e);
        if (b.t === 'n' && e.t === 'n' && e.q === 1 && Math.abs(e.p) <= 10 && b.p !== 0) return rPot(b, e.p);
        if (e.t === 'n' && e.p === e.q) return b;
        if (b.t === '^' && b.e.t === 'n' && e.t === 'n' && e.q === 1) return limpia(pot(b.b, rMul(b.e, e)));
        return pot(b, e);
    }
    const a = n.a.map(limpia).flatMap((h) => (h.t === n.t ? h.a : [h]));
    if (n.t === '*') {
        let c = R(1); const r = [];
        a.forEach((h) => { if (h.t === 'n') c = rMul(c, h); else r.push(h); });
        if (c.p === 0) return R(0);
        if (!r.length) return c;
        if (c.p === c.q && r.length === 1) return r[0];
        return prod(...(c.p === c.q ? [] : [c]), ...r);
    }
    const b = a.filter((h) => !(h.t === 'n' && h.p === 0));
    return !b.length ? R(0) : b.length === 1 ? b[0] : suma(...b);
}

// ── Polinomios (para desarrollar productos de polinomios) ───────────────────
function poli(n) {
    if (n.t === 'n') return [n];
    if (n.t === 'x') return [R(0), R(1)];
    if (n.t === '+') { let r = [R(0)]; for (const h of n.a) { const p = poli(h); if (!p) return null; r = pSum(r, p); } return r; }
    if (n.t === '*') { let r = [R(1)]; for (const h of n.a) { const p = poli(h); if (!p) return null; r = pMul(r, p); } return r; }
    if (n.t === '^' && n.e.t === 'n' && n.e.q === 1 && n.e.p >= 0 && n.e.p <= 8) { const p = poli(n.b); if (!p) return null; let r = [R(1)]; for (let k = 0; k < n.e.p; k++) r = pMul(r, p); return r; }
    return null;
}
const pSum = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, k) => rSum(a[k] || R(0), b[k] || R(0)));
const pMul = (a, b) => { const r = Array.from({ length: a.length + b.length - 1 }, () => R(0)); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = rSum(r[i + j], rMul(x, y)); })); return r; };
function poliANodo(p) {
    const ts = [];
    for (let k = p.length - 1; k >= 0; k--) {
        const c = p[k]; if (c.p === 0) continue;
        if (k === 0) ts.push(c);
        else { const xk = k === 1 ? X : pot(X, R(k)); ts.push(c.p === c.q ? xk : prod(c, xk)); }
    }
    return !ts.length ? R(0) : ts.length === 1 ? ts[0] : suma(...ts);
}
const gradoMonomio = (t) => { // c·x^k → k; si no es monomio → null
    if (t.t === 'n') return 0;
    if (t.t === 'x') return 1;
    if (t.t === '^' && t.b.t === 'x' && t.e.t === 'n') return valor(t.e);
    if (t.t === '*' && t.a.length === 2 && t.a[0].t === 'n') return gradoMonomio(t.a[1]);
    return null;
};
// Factor «polinómico» que se puede desarrollar (número, x^k o suma polinómica; no potencias de sumas)
const desarrollable = (f) => f.t === 'n' || f.t === 'x' || (f.t === '^' && f.b.t === 'x' && f.e.t === 'n' && f.e.q === 1 && f.e.p >= 0) || (f.t === '+' && poli(f) !== null);

// ── Simplificar ──────────────────────────────────────────────────────────────
export function simp(n) {
    switch (n.t) {
        case 'n': case 'x': case 'c': return n;
        case 'f': return simpF(n.f, simp(n.a));
        case '^': return simpPot(simp(n.b), simp(n.e));
        case '*': return simpProd(n.a.map(simp));
        default: return simpSuma(n.a.map(simp));
    }
}

function simpF(f, a) {
    if (f === 'sqrt') return simpPot(a, R(1, 2));
    if (a.t === 'n') {
        if (a.p === 0 && ['sin', 'tan', 'asin', 'atan'].includes(f)) return R(0);
        if (a.p === 0 && (f === 'cos' || f === 'exp')) return R(1);
        if (a.p === a.q && (f === 'ln' || f === 'log')) return R(0);
        if (a.p === 10 && a.q === 1 && f === 'log') return R(1);
    }
    if (f === 'ln' && a.t === 'c' && a.v === 'e') return R(1);
    if (f === 'ln' && a.t === 'f' && a.f === 'exp') return a.a;
    return fn(f, a);
}

function simpPot(b, e) {
    if (e.t === 'n') {
        if (e.p === 0) return R(1);
        if (e.p === e.q) return b;
    }
    if (b.t === 'n') {
        if (b.p === b.q) return R(1);
        if (b.p === 0 && e.t === 'n' && e.p > 0) return R(0);
        if (e.t === 'n' && e.q === 1 && Math.abs(e.p) <= 12 && b.p !== 0) return rPot(b, e.p);
        if (e.t === 'n' && e.q > 1 && b.q === 1 && b.p > 0) { // √4 = 2, ∛8 = 2…
            const r = Math.round(b.p ** (1 / e.q));
            if (r ** e.q === b.p) return simpPot(R(r), R(e.p));
        }
        return pot(b, e);
    }
    if (b.t === 'c' && b.v === 'e') return simpF('exp', e);
    if (e.t === 'n') {
        if (b.t === '^' && (e.q === 1 || (b.e.t === 'n' && b.e.q > 1))) return simpPot(b.b, simp(prod(b.e, e)));
        if (b.t === '*' && e.q === 1) return simpProd(b.a.map((h) => simpPot(h, e)));
        if (b.t === 'f' && b.f === 'exp') return simpF('exp', simp(prod(e, b.a)));
    }
    return pot(b, e);
}

const baseExp = (f) => (f.t === '^' ? [f.b, f.e] : [f, R(1)]);
const ORDEN_F = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log'];
const subOrden = (f) => { const [b] = baseExp(f); return b.t === 'f' ? ORDEN_F.indexOf(b.f) : 0; };
const rango = (f) => {
    const [b] = baseExp(f);
    if (f.t === 'n') return 0;
    if (esConst(f) && b.t !== 'c') return 7;
    if (b.t === 'c') return 1;
    if (b.t === 'x') return 2;
    if (b.t === 'f' && b.f === 'exp') return 3;
    if (b.t === 'f') return 4;
    if (b.t === 'n') return 5;
    return 6;
};

function simpProd(fs) {
    const planos = fs.flatMap((f) => (f.t === '*' ? f.a : [f]));
    let c = R(1);
    const grupos = new Map();
    const expArgs = [];
    for (const f of planos) {
        if (f.t === 'n') { c = rMul(c, f); continue; }
        if (f.t === 'f' && f.f === 'exp') { expArgs.push(f.a); continue; }
        const [b, e] = baseExp(f);
        const k = ser(b);
        if (!grupos.has(k)) grupos.set(k, { b, es: [] });
        grupos.get(k).es.push(e);
    }
    if (c.p === 0) return R(0);
    let res = [];
    for (const { b, es } of grupos.values()) {
        const e = es.every((x) => x.t === 'n') ? es.reduce(rSum, R(0)) : simp(suma(...es));
        const r = simpPot(b, e);
        if (r.t === 'n') c = rMul(c, r);
        else if (r.t === '*') r.a.forEach((h) => { if (h.t === 'n') c = rMul(c, h); else res.push(h); });
        else res.push(r);
    }
    if (expArgs.length) { const ex = simpF('exp', expArgs.length === 1 ? expArgs[0] : simp(suma(...expArgs))); if (ex.t === 'n') c = rMul(c, ex); else res.push(ex); }
    if (c.p === 0) return R(0);
    // Productos de polinomios → se desarrollan
    if (res.length && res.some((f) => f.t === '+') && res.every(desarrollable)) return poliANodo(pMul([c], poli(prod(...res))));
    // Número por una suma → se reparte
    if (res.length === 1 && res[0].t === '+' && c.p !== c.q) return simpSuma(res[0].a.map((t) => simpProd([c, t])));
    res.sort((a, b) => rango(a) - rango(b) || subOrden(a) - subOrden(b) || (ser(a) < ser(b) ? -1 : 1));
    if (!res.length) return c;
    if (c.p === c.q && res.length === 1) return res[0];
    return prod(...(c.p === c.q ? [] : [c]), ...res);
}

const separaCoef = (t) => (t.t === 'n' ? [t, R(1)] : t.t === '*' && t.a[0].t === 'n' ? [t.a[0], t.a.length === 2 ? t.a[1] : prod(...t.a.slice(1))] : [R(1), t]);
const factores = (t) => { const [, r] = separaCoef(t); return r.t === '*' ? r.a : r.t === 'n' ? [] : [r]; };

function simpSuma(ts, yaDesarrollado = false) {
    const planos = ts.flatMap((t) => (t.t === '+' ? t.a : [t]));
    const mapa = new Map();
    let cte = R(0);
    for (const t of planos) {
        if (t.t === 'n') { cte = rSum(cte, t); continue; }
        const [c, r] = separaCoef(t);
        const k = ser(r);
        if (mapa.has(k)) mapa.get(k).c = rSum(mapa.get(k).c, c); else mapa.set(k, { c, r });
    }
    // sen²u + cos²u = 1
    for (const [k, v] of mapa) {
        const m = /^\(sin\((.*)\)\)\^\(2\)$/.exec(k);
        if (!m) continue;
        const kc = `(cos(${m[1]}))^(2)`;
        const w = mapa.get(kc);
        if (w && v.c.p !== 0 && w.c.p * v.c.q === v.c.p * w.c.q) { cte = rSum(cte, v.c); v.c = R(0); w.c = R(0); }
    }
    let res = [];
    for (const { c, r } of mapa.values()) {
        if (c.p === 0) continue;
        res.push(c.p === c.q ? r : r.t === '*' ? prod(c, ...r.a) : prod(c, r));
    }
    if (cte.p !== 0) res.push(cte);
    if (!res.length) return R(0);
    if (res.length === 1) return res[0];
    if (res.every((t) => gradoMonomio(t) !== null)) res.sort((a, b) => gradoMonomio(b) - gradoMonomio(a));
    const normal = factorComun(res);
    // ¿Desarrollando los productos con sumas se cancela algo? (e^x·(e^x + 1) − e^{2x} → e^x)
    if (!yaDesarrollado && res.some((t) => factores(t).some((f) => f.t === '+'))) {
        const piezas = res.flatMap((t) => {
            const fs = t.t === '*' ? t.a : [t];
            const i = fs.findIndex((f) => f.t === '+');
            if (i < 0) return [t];
            return fs[i].a.map((h) => simpProd([...fs.slice(0, i), h, ...fs.slice(i + 1)]));
        });
        const otra = simpSuma(piezas, true);
        if (ser(otra).length < ser(normal).length) return otra;
    }
    return normal;
}
// Factor común no polinómico (e^x, sen x, 1/x, (x+1)^n…), con el menor exponente
function factorComun(res) {
    const listas = res.map(factores);
    const comunes = [];
    for (const f of listas[0]) {
        const [b, e] = baseExp(f);
        if (b.t === 'n' || (b.t === 'x' && !(e.t === 'n' && e.p < 0))) continue;
        const kb = ser(b);
        const es = listas.map((l) => { const g = l.find((h) => ser(baseExp(h)[0]) === kb); return g ? baseExp(g)[1] : null; });
        if (es.some((x) => !x)) continue;
        if (es.every((x) => x.t === 'n' && x.p > 0)) comunes.push(simpPot(b, es.reduce((m, x) => (valor(x) < valor(m) ? x : m))));
        else if (es.every((x) => ser(x) === ser(e))) comunes.push(f);
    }
    if (!comunes.length) return suma(...res);
    const resto = res.map((t, i) => {
        const [c] = separaCoef(t);
        const r = listas[i].map((h) => {
            const [b, e] = baseExp(h);
            const cm = comunes.find((g) => ser(baseExp(g)[0]) === ser(b));
            if (!cm) return h;
            const ec = baseExp(cm)[1];
            return simpPot(b, ec.t === 'n' && e.t === 'n' ? rSum(e, R(-ec.p, ec.q)) : R(0));
        });
        return simpProd([c, ...r]);
    });
    const dentro = simpSuma(resto);
    // Si al sacar factor común todo queda polinómico, mejor desarrollado
    return simpProd([...comunes, dentro]);
}

// ── Imprimir en notación MathRender ──────────────────────────────────────────
const NOMF = { sin: 'sen', cos: 'cos', tan: 'tg', ln: 'ln', log: 'log', asin: 'arcsen', acos: 'arccos', atan: 'arctg' };
const MENOS = '−';
const negativo = (t) => (t.t === 'n' ? t.p < 0 : t.t === '*' ? t.a[0].t === 'n' && t.a[0].p < 0 : false);
const opuesto = (t) => (t.t === 'n' ? R(-t.p, t.q) : t.a[0].p === -t.a[0].q && t.a.length === 2 ? t.a[1] : prod(R(-t.a[0].p, t.a[0].q), ...t.a.slice(1)));
const fracN = (p, q) => (q === 1 ? `${p}` : `FRAC(${p},${q})`);

export function imprimir(n, enExp = false) {
    const P = (h) => imprimir(h, enExp);
    switch (n.t) {
        case 'n': return (n.p < 0 ? MENOS : '') + (enExp && n.q !== 1 ? `${Math.abs(n.p)}/${n.q}` : fracN(Math.abs(n.p), n.q));
        case 'x': return 'x';
        case 'c': return n.v === 'pi' ? 'π' : 'e';
        case 'f': {
            if (n.f === 'exp') return enExp ? `e^(${imprimir(n.a, true)})` : `e^{${imprimir(n.a, true)}}`;
            if (n.f === 'sqrt') return `SQRT(${P(n.a)})`;
            return `${NOMF[n.f]}${argF(n.a, enExp)}`;
        }
        case '^': return impPot(n.b, n.e, enExp);
        case '*': return impProd(n, enExp);
        default: return n.a.map((t, i) => (i === 0 ? (negativo(t) ? MENOS + P(opuesto(t)) : P(t)) : negativo(t) ? ` ${MENOS} ${P(opuesto(t))}` : ` + ${P(t)}`)).join('');
    }
}
const argF = (a, enExp) => (a.t === 'x' || (a.t === 'n' && a.q === 1 && a.p > 0) ? ` ${imprimir(a, enExp)}` : `(${imprimir(a, enExp)})`);
const supE = (e, enExp) => { const s = imprimir(e, true); return enExp ? (/^[^{}\s()]+$/.test(s) ? `^${s} ` : `^(${s})`) : `^{${s}}`; };
function impPot(b, e, enExp) {
    if (e.t === 'n' && e.p === -1 && e.q === 1) return enExp ? `1/(${imprimir(b, true)})` : `FRAC(1,${imprimir(b)})`;
    if (e.t === 'n' && e.p < 0) return enExp ? `1/(${impPot(b, R(-e.p, e.q), true)})` : `FRAC(1,${impPot(b, R(-e.p, e.q), enExp)})`;
    if (e.t === 'n' && e.q > 1 && e.q <= 4 && !enExp) {
        const dentro = e.p === 1 ? imprimir(b) : impPot(b, R(e.p), false);
        return e.q === 2 ? `SQRT(${dentro})` : `ROOT(${e.q},${dentro})`;
    }
    if (b.t === 'f' && b.f !== 'exp' && b.f !== 'sqrt' && e.t === 'n' && e.q === 1 && e.p > 0) return `${NOMF[b.f]}${supE(e, enExp)}${argF(b.a, enExp)}`;
    const simple = b.t === 'x' || b.t === 'c' || (b.t === 'n' && b.q === 1 && b.p > 0);
    const base = simple ? imprimir(b, enExp) : `(${imprimir(b, enExp)})`;
    return base + supE(e, enExp);
}
function impProd(n, enExp) {
    const fs = n.a;
    let c = R(1); const arriba = [], abajo = [];
    fs.forEach((f, i) => {
        if (f.t === 'n' && i === 0) c = f;
        else if (f.t === '^' && f.e.t === 'n' && f.e.p < 0) abajo.push(f.e.p === -f.e.q ? f.b : pot(f.b, R(-f.e.p, f.e.q)));
        else arriba.push(f);
    });
    const signo = c.p < 0 ? MENOS : '';
    const cabs = Math.abs(c.p);
    const pinta = (lista, coef, solo) => {
        if (!lista.length) return `${coef}`;
        const partes = lista.map((f, i) => {
            if (f.t === '+') return solo && lista.length === 1 && coef === 1 ? imprimir(f, enExp) : `(${imprimir(f, enExp)})`;
            if (f.t === 'n') return f.p < 0 || f.q > 1 ? `(${imprimir(f, enExp)})` : imprimir(f, enExp);
            if (f.t === '*' && negativo(f)) return `(${imprimir(f, enExp)})`;
            return imprimir(f, enExp);
        });
        let s = coef === 1 ? '' : `${coef}`;
        partes.forEach((p, i) => {
            const f = lista[i];
            const pegado = i === 0 ? (s === '' || !/^[\d(]/.test(p) || f.t === '+') && !(s !== '' && f.t === 'n') : false;
            const trasNum = i > 0 && lista[i - 1].t === 'n' && lista[i - 1].p > 0 && lista[i - 1].q === 1 && (f.t === 'x' || (f.t === '^' && f.b.t === 'x' && f.e.t === 'n' && f.e.p > 0 && f.e.q === 1));
            s += (i === 0 && (s === '' || pegado)) || trasNum ? p : `·${p}`;
        });
        return s;
    };
    if (!abajo.length && c.q === 1) return signo + pinta(arriba, cabs, false);
    if (!abajo.length && c.q !== 1) return signo + (enExp ? `${cabs}/${c.q}·` : `FRAC(${cabs},${c.q})`) + pinta(arriba, 1, false).replace(/^1$/, '');
    if (enExp) return `${signo}(${pinta(arriba, cabs, true)})/(${pinta(abajo, c.q, false)})`;
    return `${signo}FRAC(${pinta(arriba, cabs, true)},${pinta(abajo, c.q, true)})`;
}
// Texto plano (para informes): quita la notación del render
export function aTexto(m) {
    let s = String(m);
    for (let k = 0; k < 20 && /FRAC\(|SQRT\(|ROOT\(/.test(s); k++) {
        s = s.replace(/FRAC\(([^(),]*(?:\([^()]*\)[^(),]*)*),([^(),]*(?:\([^()]*\)[^(),]*)*)\)/g, '($1)/($2)')
            .replace(/SQRT\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, '√($1)')
            .replace(/ROOT\((\d+),([^()]*(?:\([^()]*\)[^()]*)*)\)/g, '$1√($2)');
    }
    return s.replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/ /g, '').replace(/\((\w+)\)\//g, '$1/').replace(/\/\((\w+)\)/g, '/$1');
}
export const M = (n) => imprimir(n);

// ── Evaluar ──────────────────────────────────────────────────────────────────
function potReal(b, e, en) {
    if (b < 0 && en && en.t === 'n' && en.q % 2 === 1) { const r = Math.pow(-b, en.p / en.q); return en.p % 2 ? -r : r; }
    return Math.pow(b, e);
}
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, asin: Math.asin, acos: Math.acos, atan: Math.atan };
export function evaluar(n, x) {
    switch (n.t) {
        case 'n': return n.p / n.q;
        case 'x': return x;
        case 'c': return n.v === 'pi' ? Math.PI : Math.E;
        case 'f': return FN[n.f](evaluar(n.a, x));
        case '^': return potReal(evaluar(n.b, x), evaluar(n.e, x), n.e);
        case '*': return n.a.reduce((s, h) => s * evaluar(h, x), 1);
        default: return n.a.reduce((s, h) => s + evaluar(h, x), 0);
    }
}
export const compilar = (n) => (x) => evaluar(n, x);

// ¿Dicen lo mismo? Se compara en varios puntos (donde la correcta existe)
const PUNTOS = [-2.73, -1.61, -0.87, -0.33, 0.29, 0.71, 1.37, 1.93, 2.58, 3.41, 0.13, 4.7];
export function equivalentes(a, b) {
    let comparados = 0;
    for (const x of PUNTOS) {
        const va = evaluar(a, x);
        if (!Number.isFinite(va) || Math.abs(va) > 1e7) continue;
        const vb = evaluar(b, x);
        if (!Number.isFinite(vb)) return false;
        if (Math.abs(va - vb) > 1e-6 * Math.max(1, Math.abs(va))) return false;
        comparados++;
    }
    return comparados >= 3;
}

// ── Derivar con pasos ────────────────────────────────────────────────────────
//  Paso: { niv, etq?, t, m:[líneas MathRender], res? }  · simple = «se ve de un vistazo»
const par = (s) => `(${s})`;
const enPar = (n) => (n.t === '+' || negativo(n) ? par(M(n)) : M(n));
const TABLA = {
    sin: { g: (u) => fn('cos', u), regla: "(sen u)' = cos u·u'", nom: 'seno' },
    cos: { g: (u) => neg(fn('sin', u)), regla: "(cos u)' = −sen u·u'", nom: 'coseno' },
    tan: { g: (u) => pot(fn('cos', u), R(-2)), regla: "(tg u)' = FRAC(u',cos^{2} u) = (1 + tg^{2} u)·u'", nom: 'tangente' },
    ln: { g: (u) => pot(u, R(-1)), regla: "(ln u)' = FRAC(u',u)", nom: 'logaritmo neperiano' },
    log: { g: (u) => pot(prod(u, fn('ln', R(10))), R(-1)), regla: "(log u)' = FRAC(u',u·ln 10)", nom: 'logaritmo decimal' },
    exp: { g: (u) => fn('exp', u), regla: "(e^{u})' = e^{u}·u'", nom: 'exponencial' },
    sqrt: { g: (u) => pot(prod(R(2), fn('sqrt', u)), R(-1)), regla: "(SQRT(u))' = FRAC(u',2SQRT(u))", nom: 'raíz cuadrada' },
    asin: { g: (u) => pot(fn('sqrt', resta(R(1), pot(u, R(2)))), R(-1)), regla: "(arcsen u)' = FRAC(u',SQRT(1 − u^{2}))", nom: 'arcoseno' },
    acos: { g: (u) => neg(pot(fn('sqrt', resta(R(1), pot(u, R(2)))), R(-1))), regla: "(arccos u)' = −FRAC(u',SQRT(1 − u^{2}))", nom: 'arcocoseno' },
    atan: { g: (u) => pot(suma(R(1), pot(u, R(2))), R(-1)), regla: "(arctg u)' = FRAC(u',1 + u^{2})", nom: 'arcotangente' },
};
const etiqueta = (pasos, etq) => pasos.map((p, i) => (i === 0 ? { ...p, etq } : p));
const lin = (n, niv) => (niv ? `(${M(n)})' = ` : "f'(x) = ");
const resSi = (raw, d) => (M(raw) === M(d) ? undefined : M(d));

export function derivar(n0) {
    const r = D(limpia(n0), 0);
    return { d: r.d, pasos: [...r.pasos, { niv: 0, t: 'Resultado', fin: true, m: [`f'(x) = ${M(r.d)}`] }] };
}

function D(n, niv) {
    if (esConst(n)) return { d: R(0), simple: true, pasos: [{ niv, t: 'Derivada de una constante: 0', m: [`(${M(n)})' = 0`] }] };
    if (n.t === 'x') return { d: R(1), simple: true, pasos: [{ niv, t: 'Derivada de x', m: ["(x)' = 1"] }] };

    if (n.t === '+') {
        const subs = n.a.map((t) => D(t, niv + 1));
        const d = simp(suma(...subs.map((s) => s.d)));
        const lineaD = `(${M(n)})' = ${n.a.map((t) => `(${M(t)})'`).join(' + ')}`;
        if (subs.every((s) => s.simple)) return { d, simple: true, pasos: [{ niv, t: 'Suma: se deriva cada término por separado', m: subs.map((s) => s.pasos[0].m[0]), res: M(d) }] };
        return { d, simple: false, pasos: [{ niv, t: 'Suma: se deriva cada término por separado', m: [lineaD] }, ...subs.flatMap((s) => s.pasos), { niv, t: 'Juntamos los términos', m: [], res: M(d) }] };
    }

    if (n.t === '*') {
        const fs = n.a;
        const kf = fs.filter(esConst), vf = fs.filter((f) => !esConst(f));
        const den = vf.filter((f) => f.t === '^' && f.e.t === 'n' && f.e.p < 0 && esConst(f.e));
        const numF = vf.filter((f) => !den.includes(f));
        if (den.length && (numF.length || den.length > 1)) {
            // Cociente u/v
            let cu = R(1), cv = R(1); const ku = [];
            kf.forEach((k) => { if (k.t === 'n') { cu = rMul(cu, R(k.p)); cv = rMul(cv, R(k.q)); } else ku.push(k); });
            const u = limpia(prod(cu, ...ku, ...numF));
            const v = limpia(prod(cv, ...den.map((f) => pot(f.b, R(-f.e.p, f.e.q)))));
            return cociente(n, u, v, niv);
        }
        if (kf.length) {
            const k = limpia(prod(...kf)), g = limpia(prod(...vf));
            const Dg = D(g, niv + 1);
            const d = simp(prod(k, Dg.d));
            const kTxt = esN(k, -1) ? MENOS : negativo(k) ? `${MENOS}${M(opuesto(k))}·` : `${enPar(k)}·`;
            const linea = `(${M(n)})' = ${kTxt}(${M(g)})' = ${kTxt}${enPar(Dg.d)}`;
            if (Dg.simple) return { d, simple: true, pasos: [{ niv, t: 'Constante por una función: la constante se queda multiplicando', m: [linea + (M(d) !== `${kTxt}${enPar(Dg.d)}` ? ` = ${M(d)}` : '')] }] };
            return { d, simple: false, pasos: [{ niv, t: 'Constante por una función: (k·g)′ = k·g′', m: [`(${M(n)})' = ${kTxt}(${M(g)})'`] }, ...Dg.pasos, { niv, t: 'Multiplicamos por la constante', m: [`${kTxt}${enPar(Dg.d)}`], res: M(d) }] };
        }
        // Producto u·v
        const u = vf[0], v = limpia(prod(...vf.slice(1)));
        const Du = D(u, niv + 1), Dv = D(v, niv + 1);
        const raw = suma(prod(Du.d, v), prod(u, Dv.d));
        const d = simp(raw);
        const cab = { niv, t: 'Regla del producto', m: ["(u·v)' = u'·v + u·v'", `u = ${M(u)}    v = ${M(v)}`] };
        if (Du.simple && Dv.simple) { cab.m.push(`u' = ${M(Du.d)}    v' = ${M(Dv.d)}`, lin(n, niv) + M(raw)); cab.res = resSi(raw, d); return { d, simple: false, pasos: [cab] }; }
        return { d, simple: false, pasos: [cab, ...etiqueta(Du.pasos, "u'"), ...etiqueta(Dv.pasos, "v'"), { niv, t: 'Sustituimos en la regla', m: [lin(n, niv) + M(raw)], res: resSi(raw, d) }] };
    }

    if (n.t === '^') {
        const { b, e } = n;
        if (esConst(e)) {
            if (b.t === 'x') {
                const d = simp(prod(e, pot(X, simp(suma(e, R(-1))))));
                const ex = e.t === 'n' ? fracN(e.p < 0 ? MENOS + Math.abs(e.p) : e.p, e.q).replace(/^FRAC/, 'FRAC') : M(e);
                const em1 = simp(suma(e, R(-1)));
                const coefTxt = e.t === 'n' && e.q === 1 ? M(e) : `${enPar(e)}·`;
                const rawTxt = e.t === 'n' && e.q === 1 && e.p > 0 ? '' : `(x^{${ex}})' = ${coefTxt}x^{${M(em1)}} = `;
                return { d, simple: true, pasos: [{ niv, t: "Potencia: (xⁿ)′ = n·xⁿ⁻¹", m: [`(${M(n)})' = ${rawTxt}${M(d)}`] }] };
            }
            // (u^n)' = n·u^(n−1)·u'
            const Du = D(b, niv + 1);
            const raw = prod(e, pot(b, simp(suma(e, R(-1)))), Du.d);
            const d = simp(raw);
            const cab = { niv, t: 'Potencia de una función (regla de la cadena)', m: ["(u^{n})' = n·u^{n−1}·u'", `u = ${M(b)}    n = ${M(e)}`] };
            if (e.t === 'n' && (e.p < 0 || e.q > 1)) cab.m.splice(1, 0, `${M(n)} = (${M(b)})^{${M(e)}}`);
            return cadena(cab, Du, raw, d, niv, n);
        }
        if (esConst(b)) {
            const Du = D(e, niv + 1);
            const raw = prod(n, fn('ln', b), Du.d);
            const d = simp(raw);
            const cab = { niv, t: 'Exponencial de base a', m: ["(a^{u})' = a^{u}·ln a·u'", `a = ${M(b)}    u = ${M(e)}`] };
            if (e.t === 'x') return { d, simple: true, pasos: [{ niv, t: "Exponencial: (aˣ)′ = aˣ·ln a", m: [`(${M(n)})' = ${M(raw)}`] }] };
            return cadena(cab, Du, raw, d, niv, n);
        }
        // Derivación logarítmica
        const inner = prod(e, fn('ln', b));
        const Di = D(inner, niv + 1);
        const raw = prod(n, Di.d);
        const d = simp(raw);
        return {
            d, simple: false, pasos: [
                { niv, t: 'Base y exponente con x: derivación logarítmica', m: [`y = ${M(n)}`, `ln y = ${M(inner)}`, `FRAC(y',y) = (${M(inner)})'`] },
                ...Di.pasos,
                { niv, t: 'Despejamos y′ multiplicando por y', m: [`y' = ${M(raw)}`], res: resSi(raw, d) },
            ],
        };
    }

    if (n.t === 'f') {
        const T = TABLA[n.f];
        const u = n.a;
        if (u.t === 'x') {
            const d = simp(T.g(X));
            return { d, simple: true, pasos: [{ niv, t: `Derivada inmediata (${T.nom})`, m: [`(${M(n)})' = ${M(T.g(X))}${M(T.g(X)) !== M(d) ? ` = ${M(d)}` : ''}`] }] };
        }
        const Du = D(u, niv + 1);
        const raw = prod(T.g(u), Du.d);
        const d = simp(raw);
        const cab = { niv, t: `Regla de la cadena (${T.nom})`, m: [T.regla, `u = ${M(u)}`] };
        return cadena(cab, Du, raw, d, niv, n);
    }
    throw new Error('No sé derivar esto.');
}

function cadena(cab, Du, raw, d, niv, n) {
    if (Du.simple) { cab.m.push(`u' = ${M(Du.d)}`, lin(n, niv) + M(raw)); cab.res = resSi(raw, d); return { d, simple: false, pasos: [cab] }; }
    return { d, simple: false, pasos: [cab, ...etiqueta(Du.pasos, "u'"), { niv, t: 'Sustituimos', m: [lin(n, niv) + M(raw)], res: resSi(raw, d) }] };
}

function cociente(n, u, v, niv) {
    const Du = D(u, niv + 1), Dv = D(v, niv + 1);
    const raw = prod(suma(prod(Du.d, v), neg(prod(u, Dv.d))), pot(v, R(-2)));
    const d = simp(raw);
    const cab = { niv, t: 'Regla del cociente', m: ["(FRAC(u,v))' = FRAC(u'·v − u·v',v^{2})", `u = ${M(u)}    v = ${M(v)}`] };
    if (Du.simple && Dv.simple) { cab.m.push(`u' = ${M(Du.d)}    v' = ${M(Dv.d)}`, lin(n, niv) + M(raw)); cab.res = resSi(raw, d); return { d, simple: false, pasos: [cab] }; }
    return { d, simple: false, pasos: [cab, ...etiqueta(Du.pasos, "u'"), ...etiqueta(Dv.pasos, "v'"), { niv, t: 'Sustituimos en la regla', m: [lin(n, niv) + M(raw)], res: resSi(raw, d) }] };
}

// Solo la derivada, sin pasos
export const derivada = (n) => D(limpia(n), 0).d;
// Atajo: texto → árbol simplificado
export const S = (texto) => simp(parsear(texto));

// Texto que el parser vuelve a leer igual (para guardar en las fichas, en Firestore)
const NOM_TXT = { sin: 'sen', cos: 'cos', tan: 'tg', ln: 'ln', log: 'log', exp: 'exp', sqrt: 'sqrt', asin: 'arcsen', acos: 'arccos', atan: 'arctg' };
export function aParseable(n) {
    switch (n.t) {
        case 'n': return n.q === 1 ? (n.p < 0 ? `(${n.p})` : `${n.p}`) : `(${n.p}/${n.q})`;
        case 'x': return 'x';
        case 'c': return n.v === 'pi' ? 'pi' : 'e';
        case 'f': return `${NOM_TXT[n.f]}(${aParseable(n.a)})`;
        case '^': return `(${aParseable(n.b)})^(${aParseable(n.e)})`;
        case '*': return `(${n.a.map(aParseable).join('*')})`;
        default: return `(${n.a.map(aParseable).join('+')})`;
    }
}
