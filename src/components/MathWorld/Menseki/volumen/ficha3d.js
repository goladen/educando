// Dibujo de un reto Menseki 3D en jsPDF: proyección ortográfica desde el mismo
// ángulo que la vista inicial en pantalla (delante-derecha-arriba). Caras visibles
// sombreadas, prismas pintados de atrás hacia delante, etiqueta en la cara visible
// y cotas con flechas. Las cajas tapadas nunca llevan dato (lo garantiza el motor).
import { caraVisible, separacionCota, proyectar as proy } from './motor3d';

const PALETA = ['#bfdbfe', '#bbf7d0', '#c7d2fe', '#fbcfe8', '#a5f3fc', '#ddd6fe', '#fecaca', '#d9f99d'];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sombra = (rgb, f) => rgb.map(v => Math.max(0, Math.min(255, Math.round(v * f))));
const PT = 0.3528;

// ─── Orden de pintado (de atrás hacia delante) ──────────────────────────────
// Solo importa el orden entre prismas cuyas siluetas se solapan en pantalla; para
// esos, el eje por el que están separados en 3D dice cuál queda detrás (la vista
// mira desde +x, +y, +z). Después, orden topológico.
function envolvente(pts) { // casco convexo (monotone chain)
    const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
}
function solapan(A, B) { // SAT para polígonos convexos; tocarse en un borde no cuenta
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
        const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length];
        const n = [y1 - y2, x2 - x1];
        const pr = (Q) => Q.map(q => q[0] * n[0] + q[1] * n[1]);
        const a = pr(A), b = pr(B);
        if (Math.max(...a) <= Math.min(...b) + 1e-6 || Math.max(...b) <= Math.min(...a) + 1e-6) return false;
    }
    return true;
}
function ordenar(cajas) {
    const sil = cajas.map(c => {
        const pts = [];
        for (const X of [c.x, c.x + c.w]) for (const Y of [c.y, c.y + c.h]) for (const Z of [c.z, c.z + c.d]) pts.push(proy([X, Y, Z]));
        return envolvente(pts);
    });
    const detras = (a, b) => a.x + a.w <= b.x || a.y + a.h <= b.y || a.z + a.d <= b.z;
    const antes = cajas.map(() => new Set()); // antes[j]: índices que hay que pintar antes que j
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
        if (!solapan(sil[i], sil[j])) continue;
        if (detras(cajas[i], cajas[j])) antes[j].add(i);
        else if (detras(cajas[j], cajas[i])) antes[i].add(j);
    }
    const hecho = new Set(), res = [];
    while (res.length < cajas.length) {
        let k = cajas.findIndex((_, i) => !hecho.has(i) && [...antes[i]].every(x => hecho.has(x)));
        if (k < 0) k = cajas.findIndex((_, i) => !hecho.has(i)); // por si hubiera un ciclo
        hecho.add(k); res.push(cajas[k]);
    }
    return res;
}

const limpiar = (t) => String(t ?? '').replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '');
const SUP3 = '\xB3'; // ³ está en Latin-1

export function dibujarFigura3D(doc, reto, bx, by, bw, bh) {
    const cajas = reto.cajas;
    const max = { x: Math.max(...cajas.map(c => c.x + c.w)), y: Math.max(...cajas.map(c => c.y + c.h)), z: Math.max(...cajas.map(c => c.z + c.d)) };

    // Cotas en 3D (mismo criterio que la pantalla)
    const cotas = (reto.cotas || []).map(ct => {
        const o = separacionCota(ct, max).map(v => v * 0.7);
        const a = ct.desde, b = ct.hasta;
        const a2 = a.map((v, i) => v + o[i]), b2 = b.map((v, i) => v + o[i]);
        const m = a2.map((v, i) => (v + b2[i]) / 2 + o[i] * 0.45);
        return { ct, a, b, a2, b2, m, o };
    });

    // Encaje: caja envolvente de todo lo proyectado
    const pts = [];
    for (const c of cajas) for (const X of [c.x, c.x + c.w]) for (const Y of [c.y, c.y + c.h]) for (const Z of [c.z, c.z + c.d]) pts.push(proy([X, Y, Z]));
    for (const k of cotas) { pts.push(proy(k.a2), proy(k.b2)); const [mx, my] = proy(k.m); pts.push([mx - 0.9, my - 0.35], [mx + 0.9, my + 0.35]); }
    const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
    const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
    const s = Math.min(bw / (maxX - minX), bh / (maxY - minY));
    const ox = bx + (bw - (maxX - minX) * s) / 2 - minX * s;
    const oy = by + (bh - (maxY - minY) * s) / 2 - minY * s;
    const P = (v) => { const [px, py] = proy(v); return [ox + px * s, oy + py * s]; };
    const poligono = (vs, fill) => {
        const q = vs.map(P);
        const rel = q.slice(1).map((p, i) => [p[0] - q[i][0], p[1] - q[i][1]]);
        doc.setFillColor(...fill);
        doc.lines(rel, q[0][0], q[0][1], [1, 1], 'FD', true);
    };

    doc.setLineDashPattern([], 0);
    const fs = Math.max(7, Math.min(10.5, s * 0.42 / PT));
    for (const c of ordenar(cajas)) {
        const i = cajas.indexOf(c);
        const inc = c.vol === '?';
        const base = hex(inc ? '#fcd34d' : PALETA[i % PALETA.length]);
        const x0 = c.x, x1 = c.x + c.w, y0 = c.y, y1 = c.y + c.h, z0 = c.z, z1 = c.z + c.d;
        doc.setDrawColor(...(inc ? hex('#b45309') : hex('#111827')));
        doc.setLineWidth(inc ? 0.45 : 0.3);
        poligono([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], sombra(base, 1.06)); // arriba
        poligono([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], base);               // delante
        poligono([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], sombra(base, 0.86)); // derecha

        // etiqueta en la cara visible
        const cara = caraVisible(cajas, c);
        if (!cara) continue;
        const cc = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
        if (cara === 'z') cc[2] = z1; else if (cara === 'y') cc[1] = y1; else cc[0] = x1;
        const [lx, ly] = P(cc);
        doc.setFont('helvetica', 'bold');
        // pastilla como en pantalla: «A 24 cm³», «?» en ámbar o solo la letra
        const pastilla = (partes, borde, fondo) => {
            const anchos = partes.map(([t, f]) => { doc.setFontSize(f); return doc.getTextWidth(t); });
            const fMax = Math.max(...partes.map(p => p[1]));
            const ph = fMax * PT * 1.45, hueco = fMax * PT * 0.35;
            const pw = anchos.reduce((a, b) => a + b, 0) + hueco * (partes.length - 1) + ph * 0.8;
            doc.setLineWidth(0.25); doc.setDrawColor(...borde); doc.setFillColor(...fondo);
            doc.roundedRect(lx - pw / 2, ly - ph / 2, pw, ph, ph / 2, ph / 2, 'FD');
            let x = lx - pw / 2 + ph * 0.4;
            partes.forEach(([t, f, col], k) => {
                doc.setFontSize(f); doc.setTextColor(...col);
                doc.text(t, x, ly, { baseline: 'middle' });
                x += anchos[k] + hueco;
            });
        };
        if (inc) pastilla([['?', fs * 1.6, hex('#b45309')]], hex('#d97706'), hex('#fef3c7'));
        else if (typeof c.vol === 'number') pastilla([[c.id, fs * 0.72, hex('#94a3b8')], [limpiar(`${c.vol} cm${SUP3}`), fs, hex('#1f2937')]], hex('#475569'), [255, 255, 255]);
        else pastilla([[c.id, fs * 0.72, hex('#94a3b8')]], hex('#cbd5e1'), [255, 255, 255]);
    }

    // Cotas
    for (const k of cotas) {
        const inc = k.ct.valor === '?';
        const col = inc ? hex('#d97706') : hex('#475569');
        doc.setDrawColor(...col); doc.setFillColor(...col);
        doc.setLineWidth(0.2); doc.setLineDashPattern([0.8, 0.6], 0);
        const ext = (p, q) => { const [ax, ay] = P(p); const [bx2, by2] = P(q.map((v, i) => v + k.o[i] * 0.25)); doc.line(ax, ay, bx2, by2); };
        ext(k.a, k.a2); ext(k.b, k.b2);
        doc.setLineDashPattern([], 0); doc.setLineWidth(0.35);
        const [ax, ay] = P(k.a2), [bx2, by2] = P(k.b2);
        doc.line(ax, ay, bx2, by2);
        const flecha = (tx, ty, dx, dy) => {
            const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, t = 1.6;
            const cx = tx - ux * t, cy = ty - uy * t;
            doc.triangle(tx, ty, cx - uy * t * 0.45, cy + ux * t * 0.45, cx + uy * t * 0.45, cy - ux * t * 0.45, 'F');
        };
        flecha(ax, ay, ax - bx2, ay - by2);
        flecha(bx2, by2, bx2 - ax, by2 - ay);
        const [mx, my] = P(k.m);
        const txt = inc ? '?' : `${k.ct.valor} cm`;
        const f = inc ? fs * 1.3 : fs * 0.95;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(f);
        const ph = f * PT * 1.55, pw = Math.max(ph * 1.4, doc.getTextWidth(txt) + ph * 0.9);
        doc.setLineWidth(inc ? 0.45 : 0.3);
        doc.setFillColor(...(inc ? hex('#fef3c7') : [255, 255, 255]));
        doc.roundedRect(mx - pw / 2, my - ph / 2, pw, ph, ph / 2, ph / 2, 'FD');
        doc.setTextColor(...(inc ? hex('#d97706') : hex('#1f2937')));
        doc.text(txt, mx, my, { align: 'center', baseline: 'middle' });
    }
}
