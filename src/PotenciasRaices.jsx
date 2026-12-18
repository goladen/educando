import { validarNombre } from './utils/filtroNombres';
import React, { useState, useEffect, useMemo } from 'react';
import { db } from './firebase';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { leerRetoUrl, limpiarRetoUrl } from './utils/retoLink';
import { shuffle, datosSimplificar, problemasCientifica, problemasMedidas, datosRadPotencia, datosPotRadical, datosExtraer, datosIntroducir, datosSimpRaiz, datosSumar, datosIndiceComun, datosComparar, datosRaizRaiz, datosRacionalizar } from './utils/potenciasRadicales';
import PantallaReto, { textoBotonEnvio } from './components/retos/PantallaReto';
import ModalEnviarCompeticion from './components/ModalEnviarCompeticion';
import correctSoundFile from './assets/correct-choice-43861.mp3';
import wrongSoundFile from './assets/negative_beeps-6008.mp3';
import { CompeticionCuerda } from './components/TironCuerdaEscena';
import { useMandoPregunta, LetraMando } from './components/MandosCuerda';
import PizarraEjercicio, { BotonLapiz } from './components/PizarraEjercicio';
import { renderMath, rad, potStr } from './utils/MathRender';
import { datosLogCalc, datosLogFrac, datosLogIncog, datosLogProp, datosLogConocidos } from './utils/logaritmos';

// ─── Sonidos ───────────────────────────────────────────────────────────────────
const playSound = (type) => {
  try {
    const file = type === 'correct' ? correctSoundFile : wrongSoundFile;
    const audio = new Audio(file);
    audio.volume = 0.6;
    audio.play().catch(() => {});
    if (type === 'correct') setTimeout(() => { audio.pause(); audio.currentTime = 0; }, 1500);
  } catch (e) { /* noop */ }
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const rInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[rInt(0, arr.length - 1)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
const fracStr = (nn, dd) => { let n = nn, d = dd; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? `${n}` : `${n}/${d}`; };
// Convierte dígitos significativos + posición del primer dígito en el número decimal "plano"
const SIGD = ['3', '456', '5', '65', '184', '93', '123', '167', '345', '73', '25', '7', '989', '1673', '4'];
const toPlain = (D, E, neg) => {
  const L = D.length; let s;
  if (E >= L - 1) s = D + '0'.repeat(E - (L - 1));
  else if (E >= 0) s = D.slice(0, E + 1) + '.' + D.slice(E + 1);
  else s = '0.' + '0'.repeat(-E - 1) + D;
  return (neg ? '-' : '') + s;
};
// Evalúa la respuesta del alumno: enteros, a/b, decimales con coma y expresiones con ^ y · (p. ej. 5^3·7^2)
const evalNum = (s) => {
  const t = String(s ?? '').trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/[·×]/g, '*').replace(/[{}]/g, '');
  if (!t || !/^[\d.+\-*/^()]+$/.test(t)) return NaN;
  try { return Function(`"use strict";return (${t.replace(/\^/g, '**')});`)(); } catch (e) { return NaN; }
};
const casiIgual = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

// ─── Teoría ────────────────────────────────────────────────────────────────────
const TEORIA_POTENCIAS = [
  { f: 'a^m * a^n = a^{m+n}', k: 'producto' },
  { f: 'FRAC(a^m,a^n) = a^{m-n}', k: 'cociente' },
  { f: '(a^m)^n = a^{m·n}', k: 'powpow' },
  { f: '(a * b)^n = a^n * b^n', k: 'prodexp' },
  { f: '(FRAC(a,b))^n = FRAC(a^n,b^n)', k: 'cocexp' },
  { f: 'a^0 = 1', k: 'exp0' },
  { f: 'a^{-n} = FRAC(1,a^n)', k: 'expneg' },
  { f: '(-1)^{par} = 1', k: 'paridad' },
  { f: '(-1)^{impar} = -1', k: 'paridad' },
  { f: 'FRAC(6^{2} * 4^{3},12^{2}) = 2^{4}', k: 'descomponer' },
];
const TEORIA_RAICES = [
  { f: 'ROOT(n,a^m) = a^{FRAC(m,n)}', k: 'raiz_exponente' },
  { f: 'SQRT(a^2 * b) = a SQRT(b)', k: 'raiz_extraer' },
  { f: 'a ROOT(n,b) = ROOT(n,a^n * b)', k: 'raiz_introducir' },
  { f: 'ROOT(n·p,a^{m·p}) = ROOT(n,a^m)', k: 'raiz_simplificar' },
  { f: 'c SQRT(r) + d SQRT(r) = (c+d) SQRT(r)', k: 'raiz_suma' },
  { f: 'SQRT(a * b) = SQRT(a) * SQRT(b)', k: 'raiz_producto' },
  { f: 'SQRT(FRAC(a,b)) = FRAC(SQRT(a),SQRT(b))', k: 'raiz_cociente' },
  { f: 'SQRT(a) * ROOT(3,b) = ROOT(6,a^3 * b^2)', k: 'raiz_indice' },
  { f: 'ROOT(n,ROOT(m,a)) = ROOT(n·m,a)', k: 'raiz_raiz' },
  { f: 'FRAC(c,ROOT(n,a^m)) = FRAC(c ROOT(n,a^{n-m}),a)', k: 'racionalizar' },
  { f: 'FRAC(c,SQRT(a)-SQRT(b)) = FRAC(c(SQRT(a)+SQRT(b)),a-b)', k: 'racionalizar_conj' },
];
const TEORIA_CIENTIFICA = [
  { f: 'a·10^{n}   con  1 ≤ a < 10', k: 'sci_forma' },
  { f: '(a·10^{m}) * (b·10^{n}) = (a·b)·10^{m+n}', k: 'sci_producto' },
  { f: 'FRAC(a·10^{m},b·10^{n}) = FRAC(a,b)·10^{m-n}', k: 'sci_cociente' },
];

const TEORIA_LOGARITMOS = [
  { f: 'LOG(a¦x) = n   ⇔   a^{n} = x', k: 'log_def' },
  { f: 'LOG(a¦1) = 0     LOG(a¦a) = 1', k: 'log_especiales' },
  { f: 'LOG(a¦a^{n}) = n', k: 'log_especiales' },
  { f: 'LOG(2¦FRAC(1,8)) = -3     LOG(2¦ROOT(3,4)) = FRAC(2,3)', k: 'log_exponentes' },
  { f: 'LOG(a¦(x * y)) = LOG(a¦x) + LOG(a¦y)', k: 'log_producto' },
  { f: 'LOG(a¦FRAC(x,y)) = LOG(a¦x) - LOG(a¦y)', k: 'log_cociente' },
  { f: 'LOG(a¦x^{n}) = n LOG(a¦x)', k: 'log_potencia' },
  { f: 'LOG(a¦ROOT(n,x)) = FRAC(1,n) LOG(a¦x)', k: 'log_potencia' },
  { f: 'LOG(¦12) = 2 LOG(¦2) + LOG(¦3)', k: 'log_conocidos' },
  { f: 'LOG(a¦x) = FRAC(LOG(¦x),LOG(¦a))', k: 'log_cambio' },
];

// Guiones de las explicaciones visuales (mini-vídeo paso a paso)
const EXPLICACIONES = {
  log_def: {
    titulo: '¿Qué es un logaritmo?',
    formula: 'LOG(a¦x) = n   ⇔   a^{n} = x',
    frames: [
      { math: '2^{3} = 8', nota: 'Sabemos que 2 elevado a 3 da 8.' },
      { math: 'LOG(2¦8) = ?', nota: 'El logaritmo hace la pregunta al revés: ¿a qué número hay que elevar 2 para obtener 8?' },
      { math: 'LOG(2¦8) = 3', nota: 'La respuesta es 3: el logaritmo ES UN EXPONENTE.' },
      { math: 'LOG(¦1000) = 3', nota: 'Si no se escribe la base, es 10 (logaritmo decimal): 10³ = 1000.' },
      { math: 'LOG(a¦x) = n   ⇔   a^{n} = x', nota: 'Definición: la base a > 0 y a ≠ 1, y el argumento x > 0.' },
    ],
  },
  log_especiales: {
    titulo: 'Logaritmos que hay que saber',
    formula: 'LOG(a¦1) = 0     LOG(a¦a) = 1',
    frames: [
      { math: 'a^{0} = 1   ⇒   LOG(a¦1) = 0', nota: 'Cualquier base elevada a 0 da 1: el logaritmo de 1 siempre es 0.' },
      { math: 'a^{1} = a   ⇒   LOG(a¦a) = 1', nota: 'El logaritmo de la propia base es 1.' },
      { math: 'LOG(a¦a^{n}) = n', nota: 'Si el argumento ya es una potencia de la base, el logaritmo es el exponente: log₅ 5⁷ = 7.' },
      { math: 'LOG(2¦(-4))   ¡no existe!', nota: 'No hay logaritmos de números negativos ni de 0: ninguna potencia de base positiva da ≤ 0.' },
    ],
  },
  log_exponentes: {
    titulo: 'Exponentes negativos y fraccionarios',
    formula: 'LOG(2¦FRAC(1,8)) = -3     LOG(2¦ROOT(3,4)) = FRAC(2,3)',
    frames: [
      { math: 'LOG(2¦FRAC(1,8))', nota: 'El argumento es una fracción con 1 arriba.' },
      { math: 'FRAC(1,8) = FRAC(1,2^{3}) = 2^{-3}   ⇒   LOG(2¦FRAC(1,8)) = -3', nota: 'Exponente negativo: a⁻ⁿ = 1/aⁿ. El logaritmo sale negativo.' },
      { math: 'ROOT(3,4) = ROOT(3,2^{2}) = 2^{FRAC(2,3)}   ⇒   LOG(2¦ROOT(3,4)) = FRAC(2,3)', nota: 'Las raíces son potencias de exponente fraccionario: ⁿ√aᵐ = a^(m/n).' },
      { math: 'LOG(4¦8):   4 = 2^{2},  8 = 2^{3}', nota: 'Si base y argumento son potencias del mismo número…' },
      { math: '(2^{2})^{x} = 2^{3}   ⇒   2x = 3   ⇒   x = FRAC(3,2)', nota: '…igualamos exponentes: log₄ 8 = 3/2.' },
    ],
  },
  log_producto: {
    titulo: 'Logaritmo de un producto: se SUMAN',
    formula: 'LOG(a¦(x * y)) = LOG(a¦x) + LOG(a¦y)',
    frames: [
      { math: 'LOG(2¦(8 * 4))', nota: 'Ejemplo: log₂ (8·4).' },
      { math: '8 * 4 = 2^{3} * 2^{2} = 2^{3+2}', nota: 'Al multiplicar potencias de igual base se suman los exponentes…' },
      { math: 'LOG(2¦(8 * 4)) = 3 + 2 = LOG(2¦8) + LOG(2¦4)', nota: '…y los logaritmos SON esos exponentes: por eso se suman.' },
      { math: 'LOG(6¦4) + LOG(6¦9) = LOG(6¦36) = 2', nota: 'Al revés también sirve: dos logaritmos que no sabemos calcular se juntan en uno que sí.' },
    ],
  },
  log_cociente: {
    titulo: 'Logaritmo de un cociente: se RESTAN',
    formula: 'LOG(a¦FRAC(x,y)) = LOG(a¦x) - LOG(a¦y)',
    frames: [
      { math: 'LOG(2¦FRAC(32,4))', nota: 'Ejemplo: log₂ (32/4).' },
      { math: 'FRAC(2^{5},2^{2}) = 2^{5-2}', nota: 'Al dividir potencias de igual base se restan los exponentes.' },
      { math: 'LOG(2¦FRAC(32,4)) = 5 - 2 = 3', nota: 'Así que el logaritmo del cociente es la resta de logaritmos.' },
      { math: 'LOG(¦500) - LOG(¦5) = LOG(¦100) = 2', nota: 'Útil para calcular: 500/5 = 100 = 10².' },
    ],
  },
  log_potencia: {
    titulo: 'Logaritmo de una potencia: el exponente pasa DELANTE',
    formula: 'LOG(a¦x^{n}) = n LOG(a¦x)',
    frames: [
      { math: 'LOG(2¦8^{5})', nota: 'Ejemplo: log₂ 8⁵.' },
      { math: '8^{5} = (2^{3})^{5} = 2^{3·5}', nota: 'Potencia de una potencia: se multiplican los exponentes.' },
      { math: 'LOG(2¦8^{5}) = 5 · 3 = 5 LOG(2¦8)', nota: 'El exponente 5 sale multiplicando.' },
      { math: 'LOG(a¦ROOT(n,x)) = LOG(a¦x^{FRAC(1,n)}) = FRAC(1,n) LOG(a¦x)', nota: 'Con una raíz el exponente es 1/n: el logaritmo se divide entre el índice.' },
    ],
  },
  log_conocidos: {
    titulo: 'Conocidos dos logaritmos, calcular otros',
    formula: 'LOG(¦12) = 2 LOG(¦2) + LOG(¦3)',
    frames: [
      { math: 'LOG(¦2) = 0,301     LOG(¦3) = 0,477', nota: 'Nos dan estos dos datos.' },
      { math: '12 = 2^{2} * 3', nota: 'Descomponemos el número en factores 2, 3 (y 10).' },
      { math: 'LOG(¦12) = 2 LOG(¦2) + LOG(¦3) = 2 * 0,301 + 0,477 = 1,079', nota: 'Aplicamos producto y potencia, y sustituimos.' },
      { math: 'LOG(¦5) = LOG(¦FRAC(10,2)) = 1 - 0,301 = 0,699', nota: '🔑 El 5 se escribe como 10/2, y log 10 = 1.' },
      { math: 'LOG(¦SQRT(6)) = FRAC(1,2)(0,301 + 0,477) = 0,389', nota: 'Con raíces, se divide entre el índice.' },
    ],
  },
  log_cambio: {
    titulo: 'Cambio de base',
    formula: 'LOG(a¦x) = FRAC(LOG(¦x),LOG(¦a))',
    frames: [
      { math: 'LOG(2¦10) = ?', nota: 'La calculadora suele tener solo log (base 10) y ln.' },
      { math: 'LOG(2¦10) = FRAC(LOG(¦10),LOG(¦2))', nota: 'Dividimos el log del argumento entre el log de la base.' },
      { math: 'FRAC(1¦0,301) ≈ 3,32', nota: 'Comprobación: 2^3,32 ≈ 10.' },
    ],
  },
  producto: {
    titulo: 'Producto de igual base: se SUMAN los exponentes',
    formula: 'a^m * a^n = a^{m+n}',
    frames: [
      { math: '2^{3} * 2^{2}', nota: 'Partimos de un ejemplo: 2³ por 2².' },
      { math: '(2·2·2) * (2·2)', nota: '2³ son tres doses; 2² son dos doses.', visual: { label: '2', groups: [{ count: 3, color: '#3b82f6' }, { count: 2, color: '#10b981' }] } },
      { math: '2·2·2·2·2', nota: 'Juntamos TODOS los factores: 3 + 2 = 5.', visual: { label: '2', groups: [{ count: 5, color: '#6366f1' }] } },
      { math: '2^{5}', nota: '5 factores ⇒ exponente 5. Por eso los exponentes se SUMAN.' },
      { math: 'a^m * a^n = a^{m+n}', nota: 'Regla general para cualquier base a.' },
    ],
  },
  cociente: {
    titulo: 'Cociente de igual base: se RESTAN los exponentes',
    formula: 'FRAC(a^m,a^n) = a^{m-n}',
    frames: [
      { math: 'FRAC(2^{5},2^{2})', nota: 'Ejemplo: 2⁵ entre 2².' },
      { math: 'FRAC(2·2·2·2·2, 2·2)', nota: 'Escribimos los factores arriba y abajo.', visual: { label: '2', num: 5, den: 2 } },
      { math: '2·2·2', nota: 'Cancelamos 2 de arriba con 2 de abajo. Quedan 5 − 2 = 3.', visual: { label: '2', num: 5, den: 2, cancel: 2 } },
      { math: '2^{3}', nota: 'Por eso los exponentes se RESTAN.' },
      { math: 'FRAC(a^m,a^n) = a^{m-n}', nota: 'Regla general (a ≠ 0).' },
    ],
  },
  powpow: {
    titulo: 'Potencia de una potencia: se MULTIPLICAN los exponentes',
    formula: '(a^m)^n = a^{m·n}',
    frames: [
      { math: '(2^{3})^{2}', nota: 'Ejemplo: (2³)².' },
      { math: '2^{3} * 2^{3}', nota: 'El exponente exterior 2 significa: 2³ repetido 2 veces.', visual: { label: '2³', groups: [{ count: 2, color: '#8b5cf6' }] } },
      { math: '2^{6}', nota: 'Sumando: 3 + 3 = 3·2 = 6. Se MULTIPLICAN los exponentes.' },
      { math: '(a^m)^n = a^{m·n}', nota: 'Regla general.' },
    ],
  },
  prodexp: {
    titulo: 'Potencia de un producto: cada factor se eleva',
    formula: '(a * b)^n = a^n * b^n',
    frames: [
      { math: '(2·3)^{2}', nota: 'Ejemplo: (2·3)².' },
      { math: '(2·3) * (2·3)', nota: 'El cuadrado es multiplicarlo por sí mismo.' },
      { math: '(2·2) * (3·3)', nota: 'Reordenamos: juntamos los 2 y juntamos los 3.', visual: { label: '2·3', groups: [{ count: 2, color: '#3b82f6' }, { count: 2, color: '#f59e0b' }] } },
      { math: '2^{2} * 3^{2}', nota: 'Cada base se eleva al exponente.' },
      { math: '(a·b)^n = a^n * b^n', nota: 'Regla general.' },
    ],
  },
  cocexp: {
    titulo: 'Potencia de un cociente',
    formula: '(FRAC(a,b))^n = FRAC(a^n,b^n)',
    frames: [
      { math: '(FRAC(2,3))^{2}', nota: 'Ejemplo: (2/3)².' },
      { math: 'FRAC(2,3) * FRAC(2,3)', nota: 'Es multiplicar la fracción por sí misma.' },
      { math: 'FRAC(2·2, 3·3)', nota: 'Se multiplican numeradores y denominadores.' },
      { math: 'FRAC(2^{2}, 3^{2})', nota: 'El exponente va al numerador Y al denominador.' },
      { math: '(FRAC(a,b))^n = FRAC(a^n,b^n)', nota: 'Regla general.' },
    ],
  },
  exp0: {
    titulo: '¿Por qué a⁰ = 1?',
    formula: 'a^0 = 1',
    frames: [
      { math: 'FRAC(2^{3}, 2^{3}) = 1', nota: 'Cualquier número (≠0) dividido entre sí mismo es 1.' },
      { math: 'FRAC(2^{3}, 2^{3}) = 2^{3-3} = 2^{0}', nota: 'Pero por la resta de exponentes, ese cociente es 2⁰.' },
      { math: '2^{0} = 1', nota: 'Así que 2⁰ tiene que valer 1.' },
      { math: 'a^0 = 1', nota: 'Regla general (a ≠ 0).' },
    ],
  },
  expneg: {
    titulo: '¿Por qué el exponente negativo invierte?',
    formula: 'a^{-n} = FRAC(1,a^n)',
    frames: [
      { math: '2^{2}=4,  2^{1}=2,  2^{0}=1', nota: 'Cada vez que bajamos 1 el exponente, dividimos entre 2.' },
      { math: '2^{-1} = FRAC(1,2)', nota: 'Seguimos dividiendo: después de 2⁰ = 1 viene 1/2.' },
      { math: '2^{-2} = FRAC(1,2^{2}) = FRAC(1,4)', nota: 'El exponente negativo pasa la potencia al denominador.' },
      { math: 'a^{-n} = FRAC(1,a^n)', nota: 'Regla general.' },
    ],
  },
  paridad: {
    titulo: 'Signo de una base negativa',
    formula: '(-1)^{par} = +1;  (-1)^{impar} = -1',
    frames: [
      { math: '(-1)^{2} = (-1)·(-1) = 1', nota: 'Dos signos menos se hacen MÁS.' },
      { math: '(-1)^{3} = (-1)·(-1)·(-1) = -1', nota: 'Un número IMPAR de factores negativos deja signo menos.' },
      { math: '(-1)^{par} = 1;   (-1)^{impar} = -1', nota: 'Depende de si el exponente es par o impar.' },
    ],
  },
  raiz_exponente: {
    titulo: 'Raíz = potencia de exponente fraccionario',
    formula: 'ROOT(n,a^m) = a^{FRAC(m,n)}',
    frames: [
      { math: 'ROOT(3, 2^{2})', nota: 'La raíz cúbica de 2². El índice de la raíz es 3.' },
      { math: 'ROOT(3, 2^{2}) = 2^{FRAC(2,3)}', nota: 'El exponente (2) va al NUMERADOR y el índice de la raíz (3) al DENOMINADOR.' },
      { math: 'ROOT(n, a^{m}) = a^{FRAC(m,n)}', nota: 'Regla general: toda raíz es una potencia de exponente fraccionario.' },
      { math: 'SQRT(2^{3}) = 2^{FRAC(3,2)}', nota: '🔑 TRUCO: pasa la raíz a potencia y ya puedes usar TODAS las propiedades de las potencias.' },
    ],
  },
  raiz_extraer: {
    titulo: 'Extraer factores de una raíz',
    formula: 'SQRT(a^2 * b) = a SQRT(b)',
    frames: [
      { math: 'SQRT(72)', nota: 'Queremos simplificar √72.' },
      { math: 'SQRT(36 * 2)', nota: 'Buscamos el mayor cuadrado perfecto que divide a 72:  36 = 6².' },
      { math: 'SQRT(6^{2} * 2)', nota: 'Escribimos 36 como 6².' },
      { math: 'SQRT(6^{2}) * SQRT(2) = 6 SQRT(2)', nota: 'La raíz de un cuadrado sale entera: √(6²) = 6. ¡El 6 sale fuera!' },
      { math: 'SQRT(a^{2} * b) = a SQRT(b)', nota: 'Regla general.' },
    ],
  },
  raiz_suma: {
    titulo: 'Sumar raíces equivalentes',
    formula: 'c SQRT(r) + d SQRT(r) = (c+d) SQRT(r)',
    frames: [
      { math: 'SQRT(8) + SQRT(18)', nota: 'Así no se pueden sumar: primero hay que simplificarlas.' },
      { math: '2 SQRT(2) + 3 SQRT(2)', nota: '√8 = 2√2  y  √18 = 3√2 : ¡las dos tienen el mismo radicando √2!' },
      { math: '(2+3) SQRT(2) = 5 SQRT(2)', nota: 'Como son "√2", sumamos los coeficientes (igual que 2x + 3x = 5x).' },
      { math: 'c SQRT(r) + d SQRT(r) = (c+d) SQRT(r)', nota: 'Regla general: solo se suman raíces con el MISMO radicando.' },
    ],
  },
  raiz_producto: {
    titulo: 'Raíz de un producto',
    formula: 'SQRT(a * b) = SQRT(a) * SQRT(b)',
    frames: [
      { math: 'SQRT(4 * 9)', nota: 'Vamos a comprobarlo con √(4·9).' },
      { math: 'SQRT(36) = 6', nota: 'Por un lado: 4·9 = 36 y √36 = 6.' },
      { math: 'SQRT(4) * SQRT(9) = 2·3 = 6', nota: 'Por otro: √4·√9 = 2·3 = 6. ¡Da lo mismo!' },
      { math: 'SQRT(a·b) = SQRT(a) * SQRT(b)', nota: 'Regla general.' },
    ],
  },
  raiz_cociente: {
    titulo: 'Raíz de un cociente',
    formula: 'SQRT(FRAC(a,b)) = FRAC(SQRT(a),SQRT(b))',
    frames: [
      { math: 'SQRT(FRAC(9,4))', nota: 'La raíz de una fracción, √(9/4).' },
      { math: 'FRAC(SQRT(9),SQRT(4)) = FRAC(3,2)', nota: 'La raíz se reparte: √9 arriba y √4 abajo → 3/2.' },
      { math: 'SQRT(FRAC(a,b)) = FRAC(SQRT(a),SQRT(b))', nota: 'Regla general.' },
    ],
  },
  descomponer: {
    titulo: 'Bases distintas: descompón en factores primos',
    formula: 'FRAC(6^{2} * 4^{3},12^{2}) = 2^{4}',
    frames: [
      { math: 'FRAC(6^{2} * 4^{3},12^{2})', nota: 'Las bases son distintas: así no podemos sumar ni restar exponentes.' },
      { math: '6 = 2·3   4 = 2^{2}   12 = 2^{2}·3', nota: 'Descomponemos cada base en factores primos.' },
      { math: 'FRAC(2^{2}·3^{2} * 2^{6},2^{4}·3^{2})', nota: 'Cada factor se eleva al exponente: (2·3)² = 2²·3²,  (2²)³ = 2⁶,  (2²·3)² = 2⁴·3².' },
      { math: '2^{2+6-4} · 3^{2-2}', nota: 'Ahora sí: misma base ⇒ sumamos arriba y restamos lo de abajo.' },
      { math: '2^{4} · 3^{0} = 16', nota: '3⁰ = 1. Resultado: 2⁴ = 16.' },
      { math: '(FRAC(2,3))^{-2} = (FRAC(3,2))^{2}', nota: '🔑 Si aparece una fracción con exponente negativo, dale la vuelta y el exponente pasa a positivo.' },
    ],
  },
  raiz_introducir: {
    titulo: 'Introducir un factor dentro de la raíz',
    formula: 'a ROOT(n,b) = ROOT(n,a^n * b)',
    frames: [
      { math: '3 SQRT(5)', nota: 'Queremos meter el 3 dentro de la raíz.' },
      { math: '3 = SQRT(3^{2})', nota: 'Para entrar, el 3 se eleva al índice de la raíz (aquí 2).' },
      { math: 'SQRT(3^{2} * 5) = SQRT(45)', nota: 'Multiplicamos dentro: 9·5 = 45.' },
      { math: '2 ROOT(3,5) = ROOT(3,2^{3} * 5) = ROOT(3,40)', nota: 'En una raíz cúbica, el factor entra elevado al cubo.' },
      { math: 'a ROOT(n,b) = ROOT(n,a^n * b)', nota: 'Regla general: es el camino inverso de extraer factores.' },
    ],
  },
  raiz_simplificar: {
    titulo: 'Simplificar un radical',
    formula: 'ROOT(n·p,a^{m·p}) = ROOT(n,a^m)',
    frames: [
      { math: 'ROOT(6,2^{4})', nota: 'Índice 6 y exponente 4: los dos se pueden dividir entre 2.' },
      { math: 'ROOT(6,2^{4}) = 2^{FRAC(4,6)}', nota: 'Lo pasamos a potencia de exponente fraccionario.' },
      { math: '2^{FRAC(4,6)} = 2^{FRAC(2,3)}', nota: 'Simplificamos la fracción del exponente.' },
      { math: '2^{FRAC(2,3)} = ROOT(3,2^{2}) = ROOT(3,4)', nota: 'Volvemos a raíz: índice 3, exponente 2.' },
      { math: 'ROOT(n·p,a^{m·p}) = ROOT(n,a^m)', nota: 'Regla general: divide índice y exponente por su m.c.d.' },
    ],
  },
  raiz_indice: {
    titulo: 'Multiplicar raíces de distinto índice',
    formula: 'SQRT(a) * ROOT(3,b) = ROOT(6,a^3 * b^2)',
    frames: [
      { math: 'SQRT(5) * ROOT(3,7)', nota: 'Índices 2 y 3: así no se pueden juntar.' },
      { math: 'mcm(2, 3) = 6', nota: 'Buscamos un índice común: el mínimo común múltiplo.' },
      { math: 'SQRT(5) = ROOT(6,5^{3})    ROOT(3,7) = ROOT(6,7^{2})', nota: 'Índice ×3 ⇒ exponente ×3;  índice ×2 ⇒ exponente ×2.' },
      { math: 'ROOT(6,5^{3} * 7^{2}) = ROOT(6,6125)', nota: 'Con el mismo índice, multiplicamos los radicandos.' },
      { math: 'FRAC(ROOT(3,a^{2}),SQRT(a)) = ROOT(6,FRAC(a^{4},a^{3})) = ROOT(6,a)', nota: 'Para dividir se hace igual y luego se restan exponentes.' },
    ],
  },
  raiz_raiz: {
    titulo: 'Raíz de una raíz: se MULTIPLICAN los índices',
    formula: 'ROOT(n,ROOT(m,a)) = ROOT(n·m,a)',
    frames: [
      { math: 'SQRT(ROOT(3,5))', nota: 'Una raíz cuadrada de una raíz cúbica.' },
      { math: '(5^{FRAC(1,3)})^{FRAC(1,2)}', nota: 'En forma de potencia: potencia de una potencia.' },
      { math: '5^{FRAC(1,6)} = ROOT(6,5)', nota: 'Se multiplican los exponentes: 1/3 · 1/2 = 1/6.' },
      { math: 'SQRT(2 SQRT(2)) = SQRT(SQRT(2^{2} * 2)) = ROOT(4,8)', nota: 'Si hay un número delante, primero lo metemos dentro de la raíz interior.' },
      { math: 'ROOT(n,ROOT(m,a)) = ROOT(n·m,a)', nota: 'Regla general.' },
    ],
  },
  racionalizar: {
    titulo: 'Racionalizar: quitar la raíz del denominador',
    formula: 'FRAC(c,ROOT(n,a^m)) = FRAC(c ROOT(n,a^{n-m}),a)',
    frames: [
      { math: 'FRAC(3,SQRT(5))', nota: 'No queremos raíces abajo.' },
      { math: 'FRAC(3 * SQRT(5),SQRT(5) * SQRT(5))', nota: 'Multiplicamos arriba y abajo por √5 (no cambia el valor).' },
      { math: 'FRAC(3 SQRT(5),5)', nota: '√5·√5 = 5: ¡el denominador ya es un número entero!' },
      { math: 'FRAC(4,ROOT(5,7^{3})) = FRAC(4 ROOT(5,7^{2}),ROOT(5,7^{5}))', nota: 'Con raíz quinta de 7³ multiplicamos por ⁵√7² para llegar a 7⁵.' },
      { math: 'FRAC(4 ROOT(5,49),7)', nota: '⁵√7⁵ = 7. Regla: multiplica por ⁿ√aⁿ⁻ᵐ.' },
    ],
  },
  racionalizar_conj: {
    titulo: 'Racionalizar con el conjugado',
    formula: 'FRAC(c,SQRT(a)-SQRT(b)) = FRAC(c(SQRT(a)+SQRT(b)),a-b)',
    frames: [
      { math: 'FRAC(3,SQRT(5) - SQRT(3))', nota: 'El denominador es una resta de raíces.' },
      { math: '(x - y)(x + y) = x^{2} - y^{2}', nota: 'Suma por diferencia = diferencia de cuadrados: los cuadrados se comen las raíces.' },
      { math: 'FRAC(3(SQRT(5) + SQRT(3)),(SQRT(5) - SQRT(3))(SQRT(5) + SQRT(3)))', nota: 'Multiplicamos arriba y abajo por el CONJUGADO (cambiamos el signo del medio).' },
      { math: 'FRAC(3(SQRT(5) + SQRT(3)),5 - 3) = FRAC(3(SQRT(5) + SQRT(3)),2)', nota: 'Abajo queda 5 − 3 = 2.' },
    ],
  },
  sci_forma: {
    titulo: 'Notación científica',
    formula: 'a·10^{n}   con  1 ≤ a < 10',
    frames: [
      { math: '150 000 000 = 1,5·10^{8}', nota: 'La coma se mueve 8 lugares a la izquierda ⇒ exponente +8.' },
      { math: '0,000 000 053 = 5,3·10^{-8}', nota: 'Números muy pequeños (átomos): la coma va a la derecha ⇒ exponente negativo.' },
      { math: 'a·10^{n}   con  1 ≤ a < 10', nota: 'Delante de la coma siempre UNA cifra distinta de 0.' },
    ],
  },
  sci_producto: {
    titulo: 'Multiplicar en notación científica',
    formula: '(a·10^{m}) * (b·10^{n}) = (a·b)·10^{m+n}',
    frames: [
      { math: '(3·10^{5}) * (2·10^{4})', nota: 'Multiplicamos números por un lado y potencias de 10 por otro.' },
      { math: '(3·2)·10^{5+4} = 6·10^{9}', nota: 'Las potencias de 10 tienen la misma base: se suman los exponentes.' },
      { math: '(5·10^{3}) * (4·10^{6}) = 20·10^{9}', nota: 'Si el número sale ≥ 10, hay que ajustarlo…' },
      { math: '20·10^{9} = 2·10^{10}', nota: '…20 = 2·10, así que el exponente sube uno.' },
    ],
  },
  sci_cociente: {
    titulo: 'Dividir en notación científica',
    formula: 'FRAC(a·10^{m},b·10^{n}) = FRAC(a,b)·10^{m-n}',
    frames: [
      { math: 'FRAC(6·10^{8},2·10^{3})', nota: 'Dividimos los números y restamos los exponentes.' },
      { math: '3·10^{8-3} = 3·10^{5}', nota: '6 : 2 = 3  y  8 − 3 = 5.' },
      { math: 'FRAC(2·10^{-3},4·10^{5}) = 0,5·10^{-8}', nota: 'Si el número sale < 1, hay que ajustarlo…' },
      { math: '0,5·10^{-8} = 5·10^{-9}', nota: '…0,5 = 5·10⁻¹, así que el exponente baja uno.' },
    ],
  },
};

// ─── Generadores de ejercicios ─────────────────────────────────────────────────
// Ej. 1-2: calcular potencias (exponente natural y entero → entero o fracción)
function genCalcular(n = 6) {
  const items = [];
  const tipos = ['nat', 'negbase', 'exp0', 'minus', 'neg1', 'negexp'];
  for (let i = 0; i < n; i++) {
    const t = pick(tipos);
    let q, sign = '+', val;
    if (t === 'nat') { const a = rInt(2, 6), e = rInt(2, 4); q = `${a}^{${e}}`; val = String(a ** e); }
    else if (t === 'negbase') { const a = rInt(2, 5), e = rInt(2, 5); q = `(-${a})^{${e}}`; sign = e % 2 ? '-' : '+'; val = String(a ** e); }
    else if (t === 'exp0') { const a = rInt(2, 30); q = `${a}^{0}`; val = '1'; }
    else if (t === 'minus') { const a = rInt(2, 5), e = rInt(2, 4); q = `-${a}^{${e}}`; sign = '-'; val = String(a ** e); }
    else if (t === 'neg1') { const e = rInt(2, 99); q = `(-1)^{${e}}`; sign = e % 2 ? '-' : '+'; val = '1'; }
    else { const a = rInt(2, 5), e = rInt(2, 3), nb = Math.random() < 0.4; if (nb) { q = `(-${a})^{-${e}}`; sign = e % 2 ? '-' : '+'; } else { q = `${a}^{-${e}}`; } val = `1/${a ** e}`; }
    items.push({ id: `c${i}`, q, format: 'number', sign, ans: { val } });
  }
  return items;
}

// Ej. 3: potencias de base fraccionaria → resultado en forma de fracción
function genFraccionaria(n = 6) {
  const items = [];
  for (let i = 0; i < n; i++) {
    let a = rInt(1, 5), b = rInt(2, 6);
    while (gcd(a, b) !== 1 || a === b) { a = rInt(1, 5); b = rInt(2, 6); }
    const e = rInt(2, 3), negBase = Math.random() < 0.35, negExp = Math.random() < 0.45;
    const num = negExp ? b ** e : a ** e;
    const den = negExp ? a ** e : b ** e;
    const sign = (negBase && e % 2) ? '-' : '+';
    const baseStr = negBase ? `-FRAC(${a},${b})` : `FRAC(${a},${b})`;
    const q = negExp ? `(${baseStr})^{-${e}}` : `(${baseStr})^{${e}}`;
    items.push({ id: `f${i}`, q, format: 'number', sign, ans: { val: fracStr(num, den) } });
  }
  return items;
}

// Ej. 4: pasar a potencia de base entera lo más simple posible
function genPotenciaBase(n = 6) {
  const items = [];
  const bases = [2, 3, 5, 7, 10];
  for (let i = 0; i < n; i++) {
    const b = pick(bases), e = pick([-4, -3, -2, -1, 2, 3, 4]);
    const q = e > 0 ? `${b ** e}` : `FRAC(1,${b ** Math.abs(e)})`;
    items.push({ id: `b${i}`, q, format: 'power', sign: '+', ans: { base: `${b}`, exp: `${e}` } });
  }
  return items;
}

// Ej. 5-7: propiedades → simplificar a una sola potencia (con bases enteras y racionales)
function genPropiedad(n = 6) {
  const items = [];
  const props = ['prod', 'coc', 'powpow', 'mulmismo', 'divmismo', 'fracprod', 'fraccoc'];
  for (let i = 0; i < n; i++) {
    const p = pick(props);
    let q, ans;
    if (p === 'prod') { const a = rInt(2, 9), m = rInt(1, 5), k = rInt(1, 5); q = `${a}^{${m}} * ${a}^{${k}}`; ans = { base: `${a}`, exp: `${m + k}` }; }
    else if (p === 'coc') { const a = rInt(2, 9), m = rInt(2, 6), k = rInt(1, 5); q = `FRAC(${a}^{${m}},${a}^{${k}})`; ans = { base: `${a}`, exp: `${m - k}` }; }
    else if (p === 'powpow') { const a = rInt(2, 7), m = rInt(2, 4), k = rInt(2, 3); q = `(${a}^{${m}})^{${k}}`; ans = { base: `${a}`, exp: `${m * k}` }; }
    else if (p === 'mulmismo') { const a = rInt(2, 5), b = rInt(2, 5), e = rInt(2, 4); q = `${a}^{${e}} * ${b}^{${e}}`; ans = { base: `${a * b}`, exp: `${e}` }; }
    else if (p === 'divmismo') { const b = rInt(2, 4), k = rInt(2, 4), e = rInt(2, 4); const a = b * k; q = `FRAC(${a}^{${e}},${b}^{${e}})`; ans = { base: `${k}`, exp: `${e}` }; }
    else if (p === 'fracprod') { let a = rInt(1, 4), b = rInt(2, 5); while (gcd(a, b) !== 1) { a = rInt(1, 4); b = rInt(2, 5); } const m = rInt(1, 3), k = rInt(1, 3); q = `(FRAC(${a},${b}))^{${m}} * (FRAC(${a},${b}))^{${k}}`; ans = { base: `${a}/${b}`, exp: `${m + k}` }; }
    else { let a = rInt(1, 4), b = rInt(2, 5); while (gcd(a, b) !== 1) { a = rInt(1, 4); b = rInt(2, 5); } const m = rInt(2, 5), k = rInt(1, 3); q = `FRAC((FRAC(${a},${b}))^{${m}},(FRAC(${a},${b}))^{${k}})`; ans = { base: `${a}/${b}`, exp: `${m - k}` }; }
    items.push({ id: `p${i}`, q, format: 'power', sign: '+', ans });
  }
  return items;
}

// Ej. 11: sacar factor común la menor potencia → c · bⁿ
function genFactorComun(n = 6) {
  const items = [];
  const T = ['dos', 'tres', 'resta', 'coef'];
  for (let i = 0; i < n; i++) {
    const t = pick(T), b = pick([2, 3, 5]), m = rInt(2, 6);
    let q, coef, exp = m;
    if (t === 'dos') { q = `${b}^{${m}} + ${b}^{${m + 1}}`; coef = 1 + b; }
    else if (t === 'tres') { q = `${b}^{${m}} + ${b}^{${m + 1}} + ${b}^{${m + 2}}`; coef = 1 + b + b * b; }
    else if (t === 'resta') { const k = rInt(2, 3); q = `${b}^{${m + k}} - ${b}^{${m}}`; coef = b ** k - 1; }
    else { const p = rInt(2, 6), r = rInt(1, 5), e = rInt(2, 4); q = `${p}*${b}^{${e}} + ${r}*${b}^{${e}}`; coef = p + r; exp = e; }
    items.push({ id: `fc${i}`, q, format: 'coefpow', ans: { coef: `${coef}`, base: `${b}`, exp: `${exp}` } });
  }
  return items;
}

// Ej. 14: escribir un número en notación científica a × 10ⁿ
function genCientifica(n = 6) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const D = pick(SIGD), E = pick([-9, -7, -5, -4, -3, -2, -1, 2, 3, 4, 6, 8, 10]), neg = Math.random() < 0.25;
    const plain = toPlain(D, E, neg);
    const mant = (neg ? '-' : '') + (D.length > 1 ? `${D[0]}.${D.slice(1)}` : D[0]);
    items.push({ id: `sci${i}`, q: plain, format: 'sci', ans: { mant, exp: `${E}` } });
  }
  return items;
}

// ─── Generadores de utils/potenciasRadicales.js (datos) → notación del render ──
// Ej. 8 y 10 (4.º ESO): bases distintas, exponentes negativos, fracciones y potencia de potencia
const terminoQ = (t) => {
  if (t.tipo === 'negbase') return `(-${t.b})^{${t.e}}`;
  if (t.tipo === 'powpow') return `(${t.b}^{${t.m}})^{${t.e}}`;
  if (t.tipo === 'frac') return `(FRAC(${t.p},${t.q}))^{${t.e}}`;
  return potStr(t.b, t.e);
};
function genSimplificar(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosSimplificar();
    const num = d.num.map(terminoQ).join(' * '), den = d.den.map(terminoQ).join(' * ');
    return { id: `sp${i}`, q: den ? `FRAC(${num},${den})` : num, format: 'number', sign: d.neg ? '-' : '+', ans: { val: fracStr(d.N, d.D) } };
  });
}

// Problemas de notación científica: el universo y el mundo atómico
function genCientificaProb(n = 5) {
  return problemasCientifica(n).map((p, i) => ({ id: `pb${i}`, emoji: p.emoji, enun: p.enun, format: 'sci', ans: { mant: String(p.mant), exp: String(p.exp), tol: 0.011 } }));
}

// Ej. 6: radical → potencia de exponente fraccionario
// Problemas de áreas y volúmenes: 'potencia' (² y ³) o 'raiz' (√ y ∛); respuesta = número + unidad
const genMedidas = (clase) => (n = 5) => problemasMedidas(n, clase).map((p, i) => ({ id: `md${clase[0]}${i}`, emoji: p.emoji, enun: p.enun, format: 'medida', ans: { val: p.v, unidad: p.unidad, tol: 0.011 }, op: p.op }));
const genMedidasPot = genMedidas('potencia');
const genMedidasRaiz = genMedidas('raiz');
function genRadPotencia(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosRadPotencia(), r = rad(d.idx, potStr(d.a, d.m));
    return { id: `rp${i}`, q: d.inv ? `FRAC(1,${r})` : r, format: 'powfrac', ans: { base: String(d.a), exp: d.exp } };
  });
}
// Ej. 7: potencia de exponente fraccionario → radical
function genPotRadical(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosPotRadical();
    return { id: `pr${i}`, q: `${d.a}^{FRAC(${d.m},${d.idx})}`, format: 'radn', askIdx: true, ans: { idx: d.idx, rad: d.rad } };
  });
}
// Ej. 8: extraer factores (raíces cuadradas, cúbicas y cuartas)
function genExtraer(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosExtraer();
    return { id: `e${i}`, q: rad(d.idx, d.radicando), format: 'radn', ans: { coef: d.f, idx: d.idx, rad: d.r } };
  });
}
// Ej. 9: introducir factores dentro del radical
function genIntroducir(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosIntroducir();
    return { id: `in${i}`, q: `${d.c}${rad(d.idx, d.r)}`, format: 'radn', ans: { idx: d.idx, rad: d.rad } };
  });
}
// Ej. 10: simplificar el radical (índice y exponente entre su m.c.d.)
function genSimpRaiz(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosSimpRaiz();
    return { id: `sr${i}`, q: rad(d.idx * d.k, `${d.a}^{${d.m * d.k}}`), format: 'radn', askIdx: true, ans: { idx: d.idx, rad: d.rad } };
  });
}
// Ej. 15: sumar radicales semejantes (cuadrados y cúbicos)
function genSumar(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosSumar();
    const t1 = `${d.c1 === 1 ? '' : d.c1}${rad(d.idx, d.f1 ** d.idx * d.r)}`;
    const t2 = `${d.c2 === 1 ? '' : d.c2}${rad(d.idx, d.f2 ** d.idx * d.r)}`;
    return { id: `s${i}`, q: `${t1} ${d.minus ? '-' : '+'} ${t2}`, format: 'radn', ans: { coef: d.total, idx: d.idx, rad: d.r } };
  });
}
// Ej. 11 y 14: reducir a índice común y multiplicar/dividir → un único radical
function genIndiceComun(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosIndiceComun();
    const q = d.tipo === 'prod'
      ? `${rad(d.n1, d.a)} * ${rad(d.n2, d.b)}`
      : `FRAC(${rad(d.n1, potStr(d.a, d.p1))},${rad(d.n2, potStr(d.a, d.p2))})`;
    return { id: `ic${i}`, q, format: 'radn', askIdx: true, ans: d.ans };
  });
}
// Ej. 12: comparar radicales de distinto índice (reduciendo a índice común)
function genComparar(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosComparar(), r1 = rad(d.n1, d.a), r2 = rad(d.n2, d.b);
    return { id: `cm${i}`, q: `${r1}   ?   ${r2}`, format: 'mayor', opciones: [r1, r2], ans: { choice: d.mayor } };
  });
}
// Ej. 16: raíz de una raíz → un único radical
function genRaizRaiz(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosRaizRaiz();
    const q = d.tipo === 'simple' ? rad(d.k1, rad(d.k2, d.a))
      : d.tipo === 'coef' ? rad(d.k1, `${d.c}${rad(d.k2, d.b)}`)
        : `SQRT(${d.a}SQRT(${d.a}SQRT(${d.a})))`;
    return { id: `rr${i}`, q, format: 'radn', askIdx: true, ans: d.ans };
  });
}
// Numerador sobre denominador (sin fracción si el denominador es 1)
const conDen = (num, den) => (den === 1 ? num : `FRAC(${num},${den})`);
// Ej. 17: racionalizar (raíz n-ésima en el denominador o binomio con conjugado)
function genRacionalizar(n = 6) {
  return Array.from({ length: n }, (_, i) => {
    const d = datosRacionalizar();
    return d.tipo === 'mono'
      ? { id: `ra${i}`, q: `FRAC(${d.c},${rad(d.idx, potStr(d.a, d.m))})`, format: 'racMono', ans: { idx: d.idx, valor: d.valor }, sol: conDen(`${d.k === 1 ? '' : d.k}${rad(d.idx, d.radNum)}`, d.d) }
      : { id: `ra${i}`, q: `FRAC(${d.c},SQRT(${d.a}) ${d.mas ? '+' : '-'} SQRT(${d.b}))`, format: 'racConj', ans: { valor: d.valor }, sol: conDen(`${d.k === 1 ? '' : d.k}(SQRT(${d.a}) ${d.mas ? '-' : '+'} SQRT(${d.b}))`, d.d) };
  });
}

// Logaritmos (utils/logaritmos.js): respuesta única de valor (entero, a/b o decimal)
const genLog = (fn, pref) => (n = 6) => Array.from({ length: n }, (_, i) => {
  const d = fn();
  return { id: `${pref}${i}`, q: d.m, dato: d.dato, conIgual: /=/.test(d.m), format: 'valor', ans: { val: d.val, tol: d.tol, sol: d.sm } };
});
const genLogCalc = genLog(datosLogCalc, 'lc');
const genLogFrac = genLog(datosLogFrac, 'lf');
const genLogIncog = genLog(datosLogIncog, 'li');
const genLogProp = genLog(datosLogProp, 'lp');
const genLogConocidos = genLog(datosLogConocidos, 'lk');

const GRUPOS = ['Potencias', 'Notación científica', 'Raíces y radicales', 'Logaritmos'];
const MODES = [
  { id: 'theory', label: '📚 Teoría' },
  { id: 'calcular', grupo: 'Potencias', label: '🔢 Calcular potencias', gen: genCalcular, desc: 'Calcula el valor. Elige el signo (+/−) y escribe el número (usa a/b para fracciones).' },
  { id: 'fraccion', grupo: 'Potencias', label: '½ Base fraccionaria', gen: genFraccionaria, desc: 'Potencias de base fraccionaria; deja el resultado como fracción a/b (signo + fracción).' },
  { id: 'base', grupo: 'Potencias', label: '🔟 Potencia de base entera', gen: genPotenciaBase, desc: 'Escribe el número como potencia de base entera lo más simple posible (base y exponente).' },
  { id: 'propiedades', grupo: 'Potencias', label: '✖️ Propiedades', gen: genPropiedad, desc: 'Simplifica a UNA sola potencia: escribe la base (entera o a/b) y el exponente.' },
  { id: 'simplificar', grupo: 'Potencias', label: '🧮 Simplificar (bases distintas)', gen: genSimplificar, desc: 'Descompón cada base en factores primos (6 = 2·3, 12 = 2²·3…), aplica las propiedades y simplifica. Resultado: signo y número entero o fracción a/b.' },
  { id: 'medidasPot', grupo: 'Potencias', label: '📐 Problemas: áreas y volúmenes', gen: genMedidasPot, desc: 'Eleva al cuadrado o al cubo para calcular áreas y volúmenes. Si hay decimales, redondea a 2 (usa π = 3,14).' },
  { id: 'factor', grupo: 'Potencias', label: '➕ Factor común', gen: genFactorComun, desc: 'Saca factor común la MENOR potencia. Resultado: coeficiente · base^exponente.' },
  { id: 'cientifica', grupo: 'Notación científica', label: '🔬 Notación científica', gen: genCientifica, desc: 'Escribe el número en notación científica a × 10ⁿ (con 1 ≤ a < 10).' },
  { id: 'cientificaProb', grupo: 'Notación científica', label: '🌌 Problemas: universo y átomos', gen: genCientificaProb, desc: 'Resuelve el problema y da el resultado en notación científica a × 10ⁿ, con a redondeado a 2 decimales.' },
  { id: 'medidasRaiz', grupo: 'Raíces y radicales', label: '📏 Problemas: lado, arista y radio', gen: genMedidasRaiz, desc: 'Usa la raíz cuadrada o cúbica para hallar el lado, la arista o el radio a partir del área o el volumen (usa π = 3,14).' },
  { id: 'radPotencia', grupo: 'Raíces y radicales', label: 'ⁿ√ → Potencia', gen: genRadPotencia, desc: 'Escribe el radical como potencia de exponente fraccionario: base y exponente (m/n).' },
  { id: 'potRadical', grupo: 'Raíces y radicales', label: 'aᵐ⁄ⁿ → Radical', gen: genPotRadical, desc: 'Escribe la potencia en forma de radical: índice y radicando (puedes escribirlo como 5^3).' },
  { id: 'extraer', grupo: 'Raíces y radicales', label: '√ Extraer factores', gen: genExtraer, desc: 'Saca todos los factores posibles fuera de la raíz: c·ⁿ√r. Escribe el coeficiente y el radicando.' },
  { id: 'introducir', grupo: 'Raíces y radicales', label: '↘√ Introducir factores', gen: genIntroducir, desc: 'Mete el factor dentro de la raíz (elevado al índice) y escribe el radicando resultante.' },
  { id: 'simpRaiz', grupo: 'Raíces y radicales', label: '✂️√ Simplificar radicales', gen: genSimpRaiz, desc: 'Divide el índice y el exponente por su m.c.d. Escribe el nuevo índice y el radicando.' },
  { id: 'sumar', grupo: 'Raíces y radicales', label: '➕√ Sumar radicales', gen: genSumar, desc: 'Extrae factores de cada raíz y suma/resta los radicales semejantes: c·ⁿ√r.' },
  { id: 'indiceComun', grupo: 'Raíces y radicales', label: '✖️√ Producto y cociente', gen: genIndiceComun, desc: 'Reduce a índice común (m.c.m.) y da el resultado con un único radical: índice y radicando (admite 5^3·7^2).' },
  { id: 'comparar', grupo: 'Raíces y radicales', label: '⚖️ Comparar radicales', gen: genComparar, desc: 'Sin calculadora: reduce a índice común y elige el radical MAYOR.' },
  { id: 'raizRaiz', grupo: 'Raíces y radicales', label: '√√ Raíz de una raíz', gen: genRaizRaiz, desc: 'Escribe la expresión como un único radical: se multiplican los índices (mete antes los factores que haya delante).' },
  { id: 'racionalizar', grupo: 'Raíces y radicales', label: '➗√ Racionalizar', gen: genRacionalizar, desc: 'Quita la raíz del denominador (multiplica por la raíz que falta o por el conjugado) y simplifica.' },
  { id: 'logCalc', grupo: 'Logaritmos', label: '🔢 Calcular logaritmos', gen: genLogCalc, desc: 'Escribe el argumento como potencia de la base: el logaritmo es el exponente (puede ser 0 o negativo). Ej.: log₂ (1/8) = −3.' },
  { id: 'logFrac', grupo: 'Logaritmos', label: '½ Exponentes fraccionarios', gen: genLogFrac, desc: 'Pasa las raíces a potencia (ⁿ√aᵐ = a^(m/n)) o escribe base y argumento como potencias del mismo número. Resultado como fracción: 3/2, −2/3…' },
  { id: 'logIncog', grupo: 'Logaritmos', label: '❓ Hallar la base o el argumento', gen: genLogIncog, desc: 'Aplica la definición: log_b x = n ⇔ bⁿ = x. Escribe el valor de x (entero o fracción a/b).' },
  { id: 'logProp', grupo: 'Logaritmos', label: '✖️ Propiedades', gen: genLogProp, desc: 'Junta los logaritmos en uno solo (suma → producto, resta → cociente, n·log → potencia) y calcula el resultado.' },
  { id: 'logConocidos', grupo: 'Logaritmos', label: '🔑 Conocidos dos, calcula otros', gen: genLogConocidos, desc: 'Descompón el número (12 = 2²·3, 0,5 = 10/2…) y usa las propiedades con los logaritmos que te dan. Con decimales, da 3 decimales; con letras, entero o fracción a/b.' },
];

// ─── Visual de factores (cajitas) para la explicación ──────────────────────────
function VisualFactores({ visual, isMobile }) {
  if (!visual) return null;
  const box = (key, color, label, crossed) => (
    <span key={key} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: isMobile ? 26 : 32, height: isMobile ? 26 : 32, padding: '0 4px', margin: 2, borderRadius: 7,
      background: crossed ? '#e2e8f0' : color, color: crossed ? '#94a3b8' : 'white', fontWeight: 800, fontSize: isMobile ? '0.85rem' : '0.95rem',
      boxShadow: crossed ? 'none' : '0 2px 5px rgba(0,0,0,0.15)', opacity: crossed ? 0.6 : 1 }}>
      {label}
      {crossed && <span style={{ position: 'absolute', left: 2, right: 2, top: '50%', height: 2, background: '#ef4444', transform: 'rotate(-18deg)' }} />}
    </span>
  );
  // Fracción de cajas (numerador / denominador) con cancelaciones
  if (visual.num != null) {
    const { label, num, den, cancel = 0 } = visual;
    return (
      <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', margin: '4px 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', padding: '0 8px 6px' }}>
          {Array.from({ length: num }, (_, i) => box(`n${i}`, '#3b82f6', label, i < cancel))}
        </div>
        <div style={{ height: 3, background: '#334155', width: '90%', borderRadius: 2 }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', padding: '6px 8px 0' }}>
          {Array.from({ length: den }, (_, i) => box(`d${i}`, '#10b981', label, i < cancel))}
        </div>
      </div>
    );
  }
  // Grupos en fila
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, margin: '4px 0' }}>
      {(visual.groups || []).map((g, gi) => (
        <div key={gi} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', padding: 4, borderRadius: 10, background: `${g.color}14`, border: `2px dashed ${g.color}55` }}>
          {Array.from({ length: g.count }, (_, i) => box(`${gi}-${i}`, g.color, visual.label, false))}
        </div>
      ))}
    </div>
  );
}

// ─── Modal "mini-vídeo" con la explicación animada ─────────────────────────────
function ExplicaModal({ data, isMobile, onClose }) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const total = data.frames.length;
  const last = frame >= total - 1;

  useEffect(() => {
    if (!playing) return undefined;
    if (last) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setFrame((f) => Math.min(f + 1, total - 1)), 2600);
    return () => clearTimeout(t);
  }, [playing, frame, last, total]);

  const f = data.frames[frame];

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.72)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <style>{`@keyframes explIn{0%{opacity:0;transform:translateY(14px) scale(0.98)}100%{opacity:1;transform:none}}`}</style>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 560, boxShadow: '0 24px 70px rgba(0,0,0,0.4)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Cabecera */}
        <div style={{ background: 'linear-gradient(135deg,#1e293b,#334155)', color: 'white', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>🎬 ¿Por qué?</div>
            <div style={{ fontSize: isMobile ? '0.95rem' : '1.1rem', fontWeight: 800 }}>{data.titulo}</div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', width: 34, height: 34, borderRadius: 10, cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
        </div>

        {/* Escenario */}
        <div style={{ padding: isMobile ? '20px 16px' : '30px 24px', minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: '#f8fafc' }}>
          <div key={frame} style={{ animation: 'explIn 0.45s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: '100%' }}>
            <div style={{ fontSize: isMobile ? '1.4rem' : '1.7rem', color: '#0f172a', textAlign: 'center' }}>{renderMath(f.math, isMobile)}</div>
            {f.visual && <VisualFactores visual={f.visual} isMobile={isMobile} />}
            <div style={{ color: '#475569', fontSize: isMobile ? '0.9rem' : '1rem', textAlign: 'center', maxWidth: 460, lineHeight: 1.5 }}>{f.nota}</div>
          </div>
        </div>

        {/* Barra de progreso */}
        <div style={{ display: 'flex', gap: 6, padding: '0 20px', justifyContent: 'center' }}>
          {data.frames.map((_, i) => (
            <div key={i} onClick={() => { setPlaying(false); setFrame(i); }} style={{ flex: 1, maxWidth: 60, height: 6, borderRadius: 3, cursor: 'pointer', background: i <= frame ? '#3b82f6' : '#e2e8f0', transition: 'background 0.3s' }} />
          ))}
        </div>

        {/* Controles */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 20px 20px' }}>
          <button onClick={() => { setPlaying(false); setFrame((x) => Math.max(0, x - 1)); }} disabled={frame === 0}
            style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', cursor: frame === 0 ? 'default' : 'pointer', opacity: frame === 0 ? 0.4 : 1, fontWeight: 700 }}>◀</button>
          {last ? (
            <button onClick={() => { setFrame(0); setPlaying(true); }} style={{ padding: '9px 20px', borderRadius: 10, border: 'none', background: '#3b82f6', color: 'white', cursor: 'pointer', fontWeight: 800 }}>🔄 Repetir</button>
          ) : (
            <button onClick={() => setPlaying((p) => !p)} style={{ padding: '9px 20px', borderRadius: 10, border: 'none', background: '#10b981', color: 'white', cursor: 'pointer', fontWeight: 800 }}>{playing ? '⏸ Pausa' : '▶ Reproducir'}</button>
          )}
          <button onClick={() => { setPlaying(false); setFrame((x) => Math.min(total - 1, x + 1)); }} disabled={last}
            style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid #cbd5e1', background: 'white', cursor: last ? 'default' : 'pointer', opacity: last ? 0.4 : 1, fontWeight: 700 }}>▶</button>
        </div>
      </div>
    </div>
  );
}

// Etiqueta legible por id de modo (para el informe)
const MODE_LABEL = Object.fromEntries(MODES.map((m) => [m.id, m.label.replace(/^[^ ]+ /, '')]));
// Modos jugables (los que generan ejercicios; sin teoría)
const MODOS_JUEGO = MODES.filter((m) => m.gen);

// ─── Validación e inputs reutilizables ─────────────────────────────────────────
const normAns = (s) => (s || '').toString().trim().replace(/\s+/g, '').replace(',', '.');
function checkAns(item, u = {}) {
  if (!item) return false;
  if (item.format === 'number') return normAns(u.sign) === normAns(item.sign) && normAns(u.val) === normAns(item.ans.val);
  if (item.format === 'power') return normAns(u.sign) === normAns(item.sign) && normAns(u.base) === normAns(item.ans.base) && normAns(u.exp) === normAns(item.ans.exp);
  if (item.format === 'radical') return normAns(u.coef) === normAns(item.ans.coef) && normAns(u.rad) === normAns(item.ans.rad);
  if (item.format === 'coefpow') return normAns(u.coef) === normAns(item.ans.coef) && normAns(u.base) === normAns(item.ans.base) && normAns(u.exp) === normAns(item.ans.exp);
  if (item.format === 'sci') { const m = parseFloat((u.mant || '').toString().replace(',', '.')); return !isNaN(m) && Math.abs(m - parseFloat(item.ans.mant)) < (item.ans.tol || 1e-6) && normAns(u.exp) === normAns(item.ans.exp); }
  if (item.format === 'mayor') return u.choice === item.ans.choice;
  if (item.format === 'medida') { const v = parseFloat(normAns(u.val)); return !isNaN(v) && Math.abs(v - item.ans.val) < (item.ans.tol || 1e-6); }
  if (item.format === 'valor') { const v = evalNum(String(u.val ?? '').replace(/[−–]/g, '-')); return item.ans.tol ? Number.isFinite(v) && Math.abs(v - item.ans.val) <= item.ans.tol : casiIgual(v, item.ans.val); }
  if (item.format === 'powfrac') return normAns(u.base) === normAns(item.ans.base) && casiIgual(evalNum(u.exp), item.ans.exp);
  // Coeficiente vacío = 1 (p. ej. √5 en vez de 1·√5)
  const coefU = normAns(u.coef) === '' ? 1 : evalNum(u.coef);
  if (item.format === 'radn') {
    const okCoef = item.ans.coef == null || casiIgual(coefU, item.ans.coef);
    const okIdx = !item.askIdx || Number(normAns(u.idx)) === item.ans.idx;
    return okCoef && okIdx && casiIgual(evalNum(u.rad), item.ans.rad);
  }
  // Racionalizar: se acepta cualquier forma equivalente siempre que el denominador sea entero
  // y los radicandos enteros (así no vale dejar la raíz abajo)
  const den = normAns(u.den) === '' ? 1 : evalNum(u.den);
  if (!Number.isInteger(den) || den === 0) return false;
  if (item.format === 'racMono') {
    const r = evalNum(u.rad);
    return Number.isInteger(r) && r > 1 && casiIgual((coefU * r ** (1 / item.ans.idx)) / den, item.ans.valor);
  }
  if (item.format === 'racConj') {
    const a = evalNum(u.a), b = evalNum(u.b);
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || !u.sign) return false;
    return casiIgual((coefU * (Math.sqrt(a) + (u.sign === '-' ? -1 : 1) * Math.sqrt(b))) / den, item.ans.valor);
  }
  return false;
}
// Ejercicios sin «=» delante de la respuesta (problemas con enunciado y comparar)
const sinIgual = (item) => !!item.enun || item.format === 'mayor' || !!item.conIgual;

// Tarjeta de ejercicio con lápiz ✏️: abre una pizarra baja, del ancho del ejercicio, para
// hacer cuentas debajo. Al cerrarla solo se oculta, así no se pierde lo escrito.
function TarjetaEjercicio({ cardStyle, rowStyle, isMobile, children }) {
  const [abierta, setAbierta] = useState(false);
  const [montada, setMontada] = useState(false);
  const toggle = () => { setMontada(true); setAbierta((a) => !a); };
  return (
    <div style={{ ...cardStyle, position: 'relative' }}>
      <div style={{ ...rowStyle, paddingRight: isMobile ? 0 : 40 }}>{children}</div>
      <BotonLapiz abierta={abierta} onClick={toggle} style={{ position: 'absolute', top: 8, right: 8 }} />
      {montada && <div style={{ display: abierta ? 'block' : 'none' }}><PizarraEjercicio altura={isMobile ? 130 : 150} /></div>}
    </div>
  );
}
const inpStyleFor = (type, isMobile) => {
  const base = { textAlign: 'center', outline: 'none', border: '2px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', backgroundColor: '#fff' };
  if (type === 'sign') return { ...base, width: isMobile ? '44px' : '52px', height: '44px', fontSize: '1.3rem', cursor: 'pointer' };
  if (type === 'val') return { ...base, width: isMobile ? '70px' : '90px', height: '44px', fontSize: '1.15rem' };
  if (type === 'base') return { ...base, width: isMobile ? '58px' : '72px', height: '44px', fontSize: '1.15rem' };
  if (type === 'exp') return { ...base, width: isMobile ? '44px' : '52px', height: '34px', fontSize: '1rem', transform: 'translateY(-14px)' };
  if (type === 'coef') return { ...base, width: isMobile ? '52px' : '64px', height: '44px', fontSize: '1.15rem' };
  if (type === 'rad') return { ...base, width: isMobile ? '58px' : '72px', height: '38px', fontSize: '1.1rem' };
  if (type === 'mant') return { ...base, width: isMobile ? '72px' : '90px', height: '44px', fontSize: '1.15rem' };
  if (type === 'expf') return { ...base, width: isMobile ? '56px' : '66px', height: '34px', fontSize: '1rem', transform: 'translateY(-14px)' };
  if (type === 'idx') return { ...base, width: '30px', height: '24px', fontSize: '0.85rem', padding: 0, borderWidth: 1.5 };
  if (type === 'radS') return { ...base, width: isMobile ? '46px' : '54px', height: '36px', fontSize: '1.05rem' };
  return base;
};
// Signo radical para las respuestas; `indice` puede ser un número o un <input>
const RadSign = ({ indice, children }) => (
  <span style={{ position: 'relative', display: 'inline-block', paddingLeft: indice != null ? 28 : 16, paddingTop: indice != null ? 8 : 0, color: '#0f172a' }}>
    {indice != null && <span style={{ position: 'absolute', left: 0, top: -6, fontSize: '0.85rem', fontWeight: 800, lineHeight: 1 }}>{indice}</span>}
    <span style={{ position: 'absolute', left: indice != null ? 12 : 0, top: indice != null ? 8 : 0, bottom: 0, width: 15 }}>
      <svg viewBox="0 0 16 100" preserveAspectRatio="none" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }} aria-hidden="true">
        <path d="M0,64 L5,54 L9,95 L16,3" fill="none" stroke="currentColor" strokeWidth="1.7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </span>
    <span style={{ display: 'flex', alignItems: 'center', borderTop: '2px solid #0f172a', paddingTop: 4, paddingLeft: 3 }}>{children}</span>
  </span>
);
const FracBox = ({ top, bottom }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
    <span style={{ display: 'flex', alignItems: 'center', gap: 4, paddingBottom: 4 }}>{top}</span>
    <span style={{ alignSelf: 'stretch', height: 2, background: '#0f172a', borderRadius: 1 }} />
    <span style={{ display: 'flex', justifyContent: 'center' }}>{bottom}</span>
  </span>
);
// Enunciado: expresión matemática o problema de texto (10^{n} se pinta como superíndice)
function renderEnunciado(item, isMobile) {
  if (item.dato) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Sabiendo que {renderMath(item.dato, isMobile, isMobile ? '0.95rem' : '1.05rem')}</span>
      {renderMath(item.q, isMobile)}
    </div>
  );
  if (!item.enun) return renderMath(item.q, isMobile);
  return (
    <div style={{ textAlign: 'left', fontSize: isMobile ? '0.98rem' : '1.08rem', lineHeight: 1.6, color: '#1e293b', maxWidth: 640, whiteSpace: 'normal' }}>
      {item.emoji && <span style={{ marginRight: 6, fontSize: '1.2em' }}>{item.emoji}</span>}
      {item.enun.split(/(10\^\{-?\d+\})/g).map((p, i) => {
        const m = p.match(/^10\^\{(-?\d+)\}$/);
        return m ? <span key={i} style={{ whiteSpace: 'nowrap' }}>10<sup>{m[1].replace('-', '−')}</sup></span> : <span key={i}>{p}</span>;
      })}
    </div>
  );
}
function AnswerInputs({ item, u, onChange, isMobile }) {
  const S = (t) => inpStyleFor(t, isMobile);
  const signoSel = (field) => (
    <select value={u[field] || ''} onChange={(e) => onChange(field, e.target.value)} style={S('sign')}>
      <option value="" disabled>?</option>
      <option value="+">+</option>
      <option value="-">−</option>
    </select>
  );
  if (item.format === 'mayor') {
    return (
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        {item.opciones.map((op, i) => {
          const val = i === 0 ? 'A' : 'B', sel = u.choice === val;
          return (
            <button key={val} type="button" onClick={() => onChange('choice', val)}
              style={{ padding: '6px 14px', borderRadius: 10, cursor: 'pointer', border: `2px solid ${sel ? '#6366f1' : '#cbd5e1'}`, background: sel ? '#eef2ff' : 'white', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              {renderMath(op, isMobile)} <span style={{ fontSize: '0.8rem', fontWeight: 800, color: sel ? '#4f46e5' : '#64748b' }}>es mayor</span>
            </button>
          );
        })}
      </div>
    );
  }
  if (item.format === 'valor') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {item.conIgual && <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155' }}>x =</span>}
        <input type="text" placeholder={item.ans.tol ? '0,000' : 'a/b'} value={u.val || ''} onChange={(e) => onChange('val', e.target.value)} style={S('val')} />
      </div>
    );
  }
  if (item.format === 'powfrac') {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '3px' }}>
        <input type="text" placeholder="Base" value={u.base || ''} onChange={(e) => onChange('base', e.target.value)} style={S('base')} />
        <input type="text" placeholder="m/n" value={u.exp || ''} onChange={(e) => onChange('exp', e.target.value)} style={S('expf')} />
      </div>
    );
  }
  if (item.format === 'radn') {
    const indice = item.askIdx
      ? <input type="text" placeholder="n" value={u.idx || ''} onChange={(e) => onChange('idx', e.target.value)} style={S('idx')} />
      : (item.ans.idx > 2 ? item.ans.idx : null);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {item.ans.coef != null && <input type="text" placeholder="c" value={u.coef || ''} onChange={(e) => onChange('coef', e.target.value)} style={S('coef')} />}
        <RadSign indice={indice}>
          <input type="text" placeholder="r" value={u.rad || ''} onChange={(e) => onChange('rad', e.target.value)} style={S('rad')} />
        </RadSign>
      </div>
    );
  }
  if (item.format === 'racMono') {
    return (
      <FracBox
        top={<>
          <input type="text" placeholder="c" value={u.coef || ''} onChange={(e) => onChange('coef', e.target.value)} style={S('coef')} />
          <RadSign indice={item.ans.idx > 2 ? item.ans.idx : null}>
            <input type="text" placeholder="r" value={u.rad || ''} onChange={(e) => onChange('rad', e.target.value)} style={S('rad')} />
          </RadSign>
        </>}
        bottom={<input type="text" placeholder="d" value={u.den || ''} onChange={(e) => onChange('den', e.target.value)} style={S('coef')} />} />
    );
  }
  if (item.format === 'racConj') {
    return (
      <FracBox
        top={<>
          <input type="text" placeholder="c" value={u.coef || ''} onChange={(e) => onChange('coef', e.target.value)} style={S('coef')} />
          <span style={{ fontSize: '1.6rem', color: '#64748b' }}>(</span>
          <RadSign><input type="text" placeholder="a" value={u.a || ''} onChange={(e) => onChange('a', e.target.value)} style={S('radS')} /></RadSign>
          {signoSel('sign')}
          <RadSign><input type="text" placeholder="b" value={u.b || ''} onChange={(e) => onChange('b', e.target.value)} style={S('radS')} /></RadSign>
          <span style={{ fontSize: '1.6rem', color: '#64748b' }}>)</span>
        </>}
        bottom={<input type="text" placeholder="d" value={u.den || ''} onChange={(e) => onChange('den', e.target.value)} style={S('coef')} />} />
    );
  }
  if (item.format === 'coefpow') {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
        <input type="text" placeholder="Coef" value={u.coef || ''} onChange={(e) => onChange('coef', e.target.value)} style={S('coef')} />
        <span style={{ alignSelf: 'center', fontSize: '1.3rem', fontWeight: 'bold', color: '#64748b' }}>·</span>
        <input type="text" placeholder="Base" value={u.base || ''} onChange={(e) => onChange('base', e.target.value)} style={S('base')} />
        <input type="text" placeholder="Exp" value={u.exp || ''} onChange={(e) => onChange('exp', e.target.value)} style={S('exp')} />
      </div>
    );
  }
  if (item.format === 'sci') {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
        <input type="text" placeholder="a" value={u.mant || ''} onChange={(e) => onChange('mant', e.target.value)} style={S('mant')} />
        <span style={{ alignSelf: 'center', fontSize: '1.15rem', fontWeight: 'bold', color: '#334155' }}>× 10</span>
        <input type="text" placeholder="n" value={u.exp || ''} onChange={(e) => onChange('exp', e.target.value)} style={S('exp')} />
      </div>
    );
  }
  if (item.format === 'medida') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="text" inputMode="decimal" placeholder="Valor" value={u.val || ''} onChange={(e) => onChange('val', e.target.value)} style={S('val')} />
        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>{item.ans.unidad}</span>
      </div>
    );
  }
  if (item.format === 'radical') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <input type="text" placeholder="c" value={u.coef || ''} onChange={(e) => onChange('coef', e.target.value)} style={S('coef')} />
        <span style={{ position: 'relative', display: 'inline-block', paddingLeft: '16px', color: '#0f172a' }}>
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '15px' }}>
            <svg viewBox="0 0 16 100" preserveAspectRatio="none" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }} aria-hidden="true">
              <path d="M0,64 L5,54 L9,95 L16,3" fill="none" stroke="currentColor" strokeWidth="1.7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', borderTop: '2px solid #0f172a', paddingTop: '4px', paddingLeft: '3px' }}>
            <input type="text" placeholder="r" value={u.rad || ''} onChange={(e) => onChange('rad', e.target.value)} style={S('rad')} />
          </span>
        </span>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'nowrap', justifyContent: 'center' }}>
      <select value={u.sign || ''} onChange={(e) => onChange('sign', e.target.value)} style={S('sign')}>
        <option value="" disabled>?</option>
        <option value="+">+</option>
        <option value="-">−</option>
      </select>
      {item.format === 'number' && (
        <input type="text" placeholder="Valor" value={u.val || ''} onChange={(e) => onChange('val', e.target.value)} style={S('val')} />
      )}
      {item.format === 'power' && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '3px' }}>
          <input type="text" placeholder="Base" value={u.base || ''} onChange={(e) => onChange('base', e.target.value)} style={S('base')} />
          <input type="text" placeholder="Exp" value={u.exp || ''} onChange={(e) => onChange('exp', e.target.value)} style={S('exp')} />
        </div>
      )}
    </div>
  );
}

// ─── Tablero individual (usado en dual y competición) ──────────────────────────
// ─── Opción múltiple para los mandos micro:bit (tirón de cuerda) ──────────────
// La respuesta correcta escrita como texto matemático (lo pinta renderMath) y tres opciones
// falsas: las soluciones de otros ejercicios del mismo tipo (así tienen la misma forma).
const aFracMath = (x) => {
  for (let d = 1; d <= 24; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return d === 1 ? `${n}` : `FRAC(${n},${d})`; }
  return String(x);
};
function solucionMath(item) {
  const a = item.ans || {};
  const menos = item.sign === '-' ? '-' : '';
  switch (item.format) {
    case 'number': { const [n, d] = String(a.val).split('/'); return menos + (d ? `FRAC(${n},${d})` : n); }
    case 'power': return `${menos}${a.base}^{${a.exp}}`;
    case 'coefpow': return `${a.coef}·${a.base}^{${a.exp}}`;
    case 'sci': return `${String(a.mant).replace('.', ',')}·10^{${a.exp}}`;
    case 'powfrac': return `${a.base}^{${aFracMath(a.exp)}}`;
    case 'radn': return `${a.coef != null && a.coef !== 1 ? a.coef : ''}${rad(a.idx || 2, a.rad)}`;
    case 'racMono': case 'racConj': return item.sol || null;
    case 'valor': return a.sol || null;
    case 'medida': return `${String(a.val).replace('.', ',')} ${a.unidad}`;
    default: return null;
  }
}
function opcionesMando(item, modo) {
  if (item.format === 'mayor') return item.opciones?.length === 2 ? { opciones: item.opciones, correcta: item.ans.choice === 'A' ? 0 : 1 } : null;
  const sol = solucionMath(item);
  const m = MODES.find((x) => x.id === modo);
  if (!sol || !m?.gen) return null;
  const otras = [];
  for (let intento = 0; intento < 4 && otras.length < 3; intento++) {
    m.gen(8).forEach((it) => { const t = solucionMath(it); if (t && t !== sol && !otras.includes(t) && otras.length < 3) otras.push(t); });
  }
  if (!otras.length) return null;
  const opciones = shuffle([sol, ...otras]);
  return { opciones, correcta: opciones.indexOf(sol) };
}

function TableroPot({ isMobile, initialMode, fixedMode, panelLabel, panelColor, competitivo = false, onResultado = null, bloqueado = false }) {
  const [mode, setMode] = useState(fixedMode || initialMode || 'calcular');
  const modo = fixedMode || mode;
  const gen1 = () => { const m = MODES.find((x) => x.id === modo); return m && m.gen ? m.gen(1)[0] : null; };
  const [item, setItem] = useState(gen1);
  const [ans, setAns] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [aciertos, setAciertos] = useState(0);

  const nuevo = () => { setItem(gen1()); setAns({}); setFeedback(null); };
  // Al cambiar de tipo, regenerar
  useEffect(() => { setItem(gen1()); setAns({}); setFeedback(null); /* eslint-disable-next-line */ }, [modo]);

  const resolver = (ok) => {
    setFeedback(ok ? 'correct' : 'incorrect');
    playSound(ok ? 'correct' : 'incorrect');
    if (ok) setAciertos((a) => a + 1);
    if (competitivo) {
      if (typeof onResultado === 'function') onResultado(ok);
      setTimeout(() => nuevo(), 850);
    } else {
      setTimeout(() => setFeedback(null), 700);
    }
  };
  const comprobar = () => {
    if (bloqueado || !item || feedback) return;
    resolver(checkAns(item, ans));
  };

  // Mandos micro:bit (solo en el tirón de cuerda): el equipo vota entre 4 soluciones
  const mc = useMemo(() => (competitivo && item ? opcionesMando(item, modo) : null), [item, competitivo]); // eslint-disable-line react-hooks/exhaustive-deps
  const elegirMC = (i) => { if (bloqueado || !mc || feedback) return; resolver(i === mc.correcta); };
  const { conMandos } = useMandoPregunta({ clave: item, n: mc ? mc.opciones.length : 0, correcta: mc?.correcta, elegir: elegirMC, activa: !!mc && !feedback && !bloqueado });
  const verMC = conMandos && !!mc;

  const borderC = feedback === 'correct' ? '#10b981' : feedback === 'incorrect' ? '#ef4444' : '#e2e8f0';

  return (
    <div style={{ flex: 1, minWidth: 0, background: 'white', borderRadius: 16, padding: isMobile ? '12px' : '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.07)', border: `3px solid ${borderC}`, transition: 'border-color 0.2s', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 900, color: panelColor, fontSize: '1rem' }}>{panelLabel}</span>
        <span style={{ marginLeft: 'auto', background: panelColor, color: 'white', padding: '2px 10px', borderRadius: 20, fontWeight: 700, fontSize: '0.8rem' }}>✓ {aciertos}</span>
      </div>

      {!fixedMode && (
        <select value={mode} onChange={(e) => setMode(e.target.value)}
          style={{ padding: '8px 10px', fontSize: '13px', fontWeight: 'bold', color: '#0f172a', border: `2px solid ${panelColor}`, borderRadius: 10, background: 'white', cursor: 'pointer', outline: 'none' }}>
          {GRUPOS.map((g) => (
            <optgroup key={g} label={g}>
              {MODOS_JUEGO.filter((m) => m.grupo === g).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </optgroup>
          ))}
        </select>
      )}

      <div style={{ background: '#f8fafc', borderRadius: 12, padding: '14px 8px', minHeight: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        {item ? renderEnunciado(item, isMobile) : '—'}
      </div>

      {item && !verMC && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <AnswerInputs item={item} u={ans} onChange={(f, v) => { setAns((p) => ({ ...p, [f]: v })); }} isMobile={isMobile} />
        </div>
      )}
      {verMC && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {mc.opciones.map((o, i) => (
            <button key={i} onClick={() => elegirMC(i)} disabled={bloqueado || !!feedback}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 6px', borderRadius: 10, border: `2px solid ${panelColor}55`, background: '#f8fafc', cursor: (bloqueado || feedback) ? 'default' : 'pointer', minHeight: 54 }}>
              <LetraMando i={i} />{renderMath(o, isMobile)}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={comprobar} disabled={bloqueado || !!feedback}
          style={{ display: verMC ? 'none' : undefined, flex: 1, padding: '11px', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: '0.95rem', cursor: (bloqueado || feedback) ? 'default' : 'pointer', color: 'white', background: (bloqueado || feedback) ? '#94a3b8' : '#10b981' }}>
          ✅ Comprobar
        </button>
        {!competitivo && (
          <button onClick={nuevo} style={{ padding: '11px 16px', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', color: 'white', background: '#6366f1' }}>➡️</button>
        )}
      </div>

      {feedback && (
        <div style={{ textAlign: 'center', fontWeight: 800, color: feedback === 'correct' ? '#10b981' : '#ef4444' }}>
          {feedback === 'correct' ? '🎉 ¡Correcto!' : '❌ Fallo'}
        </div>
      )}
    </div>
  );
}

// ─── Tirón de cuerda por EQUIPOS (componente compartido: escenario, metas, personajes y mandos) ───
function CompeticionPot({ isMobile, onSalir }) {
  const [tipo, setTipo] = useState('calcular');
  return (
    <CompeticionCuerda nombre="Potencias y raíces" metaInicial={5} isMobile={isMobile} onSalir={onSalir}
      configExtra={(
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
          <span>Tipo:</span>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} style={{ padding: '6px 10px', borderRadius: 10, border: '2px solid #f39c12', fontWeight: 700, background: 'white', cursor: 'pointer' }}>
            {GRUPOS.map((g) => (
              <optgroup key={g} label={g}>
                {MODOS_JUEGO.filter((m) => m.grupo === g).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
      )}
      renderPanel={(equipo, { key, aplicar, bloqueado }) => (
        <TableroPot key={`${key}-${tipo}`} isMobile={isMobile} fixedMode={tipo} panelLabel={equipo === 1 ? '🔵 Equipo 1' : '🔴 Equipo 2'}
          panelColor={equipo === 1 ? '#3498db' : '#e74c3c'} competitivo onResultado={aplicar} bloqueado={bloqueado} />
      )} />
  );
}

// ─── Modal "Enviar al profesor" ────────────────────────────────────────────────
function ModalEnviarProfe({ stats, isMobile, onClose, reto = null }) {
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [curso, setCurso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const porTipo = Object.keys(stats).map((id) => {
    const s = stats[id];
    return { id, label: MODE_LABEL[id] || id, intentos: s.intentos, aciertos: s.aciertos, porcentaje: s.intentos ? Math.round((s.aciertos / s.intentos) * 100) : 0 };
  });
  const totalInt = porTipo.reduce((a, t) => a + t.intentos, 0);
  const totalAc = porTipo.reduce((a, t) => a + t.aciertos, 0);
  const pct = totalInt ? Math.round((totalAc / totalInt) * 100) : 0;

  const enviar = async () => {
    const code = codigo.trim().toUpperCase();
    if (!nombre.trim()) { setError('Escribe tu nombre.'); return; }
    if (!validarNombre(nombre).ok) { setError(validarNombre(nombre).mensaje); return; }
    if (!code) { setError('Escribe el código del profesor.'); return; }
    if (totalInt === 0) { setError('Primero corrige algún ejercicio.'); return; }
    setEnviando(true); setError('');
    try {
      const snap = await getDoc(doc(db, 'codigos_profesor', code));
      if (!snap.exists()) { setError('Código de profesor no encontrado.'); setEnviando(false); return; }
      await addDoc(collection(db, 'informes_juegos'), {
        tipo: 'POTENCIAS_RAICES',
        modalidad: 'Individual',
        fecha: new Date(),
        codigoProfesor: code,
        jugadores: [{ nombre: nombre.trim(), curso: curso.trim(), aciertos: totalAc, intentos: totalInt, porcentaje: pct, porTipo, ...(reto ? { reto } : {}) }],
      });
      setEnviado(true);
    } catch (e) { setError('Error al enviar: ' + e.message); }
    setEnviando(false);
  };

  const inp = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
  const pctColor = (p) => p >= 75 ? '#2ecc71' : p >= 50 ? '#f1c40f' : '#e74c3c';

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 10001, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#1e272e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20, width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto', padding: '24px 26px', color: 'white', fontFamily: "'Segoe UI',sans-serif" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#f1c40f' }}>📤 Enviar al profesor</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '1.2rem' }}>✕</button>
        </div>

        {enviado ? (
          <div style={{ textAlign: 'center', padding: '18px 0' }}>
            <div style={{ fontSize: '3rem' }}>✅</div>
            <div style={{ color: '#2ecc71', fontWeight: 700 }}>¡Informe enviado!</div>
            <div style={{ color: '#aaa', fontSize: '0.88rem', marginTop: 8 }}>{totalAc}/{totalInt} aciertos ({pct}%)</div>
            <button onClick={onClose} style={{ marginTop: 16, padding: '9px 22px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', color: 'white' }}>Cerrar</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '12px 14px', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#aaa' }}>Puntuación global</span>
                <span style={{ fontWeight: 800, color: pctColor(pct) }}>{pct}% ({totalAc}/{totalInt})</span>
              </div>
              {porTipo.length > 0 && (
                <div style={{ marginTop: 6, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
                  <div style={{ color: '#aaa', marginBottom: 4 }}>Por tipo de ejercicio:</div>
                  {porTipo.map((t) => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1px 0' }}>
                      <span>{t.label}</span>
                      <span style={{ fontWeight: 700, color: pctColor(t.porcentaje) }}>{t.porcentaje}% ({t.aciertos}/{t.intentos})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Nombre y apellidos</label>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre completo" style={inp} /></div>
            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Curso</label>
              <input value={curso} onChange={(e) => setCurso(e.target.value)} placeholder="Ej: 4º ESO B" style={inp} /></div>
            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Código del profesor</label>
              <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="Ej: PROF01" maxLength={10} style={{ ...inp, letterSpacing: 2, fontWeight: 700 }} /></div>
            {error && <div style={{ color: '#e74c3c', fontSize: '0.8rem' }}>⚠ {error}</div>}
            <div style={{ display: 'flex', gap: 9, marginTop: 4 }}>
              <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', cursor: 'pointer', color: 'white' }}>Cancelar</button>
              <button onClick={enviar} disabled={enviando} style={{ flex: 2, padding: '10px', borderRadius: 10, border: 'none', background: enviando ? '#555' : 'linear-gradient(135deg,#3498db,#2980b9)', color: 'white', fontWeight: 700, cursor: enviando ? 'default' : 'pointer' }}>{enviando ? 'Enviando…' : '📤 Enviar'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Componente principal ──────────────────────────────────────────────────────
// ─── Retos por enlace (utils/retoLink.js) ─────────────────────────────────────
// El reto es una ficha única que mezcla los tipos elegidos por el profesor; se
// corrige una sola vez y se envía el resultado.
export const RUTA_POTENCIAS = '/potencias_raices';
export const TIPOS_POT = MODES.filter((m) => m.gen).map((m) => ({ id: m.id, label: m.label }));
export const DEFAULT_RETO_POT = { tipos: ['calcular', 'propiedades'], n: 4 };
export const resumenPotencias = (c) => {
  const cfg = { ...DEFAULT_RETO_POT, ...(c || {}) };
  return [...cfg.tipos.map((t) => MODES.find((m) => m.id === t)?.label).filter(Boolean), `🔢 ${cfg.n * cfg.tipos.length} ejercicios`];
};

function FichaRetoPot({ reto, isMobile, onLibre, onExit }) {
  const cfg = { ...DEFAULT_RETO_POT, ...(reto.config || {}) };
  const esCompeticion = !!(reto.compId && reto.catId);
  const [fase, setFase] = useState('intro'); // intro | ficha | fin
  const [items, setItems] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [stats, setStats] = useState({});
  const [mostrarEnvio, setMostrarEnvio] = useState(false);

  const empezar = () => {
    const lista = cfg.tipos.flatMap((t) => {
      const modo = MODES.find((m) => m.id === t);
      return modo?.gen ? modo.gen(cfg.n).map((it) => ({ ...it, id: `${t}-${it.id}`, modo: t })) : [];
    });
    setItems(lista); setAnswers({}); setResults({}); setStats({}); setFase('ficha');
  };

  const corregir = () => {
    const res = {}; const st = {};
    items.forEach((it) => {
      const ok = checkAns(it, answers[it.id] || {});
      res[it.id] = ok ? 'correct' : 'incorrect';
      const cur = st[it.modo] || { intentos: 0, aciertos: 0 };
      st[it.modo] = { intentos: cur.intentos + 1, aciertos: cur.aciertos + (ok ? 1 : 0) };
    });
    setResults(res); setStats(st); setFase('fin');
    const ok = Object.values(res).filter((r) => r === 'correct').length;
    playSound(ok / Math.max(1, items.length) >= 0.75 ? 'correct' : 'incorrect');
  };

  const aciertos = Object.values(results).filter((r) => r === 'correct').length;
  const pct = items.length ? Math.round((aciertos / items.length) * 100) : 0;

  if (fase === 'intro') return (
    <div style={{ minHeight: '100vh', background: '#eef2f5', display: 'flex', alignItems: 'center' }}>
      <PantallaReto reto={reto} nombreJuego="Potencias y Raíces" emoji="⚡" color="#0ea5e9" chips={resumenPotencias(cfg)}
        onEmpezar={empezar} onLibre={onLibre} onSalir={typeof onExit === 'function' ? onExit : undefined} />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#eef2f5', padding: isMobile ? 10 : 24, boxSizing: 'border-box', fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', background: 'white', borderRadius: 16, padding: isMobile ? 16 : 28, boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        <div style={{ color: '#0ea5e9', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 1 }}>🎯 Reto · Potencias y Raíces</div>
        <h1 style={{ color: '#0f172a', margin: '4px 0 6px', fontSize: isMobile ? '1.4rem' : '1.8rem' }}>{reto.titulo || 'Reto de potencias y raíces'}</h1>
        <p style={{ color: '#64748b', margin: '0 0 18px' }}>{fase === 'ficha' ? 'Resuelve todos los ejercicios y pulsa «Corregir y terminar». Solo se corrige una vez.' : 'Ficha corregida.'}</p>

        {fase === 'fin' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 22, padding: '14px 18px', borderRadius: 12, background: pct >= 75 ? '#ecfdf5' : '#fef2f2', border: `2px solid ${pct >= 75 ? '#10b981' : '#ef4444'}` }}>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: pct >= 75 ? '#10b981' : '#ef4444' }}>{pct}%</span>
            <div style={{ flex: 1, minWidth: 160, fontWeight: 700, color: '#0f172a' }}>{aciertos} de {items.length} correctos</div>
            <button onClick={() => setMostrarEnvio(true)} style={{ padding: '12px 22px', background: esCompeticion ? 'linear-gradient(135deg,#f39c12,#e67e22)' : 'linear-gradient(135deg,#27ae60,#2ecc71)', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}>{textoBotonEnvio(reto)}</button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, pointerEvents: fase === 'fin' ? 'none' : 'auto' }}>
          {items.map((item, i) => (
            <TarjetaEjercicio key={item.id} isMobile={isMobile}
              cardStyle={{ padding: 16, backgroundColor: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}
              rowStyle={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: isMobile ? 10 : 22 }}>
              <span style={{ fontWeight: 800, color: '#94a3b8', minWidth: 28 }}>{i + 1}.</span>
              <div style={{ flex: 1, display: 'flex', justifyContent: (isMobile || item.enun) ? 'center' : 'flex-end', color: '#1e293b' }}>{renderEnunciado(item, isMobile)}</div>
              <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#94a3b8', display: (isMobile || sinIgual(item)) ? 'none' : 'block' }}>=</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AnswerInputs item={item} u={answers[item.id] || {}} onChange={(f, v) => setAnswers((p) => ({ ...p, [item.id]: { ...(p[item.id] || {}), [f]: v } }))} isMobile={isMobile} />
                {results[item.id] === 'correct' && <span style={{ color: '#10b981', fontSize: '1.6rem', fontWeight: 'bold' }}>✓</span>}
                {results[item.id] === 'incorrect' && <span style={{ color: '#ef4444', fontSize: '1.6rem', fontWeight: 'bold' }}>✗</span>}
              </div>
            </TarjetaEjercicio>
          ))}
        </div>

        {fase === 'ficha' && (
          <div style={{ textAlign: 'center', marginTop: 22 }}>
            <button onClick={() => { if (window.confirm('¿Corregir y terminar? Ya no podrás cambiar las respuestas.')) corregir(); }}
              style={{ padding: '14px 30px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: '1.1rem', fontWeight: 'bold' }}>✅ Corregir y terminar</button>
          </div>
        )}
      </div>

      {mostrarEnvio && esCompeticion && (
        <ModalEnviarCompeticion compId={reto.compId} catId={reto.catId} puntos={aciertos}
          detalle={{ aciertos, total: items.length, porcentaje: pct }} nombreJuego="Potencias y Raíces" tituloReto={reto.titulo || ''}
          onClose={() => setMostrarEnvio(false)} />
      )}
      {mostrarEnvio && !esCompeticion && (
        <ModalEnviarProfe stats={stats} isMobile={isMobile} reto={reto.titulo || 'Reto'} onClose={() => setMostrarEnvio(false)} />
      )}
    </div>
  );
}

export default function PotenciasRaices({ onExit }) {
  const [reto, setReto] = useState(() => leerRetoUrl());
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState('theory');
  const [items, setItems] = useState([]);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [explica, setExplica] = useState(null); // clave de EXPLICACIONES o null
  const [puntuacion, setPuntuacion] = useState(null); // { aciertos, total, pct } del último Corregir
  const [stats, setStats] = useState({}); // { modoId: { intentos, aciertos } } acumulado en la sesión
  const [mostrarEnvio, setMostrarEnvio] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [competicion, setCompeticion] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 800);
    onResize(); window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // El modo dual/competición solo en escritorio; la competición vive dentro del dual
  useEffect(() => { if (isMobile) { setDualMode(false); setCompeticion(false); } }, [isMobile]);
  useEffect(() => { if (!dualMode) setCompeticion(false); }, [dualMode]);

  const modoActual = MODES.find((m) => m.id === activeTab);

  const generar = () => {
    if (modoActual?.gen) { setItems(modoActual.gen()); setAnswers({}); setResults({}); setPuntuacion(null); }
  };
  useEffect(() => { generar(); /* eslint-disable-next-line */ }, [activeTab]);

  const updateAnswer = (id, field, value) => {
    setAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), [field]: value } }));
    setResults((prev) => ({ ...prev, [id]: null }));
  };

  const checkItem = (item) => checkAns(item, answers[item.id] || {});

  const corregir = () => {
    if (items.length === 0) return;
    const res = {};
    let ok = 0;
    items.forEach((it) => { const c = checkItem(it); res[it.id] = c ? 'correct' : 'incorrect'; if (c) ok++; });
    setResults(res);
    const total = items.length;
    const pct = Math.round((ok / total) * 100);
    setPuntuacion({ aciertos: ok, total, pct });
    playSound(pct >= 75 ? 'correct' : 'incorrect');
    // Acumular estadísticas por tipo para el informe al profesor
    setStats((prev) => {
      const cur = prev[activeTab] || { intentos: 0, aciertos: 0 };
      return { ...prev, [activeTab]: { intentos: cur.intentos + total, aciertos: cur.aciertos + ok } };
    });
  };

  // Reto por enlace: ficha fija, sin menú de tipos
  if (reto) return (
    <FichaRetoPot reto={reto} isMobile={isMobile} onExit={onExit}
      onLibre={() => { limpiarRetoUrl(); setReto(null); }} />
  );

  const tabStyle = (active) => ({
    padding: '12px 16px', cursor: 'pointer', backgroundColor: active ? '#334155' : 'transparent', borderRadius: '8px',
    transition: 'all 0.2s', fontWeight: active ? 'bold' : 'normal', color: active ? '#60a5fa' : '#cbd5e1', whiteSpace: 'nowrap',
  });

  return (
    <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh', width: '100%', fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif', backgroundColor: '#eef2f5', boxSizing: 'border-box' }}>
      {/* Sidebar */}
      <div style={{ width: isMobile ? '100%' : '280px', backgroundColor: '#1e293b', color: '#f8fafc', overflowY: 'auto', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0, color: '#38bdf8' }}>⚡ Potencias y Raíces</h2>
          {typeof onExit === 'function' && (
            <button onClick={onExit} style={{ background: '#334155', border: 'none', color: 'white', padding: '7px 12px', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 12 }}>← Volver</button>
          )}
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: isMobile ? 'row' : 'column', gap: '8px', overflowX: isMobile ? 'auto' : 'visible' }}>
          {MODES.map((m, i) => (
            <React.Fragment key={m.id}>
              {!isMobile && m.grupo && m.grupo !== MODES[i - 1]?.grupo && (
                <li style={{ marginTop: 10, padding: '0 6px', fontSize: 11, fontWeight: 800, letterSpacing: 0.6, textTransform: 'uppercase', color: '#64748b' }}>{m.grupo}</li>
              )}
              <li style={tabStyle(activeTab === m.id)} onClick={() => setActiveTab(m.id)}>{m.label}</li>
            </React.Fragment>
          ))}
        </ul>

        {/* Modo dual / competición (solo escritorio) */}
        {!isMobile && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={() => { setDualMode((d) => !d); }}
              style={{ padding: '11px 12px', borderRadius: 10, border: '2px solid #22c55e', background: dualMode ? '#22c55e' : 'transparent', color: dualMode ? 'white' : '#86efac', fontWeight: 800, cursor: 'pointer', fontSize: 13 }}>
              👥 {dualMode ? 'Dual activado' : 'Modo Dual (2 jugadores)'}
            </button>
            {dualMode && (
              <button onClick={() => setCompeticion((c) => !c)}
                style={{ padding: '11px 12px', borderRadius: 10, border: '2px solid #f5576c', background: competicion ? '#f5576c' : 'transparent', color: competicion ? 'white' : '#fda4af', fontWeight: 800, cursor: 'pointer', fontSize: 13 }}>
                🪢 {competicion ? 'Competición activada' : 'Competición (tirón de cuerda)'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Contenido */}
      <div style={{ flex: 1, padding: isMobile ? '18px' : '34px', overflowY: 'auto', backgroundColor: '#ffffff', margin: isMobile ? '10px' : '18px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        {dualMode && competicion ? (
          <CompeticionPot isMobile={isMobile} onSalir={() => setCompeticion(false)} />
        ) : dualMode ? (
          <div>
            <h1 style={{ color: '#0f172a', marginBottom: '4px', fontSize: isMobile ? '1.4rem' : '1.8rem' }}>👥 Modo Dual</h1>
            <p style={{ color: '#64748b', marginBottom: 18, fontSize: '0.98rem' }}>Dos tableros independientes: cada jugador elige su propio tipo de ejercicio y avanza a su ritmo.</p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <TableroPot isMobile={isMobile} initialMode="calcular" panelLabel="🔵 Jugador 1" panelColor="#3498db" />
              <div style={{ width: 4, background: '#e2e8f0', alignSelf: 'stretch', borderRadius: 4 }} />
              <TableroPot isMobile={isMobile} initialMode="propiedades" panelLabel="🔴 Jugador 2" panelColor="#e74c3c" />
            </div>
          </div>
        ) : activeTab === 'theory' ? (
          <div>
            <h1 style={{ color: '#0f172a', marginBottom: '18px', fontSize: isMobile ? '1.6rem' : '2rem' }}>Repaso de Teoría</h1>
            <h3 style={{ color: '#3b82f6' }}>Propiedades de las potencias <span style={{ fontSize: '0.8rem', fontWeight: 400, color: '#64748b' }}>— pulsa una tarjeta para ver <b>por qué</b> 🎬</span></h3>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? '220px' : '300px'}, 1fr))`, gap: '16px', marginBottom: 28 }}>
              {TEORIA_POTENCIAS.map((t, i) => {
                const tieneExpl = !!EXPLICACIONES[t.k];
                return (
                  <div key={i} onClick={() => tieneExpl && setExplica(t.k)}
                    style={{ position: 'relative', padding: '18px', backgroundColor: '#f8fafc', borderLeft: '5px solid #3b82f6', borderRadius: '0 12px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: tieneExpl ? 'pointer' : 'default', transition: 'transform 0.12s, box-shadow 0.12s' }}
                    onMouseEnter={(e) => { if (tieneExpl) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(59,130,246,0.18)'; } }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                    {renderMath(t.f, isMobile)}
                    {tieneExpl && (
                      <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '0.68rem', fontWeight: 700, color: '#3b82f6', background: '#e0edff', borderRadius: 20, padding: '2px 8px' }}>🎬 ¿Por qué?</span>
                    )}
                  </div>
                );
              })}
            </div>
            <h3 style={{ color: '#10b981' }}>Propiedades de las raíces <span style={{ fontSize: '0.8rem', fontWeight: 400, color: '#64748b' }}>— pulsa una tarjeta para ver <b>por qué</b> 🎬</span></h3>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? '220px' : '300px'}, 1fr))`, gap: '16px' }}>
              {TEORIA_RAICES.map((t, i) => {
                const tieneExpl = !!EXPLICACIONES[t.k];
                return (
                  <div key={i} onClick={() => tieneExpl && setExplica(t.k)}
                    style={{ position: 'relative', padding: '18px', backgroundColor: '#f0fdf4', borderLeft: '5px solid #10b981', borderRadius: '0 12px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: tieneExpl ? 'pointer' : 'default', transition: 'transform 0.12s, box-shadow 0.12s' }}
                    onMouseEnter={(e) => { if (tieneExpl) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(16,185,129,0.18)'; } }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                    {renderMath(t.f, isMobile)}
                    {tieneExpl && (
                      <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '0.68rem', fontWeight: 700, color: '#10b981', background: '#d1fae5', borderRadius: 20, padding: '2px 8px' }}>🎬 ¿Por qué?</span>
                    )}
                  </div>
                );
              })}
            </div>
            <h3 style={{ color: '#8b5cf6', marginTop: 28 }}>Notación científica <span style={{ fontSize: '0.8rem', fontWeight: 400, color: '#64748b' }}>— pulsa una tarjeta para ver <b>por qué</b> 🎬</span></h3>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? '220px' : '300px'}, 1fr))`, gap: '16px' }}>
              {TEORIA_CIENTIFICA.map((t, i) => (
                <div key={i} onClick={() => setExplica(t.k)}
                  style={{ position: 'relative', padding: '18px', backgroundColor: '#f5f3ff', borderLeft: '5px solid #8b5cf6', borderRadius: '0 12px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.12s, box-shadow 0.12s' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(139,92,246,0.18)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                  {renderMath(t.f, isMobile)}
                  <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '0.68rem', fontWeight: 700, color: '#8b5cf6', background: '#ede9fe', borderRadius: 20, padding: '2px 8px' }}>🎬 ¿Por qué?</span>
                </div>
              ))}
            </div>
            <h3 style={{ color: '#d97706', marginTop: 28 }}>Logaritmos <span style={{ fontSize: '0.8rem', fontWeight: 400, color: '#64748b' }}>— el logaritmo es un exponente; pulsa una tarjeta para ver <b>por qué</b> 🎬</span></h3>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? '220px' : '300px'}, 1fr))`, gap: '16px' }}>
              {TEORIA_LOGARITMOS.map((t, i) => (
                <div key={i} onClick={() => setExplica(t.k)}
                  style={{ position: 'relative', padding: '22px 18px 18px', backgroundColor: '#fffbeb', borderLeft: '5px solid #d97706', borderRadius: '0 12px 12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'transform 0.12s, box-shadow 0.12s', overflowX: 'auto' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(217,119,6,0.18)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                  {renderMath(t.f, isMobile)}
                  <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '0.68rem', fontWeight: 700, color: '#d97706', background: '#fef3c7', borderRadius: 20, padding: '2px 8px' }}>🎬 ¿Por qué?</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h1 style={{ color: '#0f172a', marginBottom: '6px', fontSize: isMobile ? '1.4rem' : '1.8rem' }}>{modoActual.label}</h1>
            <p style={{ color: '#64748b', marginBottom: '18px', fontSize: isMobile ? '0.95rem' : '1.05rem' }}>{modoActual.desc}</p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18, alignItems: 'center' }}>
              <button onClick={corregir} style={{ padding: '12px 22px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1.05rem', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(16,185,129,0.2)' }}>✅ Corregir</button>
              <button onClick={generar} style={{ padding: '12px 22px', backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1.05rem', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(99,102,241,0.2)' }}>🎲 Generar nuevos</button>
              <button onClick={() => setMostrarEnvio(true)} style={{ padding: '12px 22px', background: 'linear-gradient(135deg,#f1c40f,#e67e22)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1.05rem', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(230,126,34,0.25)' }}>📤 Enviar al profesor</button>
            </div>

            {puntuacion && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 22, padding: '14px 18px', borderRadius: 12,
                background: puntuacion.pct >= 75 ? '#ecfdf5' : '#fef2f2', border: `2px solid ${puntuacion.pct >= 75 ? '#10b981' : '#ef4444'}` }}>
                <span style={{ fontSize: '2rem', fontWeight: 900, color: puntuacion.pct >= 75 ? '#10b981' : '#ef4444' }}>{puntuacion.pct}%</span>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{puntuacion.aciertos} de {puntuacion.total} correctos</div>
                  <div style={{ fontSize: '0.85rem', color: puntuacion.pct >= 75 ? '#059669' : '#dc2626', fontWeight: 600 }}>
                    {puntuacion.pct >= 75 ? '🎉 ¡Muy bien! Has superado el 75%.' : '💪 Aún no llegas al 75%. ¡Inténtalo de nuevo!'}
                  </div>
                  <div style={{ marginTop: 6, height: 8, background: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${puntuacion.pct}%`, background: puntuacion.pct >= 75 ? '#10b981' : '#ef4444', transition: 'width 0.4s' }} />
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
              {items.map((item) => (
                <TarjetaEjercicio key={item.id} isMobile={isMobile}
                  cardStyle={{ padding: '18px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', width: '100%', boxSizing: 'border-box' }}
                  rowStyle={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: isMobile ? '10px' : '24px' }}>
                  <div style={{ flex: 1, display: 'flex', justifyContent: (isMobile || item.enun) ? 'center' : 'flex-end', color: '#1e293b', width: '100%' }}>
                    {renderEnunciado(item, isMobile)}
                  </div>
                  <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#94a3b8', display: (isMobile || sinIgual(item)) ? 'none' : 'block' }}>=</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AnswerInputs item={item} u={answers[item.id] || {}} onChange={(f, v) => updateAnswer(item.id, f, v)} isMobile={isMobile} />
                    {results[item.id] === 'correct' && <span style={{ color: '#10b981', fontSize: '1.6rem', fontWeight: 'bold' }}>✓</span>}
                    {results[item.id] === 'incorrect' && <span style={{ color: '#ef4444', fontSize: '1.6rem', fontWeight: 'bold' }}>✗</span>}
                  </div>
                </TarjetaEjercicio>
              ))}
            </div>
          </div>
        )}
      </div>

      {explica && EXPLICACIONES[explica] && (
        <ExplicaModal data={EXPLICACIONES[explica]} isMobile={isMobile} onClose={() => setExplica(null)} />
      )}
      {mostrarEnvio && (
        <ModalEnviarProfe stats={stats} isMobile={isMobile} onClose={() => setMostrarEnvio(false)} />
      )}
    </div>
  );
}
