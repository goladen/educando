// Tarjetas de respuesta de PiKT (tipo Plickers): cada alumno tiene una tarjeta
// con un marcador ArUco 4×4 y las letras A-D en los cuatro bordes. Levanta la
// tarjeta con su letra ARRIBA y la cámara lee el número (quién es) y el giro (qué
// responde). Todo se procesa en el navegador: ninguna imagen sale del equipo.
//
// Orden de las letras en la tarjeta impresa: A arriba, B derecha, C abajo, D izquierda.
import { AR } from './arucoVendor.js';

export const LETRAS_TARJETA = ['A', 'B', 'C', 'D'];
/** Máximo de tarjetas distintas (códigos del diccionario). */
export const MAX_TARJETAS = 64;
const DICCIONARIO = 'PIKT_4X4_64';

// ── Tarjetas de NÚMEROS (0-99): dos pentágonos a doble cara por alumno ──
// Pentágono de las UNIDADES: una cara 0-4 y la otra 5-9. Pentágono de las DECENAS: 0-40 y 50-90.
// Cada cara lleva su propio código (diccionario PIKT_4X4_NUM): código = (alumno-1)*4 + cara, con
//   cara 0 = unidades 0-4 · 1 = unidades 5-9 · 2 = decenas 0-40 · 3 = decenas 50-90.
// El valor elegido es el que queda ARRIBA: cada 72° de giro se pasa al siguiente (en sentido horario
// en la tarjeta impresa: 0 arriba, 1 arriba a la derecha…).
const DICCIONARIO_NUM = 'PIKT_4X4_NUM';
/** Máximo de alumnos con tarjetas de números (4 códigos cada uno). */
export const MAX_JUGADORES_NUM = 40;

const diccionarios = {};
const dic = (nombre = DICCIONARIO) => (diccionarios[nombre] ||= new AR.Dictionary(nombre));

/** Cuadrícula 4×4 (1 = blanco) del código de una cara de números: jugador 1…40, cara 0…3. */
export function bitsNumero(jugador, cara) {
  const code = dic(DICCIONARIO_NUM).codeList[(jugador - 1) * 4 + cara];
  if (!code) return null;
  return Array.from({ length: 4 }, (_, y) => Array.from({ length: 4 }, (_, x) => code[y * 4 + x] === '1'));
}

/** Posición del pentágono (0-4) según el giro del código, como letraDeEsquinas pero cada 72°. */
export function giroPentagono(c) {
  const ang = (Math.atan2(c[1].y - c[0].y, c[1].x - c[0].x) * 180) / Math.PI;
  const giro = ((Math.round(-ang / 72) % 5) + 5) % 5;
  const resto = (((ang % 72) + 72) % 72);
  const desvio = Math.min(resto, 72 - resto);
  // A medio camino entre dos números (36°) no se fía; hasta 26° se acepta
  return { giro, angulo: ang, dudosa: desvio > 26 };
}

/** Respuesta de números en dos caracteres «decenas+unidades» ('_' = no leída): '47', '_7', '4_'. */
export const esCodigoNumero = (c) => typeof c === 'string' && /^[0-9_]{2}$/.test(c) && c !== '__';
/** Su valor: '47' → 47 · '_7' (solo unidades) → 7 · '4_' (solo decenas) → 40 · nada → null. */
export function valorNumero(c) {
  return esCodigoNumero(c) ? (Number(c[0]) || 0) * 10 + (Number(c[1]) || 0) : null;
}

/** Cuadrícula 4×4 de bits (1 = blanco) del marcador de la tarjeta n (1…64). */
export function bitsTarjeta(n) {
  const code = dic(DICCIONARIO).codeList[n - 1];
  if (!code) return null;
  return Array.from({ length: 4 }, (_, y) => Array.from({ length: 4 }, (_, x) => code[y * 4 + x] === '1'));
}

/**
 * Letra según el giro: se mira hacia dónde apunta el borde superior del marcador
 * (esquina 0 → esquina 1). Derecho = A; girado para que el borde derecho quede
 * arriba = B; boca abajo = C; borde izquierdo arriba = D.
 */
export function letraDeEsquinas(c) {
  const ang = (Math.atan2(c[1].y - c[0].y, c[1].x - c[0].x) * 180) / Math.PI;
  const giro = ((Math.round(-ang / 90) % 4) + 4) % 4;
  // Distancia al múltiplo de 90° más cercano: si la tarjeta va muy inclinada (cerca de 45°,
  // justo entre dos letras) no se fía. Hasta 38° se acepta (se sujeta torcida con frecuencia).
  const resto = (((ang % 90) + 90) % 90);
  const desvio = Math.min(resto, 90 - resto);
  return { letra: LETRAS_TARJETA[giro], angulo: ang, dudosa: desvio > 38 };
}

/**
 * Crea un detector. `detectar({width, height, data})` (RGBA, p. ej. ImageData) →
 * [{ tarjeta, letra, dudosa, centro:{x,y}, esquinas, lado }]
 * Solo devuelve tarjetas de 1 a `maxTarjeta`.
 */
export function crearDetector({ maxTarjeta = MAX_TARJETAS, tipo = 'letras', maxErrores = tipo === 'numeros' ? 0 : 1 } = {}) {
  const numeros = tipo === 'numeros';
  // maxHammingDistance: el detector acepta distancia < valor → 2 = corrige 1 bit.
  const det = new AR.Detector({ dictionaryName: numeros ? DICCIONARIO_NUM : DICCIONARIO, maxHammingDistance: maxErrores + 1 });
  return {
    detectar(imagen) {
      const marcas = det.detect(imagen);
      const vistas = new Map();
      if (numeros) {
        // → { tarjeta: alumno, clave: '7u' | '7d', cifra: 'u' | 'd', digito 0-9, letra: texto del valor, … }
        for (const m of marcas) {
          const tarjeta = Math.floor(m.id / 4) + 1;
          if (tarjeta > maxTarjeta) continue;
          const cara = m.id % 4;
          const cifra = cara < 2 ? 'u' : 'd';
          const c = m.corners;
          const centro = { x: (c[0].x + c[1].x + c[2].x + c[3].x) / 4, y: (c[0].y + c[1].y + c[2].y + c[3].y) / 4 };
          const lado = Math.hypot(c[1].x - c[0].x, c[1].y - c[0].y);
          const { giro, dudosa } = giroPentagono(c);
          const digito = (cara % 2) * 5 + giro;
          const clave = `${tarjeta}${cifra}`;
          const prev = vistas.get(clave);
          if (!prev || lado > prev.lado) vistas.set(clave, { tarjeta, clave, cifra, digito, letra: String(cifra === 'd' ? digito * 10 : digito), dudosa, centro, esquinas: c.map((p) => ({ x: p.x, y: p.y })), lado, errores: m.hammingDistance });
        }
        return [...vistas.values()];
      }
      for (const m of marcas) {
        const tarjeta = m.id + 1;
        if (tarjeta > maxTarjeta) continue;
        const c = m.corners;
        const centro = { x: (c[0].x + c[1].x + c[2].x + c[3].x) / 4, y: (c[0].y + c[1].y + c[2].y + c[3].y) / 4 };
        const lado = Math.hypot(c[1].x - c[0].x, c[1].y - c[0].y);
        const { letra, dudosa } = letraDeEsquinas(c);
        const prev = vistas.get(tarjeta);
        // Si la misma tarjeta sale dos veces (reflejo, falso positivo), vale la más grande
        if (!prev || lado > prev.lado) vistas.set(tarjeta, { tarjeta, letra, dudosa, centro, esquinas: c.map((p) => ({ x: p.x, y: p.y })), lado, errores: m.hammingDistance });
      }
      return [...vistas.values()];
    },
  };
}

/**
 * Filtro temporal: una lectura cuenta cuando la misma tarjeta se ve con la misma
 * letra en `necesarias` fotogramas seguidos (evita lecturas al vuelo mientras el
 * alumno gira la tarjeta). Devuelve las lecturas que se acaban de confirmar.
 */
export function crearEstabilizador(necesarias = 3) {
  // Clave: la tarjeta (letras) o «alumno + cifra» (números: cada pentágono va por su lado)
  const racha = new Map(); // clave → { letra, n }
  const confirmar = (d) => (d.clave ? { tarjeta: d.tarjeta, letra: d.letra, clave: d.clave, cifra: d.cifra, digito: d.digito } : { tarjeta: d.tarjeta, letra: d.letra });
  return {
    actualizar(detecciones) {
      const confirmadas = [];
      const vistas = new Set();
      for (const d of detecciones) {
        if (d.dudosa) continue;
        const k = d.clave || d.tarjeta;
        vistas.add(k);
        const r = racha.get(k);
        if (r && r.letra === d.letra) {
          r.n++;
          if (r.n === necesarias) confirmadas.push(confirmar(d));
        } else {
          racha.set(k, { letra: d.letra, n: 1 });
          if (necesarias <= 1) confirmadas.push(confirmar(d));
        }
      }
      // Una tarjeta que deja de verse un rato pierde la racha (se borra al 2.º fotograma sin verla)
      for (const [t, r] of racha) {
        if (vistas.has(t)) r.fuera = 0;
        else if ((r.fuera = (r.fuera || 0) + 1) > 2) racha.delete(t);
      }
      return confirmadas;
    },
    reiniciar() { racha.clear(); },
  };
}

/**
 * Junta los dos pentágonos de cada alumno. Cada cifra se confirma por separado y se recuerda
 * aunque la cámara deje de ver al alumno; pero si uno de los pentágonos se sigue viendo y el
 * otro no durante `olvidoMs`, es que lo ha bajado: esa cifra deja de contar.
 * actualizar(detecciones) → [{ tarjeta, letra: '47' | '_7' | '4_' }] que acaban de cambiar.
 */
export function crearLectorNumeros({ necesarias = 3, olvidoMs = 2500, reloj = () => performance.now() } = {}) {
  const estab = crearEstabilizador(necesarias);
  const alumnos = new Map(); // tarjeta → { d, u, sinVer: { d, u } (ms viendo solo el otro) }
  let antes = null;
  return {
    actualizar(detecciones) {
      const ahora = reloj();
      const dt = antes === null ? 0 : Math.min(500, ahora - antes);
      antes = ahora;
      const cambios = new Set();
      for (const c of estab.actualizar(detecciones)) {
        const a = alumnos.get(c.tarjeta) || { d: '_', u: '_', sinVer: { d: 0, u: 0 } };
        if (a[c.cifra] !== String(c.digito)) { a[c.cifra] = String(c.digito); cambios.add(c.tarjeta); }
        alumnos.set(c.tarjeta, a);
      }
      const vistas = new Set(detecciones.map((x) => x.clave)); // también las inclinadas: están levantadas
      for (const [t, a] of alumnos) {
        const ve = { d: vistas.has(`${t}d`), u: vistas.has(`${t}u`) };
        for (const [cifra, otra] of [['d', 'u'], ['u', 'd']]) {
          if (ve[cifra]) { a.sinVer[cifra] = 0; continue; }
          if (!ve[otra] || a[cifra] === '_' || a[otra] === '_') continue;
          a.sinVer[cifra] += dt;
          if (a.sinVer[cifra] >= olvidoMs) { a[cifra] = '_'; a.sinVer[cifra] = 0; cambios.add(t); }
        }
      }
      return [...cambios].map((t) => ({ tarjeta: t, letra: alumnos.get(t).d + alumnos.get(t).u })).filter((x) => x.letra !== '__');
    },
    reiniciar() { estab.reiniciar(); alumnos.clear(); antes = null; },
  };
}
