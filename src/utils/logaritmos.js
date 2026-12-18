// ─────────────────────────────────────────────────────────────────────────────
//  Logaritmos: generadores compartidos por la app Potencias y Raíces y las fichas
//  (fichas/fuentes/numeros.js → Centro PDF). Cada generador devuelve DATOS:
//    { m, t, val, tol?, dato?, datoT?, sm, st, pasos }
//  · m / sm / dato → notación de utils/MathRender (LOG(base¦arg), FRAC, SQRT, ROOT, ^{…})
//  · t / st / datoT → texto plano (log₂ 8, √2, 1/8) para claves, opciones y respaldo
//  · val → valor numérico de la respuesta (entero, fracción o decimal)
//  LOG(¦x) sin base = logaritmo decimal (log x).
// ─────────────────────────────────────────────────────────────────────────────

const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[R(0, arr.length - 1)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const supT = (n) => String(n).split('').map((c) => SUP[c] || c).join('');
const SUBD = '₀₁₂₃₄₅₆₇₈₉';

// ─── Notación ────────────────────────────────────────────────────────────────
export const logM = (b, x) => `LOG(${b == null || b === 10 ? '' : b}¦${x})`;
export const logT = (b, x) => {
  if (b == null || b === '' || b === 10) return `log ${x}`;
  const s = String(b);
  const sub = /^\d+$/.test(s) ? s.replace(/\d/g, (d) => SUBD[d]) : s === 'x' ? 'ₓ' : s === 'a' ? 'ₐ' : `_(${s})`;
  return `log${sub} ${x}`;
};
const rootM = (n, x) => (n === 2 ? `SQRT(${x})` : `ROOT(${n},${x})`);
const rootT = (n, x) => {
  const t = String(x), simple = /^[\da-z]+$/.test(t);
  return (n === 2 ? '√' : n === 3 ? '∛' : n === 4 ? '∜' : `${supT(n)}√`) + (simple ? t : `(${t})`);
};
const powM = (a, m) => (m === 1 ? `${a}` : `${a}^{${m}}`);
const powT = (a, m) => (m === 1 ? `${a}` : `${a}${supT(m)}`);
const reduce = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
export const fracM = (n, d = 1) => { const [a, b] = reduce(n, d); const s = a < 0 ? '−' : ''; return b === 1 ? `${s}${Math.abs(a)}` : `${s}FRAC(${Math.abs(a)},${b})`; };
export const fracT = (n, d = 1) => { const [a, b] = reduce(n, d); const s = a < 0 ? '−' : ''; return b === 1 ? `${s}${Math.abs(a)}` : `${s}${Math.abs(a)}/${b}`; };
const decT = (v, dec = 3) => (Math.round(v * 10 ** dec) / 10 ** dec).toFixed(dec).replace('-', '−').replace('.', ',');
// Exponente en MathRender: entero o fracción (con signo delante)
const expM = (n, d = 1) => { const [a, b] = reduce(n, d); return b === 1 ? `${a}` : `${a < 0 ? '-' : ''}FRAC(${Math.abs(a)},${b})`; };
const conParen = (t) => (/[·/ ]/.test(t) ? `(${t})` : t);

// ─── 1. Calcular logaritmos (exponente entero, también negativo) ────────────
export function datosLogCalc() {
  // Base fraccionaria: log_{1/2} 8 = −3
  if (Math.random() < 0.18) {
    const c = pick([2, 3, 5]), k = R(1, c === 2 ? 5 : 3), A = c ** k, inv = Math.random() < 0.5;
    const bM = `FRAC(1,${c})`, bT = `1/${c}`;
    const argM = inv ? `FRAC(1,${A})` : `${A}`, argT = inv ? `(1/${A})` : `${A}`;
    const val = inv ? k : -k;
    return { m: logM(bM, argM), t: logT(bT, argT), val, sm: fracM(val), st: fracT(val),
      pasos: [{ m: `${argM} = (FRAC(1,${c}))^{${val}}` }, 'El logaritmo es el exponente al que hay que elevar la base.'] };
  }
  let b, e, A;
  do { b = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]); e = pick([-3, -2, -1, 0, 1, 2, 3, 4, 5]); A = b ** Math.abs(e); } while (A > 1000 || (e === 1 && Math.random() < 0.7) || (e === 0 && Math.random() < 0.6));
  let argM, argT;
  if (e >= 0) { argM = argT = `${A}`; }
  else if (b === 10) { argM = argT = (10 ** e).toFixed(-e).replace('.', ','); }
  else { argM = `FRAC(1,${A})`; argT = `(1/${A})`; }
  const pasos = e === 0
    ? [{ m: `${b}^{0} = 1` }, 'Todo número (≠ 0) elevado a 0 es 1: el logaritmo de 1 es 0 en cualquier base.']
    : [{ m: `${argM} = ${b}^{${e}}` }, e < 0 ? 'Exponente negativo: a⁻ⁿ = 1/aⁿ' : 'Escribe el número como potencia de la base.'];
  return { m: logM(b, argM), t: logT(b, argT), val: e, sm: `${e}`, st: fracT(e), pasos };
}

// ─── 2. Exponentes fraccionarios (raíces y bases que son potencias) ─────────
export function datosLogFrac() {
  const t = pick(['raiz', 'raiz', 'basePot', 'basePot', 'mixto']);
  if (t === 'raiz') {
    let b, n, m;
    do { b = pick([2, 3, 5, 7, 10]); n = pick([2, 3, 4, 5]); m = R(1, n + 1); } while (m % n === 0 || b ** m > 1000);
    const radM = b ** m <= 125 ? `${b ** m}` : powM(b, m), radT = b ** m <= 125 ? `${b ** m}` : powT(b, m);
    const inv = Math.random() < 0.3;
    const argM = inv ? `FRAC(1,${rootM(n, radM)})` : rootM(n, radM);
    const argT = inv ? `(1/${rootT(n, radT)})` : rootT(n, radT);
    const val = (inv ? -m : m) / n;
    return { m: logM(b, argM), t: logT(b, argT), val, sm: fracM(inv ? -m : m, n), st: fracT(inv ? -m : m, n),
      pasos: [{ m: `${argM} = ${b}^{${expM(inv ? -m : m, n)}}` }, 'Toda raíz es una potencia de exponente fraccionario: ⁿ√aᵐ = a^(m/n).'] };
  }
  if (t === 'basePot') {
    let p, i, j;
    do { p = pick([2, 3, 5]); i = R(2, 4); j = R(1, 5); } while (j % i === 0 || p ** i > 125 || p ** j > 625);
    const B = p ** i, A = p ** j, inv = Math.random() < 0.3;
    const argM = inv ? `FRAC(1,${A})` : `${A}`, argT = inv ? `(1/${A})` : `${A}`;
    const num = inv ? -j : j;
    return { m: logM(B, argM), t: logT(B, argT), val: num / i, sm: fracM(num, i), st: fracT(num, i),
      pasos: [{ m: `${B} = ${p}^{${i}}     ${argM} = ${p}^{${num}}` }, { m: `(${p}^{${i}})^{x} = ${p}^{${num}}  ⇒  ${i}x = ${num}  ⇒  x = ${fracM(num, i)}` }] };
  }
  // mixto: log₂ (4√2) = 5/2 · log₃ (√3 / 9) = −3/2
  let b, k, n;
  do { b = pick([2, 3, 5]); k = R(1, 3); n = pick([2, 3]); } while (b ** k > 125);
  const inv = Math.random() < 0.35;
  const argM = inv ? `FRAC(${rootM(n, b)},${b ** k})` : `${b ** k}${rootM(n, b)}`;
  const argT = inv ? `(${rootT(n, b)}/${b ** k})` : `(${b ** k}${rootT(n, b)})`;
  const num = inv ? 1 - k * n : k * n + 1;
  return { m: logM(b, argM), t: logT(b, argT), val: num / n, sm: fracM(num, n), st: fracT(num, n),
    pasos: [{ m: `${argM} = ${b}^{${inv ? -k : k}} * ${b}^{FRAC(1,${n})} = ${b}^{${expM(num, n)}}` }, 'Producto de potencias de igual base: se suman los exponentes.'] };
}

// ─── 3. Hallar la base o el argumento (aplicar la definición) ───────────────
export function datosLogIncog() {
  if (Math.random() < 0.5) {
    // Hallar la base
    if (Math.random() < 0.2) {
      const b = R(2, 12);
      return { m: `${logM('x', b)} = FRAC(1,2)`, t: `${logT('x', b)} = 1/2`, val: b * b, sm: `x = ${b * b}`, st: `x = ${b * b}`,
        pasos: [{ m: `x^{FRAC(1,2)} = ${b}  ⇒  SQRT(x) = ${b}  ⇒  x = ${b * b}` }] };
    }
    let b, e, A;
    do { b = pick([2, 3, 4, 5, 6, 7, 10]); e = pick([2, 3, 4, -1, -2, -3]); A = b ** Math.abs(e); } while (A > 1000);
    const argM = e > 0 ? `${A}` : `FRAC(1,${A})`, argT = e > 0 ? `${A}` : `(1/${A})`;
    return { m: `${logM('x', argM)} = ${e}`, t: `${logT('x', argT)} = ${fracT(e)}`, val: b, sm: `x = ${b}`, st: `x = ${b}`,
      pasos: [{ m: `x^{${e}} = ${argM}  ⇒  x = ${b}` }, 'Por la definición: logₓ A = n  ⇔  xⁿ = A'] };
  }
  // Hallar el argumento
  if (Math.random() < 0.35) {
    let c, n, m;
    do { c = pick([2, 3, 4, 5]); n = pick([2, 3]); m = pick([1, 2, 3, -1, -2]); } while (c ** n > 125 || m % n === 0 || c ** Math.abs(m) > 125);
    const B = c ** n, X = c ** Math.abs(m);
    return { m: `${logM(B, 'x')} = ${expM(m, n)}`, t: `${logT(B, 'x')} = ${fracT(m, n)}`, val: m > 0 ? X : 1 / X, sm: `x = ${m > 0 ? X : `FRAC(1,${X})`}`, st: `x = ${m > 0 ? X : `1/${X}`}`,
      pasos: [{ m: `x = ${B}^{${expM(m, n)}} = (${c}^{${n}})^{${expM(m, n)}} = ${c}^{${m}}${m > 0 ? '' : ` = FRAC(1,${X})`}` }] };
  }
  let b, e, A;
  do { b = pick([2, 3, 4, 5, 10]); e = pick([-3, -2, -1, 2, 3, 4, 5]); A = b ** Math.abs(e); } while (A > 1000);
  const solM = e > 0 ? `${A}` : (b === 10 ? (10 ** e).toFixed(-e).replace('.', ',') : `FRAC(1,${A})`);
  const solT = e > 0 ? `${A}` : (b === 10 ? (10 ** e).toFixed(-e).replace('.', ',') : `1/${A}`);
  return { m: `${logM(b, 'x')} = ${e}`, t: `${logT(b, 'x')} = ${fracT(e)}`, val: b ** e, sm: `x = ${solM}`, st: `x = ${solT}`,
    pasos: [{ m: `x = ${b}^{${e}} = ${solM}` }, 'Por la definición: log_b x = n  ⇔  x = bⁿ'] };
}

// ─── 4. Propiedades: sumar, restar y combinar logaritmos ────────────────────
const esPotDe = (A, b) => { if (A < b) return A === 1; let x = A; while (x % b === 0) x /= b; return x === 1; };
export function datosLogProp() {
  const t = pick(['suma', 'resta', 'combi']);
  if (t === 'suma') {
    for (;;) {
      const b = pick([6, 10, 10, 12, 15, 18, 20]), k = b === 10 ? R(2, 3) : R(1, 2), P = b ** k;
      if (P > 1000) continue;
      const divs = []; for (let d = 2; d < P; d++) if (P % d === 0 && !esPotDe(d, b) && !esPotDe(P / d, b) && d <= P / d) divs.push(d);
      if (!divs.length) continue;
      const A = pick(divs), B = P / A, [x, y] = Math.random() < 0.5 ? [A, B] : [B, A];
      return { m: `${logM(b, x)} + ${logM(b, y)}`, t: `${logT(b, x)} + ${logT(b, y)}`, val: k, sm: `${k}`, st: `${k}`,
        pasos: ['Suma de logaritmos de igual base = logaritmo del producto:', { m: `${logM(b, `(${x} * ${y})`)} = ${logM(b, P)} = ${logM(b, powM(b, k))} = ${k}` }] };
    }
  }
  if (t === 'resta') {
    for (;;) {
      const b = pick([2, 3, 5, 10, 10]), k = R(1, 3), B = R(2, 15);
      if (esPotDe(B, b) || B * b ** k > 1000) continue;
      const A = B * b ** k, rev = Math.random() < 0.3;
      const [x, y] = rev ? [B, A] : [A, B], val = rev ? -k : k;
      return { m: `${logM(b, x)} − ${logM(b, y)}`, t: `${logT(b, x)} − ${logT(b, y)}`, val, sm: fracM(val), st: fracT(val),
        pasos: ['Resta de logaritmos de igual base = logaritmo del cociente:', { m: `${logM(b, `FRAC(${x},${y})`)} = ${logM(b, rev ? `FRAC(1,${b ** k})` : b ** k)} = ${val}` }] };
    }
  }
  for (;;) {
    const b = pick([2, 3, 6, 10, 10]), k = R(1, 3), A = pick([2, 3, 4, 5]), c = pick([2, 3]), C = R(2, 12);
    if (esPotDe(A, b) || C === A) continue;
    const top = b ** k * C, Ac = A ** c;
    if (top % Ac !== 0) continue;
    const B = top / Ac;
    if (B < 2 || B > 999 || B === C || B === A || esPotDe(B, b)) continue;
    return { m: `${c} ${logM(b, A)} + ${logM(b, B)} − ${logM(b, C)}`, t: `${c}·${logT(b, A)} + ${logT(b, B)} − ${logT(b, C)}`, val: k, sm: `${k}`, st: `${k}`,
      pasos: [{ m: `${c} ${logM(b, A)} = ${logM(b, `${A}^{${c}}`)} = ${logM(b, Ac)}` }, { m: `${logM(b, `FRAC(${Ac} * ${B},${C})`)} = ${logM(b, b ** k)} = ${k}` }] };
  }
}

// ─── 5. Conocidos dos logaritmos, calcular otros ─────────────────────────────
const L2 = 0.301, L3 = 0.477;
export const DATO_LOG23 = { m: `${logM(10, 2)} = 0,301     ${logM(10, 3)} = 0,477`, t: 'log 2 = 0,301 y log 3 = 0,477' };
const decimalExacto = (num, den) => {
  let d = den; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
  if (d !== 1) return null;
  for (let k = 0; k <= 4; k++) { const v = (num / den) * 10 ** k; if (Math.abs(v - Math.round(v)) < 1e-9) return (num / den).toFixed(k).replace('.', ','); }
  return null;
};
// Términos «2 log 2 + log 3 − 1»
const sumaTerm = (pares) => {
  const out = [];
  pares.forEach(([c, txtM]) => {
    if (!c) return;
    const abs = Math.abs(c), s = c < 0 ? '−' : '+';
    const t = txtM === '1' ? `${abs}` : `${abs === 1 ? '' : `${abs} `}${txtM}`;
    out.push(out.length ? `${s} ${t}` : `${c < 0 ? '−' : ''}${t}`);
  });
  return out.join(' ') || '0';
};
function conocidosDecimal() {
  for (;;) {
    const p = R(-2, 4), q = R(-2, 3), r = pick([0, 0, 0, 1, -1, -1, -2, 2]);
    if (p === 0 && q === 0) continue;
    const num = 2 ** Math.max(p, 0) * 3 ** Math.max(q, 0) * 10 ** Math.max(r, 0);
    const den = 2 ** Math.max(-p, 0) * 3 ** Math.max(-q, 0) * 10 ** Math.max(-r, 0);
    const g = gcd(num, den), N = num / g, D = den / g;
    if (N > 1000 || D > 100 || (D === 1 && N <= 3)) continue;
    const dec = decimalExacto(N, D);
    if (!dec && D > 27) continue;
    const xM = dec || `FRAC(${N},${D})`, xT = dec || `(${N}/${D})`;
    const raiz = D === 1 && N <= 200 && Math.random() < 0.25 ? pick([2, 3]) : 1;
    const valExp = p * L2 + q * L3 + r;
    const val = Math.round((valExp / raiz) * 1000) / 1000;
    const argM = raiz > 1 ? rootM(raiz, xM) : xM, argT = raiz > 1 ? rootT(raiz, xT) : xT;
    const fact = [[2, p], [3, q], [10, r]].filter(([, e]) => e).map(([b, e]) => powM(b, e)).join(' * ');
    const terminos = sumaTerm([[p, logM(10, 2)], [q, logM(10, 3)], [r, '1']]);
    const nums = sumaTerm([[p, '0,301'], [q, '0,477'], [r, '1']]).replace(/(\d) (0,)/g, '$1 * $2');
    const pasos = [
      { m: `${xM} = ${fact}` },
      raiz > 1 ? { m: `${logM(10, argM)} = FRAC(1,${raiz}) ${logM(10, xM)}` } : 'Logaritmo de un producto = suma; de un cociente = resta; de una potencia = exponente · log',
      { m: `${raiz > 1 ? `FRAC(1,${raiz})(${terminos})` : terminos} = ${raiz > 1 ? `FRAC(1,${raiz})(${nums})` : nums} = ${decT(val)}` },
      'log 10 = 1',
    ];
    return { m: logM(10, argM), t: logT(10, argT), val, tol: 0.0015, dato: DATO_LOG23.m, datoT: DATO_LOG23.t, sm: decT(val), st: decT(val), pasos };
  }
}
function conocidosLetras() {
  let m, n; do { m = R(-3, 4); n = R(-3, 4); } while (!m || !n || m === n);
  let al, be, ga, idx;
  do { al = pick([1, 2, 3, -1, -2]); be = pick([0, 1, 2, 3, -1, -2]); ga = pick([0, 0, 0, 1, -1]); idx = pick([1, 1, 1, 2, 3]); } while ((al < 0 && be <= 0 && ga <= 0) || (idx > 1 && al % idx === 0 && be % idx === 0 && ga % idx === 0));
  const fac = [['a', ga], ['x', al], ['y', be]].filter(([, e]) => e);
  const arriba = fac.filter(([, e]) => e > 0), abajo = fac.filter(([, e]) => e < 0);
  const prodM = (l) => l.map(([v, e]) => powM(v, Math.abs(e))).join(' * ') || '1';
  const prodT = (l) => l.map(([v, e]) => powT(v, Math.abs(e))).join('·') || '1';
  let inM = abajo.length ? `FRAC(${prodM(arriba)},${prodM(abajo)})` : prodM(arriba);
  let inT = abajo.length ? `${conParen(prodT(arriba))}/${conParen(prodT(abajo))}` : prodT(arriba);
  const argM = idx > 1 ? rootM(idx, inM) : (abajo.length || arriba.length < 2 ? inM : `(${inM})`);
  const argT = idx > 1 ? rootT(idx, inT) : conParen(inT);
  const num = al * m + be * n + ga;
  const dato = `${logM('a', 'x')} = ${m}     ${logM('a', 'y')} = ${n}`;
  const datoT = `${logT('a', 'x')} = ${fracT(m)} y ${logT('a', 'y')} = ${fracT(n)}`;
  const terminos = sumaTerm([[al, logM('a', 'x')], [be, logM('a', 'y')], [ga, '1']]);
  const nums = sumaTerm([[al, `(${m})`], [be, `(${n})`], [ga, '1']]).replace(/(\d) \(/g, '$1 * (');
  const envol = (s) => (idx > 1 ? `FRAC(1,${idx})(${s})` : s);
  return { m: logM('a', argM), t: logT('a', argT), val: num / idx, dato, datoT, sm: fracM(num, idx), st: fracT(num, idx),
    pasos: [{ m: `${logM('a', argM)} = ${envol(terminos)}` }, { m: `${envol(nums)} = ${fracM(num, idx)}` }, 'logₐ a = 1'] };
}
export function datosLogConocidos(tipo) {
  const t = tipo || (Math.random() < 0.55 ? 'decimal' : 'letras');
  return t === 'decimal' ? conocidosDecimal() : conocidosLetras();
}
