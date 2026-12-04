// Alumnos y profe de la clase 3D. Cada persona es UNA malla (piezas simples fundidas, color por vértice)
// con las posturas como «morph targets» relativos: así 30 alumnos son 30 llamadas de dibujo y se
// pueden sentar, levantar y alzar la mano con transiciones suaves (importante para las Quest).
//   influencias = [s, m·(1−s), m·s]   s = sentado (0..1), m = mano levantada (0..1)
//   objetivos   = [sentado − de pie, mano de pie − de pie, mano sentado − sentado]
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PIEL = ['#f6d7bf', '#f1c9a5', '#e0ac85', '#c68863', '#a8704c', '#7d4f35'];
const PELO = ['#2b1d14', '#4a2f1c', '#6e4424', '#a8743a', '#d9b26a', '#151515', '#8b3a1e', '#3b2a20'];
const ROPA = ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#8e7dbe', '#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#f1f1f1', '#6c757d', '#1d3557', '#ff8fab', '#80b918'];
const PANTALON = ['#2f3e5c', '#1f2937', '#4b5563', '#a68a64', '#3b5b85', '#5e503f'];
const ZAPAS = ['#f5f5f5', '#222222', '#d62828', '#3a86ff', '#f5f5f5'];
const PEINADOS = { chica: ['largo', 'coleta', 'mono', 'dosColetas', 'melena', 'largoRizado', 'coleta', 'largo'], chico: ['corto', 'flequillo', 'rizado', 'rapado', 'corto', 'flequillo'] };

/** Generador pseudoaleatorio con semilla (el mismo alumno sale igual cada vez). */
export function azar(semilla) {
    let s = (Math.abs(Math.floor(semilla)) % 2147483646) + 1;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const elegir = (rnd, lista) => lista[Math.floor(rnd() * lista.length)];

/** Aspecto de una persona: { sexo: 'chica' | 'chico', estatura, semilla, profe } → colores y peinado. */
export function aspecto({ sexo = 'chica', semilla = 1, profe = false }) {
    const rnd = azar(semilla * 7919 + (sexo === 'chica' ? 13 : 29));
    const peinado = elegir(rnd, PEINADOS[sexo] || PEINADOS.chico);
    return {
        piel: elegir(rnd, PIEL), pelo: elegir(rnd, PELO), ropa: elegir(rnd, ROPA), pantalon: elegir(rnd, PANTALON), zapas: elegir(rnd, ZAPAS),
        peinado: profe && peinado === 'dosColetas' ? 'mono' : peinado,
        falda: sexo === 'chica' && rnd() < 0.35, gafas: rnd() < (profe ? 0.5 : 0.15), mangaLarga: rnd() < 0.4,
    };
}

const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), col = new THREE.Color();
function pintar(geo, color) {
    geo.deleteAttribute('uv');
    const n = geo.attributes.position.count, c = new Float32Array(n * 3); col.set(color);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return geo;
}

/**
 * Cuerpo en una postura. Siempre añade las MISMAS piezas en el mismo orden (si no, no se pueden
 * mezclar las posturas). `sentado`, `mano`: booleanos. Coordenadas: pies en y = 0, mira a +z.
 */
function cuerpo(d, a, { sentado, mano }) {
    const H = d.estatura, t = Math.min(1, Math.max(0, (H - 1.0) / 0.75)), L = (u, v) => u + (v - u) * t;
    const r = H * L(0.095, 0.068), cabezaY = H - r, hombroY = cabezaY - r * 0.85 - 0.02 * H, caderaY = H * L(0.44, 0.48);
    const anchoH = H * 0.115, fondo = H * 0.085, rPierna = H * 0.042, rBrazo = H * 0.03, hx = H * 0.052, pieH = H * 0.03;
    const rodillaY = H * L(0.25, 0.27), brazo1 = H * 0.17, brazo2 = H * L(0.17, 0.2);
    // Sentado: la pelvis va hacia delante (pz) y a la altura del asiento; el tronco baja lo mismo
    const pz = sentado ? d.pz : 0, caderaS = sentado ? d.asiento + rPierna * 0.9 : caderaY;
    const dy = caderaS - caderaY, muslo = caderaY - rodillaY;
    const piezas = [];
    const pieza = (geo, color, x, y, z) => { geo.translate(x, y, z); piezas.push(pintar(geo, color)); };
    /** Cápsula de `p` a `q2` (vectores). */
    const hueso = (p, q2, radio, color) => {
        const dir = tmp.subVectors(q2, p), largo = Math.max(0.001, dir.length());
        const g = new THREE.CapsuleGeometry(radio, largo, 2, 8);
        g.applyMatrix4(m4.makeRotationFromQuaternion(q.setFromUnitVectors(Y, dir.normalize())));
        g.translate((p.x + q2.x) / 2, (p.y + q2.y) / 2, (p.z + q2.z) / 2); piezas.push(pintar(g, color));
    };
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    const tronco = (x, y, z) => v(x, y + dy, z + pz); // lo de cintura para arriba

    // Piernas (muslo, espinilla, zapatilla)
    const colPierna = a.falda ? a.piel : a.pantalon;
    for (const s of [-1, 1]) {
        const cad = v(s * hx, caderaS, pz), rod = sentado ? v(s * hx, caderaS, pz + muslo) : v(s * hx, rodillaY, 0.01);
        const tob = sentado ? v(s * hx, pieH + rPierna * 0.6, pz + muslo + 0.02) : v(s * hx, pieH + rPierna * 0.6, 0);
        hueso(cad, rod, rPierna, colPierna); hueso(rod, tob, rPierna * 0.88, colPierna);
        pieza(new THREE.BoxGeometry(rPierna * 2.2, pieH * 1.6, H * 0.14), a.zapas, tob.x, pieH * 0.8, tob.z + H * 0.035);
    }
    // Cadera (pantalón o falda) y tronco
    if (a.falda) {
        const g = new THREE.CylinderGeometry(anchoH * 0.85, anchoH * 1.15, H * 0.15, 12);
        if (sentado) g.scale(1.02, 0.5, 1.45); // sentada: sobre los muslos, sin colgar por debajo del asiento
        const c = tronco(0, caderaY - H * 0.03, 0); pieza(g, a.pantalon, c.x, sentado ? caderaS + H * 0.012 : c.y, sentado ? c.z + H * 0.07 : c.z);
    } else { const c = tronco(0, caderaY + 0.01, 0); pieza(new THREE.CapsuleGeometry(0.5, 0.5, 2, 10).scale(anchoH * 1.75, H * 0.1, fondo * 1.9), a.pantalon, c.x, c.y, c.z); }
    const tc = tronco(0, (caderaY + hombroY) / 2 + 0.02 * H, 0);
    pieza(new THREE.CapsuleGeometry(0.5, 0.6, 3, 12).scale(anchoH * 1.9, (hombroY - caderaY) / 1.4, fondo * 2), a.ropa, tc.x, tc.y, tc.z);
    // Brazos: manga (ropa) + antebrazo (piel o manga larga) + mano
    for (const s of [-1, 1]) {
        const arriba = mano && s === 1, hom = tronco(s * (anchoH + rBrazo * 0.6), hombroY - rBrazo, 0);
        let codo, muneca;
        if (arriba) { codo = tronco(s * (anchoH + rBrazo * 1.2), hombroY + brazo1 * 0.9, 0.02); muneca = tronco(s * (anchoH + rBrazo), hombroY + brazo1 + brazo2 * 0.95, 0.03); }
        else if (sentado) { codo = tronco(s * (anchoH + rBrazo * 0.9), hombroY - brazo1, 0.04); muneca = v(s * (anchoH * 0.7), codo.y + 0.02, pz + brazo2 * 0.95); } // manos en las piernas
        else { codo = tronco(s * (anchoH + rBrazo * 1.1), hombroY - brazo1, 0.01); muneca = tronco(s * (anchoH + rBrazo * 1.2), hombroY - brazo1 - brazo2, 0.03); }
        hueso(hom, codo, rBrazo, a.ropa); hueso(codo, muneca, rBrazo * 0.9, a.mangaLarga ? a.ropa : a.piel);
        pieza(new THREE.SphereGeometry(rBrazo * 1.25, 8, 6), a.piel, muneca.x, muneca.y, muneca.z);
    }
    // Cuello y cabeza
    const cu = tronco(0, hombroY + 0.01, 0);
    pieza(new THREE.CylinderGeometry(r * 0.35, r * 0.4, r * 0.6, 8), a.piel, cu.x, cu.y + r * 0.15, cu.z);
    const c = tronco(0, cabezaY, 0);
    pieza(new THREE.SphereGeometry(r, 14, 10).scale(1, 1.06, 1), a.piel, c.x, c.y, c.z);
    for (const s of [-1, 1]) pieza(new THREE.SphereGeometry(r * 0.12, 6, 5), '#24201c', c.x + s * r * 0.36, c.y + r * 0.08, c.z + r * 0.9);
    pieza(new THREE.BoxGeometry(r * 0.34, r * 0.06, r * 0.05), '#a14a3c', c.x, c.y - r * 0.38, c.z + r * 0.9); // boca
    if (a.gafas) {
        for (const s of [-1, 1]) pieza(new THREE.TorusGeometry(r * 0.2, r * 0.035, 4, 12), '#222222', c.x + s * r * 0.36, c.y + r * 0.08, c.z + r * 0.98);
        pieza(new THREE.BoxGeometry(r * 0.3, r * 0.04, r * 0.04), '#222222', c.x, c.y + r * 0.1, c.z + r * 0.99);
    }
    peinado(a, r, c, pieza);
    return { geo: mergeGeometries(piezas), ojos: c.y + r * 0.08, z: c.z };
}

function peinado(a, r, c, pieza) {
    const p = a.pelo, esfera = (rad, x, y, z, sx = 1, sy = 1, sz = 1) => pieza(new THREE.SphereGeometry(rad, 10, 7).scale(sx, sy, sz), p, c.x + x, c.y + y, c.z + z);
    // casquete: media esfera algo inclinada hacia atrás
    const cas = new THREE.SphereGeometry(r * 1.07, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52).rotateX(-0.3);
    pieza(cas, p, c.x, c.y + r * 0.04, c.z - r * 0.04);
    const caja = (w, h, d, x, y, z) => pieza(new THREE.BoxGeometry(w, h, d), p, c.x + x, c.y + y, c.z + z);
    switch (a.peinado) {
        case 'largo': caja(r * 2, r * 2.1, r * 0.55, 0, -r * 0.65, -r * 0.62); break;
        case 'largoRizado': caja(r * 2.1, r * 1.9, r * 0.6, 0, -r * 0.55, -r * 0.6); [-0.8, 0, 0.8].forEach(x => esfera(r * 0.42, x * r, -r * 1.45, -r * 0.55)); break;
        case 'melena': caja(r * 2.05, r * 1.25, r * 0.6, 0, -r * 0.3, -r * 0.55); break;
        case 'coleta': esfera(r * 0.33, 0, r * 0.25, -r * 1.05); pieza(new THREE.CapsuleGeometry(r * 0.22, r * 1.1, 2, 6), p, c.x, c.y - r * 0.6, c.z - r * 1.12); break;
        case 'mono': esfera(r * 0.46, 0, r * 0.72, -r * 0.62); break;
        case 'dosColetas': [-1, 1].forEach(s => { esfera(r * 0.3, s * r * 1.02, -r * 0.05, -r * 0.25); pieza(new THREE.CapsuleGeometry(r * 0.18, r * 0.8, 2, 6), p, c.x + s * r * 1.08, c.y - r * 0.6, c.z - r * 0.25); }); break;
        case 'flequillo': caja(r * 1.5, r * 0.32, r * 0.35, 0, r * 0.62, r * 0.72); break;
        case 'rizado': [[0, 1, 0.1], [0.6, 0.8, 0.2], [-0.6, 0.8, 0.2], [0.5, 0.75, -0.5], [-0.5, 0.75, -0.5], [0, 0.85, -0.6], [0.85, 0.3, -0.2], [-0.85, 0.3, -0.2]].forEach(([x, y, z]) => esfera(r * 0.38, x * r, y * r, z * r)); break;
        default: break; // corto y rapado: solo el casquete
    }
}

/**
 * Malla de una persona. `d` = { estatura, sexo, semilla, profe, asiento (alto del asiento), pz (avance al sentarse) }.
 * Devuelve { geo, ojos: { pie, sentado, z } } (z = avance de la cabeza sentado, para poner ahí la cámara).
 */
export function crearPersona(d) {
    const a = aspecto(d);
    const p0 = cuerpo(d, a, { sentado: false, mano: false }), p1 = cuerpo(d, a, { sentado: true, mano: false });
    const p2 = cuerpo(d, a, { sentado: false, mano: true }), p3 = cuerpo(d, a, { sentado: true, mano: true });
    const resta = (x, y, attr) => { const A = x.geo.attributes[attr].array, B = y.geo.attributes[attr].array, out = new Float32Array(A.length); for (let i = 0; i < A.length; i++) out[i] = A[i] - B[i]; return new THREE.BufferAttribute(out, 3); };
    const geo = p0.geo;
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = [resta(p1, p0, 'position'), resta(p2, p0, 'position'), resta(p3, p1, 'position')];
    geo.morphAttributes.normal = [resta(p1, p0, 'normal'), resta(p2, p0, 'normal'), resta(p3, p1, 'normal')];
    [p1, p2, p3].forEach(x => x.geo.dispose());
    geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.5; // que no desaparezca al sentarse o alzar la mano
    return { geo, ojos: { pie: p0.ojos, sentado: p1.ojos, z: p1.z } };
}
