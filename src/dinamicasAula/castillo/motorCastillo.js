// ─── Asedio al castillo: motor three.js (fuera de React) ─────────────────────────
// Hasta 8 castillos en círculo alrededor de una explanada. Cada equipo construye su castillo
// pieza a pieza (cae del cielo) y dispara con su cañón: tiro parabólico SIN rozamiento, para que
// el alcance coincida con la fórmula R = v²·sen(2α)/g que calculan los alumnos.
// Los castillos que aún no se pueden atacar llevan una cúpula-escudo y la bala rebota.
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { crearPersonaje, fabricaMateriales, PERSONAJES } from './personajes';
import * as S from '../sonidos';

export const G = 9.8;
export const ANGULO = { min: 5, max: 80 };
export const VELOCIDAD = { min: 5, max: 45 };
export const TOLERANCIAS = { facil: 7, normal: 4.5, dificil: 0 };

export const PIEZAS = {
    puerta: { nombre: 'Puerta', emoji: '🚪' },
    torreFI: { nombre: 'Torre izquierda', emoji: '🏯' },
    torreFD: { nombre: 'Torre derecha', emoji: '🏯' },
    homenaje: { nombre: 'Torre del homenaje', emoji: '🏰' },
    murallaA: { nombre: 'Muralla trasera', emoji: '🧱' },
    bandera: { nombre: 'Bandera', emoji: '🚩' },
    torreAI: { nombre: 'Torre trasera izq.', emoji: '🗼' },
    torreAD: { nombre: 'Torre trasera der.', emoji: '🗼' },
    murallaI: { nombre: 'Muralla izquierda', emoji: '🧱' },
    murallaD: { nombre: 'Muralla derecha', emoji: '🧱' },
};
const ORDEN = ['puerta', 'torreFI', 'torreFD', 'homenaje', 'murallaA', 'bandera', 'torreAI', 'torreAD', 'murallaI', 'murallaD'];
export const piezasDeTamano = (n) => ORDEN.slice(0, Math.max(6, Math.min(10, Number(n) || 8)));

const RADIO_ESCUDO = 9.6;
const BOLA_R = 0.45;
const SUB = 1 / 240;

const radioCirculo = (n) => (n <= 2 ? 34 : n <= 4 ? 38 : n <= 6 ? 42 : 46);

// ─────────────────────────── Utilidades de texturas y geometría ───────────────────────────
function lienzo(w, h, dibujar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    dibujar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function azarCon(semilla) {
    let s = semilla >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function texturaPiedra() {
    const az = azarCon(7);
    const t = lienzo(256, 256, (g) => {
        g.fillStyle = '#6f675c'; g.fillRect(0, 0, 256, 256);
        for (let f = 0; f < 8; f++) {
            const off = (f % 2) * 32;
            for (let x = -64; x < 256; x += 64) {
                const l = 150 + az() * 50;
                g.fillStyle = `rgb(${l + 10},${l + 3},${l - 12})`;
                g.fillRect(x + off + 2, f * 32 + 2, 60, 28);
                g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + off + 2, f * 32 + 2, 60, 4);
                g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x + off + 2, f * 32 + 26, 60, 4);
            }
        }
        for (let i = 0; i < 2200; i++) {
            g.fillStyle = az() < 0.5 ? `rgba(0,0,0,${az() * 0.12})` : `rgba(255,255,255,${az() * 0.08})`;
            g.fillRect(az() * 256, az() * 256, 1 + az() * 2, 1 + az() * 2);
        }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
}
const texturaSuave = (r = 255, gg = 255, b = 255) => lienzo(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.6)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const texturaEstrella = () => lienzo(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(32, 0); g.lineTo(36, 28); g.lineTo(64, 32); g.lineTo(36, 36); g.lineTo(32, 64); g.lineTo(28, 36); g.lineTo(0, 32); g.lineTo(28, 28); g.closePath(); g.fill();
});
const texturaNube = () => lienzo(256, 128, (g) => {
    const az = azarCon(3);
    for (let i = 0; i < 26; i++) {
        const x = 40 + az() * 176, y = 50 + az() * 40, r = 18 + az() * 30;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
});

// UV en metros (las piedras tienen el mismo tamaño en todas las piezas)
function uvMundo(geo, escala = 0.5) {
    const p = geo.attributes.position; const n = geo.attributes.normal; const uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
        const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
        if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) * escala, p.getZ(i) * escala);
        else if (ax >= az) uv.setXY(i, p.getZ(i) * escala, p.getY(i) * escala);
        else uv.setXY(i, p.getX(i) * escala, p.getY(i) * escala);
    }
    uv.needsUpdate = true;
    return geo;
}
function uvCilindro(geo, r, h, escala = 0.5) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * r * escala, uv.getY(i) * h * escala);
    uv.needsUpdate = true;
    return geo;
}
const mesh = (geo, mat, x, y, z, padre) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true; m.receiveShadow = true;
    if (padre) padre.add(m);
    return m;
};

// ─────────────────────────── Piezas del castillo (coordenadas locales, +z = hacia la explanada) ───────────────────────────
function almenasRecta(g, m, x1, z1, x2, z2, y, grosor) {
    const L = Math.hypot(x2 - x1, z2 - z1); const n = Math.max(2, Math.round(L / 1.15));
    const ang = Math.atan2(x2 - x1, z2 - z1);
    for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n;
        const a = mesh(uvMundo(new THREE.BoxGeometry(grosor + 0.08, 0.75, 0.6)), m.piedra, x1 + (x2 - x1) * k, y + 0.37, z1 + (z2 - z1) * k, g);
        a.rotation.y = ang;
    }
}
function torre(m, x, z, { tejado = true } = {}) {
    const g = new THREE.Group();
    const r = 1.5, h = 7;
    mesh(uvCilindro(new THREE.CylinderGeometry(r * 1.2, r * 1.3, 0.9, 18), r * 1.25, 0.9), m.piedraO, x, 0.45, z, g);
    mesh(uvCilindro(new THREE.CylinderGeometry(r, r * 1.06, h, 18), r, h), m.piedra, x, h / 2, z, g);
    mesh(uvCilindro(new THREE.CylinderGeometry(r * 1.25, r, 0.55, 18), r * 1.2, 0.55), m.piedraO, x, h - 0.05, z, g);
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const al = mesh(new THREE.BoxGeometry(0.55, 0.75, 0.45), m.piedra, x + Math.sin(a) * r * 1.12, h + 0.55, z + Math.cos(a) * r * 1.12, g);
        al.rotation.y = a;
    }
    if (tejado) {
        mesh(new THREE.ConeGeometry(r * 1.35, 3.4, 18), m.tejado, x, h + 0.3 + 1.7, z, g);
        mesh(new THREE.SphereGeometry(0.16, 10, 8), m.oro, x, h + 0.3 + 3.45, z, g);
    }
    for (const y of [2.6, 4.9]) {
        const v = mesh(new THREE.BoxGeometry(0.32, 0.75, 0.12), m.ventana, x, y, z + r * 0.99, g);
        v.castShadow = false;
    }
    return g;
}
function muralla(m, x1, z1, x2, z2) {
    const g = new THREE.Group();
    const L = Math.hypot(x2 - x1, z2 - z1); const h = 4.6; const gr = 1.1;
    const w = mesh(uvMundo(new THREE.BoxGeometry(gr, h, L)), m.piedra, (x1 + x2) / 2, h / 2, (z1 + z2) / 2, g);
    w.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    const b = mesh(uvMundo(new THREE.BoxGeometry(gr + 0.35, 0.6, L)), m.piedraO, (x1 + x2) / 2, 0.3, (z1 + z2) / 2, g);
    b.rotation.y = w.rotation.y;
    almenasRecta(g, m, x1, z1, x2, z2, h, gr);
    return g;
}
function puerta(m, anim) {
    const g = new THREE.Group();
    const z = 4.5, h = 4.6, gr = 1.1;
    mesh(uvMundo(new THREE.BoxGeometry(1.95, h, gr)), m.piedra, -2.35, h / 2, z, g);
    mesh(uvMundo(new THREE.BoxGeometry(1.95, h, gr)), m.piedra, 2.35, h / 2, z, g);
    mesh(uvMundo(new THREE.BoxGeometry(2.8, 1.4, gr)), m.piedra, 0, h - 0.7, z, g);
    // arco y portón de madera
    const arco = mesh(new THREE.CylinderGeometry(1.4, 1.4, gr + 0.05, 18, 1, false, Math.PI / 2, Math.PI), m.oscuro, 0, 3.2 - 0.02, z, g);
    arco.rotation.x = Math.PI / 2; arco.castShadow = false;
    mesh(new THREE.BoxGeometry(2.8, 3.2, 0.15), m.oscuro, 0, 1.6, z - 0.2, g).castShadow = false;
    for (const s of [-1, 1]) {
        mesh(new THREE.BoxGeometry(1.35, 3.0, 0.18), m.madera, 0.69 * s, 1.5, z - 0.05, g);
        for (const y of [0.7, 2.3]) mesh(new THREE.BoxGeometry(1.3, 0.12, 0.05), m.hierro, 0.69 * s, y, z + 0.06, g);
        mesh(new THREE.SphereGeometry(0.07, 8, 6), m.oro, 0.18 * s, 1.5, z + 0.1, g);
    }
    // rastrillo medio subido
    for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.07, 1.4, 0.07), m.hierro, -1.15 + i * 0.46, 2.6, z + 0.45, g);
    mesh(new THREE.BoxGeometry(2.6, 0.08, 0.08), m.hierro, 0, 2.0, z + 0.45, g);
    // contrafuertes y antorchas
    for (const s of [-1, 1]) {
        mesh(uvMundo(new THREE.BoxGeometry(0.7, h + 0.8, 1.6)), m.piedraO, 1.75 * s, (h + 0.8) / 2, z + 0.2, g);
        mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.5, 6), m.madera, 1.75 * s, 2.7, z + 1.05, g);
        const llama = mesh(new THREE.ConeGeometry(0.16, 0.42, 8), m.llama, 1.75 * s, 3.1, z + 1.05, g);
        llama.castShadow = false;
        if (anim) anim.push(llama);
    }
    almenasRecta(g, m, -3.3, z, 3.3, z, h, gr);
    // escudo del equipo sobre la puerta
    const em = mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.08, 6), m.tejado, 0, 3.95, z + 0.58, g);
    em.rotation.x = Math.PI / 2;
    return g;
}
function homenaje(m) {
    const g = new THREE.Group();
    const a = 4.2, h = 8.6, zc = -0.6;
    mesh(uvMundo(new THREE.BoxGeometry(a + 0.5, 0.8, a + 0.5)), m.piedraO, 0, 0.4, zc, g);
    mesh(uvMundo(new THREE.BoxGeometry(a, h, a)), m.piedra, 0, h / 2, zc, g);
    mesh(uvMundo(new THREE.BoxGeometry(a + 0.5, 0.45, a + 0.5)), m.piedraO, 0, h - 0.1, zc, g);
    const d = (a + 0.3) / 2;
    almenasRecta(g, m, -d, zc - d, d, zc - d, h + 0.1, 0.5);
    almenasRecta(g, m, -d, zc + d, d, zc + d, h + 0.1, 0.5);
    almenasRecta(g, m, -d, zc - d, -d, zc + d, h + 0.1, 0.5);
    almenasRecta(g, m, d, zc - d, d, zc + d, h + 0.1, 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        mesh(uvCilindro(new THREE.CylinderGeometry(0.55, 0.55, 2.0, 12), 0.55, 2), m.piedra, sx * d, h + 0.7, zc + sz * d, g);
        mesh(new THREE.ConeGeometry(0.75, 1.5, 12), m.tejado, sx * d, h + 2.45, zc + sz * d, g);
    }
    for (const y of [3.4, 6.0]) for (const x of [-1, 1]) {
        const v = mesh(new THREE.BoxGeometry(0.42, 0.95, 0.12), m.ventana, x * 0.95, y, zc + a / 2 + 0.01, g);
        v.castShadow = false;
    }
    mesh(new THREE.BoxGeometry(1.1, 1.9, 0.12), m.oscuro, 0, 0.95 + 0.8, zc + a / 2 + 0.01, g).castShadow = false;
    return g;
}
function bandera(m, texBandera, fantasma) {
    const g = new THREE.Group();
    mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 8), m.hierro, 0, 2.6, 0, g);
    mesh(new THREE.SphereGeometry(0.18, 10, 8), m.oro, 0, 5.3, 0, g);
    const geo = new THREE.PlaneGeometry(2.6, 1.6, 16, 4);
    geo.translate(1.3, 0, 0);
    const mat = fantasma ? m.piedra : new THREE.MeshStandardMaterial({ map: texBandera, side: THREE.DoubleSide, roughness: 0.8 });
    const tela = mesh(geo, mat, 0.08, 4.35, 0, g);
    tela.userData.base = Float32Array.from(geo.attributes.position.array);
    g.userData.tela = tela;
    return g;
}
function construirPieza(id, m, extra) {
    switch (id) {
        case 'torreFI': return torre(m, -4.5, 4.5);
        case 'torreFD': return torre(m, 4.5, 4.5);
        case 'torreAI': return torre(m, -4.5, -4.5);
        case 'torreAD': return torre(m, 4.5, -4.5);
        case 'murallaA': return muralla(m, -3.3, -4.5, 3.3, -4.5);
        case 'murallaI': return muralla(m, -4.5, -3.3, -4.5, 3.3);
        case 'murallaD': return muralla(m, 4.5, -3.3, 4.5, 3.3);
        case 'puerta': return puerta(m, extra.anim);
        case 'homenaje': return homenaje(m);
        case 'bandera': return bandera(m, extra.texBandera, extra.fantasma);
        default: return new THREE.Group();
    }
}

function crearCanon(m) {
    const yaw = new THREE.Group();
    mesh(new THREE.CylinderGeometry(2.0, 2.3, 0.45, 20), m.piedraO, 0, 0.22, 0, yaw);
    const carro = new THREE.Group(); carro.position.y = 0.45; yaw.add(carro);
    mesh(new THREE.BoxGeometry(1.1, 0.5, 2.0), m.madera, 0, 0.6, -0.1, carro);
    for (const sx of [-1, 1]) for (const sz of [-0.6, 0.55]) {
        const r = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.18, 16), m.madera, sx * 0.68, 0.5, sz, carro);
        r.rotation.z = Math.PI / 2;
        const ar = mesh(new THREE.TorusGeometry(0.5, 0.05, 6, 16), m.hierro, sx * 0.78, 0.5, sz, carro);
        ar.rotation.y = Math.PI / 2;
    }
    const pivote = new THREE.Group(); pivote.position.set(0, 1.25, 0.1); carro.add(pivote);
    const tubo = new THREE.Group(); pivote.add(tubo);
    const cano = mesh(new THREE.CylinderGeometry(0.26, 0.36, 2.7, 18), m.canon, 0, 0, 0.75, tubo);
    cano.rotation.x = Math.PI / 2;
    for (const z of [-0.2, 0.7, 1.95]) {
        const b = mesh(new THREE.TorusGeometry(z > 1.5 ? 0.3 : 0.35, 0.06, 8, 18), m.oro, 0, 0, z, tubo);
        b.castShadow = false;
    }
    mesh(new THREE.SphereGeometry(0.33, 14, 10), m.canon, 0, 0, -0.62, tubo);
    mesh(new THREE.SphereGeometry(0.13, 8, 6), m.canon, 0, 0, -0.98, tubo);
    const boca = new THREE.Object3D(); boca.position.set(0, 0, 2.15); tubo.add(boca);
    // montón de balas
    for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(BOLA_R, 12, 10), m.canon, -1.3 + (i % 3) * 0.0, 0.45 + BOLA_R + (i === 3 ? 0.7 : 0), -0.9 + (i % 3) * 0.9 * (i === 3 ? 0 : 1) - (i === 3 ? -0.45 : 0), yaw);
    return { yaw, pivote, tubo, boca };
}

function etiquetaTextura(eq, info) {
    return lienzo(512, 168, (g) => {
        const r = 34;
        g.fillStyle = info.turno ? '#ffffff' : 'rgba(15,23,42,0.78)';
        g.beginPath(); if (g.roundRect) g.roundRect(6, 6, 500, 156, r); else g.rect(6, 6, 500, 156); g.fill();
        g.lineWidth = 10; g.strokeStyle = eq.color; g.stroke();
        g.font = '64px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        g.textBaseline = 'middle';
        g.fillText(eq.emoji || '🏰', 24, 62);
        g.fillStyle = info.turno ? '#111827' : '#ffffff';
        g.font = 'bold 52px Fredoka, Nunito, "Segoe UI", sans-serif';
        g.fillText(String(eq.nombre).slice(0, 14), 106, 62);
        g.font = 'bold 40px Fredoka, Nunito, "Segoe UI", sans-serif';
        g.fillStyle = info.turno ? '#374151' : '#e5e7eb';
        g.fillText(`🧱 ${info.piezas}/${info.total}${info.protegido ? '   🛡️' : ''}${info.turno ? '   ⭐' : ''}`, 30, 128);
    });
}
function texturaBandera(eq) {
    return lienzo(256, 160, (g) => {
        g.fillStyle = eq.color; g.fillRect(0, 0, 256, 160);
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 18, 256, 12); g.fillRect(0, 130, 256, 12);
        g.font = '90px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(eq.emoji || '🏰', 128, 84);
    });
}

// ─────────────────────────── Renderer común ───────────────────────────
function montarRenderer(cont, { sombras = true } = {}) {
    const tactil = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    const pocaMemoria = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (tactil && Math.min(screen.width, screen.height) < 900);
    const renderer = new THREE.WebGLRenderer({ antialias: !pocaMemoria, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pocaMemoria ? 1.25 : 1.75));
    renderer.setSize(cont.clientWidth || 800, cont.clientHeight || 600);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.62;
    renderer.shadowMap.enabled = sombras;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none;';
    cont.appendChild(renderer.domElement);
    return { renderer, calidad: pocaMemoria ? 0 : 1 };
}
function liberar(escena, renderer, extra = []) {
    escena.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mt => { mt.map?.dispose?.(); mt.dispose(); });
    });
    extra.forEach(r => r?.dispose?.());
    renderer.dispose();
    renderer.domElement.remove();
}

// ─────────────────────────── Motor principal ───────────────────────────
/**
 * op: { equipos: [{ nombre, emoji, color, personaje }], piezas: ['puerta', …] }
 * cb: { onImpacto(res), onClicPieza(id) }
 */
export function crearCastillo(cont, op, cb = {}) {
    const { renderer, calidad } = montarRenderer(cont);
    const escena = new THREE.Scene();
    escena.fog = new THREE.Fog(0xc9dcea, 160, 760);
    const camara = new THREE.PerspectiveCamera(50, (cont.clientWidth || 800) / (cont.clientHeight || 600), 0.1, 4000);
    const recursos = [];
    const guarda = (x) => { recursos.push(x); return x; };
    const M = fabricaMateriales();
    const N = op.equipos.length;
    const RAD = radioCirculo(N);
    const piezasJuego = op.piezas;
    const az = azarCon(20261127);

    // Cielo y luz
    const dirSol = new THREE.Vector3(0.5, 0.62, 0.35).normalize();
    const cielo = new Sky(); cielo.scale.setScalar(4500);
    const uc = cielo.material.uniforms;
    uc.turbidity.value = 3.5; uc.rayleigh.value = 1.2; uc.mieCoefficient.value = 0.004; uc.mieDirectionalG.value = 0.85;
    uc.sunPosition.value.copy(dirSol);
    if (uc.cloudCoverage) { uc.cloudCoverage.value = 0.35; uc.cloudDensity.value = 0.45; uc.cloudScale.value = 0.00025; uc.cloudSpeed.value = 0.0001; }
    escena.add(cielo);
    escena.add(new THREE.HemisphereLight(0xd6e8ff, 0x5b7a34, 1.3));
    const sol = new THREE.DirectionalLight(0xfff1d6, 3.3);
    sol.position.copy(dirSol).multiplyScalar(140);
    sol.castShadow = true;
    sol.shadow.mapSize.set(calidad ? 2048 : 1024, calidad ? 2048 : 1024);
    const ext = RAD + 22;
    Object.assign(sol.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 20, far: 340 });
    sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04;
    escena.add(sol, sol.target);

    // Materiales del escenario
    const texPiedra = guarda(texturaPiedra());
    const mats = {
        piedra: new THREE.MeshStandardMaterial({ map: texPiedra, roughness: 0.92, color: 0xf1ece2 }),
        piedraO: new THREE.MeshStandardMaterial({ map: texPiedra, roughness: 0.95, color: 0xb8b0a2 }),
        madera: M(0x7c4a21, { r: 0.85 }),
        hierro: M(0x3f4652, { m: 0.75, r: 0.4 }),
        canon: M(0x2b2f36, { m: 0.8, r: 0.35 }),
        oscuro: M(0x14110f, { r: 1 }),
        oro: M(0xfbbf24, { m: 0.8, r: 0.3 }),
        ventana: M(0x2a1a0a, { e: 0xff9a2e, ei: 0.32 }),
        llama: new THREE.MeshBasicMaterial({ color: 0xffa726 }),
    };
    const texSuave = guarda(texturaSuave());
    const texEstrella = guarda(texturaEstrella());

    // ── Terreno ──
    {
        const geo = new THREE.PlaneGeometry(1400, 1400, 120, 120);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const col = new Float32Array(pos.count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i), z = pos.getZ(i); const r = Math.hypot(x, z);
            const lomas = r > RAD + 60 ? (Math.sin(x * 0.02) * Math.cos(z * 0.025) * 0.5 + 0.6) * (r - RAD - 60) * 0.12 : 0;
            pos.setY(i, lomas);
            const n = Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.5 + Math.sin(x * 0.031 + z * 0.027) * 0.5;
            c.setHSL(0.27 + n * 0.02, 0.5 + n * 0.08, 0.33 + n * 0.05);
            col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        geo.computeVertexNormals();
        const suelo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
        suelo.receiveShadow = true;
        escena.add(suelo);
        const plaza = new THREE.Mesh(new THREE.CircleGeometry(RAD * 0.5, 64), M(0xb89b6d, { r: 1 }));
        plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.03; plaza.receiveShadow = true;
        escena.add(plaza);
        const anillo = new THREE.Mesh(new THREE.RingGeometry(RAD * 0.5 - 0.1, RAD * 0.5 + 1.2, 64), M(0x8c7a5c, { r: 1 }));
        anillo.rotation.x = -Math.PI / 2; anillo.position.y = 0.035; anillo.receiveShadow = true;
        escena.add(anillo);
        // Obelisco central con π
        const ob = mesh(new THREE.CylinderGeometry(0.6, 1.0, 5, 4), mats.piedra, 0, 2.5, 0, escena);
        ob.rotation.y = Math.PI / 4;
        mesh(new THREE.ConeGeometry(0.75, 1.2, 4), mats.oro, 0, 5.6, 0, escena).rotation.y = Math.PI / 4;
    }
    // Hierba, flores, árboles, rocas, montañas y nubes
    const dummy = new THREE.Object3D();
    const libre = (x, z) => {
        for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2;
            if (Math.hypot(x - Math.sin(a) * RAD, z - Math.cos(a) * RAD) < 13) return false;
        }
        return Math.hypot(x, z) > RAD * 0.5 + 2;
    };
    {
        const nH = calidad ? 3500 : 1600;
        const geo = new THREE.ConeGeometry(0.09, 0.55, 3); geo.translate(0, 0.27, 0);
        const hierba = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), nH);
        const c = new THREE.Color();
        let k = 0;
        while (k < nH) {
            const r = Math.sqrt(az()) * (RAD + 55); const a = az() * Math.PI * 2;
            const x = Math.sin(a) * r, z = Math.cos(a) * r;
            if (!libre(x, z)) continue;
            dummy.position.set(x, 0, z); dummy.rotation.set((az() - 0.5) * 0.4, az() * 6, (az() - 0.5) * 0.4); dummy.scale.setScalar(0.6 + az() * 0.9);
            dummy.updateMatrix(); hierba.setMatrixAt(k, dummy.matrix);
            c.setHSL(0.25 + az() * 0.06, 0.55, 0.3 + az() * 0.15); hierba.setColorAt(k, c);
            k++;
        }
        escena.add(hierba);
        const nF = calidad ? 420 : 200;
        const flores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), nF);
        const tonos = [0xfde047, 0xf472b6, 0xffffff, 0xa78bfa, 0xfb923c];
        k = 0;
        while (k < nF) {
            const r = Math.sqrt(az()) * (RAD + 50); const a = az() * Math.PI * 2;
            const x = Math.sin(a) * r, z = Math.cos(a) * r;
            if (!libre(x, z)) continue;
            dummy.position.set(x, 0.35, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.8 + az() * 0.7);
            dummy.updateMatrix(); flores.setMatrixAt(k, dummy.matrix);
            flores.setColorAt(k, c.set(tonos[k % tonos.length]));
            k++;
        }
        escena.add(flores);

        const nA = calidad ? 260 : 140;
        const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.4, 2.4, 6), M(0x6b4423, { r: 1 }), nA);
        const geoC1 = new THREE.ConeGeometry(2.3, 4.2, 7); geoC1.translate(0, 4.3, 0);
        const geoC2 = new THREE.ConeGeometry(1.7, 3.4, 7); geoC2.translate(0, 6.4, 0);
        const copa1 = new THREE.InstancedMesh(geoC1, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), nA);
        const copa2 = new THREE.InstancedMesh(geoC2, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), nA);
        [tronco, copa1, copa2].forEach(x => { x.castShadow = true; x.receiveShadow = true; });
        for (let i = 0; i < nA; i++) {
            const r = RAD + 26 + az() * 190; const a = az() * Math.PI * 2;
            const s = 0.8 + az() * 0.9;
            dummy.position.set(Math.sin(a) * r, 1.2 * s, Math.cos(a) * r); dummy.rotation.set(0, az() * 6, 0); dummy.scale.setScalar(s);
            dummy.updateMatrix(); tronco.setMatrixAt(i, dummy.matrix);
            dummy.position.y = 0; dummy.updateMatrix();
            copa1.setMatrixAt(i, dummy.matrix); copa2.setMatrixAt(i, dummy.matrix);
            c.setHSL(0.3 + az() * 0.07, 0.45, 0.22 + az() * 0.1);
            copa1.setColorAt(i, c); copa2.setColorAt(i, c.offsetHSL(0, 0, 0.04));
        }
        escena.add(tronco, copa1, copa2);

        const nR = 60;
        const rocas = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.95, flatShading: true }), nR);
        rocas.castShadow = true; rocas.receiveShadow = true;
        for (let i = 0; i < nR; i++) {
            const r = RAD + 14 + az() * 80; const a = az() * Math.PI * 2;
            dummy.position.set(Math.sin(a) * r, 0.2, Math.cos(a) * r); dummy.rotation.set(az() * 3, az() * 3, az() * 3);
            dummy.scale.set(0.5 + az() * 1.4, 0.4 + az() * 0.8, 0.5 + az() * 1.4);
            dummy.updateMatrix(); rocas.setMatrixAt(i, dummy.matrix);
        }
        escena.add(rocas);

        for (let i = 0; i < 20; i++) {
            const a = (i / 20) * Math.PI * 2 + az() * 0.2; const r = 520 + az() * 120; const h = 90 + az() * 120;
            const mon = new THREE.Mesh(new THREE.ConeGeometry(h * 0.9, h, 7), new THREE.MeshStandardMaterial({ color: 0x6b7c8f, roughness: 1, flatShading: true }));
            mon.position.set(Math.sin(a) * r, h / 2 - 5, Math.cos(a) * r);
            escena.add(mon);
            const nieve = new THREE.Mesh(new THREE.ConeGeometry(h * 0.27, h * 0.3, 7), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8, flatShading: true }));
            nieve.position.set(mon.position.x, h - 5 - h * 0.15 + 0.5, mon.position.z);
            escena.add(nieve);
        }
    }
    const texNube = guarda(texturaNube());
    const nubes = [];
    for (let i = 0; i < 16; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNube, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
        const a = az() * Math.PI * 2; const r = 120 + az() * 380;
        s.position.set(Math.sin(a) * r, 95 + az() * 70, Math.cos(a) * r);
        s.scale.set(90 + az() * 70, 40 + az() * 25, 1);
        escena.add(s); nubes.push(s);
    }

    // ── Castillos ──
    const llamas = [];
    const castillos = op.equipos.map((eq, i) => {
        const a = (i / N) * Math.PI * 2;
        const centro = new THREE.Vector3(Math.sin(a) * RAD, 0, Math.cos(a) * RAD);
        const ry = Math.atan2(-centro.x, -centro.z);
        const g = new THREE.Group(); g.position.copy(centro); g.rotation.y = ry; escena.add(g);
        const color = new THREE.Color(eq.color).getHex();
        const m = { ...mats, tejado: M(color, { r: 0.55 }) };
        const texB = guarda(texturaBandera(eq));
        // Base y camino
        const base = new THREE.Mesh(new THREE.CircleGeometry(10, 40), M(0x9c8c6c, { r: 1 }));
        base.rotation.x = -Math.PI / 2; base.position.y = 0.04; base.receiveShadow = true; g.add(base);
        const camino = new THREE.Mesh(new THREE.PlaneGeometry(3.4, RAD * 0.5 - 8), M(0xa58f68, { r: 1 }));
        camino.rotation.x = -Math.PI / 2; camino.position.set(0, 0.045, 10 + (RAD * 0.5 - 10) / 2 - 1); camino.receiveShadow = true; g.add(camino);
        const piezas = {};
        piezasJuego.forEach(id => {
            const obj = construirPieza(id, m, { anim: llamas, texBandera: texB });
            const fant = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false, depthTest: false });
            const mf = Object.fromEntries(Object.keys(m).map(k => [k, fant]));
            const fantasma = construirPieza(id, mf, { fantasma: true });
            obj.visible = false; fantasma.visible = false;
            fantasma.traverse(o => { o.castShadow = false; o.receiveShadow = false; o.userData.piezaId = id; o.renderOrder = 2; });
            g.add(obj, fantasma);
            piezas[id] = { id, obj, fantasma, construida: false, caja: new THREE.Box3() };
        });
        const canon = crearCanon(m);
        canon.yaw.position.set(0, 0, 10.5);
        g.add(canon.yaw);
        const pj = crearPersonaje(eq.personaje || PERSONAJES[i % PERSONAJES.length].id, eq.color, M);
        pj.grupo.scale.setScalar(1.75);
        pj.grupo.position.set(3.3, 0, 10.8);
        g.add(pj.grupo);
        const disco = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false }));
        disco.rotation.x = -Math.PI / 2; disco.position.set(3.3, 0.06, 10.8); g.add(disco);
        const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false }));
        etiqueta.scale.set(10.5, 3.45, 1); etiqueta.position.set(0, 16.5, 0); etiqueta.renderOrder = 10;
        g.add(etiqueta);
        const escudo = new THREE.Group();
        const geoE = new THREE.SphereGeometry(RADIO_ESCUDO, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2);
        const matE = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.6, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
        const matW = new THREE.MeshBasicMaterial({ color: 0xbae6fd, wireframe: true, transparent: true, opacity: 0.22, depthWrite: false });
        escudo.add(new THREE.Mesh(geoE, matE), new THREE.Mesh(geoE, matW));
        escudo.visible = false; escudo.userData = { matE, matW, pulso: 0 };
        g.add(escudo);
        return { i, eq, color, grupo: g, centro, ry, piezas, canon, pj, etiqueta, escudo, protegido: false, info: null };
    });

    function pintarEtiqueta(c, info) {
        const k = JSON.stringify(info);
        if (c.info === k) return;
        c.info = k;
        c.etiqueta.material.map?.dispose();
        c.etiqueta.material.map = etiquetaTextura(c.eq, info);
        c.etiqueta.material.needsUpdate = true;
    }
    let turno = -1;
    const nConstruidas = (c) => Object.values(c.piezas).filter(p => p.construida).length;
    const refrescarEtiquetas = () => castillos.forEach(c => pintarEtiqueta(c, { piezas: nConstruidas(c), total: piezasJuego.length, protegido: c.protegido, turno: c.i === turno }));
    refrescarEtiquetas();

    // ── Partículas ──
    const particulas = [];
    function particula(pos, vel, { color = 0xffffff, tam = 1, crecer = 1, vida = 1, g = 0, aditivo = false, opacidad = 1, rozar = 0, tex = texSuave } = {}) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: opacidad, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending }));
        s.position.copy(pos); s.scale.setScalar(tam);
        escena.add(s);
        particulas.push({ s, v: vel.clone(), vida, max: vida, tam, crecer, g, opacidad, rozar });
    }
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const esfera = (k = 1) => v3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(k);
    function humo(pos, n = 10, { tam = 3, vel = 3, color = 0x8a8f98, vida = 2.2, sube = 1.5 } = {}) {
        for (let i = 0; i < n; i++) particula(pos.clone().add(esfera(0.8)), esfera(vel * Math.random()).add(v3(0, sube, 0)), { color, tam: tam * (0.6 + Math.random() * 0.6), crecer: 2.6, vida: vida * (0.7 + Math.random() * 0.6), opacidad: 0.55, rozar: 1.6 });
    }
    function explosionEn(pos, fuerza = 1) {
        for (let i = 0; i < 14 * fuerza; i++) particula(pos.clone(), esfera(6 + Math.random() * 8 * fuerza), { color: [0xffd166, 0xff8c42, 0xff5d2a][i % 3], tam: 3 + Math.random() * 3, crecer: 1.6, vida: 0.55 + Math.random() * 0.4, aditivo: true, rozar: 3 });
        for (let i = 0; i < 26 * fuerza; i++) particula(pos.clone(), esfera(10 + Math.random() * 14), { color: 0xffe08a, tam: 0.45, crecer: 0.3, vida: 0.6 + Math.random() * 0.7, g: 14, aditivo: true, tex: texEstrella });
        humo(pos, 16 * fuerza, { tam: 4.2, vel: 5, vida: 3, color: 0x6b6f76 });
        particula(pos.clone(), v3(0, 0, 0), { color: 0xffffff, tam: 10 * fuerza, crecer: 2.2, vida: 0.25, aditivo: true });
    }
    function brillos(pos, color = 0xfff3b0, n = 24, radio = 4) {
        for (let i = 0; i < n; i++) {
            const p = pos.clone().add(v3((Math.random() - 0.5) * radio * 2, Math.random() * radio * 1.5, (Math.random() - 0.5) * radio * 2));
            particula(p, v3(0, 1.5 + Math.random() * 2.5, 0), { color, tam: 0.6 + Math.random() * 0.6, crecer: 0.2, vida: 1 + Math.random() * 1.2, aditivo: true, tex: texEstrella });
        }
    }
    function polvoAnillo(pos, radio = 5, n = 22) {
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            particula(pos.clone().add(v3(Math.sin(a) * radio * 0.6, 0.4, Math.cos(a) * radio * 0.6)), v3(Math.sin(a) * 7, 0.8 + Math.random(), Math.cos(a) * 7), { color: 0xc2b08f, tam: 2.4, crecer: 2.2, vida: 1.4, opacidad: 0.6, rozar: 2.8 });
        }
    }
    // Escombros con física sencilla
    const escombros = [];
    const geoCascote = guarda(new THREE.BoxGeometry(1, 1, 1));
    function derrumbar(caja, colorTejado) {
        const tam = caja.getSize(new THREE.Vector3()); const centro = caja.getCenter(new THREE.Vector3());
        const n = Math.min(26, 10 + Math.round(tam.x * tam.y * tam.z / 12));
        for (let i = 0; i < n; i++) {
            const tejado = colorTejado != null && i < 4;
            const mm = new THREE.Mesh(geoCascote, tejado ? M(colorTejado) : (i % 3 ? mats.piedra : mats.piedraO));
            const s = 0.35 + Math.random() * 0.9;
            mm.scale.set(s, s * (0.6 + Math.random() * 0.5), s * (0.7 + Math.random() * 0.6));
            mm.position.set(centro.x + (Math.random() - 0.5) * tam.x, caja.min.y + Math.random() * tam.y, centro.z + (Math.random() - 0.5) * tam.z);
            mm.castShadow = true;
            escena.add(mm);
            const dir = mm.position.clone().sub(centro).setY(0).normalize();
            escombros.push({ m: mm, v: dir.multiplyScalar(3 + Math.random() * 7).add(v3(0, 4 + Math.random() * 9, 0)), w: esfera(6), vida: 6 + Math.random() * 2, suelo: false });
        }
    }

    // ── Cámara ──
    const cam = { pos: v3(0, RAD * 1.6, RAD * 2.4), mira: v3(0, 0, 0) };
    const obj = { pos: cam.pos.clone(), mira: cam.mira.clone() };
    camara.position.copy(cam.pos); camara.lookAt(cam.mira);
    let modo = 'general'; let foco = 0; let foco2 = -1; let angGeneral = 0; let arrastre = 0; let temblor = 0; let suavidad = 2.2;
    let puntoImpacto = new THREE.Vector3();
    let tModo = 0;
    function setModo(m, i = foco, j = foco2) { modo = m; foco = i; foco2 = j; arrastre = 0; tModo = 0; suavidad = m === 'bola' ? 6 : 2.2; }
    const ejes = (c) => {
        const f = c.centro.clone().multiplyScalar(-1).normalize();
        const der = v3(f.z, 0, -f.x).multiplyScalar(-1);
        return { f, der };
    };
    function calcularObjetivo(dt) {
        tModo += dt;
        if (modo === 'general') {
            angGeneral += dt * 0.035;
            const a = angGeneral + arrastre;
            obj.pos.set(Math.sin(a) * RAD * 1.75, RAD * 1.05, Math.cos(a) * RAD * 1.75);
            obj.mira.set(0, 2, 0);
        } else if (modo === 'equipo' || modo === 'victoria') {
            const c = castillos[foco]; const { f, der } = ejes(c);
            const a = (modo === 'victoria' ? tModo * 0.25 : Math.sin(tModo * 0.15) * 0.18) + arrastre;
            const off = f.clone().multiplyScalar(26).add(der.clone().multiplyScalar(7)).applyAxisAngle(v3(0, 1, 0), a);
            obj.pos.copy(c.centro).add(off).add(v3(0, modo === 'victoria' ? 15 : 10.5, 0));
            obj.mira.copy(c.centro).add(f.clone().multiplyScalar(4.5)).add(v3(0, 3.5, 0));
        } else if (modo === 'apuntar' || (modo === 'bola' && bola)) {
            // Vista lateral del tiro: se ve el cañón, el castillo rival y la parábola entera
            const c = castillos[foco]; const t = castillos[foco2];
            const b = c.canon.yaw.getWorldPosition(v3());
            const dist = Math.hypot(t.centro.x - b.x, t.centro.z - b.z);
            const d = t.centro.clone().sub(b).setY(0).normalize();
            const per = v3(d.z, 0, -d.x);
            const medio = b.clone().lerp(t.centro, 0.5).setY(0);
            if (per.dot(medio) > 0) per.multiplyScalar(-1);
            const lejos = dist * 0.62 + 14;
            obj.pos.copy(medio).add(per.multiplyScalar(lejos)).add(d.clone().multiplyScalar(-dist * 0.12)).add(v3(0, dist * 0.2 + 7, 0));
            obj.mira.copy(medio).add(v3(0, dist * 0.12 + 2, 0));
            if (modo === 'bola') obj.mira.lerp(bola.p, 0.35);
        } else if (modo === 'impacto') {
            const c = castillos[foco];
            const d = puntoImpacto.clone().sub(c.centro).setY(0).normalize();
            const per = v3(d.z, 0, -d.x);
            obj.pos.copy(puntoImpacto).add(d.multiplyScalar(-17)).add(v3(0, 10, 0)).add(per.multiplyScalar(-7));
            obj.mira.copy(puntoImpacto).add(v3(0, 2, 0));
        }
    }

    // ── Cañón, trayectoria y bala ──
    const trazado = new THREE.InstancedMesh(guarda(new THREE.SphereGeometry(0.2, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xfff176, transparent: true, opacity: 0.9, depthWrite: false }), 80);
    trazado.frustumCulled = false; trazado.visible = false; trazado.renderOrder = 5;
    escena.add(trazado);
    const marca = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xfff176, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    marca.rotation.x = -Math.PI / 2; marca.visible = false; escena.add(marca);
    const zona = new THREE.Mesh(new THREE.RingGeometry(0.1, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff5252, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
    zona.rotation.x = -Math.PI / 2; zona.visible = false; escena.add(zona);

    let tiro = null; // { i, j, angulo, v, ayuda, tol }
    let bola = null;
    const balaMesh = mesh(new THREE.SphereGeometry(BOLA_R, 16, 12), mats.canon, 0, -50, 0, escena);
    balaMesh.visible = false;
    let retroceso = 0;

    function orientarCanon() {
        if (!tiro) return;
        const c = castillos[tiro.i]; const t = castillos[tiro.j];
        const b = c.grupo.localToWorld(c.canon.yaw.position.clone());
        const yawW = Math.atan2(t.centro.x - b.x, t.centro.z - b.z);
        c.canon.yaw.rotation.y = yawW - c.ry;
        c.canon.pivote.rotation.x = -THREE.MathUtils.degToRad(tiro.angulo);
        c.grupo.updateMatrixWorld(true);
        // el personaje mira hacia el objetivo
        c.pj.grupo.rotation.y = yawW - c.ry;
    }
    function salida() {
        const c = castillos[tiro.i];
        c.grupo.updateMatrixWorld(true);
        const p0 = c.canon.boca.getWorldPosition(v3());
        const dir = v3(0, 0, 1).transformDirection(c.canon.tubo.matrixWorld);
        return { p0, vel: dir.multiplyScalar(tiro.v) };
    }
    function pintarTrayectoria() {
        if (!tiro || tiro.ayuda === 'ninguna' || modo !== 'apuntar') { trazado.visible = false; marca.visible = false; return; }
        const { p0, vel } = salida();
        const tf = (vel.y + Math.sqrt(vel.y * vel.y + 2 * G * p0.y)) / G;
        const hasta = tiro.ayuda === 'completa' ? tf : tf * 0.32;
        const n = 80;
        for (let k = 0; k < n; k++) {
            const t = (k / (n - 1)) * hasta;
            dummy.position.set(p0.x + vel.x * t, p0.y + vel.y * t - 0.5 * G * t * t, p0.z + vel.z * t);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(tiro.ayuda === 'parcial' ? Math.max(0.15, 1 - k / n) : 1);
            dummy.updateMatrix(); trazado.setMatrixAt(k, dummy.matrix);
        }
        trazado.instanceMatrix.needsUpdate = true;
        trazado.visible = true;
        if (tiro.ayuda === 'completa') {
            marca.position.set(p0.x + vel.x * tf, 0.12, p0.z + vel.z * tf);
            marca.visible = true;
        } else marca.visible = false;
    }
    function distanciaObjetivo() {
        if (!tiro) return 0;
        const c = castillos[tiro.i]; const t = castillos[tiro.j];
        const b = c.grupo.localToWorld(c.canon.yaw.position.clone().add(v3(0, 0, 0)));
        return Math.hypot(t.centro.x - b.x, t.centro.z - b.z);
    }

    function destruirPieza(c, id, punto) {
        const p = c.piezas[id];
        if (!p || !p.construida) return;
        p.obj.updateMatrixWorld(true);
        const caja = new THREE.Box3().setFromObject(p.obj);
        p.construida = false; p.obj.visible = false;
        derrumbar(caja, id.startsWith('torre') || id === 'homenaje' ? c.color : null);
        explosionEn(punto || caja.getCenter(v3()), 1.3);
        humo(caja.getCenter(v3()), 14, { tam: 5, vel: 3, vida: 4, color: 0x9ca3af });
        temblor = 1.2;
        S.explosion(); setTimeout(() => S.derrumbe(), 120);
        c.pj.setEstado('golpe', 2.2);
        refrescarEtiquetas();
    }

    function disparar() {
        if (!tiro || bola) return;
        orientarCanon();
        const { p0, vel } = salida();
        const c = castillos[tiro.i];
        castillos.forEach(k => Object.values(k.piezas).forEach(p => { if (p.construida) { p.obj.updateMatrixWorld(true); p.caja.setFromObject(p.obj).expandByScalar(BOLA_R * 0.6); } }));
        bola = { p: p0.clone(), v: vel, t: 0, rebote: -1, trazo: 0 };
        balaMesh.position.copy(p0); balaMesh.visible = true;
        trazado.visible = false; marca.visible = false; zona.visible = false;
        const fogonazo = p0.clone().add(vel.clone().normalize().multiplyScalar(0.6));
        for (let i = 0; i < 8; i++) particula(fogonazo, vel.clone().normalize().multiplyScalar(6 + Math.random() * 10).add(esfera(3)), { color: [0xffd166, 0xff8c42][i % 2], tam: 1.6 + Math.random(), crecer: 1.8, vida: 0.3, aditivo: true, rozar: 4 });
        humo(fogonazo, 12, { tam: 2.6, vel: 4, vida: 2.4, color: 0xd1d5db, sube: 1 });
        retroceso = 1; temblor = 0.6;
        c.pj.setEstado('apuntar', 1.2);
        S.canonazo();
        const tf = (vel.y + Math.sqrt(vel.y * vel.y + 2 * G * p0.y)) / G;
        setTimeout(() => S.silbido(Math.min(4, tf * 0.9)), 250);
        setModo('bola', tiro.i, tiro.j);
    }
    function terminarTiro(res) {
        balaMesh.visible = false;
        const b = bola; bola = null;
        puntoImpacto.copy(b.p).setY(Math.max(0, b.p.y));
        setModo('impacto', tiro.i, tiro.j);
        const tirador = castillos[tiro.i];
        if (res.tipo === 'pieza' || res.tipo === 'zona') { tirador.pj.setEstado('celebrar', 3); brillos(tirador.pj.grupo.getWorldPosition(v3()).add(v3(0, 2, 0)), 0xfff3b0, 14, 2); }
        else tirador.pj.setEstado('triste', 3);
        const r = { ...res, punto: puntoImpacto.clone() };
        tiro = null;
        setTimeout(() => cb.onImpacto?.(r), 1100);
    }
    function pasoBola(dt) {
        const b = bola; const ti = tiro;
        b.t += dt;
        b.v.y -= G * dt;
        b.p.addScaledVector(b.v, dt);
        // escudos
        for (const c of castillos) {
            if (c.i === ti.i || !c.protegido || b.rebote === c.i) continue;
            const d = b.p.clone().sub(c.centro);
            if (d.y > -0.5 && d.length() < RADIO_ESCUDO + BOLA_R) {
                const n = d.normalize();
                b.v.sub(n.clone().multiplyScalar(2 * b.v.dot(n))).multiplyScalar(0.55);
                b.p.copy(c.centro).add(n.multiplyScalar(RADIO_ESCUDO + BOLA_R + 0.05));
                b.rebote = c.i;
                c.escudo.userData.pulso = 1;
                S.escudo();
                for (let k = 0; k < 18; k++) particula(b.p.clone(), esfera(6), { color: 0x7dd3fc, tam: 0.7, crecer: 0.4, vida: 0.8, aditivo: true, tex: texEstrella });
            }
        }
        // piezas de los castillos
        for (const c of castillos) {
            if (c.i === ti.i || c.protegido) continue;
            for (const p of Object.values(c.piezas)) {
                if (p.construida && p.caja.containsPoint(b.p)) {
                    destruirPieza(c, p.id, b.p.clone());
                    terminarTiro({ tipo: 'pieza', equipo: c.i, pieza: p.id });
                    return;
                }
            }
        }
        // suelo
        if (b.p.y <= BOLA_R * 0.5) {
            b.p.y = 0.2;
            const t = castillos[ti.j];
            const dh = Math.hypot(b.p.x - t.centro.x, b.p.z - t.centro.z);
            const quedan = Object.values(t.piezas).filter(p => p.construida);
            if (b.rebote >= 0) {
                golpeSuelo(b.p);
                terminarTiro({ tipo: 'escudo', equipo: b.rebote });
                return;
            }
            if (!t.protegido && ti.tol > 0 && dh <= ti.tol && quedan.length) {
                quedan.forEach(p => { p.caja.getCenter(p._c || (p._c = v3())); });
                quedan.sort((x, y) => x._c.distanceToSquared(b.p) - y._c.distanceToSquared(b.p));
                destruirPieza(t, quedan[0].id, b.p.clone());
                terminarTiro({ tipo: 'zona', equipo: t.i, pieza: quedan[0].id });
                return;
            }
            golpeSuelo(b.p);
            const c = castillos[ti.i];
            const base = c.grupo.localToWorld(c.canon.yaw.position.clone());
            const dirT = t.centro.clone().sub(base).setY(0).normalize();
            const recorrido = b.p.clone().sub(base).setY(0).dot(dirT);
            terminarTiro({ tipo: 'fallo', equipo: ti.j, dif: recorrido - distanciaObjetivo() });
            return;
        }
        if (b.t > 14) terminarTiro({ tipo: 'fallo', equipo: ti.j, dif: 999 });
    }
    function golpeSuelo(p) {
        S.golpeSuelo();
        polvoAnillo(p.clone().setY(0), 3, 16);
        humo(p.clone().setY(0.5), 8, { tam: 2.6, vel: 2, color: 0xa8957a, vida: 2 });
        for (let i = 0; i < 12; i++) particula(p.clone().setY(0.3), esfera(5).add(v3(0, 6, 0)), { color: 0x7a5c3a, tam: 0.5, crecer: 0.5, vida: 1, g: 18 });
        temblor = Math.max(temblor, 0.4);
    }

    // ── Construcción animada ──
    const caidas = [];
    function construir(i, id) {
        const c = castillos[i]; const p = c.piezas[id];
        if (!p || p.construida) return false;
        p.construida = true; p.obj.visible = true; p.fantasma.visible = false;
        caidas.push({ c, p, t: 0, y0: 26, aterrizado: false });
        p.obj.position.y = 26;
        c.pj.setEstado('celebrar', 2.6);
        refrescarEtiquetas();
        return true;
    }

    // ── Fantasmas para elegir pieza ──
    let fantasmasDe = -1; let resaltada = null;
    function mostrarFantasmas(i, ids) {
        castillos.forEach(c => Object.values(c.piezas).forEach(p => { p.fantasma.visible = false; }));
        fantasmasDe = ids ? i : -1;
        if (!ids) return;
        ids.forEach(id => { const p = castillos[i].piezas[id]; if (p && !p.construida) p.fantasma.visible = true; });
    }

    // ── Fuegos artificiales ──
    let fuegos = null;
    function cohete() {
        const c = castillos[fuegos.i];
        const p = c.centro.clone().add(v3((Math.random() - 0.5) * 14, 2, (Math.random() - 0.5) * 14));
        fuegos.cohetes.push({ p, v: v3((Math.random() - 0.5) * 3, 22 + Math.random() * 8, (Math.random() - 0.5) * 3), t: 0, explota: 1 + Math.random() * 0.5, color: [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xe040fb, new THREE.Color(c.eq.color).getHex()][Math.floor(Math.random() * 6)] });
        S.cohete();
    }

    // ── Bucle ──
    const reloj = new THREE.Clock();
    let tTotal = 0;
    let dtForzado = null; let sinRender = false;
    function bucle() {
        const dt = dtForzado ?? Math.min(0.05, reloj.getDelta());
        tTotal += dt;
        // personajes y llamas
        castillos.forEach(c => c.pj.update(tTotal));
        llamas.forEach((l, k) => { l.scale.set(1 + Math.sin(tTotal * 13 + k) * 0.12, 1 + Math.sin(tTotal * 17 + k * 2) * 0.2, 1); });
        // banderas al viento y altura según la torre del homenaje
        castillos.forEach(c => {
            const b = c.piezas.bandera; if (!b) return;
            const altura = c.piezas.homenaje?.construida ? 8.9 : 0;
            const caida = caidas.find(x => x.p === b);
            if (!caida) b.obj.position.y += (altura - b.obj.position.y) * Math.min(1, dt * 4);
            b.fantasma.userData.y0 = altura;
            if (b.id !== resaltada) b.fantasma.position.y = altura;
            const tela = b.obj.userData.tela;
            if (tela && b.construida) {
                const pos = tela.geometry.attributes.position; const base = tela.userData.base;
                for (let k = 0; k < pos.count; k++) {
                    const x = base[k * 3];
                    pos.setZ(k, Math.sin(x * 2.2 - tTotal * 6) * 0.18 * x);
                }
                pos.needsUpdate = true;
            }
        });
        // escudos
        castillos.forEach(c => {
            const e = c.escudo;
            e.visible = c.protegido || e.userData.pulso > 0.02;
            e.userData.pulso *= Math.exp(-dt * 3);
            e.userData.matE.opacity = 0.1 + Math.sin(tTotal * 2 + c.i) * 0.03 + e.userData.pulso * 0.5;
            e.userData.matW.opacity = 0.16 + e.userData.pulso * 0.6;
            e.rotation.y = tTotal * 0.1;
        });
        // fantasmas
        if (fantasmasDe >= 0) {
            Object.values(castillos[fantasmasDe].piezas).forEach(p => {
                if (!p.fantasma.visible) return;
                const on = p.id === resaltada;
                const op = on ? 0.5 + Math.sin(tTotal * 8) * 0.15 : 0.16 + Math.sin(tTotal * 3) * 0.05;
                p.fantasma.traverse(o => { if (o.material) o.material.opacity = op; });
                p.fantasma.position.y = (p.fantasma.userData.y0 || 0) + (on ? 0.25 + Math.sin(tTotal * 6) * 0.15 : 0);
            });
        }
        // caídas de piezas
        for (let k = caidas.length - 1; k >= 0; k--) {
            const x = caidas[k]; x.t += dt;
            const base = x.p.id === 'bandera' ? (x.c.piezas.homenaje?.construida ? 8.9 : 0) : 0;
            if (!x.aterrizado) {
                const kk = Math.min(1, x.t / 0.6);
                x.p.obj.position.y = base + x.y0 * (1 - kk * kk);
                if (kk >= 1) {
                    x.aterrizado = true; x.t = 0;
                    x.p.obj.updateMatrixWorld(true);
                    const caja = new THREE.Box3().setFromObject(x.p.obj);
                    const centro = caja.getCenter(v3()); centro.y = base;
                    polvoAnillo(centro, Math.max(3, caja.getSize(v3()).x * 0.6), 24);
                    brillos(caja.getCenter(v3()), 0xfff3b0, 26, 3);
                    temblor = Math.max(temblor, 0.5);
                    S.construir();
                }
            } else {
                const s = 1 - Math.sin(Math.min(1, x.t / 0.45) * Math.PI) * 0.12 * Math.exp(-x.t * 3);
                x.p.obj.scale.set(1 + (1 - s) * 0.5, s, 1 + (1 - s) * 0.5);
                x.p.obj.position.y = base;
                if (x.t > 0.45) { x.p.obj.scale.set(1, 1, 1); caidas.splice(k, 1); }
            }
        }
        // bala
        if (bola) {
            let rest = dt;
            while (rest > 0 && bola) { const h = Math.min(SUB, rest); pasoBola(h); rest -= h; }
            if (bola) {
                balaMesh.position.copy(bola.p);
                bola.trazo -= dt;
                if (bola.trazo <= 0) { bola.trazo = 0.025; particula(bola.p.clone(), v3(0, 0.3, 0), { color: 0xe5e7eb, tam: 0.9, crecer: 2.4, vida: 1.2, opacidad: 0.5, rozar: 1 }); }
            }
        }
        if (retroceso > 0 && foco >= 0) {
            retroceso = Math.max(0, retroceso - dt * 2.5);
            const c = castillos[tiroAnterior ?? foco];
            if (c) c.canon.tubo.position.z = -Math.sin(retroceso * Math.PI) * 0.45;
        }
        // partículas
        for (let k = particulas.length - 1; k >= 0; k--) {
            const p = particulas[k]; p.vida -= dt;
            if (p.vida <= 0) { p.s.removeFromParent(); p.s.material.dispose(); particulas.splice(k, 1); continue; }
            const f = 1 - p.vida / p.max;
            p.v.y -= p.g * dt;
            if (p.rozar) p.v.multiplyScalar(Math.exp(-p.rozar * dt));
            p.s.position.addScaledVector(p.v, dt);
            p.s.scale.setScalar(p.tam * (1 + (p.crecer - 1) * f));
            p.s.material.opacity = p.opacidad * (1 - f);
        }
        // escombros
        for (let k = escombros.length - 1; k >= 0; k--) {
            const e = escombros[k]; e.vida -= dt;
            if (e.vida <= 0) {
                e.m.position.y -= dt * 0.6;
                if (e.vida < -1.5) { e.m.removeFromParent(); escombros.splice(k, 1); }
                continue;
            }
            e.v.y -= 22 * dt;
            e.m.position.addScaledVector(e.v, dt);
            e.m.rotation.x += e.w.x * dt; e.m.rotation.y += e.w.y * dt; e.m.rotation.z += e.w.z * dt;
            const suelo = e.m.scale.y * 0.5;
            if (e.m.position.y < suelo) {
                e.m.position.y = suelo;
                if (Math.abs(e.v.y) > 2.5) e.v.y = -e.v.y * 0.3; else e.v.y = 0;
                e.v.x *= 0.6; e.v.z *= 0.6; e.w.multiplyScalar(0.6);
            }
        }
        // fuegos artificiales
        if (fuegos) {
            fuegos.t += dt; fuegos.prox -= dt;
            if (fuegos.prox <= 0 && fuegos.t < fuegos.dur) { cohete(); fuegos.prox = 0.25 + Math.random() * 0.5; }
            for (let k = fuegos.cohetes.length - 1; k >= 0; k--) {
                const r = fuegos.cohetes[k]; r.t += dt;
                r.v.y -= 9 * dt; r.p.addScaledVector(r.v, dt);
                particula(r.p.clone(), v3(0, 0, 0), { color: 0xffe0a0, tam: 0.5, crecer: 0.3, vida: 0.4, aditivo: true });
                if (r.t >= r.explota) {
                    for (let q = 0; q < 46; q++) particula(r.p.clone(), esfera(9 + Math.random() * 4), { color: r.color, tam: 0.9, crecer: 0.4, vida: 1.2 + Math.random() * 0.6, g: 4, aditivo: true, rozar: 1.2, tex: texEstrella });
                    particula(r.p.clone(), v3(0, 0, 0), { color: r.color, tam: 8, crecer: 2, vida: 0.3, aditivo: true });
                    S.petardo();
                    fuegos.cohetes.splice(k, 1);
                }
            }
            if (fuegos.t > fuegos.dur + 3 && !fuegos.cohetes.length) fuegos = null;
        }
        nubes.forEach((n, k) => { n.position.x += dt * (0.8 + (k % 3) * 0.3); if (n.position.x > 500) n.position.x = -500; });
        // cámara
        calcularObjetivo(dt);
        const k = 1 - Math.exp(-dt * suavidad);
        cam.pos.lerp(obj.pos, modo === 'bola' ? Math.min(1, k * 1.6) : k);
        cam.mira.lerp(obj.mira, modo === 'bola' ? Math.min(1, k * 2.2) : k);
        camara.position.copy(cam.pos);
        if (temblor > 0) { camara.position.add(esfera(temblor * 0.35)); temblor = Math.max(0, temblor - dt * 2); }
        camara.lookAt(cam.mira);
        if (!sinRender) renderer.render(escena, camara);
    }
    let tiroAnterior = null;
    renderer.setAnimationLoop(bucle);

    // ── Ratón / táctil: arrastrar = girar la vista; clic en una pieza fantasma = elegirla ──
    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
    let abajo = null;
    const el = renderer.domElement;
    const fantasmaBajo = (ev) => {
        if (fantasmasDe < 0) return null;
        const r = el.getBoundingClientRect();
        ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, camara);
        const objetos = Object.values(castillos[fantasmasDe].piezas).filter(p => p.fantasma.visible).map(p => p.fantasma);
        const hit = ray.intersectObjects(objetos, true)[0];
        return hit ? hit.object.userData.piezaId : null;
    };
    const onDown = (ev) => { abajo = { x: ev.clientX, y: ev.clientY, mov: 0 }; S.despertar?.(); };
    const onMove = (ev) => {
        if (abajo) {
            const dx = ev.clientX - abajo.x; abajo.mov += Math.abs(dx) + Math.abs(ev.clientY - abajo.y);
            abajo.x = ev.clientX; abajo.y = ev.clientY;
            if (['general', 'equipo', 'victoria'].includes(modo)) arrastre -= dx * 0.006;
        } else if (fantasmasDe >= 0 && ev.target === el) {
            const id = fantasmaBajo(ev);
            el.style.cursor = id ? 'pointer' : 'grab';
            if (id !== resaltada && id) { resaltada = id; cb.onHoverPieza?.(id); }
        }
    };
    const onUp = (ev) => {
        if (abajo && abajo.mov < 8 && ev.target === el) {
            const id = fantasmaBajo(ev);
            if (id) cb.onClicPieza?.(id);
        }
        abajo = null;
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const ro = new ResizeObserver(() => {
        const w = cont.clientWidth, h = cont.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camara.aspect = w / h;
        camara.fov = w / h < 1 ? 68 : 50;
        camara.updateProjectionMatrix();
    });
    ro.observe(cont);

    // ── API ──
    return {
        vistaGeneral() { setModo('general'); },
        vistaEquipo(i) { setModo('equipo', i); },
        setTurno(i) { turno = i; refrescarEtiquetas(); },
        construir,
        piezasConstruidas: (i) => Object.values(castillos[i].piezas).filter(p => p.construida).map(p => p.id),
        mostrarFantasmas,
        resaltar(id) { resaltada = id; },
        setProtegidos(lista) { castillos.forEach((c, k) => { c.protegido = !!lista?.[k]; }); refrescarEtiquetas(); },
        estado(i, e, seg) { castillos[i]?.pj.setEstado(e, seg); },
        prepararDisparo(i, j, { ayuda = 'parcial', tol = 4.5, angulo = 45, v = 25 } = {}) {
            castillos.forEach(c => { c.pj.grupo.rotation.y = 0; });
            tiro = { i, j, ayuda, tol, angulo, v };
            tiroAnterior = i;
            setModo('apuntar', i, j);
            orientarCanon();
            const t = castillos[j];
            if (tol > 0) { zona.scale.setScalar(tol); zona.position.set(t.centro.x, 0.1, t.centro.z); zona.visible = true; } else zona.visible = false;
            castillos[i].pj.setEstado('apuntar');
            pintarTrayectoria();
            return { distancia: distanciaObjetivo(), altura: salida().p0.y };
        },
        apuntar(angulo, v) {
            if (!tiro) return null;
            tiro.angulo = angulo; tiro.v = v;
            orientarCanon(); pintarTrayectoria();
            return { distancia: distanciaObjetivo(), altura: salida().p0.y };
        },
        cancelarDisparo() { tiro = null; trazado.visible = false; marca.visible = false; zona.visible = false; castillos.forEach(c => { c.pj.grupo.rotation.y = 0; c.pj.setEstado('idle'); }); },
        disparar,
        victoria(i) { setModo('victoria', i); fuegos = { i, t: 0, dur: 9, prox: 0, cohetes: [] }; castillos[i].pj.setEstado('celebrar', 12); castillos.forEach(c => { if (c.i !== i) c.pj.setEstado('triste', 5); }); },
        celebrar(i) { castillos[i].pj.setEstado('celebrar', 2.5); },
        destruir() {
            renderer.setAnimationLoop(null);
            ro.disconnect();
            el.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            castillos.forEach(c => c.etiqueta.material.map?.dispose());
            liberar(escena, renderer, recursos);
        },
        _depurar: () => ({ castillos, tiro, bola, modo, escena, camara }),
        _paso(n = 1, dt = 1 / 60) { for (let k = 0; k < n; k++) { dtForzado = dt; sinRender = k < n - 1; bucle(); } dtForzado = null; sinRender = false; },
    };
}

// ─────────────────────────── Galería para elegir personaje ───────────────────────────
export function crearGaleria(cont, cb = {}) {
    const { renderer } = montarRenderer(cont, { sombras: true });
    renderer.toneMappingExposure = 0.9;
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0x1e1b4b);
    escena.fog = new THREE.Fog(0x1e1b4b, 18, 40);
    const camara = new THREE.PerspectiveCamera(36, (cont.clientWidth || 800) / (cont.clientHeight || 400), 0.1, 100);
    const M = fabricaMateriales();
    escena.add(new THREE.HemisphereLight(0xc7d2fe, 0x312e81, 1.4));
    const foco = new THREE.DirectionalLight(0xffffff, 2.6);
    foco.position.set(3, 9, 8); foco.castShadow = true;
    foco.shadow.mapSize.set(1024, 1024);
    Object.assign(foco.shadow.camera, { left: -10, right: 10, top: 8, bottom: -4, near: 1, far: 30 });
    escena.add(foco);
    const contraluz = new THREE.DirectionalLight(0xf0abfc, 1.2); contraluz.position.set(-6, 5, -8); escena.add(contraluz);
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.7 }));
    suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);
    const n = PERSONAJES.length;
    const tex = texturaEstrella();
    const items = PERSONAJES.map((p, k) => {
        const a = ((k - (n - 1) / 2) / (n - 1)) * 2.2;
        const x = Math.sin(a) * 7.5, z = -Math.cos(a) * 7.5 + 4.2;
        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.35, 28), new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.4, metalness: 0.3 }));
        pedestal.position.set(x, 0.17, z); pedestal.receiveShadow = true; pedestal.castShadow = true; escena.add(pedestal);
        const aro = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        aro.rotation.x = Math.PI / 2; aro.position.set(x, 0.36, z); aro.visible = false; escena.add(aro);
        const pj = crearPersonaje(p.id, '#a78bfa', M);
        pj.grupo.position.set(x, 0.35, z);
        pj.grupo.rotation.y = Math.atan2(-x, 12 - z) * 0.7;
        escena.add(pj.grupo);
        return { p, pj, aro, pedestal, x, z, color: null, base: pj.grupo.rotation.y };
    });
    const brillo = [];
    const rel = new THREE.Clock(); let t = 0; let resaltado = null;
    camara.position.set(0, 2.5, 11.8); camara.lookAt(0, 1.25, 0);
    renderer.setAnimationLoop(() => {
        const dt = Math.min(0.05, rel.getDelta()); t += dt;
        items.forEach(it => {
            it.pj.update(t);
            const on = it.p.id === resaltado;
            it.pj.grupo.rotation.y += ((on ? Math.sin(t * 1.5) * 0.5 : it.base) - it.pj.grupo.rotation.y) * Math.min(1, dt * 4);
            const s = on ? 1.15 : 1;
            it.pj.grupo.scale.lerp(new THREE.Vector3(s, s, s), Math.min(1, dt * 6));
        });
        for (let k = brillo.length - 1; k >= 0; k--) {
            const b = brillo[k]; b.v -= dt;
            b.s.position.y += dt * 1.6; b.s.material.opacity = Math.max(0, b.v);
            if (b.v <= 0) { b.s.removeFromParent(); b.s.material.dispose(); brillo.splice(k, 1); }
        }
        renderer.render(escena, camara);
    });
    const ro = new ResizeObserver(() => {
        const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return;
        renderer.setSize(w, h); camara.aspect = w / h;
        camara.position.z = w / h < 1.2 ? 19 : 11.8;
        camara.updateProjectionMatrix();
    });
    ro.observe(cont);
    const el = renderer.domElement;
    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
    const onClick = (ev) => {
        const r = el.getBoundingClientRect();
        ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, camara);
        const hit = ray.intersectObjects(items.flatMap(it => [it.pj.grupo, it.pedestal]), true)[0];
        if (!hit) return;
        const it = items.find(x => { let o = hit.object; while (o) { if (o === x.pj.grupo || o === x.pedestal) return true; o = o.parent; } return false; });
        if (it) cb.onElegir?.(it.p.id);
    };
    el.addEventListener('click', onClick);
    return {
        resaltar(id) {
            if (resaltado !== id) items.find(x => x.p.id === id)?.pj.setEstado('saludar', 2.5);
            resaltado = id;
        },
        asignar(mapa) { // { idPersonaje: colorEquipo }
            items.forEach(it => {
                const c = mapa[it.p.id];
                it.aro.visible = !!c;
                if (c) it.aro.material.color.set(c);
                it.pedestal.material.color.set(c ? new THREE.Color(c).multiplyScalar(0.7) : 0x4338ca);
                if (c && it.color !== c) {
                    it.pj.setEstado('celebrar', 2);
                    for (let q = 0; q < 16; q++) {
                        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
                        s.position.set(it.x + (Math.random() - 0.5) * 1.6, 0.5 + Math.random() * 2.5, it.z + (Math.random() - 0.5) * 1.6);
                        s.scale.setScalar(0.35 + Math.random() * 0.3);
                        escena.add(s); brillo.push({ s, v: 1 + Math.random() });
                    }
                }
                it.color = c || null;
            });
        },
        destruir() {
            renderer.setAnimationLoop(null);
            ro.disconnect();
            el.removeEventListener('click', onClick);
            liberar(escena, renderer, [tex]);
        },
    };
}
