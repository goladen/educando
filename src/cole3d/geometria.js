// Plano del cole sin three.js: colisiones, visibilidad y piezas de muro. Comprobable con Node.
export const rad = g => (g || 0) * Math.PI / 180;
export const GROSOR = 0.15;

/** Rectángulo girado que bloquea el paso. `ang` como rotation.y de three.js. */
export function bloque(x, z, ang, ancho, fondo, muro) {
    return { x, z, c: Math.cos(ang), s: Math.sin(ang), hw: ancho / 2, hd: fondo / 2, muro: !!muro, activo: true };
}
const local = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; };

export function dentro(b, x, z, r = 0) { const [lx, lz] = local(b, x, z); return Math.abs(lx) < b.hw + r && Math.abs(lz) < b.hd + r; }

/** ¿El segmento cruza el bloque? (método de las franjas) */
export function cruza(b, x0, z0, x1, z1) {
    const [ax, az] = local(b, x0, z0), [bx, bz] = local(b, x1, z1);
    let t0 = 0, t1 = 1;
    for (const [p, d, h] of [[ax, bx - ax, b.hw], [az, bz - az, b.hd]]) {
        if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) return false; continue; }
        const u = (-h - p) / d, v = (h - p) / d;
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
        if (t0 > t1) return false;
    }
    return true;
}

/** Trozos macizos { u0, u1, y0, y1 } del muro (u = distancia desde `a`). */
export function datosMuro(m, altoDefecto = 3) {
    const dx = m.b[0] - m.a[0], dz = m.b[1] - m.a[1], largo = Math.hypot(dx, dz), alto = m.alto || altoDefecto;
    const huecos = [...(m.huecos || [])].sort((p, q) => p.en - q.en), trozos = [];
    let u = -GROSOR / 2;
    for (const h of huecos) {
        const y0 = h.desde || 0, y1 = y0 + h.alto, fin = h.en + h.ancho;
        trozos.push({ u0: u, u1: h.en, y0: 0, y1: alto });
        if (y0 > 0) trozos.push({ u0: h.en, u1: fin, y0: 0, y1: y0 });
        if (y1 < alto) trozos.push({ u0: h.en, u1: fin, y0: y1, y1: alto });
        u = fin;
    }
    trozos.push({ u0: u, u1: largo + GROSOR / 2, y0: 0, y1: alto });
    const en = d => [m.a[0] + dx / largo * d, m.a[1] + dz / largo * d];
    return { trozos: trozos.filter(t => t.u1 - t.u0 > 0.001), huecos, largo, alto, ang: Math.atan2(-dz, dx), en };
}

export function crearColisiones(cole, huellas) {
    const bloques = [], puertas = new Map();
    cole.muros.forEach((m, i) => {
        if (m.y > 0.5) return; // pared en alto (fachada de la planta de arriba): no estorba
        const d = datosMuro(m);
        d.trozos.filter(t => t.y0 < 1.9).forEach(t => { const [x, z] = d.en((t.u0 + t.u1) / 2); bloques.push(bloque(x, z, d.ang, t.u1 - t.u0, GROSOR, true)); });
        d.huecos.forEach((h, k) => {
            if (h.tipo !== 'puerta' || (h.fija && h.abierta)) return; // puerta fija abierta: se pasa
            const [x, z] = d.en(h.en + h.ancho / 2), b = bloque(x, z, d.ang, h.ancho, GROSOR, true);
            bloques.push(b); puertas.set(`${i}-${k}`, b);
        });
    });
    cole.muebles.forEach(m => {
        const h = typeof huellas[m.tipo] === 'function' ? huellas[m.tipo](m) : huellas[m.tipo], e = m.escala || 1; // `escala`: muebles más pequeños
        if (h) { const b = bloque(m.x, m.z, rad(m.giro), h[0] * e, h[1] * e, false); b.tipo = m.tipo; bloques.push(b); } // tipo: el simulacro no cuenta las sillas
    });
    const enSala = (x, z) => cole.salas.find(({ rect: r }) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) || null;
    const libre = (x, z, r = 0.2) => !!enSala(x, z) && !bloques.some(b => b.activo && dentro(b, x, z, r));
    const visible = (x0, z0, x1, z1) => !bloques.some(b => b.activo && b.muro && cruza(b, x0, z0, x1, z1));
    /** Desplaza con deslizamiento: prueba el paso entero y, si choca, cada eje por separado. */
    function mover(pos, dx, dz, r = 0.2) {
        const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.05)); dx /= n; dz /= n;
        for (let i = 0; i < n; i++) {
            // si ya estaba pegado a algo (al andar de verdad con las gafas), se le deja salir
            const atrapado = !libre(pos.x, pos.z, r);
            const ok = (x, z) => libre(x, z, r) || (atrapado && !!enSala(x, z) && visible(pos.x, pos.z, x, z));
            if (ok(pos.x + dx, pos.z + dz)) { pos.x += dx; pos.z += dz; }
            else if (ok(pos.x + dx, pos.z)) pos.x += dx;
            else if (ok(pos.x, pos.z + dz)) pos.z += dz;
            else break;
        }
        return pos;
    }
    const enMuro = (x, z) => bloques.some(b => b.activo && b.muro && dentro(b, x, z, 0.05));
    return { bloques, puertas, enSala, libre, visible, mover, enMuro };
}
