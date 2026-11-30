// 🔢 Tarjetas de NÚMEROS (0-99) para PiLive con tarjetas: cada alumno tiene dos pentágonos
// a doble cara, uno para las UNIDADES (0-4 / 5-9) y otro para las DECENAS (0-40 / 50-90).
// Levanta el pentágono con el valor elegido ARRIBA (en el lado plano de arriba) y la cámara
// lee el código del centro: qué alumno, qué cara y cuánto está girado (cada 72°, un valor).
// Si solo se lee el de las unidades, la respuesta es 0-9; si solo el de las decenas, 0, 10… 90.
//
// Se dibujan en un <canvas> (vista previa y PDF): girar textos y polígonos es directo.
import { bitsNumero, MAX_JUGADORES_NUM } from './detectorTarjetas.js';

export { MAX_JUGADORES_NUM };

const RAD = Math.PI / 180;
const COS36 = Math.cos(36 * RAD);

/** Valores escritos en cada cara (cara = 0 unidades 0-4 · 1 unidades 5-9 · 2 decenas 0-40 · 3 decenas 50-90). */
export const ETIQUETAS_NUM = [
  ['0', '1', '2', '3', '4'],
  ['5', '6', '7', '8', '9'],
  ['0', '10', '20', '30', '40'],
  ['50', '60', '70', '80', '90'],
];
const NOMBRE_CARA = ['UNIDADES', 'UNIDADES', 'DECENAS', 'DECENAS'];

// Impresión: 'doble' = por las dos caras del folio (un solo recorte) · 'una' = a una cara (doblar o pegar)
export const TAMANOS_NUM = {
  doble: {
    pequena: { nombre: 'Pequeñas · 3 alumnos por folio · cerca de la cámara', folios: (n) => Math.ceil(n / 3) },
    normal: { nombre: 'Normales · 1 alumno por folio (recomendado) · aula normal', folios: (n) => n },
    grande: { nombre: 'Grandes · 1 pentágono por folio (2 folios por alumno) · aula grande', folios: (n) => 2 * n },
  },
  una: {
    pequena: { nombre: 'Pequeñas · 1 alumno por folio (sus dos pentágonos) · cerca de la cámara', folios: (n) => n },
    normal: { nombre: 'Normales · 1 pentágono por folio (recomendado) · aula normal', folios: (n) => 2 * n },
    grande: { nombre: 'Grandes · 1 cara por folio (se pegan las dos caras) · aula grande', folios: (n) => 4 * n },
  },
};

/** Vértices (en mm de la página) de un pentágono de radio R girado φ grados (φ = 0: lado plano arriba). */
function vertices(cx, cy, R, phi) {
  return Array.from({ length: 5 }, (_, k) => {
    const a = (-54 + 72 * k + phi) * RAD;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  });
}

/**
 * Contenido de una cara (código + 5 valores + quién es). ctx en mm (ya escalado).
 * En la cara sin girar (φ = 0) el valor 0 va arriba y los demás siguen en sentido horario.
 */
function dibujarCara(ctx, { cx, cy, R, phi, jugador, cara, nombre }) {
  const a = R * COS36; // apotema
  const bits = bitsNumero(jugador, cara);
  if (!bits) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(phi * RAD);

  // Código: 6×6 celdas (borde negro + 4×4). 0,9 de la apotema deja sitio a los números.
  const m = 0.9 * a, c = m / 6, o = -m / 2;
  ctx.fillStyle = '#000';
  ctx.fillRect(o, o, m, m);
  ctx.fillStyle = '#fff';
  const solape = c * 0.02; // sin rayitas entre celdas blancas vecinas
  bits.forEach((fila, y) => fila.forEach((b, x) => { if (b) ctx.fillRect(o + c * (x + 1) - solape, o + c * (y + 1) - solape, c + 2 * solape, c + 2 * solape); }));

  // Valores: cada uno derecho cuando su lado queda arriba
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ETIQUETAS_NUM[cara].forEach((txt, k) => {
    ctx.save();
    ctx.rotate(72 * k * RAD);
    ctx.font = `900 ${(txt.length > 1 ? 0.22 : 0.26) * a}px Arial, Helvetica, sans-serif`;
    ctx.fillText(txt, 0, -0.83 * a);
    // 6 y 9 subrayados: al girar la tarjeta no se confunden
    if (txt === '6' || txt === '9') ctx.fillRect(-0.08 * a, -0.725 * a, 0.16 * a, 0.018 * a);
    ctx.restore();
  });

  // Quién es y qué cifra (pequeño, junto a dos vértices de arriba)
  const info = (txt, ang) => {
    ctx.save();
    ctx.rotate(ang * RAD);
    ctx.fillStyle = '#475569';
    ctx.font = `700 ${0.065 * a}px Arial, Helvetica, sans-serif`;
    ctx.fillText(txt, 0, -0.94 * a);
    ctx.restore();
  };
  info(`Nº ${jugador} · ${NOMBRE_CARA[cara].slice(0, 3)}.`, 36);
  if (nombre) info(String(nombre).slice(0, 14), -36);
  ctx.restore();
}

/** Contorno: lados de corte continuos y el lado de doblar (si lo hay) discontinuo. */
function dibujarContornos(ctx, pentagonos, grosor) {
  const lados = pentagonos.map((p) => vertices(p.cx, p.cy, p.R, p.phi)).map((v) => v.map((p, i) => [p, v[(i + 1) % 5]]));
  const medio = ([p, q]) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const compartido = (l, otros) => otros.some((o) => { const a = medio(l), b = medio(o); return Math.hypot(a.x - b.x, a.y - b.y) < 0.5; });
  ctx.save();
  ctx.lineWidth = grosor;
  ctx.strokeStyle = '#94a3b8';
  const doblar = [];
  lados.forEach((ls, i) => {
    const otros = lados.filter((_, j) => j !== i).flat();
    ls.forEach((l) => {
      if (compartido(l, otros)) { if (i === 0) doblar.push(l); return; }
      ctx.beginPath(); ctx.moveTo(l[0].x, l[0].y); ctx.lineTo(l[1].x, l[1].y); ctx.stroke();
    });
  });
  ctx.setLineDash([grosor * 8, grosor * 6]);
  ctx.strokeStyle = '#64748b';
  doblar.forEach((l) => { ctx.beginPath(); ctx.moveTo(l[0].x, l[0].y); ctx.lineTo(l[1].x, l[1].y); ctx.stroke(); });
  ctx.restore();
}

/** Pareja doblable: la cara «delante» y la de «detrás» comparten un lado (vertical u horizontal). */
function pareja({ x, y, R, horizontal }) {
  const a = R * COS36;
  return horizontal
    ? [{ cx: x - a, cy: y, R, phi: 90 }, { cx: x + a, cy: y, R, phi: -90 }]
    : [{ cx: x, cy: y - a, R, phi: 180 }, { cx: x, cy: y + a, R, phi: 0 }];
}

function texto(ctx, lineas, x, y, { tam = 3.2, alinear = 'left', color = '#334155' } = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = alinear;
  ctx.textBaseline = 'top';
  lineas.forEach((l, i) => {
    ctx.font = `${i === 0 ? 800 : 500} ${tam}px Arial, Helvetica, sans-serif`;
    ctx.fillText(l, x, y + i * tam * 1.35);
  });
  ctx.restore();
}

// A doble cara: centros (mm) de cada pentágono. El reverso va en espejo (210 − x), así que al
// voltear por el borde LARGO cada cara cae justo detrás de la suya.
const ALTO = 1 + COS36; // alto de un pentágono de radio 1 (lado plano arriba, vértice abajo)
const DOBLE = {
  pequena: { R: 50, columnas: [55, 155], filas: 3 },
  normal: { R: 74, columnas: [105], filas: 2 },
  grande: { R: 102, columnas: [105], filas: 1 },
};
const REVERSO = 0.95; // el reverso va un 5 % más pequeño: si la impresora descuadra 1-2 mm, no se corta nada

function paginasDoble({ desde, hasta, tamano, nombres, conNombres }) {
  const { R, columnas, filas } = DOBLE[tamano];
  const alto = R * ALTO, hueco = (297 - filas * alto) / (filas + 1);
  const cola = [];
  for (let j = desde; j <= hasta; j++) for (const pent of [0, 1]) cola.push({ j, pent, nombre: conNombres ? String(nombres[j] || '').trim() : '' });
  const huecos = [];
  for (let f = 0; f < filas; f++) columnas.forEach((cx) => huecos.push({ cx, cy: hueco * (f + 1) + alto * f + R * COS36 }));
  const paginas = [];
  for (let i = 0; i < cola.length; i += huecos.length) {
    const grupo = cola.slice(i, i + huecos.length);
    paginas.push((ctx) => {
      grupo.forEach(({ j, pent, nombre }, k) => {
        const p = { ...huecos[k], R, phi: 0 };
        dibujarContornos(ctx, [p], 0.3);
        dibujarCara(ctx, { ...p, jugador: j, cara: pent * 2, nombre });
      });
    });
    // Reverso: sin línea de corte (así no se nota si no cuadra al milímetro)
    paginas.push((ctx) => grupo.forEach(({ j, pent, nombre }, k) => dibujarCara(ctx, { cx: 210 - huecos[k].cx, cy: huecos[k].cy, R: R * REVERSO, phi: 0, jugador: j, cara: pent * 2 + 1, nombre })));
  }
  return paginas;
}

/** Páginas del PDF: lista de funciones (ctx en mm, A4 vertical 210×297) → dibujan una página. */
export function paginasNumeros({ desde, hasta, tamano = 'normal', nombres = {}, conNombres = false, impresion = 'doble' }) {
  if (impresion === 'doble') return paginasDoble({ desde, hasta, tamano, nombres, conNombres });
  const paginas = [];
  const pie = (ctx) => texto(ctx, ['PiKT · pikt.es'], 200, 289, { tam: 2.6, alinear: 'right', color: '#94a3b8' });
  for (let j = desde; j <= hasta; j++) {
    const nombre = conNombres ? String(nombres[j] || '').trim() : '';
    if (tamano === 'pequena') {
      paginas.push((ctx) => {
        [0, 1].forEach((pent) => {
          const yc = pent === 0 ? 80 : 222;
          const R = 53;
          const ps = pareja({ x: 105, y: yc, R, horizontal: true });
          dibujarContornos(ctx, ps, 0.3);
          ps.forEach((p, i) => dibujarCara(ctx, { ...p, jugador: j, cara: pent * 2 + i, nombre }));
          texto(ctx, [`Nº ${j}${nombre ? ` · ${nombre}` : ''} · ${pent === 0 ? 'UNIDADES (0-9)' : 'DECENAS (0-90)'}`], 105, yc - 66, { tam: 3.4, alinear: 'center' });
        });
        texto(ctx, ['Recorta por la línea continua y dobla por la discontinua, con lo impreso hacia fuera (pega por dentro si quieres).'], 105, 281, { tam: 2.8, alinear: 'center', color: '#64748b' });
        pie(ctx);
      });
    } else if (tamano === 'normal') {
      [0, 1].forEach((pent) => paginas.push((ctx) => {
        const ps = pareja({ x: 105, y: 148.5, R: 77, horizontal: false });
        dibujarContornos(ctx, ps, 0.35);
        ps.forEach((p, i) => dibujarCara(ctx, { ...p, jugador: j, cara: pent * 2 + i, nombre }));
        texto(ctx, [`Nº ${j}${nombre ? ` · ${nombre.slice(0, 18)}` : ''}`, pent === 0 ? 'UNIDADES (0-9)' : 'DECENAS (0-90)', 'Recorta por la línea', 'continua y dobla por la', 'discontinua, con lo', 'impreso hacia fuera.'], 10, 10, { tam: 3.4 });
        pie(ctx);
      }));
    } else {
      for (let cara = 0; cara < 4; cara++) paginas.push((ctx) => {
        const R = 102, a = R * COS36;
        const p = { cx: 105, cy: 157.5 - (R - a) / 2, R, phi: 0 };
        dibujarContornos(ctx, [p], 0.4);
        dibujarCara(ctx, { ...p, jugador: j, cara, nombre });
        const otra = cara % 2 ? cara - 1 : cara + 1;
        texto(ctx, [`Nº ${j}${nombre ? ` · ${nombre}` : ''} · ${NOMBRE_CARA[cara]} ${ETIQUETAS_NUM[cara][0]}-${ETIQUETAS_NUM[cara][4]}`,
          `Recorta el pentágono y pégalo espalda con espalda con la cara ${ETIQUETAS_NUM[otra][0]}-${ETIQUETAS_NUM[otra][4]} (da igual cómo queden giradas).`], 105, 12, { tam: 3.6, alinear: 'center' });
        pie(ctx);
      });
    }
  }
  return paginas;
}

/** PDF con las tarjetas de números de los alumnos desde…hasta. */
export async function generarPdfNumeros({ desde, hasta, tamano = 'normal', nombres = {}, conNombres = false, impresion = 'doble', devolver = false }) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  if (impresion === 'doble') pdf.viewerPreferences({ Duplex: 'DuplexFlipLongEdge', PrintScaling: 'None' }); // algunos visores proponen así doble cara y 100 %
  const PX = 6; // píxeles por mm (≈ 150 ppp): el código sale nítido y el PDF no pesa mucho
  const cv = document.createElement('canvas');
  cv.width = 210 * PX; cv.height = 297 * PX;
  const ctx = cv.getContext('2d');
  const paginas = paginasNumeros({ desde, hasta, tamano, nombres, conNombres, impresion });
  paginas.forEach((pintar, i) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    pintar(ctx);
    if (i > 0) pdf.addPage();
    pdf.addImage(cv.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  });
  if (devolver) return pdf;
  pdf.save(`tarjetas-numeros-pikt-${desde}-${hasta}.pdf`);
  return null;
}

/** Vista previa: una pareja doblable (delante y detrás) del alumno y la cifra pedidas en un canvas. */
export function dibujarPrevia(cv, { jugador = 1, decenas = false, nombre = '', impresion = 'doble' } = {}) {
  const ctx = cv.getContext('2d');
  // Pareja horizontal de R = 53 mm: ocupa ~192×101 mm
  const k = cv.width / 196;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const ps = impresion === 'doble'
    ? [48, 148].map((cx) => ({ cx, cy: 48, R: 50, phi: 0 }))
    : pareja({ x: 98, y: cv.height / k / 2, R: 53, horizontal: true });
  dibujarContornos(ctx, ps, 0.5);
  ps.forEach((p, i) => dibujarCara(ctx, { ...p, jugador, cara: (decenas ? 2 : 0) + i, nombre }));
}
