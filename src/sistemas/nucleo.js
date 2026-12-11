// ─────────────────────────────────────────────────────────────────────────────
//  Sistemas de ecuaciones · núcleo (sin React)
//  Notación de las ecuaciones: la de utils/MathRender →  FRAC(n,d) · SQRT(x) · a^{b} · x²
//  (dentro de FRAC no se usan decimales: la coma separa numerador y denominador).
//  Un paso de la resolución es un texto o { t?: texto, m?: [líneas], sis?: [filas], mat?: {…} }.
// ─────────────────────────────────────────────────────────────────────────────
export const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const rNZ = (a, b) => { let v = 0; while (v === 0) v = rInt(a, b); return v; };
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const barajar = (a) => a.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]);
export const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const mcm = (a, b) => Math.abs(a * b) / (mcd(a, b) || 1);
export const esEnt = (v) => Math.abs(v - Math.round(v)) < 1e-9;
export const MENOS = '−';

// ── Números ──────────────────────────────────────────────────────────────────
export const dec = (v, d = 3) => { const r = +(+v).toFixed(d); return (r < 0 ? MENOS : '') + String(Math.abs(r)).replace('.', ','); };
// [n, d] si es una fracción de denominador pequeño
export const aFrac = (v) => {
    for (let d = 1; d <= 400; d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return [n, d]; }
    return null;
};
// Número en notación matemática: entero, fracción o decimal
export const F = (v) => {
    if (esEnt(v)) return dec(v, 0);
    const f = aFrac(v);
    return f ? `${f[0] < 0 ? MENOS : ''}FRAC(${Math.abs(f[0])},${f[1]})` : dec(v);
};
// Fracción sin simplificar tal cual (o el entero si el denominador es 1)
export const fr = (n, d) => (d === 1 ? F(n) : `${n < 0 ? MENOS : ''}FRAC(${F(Math.abs(n))},${F(d)})`);
export const FP = (v) => (v < 0 ? `(${F(v)})` : F(v));
// Número en texto corrido (respuestas): 3/2
export const T = (v) => {
    if (esEnt(v)) return dec(v, 0);
    const f = aFrac(v);
    if (f && [2, 4, 5, 10, 20, 25, 50, 100].includes(f[1])) return dec(v);
    return f ? `${f[0] < 0 ? MENOS : ''}${Math.abs(f[0])}/${f[1]}` : dec(v);
};

// ── Expresiones ──────────────────────────────────────────────────────────────
export const term = (c, l, primero) => {
    if (!c) return '';
    const a = Math.abs(c), n = l && a === 1 ? '' : F(a);
    const cuerpo = `${n}${n && /^(\d|FRAC)/.test(l) ? '·' : ''}${l}`;
    return (primero ? (c < 0 ? MENOS : '') : (c < 0 ? ` ${MENOS} ` : ' + ')) + cuerpo;
};
export const suma = (...pares) => {
    let s = '';
    pares.forEach(([c, l]) => { s += term(c, l, s === ''); });
    return s || '0';
};
export const lin = (a, b, v = 'x') => suma([a, v], [b, '']);
export const cuad = (a, b, c, v = 'x') => suma([a, `${v}²`], [b, v], [c, '']);
export const fila = (coefs, c, vars) => `${suma(...coefs.map((k, i) => [k, vars[i]]))} = ${F(c)}`;
export const raizC = (n) => Math.round(Math.sqrt(n));
export const esCuad = (n) => n >= 0 && raizC(n) ** 2 === n;
// «n·» delante de un paréntesis, sin el 1
export const por = (k, s) => (k === 1 ? s : k === -1 ? `${MENOS}${s}` : `${F(k)}${/^(\d|FRAC)/.test(s) ? '·' : ''}${s}`);

// ── Evaluar lo que se ve en pantalla (gráficas y pruebas) ────────────────────
// Compila una expresión en la notación anterior a (env) → número
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const compilar = (txt) => {
    const s = String(txt).replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[·×]/g, '*');
    let i = 0, enFrac = 0;
    const sumar = () => {
        let a = prod();
        while (s[i] === '+' || s[i] === '-') { const op = s[i++], x = a, b = prod(); a = op === '+' ? (e) => x(e) + b(e) : (e) => x(e) - b(e); }
        return a;
    };
    const prod = () => {
        let a = unario();
        for (;;) {
            const x = a;
            if (s[i] === '*' || s[i] === '/') { const op = s[i++], b = unario(); a = op === '*' ? (e) => x(e) * b(e) : (e) => x(e) / b(e); }
            else if (i < s.length && /[\da-zA-Zπ(]/.test(s[i])) { const b = pot(); a = (e) => x(e) * b(e); }
            else return a;
        }
    };
    const unario = () => { if (s[i] === '-') { i++; const a = unario(); return (e) => -a(e); } if (s[i] === '+') i++; return pot(); };
    const pot = () => {
        let a = atomo();
        for (;;) {
            const x = a;
            if (s[i] === '^' && s[i + 1] === '{') { i += 2; const b = sumar(); if (s[i] === '}') i++; a = (e) => x(e) ** b(e); }
            else if (i < s.length && SUPS.includes(s[i])) { let n = ''; while (i < s.length && SUPS.includes(s[i])) n += SUPS.indexOf(s[i++]); const p = +n; a = (e) => x(e) ** p; }
            else return a;
        }
    };
    const cerrar = (c) => { if (s[i] !== c) throw new Error(`Falta «${c}» en ${txt}`); i++; };
    const atomo = () => {
        if (s.startsWith('FRAC(', i)) { i += 5; enFrac++; const a = sumar(); cerrar(','); const b = sumar(); cerrar(')'); enFrac--; return (e) => a(e) / b(e); }
        if (s.startsWith('SQRT(', i)) { i += 5; const a = sumar(); cerrar(')'); return (e) => Math.sqrt(a(e)); }
        if (s.startsWith('log', i)) { i += 3; const a = pot(); return (e) => Math.log10(a(e)); }
        if (s[i] === '(') { i++; const a = sumar(); cerrar(')'); return a; }
        const m = s.slice(i).match(enFrac ? /^\d+/ : /^\d+(,\d+)?/);
        if (m) { i += m[0].length; const v = parseFloat(m[0].replace(',', '.')); return () => v; }
        if (s[i] === 'π') { i++; return () => Math.PI; }
        if (/[a-zA-Z]/.test(s[i] || '')) { const k = s[i++]; return (e) => e[k]; }
        throw new Error(`No se entiende «${txt}» en la posición ${i}`);
    };
    const f = sumar();
    if (i < s.length) throw new Error(`Sobra «${s.slice(i)}» en ${txt}`);
    return f;
};
// «L = R» → función L − R
export const compilarFila = (f) => { const [a, b] = f.split('='); const A = compilar(a), B = compilar(b); return (e) => A(e) - B(e); };

// Recorre FRAC/SQRT y los sustituye con las funciones dadas
const traducir = (s, frac, raiz) => {
    let out = '';
    for (let i = 0; i < s.length;) {
        const k = s.startsWith('FRAC(', i) ? 'F' : s.startsWith('SQRT(', i) ? 'S' : null;
        if (!k) { out += s[i++]; continue; }
        let d = 0, j = i + 4, coma = -1;
        for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (!d) break; } else if (s[j] === ',' && d === 1 && coma < 0) coma = j; }
        out += k === 'F' ? frac(traducir(s.slice(i + 5, coma), frac, raiz), traducir(s.slice(coma + 1, j), frac, raiz)) : raiz(traducir(s.slice(i + 5, j), frac, raiz));
        i = j + 1;
    }
    return out;
};
const agrupa = (t) => (/^(\d+|\d*[a-z])$/.test(t) ? t : `(${t})`);
// Notación → la de «📋 Copiar» (copiar/nucleoCopiar.js)
export const aCopiar = (s) => traducir(String(s), (n, d) => `⁄{${n}}{${d}}`, (r) => `√{${r}}`);
// Notación → texto en una línea
export const aTexto = (s) => traducir(String(s), (n, d) => `${agrupa(n)}/${/^(\d+|[a-z])$/.test(d) ? d : `(${d})`}`, (r) => `√${agrupa(r)}`)
    .replace(/\^\{x\}/g, 'ˣ').replace(/\^\{y\}/g, 'ʸ').replace(/\^\{([^}]*)\}/g, '^($1)');

// ═════════════════════════════════════════════════════════════════════════════
//  RESOLUCIÓN PASO A PASO DE UN SISTEMA LINEAL 2×2
//  S = [a1, b1, c1, a2, b2, c2] (coeficientes enteros)
// ═════════════════════════════════════════════════════════════════════════════
export const METODOS = [
    { id: 'reduccion', label: '⚡ Reducción' },
    { id: 'sustitucion', label: '💎 Sustitución' },
    { id: 'igualacion', label: '⚖️ Igualación' },
    { id: 'cramer', label: '🎓 Cramer' },
];
export const sol2x2 = ([a, b, c, d, e, f]) => { const D = a * e - b * d; return [(c * e - b * f) / D, (a * f - c * d) / D]; };
// «2·(3) − (5)»: los dos primeros términos con los valores puestos (val[i] = undefined → letra)
const conValores = (k, V, val) => {
    let s = '';
    k.forEach((co, j) => {
        if (!co) return;
        if (val[j] === undefined) { s += term(co, V[j], s === ''); return; }
        const a = Math.abs(co);
        s += `${s ? (co < 0 ? ` ${MENOS} ` : ' + ') : co < 0 ? MENOS : ''}${a === 1 ? (s || co < 0 || val[j] < 0 ? FP(val[j]) : F(val[j])) : `${F(a)}·${FP(val[j])}`}`;
    });
    return s || '0';
};
const comprobacion = (S, V, sol) => ({ t: 'Comprobamos en las dos ecuaciones:', m: [0, 3].map((k) => `${conValores([S[k], S[k + 1]], V, sol)} = ${F(S[k + 2])}  ✔`) });
// k·v = n  →  v = n/k
export const despeje = (k, v, n) => {
    if (k === 1) return [`${v} = ${F(n)}`];
    const l = [`${por(k, v)} = ${F(n)}`];
    if (n === 0) return [...l, `${v} = 0`];
    if (k === -1 || !esEnt(n) || !esEnt(k)) return [...l, `${v} = ${F(n / k)}`];
    const bruta = `FRAC(${F(n)},${F(k)})`;
    return [...l, bruta === F(n / k) ? `${v} = ${bruta}` : `${v} = ${bruta} = ${F(n / k)}`];
};
// Con un valor conocido en la ecuación (a, b, c): despeja la otra
const trasSustituir = (a, b, c, i, val, V) => {
    const k = [a, b], o = 1 - i, v = [undefined, undefined];
    v[i] = val;
    const l = [`${conValores(k, V, v)} = ${F(c)}`, ...despeje(k[o], V[o], c - k[i] * val)];
    return l.filter((t, n) => l.indexOf(t) === n);
};

export const pasos2x2 = (S, metodo = 'reduccion', V = ['x', 'y'], conComprobacion = true) => {
    const [a1, b1, c1, a2, b2, c2] = S;
    const VT = V.map(aTexto); // para los textos
    const E = [[a1, b1, c1], [a2, b2, c2]];
    const sol = sol2x2(S);
    const fin = conComprobacion ? [comprobacion(S, V, sol)] : [];
    if (metodo === 'cramer') {
        const D = a1 * b2 - a2 * b1, Dx = c1 * b2 - c2 * b1, Dy = a1 * c2 - a2 * c1;
        const cuenta = (p, q, r, s) => `${FP(p)}·${FP(q)} ${MENOS} ${FP(r)}·${FP(s)} = ${F(p * q - r * s)}`;
        return [
            { t: 'Determinante de la matriz de coeficientes:', mat: { pre: 'Δ =', det: true, filas: [[a1, b1], [a2, b2]] }, m: [`Δ = ${cuenta(a1, b2, b1, a2)}`] },
            'Como Δ ≠ 0, el sistema es compatible determinado y se puede aplicar la regla de Cramer.',
            { t: `Cambiamos la columna de ${VT[0]} por los términos independientes:`, mat: { pre: `Δ${V[0]} =`, det: true, filas: [[c1, b1], [c2, b2]] }, m: [`Δ${V[0]} = ${cuenta(c1, b2, b1, c2)}`] },
            { t: `Cambiamos la columna de ${VT[1]}:`, mat: { pre: `Δ${V[1]} =`, det: true, filas: [[a1, c1], [a2, c2]] }, m: [`Δ${V[1]} = ${cuenta(a1, c2, c1, a2)}`] },
            { t: 'Dividimos entre Δ:', m: [[V[0], Dx, sol[0]], [V[1], Dy, sol[1]]].map(([v, n, r]) => `${v} = FRAC(Δ${v},Δ) = FRAC(${F(n)},${F(D)})${`FRAC(${F(n)},${F(D)})` === F(r) ? '' : ` = ${F(r)}`}`) },
        ];
    }
    // Alguna ecuación con una sola incógnita: se resuelve directamente
    const cero = E.findIndex((e) => e[0] === 0 || e[1] === 0);
    if (cero >= 0) {
        const e = E[cero], i = e[0] === 0 ? 1 : 0, otra = E[1 - cero];
        return [
            { t: `La ecuación (${cero + 1}) solo tiene una incógnita:`, m: despeje(e[i], V[i], e[2]) },
            { t: `Sustituimos ${VT[i]} = ${aTexto(F(sol[i]))} en la (${2 - cero}):`, m: trasSustituir(otra[0], otra[1], otra[2], i, sol[i], V) },
            ...fin,
        ];
    }
    if (metodo === 'sustitucion') {
        // La incógnita más fácil de despejar: coeficiente 1, −1 o el más pequeño
        const { e, i, k } = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([q, w]) => ({ e: q, i: w, k: E[q][w] })).sort((p, q) => (Math.abs(p.k) - Math.abs(q.k)) || (q.k - p.k))[0];
        const j = 1 - i, A = E[e], B = E[1 - e], sg = k < 0 ? -1 : 1, K = Math.abs(k);
        const n0 = sg * A[2], n1 = -sg * A[j]; // K·v = n0 + n1·w
        const num = suma([n0, ''], [n1, V[j]]), exp = K === 1 ? num : `FRAC(${num},${K})`;
        const g = K === 1 ? 1 : K; // se multiplica todo por K
        const enB = (f, dentro) => (i === 0
            ? `${por(f * B[i], dentro)}${term(f * B[j], V[j], false)}`
            : `${term(f * B[j], V[j], true)}${f * B[i] < 0 ? ` ${MENOS} ` : ' + '}${por(Math.abs(f * B[i]), dentro)}`);
        const lineal = K === 1 ? null : `${i === 0 ? `${por(B[i], `(${num})`)}${term(K * B[j], V[j], false)}` : `${term(K * B[j], V[j], true)}${B[i] < 0 ? ` ${MENOS} ` : ' + '}${por(Math.abs(B[i]), `(${num})`)}`} = ${F(K * B[2])}`;
        const vuelta = n0 + n1 * sol[j];
        const enVuelta = `${n0 ? F(n0) : ''}${n1 < 0 ? (n0 ? ` ${MENOS} ` : MENOS) : n0 ? ' + ' : ''}${Math.abs(n1) === 1 ? FP(sol[j]) : `${F(Math.abs(n1))}·${FP(sol[j])}`}`;
        return [
            { t: `Despejamos ${VT[i]} en la ecuación (${e + 1}):`, m: [...(k === 1 ? [] : [`${por(k, V[i])} = ${suma([A[2], ''], [-A[j], V[j]])}`]), `${V[i]} = ${exp}`] },
            { t: `Sustituimos esa expresión en la ecuación (${2 - e}):`, m: [`${enB(1, K === 1 ? `(${num})` : exp)} = ${F(B[2])}`] },
            ...(lineal ? [{ t: `Multiplicamos todo por ${K} para quitar el denominador:`, m: [lineal] }] : []),
            { t: 'Quitamos paréntesis y agrupamos:', m: [`${suma([B[i] * n0, ''], [B[i] * n1, V[j]], [g * B[j], V[j]])} = ${F(g * B[2])}`, ...despeje(B[i] * n1 + g * B[j], V[j], g * B[2] - B[i] * n0)] },
            { t: `Volvemos al despeje con ${VT[j]} = ${aTexto(F(sol[j]))}:`, m: [`${V[i]} = ${K === 1 ? enVuelta : `FRAC(${enVuelta},${K})`}${K === 1 || !esEnt(vuelta) ? '' : ` = FRAC(${F(vuelta)},${K})`} = ${F(sol[i])}`] },
            ...fin,
        ];
    }
    if (metodo === 'igualacion') {
        const i = Math.abs(a1) + Math.abs(a2) <= Math.abs(b1) + Math.abs(b2) ? 0 : 1, j = 1 - i;
        const [p, q] = E.map((e) => { const s = e[i] < 0 ? -1 : 1; return { K: Math.abs(e[i]), n: suma([s * e[2], ''], [-s * e[j], V[j]]), c: s * e[2], k: -s * e[j] }; });
        const exp = [p, q].map((d) => (d.K === 1 ? d.n : `FRAC(${d.n},${d.K})`));
        const L = mcm(p.K, q.K), kp = L / p.K, kq = L / q.K;
        return [
            { t: `Despejamos ${VT[i]} en las dos ecuaciones:`, m: exp.map((x) => `${V[i]} = ${x}`) },
            { t: 'Igualamos las dos expresiones:', m: [`${exp[0]} = ${exp[1]}`] },
            ...(L === 1 ? [] : [{ t: `Multiplicamos los dos miembros por ${L}:`, m: [`${kp === 1 ? p.n : `${kp}(${p.n})`} = ${kq === 1 ? q.n : `${kq}(${q.n})`}`] }]),
            { t: `Llevamos las ${VT[j]} a un miembro y los números al otro:`, m: [`${suma([kp * p.k, V[j]], [-kq * q.k, V[j]])} = ${suma([kq * q.c, ''], [-kp * p.c, ''])}`, ...despeje(kp * p.k - kq * q.k, V[j], kq * q.c - kp * p.c)] },
            { t: `Sustituimos ${VT[j]} = ${aTexto(F(sol[j]))} en la ecuación (1):`, m: trasSustituir(a1, b1, c1, j, sol[j], V) },
            ...fin,
        ];
    }
    // Reducción: se elimina la incógnita que menos multiplicaciones necesita
    const coste = (w) => { const L = mcm(E[0][w], E[1][w]); return L / Math.abs(E[0][w]) + L / Math.abs(E[1][w]) + (E[0][w] * E[1][w] > 0 ? 0.5 : 0); };
    const i = coste(0) <= coste(1) ? 0 : 1, j = 1 - i, L = mcm(E[0][i], E[1][i]);
    const k1 = L / Math.abs(E[0][i]);
    const k2 = (L / Math.abs(E[1][i])) * (E[0][i] * E[1][i] > 0 ? -1 : 1);
    const M1 = E[0].map((v) => v * k1), M2 = E[1].map((v) => v * k2);
    const mult = [k1 !== 1 && `la (1) por ${dec(k1)}`, k2 !== 1 && `la (2) por ${k2 < 0 ? `(${dec(k2)})` : dec(k2)}`].filter(Boolean).join(' y ');
    return [
        mult
            ? { t: `Para eliminar la ${VT[i]}, multiplicamos ${mult}:`, sis: [fila(M1.slice(0, 2), M1[2], V), fila(M2.slice(0, 2), M2[2], V)] }
            : `Los coeficientes de ${VT[i]} ya son opuestos: podemos sumar directamente.`,
        { t: 'Sumamos las dos ecuaciones:', m: despeje(M1[j] + M2[j], V[j], M1[2] + M2[2]) },
        { t: `Sustituimos ${VT[j]} = ${aTexto(F(sol[j]))} en la ecuación (1):`, m: trasSustituir(a1, b1, c1, j, sol[j], V) },
        ...fin,
    ];
};
// Divide una ecuación [a, b, c] entre su m.c.d. (y la primera, positiva)
export const simplificar = (e) => {
    const g = e.reduce((m, v) => mcd(m, v), 0) || 1, s = e.find((v) => v) < 0 ? -1 : 1;
    return e.map((v) => (v * s) / g || 0);
};

// ═════════════════════════════════════════════════════════════════════════════
//  GAUSS (enteros): matrices paso a paso y clasificación
//  A: filas [coef…, término independiente]
// ═════════════════════════════════════════════════════════════════════════════
// conEcuaciones: la forma de 4.º de ESO (las ecuaciones enteras en vez de la matriz)
export const gauss = (A0, V, conEcuaciones = false) => {
    const n = V.length;
    const A = A0.map((f) => [...f]);
    const ec = (f) => fila(f.slice(0, n), f[n], V);
    const copia = () => ({ amp: true, filas: A.map((f) => [...f]) });
    const vista = () => (conEcuaciones ? { sis: A.map(ec) } : { mat: copia() });
    const pasos = [conEcuaciones
        ? { t: 'Numeramos las ecuaciones. La idea: usar la (1) para quitar la ' + V[0] + ' de las otras dos y, después, la (2) para quitar la ' + V[1] + ' de la (3).', sis: A.map((f, i) => `(${i + 1})   ${ec(f)}`) }
        : { t: 'Matriz ampliada del sistema:', mat: copia() }];
    let r = 0;
    for (let c = 0; c < n && r < A.length; c++) {
        // pivote: ±1 si lo hay; si no, el menor
        let p = -1;
        for (let i = r; i < A.length; i++) if (A[i][c] && (p < 0 || Math.abs(A[i][c]) < Math.abs(A[p][c]))) p = i;
        if (p < 0) continue;
        if (p !== r) { [A[p], A[r]] = [A[r], A[p]]; pasos.push(conEcuaciones ? { t: `Cambiamos el orden de las ecuaciones (${r + 1}) y (${p + 1}) para que la (${r + 1}) tenga ${V[c]}:`, ...vista() } : { t: 'Intercambiamos filas para tener un pivote más cómodo:', m: [`F${r + 1} ↔ F${p + 1}`], mat: copia() }); }
        const ops = [];
        for (let i = r + 1; i < A.length; i++) {
            if (!A[i][c]) continue;
            const g = mcd(A[i][c], A[r][c]);
            let u = A[r][c] / g, w = A[i][c] / g;
            if (u < 0) { u = -u; w = -w; }
            A[i] = A[i].map((v, k) => u * v - w * A[r][k] || 0);
            ops.push(conEcuaciones
                ? `${u === 1 ? '' : `${u}·`}(${i + 1}) ${w < 0 ? '+' : MENOS} ${Math.abs(w) === 1 ? '' : `${Math.abs(w)}·`}(${r + 1}):   ${ec(A[i])}`
                : `F${i + 1} → ${u === 1 ? '' : u}F${i + 1} ${w < 0 ? '+' : MENOS} ${Math.abs(w) === 1 ? '' : Math.abs(w)}F${r + 1}`);
        }
        if (ops.length) pasos.push(conEcuaciones
            ? { t: `Quitamos la ${V[c]} de ${ops.length > 1 ? 'las ecuaciones de abajo' : 'la ecuación de abajo'} combinándola${ops.length > 1 ? 's' : ''} con la (${r + 1}):`, m: ops }
            : { t: `Hacemos ceros debajo del pivote (columna ${c + 1}):`, m: ops, mat: copia() });
        r++;
    }
    const rango = r, imposible = A.find((f) => f.slice(0, n).every((v) => !v) && f[n]);
    const tipo = imposible ? 'SI' : rango < n ? 'SCI' : 'SCD';
    let sol = null;
    if (tipo === 'SCD') {
        sol = Array(n).fill(0);
        pasos.push({ t: conEcuaciones ? 'Queda un sistema escalonado (cada ecuación tiene una incógnita menos):' : 'Escribimos el sistema escalonado:', sis: A.slice(0, n).map((f) => fila(f.slice(0, n), f[n], V)) });
        const l = [];
        for (let i = n - 1; i >= 0; i--) {
            let s = A[i][n];
            for (let k = i + 1; k < n; k++) s -= A[i][k] * sol[k];
            sol[i] = s / A[i][i] || 0;
            // con los valores ya conocidos puestos: 2y + 3·(−1) = 5
            let conocidos = term(A[i][i], V[i], true);
            for (let k = i + 1; k < n; k++) if (A[i][k]) conocidos += ` ${A[i][k] < 0 ? MENOS : '+'} ${Math.abs(A[i][k]) === 1 ? '' : `${F(Math.abs(A[i][k]))}·`}${FP(sol[k])}`;
            const lineas = [...(conocidos !== term(A[i][i], V[i], true) ? [`${conocidos} = ${F(A[i][n])}`] : []), ...(A[i][i] === 1 ? [] : [`${por(A[i][i], V[i])} = ${F(s)}`]), `${V[i]} = ${F(sol[i])}`];
            l.push(lineas.join('   ⇒   '));
        }
        pasos.push({ t: 'Despejamos de abajo arriba, sustituyendo las que ya conocemos:', m: l });
    } else if (tipo === 'SI') {
        pasos.push({ t: 'Hay una fila imposible:', m: [`0 = ${F(imposible[n])}`] }, 'El sistema es incompatible: no tiene solución.');
    } else pasos.push({ t: 'Hay una fila de ceros, es decir:', m: ['0 = 0'] }, 'Quedan menos ecuaciones que incógnitas: el sistema es compatible indeterminado (infinitas soluciones).');
    return { pasos, sol, tipo, rango, A };
};
