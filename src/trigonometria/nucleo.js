// ─────────────────────────────────────────────────────────────────────────────
//  TRIGONOMETRÍA · utilidades comunes (sin React)
//  Notación matemática de utils/MathRender. En FRAC se separa con «¦» para
//  poder llevar decimales con coma dentro: FRAC(5,2¦sen 30°).
// ─────────────────────────────────────────────────────────────────────────────
export const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
export const red = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

/** Número en español: coma decimal, signo «−» y `d` decimales como mucho */
export const n = (x, d = 2) => { const v = red(x, d); return (v < 0 ? '−' : '') + String(Math.abs(v)).replace('.', ','); };
export const gr = (x, d = 2) => `${n(x, d)}°`;
export const f = (a, b) => `FRAC(${a}¦${b})`;
export const raiz = (x) => `SQRT(${x})`;
/** Fracción simplificada: en texto «3/5» y en notación FRAC */
export const simp = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = mcd(a, b) || 1; return [a / g, b / g]; };
export const fTxt = (a, b) => { const [x, y] = simp(a, b); return `${x < 0 ? '−' : ''}${Math.abs(x)}${y === 1 ? '' : `/${y}`}`; };
export const fMat = (a, b) => { const [x, y] = simp(a, b); return y === 1 ? n(x) : `${x < 0 ? '−' : ''}${f(Math.abs(x), y)}`; };

export const RAD = Math.PI / 180;
export const sen = (g) => Math.sin(g * RAD);
export const cos = (g) => Math.cos(g * RAD);
export const tg = (g) => Math.tan(g * RAD);
export const asen = (x) => Math.asin(Math.max(-1, Math.min(1, x))) / RAD;
export const acos = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / RAD;
export const atg = (x) => Math.atan(x) / RAD;

/** Paso de la solución: explicación + líneas de cálculo */
export const P = (t, ...m) => ({ t, m });

// Tolerancia: se aceptan los redondeos intermedios habituales
export const tolDe = (v, u) => (u === '°' ? 0.35 : Math.max(0.06, Math.abs(v) * 0.008));
/** Respuesta numérica con distractores (errores típicos en `malos`) */
export const resp = (etiqueta, v, unidad, malos = [], tol) => {
    const d = u2(v);
    const out = new Set();
    [...malos, v * 1.22, v * 0.81, v * 1.48, v * 0.62, v + (unidad === '°' ? 7 : v * 0.35)].forEach((x) => {
        if (Number.isFinite(x) && x > 0 && Math.abs(x - v) > 2 * tolDe(v, unidad) && out.size < 5 && !(unidad === '°' && x >= 180)) out.add(n(x, d));
    });
    return { etiqueta, tipo: 'num', v: red(v, 4), unidad, tol: tol ?? tolDe(v, unidad), vTxt: n(v, d), distractores: [...out] };
};
const u2 = (v) => (Math.abs(v) >= 1000 ? 1 : 2);
/** Respuesta de elegir: opciones en notación matemática o texto */
export const opcion = (v, malas, etiqueta) => ({ etiqueta, tipo: 'opcion', v, opciones: barajar([v, ...[...new Set(malas)].filter((x) => x !== v).slice(0, 3)]) });

export const ternas = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];

// ── Valores exactos (múltiplos de 30 y 45) ───────────────────────────────────
const PRIMERO = { sen: { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' }, tg: { 0: '0', 30: '√3/3', 45: '1', 60: '√3', 90: 'no existe' } };
export const norm360 = (g) => ((g % 360) + 360) % 360;
export const cuadranteDe = (g) => { const x = norm360(g); return x % 90 === 0 ? 0 : Math.floor(x / 90) + 1; };
export const ROMANO = ['', 'I', 'II', 'III', 'IV'];
/** Ángulo del primer cuadrante con las mismas razones (salvo el signo) */
export const referencia = (g) => { const x = norm360(g); return x <= 90 ? x : x <= 180 ? 180 - x : x <= 270 ? x - 180 : 360 - x; };
export const signoDe = (raz, g) => { const v = raz === 'sen' ? sen(g) : raz === 'cos' ? cos(g) : tg(g); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; };
export function exacto(raz, g) {
    const r = referencia(g);
    const v = raz === 'sen' ? PRIMERO.sen[r] : raz === 'cos' ? PRIMERO.sen[90 - r] : PRIMERO.tg[r];
    if (v === undefined || v === 'no existe' || v === '0') return v;
    return signoDe(raz, g) < 0 ? `−${v}` : v;
}
/** «−√3/2» → notación de MathRender */
export const exMat = (t) => {
    const s = String(t);
    const neg = s.startsWith('−') ? '−' : '';
    const [a, b] = s.replace('−', '').split('/');
    const r = (x) => x.replace(/√(\d+)/g, 'SQRT($1)');
    return neg + (b ? f(r(a), r(b)) : r(a));
};
/** Grados → texto en radianes: 150 → «5π/6» */
export const radTxt = (g) => {
    if (g === 0) return '0';
    const [a, b] = simp(Math.abs(g), 180);
    return `${g < 0 ? '−' : ''}${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`;
};
export const radMat = (g) => { if (!g) return '0'; const [a, b] = simp(Math.abs(g), 180); const t = `${a === 1 ? '' : a}π`; return (g < 0 ? '−' : '') + (b === 1 ? t : f(t, b)); };
