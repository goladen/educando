// ─────────────────────────────────────────────────────────────────────────────
//  🖨️ Fichas PDF de construcciones de dibujo técnico (Plástica).
//  Cada ejercicio trae los datos (recta, punto, segmento, ángulo, triángulo) dibujados
//  a escala para hacerlo con escuadra, cartabón, regla y compás de verdad.
//  Hoja de soluciones con la construcción completa (auxiliares en gris, resultado en rojo).
//  Lo usa FichasConstrucciones.jsx (Dibujo técnico y Centro PDF).
// ─────────────────────────────────────────────────────────────────────────────
import { CONSTRUCCIONES, solucionCompleta } from './construcciones.js';
import { arcoCompleto, puntoArco, dist, add, mul, norm, sub } from './geometria.js';
import { cabeceraActiva, dibujarCabeceraPdf } from '../cabeceraPdf/cabeceraPdf';

const W = 210, H = 297, M = 14;
const SUBIND = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
export const limpiar = (s) => String(s ?? '')
    .replace(/\s*con 📍/g, '')
    .replace(/[₀-₉]/g, (c) => SUBIND[c])
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-')
    .replace(/[^\u0000-ÿ€]/g, '')
    .replace(/\s{2,}/g, ' ').trim();

export const NIVELES = [['facil', 'Fácil'], ['medio', 'Medio'], ['dificil', 'Difícil'], ['mezcla', 'Mezcla']];
const NOMBRE_NIVEL = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };

/** Lista de ejercicios: [{ c (construcción), f (figura), nivel }] */
export function crearEjercicios(ids, nivel, porConstruccion = 1) {
    const out = [];
    const niveles = ['facil', 'medio', 'dificil'];
    for (const id of ids) {
        const c = CONSTRUCCIONES.find((x) => x.id === id);
        if (!c) continue;
        for (let k = 0; k < porConstruccion; k++) {
            const nv = nivel === 'mezcla' ? niveles[(k + out.length) % 3] : nivel;
            out.push({ c, f: c.generar(nv), nivel: nv });
        }
    }
    return out;
}

// ── Encaje de la figura en una caja ──────────────────────────────────────────
const LARGA = 240; // rectas «infinitas» de los datos: no cuentan para el encuadre y se recortan
function puntosElemento(e) {
    if (e.t === 'p') return [e];
    if (e.t === 's') return [e.a, e.b];
    if (e.t === 'arc') {
        const n = 16, pts = [];
        if (arcoCompleto(e)) for (let i = 0; i < n; i++) pts.push(puntoArco(e, (i / n) * Math.PI * 2));
        else for (let i = 0; i <= n; i++) pts.push(puntoArco(e, e.a0 + (e.da * i) / n));
        return pts;
    }
    return [];
}
function encuadre(datos, sol) {
    const pts = [];
    for (const e of [...datos, ...sol]) {
        if (e.t === 's' && dist(e.a, e.b) > LARGA) continue;
        pts.push(...puntosElemento(e));
        if (e.t === 'p') { pts.push(add(e, { x: 7, y: 7 }), add(e, { x: -7, y: -7 })); } // sitio para la letra
    }
    // Rectas largas de los datos: se usa el trozo cercano a lo demás (pie de la perpendicular ± 60 mm)
    if (!pts.length) for (const e of datos) pts.push(...puntosElemento(e));
    const base = [...pts];
    for (const e of datos) {
        if (e.t !== 's' || dist(e.a, e.b) <= LARGA) continue;
        const u = norm(sub(e.b, e.a)), l = dist(e.a, e.b);
        for (const q of base) {
            const t = Math.max(0, Math.min(l, (q.x - e.a.x) * u.x + (q.y - e.a.y) * u.y));
            for (const dt of [-60, 0, 60]) pts.push(add(e.a, mul(u, Math.max(0, Math.min(l, t + dt)))));
        }
    }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const b = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
    const m = 10;
    return { x0: b.x0 - m, y0: b.y0 - m, x1: b.x1 + m, y1: b.y1 + m };
}
/** Recorta el segmento ab al rectángulo (Liang-Barsky). */
function recortar(a, b, r) {
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    const p = [-dx, dx, -dy, dy], q = [a.x - r.x0, r.x1 - a.x, a.y - r.y0, r.y1 - a.y];
    for (let i = 0; i < 4; i++) {
        if (Math.abs(p[i]) < 1e-12) { if (q[i] < 0) return null; continue; }
        const t = q[i] / p[i];
        if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
    return [{ x: a.x + dx * t0, y: a.y + dy * t0 }, { x: a.x + dx * t1, y: a.y + dy * t1 }];
}

const COLOR = { dato: [15, 23, 42], aux: [100, 116, 139], res: [220, 38, 38] };
const GROSOR = { dato: 0.45, aux: 0.25, res: 0.5 };

/**
 * Dibuja datos (+ solución) dentro de la caja {x, y, w, h} del folio.
 * escalaMax 1 = tamaño real del tablero (mm); si no cabe, se reduce.
 */
function dibujarFigura(doc, { datos, sol = [], caja, escalaMax = 1 }) {
    const b = encuadre(datos, sol);
    const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    const k = Math.min(escalaMax, caja.w / bw, caja.h / bh);
    const ox = caja.x + (caja.w - bw * k) / 2 - b.x0 * k, oy = caja.y + (caja.h - bh * k) / 2 - b.y0 * k;
    const T = (p) => ({ x: ox + p.x * k, y: oy + p.y * k });
    // rectángulo visible en coordenadas del tablero (para recortar rectas largas)
    const vis = { x0: (caja.x - ox) / k, y0: (caja.y - oy) / k, x1: (caja.x + caja.w - ox) / k, y1: (caja.y + caja.h - oy) / k };

    const trazar = (e, estilo) => {
        const est = estilo === 'dato' ? 'dato' : (e.est === 'res' ? 'res' : 'aux');
        doc.setDrawColor(...COLOR[est]); doc.setLineWidth(GROSOR[est]);
        if (e.disc) doc.setLineDashPattern([1.4, 1], 0); else doc.setLineDashPattern([], 0);
        if (e.t === 's') {
            const s = recortar(e.a, e.b, vis);
            if (!s) return;
            const a = T(s[0]), c = T(s[1]);
            doc.line(a.x, a.y, c.x, c.y);
            if (e.et && estilo === 'dato') {
                const u = norm(sub(s[1], s[0])), q = T(add(sub(s[1], mul(u, 9)), { x: -u.y * 4.5, y: u.x * 4.5 }));
                doc.setFont('times', 'bolditalic'); doc.setFontSize(12); doc.setTextColor(...COLOR.dato);
                doc.text(limpiar(e.et), q.x, q.y, { align: 'center', baseline: 'middle' });
            }
        } else if (e.t === 'arc') {
            const n = Math.max(8, Math.ceil(Math.abs(e.da) * e.r * k / 2));
            let prev = null;
            for (let i = 0; i <= n; i++) {
                const p = T(puntoArco(e, e.a0 + (arcoCompleto(e) ? (Math.PI * 2 * i) / n : (e.da * i) / n)));
                if (prev) doc.line(prev.x, prev.y, p.x, p.y);
                prev = p;
            }
        } else if (e.t === 'p') {
            const col = estilo === 'dato' ? COLOR.dato : (e.est === 'res' ? COLOR.res : COLOR.aux);
            const p = T(e);
            doc.setFillColor(...col);
            doc.circle(p.x, p.y, e.mini ? 0.6 : 0.8, 'F');
            if (e.et) {
                const lado = e.lado ? norm(e.lado) : { x: 0.7, y: -0.7 };
                const q = { x: p.x + lado.x * (e.mini ? 3.6 : 4.2), y: p.y + lado.y * (e.mini ? 3.6 : 4.2) };
                doc.setFont('times', 'bolditalic'); doc.setFontSize(e.mini ? 9.5 : 12); doc.setTextColor(...col);
                doc.text(limpiar(e.et), q.x, q.y, { align: 'center', baseline: 'middle' });
            }
        }
    };
    // Solución por debajo de los datos
    sol.filter((e) => e.t !== 'p').forEach((e) => trazar(e, 'sol'));
    datos.filter((e) => e.t !== 'p').forEach((e) => trazar(e, 'dato'));
    sol.filter((e) => e.t === 'p').forEach((e) => trazar(e, 'sol'));
    datos.filter((e) => e.t === 'p').forEach((e) => trazar(e, 'dato'));
    doc.setLineDashPattern([], 0);
    return k;
}

function cabecera(doc, titulo, subtitulo, conNombre = true) {
    let y = M;
    const cfg = conNombre ? cabeceraActiva() : null;
    if (cfg) {
        y += dibujarCabeceraPdf(doc, { x: M, y, ancho: W - 2 * M, cfg, texto: limpiar }) + 4;
        doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(14);
        doc.text(limpiar(titulo), M, y + 4);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(100, 116, 139);
        doc.text(doc.splitTextToSize(limpiar(subtitulo), W - 2 * M)[0], M, y + 9);
        return y + 13;
    }
    doc.setFillColor(234, 88, 12); doc.rect(0, 0, W, 4, 'F');
    doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
    doc.text(limpiar(titulo), M, y + 5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(100, 116, 139);
    doc.text(doc.splitTextToSize(limpiar(subtitulo), W - 2 * M)[0], M, y + 10.5);
    if (!conNombre) return y + 16;
    doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.3); doc.setTextColor(55, 65, 81); doc.setFontSize(10);
    doc.text('Nombre:', M, y + 18); doc.line(M + 16, y + 18.5, M + 110, y + 18.5);
    doc.text('Curso:', M + 116, y + 18); doc.line(M + 129, y + 18.5, M + 152, y + 18.5);
    doc.text('Fecha:', M + 156, y + 18); doc.line(M + 168, y + 18.5, W - M, y + 18.5);
    return y + 24;
}

function pie(doc, titulo) {
    const n = doc.getNumberOfPages();
    for (let p = 1; p <= n; p++) {
        doc.setPage(p);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(148, 163, 184);
        doc.text(`pikt.es · ${limpiar(titulo)} · Usa escuadra, cartabón, regla y compás. Deja visibles las líneas auxiliares.`, M, H - 7);
        doc.text(`${p} / ${n}`, W - M, H - 7, { align: 'right' });
    }
}

/**
 * @param {object} op
 * @param {Array<{c, f, nivel}>} op.ejercicios  (crearEjercicios)
 * @param {1|2} [op.porHoja]
 * @param {boolean} [op.conSoluciones]
 * @param {boolean} [op.conDefinicion]   recuadro con la definición de cada construcción
 * @param {boolean} [op.conInstrumentos] qué instrumentos se usan
 * @param {string}  [op.titulo]
 * @param {'descargar'|'url'} [op.salida]
 */
export async function generarFichaConstrucciones({ ejercicios, porHoja = 2, conSoluciones = true, conDefinicion = true, conInstrumentos = true, titulo = 'Construcciones de dibujo técnico', salida = 'descargar' }) {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const SUBT = 'Haz cada construcción con los instrumentos de dibujo sobre los datos. No borres los arcos ni las líneas auxiliares.';

    let y = cabecera(doc, titulo, SUBT);
    let enPag = 0;
    ejercicios.forEach(({ c, f, nivel }, i) => {
        if (enPag === porHoja) { doc.addPage(); y = M + 2; enPag = 0; }
        const restantes = porHoja - enPag;
        const alto = (H - 12 - y) / restantes;
        const x0 = M, w = W - 2 * M;
        // Enunciado
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(15, 23, 42);
        const enun = doc.splitTextToSize(`${i + 1}. ${limpiar(c.enunciado(f))}`, w - 26);
        doc.text(enun, x0, y + 5);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(217, 119, 6);
        doc.text(NOMBRE_NIVEL[nivel] || '', W - M, y + 5, { align: 'right' });
        let yt = y + 5 + enun.length * 4.6;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(100, 116, 139);
        if (conInstrumentos) { doc.text(`${limpiar(c.nombre)} · Instrumentos: ${limpiar(c.instrumentos)}`, x0, yt); yt += 4; }
        if (conDefinicion) {
            const def = doc.splitTextToSize(limpiar(c.def), w - 6);
            doc.setFillColor(255, 247, 237); doc.setDrawColor(253, 186, 116); doc.setLineWidth(0.2);
            doc.roundedRect(x0, yt - 1, w, def.length * 3.6 + 2.6, 1.2, 1.2, 'FD');
            doc.setTextColor(124, 45, 18); doc.setFontSize(8);
            doc.text(def, x0 + 3, yt + 2.4);
            yt += def.length * 3.6 + 4;
        }
        const caja = { x: x0, y: yt + 1, w, h: y + alto - yt - 5 };
        doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.25);
        doc.roundedRect(caja.x, caja.y, caja.w, caja.h, 2, 2);
        dibujarFigura(doc, { datos: f.datos, caja: { x: caja.x + 2, y: caja.y + 2, w: caja.w - 4, h: caja.h - 4 } });
        y += alto; enPag++;
    });

    if (conSoluciones) {
        doc.addPage();
        let ys = cabecera(doc, `${titulo} · Soluciones`, 'Construcción completa: en gris las líneas y arcos auxiliares; en rojo el resultado.', false);
        const cols = 2, gap = 6, cw = (W - 2 * M - gap) / cols, ch = 78;
        ejercicios.forEach(({ c, f }, i) => {
            const k = i % 6;
            if (i > 0 && k === 0) { doc.addPage(); ys = cabecera(doc, `${titulo} · Soluciones`, 'Construcción completa (auxiliares en gris, resultado en rojo).', false); }
            const col = k % cols, fila = Math.floor(k / cols);
            const x = M + col * (cw + gap), y0 = ys + fila * (ch + 6);
            doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(15, 23, 42);
            doc.text(doc.splitTextToSize(`${i + 1}. ${limpiar(c.nombre)}`, cw)[0], x, y0 + 3);
            doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.25);
            doc.roundedRect(x, y0 + 5, cw, ch - 5, 2, 2);
            dibujarFigura(doc, { datos: f.datos, sol: solucionCompleta(c, f), caja: { x: x + 2, y: y0 + 7, w: cw - 4, h: ch - 9 } });
        });
    }

    pie(doc, titulo);
    if (salida === 'url') return doc.output('bloburl');
    doc.save(`construcciones-dibujo-tecnico-${ejercicios.length}.pdf`);
    return null;
}
