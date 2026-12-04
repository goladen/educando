// Fichas PDF de vistas diédricas (jsPDF bajo demanda).
// Tipos de ejercicio:
//  · 'vistas'      → figura en perspectiva + cuadrículas vacías de alzado, planta y perfil
//  · 'perspectiva' → se dan las tres vistas y se dibuja la figura en papel isométrico
// Disposición de las vistas en SISTEMA EUROPEO (igual que en la app).
import { dibujoIso, mejorVista, proyecciones, tamCuadricula } from './cubos';

const W = 210, H = 297, M = 12;
const C = {
  tinta: [15, 23, 42], gris: [100, 116, 139], grisClaro: [203, 213, 225], morado: [124, 58, 237],
  alzado: [37, 99, 235], planta: [5, 150, 105], perfil: [124, 58, 237],
};
const TONOS = {
  gris: { arriba: [255, 255, 255], frente: [214, 219, 226], lado: [160, 170, 184] },
  color: { arriba: [219, 234, 254], frente: [147, 197, 253], lado: [59, 130, 246] },
};
const limpiar = (t) => String(t ?? '').replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '');

// ── Perspectiva ──────────────────────────────────────────────────────────────
// Se dibuja desde la esquina en la que no queda tapado ningún cubo que cambie las vistas
// (mejorVista); las flechas A y P siguen indicando el frente y el perfil pedido.
function dibujarIso(doc, cubos, lado, bx, by, bw, bh, { tonos = TONOS.gris, flechas = true } = {}) {
  const d = dibujoIso(cubos, mejorVista(cubos, lado), lado);
  const caras = d.caras;
  if (!caras.length) return;
  const fl = flechas ? d.flechas.map(f => ({ ...f, col: f.t === 'A' ? C.alzado : C.perfil })) : [];
  const pts = [...caras.flatMap(f => f.pts), ...fl.flatMap(f => [f.a, f.b])];
  const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
  const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
  const s = Math.min(bw / (maxX - minX || 1), bh / (maxY - minY || 1), 12);
  const ox = bx + (bw - (maxX - minX) * s) / 2 - minX * s;
  const oy = by + (bh - (maxY - minY) * s) / 2 + maxY * s; // Y hacia arriba → hacia abajo en papel
  const T = ([X, Y]) => [ox + X * s, oy - Y * s];

  doc.setLineWidth(0.35); doc.setDrawColor(...C.tinta);
  for (const f of caras) {
    const p = f.pts.map(T);
    doc.setFillColor(...tonos[f.tipo]);
    doc.lines(p.slice(1).map((q, i) => [q[0] - p[i][0], q[1] - p[i][1]]), p[0][0], p[0][1], [1, 1], 'FD', true);
  }
  for (const f of fl) {
    const [x1, y1] = T(f.a), [x2, y2] = T(f.b);
    doc.setDrawColor(...f.col); doc.setFillColor(...f.col); doc.setLineWidth(0.5);
    doc.line(x1, y1, x2, y2);
    const ang = Math.atan2(y2 - y1, x2 - x1), L = 2.4;
    doc.triangle(x2, y2, x2 - L * Math.cos(ang - 0.4), y2 - L * Math.sin(ang - 0.4), x2 - L * Math.cos(ang + 0.4), y2 - L * Math.sin(ang + 0.4), 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...f.col);
    doc.text(f.t, x1 - 2.2 * Math.cos(ang), y1 - 2.2 * Math.sin(ang), { align: 'center', baseline: 'middle' });
  }
}

// ── Cuadrícula de una vista (vacía o rellena) ────────────────────────────────
const NOMBRE = { alzado: 'Alzado', planta: 'Planta', perfil: 'Perfil' };
function cuadricula(doc, x, y, S, cel, vista, lado, celdas = null) {
  const col = C[vista];
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...col);
  const titulo = vista === 'perfil' ? `Perfil ${lado === 'izq' ? 'izquierdo' : 'derecho'}` : NOMBRE[vista];
  doc.text(titulo, x, y - 1.5);
  if (celdas) {
    doc.setFillColor(...col.map(v => Math.round(v + (255 - v) * 0.55)));
    for (const k of celdas) {
      const [r, c] = k.split(',').map(Number);
      doc.rect(x + c * cel, y + r * cel, cel, cel, 'F');
    }
  }
  doc.setDrawColor(...C.grisClaro); doc.setLineWidth(0.2);
  for (let i = 0; i <= S; i++) {
    doc.line(x + i * cel, y, x + i * cel, y + S * cel);
    doc.line(x, y + i * cel, x + S * cel, y + i * cel);
  }
  if (celdas) { // contorno de la vista más marcado
    doc.setDrawColor(...C.tinta); doc.setLineWidth(0.45);
    for (const k of celdas) {
      const [r, c] = k.split(',').map(Number);
      const X = x + c * cel, Y = y + r * cel;
      if (!celdas.has(`${r - 1},${c}`)) doc.line(X, Y, X + cel, Y);
      if (!celdas.has(`${r + 1},${c}`)) doc.line(X, Y + cel, X + cel, Y + cel);
      if (!celdas.has(`${r},${c - 1}`)) doc.line(X, Y, X, Y + cel);
      if (!celdas.has(`${r},${c + 1}`)) doc.line(X + cel, Y, X + cel, Y + cel);
    }
  }
}

// Tres vistas en disposición europea dentro de una caja; devuelve nada
function tresVistas(doc, cubos, lado, bx, by, bw, bh, rellenas) {
  const S = tamCuadricula(cubos) + (rellenas ? 0 : 1);
  const hueco = 9, etiqueta = 5;
  const cel = Math.min(7, (bw - hueco) / (2 * S), (bh - hueco - 2 * etiqueta) / (2 * S));
  const lado2 = S * cel;
  const x0 = bx + (bw - (2 * lado2 + hueco)) / 2;
  const y0 = by + etiqueta + (bh - (2 * lado2 + hueco + 2 * etiqueta)) / 2;
  const sol = rellenas ? proyecciones(cubos, S, lado) : null;
  const pos = lado === 'izq'
    ? { alzado: [0, 0], perfil: [1, 0], planta: [0, 1] }
    : { perfil: [0, 0], alzado: [1, 0], planta: [1, 1] };
  for (const v of ['alzado', 'perfil', 'planta']) {
    const [c, r] = pos[v];
    cuadricula(doc, x0 + c * (lado2 + hueco), y0 + r * (lado2 + hueco + etiqueta), S, cel, v, lado, sol ? sol[v] : null);
  }
}

// Papel de puntos isométrico (orientado como la perspectiva de la ficha)
// Los vértices de los cubos caen en X = a/√2, Y = b/√6 con a + b par (a, b enteros):
// es una retícula triangular con aristas verticales, la misma que usa la perspectiva.
function papelIso(doc, bx, by, bw, bh, arista = 6) {
  const s = arista * Math.sqrt(6) / 2; // longitud de la arista vertical del cubo = arista
  const hx = s / Math.SQRT2, hy = s / Math.sqrt(6);
  doc.setFillColor(...C.gris);
  for (let j = 0; by + 2 + j * hy <= by + bh - 2; j++) {
    for (let i = 0; bx + 2 + i * hx <= bx + bw - 2; i++) {
      if ((i + j) % 2) continue;
      doc.circle(bx + 2 + i * hx, by + 2 + j * hy, 0.4, 'F');
    }
  }
}

function cabecera(doc, titulo, subtitulo, conNombre = true) {
  doc.setFillColor(...C.morado); doc.rect(0, 0, W, 4, 'F');
  doc.setTextColor(...C.tinta); doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
  doc.text(limpiar(titulo), M, M + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...C.gris);
  doc.text(doc.splitTextToSize(limpiar(subtitulo), W - 2 * M)[0], M, M + 10.5);
  if (!conNombre) return M + 16;
  doc.setDrawColor(...C.grisClaro); doc.setLineWidth(0.3); doc.setTextColor(55, 65, 81); doc.setFontSize(10);
  doc.text('Nombre:', M, M + 18); doc.line(M + 16, M + 18.5, M + 110, M + 18.5);
  doc.text('Curso:', M + 116, M + 18); doc.line(M + 129, M + 18.5, M + 152, M + 18.5);
  doc.text('Fecha:', M + 156, M + 18); doc.line(M + 168, M + 18.5, W - M, M + 18.5);
  return M + 24;
}

function pie(doc) {
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(148, 163, 184);
    doc.text('pikt.es · Vistas diédricas (sistema europeo) · A = alzado, P = perfil', M, H - 7);
    doc.text(`${p} / ${n}`, W - M, H - 7, { align: 'right' });
  }
}

function estrellas(doc, x, y, n) {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(217, 119, 6);
  doc.text(`Nivel ${Math.max(1, n || 1)}`, x, y, { align: 'right' });
}

const SUBTITULO = {
  vistas: 'Dibuja el alzado (A), la planta y el perfil (P) de cada figura. Cada cuadrado es la cara de un cubo.',
  perspectiva: 'Dibuja en el papel de puntos la figura que tiene estas tres vistas.',
  mezcla: 'Dibuja las vistas que faltan o la figura en perspectiva, según cada ejercicio.',
};

/**
 * @param {object} op
 * @param {Array<{nombre, cubos, dif}>} op.figuras
 * @param {'vistas'|'perspectiva'|'mezcla'} [op.tipo]
 * @param {'izq'|'der'} [op.lado]
 * @param {boolean} [op.color]  perspectiva en azul (si no, grises con poca tinta)
 * @param {boolean} [op.conSoluciones]
 * @param {string}  [op.titulo]
 * @param {'descargar'|'url'} [op.salida]
 */
export async function generarFichaVistas({ figuras, tipo = 'vistas', lado = 'izq', color = false, conSoluciones = true, titulo = 'Vistas diédricas', salida = 'descargar' }) {
  if (!figuras?.length) return null;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const tonos = color ? TONOS.color : TONOS.gris;
  const porPag = 2, hueco = 5;

  figuras.forEach((f, i) => {
    const enPag = i % porPag;
    if (enPag === 0 && i > 0) doc.addPage();
    const y0 = enPag === 0 ? cabecera(doc, titulo, SUBTITULO[tipo]) : null;
    const top = M + 24;
    const alto = (H - top - 12 - hueco) / porPag;
    const x = M, y = (y0 ?? top) + enPag * (alto + hueco), ancho = W - 2 * M;
    const t = tipo === 'mezcla' ? (i % 2 ? 'perspectiva' : 'vistas') : tipo;

    doc.setDrawColor(...C.grisClaro); doc.setLineWidth(0.3);
    doc.roundedRect(x, y, ancho, alto, 3, 3, 'S');
    doc.setFillColor(...C.morado); doc.roundedRect(x + 3, y + 3, 9, 6, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text(String(i + 1), x + 7.5, y + 6.1, { align: 'center', baseline: 'middle' });
    doc.setTextColor(...C.tinta); doc.setFontSize(10.5);
    doc.text(limpiar(t === 'vistas' ? `${f.nombre} · dibuja sus vistas` : `${f.nombre} · dibuja la figura`), x + 14, y + 6.3, { baseline: 'middle' });
    estrellas(doc, x + ancho - 4, y + 7, f.dif);

    const cy = y + 12, ch = alto - 16, mitad = ancho * 0.44;
    if (t === 'vistas') {
      dibujarIso(doc, f.cubos, lado, x + 4, cy, mitad - 6, ch, { tonos });
      doc.setDrawColor(...C.grisClaro); doc.setLineDashPattern([1, 1], 0);
      doc.line(x + mitad, cy + 2, x + mitad, cy + ch - 2); doc.setLineDashPattern([], 0);
      tresVistas(doc, f.cubos, lado, x + mitad + 2, cy, ancho - mitad - 6, ch, false);
    } else {
      tresVistas(doc, f.cubos, lado, x + 2, cy, mitad - 4, ch, true);
      doc.setDrawColor(...C.grisClaro); doc.setLineDashPattern([1, 1], 0);
      doc.line(x + mitad, cy + 2, x + mitad, cy + ch - 2); doc.setLineDashPattern([], 0);
      papelIso(doc, x + mitad + 3, cy, ancho - mitad - 7, ch);
    }
  });

  if (conSoluciones) {
    doc.addPage();
    cabecera(doc, `${titulo} · Soluciones`, 'Figura en perspectiva y sus tres vistas (otras figuras con las mismas vistas también son válidas).', false);
    const top = M + 18, cols = 2, filas = 3, hx = 5, hy = 5;
    const cw = (W - 2 * M - hx) / cols, chh = (H - top - 12 - hy * (filas - 1)) / filas;
    figuras.forEach((f, i) => {
      const k = i % (cols * filas);
      if (k === 0 && i > 0) { doc.addPage(); cabecera(doc, `${titulo} · Soluciones`, 'Figura en perspectiva y sus tres vistas.', false); }
      const x = M + (k % cols) * (cw + hx), y = top + Math.floor(k / cols) * (chh + hy);
      doc.setDrawColor(...C.grisClaro); doc.setLineWidth(0.3); doc.roundedRect(x, y, cw, chh, 3, 3, 'S');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...C.tinta);
      doc.text(limpiar(`${i + 1}. ${f.nombre}`), x + 3, y + 5.5);
      dibujarIso(doc, f.cubos, lado, x + 2, y + 8, cw * 0.38, chh - 10, { tonos, flechas: true });
      tresVistas(doc, f.cubos, lado, x + cw * 0.4, y + 6, cw * 0.6 - 2, chh - 8, true);
    });
  }

  pie(doc);
  if (salida === 'url') return doc.output('bloburl');
  doc.save(`vistas-diedricas-${figuras.length}.pdf`);
  return null;
}
