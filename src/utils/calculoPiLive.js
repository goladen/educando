// 🧮 Cálculo PiKT: el PiLive de cálculo que viene por defecto (no está en Firestore, se genera
// en el momento). TODAS las respuestas son enteros de 0 a 99, para que valga igual en vivo, solo,
// con tarjetas A-D, con tarjetas de números y con mandos. Cada pregunta lleva sus 4 opciones.
import { barajar } from './normalizarPreguntas';

const az = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const uno = (l) => l[az(0, l.length - 1)];
const SUP = '⁰¹²³⁴⁵⁶⁷';

function conResto(n) {
  const d = n === 0 ? az(2, 5) : n === 1 ? az(3, 9) : az(6, 12);
  const q = n === 0 ? az(1, 5) : n === 1 ? az(3, 10) : az(8, 40);
  return [d * q + az(1, d - 1), d];
}

// Cada generador recibe el nivel (0 fácil, 1 medio, 2 difícil) y devuelve [enunciado, resultado]
const GEN = {
  SUMA: (n) => {
    if (n === 0) { const a = az(1, 10), b = az(1, 10); return [`${a} + ${b}`, a + b]; }
    if (n === 1) { const r = az(21, 99), a = az(10, r - 2); return [`${a} + ${r - a}`, r]; }
    const a = az(8, 40), b = az(8, 30), c = az(6, 29); return [`${a} + ${b} + ${c}`, a + b + c];
  },
  RESTA: (n) => {
    if (n === 0) { const a = az(2, 20), b = az(1, Math.min(10, a)); return [`${a} - ${b}`, a - b]; }
    if (n === 1) { const a = az(21, 99), b = az(11, a); return [`${a} - ${b}`, a - b]; }
    const b = az(110, 880), r = az(12, 99); return [`${b + r} - ${b}`, r];
  },
  MULT: (n) => {
    if (n === 0) { const a = az(1, 5), b = az(1, 10); return [`${a} · ${b}`, a * b]; }
    if (n === 1) { const a = az(3, 9), b = az(3, 10); return [`${a} · ${b}`, a * b]; }
    const a = az(2, 8), b = az(11, Math.floor(99 / a)); return Math.random() < 0.5 ? [`${a} · ${b}`, a * b] : [`${b} · ${a}`, a * b];
  },
  DIV: (n) => {
    const d = n === 0 ? az(1, 5) : n === 1 ? az(3, 10) : az(3, 12);
    const q = n === 0 ? az(1, 10) : n === 1 ? az(2, 10) : az(11, 60);
    return [`${d * q} : ${d}`, q];
  },
  COCIENTE: (n) => { const [D, d] = conResto(n); return [`${D} : ${d} → ¿cociente entero?`, Math.floor(D / d)]; },
  RESTO: (n) => { const [D, d] = conResto(n); return [`${D} : ${d} → ¿resto?`, D % d]; },
  COMBINADA: (n) => {
    const a = az(2, 9), b = az(2, 9), c = az(2, 9), d = az(2, 9);
    if (n === 0) return uno([
      () => [`${a + b} - ${b} + ${c}`, a + c],
      () => [`${c} + ${a} · ${b}`, c + a * b],
      () => [`${a} · ${b} - ${c}`, a * b - c],
      () => [`${a * b} : ${b} + ${c}`, a + c],
    ])();
    if (n === 1) return uno([
      () => [`(${a} + ${b}) · ${c}`, (a + b) * c],
      () => [`${a} · (${b + c} - ${c})`, a * b],
      () => [`${a} · ${b} + ${c} · ${d}`, a * b + c * d],
      () => [`${c} + ${a * b} : ${b}`, c + a],
      () => [`(${a * b + c} - ${c}) : ${b}`, a],
      () => [`${a * 10} - ${b} · ${c}`, a * 10 - b * c],
    ])();
    return uno([
      () => [`${a} · (${b} + ${c}) - ${d}`, a * (b + c) - d],
      () => [`${a * b} : ${b} + ${c} · ${d}`, a + c * d],
      () => [`(${a} + ${b}) · (${c + d} - ${d})`, (a + b) * c],
      () => [`${a}² + ${b} · ${c}`, a * a + b * c],
      () => [`(${a * b + c} - ${c}) : ${a} + ${d}²`, b + d * d],
      () => [`100 - ${a} · (${b} + ${c})`, 100 - a * (b + c)],
      () => [`${a} · ${b} - ${c * d} : ${d} + ${d}`, a * b - c + d],
    ])();
  },
  FALTA: (n) => {
    const M = [10, 50, 99][n];
    const r = az(1, M), x = az(1, M);
    const k = az(2, n === 0 ? 5 : 9), q = az(2, n === 2 ? 20 : 10);
    return uno([
      () => [`${x} + ___ = ${x + r}`, r],
      () => [`___ + ${x} = ${x + r}`, r],
      () => [`${x + r} - ___ = ${x}`, r],
      () => [`${k} · ___ = ${k * q}`, q],
      ...(n ? [() => [`___ - ${x} = ${r}`, x + r], () => [`___ : ${k} = ${q}`, k * q], () => [`${k * q} : ___ = ${q}`, k]] : []),
    ])();
  },
  POTENCIA: (n) => {
    if (n === 0) { const a = az(1, 5); return Math.random() < 0.5 ? [`${a}²`, a * a] : [`√${a * a}`, a]; }
    if (Math.random() < 0.5) { const a = az(2, n === 1 ? 10 : 25); return [`√${a * a}`, a]; }
    if (n === 1) { const a = az(2, 9); return [`${a}²`, a * a]; }
    const [b, e] = uno([[2, 3], [3, 3], [4, 3], [2, 4], [2, 5], [2, 6], [3, 4], [1, 7], [9, 0], [8, 2], [7, 2], [9, 2]]);
    return [`${b}${SUP[e]}`, b ** e];
  },
  PORCENTAJE: (n) => {
    const [p, den] = uno([[[50, 2], [10, 10], [100, 1]], [[50, 2], [10, 10], [25, 4], [20, 5]], [[25, 4], [20, 5], [75, 4], [5, 20], [30, 10], [40, 5], [60, 5]]][n]);
    const total = den * az(1, [10, 20, 40][n]);
    return [`${p} % de ${total}`, (p * total) / 100];
  },
};

export const OPERACIONES_CALCULO = [
  ['SUMA', '➕ Sumas'], ['RESTA', '➖ Restas'], ['MULT', '✖️ Multiplicaciones'], ['DIV', '➗ Divisiones exactas'],
  ['COCIENTE', '🔢 División entera: cociente'], ['RESTO', '🍕 División entera: resto'], ['COMBINADA', '🧩 Combinadas'],
  ['FALTA', '❓ Número que falta'], ['POTENCIA', '⚡ Potencias y raíces'], ['PORCENTAJE', '💯 Porcentajes'],
];
export const NIVELES_CALCULO = ['Fácil', 'Medio', 'Difícil'];
export const CONFIG_CALCULO_DEFECTO = { ops: ['SUMA', 'RESTA', 'MULT', 'DIV', 'COMBINADA'], nivel: 1, numPreguntas: 10, tiempo: 30 };

/** 3 respuestas falsas creíbles, distintas y también entre 0 y 99. */
function falsas(r) {
  const out = [];
  for (const c of barajar([r + 1, r - 1, r + 2, r - 2, r + 10, r - 10, r + 5])) if (out.length < 3 && c >= 0 && c <= 99) out.push(String(c));
  return out;
}

/** Una pregunta nueva de esa operación. */
export function preguntaCalculo(op, nivel) {
  for (let i = 0; i < 200; i++) {
    const [q, r] = GEN[op](nivel);
    if (!Number.isInteger(r) || r < 0 || r > 99) continue;
    const incorrectas = falsas(r);
    return {
      tipo: 'MULTIPLE', pregunta: q.includes('___') || q.includes('→') ? q : `${q} = ?`,
      correcta: String(r), respuesta: String(r), incorrectas, opcionesFijas: barajar([String(r), ...incorrectas]),
    };
  }
  return null;
}

/** Recurso PiLive (formato normal), con una reserva de preguntas mayor que la partida para no repetir. */
export function recursoCalculo({ ops, nivel, numPreguntas, tiempo } = CONFIG_CALCULO_DEFECTO) {
  const lista = ops?.length ? ops : CONFIG_CALCULO_DEFECTO.ops;
  const porOp = Math.ceil(Math.max(60, numPreguntas * 2) / lista.length);
  const vistas = new Set();
  const preguntas = [];
  for (const op of lista) {
    for (let i = 0, n = 0; n < porOp && i < porOp * 15; i++) {
      const p = preguntaCalculo(op, nivel);
      if (!p || vistas.has(p.pregunta)) continue;
      vistas.add(p.pregunta);
      preguntas.push({ ...p, tiempo, puntosMax: 100, puntosMin: 50 });
      n++;
    }
  }
  return {
    id: 'pikt--THINKHOOT--calculo', esPikt: true, calculoPikt: true, tipo: 'PRO', tipoJuego: 'THINKHOOT',
    titulo: `Cálculo PiKT · ${NIVELES_CALCULO[nivel]}`, profesorNombre: 'PiKT', temas: 'Matemáticas, cálculo', ciclo: '', isPrivate: false,
    config: { numPreguntas: Math.min(numPreguntas, preguntas.length), tiempoPregunta: tiempo, aleatorio: true, puntosMax: 100, puntosMin: 50 },
    hojas: [{ nombreHoja: 'Cálculo', preguntas: barajar(preguntas) }],
  };
}
