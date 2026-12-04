// Lógica común de los modos con cubos de Vistas Diédricas.
// Coordenadas de la figura: x = ancho (→), y = profundidad (y=0 es el FRENTE), z = altura.
// Una figura es un objeto { "x,y,z": color }.
// Las vistas siguen el SISTEMA EUROPEO: planta debajo del alzado (frente abajo),
// perfil izquierdo a la derecha del alzado (visto desde la izquierda: el frente queda a la derecha).

export const COLORES = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f8fafc'];
export const COLOR_BASE = COLORES[0];

export const clave = (x, y, z) => `${x},${y},${z}`;
export const parsear = (k) => k.split(',').map(Number);

export function desdeLista(lista, color = COLOR_BASE) {
  const o = {};
  for (const [x, y, z] of lista) o[clave(x, y, z)] = color;
  return o;
}

export function cajaDe(cubos) {
  const ks = Object.keys(cubos);
  if (!ks.length) return null;
  let mx = Infinity, my = Infinity, mz = Infinity, Mx = -Infinity, My = -Infinity, Mz = -Infinity;
  for (const k of ks) {
    const [x, y, z] = parsear(k);
    mx = Math.min(mx, x); my = Math.min(my, y); mz = Math.min(mz, z);
    Mx = Math.max(Mx, x); My = Math.max(My, y); Mz = Math.max(Mz, z);
  }
  return { mx, my, mz, W: Mx - mx + 1, D: My - my + 1, H: Mz - mz + 1 };
}

// Lleva la figura a la esquina (min x = min y = min z = 0)
export function normalizar(cubos) {
  const c = cajaDe(cubos);
  if (!c) return {};
  const o = {};
  for (const [k, col] of Object.entries(cubos)) {
    const [x, y, z] = parsear(k);
    o[clave(x - c.mx, y - c.my, z - c.mz)] = col;
  }
  return o;
}

// Centra la figura en una base de N×N (para cargarla en el constructor)
export function centrarEnBase(cubos, N) {
  const n = normalizar(cubos);
  const c = cajaDe(n);
  if (!c) return {};
  const ox = Math.max(0, Math.floor((N - c.W) / 2));
  const oy = Math.max(0, Math.floor((N - c.D) / 2));
  const o = {};
  for (const [k, col] of Object.entries(n)) {
    const [x, y, z] = parsear(k);
    o[clave(x + ox, y + oy, z)] = col;
  }
  return o;
}

/**
 * Proyecciones de una figura sobre cuadrículas de S×S.
 * Devuelve { alzado, planta, perfil } como Set de "fila,col" (fila 0 = arriba).
 * Colocación por defecto: abajo a la izquierda (el suelo en la última fila).
 */
export function proyecciones(cubos, S, perfilLado = 'izq') {
  const n = normalizar(cubos);
  const c = cajaDe(n);
  const res = { alzado: new Set(), planta: new Set(), perfil: new Set() };
  if (!c) return res;
  for (const k of Object.keys(n)) {
    const [x, y, z] = parsear(k);
    res.alzado.add(`${S - 1 - z},${x}`);
    res.planta.add(`${S - 1 - y},${x}`);
    const col = perfilLado === 'izq' ? c.D - 1 - y : y;
    res.perfil.add(`${S - 1 - z},${col}`);
  }
  return res;
}

// Recorta un conjunto de celdas a su caja: sirve para comparar formas sin importar dónde se dibujen
export function recortar(celdas) {
  const arr = [...celdas].map(parsear);
  if (!arr.length) return '';
  const mr = Math.min(...arr.map(a => a[0]));
  const mc = Math.min(...arr.map(a => a[1]));
  return arr.map(([r, c]) => `${r - mr},${c - mc}`).sort().join('|');
}

export const mismaForma = (a, b) => recortar(a) === recortar(b);

/**
 * Para dar pistas celda a celda: coloca la solución alineada con lo dibujado
 * (por la esquina inferior izquierda de lo dibujado) y devuelve qué sobra y qué falta.
 */
export function diferencias(dibujo, solucion) {
  const d = [...dibujo].map(parsear);
  const s = [...solucion].map(parsear);
  if (!s.length) return { sobran: new Set(dibujo), faltan: new Set() };
  let dr = 0, dc = 0;
  if (d.length) {
    dr = Math.max(...d.map(a => a[0])) - Math.max(...s.map(a => a[0]));
    dc = Math.min(...d.map(a => a[1])) - Math.min(...s.map(a => a[1]));
  }
  const sol = new Set(s.map(([r, c]) => `${r + dr},${c + dc}`));
  const sobran = new Set([...dibujo].filter(k => !sol.has(k)));
  const faltan = new Set([...sol].filter(k => !dibujo.has(k)));
  return { sobran, faltan };
}

// Compara dos figuras por sus tres vistas (dos figuras distintas pueden tener las mismas vistas: es válido)
export function mismasVistas(a, b, perfilLado = 'izq') {
  const S = 12;
  const pa = proyecciones(a, S, perfilLado), pb = proyecciones(b, S, perfilLado);
  return {
    alzado: mismaForma(pa.alzado, pb.alzado),
    planta: mismaForma(pa.planta, pb.planta),
    perfil: mismaForma(pa.perfil, pb.perfil),
  };
}

// Tamaño de cuadrícula adecuado para las vistas de una figura
export function tamCuadricula(cubos) {
  const c = cajaDe(cubos);
  if (!c) return 4;
  return Math.min(7, Math.max(4, c.W, c.D, c.H));
}

// ─── Perspectiva (isométrica) para miniaturas SVG y fichas PDF ───────────────
// Se mira desde delante-izquierda-arriba (perfil izq.) o delante-derecha-arriba (perfil dcho.).
// Devuelve las caras visibles ya ordenadas de atrás hacia delante, con Y hacia ARRIBA.
const R2 = Math.SQRT2, R6 = Math.sqrt(6);
export function proyectarIso([x, y, z], lado = 'izq') {
  return lado === 'izq'
    ? [(x - y) / R2, (x + y + 2 * z) / R6]
    : [(x + y) / R2, (-x + y + 2 * z) / R6];
}

export function carasIso(cubos, lado = 'izq') {
  const n = normalizar(cubos);
  const lista = Object.entries(n).map(([k, color]) => [...parsear(k), color]);
  const lleno = (x, y, z) => !!n[clave(x, y, z)];
  const prof = lado === 'izq' ? ([x, y, z]) => x + y - z : ([x, y, z]) => -x + y - z;
  lista.sort((a, b) => prof(b) - prof(a));
  const caras = [];
  for (const [x, y, z, color] of lista) {
    const P = (pts) => pts.map(p => proyectarIso(p, lado));
    if (!lleno(x, y, z + 1)) caras.push({ tipo: 'arriba', color, pts: P([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]]) });
    if (!lleno(x, y - 1, z)) caras.push({ tipo: 'frente', color, pts: P([[x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1]]) });
    if (lado === 'izq' && !lleno(x - 1, y, z)) caras.push({ tipo: 'lado', color, pts: P([[x, y, z], [x, y + 1, z], [x, y + 1, z + 1], [x, y, z + 1]]) });
    if (lado === 'der' && !lleno(x + 1, y, z)) caras.push({ tipo: 'lado', color, pts: P([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]]) });
  }
  return caras;
}

// ─── Figuras aleatorias (pilas de cubos sobre una base) ──────────────────────
const CFG_DIF = {
  1: { base: 3, alto: 2, min: 3, max: 5 },
  2: { base: 3, alto: 3, min: 5, max: 7 },
  3: { base: 4, alto: 3, min: 6, max: 9 },
  4: { base: 4, alto: 4, min: 8, max: 12 },
};
export function figuraAleatoria(dif = 2, rnd = Math.random) {
  const c = CFG_DIF[dif] || CFG_DIF[2];
  const total = c.min + Math.floor(rnd() * (c.max - c.min + 1));
  const celdas = [[Math.floor(rnd() * c.base), Math.floor(rnd() * c.base)]];
  const hay = new Set([celdas[0].join(',')]);
  let guarda = 0;
  while (celdas.length < total && guarda++ < 500) {
    const [r, q] = celdas[Math.floor(rnd() * celdas.length)];
    const [dr, dq] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)];
    const nr = r + dr, nq = q + dq;
    if (nr < 0 || nq < 0 || nr >= c.base || nq >= c.base || hay.has(`${nr},${nq}`)) continue;
    hay.add(`${nr},${nq}`); celdas.push([nr, nq]);
  }
  const alturas = celdas.map(() => 1 + Math.floor(rnd() * c.alto));
  if (dif >= 2) alturas[Math.floor(rnd() * alturas.length)] = c.alto;
  const o = {};
  celdas.forEach(([x, y], i) => { for (let z = 0; z < alturas[i]; z++) o[clave(x, y, z)] = COLOR_BASE; });
  return normalizar(o);
}

// ─── Cubos ocultos en la perspectiva ─────────────────────────────────────────
// Un cubo está oculto si ningún punto de sus caras visibles llega al observador sin
// atravesar otro cubo (se lanza un rayo hacia el observador desde varios puntos de cada cara).
// Devuelve la lista de claves de los cubos ocultos.
export function listaOcultos(cubos, lado = 'izq') {
  const n = normalizar(cubos);
  const lleno = (x, y, z) => !!n[clave(x, y, z)];
  const dir = lado === 'izq' ? [-1, -1, 1] : [1, -1, 1]; // hacia el observador
  const caras = lado === 'izq'
    ? [[2, 1], [1, 0], [0, 0]]   // [eje, valor en la cara]: arriba (z+1), frente (y), izquierda (x)
    : [[2, 1], [1, 0], [0, 1]];  // arriba, frente, derecha (x+1)
  const muestras = [[0.5, 0.5], [0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]];
  const ocultos = [];
  for (const k of Object.keys(n)) {
    const p = parsear(k);
    let visto = false;
    for (const [eje, v] of caras) {
      const otros = [0, 1, 2].filter(e => e !== eje);
      for (const [a, b] of muestras) {
        const q = [0, 0, 0];
        q[eje] = p[eje] + v; q[otros[0]] = p[otros[0]] + a; q[otros[1]] = p[otros[1]] + b;
        let libre = true;
        for (let t = 0.02; t < 12; t += 0.05) {
          const x = Math.floor(q[0] + dir[0] * t), y = Math.floor(q[1] + dir[1] * t), z = Math.floor(q[2] + dir[2] * t);
          if (z > 8) break;
          if ((x !== p[0] || y !== p[1] || z !== p[2]) && lleno(x, y, z)) { libre = false; break; }
        }
        if (libre) { visto = true; break; }
      }
      if (visto) break;
    }
    if (!visto) ocultos.push(k);
  }
  return ocultos;
}

// Cubos ocultos que IMPORTAN: si se quitaran, cambiaría alguna de las tres vistas
// (los que no cambian nada, como los de la base tapados, no impiden resolver el ejercicio).
export function cubosOcultos(cubos, lado = 'izq') {
  const n = normalizar(cubos);
  const S = 12, base = proyecciones(n, S);
  return listaOcultos(n, lado).filter(k => {
    const sin = { ...n }; delete sin[k];
    const p = proyecciones(sin, S);
    return !(mismaForma(p.alzado, base.alzado) && mismaForma(p.planta, base.planta) && mismaForma(p.perfil, base.perfil));
  }).length;
}

// Lado desde el que dibujar la perspectiva para que se vea el mayor número de cubos
export function mejorLado(cubos, preferido = 'izq') {
  const otro = preferido === 'izq' ? 'der' : 'izq';
  return cubosOcultos(cubos, otro) < cubosOcultos(cubos, preferido) ? otro : preferido;
}

// Figura aleatoria en la que no queda ningún cubo oculto (desde algún lado)
export function figuraAleatoriaVisible(dif = 2, rnd = Math.random) {
  let f = figuraAleatoria(dif, rnd);
  for (let i = 0; i < 60; i++) {
    if (cubosOcultos(f, 'izq') === 0 || cubosOcultos(f, 'der') === 0) return f;
    f = figuraAleatoria(dif, rnd);
  }
  return f;
}

// ─── Punto de vista de la perspectiva ────────────────────────────────────────
// lado: desde la izquierda o la derecha · atras: desde detrás (la figura girada 180°).
// Las flechas A (alzado) y P (perfil) siguen señalando el frente y el lado reales.
export const VISTAS_ISO = [
  { lado: 'izq', atras: false, nombre: 'delante-izquierda' },
  { lado: 'der', atras: false, nombre: 'delante-derecha' },
  { lado: 'der', atras: true, nombre: 'detrás-derecha' },
  { lado: 'izq', atras: true, nombre: 'detrás-izquierda' },
];

export function girar180(cubos) {
  const n = normalizar(cubos), c = cajaDe(n);
  if (!c) return {};
  const o = {};
  for (const [k, col] of Object.entries(n)) {
    const [x, y, z] = parsear(k);
    o[clave(c.W - 1 - x, c.D - 1 - y, z)] = col;
  }
  return o;
}

const ocultosDesde = (n, v) => cubosOcultos(v.atras ? girar180(n) : n, v.lado);

// Índice en VISTAS_ISO del punto de vista con menos cubos ocultos (prefiere ver de frente el perfil pedido)
export function mejorVista(cubos, perfilLado = 'izq') {
  const n = normalizar(cubos);
  const orden = perfilLado === 'izq' ? [0, 1, 3, 2] : [1, 0, 2, 3];
  let mejor = orden[0], min = Infinity;
  for (const i of orden) {
    const o = ocultosDesde(n, VISTAS_ISO[i]);
    if (o < min) { min = o; mejor = i; }
    if (o === 0) break;
  }
  return mejor;
}

/**
 * Caras visibles y flechas A / P para dibujar la perspectiva desde VISTAS_ISO[vistaIdx].
 * Coordenadas 2D con Y hacia ARRIBA. Las flechas van de `a` (cola, donde va la letra) a `b` (punta).
 */
export function dibujoIso(cubos, vistaIdx = 0, perfilLado = 'izq') {
  const n = normalizar(cubos), c = cajaDe(n);
  if (!c) return { caras: [], flechas: [], suelo: [] };
  const v = VISTAS_ISO[vistaIdx] || VISTAS_ISO[0];
  const caras = carasIso(v.atras ? girar180(n) : n, v.lado);
  const T = ([x, y, z]) => proyectarIso(v.atras ? [c.W - x, c.D - y, z] : [x, y, z], v.lado);
  const L = 2.4, cerca = 0.25, h = 0.5;
  const flechas = [
    { t: 'A', a: T([c.W / 2, -L, h]), b: T([c.W / 2, -cerca, h]) },
    perfilLado === 'izq'
      ? { t: 'P', a: T([-L, c.D / 2, h]), b: T([-cerca, c.D / 2, h]) }
      : { t: 'P', a: T([c.W + L, c.D / 2, h]), b: T([c.W + cerca, c.D / 2, h]) },
  ];
  const suelo = [];
  for (let i = 0; i <= c.W; i++) suelo.push([T([i, 0, 0]), T([i, c.D, 0])]);
  for (let j = 0; j <= c.D; j++) suelo.push([T([0, j, 0]), T([c.W, j, 0])]);
  return { caras, flechas, suelo };
}
