// Personajes 3D del «Asedio al castillo» (dinámica de aula). Hechos con primitivas de three.js,
// sin ficheros: un esqueleto sencillo (cuerpo, cabeza, brazos, piernas) con animaciones por código.
import * as THREE from 'three';

export const PERSONAJES = [
    { id: 'caballero', nombre: 'Sir Galante', tipo: 'Caballero', emoji: '🛡️' },
    { id: 'maga', nombre: 'Maga Estrella', tipo: 'Hechicera', emoji: '🔮' },
    { id: 'pirata', nombre: 'Capitana Coral', tipo: 'Pirata', emoji: '🦜' },
    { id: 'vikingo', nombre: 'Bjorn Trueno', tipo: 'Vikingo', emoji: '🪓' },
    { id: 'robot', nombre: 'Robo-9000', tipo: 'Robot', emoji: '🤖' },
    { id: 'ninja', nombre: 'Sombra', tipo: 'Ninja', emoji: '🥷' },
    { id: 'dragon', nombre: 'Chispa', tipo: 'Dragoncito', emoji: '🐉' },
    { id: 'astronauta', nombre: 'Nova', tipo: 'Astronauta', emoji: '🚀' },
];
export const personajeDe = (id) => PERSONAJES.find(p => p.id === id) || PERSONAJES[0];

// Materiales compartidos (uno por combinación de parámetros)
export function fabricaMateriales() {
    const cache = new Map();
    return (hex, o = {}) => {
        const k = `${hex}|${o.r ?? 0.62}|${o.m ?? 0}|${o.e ?? 0}|${o.ei ?? 1}|${o.o ?? 1}|${o.ds ? 1 : 0}`;
        if (!cache.has(k)) {
            cache.set(k, new THREE.MeshStandardMaterial({
                color: hex, roughness: o.r ?? 0.62, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1,
                transparent: (o.o ?? 1) < 1, opacity: o.o ?? 1, depthWrite: (o.o ?? 1) >= 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide,
            }));
        }
        return cache.get(k);
    };
}

const malla = (geo, mat, x, y, z, padre) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (padre) padre.add(m);
    return m;
};
const grupo = (x, y, z, padre) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (padre) padre.add(g); return g; };

function ojos(M, cabeza, { z = 0.215, y = 0.03, sep = 0.085, r = 0.055, iris = 0x1b1b2f, achinar = 1 } = {}) {
    for (const s of [-1, 1]) {
        const b = malla(new THREE.SphereGeometry(r, 14, 10), M(0xffffff, { r: 0.25 }), sep * s, y, z, cabeza);
        b.scale.set(1, achinar, 0.6);
        const p = malla(new THREE.SphereGeometry(r * 0.62, 12, 8), M(iris, { r: 0.2 }), sep * s, y - 0.004, z + r * 0.36, cabeza);
        p.scale.set(1, achinar, 0.7);
        malla(new THREE.SphereGeometry(r * 0.2, 6, 6), M(0xffffff, { e: 0xffffff, ei: 0.6 }), sep * s + r * 0.22, y + r * 0.22 * achinar, z + r * 0.62, cabeza);
    }
}
function sonrisa(M, cabeza, y = -0.085, z = 0.228, color = 0x7f1d1d) {
    const m = malla(new THREE.TorusGeometry(0.052, 0.013, 6, 14, Math.PI), M(color), 0, y, z, cabeza);
    m.rotation.z = Math.PI;
    m.castShadow = false;
    return m;
}
function mejillas(M, cabeza) {
    for (const s of [-1, 1]) {
        const m = malla(new THREE.SphereGeometry(0.04, 8, 6), M(0xff8fa3, { o: 0.55 }), 0.15 * s, -0.04, 0.19, cabeza);
        m.scale.z = 0.3; m.castShadow = false;
    }
}

// Cuerpo humano básico. o: colores (hex o material) de cada parte
function humanoide(M, o) {
    const mm = (x) => (x && x.isMaterial ? x : M(x));
    const raiz = new THREE.Group();
    const cuerpo = grupo(0, 0, 0, raiz);
    const piernas = [];
    for (const s of [-1, 1]) {
        const p = grupo(0.13 * s, 0.78, 0, cuerpo);
        malla(new THREE.CapsuleGeometry(0.105, 0.4, 4, 10), mm(o.pantalon), 0, -0.32, 0, p);
        const bota = malla(new THREE.BoxGeometry(0.2, 0.15, 0.3), mm(o.botas), 0, -0.68, 0.04, p);
        bota.geometry.translate(0, 0, 0);
        piernas.push(p);
        if (o.sinPiernas) p.visible = false;
    }
    let torso = null;
    if (!o.sinTorso) {
        torso = malla(new THREE.CylinderGeometry(0.25, 0.29, 0.62, 16), mm(o.camisa), 0, 1.1, 0, cuerpo);
        torso.scale.z = 0.78;
        malla(new THREE.SphereGeometry(0.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mm(o.camisa), 0, 1.41, 0, cuerpo).scale.set(1, 0.35, 0.78);
    }
    const brazos = [];
    for (const s of [-1, 1]) {
        const b = grupo(0.34 * s, 1.36, 0, cuerpo);
        malla(new THREE.SphereGeometry(0.1, 12, 8), mm(o.manga ?? o.camisa), 0, 0, 0, b);
        malla(new THREE.CapsuleGeometry(0.075, 0.36, 4, 8), mm(o.manga ?? o.camisa), 0, -0.25, 0, b);
        const mano = grupo(0, -0.52, 0, b);
        malla(new THREE.SphereGeometry(0.088, 12, 8), mm(o.guante ?? o.piel), 0, 0, 0, mano);
        b.userData.mano = mano;
        brazos.push(b);
    }
    const cabeza = grupo(0, 1.67, 0, cuerpo);
    if (!o.sinCabeza) {
        malla(new THREE.SphereGeometry(0.25, 22, 16), mm(o.piel), 0, 0, 0, cabeza);
        if (!o.sinCara) { ojos(M, cabeza, o.ojos); sonrisa(M, cabeza); mejillas(M, cabeza); }
        // orejas
        for (const s of [-1, 1]) malla(new THREE.SphereGeometry(0.055, 8, 6), mm(o.piel), 0.245 * s, 0, 0, cabeza).scale.set(0.5, 1, 0.8);
    }
    return { raiz, cuerpo, piernas, brazos, cabeza, torso, extras: [] };
}

// ─────────────────────────── Personajes ───────────────────────────
function caballero(M, color) {
    const metal = M(0xc5ced8, { m: 0.85, r: 0.28 });
    const p = humanoide(M, { piel: 0xf2c79b, camisa: metal, manga: metal, pantalon: 0x6b7280, botas: M(0x8d99a6, { m: 0.8, r: 0.35 }), guante: M(0x9aa5b1, { m: 0.8, r: 0.35 }) });
    const c = p.cabeza;
    const casco = malla(new THREE.SphereGeometry(0.275, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), metal, 0, 0.02, 0, c);
    casco.scale.set(1, 1.05, 1.02);
    malla(new THREE.BoxGeometry(0.05, 0.17, 0.05), metal, 0, 0.01, 0.262, c);
    malla(new THREE.TorusGeometry(0.272, 0.022, 6, 28), M(0xfbbf24, { m: 0.7, r: 0.3 }), 0, 0.03, 0, c).rotation.x = Math.PI / 2;
    // penacho
    for (let i = 0; i < 5; i++) {
        const pl = malla(new THREE.SphereGeometry(0.07, 10, 8), M(color), 0, 0.3 + Math.sin(i * 0.7) * 0.06, 0.12 - i * 0.075, c);
        pl.scale.set(0.7, 1.4, 1);
    }
    // capa
    const capa = malla(new THREE.PlaneGeometry(0.62, 0.95, 4, 6), M(color, { ds: true }), 0, 1.0, -0.25, p.cuerpo);
    capa.rotation.x = 0.12; p.extras.push({ tipo: 'capa', obj: capa });
    // escudo
    const esc = grupo(0, -0.05, 0.16, p.brazos[0].userData.mano);
    const disco = malla(new THREE.CylinderGeometry(0.27, 0.22, 0.05, 6), M(color, { r: 0.45 }), 0, 0, 0, esc);
    disco.rotation.x = Math.PI / 2;
    malla(new THREE.TorusGeometry(0.255, 0.025, 6, 6), M(0xfbbf24, { m: 0.7, r: 0.3 }), 0, 0, 0.03, esc).rotation.z = Math.PI / 6;
    malla(new THREE.BoxGeometry(0.06, 0.3, 0.02), M(0xfbbf24, { m: 0.7 }), 0, 0, 0.035, esc);
    malla(new THREE.BoxGeometry(0.22, 0.06, 0.02), M(0xfbbf24, { m: 0.7 }), 0, 0.04, 0.035, esc);
    // espada
    const esp = grupo(0, 0, 0, p.brazos[1].userData.mano);
    esp.rotation.x = 1.75;
    malla(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), M(0x78350f), 0, 0, 0, esp);
    malla(new THREE.BoxGeometry(0.26, 0.05, 0.06), M(0xfbbf24, { m: 0.7, r: 0.3 }), 0, 0.11, 0, esp);
    malla(new THREE.BoxGeometry(0.07, 0.75, 0.02), M(0xe5e7eb, { m: 0.95, r: 0.15 }), 0, 0.5, 0, esp);
    malla(new THREE.SphereGeometry(0.04, 8, 6), M(0xfbbf24, { m: 0.7 }), 0, -0.11, 0, esp);
    return p;
}

function maga(M, color) {
    const tunica = 0x5b21b6;
    const p = humanoide(M, { piel: 0xffdbac, camisa: tunica, manga: tunica, pantalon: tunica, botas: tunica, sinPiernas: true });
    const t = malla(new THREE.CylinderGeometry(0.27, 0.56, 1.05, 20), M(tunica), 0, 0.55, 0, p.cuerpo);
    t.castShadow = true;
    malla(new THREE.TorusGeometry(0.56, 0.035, 6, 28), M(color, { e: color, ei: 0.25 }), 0, 0.04, 0, p.cuerpo).rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) {
        const a = i * 0.9;
        const st = malla(new THREE.OctahedronGeometry(0.045), M(0xfde047, { e: 0xfde047, ei: 0.5 }), Math.sin(a) * 0.43, 0.25 + (i % 3) * 0.22, Math.cos(a) * 0.43, p.cuerpo);
        st.scale.z = 0.4; st.lookAt(Math.sin(a) * 2, st.position.y, Math.cos(a) * 2);
    }
    const c = p.cabeza;
    const pelo = malla(new THREE.SphereGeometry(0.27, 16, 12), M(0xe2e8f0), 0, 0.03, -0.05, c);
    pelo.scale.set(1, 1, 0.95);
    malla(new THREE.BoxGeometry(0.44, 0.55, 0.12), M(0xe2e8f0), 0, -0.25, -0.17, c);
    malla(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 28), M(0x4c1d95), 0, 0.2, 0, c);
    malla(new THREE.CylinderGeometry(0.27, 0.285, 0.08, 20), M(color), 0, 0.25, 0, c);
    const cono = malla(new THREE.CylinderGeometry(0.02, 0.27, 0.62, 20), M(0x4c1d95), 0, 0.5, -0.03, c);
    cono.rotation.x = -0.18;
    malla(new THREE.OctahedronGeometry(0.06), M(0xfde047, { e: 0xfde047, ei: 0.8 }), 0, 0.8, -0.09, c);
    // báculo
    const b = grupo(0, 0, 0, p.brazos[1].userData.mano);
    malla(new THREE.CylinderGeometry(0.025, 0.03, 1.55, 8), M(0x78350f), 0, 0.12, 0, b);
    const cristal = malla(new THREE.OctahedronGeometry(0.12), M(color, { e: color, ei: 1.2, r: 0.2 }), 0, 0.98, 0, b);
    cristal.scale.y = 1.5;
    p.extras.push({ tipo: 'gira', obj: cristal });
    malla(new THREE.TorusGeometry(0.11, 0.015, 6, 16), M(0xfbbf24, { m: 0.8 }), 0, 0.9, 0, b).rotation.x = Math.PI / 2;
    return p;
}

function pirata(M, color) {
    const p = humanoide(M, { piel: 0xc68642, camisa: 0xf5f5f4, manga: 0xf5f5f4, pantalon: 0x1e3a8a, botas: 0x292524 });
    for (const y of [0.92, 1.08, 1.24]) {
        const r = malla(new THREE.TorusGeometry(0.272, 0.022, 6, 22), M(color), 0, y, 0, p.cuerpo);
        r.rotation.x = Math.PI / 2; r.scale.y = 0.78;
    }
    const cinto = malla(new THREE.TorusGeometry(0.29, 0.035, 6, 22), M(0x1c1917), 0, 0.82, 0, p.cuerpo);
    cinto.rotation.x = Math.PI / 2; cinto.scale.y = 0.8;
    malla(new THREE.BoxGeometry(0.09, 0.08, 0.03), M(0xfbbf24, { m: 0.8, r: 0.3 }), 0, 0.82, 0.24, p.cuerpo);
    const c = p.cabeza;
    // pelo largo
    malla(new THREE.SphereGeometry(0.262, 16, 12), M(0x3f1d0b), 0, 0.03, -0.04, c);
    malla(new THREE.BoxGeometry(0.42, 0.42, 0.1), M(0x3f1d0b), 0, -0.24, -0.18, c);
    // sombrero
    const ala = malla(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 24), M(0x1c1917), 0, 0.2, 0, c);
    ala.scale.z = 0.72;
    malla(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 18), M(0x1c1917), 0, 0.32, 0, c);
    malla(new THREE.CylinderGeometry(0.262, 0.262, 0.05, 18), M(color), 0, 0.24, 0, c);
    malla(new THREE.SphereGeometry(0.055, 10, 8), M(0xffffff), 0, 0.33, 0.23, c);
    for (const s of [-1, 1]) {
        const h = malla(new THREE.BoxGeometry(0.34, 0.1, 0.03), M(0x1c1917), 0.2 * s, 0.25, 0, c);
        h.rotation.y = Math.PI / 2; h.rotation.x = 0.5 * s;
    }
    // parche
    const parche = malla(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 14), M(0x0c0a09), 0.085, 0.03, 0.25, c);
    parche.rotation.x = Math.PI / 2;
    const cinta = malla(new THREE.TorusGeometry(0.254, 0.009, 4, 28), M(0x0c0a09), 0, 0.06, 0, c);
    cinta.rotation.set(Math.PI / 2, 0.35, 0);
    // sable
    const s = grupo(0, 0, 0, p.brazos[1].userData.mano);
    s.rotation.x = 1.75;
    malla(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 8), M(0x451a03), 0, 0, 0, s);
    malla(new THREE.TorusGeometry(0.08, 0.012, 6, 12, Math.PI), M(0xfbbf24, { m: 0.8 }), 0, 0.02, 0, s);
    const hoja = malla(new THREE.TorusGeometry(0.55, 0.03, 4, 18, 0.95), M(0xe5e7eb, { m: 0.95, r: 0.15 }), -0.55, 0.1, 0, s);
    hoja.scale.z = 0.4;
    // loro en el hombro
    const loro = grupo(-0.36, 1.5, -0.02, p.cuerpo);
    malla(new THREE.SphereGeometry(0.085, 12, 10), M(0x16a34a), 0, 0, 0, loro).scale.set(0.9, 1.3, 0.9);
    const cl = grupo(0, 0.13, 0.02, loro);
    malla(new THREE.SphereGeometry(0.065, 12, 10), M(0xdc2626), 0, 0, 0, cl);
    const pico = malla(new THREE.ConeGeometry(0.025, 0.07, 8), M(0xfacc15), 0, -0.01, 0.07, cl);
    pico.rotation.x = Math.PI / 2 + 0.4;
    for (const s2 of [-1, 1]) malla(new THREE.SphereGeometry(0.012, 6, 6), M(0x000000), 0.035 * s2, 0.02, 0.05, cl);
    const cola = malla(new THREE.BoxGeometry(0.06, 0.18, 0.02), M(0x2563eb), 0, -0.14, -0.06, loro);
    cola.rotation.x = 0.5;
    p.extras.push({ tipo: 'loro', obj: loro });
    return p;
}

function vikingo(M, color) {
    const p = humanoide(M, { piel: 0xf1c27d, camisa: 0x7c4a2d, manga: 0x7c4a2d, pantalon: 0x57534e, botas: 0x44403c, guante: 0x5b3a22 });
    const piel = malla(new THREE.TorusGeometry(0.27, 0.09, 8, 20), M(0x9ca3af, { r: 1 }), 0, 1.36, 0, p.cuerpo);
    piel.rotation.x = Math.PI / 2;
    const cinto = malla(new THREE.TorusGeometry(0.29, 0.04, 6, 22), M(0x3f2a1a), 0, 0.84, 0, p.cuerpo);
    cinto.rotation.x = Math.PI / 2; cinto.scale.y = 0.8;
    const c = p.cabeza;
    const metal = M(0x9ca3af, { m: 0.85, r: 0.3 });
    malla(new THREE.SphereGeometry(0.275, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), metal, 0, 0.03, 0, c);
    malla(new THREE.TorusGeometry(0.272, 0.025, 6, 28), M(0xfbbf24, { m: 0.7, r: 0.3 }), 0, 0.04, 0, c).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
        const cuerno = grupo(0.24 * s, 0.13, 0, c);
        const a = malla(new THREE.ConeGeometry(0.065, 0.22, 10), M(0xfef3c7, { r: 0.4 }), 0.07 * s, 0.06, 0, cuerno);
        a.rotation.z = -1.0 * s;
        const b = malla(new THREE.ConeGeometry(0.04, 0.16, 10), M(0xfef3c7, { r: 0.4 }), 0.15 * s, 0.2, 0, cuerno);
        b.rotation.z = -0.3 * s;
    }
    const barba = malla(new THREE.SphereGeometry(0.2, 14, 12), M(0xea580c, { r: 0.95 }), 0, -0.16, 0.12, c);
    barba.scale.set(1.05, 1.15, 0.7);
    for (const s of [-1, 1]) {
        const tr = malla(new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), M(0xea580c, { r: 0.95 }), 0.08 * s, -0.38, 0.14, c);
        tr.rotation.z = 0.1 * s;
        const bi = malla(new THREE.CapsuleGeometry(0.03, 0.1, 4, 6), M(0xea580c, { r: 0.95 }), 0.07 * s, -0.06, 0.225, c);
        bi.rotation.z = Math.PI / 2 + 0.4 * s;
    }
    // escudo a la espalda
    const esc = malla(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), M(color, { r: 0.5 }), 0, 1.1, -0.29, p.cuerpo);
    esc.rotation.x = Math.PI / 2;
    malla(new THREE.SphereGeometry(0.08, 10, 8), metal, 0, 1.1, -0.33, p.cuerpo);
    malla(new THREE.TorusGeometry(0.35, 0.025, 6, 24), metal, 0, 1.1, -0.29, p.cuerpo);
    // hacha
    const h = grupo(0, 0, 0, p.brazos[1].userData.mano);
    h.rotation.x = 1.75;
    malla(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 8), M(0x78350f), 0, 0.3, 0, h);
    const forma = new THREE.Shape();
    forma.moveTo(0, -0.08); forma.quadraticCurveTo(0.12, -0.16, 0.22, -0.2); forma.quadraticCurveTo(0.28, 0, 0.22, 0.2); forma.quadraticCurveTo(0.12, 0.16, 0, 0.08); forma.lineTo(0, -0.08);
    const hoja = malla(new THREE.ExtrudeGeometry(forma, { depth: 0.03, bevelEnabled: false }), M(0xd1d5db, { m: 0.9, r: 0.2 }), 0.02, 0.62, -0.015, h);
    hoja.castShadow = true;
    return p;
}

function robot(M, color) {
    const metal = M(0x94a3b8, { m: 0.75, r: 0.32 });
    const claro = M(0xe2e8f0, { m: 0.6, r: 0.35 });
    const p = humanoide(M, { piel: metal, camisa: claro, manga: metal, pantalon: metal, botas: M(0x475569, { m: 0.7 }), guante: M(0x475569, { m: 0.7 }), sinTorso: true, sinCabeza: true });
    malla(new THREE.BoxGeometry(0.56, 0.62, 0.4), claro, 0, 1.1, 0, p.cuerpo);
    const pantalla = malla(new THREE.BoxGeometry(0.3, 0.2, 0.02), M(color, { e: color, ei: 0.9 }), 0, 1.16, 0.205, p.cuerpo);
    p.extras.push({ tipo: 'parpadeo', obj: pantalla, base: 0.9 });
    for (let i = 0; i < 3; i++) malla(new THREE.SphereGeometry(0.025, 8, 6), M([0xef4444, 0xfacc15, 0x22c55e][i], { e: [0xef4444, 0xfacc15, 0x22c55e][i], ei: 0.8 }), -0.08 + i * 0.08, 0.96, 0.205, p.cuerpo);
    const c = p.cabeza;
    malla(new THREE.BoxGeometry(0.48, 0.4, 0.4), claro, 0, 0.02, 0, c);
    malla(new THREE.BoxGeometry(0.4, 0.26, 0.02), M(0x0f172a, { r: 0.2 }), 0, 0.02, 0.205, c);
    for (const s of [-1, 1]) {
        const o = malla(new THREE.CapsuleGeometry(0.035, 0.05, 4, 8), M(0x22d3ee, { e: 0x22d3ee, ei: 1.3 }), 0.09 * s, 0.05, 0.215, c);
        o.rotation.z = Math.PI / 2;
        p.extras.push({ tipo: 'ojoRobot', obj: o });
        const oreja = malla(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 14), metal, 0.26 * s, 0.02, 0, c);
        oreja.rotation.z = Math.PI / 2;
    }
    malla(new THREE.BoxGeometry(0.16, 0.025, 0.01), M(0x22d3ee, { e: 0x22d3ee, ei: 1 }), 0, -0.05, 0.217, c);
    malla(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), metal, 0, 0.32, 0, c);
    const bola = malla(new THREE.SphereGeometry(0.045, 10, 8), M(0xef4444, { e: 0xef4444, ei: 1 }), 0, 0.45, 0, c);
    p.extras.push({ tipo: 'parpadeo', obj: bola, base: 1, rapido: true });
    return p;
}

function ninja(M, color) {
    const tela = 0x1e293b;
    const p = humanoide(M, { piel: 0xe0ac69, camisa: tela, manga: tela, pantalon: tela, botas: 0x0f172a, guante: 0x0f172a, sinCara: true, sinCabeza: true });
    const c = p.cabeza;
    malla(new THREE.SphereGeometry(0.262, 22, 16), M(tela), 0, 0, 0, c);
    const banda = malla(new THREE.CylinderGeometry(0.266, 0.266, 0.12, 22, 1, true, -1.0, 2.0), M(0xe0ac69, { ds: true }), 0, 0.03, 0, c);
    banda.castShadow = false;
    ojos(M, c, { z: 0.235, y: 0.03, sep: 0.085, r: 0.05, achinar: 0.62 });
    for (const s of [-1, 1]) {
        const ceja = malla(new THREE.BoxGeometry(0.08, 0.018, 0.02), M(0x0f172a), 0.085 * s, 0.075, 0.255, c);
        ceja.rotation.z = -0.3 * s;
    }
    malla(new THREE.TorusGeometry(0.27, 0.028, 6, 28), M(color), 0, 0.12, 0, c).rotation.x = Math.PI / 2;
    const nudo = grupo(0, 0.12, -0.27, c);
    for (const s of [-1, 1]) {
        const cola = malla(new THREE.BoxGeometry(0.06, 0.32, 0.015), M(color, { ds: true }), 0.04 * s, -0.14, -0.02, nudo);
        cola.rotation.z = 0.25 * s;
        p.extras.push({ tipo: 'cinta', obj: cola, s });
    }
    const faja = malla(new THREE.TorusGeometry(0.29, 0.045, 6, 22), M(color), 0, 0.85, 0, p.cuerpo);
    faja.rotation.x = Math.PI / 2; faja.scale.y = 0.8;
    // katanas cruzadas a la espalda
    for (const s of [-1, 1]) {
        const k = grupo(0, 1.12, -0.26, p.cuerpo);
        k.rotation.z = 0.65 * s;
        malla(new THREE.BoxGeometry(0.04, 0.85, 0.02), M(0xe5e7eb, { m: 0.95, r: 0.15 }), 0, 0.05, 0, k);
        malla(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), M(0x111827), 0, 0.56, 0, k);
        malla(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), M(0xfbbf24, { m: 0.8 }), 0, 0.46, 0, k);
    }
    // estrella ninja en la mano
    const est = grupo(0, 0, 0.1, p.brazos[1].userData.mano);
    for (let i = 0; i < 4; i++) {
        const punta = malla(new THREE.ConeGeometry(0.035, 0.12, 4), M(0xcbd5e1, { m: 0.9, r: 0.2 }), 0, 0, 0, est);
        punta.rotation.z = i * Math.PI / 2; punta.translateY(0.06);
    }
    p.extras.push({ tipo: 'gira', obj: est });
    return p;
}

function dragon(M, color) {
    const verde = M(0x22c55e, { r: 0.55 });
    const crema = M(0xfef3c7, { r: 0.6 });
    const raiz = new THREE.Group();
    const cuerpo = grupo(0, 0, 0, raiz);
    malla(new THREE.SphereGeometry(0.42, 22, 16), verde, 0, 0.85, 0, cuerpo).scale.set(1, 1.15, 0.95);
    malla(new THREE.SphereGeometry(0.34, 18, 14), crema, 0, 0.8, 0.14, cuerpo).scale.set(0.95, 1.1, 0.8);
    const piernas = [];
    for (const s of [-1, 1]) {
        const pg = grupo(0.22 * s, 0.45, 0, cuerpo);
        malla(new THREE.CapsuleGeometry(0.12, 0.18, 4, 10), verde, 0, -0.18, 0, pg);
        for (let i = -1; i <= 1; i++) {
            const u = malla(new THREE.ConeGeometry(0.03, 0.08, 6), crema, i * 0.06, -0.38, 0.12, pg);
            u.rotation.x = Math.PI / 2;
        }
        piernas.push(pg);
    }
    const brazos = [];
    for (const s of [-1, 1]) {
        const b = grupo(0.36 * s, 1.08, 0.08, cuerpo);
        malla(new THREE.CapsuleGeometry(0.07, 0.2, 4, 8), verde, 0, -0.14, 0, b);
        const mano = grupo(0, -0.3, 0, b);
        malla(new THREE.SphereGeometry(0.08, 10, 8), verde, 0, 0, 0, mano);
        b.userData.mano = mano;
        brazos.push(b);
    }
    const cabeza = grupo(0, 1.55, 0.05, cuerpo);
    malla(new THREE.SphereGeometry(0.3, 22, 16), verde, 0, 0, 0, cabeza);
    malla(new THREE.SphereGeometry(0.2, 18, 14), verde, 0, -0.08, 0.22, cabeza).scale.set(1, 0.75, 1.15);
    for (const s of [-1, 1]) malla(new THREE.SphereGeometry(0.022, 6, 6), M(0x14532d), 0.06 * s, -0.04, 0.44, cabeza);
    ojos(M, cabeza, { z: 0.22, y: 0.1, sep: 0.12, r: 0.075, iris: 0x7c2d12 });
    const boca = malla(new THREE.TorusGeometry(0.08, 0.012, 6, 14, Math.PI), M(0x14532d), 0, -0.14, 0.38, cabeza);
    boca.rotation.z = Math.PI;
    for (const s of [-1, 1]) {
        const cu = malla(new THREE.ConeGeometry(0.05, 0.2, 10), crema, 0.13 * s, 0.27, -0.06, cabeza);
        cu.rotation.x = -0.5; cu.rotation.z = -0.2 * s;
    }
    // púas del lomo
    for (let i = 0; i < 5; i++) {
        const pu = malla(new THREE.ConeGeometry(0.06, 0.15, 6), M(color), 0, 1.3 - i * 0.2, -0.36 + Math.abs(i - 1.5) * 0.02, cuerpo);
        pu.rotation.x = -0.9 - i * 0.15;
    }
    // alas
    const forma = new THREE.Shape();
    forma.moveTo(0, 0); forma.lineTo(0.75, 0.45); forma.lineTo(0.7, 0.05); forma.lineTo(0.55, -0.12); forma.lineTo(0.38, -0.05); forma.lineTo(0.22, -0.15); forma.lineTo(0, 0);
    const geoAla = new THREE.ShapeGeometry(forma);
    const alas = [];
    for (const s of [-1, 1]) {
        const a = grupo(0.14 * s, 1.15, -0.3, cuerpo);
        const m = malla(geoAla, M(color, { ds: true, r: 0.5 }), 0, 0, 0, a);
        m.scale.x = s;
        alas.push(a);
    }
    // cola
    const cola = grupo(0, 0.55, -0.35, cuerpo);
    let prev = cola;
    for (let i = 0; i < 4; i++) {
        const seg = grupo(0, 0, i ? -0.17 : 0, prev);
        malla(new THREE.SphereGeometry(0.13 - i * 0.025, 12, 10), verde, 0, 0, 0, seg);
        prev = seg;
    }
    const punta = malla(new THREE.ConeGeometry(0.09, 0.18, 4), M(color), 0, 0, -0.14, prev);
    punta.rotation.x = -Math.PI / 2;
    return { raiz, cuerpo, piernas, brazos, cabeza, torso: null, extras: [{ tipo: 'alas', obj: alas }, { tipo: 'cola', obj: cola }], brazosCortos: true };
}

function astronauta(M, color) {
    const blanco = 0xf8fafc;
    const p = humanoide(M, { piel: 0xffdbac, camisa: blanco, manga: blanco, pantalon: 0xf1f5f9, botas: 0x94a3b8, guante: 0x94a3b8 });
    const c = p.cabeza;
    malla(new THREE.SphereGeometry(0.262, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), M(0x92400e), 0, 0.03, -0.02, c);
    const casco = malla(new THREE.SphereGeometry(0.37, 26, 20), M(0xbfdbfe, { o: 0.22, r: 0.05, m: 0.1 }), 0, 0.02, 0.02, c);
    casco.castShadow = false;
    malla(new THREE.TorusGeometry(0.27, 0.05, 8, 24), M(0xcbd5e1, { m: 0.6, r: 0.3 }), 0, -0.3, 0, c).rotation.x = Math.PI / 2;
    malla(new THREE.BoxGeometry(0.44, 0.52, 0.22), M(blanco), 0, 1.15, -0.3, p.cuerpo);
    malla(new THREE.BoxGeometry(0.46, 0.08, 0.23), M(color), 0, 1.25, -0.3, p.cuerpo);
    malla(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), M(0x94a3b8), 0.15, 1.55, -0.32, p.cuerpo);
    const luz = malla(new THREE.SphereGeometry(0.03, 8, 6), M(color, { e: color, ei: 1.2 }), 0.15, 1.71, -0.32, p.cuerpo);
    p.extras.push({ tipo: 'parpadeo', obj: luz, base: 1.2, rapido: true });
    malla(new THREE.BoxGeometry(0.22, 0.14, 0.04), M(0xe2e8f0), 0, 1.13, 0.235, p.cuerpo);
    for (let i = 0; i < 3; i++) malla(new THREE.BoxGeometry(0.04, 0.04, 0.02), M([0xef4444, 0x22c55e, 0x3b82f6][i], { e: [0xef4444, 0x22c55e, 0x3b82f6][i], ei: 0.7 }), -0.06 + i * 0.06, 1.13, 0.26, p.cuerpo);
    for (const b of p.brazos) malla(new THREE.TorusGeometry(0.082, 0.02, 6, 14), M(color), 0, -0.2, 0, b).rotation.x = Math.PI / 2;
    for (const pg of p.piernas) malla(new THREE.TorusGeometry(0.11, 0.022, 6, 14), M(color), 0, -0.3, 0, pg).rotation.x = Math.PI / 2;
    return p;
}

const CONSTRUCTORES = { caballero, maga, pirata, vikingo, robot, ninja, dragon, astronauta };

// Crea un personaje listo para la escena: { grupo, setEstado(estado, segundos), update(t, dt) }
// Estados: idle, celebrar, triste, apuntar, golpe, saludar
export function crearPersonaje(id, color, M) {
    const colorN = new THREE.Color(color).getHex();
    const p = (CONSTRUCTORES[id] || caballero)(M, colorN);
    const fase = Math.random() * 10;
    let estado = 'idle'; let t0 = 0; let fin = Infinity; let ahora = 0;
    const api = {
        grupo: p.raiz,
        id,
        get estado() { return estado; },
        setEstado(e, segundos = Infinity) { estado = e; t0 = ahora; fin = ahora + segundos; },
        update(t) {
            ahora = t;
            if (t > fin) { estado = 'idle'; fin = Infinity; t0 = t; }
            const te = t - t0;
            const [bi, bd] = p.brazos;
            const corto = p.brazosCortos ? 0.6 : 1;
            let y = Math.sin(t * 2.2 + fase) * 0.015;
            let rz = 0; let cabX = Math.sin(t * 0.9 + fase) * 0.04; let cabY = Math.sin(t * 0.6 + fase) * 0.15;
            let biZ = -(0.12 + Math.sin(t * 1.6 + fase) * 0.04); let bdZ = 0.12 + Math.sin(t * 1.6 + fase + 1) * 0.04;
            let biX = 0; let bdX = 0; let cuerpoX = 0;
            if (estado === 'celebrar') {
                y = Math.abs(Math.sin(te * 7)) * 0.38;
                biZ = -2.55 + Math.sin(te * 14) * 0.25; bdZ = 2.55 - Math.sin(te * 14) * 0.25;
                cabX = -0.15; cabY = Math.sin(te * 5) * 0.3;
            } else if (estado === 'triste') {
                y = -0.04; cabX = 0.45; cabY = Math.sin(te * 1.2) * 0.12; biZ = -0.03; bdZ = 0.03; cuerpoX = 0.12;
            } else if (estado === 'apuntar') {
                bdX = -1.45; bdZ = 0.05; cabY = 0; cabX = 0.02;
            } else if (estado === 'golpe') {
                const k = Math.exp(-te * 2.5);
                rz = Math.sin(te * 38) * 0.22 * k; biZ = -1.4 - Math.sin(te * 20) * 0.6 * k; bdZ = 1.4 + Math.sin(te * 20) * 0.6 * k;
                cabX = -0.2; y = Math.abs(Math.sin(te * 12)) * 0.1 * k;
            } else if (estado === 'saludar') {
                bdZ = 2.45 + Math.sin(te * 10) * 0.35; cabY = 0.15 * Math.sin(te * 3); y = Math.abs(Math.sin(te * 4)) * 0.06;
            }
            p.cuerpo.position.y = y;
            p.cuerpo.rotation.z = rz;
            p.cuerpo.rotation.x = cuerpoX;
            p.cabeza.rotation.x = cabX; p.cabeza.rotation.y = cabY;
            if (bi) { bi.rotation.z = biZ * corto; bi.rotation.x = biX; }
            if (bd) { bd.rotation.z = bdZ * corto; bd.rotation.x = bdX; }
            if (p.piernas.length === 2) {
                const paso = estado === 'celebrar' ? Math.sin(te * 14) * 0.25 : 0;
                p.piernas[0].rotation.x = paso; p.piernas[1].rotation.x = -paso;
            }
            for (const x of p.extras) {
                if (x.tipo === 'capa') x.obj.rotation.x = 0.12 + Math.sin(t * 2 + fase) * 0.06 + (estado === 'celebrar' ? 0.35 : 0);
                else if (x.tipo === 'gira') x.obj.rotation.y = t * 2;
                else if (x.tipo === 'parpadeo') x.obj.material.emissiveIntensity = x.base * (x.rapido ? (Math.sin(t * 6) > 0 ? 1 : 0.2) : 0.75 + Math.sin(t * 3) * 0.25);
                else if (x.tipo === 'ojoRobot') x.obj.scale.y = (Math.sin(t * 0.7 + fase) > 0.97) ? 0.15 : 1;
                else if (x.tipo === 'loro') { x.obj.rotation.y = Math.sin(t * 1.3) * 0.5; x.obj.position.y = 1.5 + Math.abs(Math.sin(t * 3)) * 0.02; }
                else if (x.tipo === 'cinta') x.obj.rotation.x = 0.3 + Math.sin(t * 4 + x.s) * 0.25;
                else if (x.tipo === 'alas') {
                    const f = estado === 'celebrar' ? Math.sin(te * 16) * 0.7 : Math.sin(t * 3 + fase) * 0.25;
                    x.obj[0].rotation.y = 0.5 + f; x.obj[1].rotation.y = -0.5 - f;
                } else if (x.tipo === 'cola') { x.obj.rotation.y = Math.sin(t * 2 + fase) * 0.4; x.obj.rotation.x = 0.4; }
            }
        },
    };
    api.update(0);
    return api;
}
