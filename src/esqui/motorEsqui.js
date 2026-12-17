// ─── Motor del Slalom 3D (three.js, fuera de React) ─────────────────────────
// Descenso por una pista pisada entre puertas rojas y azules. Al cruzar una puerta
// el esquiador entra en cámara lenta (o se para) hasta que la interfaz llama a
// responder(j, ok): acierto = impulso y combo; fallo = caída con nube de nieve.
// 1-4 esquiadores a la vez en pantalla partida (cada uno con su cámara) y
// «fantasmas» de bajadas anteriores para el modo por turnos.
//
// Realismo: cielo atmosférico procedural + IBL (PMREM), ACES + sRGB, nieve PBR con
// mapas procedurales (pana del pisapistas, grano, placas de hielo) y destellos,
// sombras PCF suaves que siguen al esquiador, niebla exponencial, partículas de
// nieve que cae y de spray de los cantos, bloom suave y resolución adaptativa.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { crearVREsqui } from './vrEsqui';

export const COLORES_JUGADOR = ['#1e88e5', '#e53935', '#43a047', '#fb8c00'];
export const ANCHO_PUERTA = 5.2;     // distancia entre los dos paneles de una puerta (m)
const MEDIA_PISTA = 21;              // media anchura de la pista pisada (m)
const G = 9.81;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(semilla = 1) { let s = semilla >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ─── Ruido ───────────────────────────────────────────────────────────────────
export function hash(i, j) { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
export function ruido(x, z) {
    const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export function fbm(x, z, oct = 5) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < oct; k++) { s += a * ruido(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
function crestas(x, z) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 5; k++) { const r = 1 - Math.abs(ruido(x * f, z * f) * 2 - 1); s += a * r * r; f *= 2.1; a *= 0.5; } return s; }

// ─── Relieve: la pista baja hacia −z, serpenteando un poco ──────────────────
export const centroPista = (z) => 9 * Math.sin(z / 150) + 4.5 * Math.sin(z / 57 + 2);

export const ALTO_SALTO = 1.8;
const LARGO_RAMPA = 12, CAIDA_LABIO = 1.4;
function crearRelieve({ puertas: nP = 20, dificultad = 'normal', semilla = 7 }) {
    const r = rng(semilla);
    const sep = dificultad === 'dificil' ? 34 : dificultad === 'facil' ? 44 : 40;
    const saltos = []; // labio de cada rampa (cada 5 puertas, en un hueco más largo)
    const [o0, o1] = { facil: [2, 3.8], normal: [3, 5.6], dificil: [4.2, 7] }[dificultad] || [3, 5.6];
    const puertas = [];
    let z = -55, lado = r() < 0.5 ? 1 : -1;
    for (let i = 0; i < nP; i++) {
        if (i) {
            if (i % 5 === 0 && i < nP - 1) { const zl = z - 40; saltos.push({ z: zl }); z = zl - 52; }
            else z -= sep + (r() - 0.5) * 8;
        }
        const x = centroPista(z) + lado * (o0 + r() * (o1 - o0));
        puertas.push({ x, z, lado, color: i % 2 ? 'azul' : 'rojo', i });
        lado = r() < 0.1 && i > 1 ? lado : -lado; // a veces dos seguidas al mismo lado (puerta retrasada)
    }
    const zMeta = puertas[nP - 1].z - 55;
    // pendiente por tramos → altura base integrada cada metro
    const zTop = 900, zBot = zMeta - 2800;
    const pendiente = (zz) => {
        if (zz > 10) return 0.08 + suave(10, 80, zz) * 0.55;                     // ladera por encima de la salida
        if (zz > -6) return 0.07;                                                 // plataforma de salida
        if (zz > zMeta) return lerp(0.1, 0.31 + 0.07 * Math.sin(zz / 97) + 0.05 * Math.sin(zz / 41 + 1.3), suave(-6, -40, zz));
        if (zz > zMeta - 300) return lerp(0.3, 0.035, suave(zMeta, zMeta - 45, zz)); // zona de meta casi llana
        return lerp(0.035, 0.12, suave(zMeta - 300, zMeta - 600, zz));
    };
    const n = Math.ceil(zTop - zBot) + 2;
    const tabla = new Float32Array(n);
    const i0 = Math.round(zTop); // índice de z = 0
    tabla[i0] = 0;
    for (let i = i0 + 1; i < n; i++) { const zz = zTop - i; tabla[i] = tabla[i - 1] - pendiente(zz + 0.5); }
    for (let i = i0 - 1; i >= 0; i--) { const zz = zTop - i; tabla[i] = tabla[i + 1] + pendiente(zz - 0.5); }
    const base = (zz) => {
        const f = clamp(zTop - zz, 0, n - 1.001), i = Math.floor(f);
        return lerp(tabla[i], tabla[i + 1], f - i);
    };
    /** Altura del suelo en (x, z). */
    /** Rampa de salto: sube suave hasta el labio y cae de golpe (en todo el ancho de la pista). */
    const rampa = (ad, zz) => {
        for (const S of saltos) {
            const d = zz - S.z;
            if (d > LARGO_RAMPA || d < -CAIDA_LABIO) continue;
            const lado = 1 - suave(MEDIA_PISTA - 3, MEDIA_PISTA + 0.5, ad);
            return lado * (d >= 0 ? ALTO_SALTO * Math.pow(1 - d / LARGO_RAMPA, 1.6) : ALTO_SALTO * Math.pow(1 + d / CAIDA_LABIO, 1.5));
        }
        return 0;
    };
    const altura = (x, zz, conRampa = true) => {
        let h = base(zz);
        const d = x - centroPista(zz), ad = Math.abs(d);
        if (conRampa && saltos.length) h += rampa(ad, zz);
        h += 0.3 * Math.sin(zz * 0.045 + x * 0.02) + 0.12 * Math.sin(zz * 0.13 + x * 0.11); // ondulación suave de la pista
        h += 0.32 * Math.exp(-((ad - MEDIA_PISTA - 1.4) ** 2) / 2.2);                       // cordón de nieve del pisapistas
        const o = Math.max(0, ad - MEDIA_PISTA - 2);
        if (o > 0) {
            const w = suave(0, 25, o);
            if (d < 0) h += Math.min(o, 800) * 0.17 + Math.min(o, 500) ** 2 * 0.0009; // izquierda: pared de la montaña
            else h += o * 0.12 - suave(50, 420, o) * Math.min(o, 650) * 0.62; // derecha: cae hacia el valle
            h += w * (3.5 * fbm(x / 55, zz / 55) + 1.2 * fbm(x / 13, zz / 13, 3) - 2.2);
            h += suave(450, 1500, o) * crestas(x / 900 + 5, zz / 900 - 3) * 820;  // cordilleras lejanas
        }
        return h;
    };
    const pendienteEn = (zz) => pendiente(zz);
    return { puertas, saltos, zMeta, zTop, zBot, altura, base, pendienteEn };
}

// ─── Texturas procedurales ──────────────────────────────────────────────────
export function lienzo(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
/** Mapa de normales a partir de una función de altura periódica (0..1 en u, v). */
function mapaNormales(tam, alturaUV, fuerza = 2) {
    const hs = new Float32Array(tam * tam);
    for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) hs[y * tam + x] = alturaUV(x / tam, y / tam);
    const [c, g] = lienzo(tam); const img = g.createImageData(tam, tam);
    const at = (x, y) => hs[((y + tam) % tam) * tam + ((x + tam) % tam)];
    for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
        const dx = (at(x + 1, y) - at(x - 1, y)) * fuerza, dy = (at(x, y + 1) - at(x, y - 1)) * fuerza;
        const l = Math.hypot(dx, dy, 1), k = (y * tam + x) * 4;
        img.data[k] = (-dx / l * 0.5 + 0.5) * 255; img.data[k + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace;
    return t;
}
// ruido periódico (para que la textura repita sin costuras)
const rPer = (u, v, f) => { const x = u * f, y = v * f; const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; const H = (a, b) => hash(((a % f) + f) % f, ((b % f) + f) % f); const s = fx * fx * (3 - 2 * fx), t = fy * fy * (3 - 2 * fy); return lerp(lerp(H(i, j), H(i + 1, j), s), lerp(H(i, j + 1), H(i + 1, j + 1), s), t); };
export function texturasNieve(tam) {
    // Pista: pana del pisapistas (surcos a lo largo de la pendiente) + grano + pequeñas huellas
    const pana = mapaNormales(tam, (u, v) => 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 24) * (0.75 + 0.25 * rPer(u, v, 8))
        + 0.35 * rPer(u, v, 64) + 0.25 * rPer(u, v, 128) + 0.5 * rPer(u, v, 16) * 0.6, 3.2);
    // Fuera de pista: nieve polvo con ondas de viento
    const polvo = mapaNormales(tam, (u, v) => 0.6 * rPer(u, v, 6) + 0.3 * Math.sin((v + 0.15 * rPer(u, v, 4)) * Math.PI * 2 * 10) * rPer(u, v, 3) + 0.25 * rPer(u, v, 64) + 0.15 * rPer(u, v, 128), 2.2);
    // Rugosidad: placas de hielo más brillantes (oscuro = liso)
    const [c, g] = lienzo(tam); const img = g.createImageData(tam, tam);
    for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
        const u = x / tam, v = y / tam;
        const hielo = suave(0.62, 0.78, rPer(u, v, 5) * 0.7 + rPer(u, v, 17) * 0.3);
        const val = lerp(0.86, 0.38, hielo) + (rPer(u, v, 90) - 0.5) * 0.12;
        const k = (y * tam + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = clamp(val, 0, 1) * 255; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const rug = new THREE.CanvasTexture(c); rug.wrapS = rug.wrapT = THREE.RepeatWrapping; rug.colorSpace = THREE.NoColorSpace;
    return { pana, polvo, rug };
}
export function texturaTexto(texto, { fondo = '#0d47a1', color = '#fff', w = 1024, h = 128, fuente = 'bold 78px Segoe UI, Arial', borde = null } = {}) {
    const [c, g] = lienzo(w, h);
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (borde) { g.strokeStyle = borde; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
    g.fillStyle = color; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
export function texturaTela(color) {
    const [c, g] = lienzo(256, 192);
    g.fillStyle = color; g.fillRect(0, 0, 256, 192);
    for (let y = 0; y < 192; y += 2) { g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.04})`; g.fillRect(0, y, 256, 1); } // trama
    for (let x = 0; x < 256; x += 2) { g.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.03})`; g.fillRect(x, 0, 1, 192); }
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = 'bold 54px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PiKT', 128, 100);
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 172);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
export function texturaRed() {
    const [c, g] = lienzo(128, 128);
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = '#ffffff'; g.lineWidth = 5;
    for (let k = -128; k < 256; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 128, 128); g.stroke(); g.beginPath(); g.moveTo(k + 128, 0); g.lineTo(k, 128); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
export function texturaMadera() {
    const [c, g] = lienzo(256, 256);
    g.fillStyle = '#6d4626'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
        g.fillStyle = `hsl(28, 42%, ${24 + Math.random() * 10}%)`; g.fillRect(0, y + 1, 256, 30);
        for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(30,15,5,${0.1 + Math.random() * 0.15})`; g.beginPath(); const yy = y + 3 + Math.random() * 26; g.moveTo(0, yy); g.bezierCurveTo(80, yy + Math.random() * 4 - 2, 170, yy + Math.random() * 4 - 2, 256, yy); g.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function texturaTraje(color) {
    const [c, g] = lienzo(256, 256);
    const base = new THREE.Color(color);
    g.fillStyle = color; g.fillRect(0, 0, 256, 256);
    g.fillStyle = `#${base.clone().offsetHSL(0, 0, -0.18).getHexString()}`; g.beginPath(); g.moveTo(0, 150); g.lineTo(256, 60); g.lineTo(256, 120); g.lineTo(0, 210); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(0, 130); g.lineTo(256, 40); g.lineTo(256, 52); g.lineTo(0, 142); g.fill();
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},0.04)`; g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
function texturaDorsal(num, color) {
    const [c, g] = lienzo(128, 128);
    g.fillStyle = '#fafafa'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = color; g.fillRect(0, 0, 128, 22);
    g.fillStyle = '#111'; g.font = 'bold 72px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), 64, 76);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
export function texturaChispa() {
    const [c, g] = lienzo(64, 64);
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

// ─── Materiales de nieve con destellos (onBeforeCompile) ─────────────────────
export function materialNieve({ normalMap, roughnessMap, color = 0xf3f7fd, rugosidad = 0.8, normalEscala = 0.55, vertexColors = false, uniformes }) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rugosidad, metalness: 0, normalMap, roughnessMap, vertexColors, envMapIntensity: 0.9 });
    m.normalScale.set(normalEscala, normalEscala);
    m.onBeforeCompile = (sh) => {
        sh.uniforms.uSol = uniformes.uSol;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosMundo;')
            .replace('#include <project_vertex>', '#include <project_vertex>\nvPosMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosMundo;\nuniform vec3 uSol;')
            .replace('#include <opaque_fragment>', `
                {
                    // destellos de los cristales de nieve: celdas al azar con una normal propia
                    // hash estable aunque las coordenadas sean grandes (estaciones reales a 3000 m): sin sin()
                    vec3 cel = floor(mod(vPosMundo, 97.0) * 11.0);
                    vec3 p3 = fract(cel * 0.1031); p3 += dot(p3, p3.zyx + 31.32);
                    float h1 = fract((p3.x + p3.y) * p3.z);
                    float h2 = fract(h1 * 91.7), h3 = fract(h1 * 57.3);
                    vec3 nC = normalize(vec3(h2 - 0.5, 1.6, h3 - 0.5));
                    vec3 V = normalize(cameraPosition - vPosMundo);
                    float dist = length(cameraPosition - vPosMundo);
                    float g = pow(max(dot(reflect(-uSol, nC), V), 0.0), 90.0) * step(0.9, h1) * smoothstep(42.0, 4.0, dist);
                    outgoingLight += vec3(1.0, 0.97, 0.9) * g * 5.0;
                }
                #include <opaque_fragment>`);
    };
    return m;
}

// ─── Cielo atmosférico procedural (también para el mapa de entorno) ──────────
export function crearCielo(solDir, radio = 5000, discoSol = 40) {
    const lin = (r, g, b) => new THREE.Vector3(r, g, b);
    const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
        uniforms: {
            uSol: { value: solDir.clone() }, uZenit: { value: lin(0.035, 0.13, 0.48) }, uHorizonte: { value: lin(0.42, 0.56, 0.78) },
            uColSol: { value: lin(1.0, 0.9, 0.75) }, uDisco: { value: discoSol },
        },
        vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
        fragmentShader: `
            uniform vec3 uSol, uZenit, uHorizonte, uColSol; uniform float uDisco; varying vec3 vDir;
            void main(){
                vec3 d = normalize(vDir);
                float h = max(d.y, 0.0);
                vec3 col = mix(uHorizonte, uZenit, pow(h, 0.38));
                col = mix(col, uHorizonte * 1.05, exp(-h * 22.0) * 0.55);          // bruma en el horizonte
                if (d.y < 0.0) col = mix(uHorizonte, uHorizonte * vec3(0.85, 0.9, 0.97), clamp(-d.y * 3.0, 0.0, 1.0));
                float mu = max(dot(d, uSol), 0.0);
                col += uColSol * (pow(mu, 6.0) * 0.18 + pow(mu, 48.0) * 0.45 + pow(mu, 600.0) * 1.5); // halo de Mie
                col += uColSol * smoothstep(0.99955, 0.99975, mu) * uDisco;          // disco solar
                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }`,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(radio, 48, 24), mat);
    m.frustumCulled = false; m.renderOrder = -10;
    return m;
}

// ─── Pinos nevados (geometría con colores por vértice) ───────────────────────
export function geometriaPino(r) {
    const partes = [];
    const tronco = new THREE.CylinderGeometry(0.12, 0.2, 2.2, 7); tronco.translate(0, 1.1, 0);
    const cT = new Float32Array(tronco.attributes.position.count * 3); for (let i = 0; i < cT.length; i += 3) { cT[i] = 0.16; cT[i + 1] = 0.1; cT[i + 2] = 0.06; }
    tronco.setAttribute('color', new THREE.BufferAttribute(cT, 3)); tronco.computeVertexNormals(); partes.push(tronco);
    const capas = 6;
    for (let k = 0; k < capas; k++) {
        const t = k / (capas - 1);
        const rad = lerp(2.0, 0.45, t) * (0.9 + r() * 0.2), alto = lerp(2.0, 1.5, t), y = 1.5 + k * 1.05;
        const c = new THREE.ConeGeometry(rad, alto, 11, 3, true);
        const p = c.attributes.position, col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
            const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
            const borde = (alto / 2 - py) / alto; // 0 arriba, 1 en el borde
            const ang = Math.atan2(pz, px), jag = 1 + (Math.sin(ang * 5 + k * 1.7) * 0.12 + (r() - 0.5) * 0.16) * borde;
            p.setXYZ(i, px * jag, py - borde * borde * 0.35 * (0.6 + r() * 0.8), pz * jag);
            // nieve sobre las ramas: arriba de cada piso, a manchas; el borde caído queda verde
            const nieve = clamp((1 - borde) * 1.25 - 0.25 + (r() - 0.5) * 0.7 + Math.sin(ang * 3 + k) * 0.2, 0, 1) > 0.42 ? 1 : 0;
            const verde = [0.06 + r() * 0.03, 0.17 + r() * 0.05, 0.1 + r() * 0.03];
            col[i * 3] = lerp(verde[0], 0.9, nieve); col[i * 3 + 1] = lerp(verde[1], 0.93, nieve); col[i * 3 + 2] = lerp(verde[2], 0.98, nieve);
        }
        c.setAttribute('color', new THREE.BufferAttribute(col, 3));
        c.translate(0, y, 0);
        c.computeVertexNormals(); // normales suaves ANTES de des-indexar
        partes.push(c);
    }
    return mergeGeometries(partes.map(x => (x.index ? x.toNonIndexed() : x)));
}
export function geometriaRoca(r) {
    const g = new THREE.IcosahedronGeometry(1, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
        const n = 0.75 + 0.35 * fbm(v.x * 1.7 + 3, v.z * 1.7 + v.y * 1.3, 3);
        v.multiplyScalar(n); v.y *= 0.62; p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const nrm = g.attributes.normal, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
        const sn = suave(0.35, 0.65, nrm.getY(i) + (r() - 0.5) * 0.25);
        const gris = 0.2 + r() * 0.08;
        col[i * 3] = lerp(gris, 0.92, sn); col[i * 3 + 1] = lerp(gris * 1.02, 0.94, sn); col[i * 3 + 2] = lerp(gris * 1.08, 0.99, sn);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
}

// ─── Esquiador articulado ────────────────────────────────────────────────────
const L_MUSLO = 0.42, L_TIBIA = 0.42;
export function crearEsquiador(color, dorsal, { fantasma = false } = {}) {
    const raiz = new THREE.Group();
    const caida = new THREE.Group(); raiz.add(caida);
    const inclina = new THREE.Group(); caida.add(inclina);
    const mats = [];
    const M = (o) => { const m = new THREE.MeshPhysicalMaterial(o); if (fantasma) { m.transparent = true; m.opacity = 0.32; m.depthWrite = false; } mats.push(m); return m; };
    const traje = M({ color: 0xffffff, map: texturaTraje(color), roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(color) });
    const oscuro = M({ color: 0x1b1f24, roughness: 0.55 });
    const bota = M({ color: 0x1d2128, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 });          // carcasa de plástico brillante
    const botaColor = M({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 });                  // lengüeta y correa del color del equipo
    const suela = M({ color: 0x3a3f47, roughness: 0.8 });
    const casco = M({ color, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.1 });
    const gafas = M({ color: 0xff8f00, metalness: 1, roughness: 0.06, iridescence: 1, iridescenceIOR: 1.6 });
    const piel = M({ color: 0xe0ac8a, roughness: 0.6 });
    const metal = M({ color: 0xb0bec5, metalness: 1, roughness: 0.25 });
    const texEsqui = texturaTexto('PiKT ▸▸▸ SLALOM', { fondo: '#111', color, w: 512, h: 64, fuente: 'bold 40px Segoe UI, Arial' });
    texEsqui.center.set(0.5, 0.5); texEsqui.rotation = Math.PI / 2; // el dibujo a lo largo del esquí
    const esquiMat = M({ color: 0xffffff, map: texEsqui, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
    const malla = (geo, mat, sombra = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = sombra && !fantasma; m.receiveShadow = !fantasma; return m; };

    // esquís (con la espátula levantada)
    const geoEsqui = new THREE.BoxGeometry(0.075, 0.022, 1.66, 1, 1, 12);
    { const p = geoEsqui.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < -0.58) p.setY(i, p.getY(i) + ((-z - 0.58) / 0.25) ** 2 * 0.055); if (z > 0.72) p.setY(i, p.getY(i) + ((z - 0.72) / 0.11) ** 2 * 0.012); } geoEsqui.computeVertexNormals(); }
    // las UV de la caja: ponemos el dibujo en la cara de arriba a lo largo del esquí
    const esquis = [-1, 1].map(s => { const e = malla(geoEsqui, esquiMat); e.position.set(s * 0.12, 0.012, 0); inclina.add(e); return e; });
    // botas sobre los esquís
    // Bota de esquí con forma: perfil lateral (puntera baja, empeine, caña alta inclinada hacia delante) extruido con bisel
    const perfilBota = (pts, ancho, bisel) => {
        const sh = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
        const g = new THREE.ExtrudeGeometry(sh, { depth: ancho - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 8 });
        g.rotateY(Math.PI / 2); g.translate(-(ancho - 2 * bisel) / 2, 0, 0); // u (delante) → −z, ancho → x
        g.computeVertexNormals();
        return g;
    };
    const geoCarcasa = perfilBota([[-0.135, 0.02], [0.13, 0.02], [0.152, 0.035], [0.155, 0.065], [0.13, 0.09], [0.07, 0.115], [0.045, 0.16], [0.05, 0.25], [0.06, 0.29], [-0.075, 0.3], [-0.095, 0.24], [-0.11, 0.13], [-0.135, 0.07]], 0.1, 0.014);
    const geoLengueta = perfilBota([[0.035, 0.13], [0.065, 0.12], [0.06, 0.2], [0.07, 0.285], [0.05, 0.29], [0.04, 0.2]], 0.07, 0.008);
    const geoSuela = new THREE.BoxGeometry(0.1, 0.022, 0.3); geoSuela.translate(0, 0.011, -0.008);
    const geoHebilla = new THREE.BoxGeometry(0.112, 0.012, 0.022);
    const geoCorrea = new THREE.BoxGeometry(0.118, 0.03, 0.05);
    const geoFijacion = new THREE.BoxGeometry(0.07, 0.03, 0.06);
    const botas = [-1, 1].map(s => {
        const b = new THREE.Group(); b.position.set(s * 0.12, 0.024, 0.02); inclina.add(b);
        b.add(malla(geoCarcasa, bota), malla(geoLengueta, botaColor), malla(geoSuela, suela, false));
        // hebillas metálicas (empeine y caña) y correa de velcro arriba
        [[0.105, -0.085, -0.35], [0.165, -0.05, -0.1], [0.225, -0.045, 0]].forEach(([y, z, rx]) => { const h = malla(geoHebilla, metal, false); h.position.set(0, y, z); h.rotation.x = rx; b.add(h); });
        const correa = malla(geoCorrea, botaColor, false); correa.position.set(0, 0.272, -0.005); b.add(correa);
        // fijaciones del esquí (talonera y puntera)
        [[-0.17], [0.16]].forEach(([z]) => { const f = malla(geoFijacion, oscuro, false); f.position.set(0, 0.005, z); b.add(f); });
        return b;
    });
    // pelvis + piernas (IK de dos huesos en el plano sagital)
    const pelvis = new THREE.Group(); inclina.add(pelvis);
    const geoPelvis = new THREE.CapsuleGeometry(0.115, 0.16, 4, 10); geoPelvis.rotateZ(Math.PI / 2);
    pelvis.add(malla(geoPelvis, traje));
    const geoMuslo = new THREE.CapsuleGeometry(0.072, L_MUSLO - 0.1, 4, 10); geoMuslo.translate(0, -L_MUSLO / 2, 0);
    const geoTibia = new THREE.CapsuleGeometry(0.048, L_TIBIA - 0.1, 4, 10); // dentro de la caña de la bota geoTibia.translate(0, -L_TIBIA / 2, 0);
    const piernas = [-1, 1].map(s => {
        const cadera = new THREE.Group(); cadera.position.x = s * 0.1; pelvis.add(cadera);
        const muslo = malla(geoMuslo, traje); cadera.add(muslo);
        const rodilla = new THREE.Group(); rodilla.position.y = -L_MUSLO; cadera.add(rodilla);
        rodilla.add(malla(geoTibia, traje));
        return { s, cadera, rodilla };
    });
    // tronco
    const tronco = new THREE.Group(); pelvis.add(tronco);
    const geoTorso = new THREE.CapsuleGeometry(0.15, 0.3, 6, 12); geoTorso.scale(1.12, 1, 0.82); geoTorso.translate(0, 0.27, 0);
    tronco.add(malla(geoTorso, traje));
    const dorsalMat = M({ map: texturaDorsal(dorsal, color), roughness: 0.7, side: THREE.DoubleSide });
    const geoDorsal = new THREE.PlaneGeometry(0.2, 0.2);
    const dFr = malla(geoDorsal, dorsalMat, false); dFr.position.set(0, 0.3, -0.128); dFr.rotation.y = Math.PI; tronco.add(dFr);
    const dTr = malla(geoDorsal, dorsalMat, false); dTr.position.set(0, 0.3, 0.128); tronco.add(dTr);
    const cuello = malla(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 8), traje); cuello.position.y = 0.56; tronco.add(cuello);
    const cabeza = new THREE.Group(); cabeza.position.y = 0.66; tronco.add(cabeza);
    cabeza.add(malla(new THREE.SphereGeometry(0.098, 16, 12), piel));
    const geoCasco = new THREE.SphereGeometry(0.125, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62); geoCasco.scale(1, 1.02, 1.12);
    const cs = malla(geoCasco, casco); cs.position.y = 0.012; cabeza.add(cs);
    const geoGafas = new THREE.CylinderGeometry(0.128, 0.128, 0.058, 20, 1, true, Math.PI * 0.62, Math.PI * 0.76);
    const gf = malla(geoGafas, gafas, false); gf.position.set(0, 0.005, -0.006); gf.scale.set(1, 1, 1.1); cabeza.add(gf);
    const cinta = malla(new THREE.CylinderGeometry(0.129, 0.129, 0.035, 20, 1, true), oscuro, false); cinta.position.y = 0.005; cinta.scale.z = 1.1; cabeza.add(cinta);
    // brazos + bastones
    const geoBrazo = new THREE.CapsuleGeometry(0.048, 0.2, 4, 8); geoBrazo.translate(0, -0.14, 0);
    const geoAnteb = new THREE.CapsuleGeometry(0.042, 0.18, 4, 8); geoAnteb.translate(0, -0.13, 0);
    const geoBaston = new THREE.CylinderGeometry(0.009, 0.007, 1.18, 6); geoBaston.translate(0, -0.59, 0);
    const geoRoseta = new THREE.CylinderGeometry(0.035, 0.035, 0.008, 10); geoRoseta.translate(0, -1.08, 0);
    const brazos = [-1, 1].map(s => {
        const hombro = new THREE.Group(); hombro.position.set(s * 0.2, 0.47, 0); tronco.add(hombro);
        hombro.add(malla(geoBrazo, traje));
        const codo = new THREE.Group(); codo.position.y = -0.27; hombro.add(codo);
        codo.add(malla(geoAnteb, traje));
        const mano = new THREE.Group(); mano.position.y = -0.27; codo.add(mano);
        mano.add(malla(new THREE.SphereGeometry(0.05, 10, 8), oscuro));
        const baston = new THREE.Group(); mano.add(baston);
        baston.add(malla(geoBaston, metal)); baston.add(malla(geoRoseta, oscuro, false));
        return { s, hombro, codo, baston };
    });
    return { raiz, caida, inclina, pelvis, piernas, tronco, cabeza, brazos, esquis, botas, mats };
}
/** Postura: agachado (0 de pie … 1 posición de huevo), inclinación lateral y angulación. */
export function posar(e, { agach = 0.3, lean = 0, abiertos = 0.12, caidaT = -1, tiempo = 0, frenando = 0 }) {
    e.inclina.rotation.z = -lean;
    const yCad = lerp(0.9, 0.6, agach), zCad = lerp(0.04, 0.17, agach);
    e.pelvis.position.set(Math.sin(lean) * -0.05, yCad, zCad);
    e.esquis.forEach((s, i) => { s.position.x = (i ? 1 : -1) * abiertos; s.rotation.y = frenando * (i ? -0.1 : 0.1); });
    e.botas.forEach((b, i) => { b.position.x = (i ? 1 : -1) * abiertos; });
    e.piernas.forEach(p => {
        const tobillo = { x: p.s * abiertos, y: 0.2, z: 0.03 };
        const dx = tobillo.x - (e.pelvis.position.x + p.s * 0.1), dy = tobillo.y - yCad, dz = tobillo.z - zCad;
        const D = clamp(Math.hypot(dy, dz), 0.1, L_MUSLO + L_TIBIA - 0.001);
        const beta = Math.atan2(-dz, -dy);
        const gamma = Math.acos(clamp(D / (L_MUSLO + L_TIBIA), -1, 1));
        p.cadera.rotation.set(beta + gamma, 0, Math.atan2(dx, D));
        p.rodilla.rotation.x = -2 * gamma;
    });
    const flex = -(0.3 + agach * 0.85);
    e.tronco.rotation.set(flex, 0, lean * 0.45);
    e.cabeza.rotation.x = -flex * 0.8;
    e.brazos.forEach(b => {
        const hom = 0.55 + agach * 0.75 + (caidaT >= 0 ? 1.2 : 0), cod = 0.55 + agach * 0.95;
        b.hombro.rotation.set(hom, 0, b.s * (0.18 + (caidaT >= 0 ? 0.9 : 0)));
        b.codo.rotation.x = cod;
        const deseado = lerp(-0.4, -1.45, agach) + Math.sin(tiempo * 2.2 + b.s) * 0.04;
        b.baston.rotation.x = deseado - (flex + hom + cod);
    });
}

// ─── Motor ───────────────────────────────────────────────────────────────────
/**
 * @param cont  elemento contenedor
 * @param op    { jugadores: 1-4, nombres[], puertas, dificultad, nPreguntas, pausaTotal, vidas, calidad ('auto'|'alta'|'media'|'baja'),
 *               conPreguntas, fantasmas: [{ nombre, color, muestras }], semilla, sonido }
 * @param cb    { onEstado, onCuenta, onPuerta, onCaida, onSalto, onMeta, onFin, onRed }
 */
export function crearDescenso(cont, op = {}, cb = {}) {
    const nJug = clamp(op.jugadores || 1, 1, 4);
    const esMovil = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches) && Math.min(window.innerWidth, window.innerHeight) < 820;
    let calidad = op.calidad && op.calidad !== 'auto' ? op.calidad : (esMovil ? 'media' : 'alta');
    if (nJug >= 3 && calidad === 'alta') calidad = 'media';
    const Q = {
        alta: { pr: Math.min(window.devicePixelRatio || 1, 2), sombra: 2048, arboles: 1700, nieve: 1800, bloom: true, aa: true, spray: 1600 },
        media: { pr: Math.min(window.devicePixelRatio || 1, 1.5), sombra: 1024, arboles: 800, nieve: 900, bloom: false, aa: true, spray: 900 },
        baja: { pr: 1, sombra: 0, arboles: 420, nieve: 450, bloom: false, aa: false, spray: 600 },
    }[calidad];
    if (nJug >= 3) { Q.aa = false; Q.pr = Math.min(Q.pr, 1.25); Q.nieve = Math.round(Q.nieve / 2); }
    if (nJug >= 3 && calidad !== 'alta') Q.sombra = 0;
    const relieve = crearRelieve({ puertas: op.puertas || 20, dificultad: op.dificultad || 'normal', semilla: op.semilla || 7 });
    const { puertas, zMeta, altura } = relieve;
    const conPreguntas = op.conPreguntas !== false;
    // las preguntas se reparten por la bajada (p. ej. 10 de 20 puertas)
    const nPreg = conPreguntas ? Math.min(puertas.length, op.nPreguntas || puertas.length) : 0;
    const conjPreg = new Set();
    for (let k = 0; k < nPreg; k++) conjPreg.add(Math.min(puertas.length - 1, Math.floor((k + 0.5) * puertas.length / nPreg)));
    const esPregunta = (i) => conjPreg.has(i);

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: Q.aa, powerPreference: 'high-performance' });
    let pr = Q.pr; const prMax = Q.pr;
    renderer.setPixelRatio(pr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = Q.sombra > 0;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (nJug > 1) renderer.shadowMap.autoUpdate = false;
    renderer.domElement.style.display = 'block'; renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    cont.appendChild(renderer.domElement);
    const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const escena = new THREE.Scene();
    const solDir = new THREE.Vector3(0.78, 0.36, -0.42).normalize();
    const uniformes = { uSol: { value: solDir } };
    const nieblaCol = new THREE.Color().setRGB(0.44, 0.57, 0.78, THREE.LinearSRGBColorSpace);
    escena.fog = new THREE.FogExp2(nieblaCol, 0.00052);

    // Cielo + entorno (IBL)
    const cielo = crearCielo(solDir); escena.add(cielo);
    {
        const pm = new THREE.PMREMGenerator(renderer);
        const esEnv = new THREE.Scene();
        const cieloEnv = crearCielo(solDir, 100, 6);
        cieloEnv.material.depthTest = true; esEnv.add(cieloEnv);
        // suelo nevado en el entorno: la luz que rebota de la nieve ilumina desde abajo
        const sueloEnv = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.55, 0.62, 0.72, THREE.LinearSRGBColorSpace) }));
        sueloEnv.rotation.x = -Math.PI / 2; sueloEnv.position.y = -8; esEnv.add(sueloEnv);
        const rt = pm.fromScene(esEnv, 0, 0.1, 300);
        escena.environment = rt.texture;
        escena.environmentIntensity = 0.5;
        pm.dispose(); cieloEnv.geometry.dispose(); cieloEnv.material.dispose(); sueloEnv.geometry.dispose(); sueloEnv.material.dispose();
    }
    // Sol (cálido) + rebote azulado de la nieve
    const sol = new THREE.DirectionalLight(0xffeccf, 2.5);
    sol.castShadow = Q.sombra > 0;
    if (Q.sombra) {
        sol.shadow.mapSize.set(Q.sombra, Q.sombra);
        const S = 20; Object.assign(sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 200 });
        sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.035; sol.shadow.radius = 3;
    }
    escena.add(sol, sol.target);
    escena.add(new THREE.HemisphereLight(0x9cc0f0, 0xe8edf5, 0.22));

    // ── Terreno ──
    const tex = texturasNieve(calidad === 'baja' ? 256 : 512);
    [tex.pana, tex.polvo, tex.rug].forEach(t => { t.anisotropy = anis; });
    const matPista = materialNieve({ normalMap: tex.pana, roughnessMap: tex.rug, color: 0xe4ebf4, rugosidad: 1, normalEscala: 0.9, uniformes });
    const matNieve = materialNieve({ normalMap: tex.polvo, roughnessMap: null, color: 0xecf1f8, rugosidad: 0.92, normalEscala: 0.6, vertexColors: true, uniformes });

    const zIni = 40, zFin = zMeta - 140;
    // Pista pisada (malla fina)
    {
        const cols = [];
        for (let u = -(MEDIA_PISTA + 2.6); u <= MEDIA_PISTA + 2.61; u += calidad === 'baja' ? 1.6 : 0.9) cols.push(u);
        const filas = [];
        const cercaRampa = (z) => relieve.saltos.some(S => z < S.z + LARGO_RAMPA + 1 && z > S.z - CAIDA_LABIO - 2);
        for (let z = zIni; z >= zFin; z -= cercaRampa(z) ? 0.3 : calidad === 'baja' ? 2.4 : 1.5) filas.push(z);
        const nc = cols.length, nf = filas.length;
        const pos = new Float32Array(nc * nf * 3), uv = new Float32Array(nc * nf * 2), idx = [];
        for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) {
            const z = filas[f], x = centroPista(z) + cols[c], k = f * nc + c;
            pos[k * 3] = x; pos[k * 3 + 1] = altura(x, z) + 0.015; pos[k * 3 + 2] = z;
            uv[k * 2] = cols[c] / 6; uv[k * 2 + 1] = z / 6;
            if (f < nf - 1 && c < nc - 1) { const a = k, b = k + 1, d = k + nc, e = k + nc + 1; idx.push(a, d, b, b, d, e); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, matPista); m.receiveShadow = true; escena.add(m);
    }
    // Montaña alrededor (malla gruesa, columnas cada vez más separadas)
    {
        const us = [];
        for (let u = -MEDIA_PISTA; u <= MEDIA_PISTA; u += 7) us.push(u);
        for (let k = 0, o = 3; o < 3200; k++, o *= 1.075) { us.push(MEDIA_PISTA + o - 1); us.unshift(-(MEDIA_PISTA + o - 1)); }
        const zs = [];
        for (let o = 2600; o > 3; o /= 1.07) zs.push(zIni + o);
        for (let z = zIni; z >= zFin; z -= 3.5) zs.push(z);
        for (let o = 4; o < 3000; o *= 1.07) zs.push(zFin - o);
        const nc = us.length, nf = zs.length;
        const pos = new Float32Array(nc * nf * 3), uv = new Float32Array(nc * nf * 2), col = new Float32Array(nc * nf * 3), idx = [];
        for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) {
            const z = zs[f], u = us[c], x = centroPista(z) + u, k = f * nc + c;
            let y = altura(x, z, false); if (Math.abs(u) < MEDIA_PISTA + 1.5) y -= 0.35; // queda debajo de la pista pisada
            pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
            uv[k * 2] = x / 9; uv[k * 2 + 1] = z / 9;
            // roca en las paredes muy empinadas y lejanas; nieve con matices en el resto
            const e = 3, gx = (altura(x + e, z) - altura(x - e, z)) / (2 * e), gz = (altura(x, z + e) - altura(x, z - e)) / (2 * e);
            const inclin = Math.hypot(gx, gz), lejos = suave(150, 500, Math.abs(u));
            const roca = suave(0.85, 1.25, inclin + (fbm(x / 40, z / 40, 3) - 0.5) * 0.6) * lejos;
            const var_ = 0.95 + fbm(x / 30 + 9, z / 30, 3) * 0.08;
            col[k * 3] = lerp(var_, 0.2, roca); col[k * 3 + 1] = lerp(var_, 0.21, roca); col[k * 3 + 2] = lerp(var_ * 1.02, 0.24, roca);
            if (f < nf - 1 && c < nc - 1) { const a = k, b = k + 1, d = k + nc, e2 = k + nc + 1; idx.push(a, d, b, b, d, e2); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, matNieve); m.receiveShadow = true; escena.add(m);
    }

    // ── Pinos y rocas (instanciados por tramos para que funcione el recorte por cámara) ──
    const rnd = rng((op.semilla || 7) * 31 + 5);
    const geoPino = geometriaPino(rnd);
    const matPino = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.6 });
    const geoRoca = geometriaRoca(rnd);
    const matRoca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.6 });
    {
        const tramos = new Map();
        const ponerEn = (clave, geo, mat, matriz, sombra) => {
            if (!tramos.has(clave)) tramos.set(clave, { geo, mat, ms: [], sombra });
            tramos.get(clave).ms.push(matriz);
        };
        const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
        let puestos = 0, intentos = 0;
        while (puestos < Q.arboles && intentos < Q.arboles * 6) {
            intentos++;
            const z = lerp(zIni + 300, zFin - 400, rnd());
            const lado = rnd() < 0.55 ? -1 : 1;
            const o = MEDIA_PISTA + 4.5 + Math.pow(rnd(), 2.2) * 520;
            const x = centroPista(z) + lado * o;
            if (z < zMeta + 25 && z > zMeta - 100 && o < 45) continue; // zona de meta despejada
            if (z > -10 && z < 30 && o < 16) continue;
            // en grupos: ruido que decide si hay bosque
            if (fbm(x / 70, z / 70, 3) < 0.42 && o > 30) continue;
            const y = altura(x, z);
            const gx = (altura(x + 2, z) - altura(x - 2, z)) / 4, gz = (altura(x, z + 2) - altura(x, z - 2)) / 4;
            if (Math.hypot(gx, gz) > 0.95) continue;
            const esc = 0.75 + rnd() * 0.75 + (o > 60 ? 0.2 : 0);
            e.set((rnd() - 0.5) * 0.08, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.08); q.setFromEuler(e);
            s.set(esc * (0.85 + rnd() * 0.3), esc, esc * (0.85 + rnd() * 0.3)); p.set(x, y - 0.3, z);
            m4.compose(p, q, s);
            ponerEn(`p${Math.floor(z / 120)}_${lado}_${o > 140 ? 1 : 0}`, geoPino, matPino, m4.clone(), o < 140);
            puestos++;
        }
        for (let i = 0; i < Q.arboles / 7; i++) {
            const z = lerp(zIni + 200, zFin - 300, rnd()), lado = rnd() < 0.5 ? -1 : 1, o = MEDIA_PISTA + 28 + Math.pow(rnd(), 1.6) * 300;
            const x = centroPista(z) + lado * o, y = altura(x, z);
            const esc = 1.2 + Math.pow(rnd(), 2) * 4;
            e.set(rnd() * 0.4, rnd() * 6.28, rnd() * 0.4); q.setFromEuler(e); s.set(esc * (1 + rnd() * 0.6), esc, esc * (1 + rnd() * 0.5)); p.set(x, y - esc * 0.25, z);
            m4.compose(p, q, s);
            ponerEn(`r${Math.floor(z / 150)}`, geoRoca, matRoca, m4.clone(), o < 140);
        }
        tramos.forEach(t => {
            const im = new THREE.InstancedMesh(t.geo, t.mat, t.ms.length);
            t.ms.forEach((mm, i) => im.setMatrixAt(i, mm));
            im.castShadow = t.sombra && Q.sombra > 0; im.receiveShadow = false;
            im.computeBoundingSphere();
            escena.add(im);
        });
    }

    // ── Redes de seguridad, salida y meta ──
    {
        const texRed = texturaRed(); texRed.anisotropy = anis;
        const matRed = new THREE.MeshStandardMaterial({ color: 0xff5a1f, map: texRed, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.7, transparent: false });
        const matPoste = new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.5, metalness: 0.4 });
        const postes = [];
        [-1, 1].forEach(lado => {
            const pos = [], uv = [], idx = [];
            let acum = 0, prev = null, k = 0;
            for (let z = 8; z >= zMeta - 30; z -= 2) {
                const x = centroPista(z) + lado * (MEDIA_PISTA + 2.3), y = altura(x, z);
                if (prev) acum += Math.hypot(x - prev[0], z - prev[1]);
                prev = [x, z];
                pos.push(x, y + 0.05, z, x, y + 1.55, z); uv.push(acum / 1.2, 0, acum / 1.2, 1.3);
                if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
                if (k % 4 === 0) postes.push([x, y, z]);
                k++;
            }
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
            const m = new THREE.Mesh(g, matRed); m.castShadow = false; escena.add(m);
        });
        const geoPoste = new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6); geoPoste.translate(0, 0.9, 0);
        const ip = new THREE.InstancedMesh(geoPoste, matPoste, postes.length);
        postes.forEach(([x, y, z], i) => ip.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, y, z)));
        ip.computeBoundingSphere(); escena.add(ip);

        const arco = (z, texto, fondo, ancho) => {
            const c = centroPista(z), y0 = Math.max(altura(c - ancho / 2, z), altura(c + ancho / 2, z));
            const mPost = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.35, metalness: 0.5 });
            [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6.4, 12), mPost); p.position.set(c + s * ancho / 2, y0 + 2.0, z); p.castShadow = true; escena.add(p); });
            const t = texturaTexto(texto, { fondo, w: 2048, h: 160, fuente: 'bold 110px Segoe UI, Arial', borde: '#ffffff' }); t.anisotropy = anis;
            const b = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1.2, 0.12), [mPost, mPost, mPost, mPost, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })]);
            b.position.set(c, y0 + 4.7, z); b.castShadow = true; escena.add(b);
        };
        arco(-1.5, 'SALIDA  ·  PiKT SLALOM', '#0d47a1', 9);
        arco(zMeta, 'META  ·  PiKT SLALOM  ·  META', '#c62828', MEDIA_PISTA * 2 + 2);
        // línea de meta pintada
        const cM = centroPista(zMeta);
        const geoLinea = new THREE.PlaneGeometry(MEDIA_PISTA * 2, 0.45, 40, 1); geoLinea.rotateX(-Math.PI / 2);
        { const p = geoLinea.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cM, z = p.getZ(i) + zMeta; p.setXYZ(i, x, altura(x, z) + 0.03, z); } }
        const linea = new THREE.Mesh(geoLinea, new THREE.MeshStandardMaterial({ color: 0xd50000, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }));
        linea.receiveShadow = true; escena.add(linea);
        // caseta de salida de madera
        const madera = texturaMadera();
        const matMad = new THREE.MeshStandardMaterial({ map: madera, roughness: 0.85 });
        const cx = centroPista(9) - 6.5, yC = altura(cx, 9);
        const caseta = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 3), matMad); caseta.position.set(cx, yC + 1.3, 10); caseta.castShadow = true; caseta.receiveShadow = true; escena.add(caseta);
        const tejado = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 4), new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.9 }));
        tejado.rotation.y = Math.PI / 4; tejado.position.set(cx, yC + 3.25, 10); tejado.castShadow = true; escena.add(tejado);
    }

    // ── Puertas (paneles de tela entre dos palos, con oscilación por el viento) ──
    const panelesTela = [];
    const texTela = { rojo: texturaTela('#d32f2f'), azul: texturaTela('#1565c0') };
    const matPalo = {
        rojo: new THREE.MeshPhysicalMaterial({ color: 0xd32f2f, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
        azul: new THREE.MeshPhysicalMaterial({ color: 0x1565c0, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
    };
    const geoPalo = new THREE.CylinderGeometry(0.017, 0.017, 1.85, 8); geoPalo.translate(0, 0.925, 0);
    const geoBase = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8); geoBase.translate(0, 0.11, 0);
    puertas.forEach(P => {
        const matTela = new THREE.MeshPhysicalMaterial({ map: texTela[P.color], side: THREE.DoubleSide, roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(P.color === 'rojo' ? 0xff8a80 : 0x82b1ff), emissive: 0x000000 });
        P.matTela = matTela; P.paneles = [];
        [-1, 1].forEach(s => {
            const px = P.x + s * ANCHO_PUERTA / 2, py = altura(px, P.z);
            const g = new THREE.Group(); g.position.set(px, py - 0.05, P.z); escena.add(g);
            [-1, 1].forEach(t => {
                const palo = new THREE.Mesh(geoPalo, matPalo[P.color]); palo.position.x = t * 0.38; palo.castShadow = true; g.add(palo);
                const base = new THREE.Mesh(geoBase, new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 })); base.position.x = t * 0.38; g.add(base);
            });
            const geoT = new THREE.PlaneGeometry(0.74, 0.6, 10, 6);
            const tela = new THREE.Mesh(geoT, matTela); tela.position.y = 1.42; tela.castShadow = true; g.add(tela);
            const orig = Float32Array.from(geoT.attributes.position.array);
            const panel = { g, tela, orig, fase: Math.random() * 6, flex: 0, vflex: 0, x: px };
            P.paneles.push(panel); panelesTela.push(panel);
        });
    });

    // ❓ flotante sobre las puertas con pregunta
    {
        const [c, g] = lienzo(128, 128);
        g.fillStyle = '#ffd600'; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
        g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke();
        g.fillStyle = '#1a237e'; g.font = 'bold 86px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 70);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.SpriteMaterial({ map: t, depthWrite: false, toneMapped: false });
        puertas.forEach((P, i) => {
            if (!esPregunta(i)) return;
            const sp = new THREE.Sprite(mat); sp.scale.set(1.25, 1.25, 1);
            P.yMarca = altura(P.x, P.z) + 3.1; sp.position.set(P.x, P.yMarca, P.z); escena.add(sp); P.marca = sp;
        });
    }
    // Saltos: línea azul en el labio y balizas naranjas a los lados
    relieve.saltos.forEach(S => {
        const c = centroPista(S.z);
        const geo = new THREE.PlaneGeometry(MEDIA_PISTA * 2 - 6, 0.35, 40, 1); geo.rotateX(-Math.PI / 2);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i) + c, z = p.getZ(i) + S.z + 0.25; p.setXYZ(i, x, altura(x, z) + 0.03, z); }
        const linea = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }));
        linea.receiveShadow = true; escena.add(linea);
        const mPal = new THREE.MeshStandardMaterial({ color: 0xff6d00, roughness: 0.5 });
        [-1, 1].forEach(l => [0, 7].forEach(dz => {
            const x = c + l * (MEDIA_PISTA - 1.2), z = S.z + dz, y = altura(x, z);
            const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), mPal); palo.position.set(x, y + 0.85, z); palo.castShadow = true; escena.add(palo);
            const ban = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.35, 0.5), mPal); ban.position.set(x, y + 1.45, z + 0.25); escena.add(ban);
        }));
    });

    // ── Esquiadores ──
    const jugadores = Array.from({ length: nJug }, (_, j) => {
        const color = op.colores?.[j] || COLORES_JUGADOR[j];
        const e = crearEsquiador(color, op.dorsales?.[j] ?? j + 1);
        escena.add(e.raiz);
        const cam = new THREE.PerspectiveCamera(62, 1, 0.1, 9000);
        cam.layers.enable(j + 1);
        const x0 = centroPista(4) + (nJug > 1 ? (j - (nJug - 1) / 2) * 2.4 : 0);
        return {
            j, color, nombre: op.nombres?.[j] || (nJug > 1 ? `Jugador ${j + 1}` : 'Tú'), e, cam,
            x: x0, z: 4, y: altura(x0, 4), vy: 0, aire: false, tAire: 0, saltos: 0, mejorSalto: 0, xPrev: x0, zPrev: 4, yaw: 0, yawRate: 0, v: 0, giro: 0, agach: 0.3, lean: 0,
            t: 0, penal: 0, puntos: 0, combo: 0, comboMax: 0, aciertos: 0, fallos: 0, caidas: 0, saltadas: 0,
            vidas: op.vidas || 0, eliminado: false, puertaSig: 0, esperando: false, escala: 1, turbo: 0,
            caida: null, terminado: false, tMeta: null, tFinal: null, frenada: 0, derrape: 0,
            camYaw: 0, shake: 0, camPos: new THREE.Vector3(x0, altura(x0, 12) + 3, 12), entrada: { giro: 0, agachar: 0, frenar: 0 }, tactil: { giro: 0, frenar: 0, activo: false },
            grabacion: [], tGrab: 0, pistas: null, ultPista: null, tRespuesta: 0,
        };
    });
    // Fantasmas (bajadas anteriores en el modo por turnos)
    const fantasmas = (op.fantasmas || []).filter(f => f?.muestras?.length > 2).map((f, i) => {
        const e = crearEsquiador(f.color || '#ffffff', '', { fantasma: true });
        escena.add(e.raiz);
        return { ...f, e, i };
    });

    // ── Huellas en la nieve (cintas por esquí, en anillo) ──
    const MAX_SEG = calidad === 'baja' ? 350 : 700;
    const matHuella = new THREE.MeshStandardMaterial({ color: 0xaebdd0, roughness: 0.45, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    jugadores.forEach(p => {
        const pos = new Float32Array(MAX_SEG * 2 * 6 * 3);
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
        g.setDrawRange(0, 0);
        const m = new THREE.Mesh(g, matHuella); m.frustumCulled = false; m.receiveShadow = true; escena.add(m);
        p.pistas = { g, pos, n: 0, k: 0 };
    });
    const _v = new THREE.Vector3();
    function anadirHuella(p, w) {
        const ss = Math.sin(p.yaw), cc = Math.cos(p.yaw);
        const perpX = cc, perpZ = ss; // perpendicular a la marcha (hacia la derecha)
        const pts = [-1, 1].map(s => ({ x: p.x + perpX * s * 0.14, z: p.z + perpZ * s * 0.14 }));
        if (!p.ultPista) { p.ultPista = pts; return; }
        const T = p.pistas;
        pts.forEach((b, i) => {
            const a = p.ultPista[i];
            const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
            const nx = -dz / l * w, nz = dx / l * w;
            const ya = altura(a.x, a.z) + 0.035, yb = altura(b.x, b.z) + 0.035;
            const v = [a.x - nx, ya, a.z - nz, a.x + nx, ya, a.z + nz, b.x - nx, yb, b.z - nz, a.x + nx, ya, a.z + nz, b.x + nx, yb, b.z + nz, b.x - nx, yb, b.z - nz];
            T.pos.set(v, (T.k * 2 + i) * 18);
        });
        T.k = (T.k + 1) % MAX_SEG; T.n = Math.min(MAX_SEG, T.n + 1);
        T.g.setDrawRange(0, T.n * 12);
        T.g.attributes.position.needsUpdate = true;
        p.ultPista = pts;
    }

    // ── Partículas: spray de nieve (shader propio) y nieve que cae (por cámara) ──
    const NS = Q.spray;
    const spray = { pos: new Float32Array(NS * 3), vel: new Float32Array(NS * 3), vida: new Float32Array(NS), dur: new Float32Array(NS), tam: new Float32Array(NS), alfa: new Float32Array(NS), sig: 0 };
    const geoSpray = new THREE.BufferGeometry();
    geoSpray.setAttribute('position', new THREE.BufferAttribute(spray.pos, 3));
    geoSpray.setAttribute('aTam', new THREE.BufferAttribute(spray.tam, 1));
    geoSpray.setAttribute('aAlfa', new THREE.BufferAttribute(spray.alfa, 1));
    const matSpray = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, fog: true,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uEscala: { value: 400 } }]),
        vertexShader: `attribute float aTam; attribute float aAlfa; varying float vA; uniform float uEscala;
            #include <fog_pars_vertex>
            void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aTam * uEscala / max(0.1, -mvPosition.z); gl_Position = projectionMatrix * mvPosition; vA = aAlfa;
            #include <fog_vertex>
            }`,
        fragmentShader: `varying float vA;
            #include <fog_pars_fragment>
            void main(){ vec2 c = gl_PointCoord - 0.5; float d = dot(c, c) * 4.0; float a = exp(-d * 2.6) * (1.0 - d) * vA; if (a < 0.01) discard;
            gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * 1.05, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
            }`,
    });
    const puntosSpray = new THREE.Points(geoSpray, matSpray); puntosSpray.frustumCulled = false; escena.add(puntosSpray);
    function emitir(x, y, z, vx, vy, vz, n, abre = 1.5, tam = 0.35, dur = 1) {
        for (let k = 0; k < n; k++) {
            const i = spray.sig; spray.sig = (spray.sig + 1) % NS;
            spray.pos[i * 3] = x + (Math.random() - 0.5) * 0.3; spray.pos[i * 3 + 1] = y + Math.random() * 0.15; spray.pos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.3;
            spray.vel[i * 3] = vx + (Math.random() - 0.5) * abre * 2; spray.vel[i * 3 + 1] = vy + Math.random() * abre; spray.vel[i * 3 + 2] = vz + (Math.random() - 0.5) * abre * 2;
            spray.dur[i] = spray.vida[i] = dur * (0.55 + Math.random() * 0.7); spray.tam[i] = tam * (0.6 + Math.random() * 0.9);
        }
    }
    function pasoSpray(dt) {
        for (let i = 0; i < NS; i++) {
            if (spray.vida[i] <= 0) { spray.alfa[i] = 0; continue; }
            spray.vida[i] -= dt;
            const f = Math.exp(-dt * 2.2);
            spray.vel[i * 3] *= f; spray.vel[i * 3 + 2] *= f; spray.vel[i * 3 + 1] = spray.vel[i * 3 + 1] * f - 5.5 * dt;
            spray.pos[i * 3] += spray.vel[i * 3] * dt; spray.pos[i * 3 + 1] += spray.vel[i * 3 + 1] * dt; spray.pos[i * 3 + 2] += spray.vel[i * 3 + 2] * dt;
            const t = spray.vida[i] / spray.dur[i];
            spray.alfa[i] = Math.min(1, t * 2.2) * 0.55;
            spray.tam[i] += dt * 0.9;
        }
        geoSpray.attributes.position.needsUpdate = true; geoSpray.attributes.aTam.needsUpdate = true; geoSpray.attributes.aAlfa.needsUpdate = true;
    }
    const texChispa = texturaChispa();
    const B = 46; // caja de nieve que cae alrededor de cada cámara
    const nevadas = jugadores.map(p => {
        const n = Q.nieve, pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos[i * 3] = p.x + (Math.random() - 0.5) * B; pos[i * 3 + 1] = altura(p.x, p.z) + Math.random() * B * 0.6; pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * B; }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const m = new THREE.Points(g, new THREE.PointsMaterial({ map: texChispa, size: 0.075, transparent: true, opacity: 0.9, depthWrite: false, color: 0xffffff }));
        m.frustumCulled = false; m.layers.set(p.j + 1);
        escena.add(m);
        return { m, pos, n, fase: Math.random() * 10 };
    });
    function pasoNevada(k, dt, tiempo) {
        const N = nevadas[k], c = vr?.activo && k === 0 ? vr.centro() : jugadores[k].cam.position, P = N.pos;
        for (let i = 0; i < N.n; i++) {
            const o = i * 3;
            P[o + 1] -= (0.9 + (i % 7) * 0.12) * dt;
            P[o] += (Math.sin(tiempo * 0.7 + i) * 0.35 + 0.4) * dt;
            P[o + 2] += Math.cos(tiempo * 0.5 + i * 1.3) * 0.25 * dt;
            // envolver alrededor de la cámara
            if (P[o] - c.x > B / 2) P[o] -= B; else if (P[o] - c.x < -B / 2) P[o] += B;
            if (P[o + 2] - c.z > B / 2) P[o + 2] -= B; else if (P[o + 2] - c.z < -B / 2) P[o + 2] += B;
            if (P[o + 1] - c.y < -B * 0.3) P[o + 1] += B * 0.6; else if (P[o + 1] - c.y > B * 0.3) P[o + 1] -= B * 0.6;
        }
        N.m.geometry.attributes.position.needsUpdate = true;
    }

    // ── Gafas VR (Meta Quest): solo con 1 esquiador ──
    const vr = nJug === 1 ? crearVREsqui(renderer, escena, jugadores[0].cam, {
        onCambio: (on) => { tAnterior = performance.now(); if (!on) setTimeout(redimensionar, 0); cb.onVR?.(on); },
        onBoton: (i) => cb.onBotonVR?.(i),
    }) : null;

    // ── Posprocesado (1 jugador, calidad alta): bloom suave ──
    let composer = null, bloom = null;
    if (Q.bloom && nJug === 1) {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(escena, jugadores[0].cam));
        bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.45, 0.9);
        composer.addPass(bloom);
        composer.addPass(new OutputPass());
    }

    // ── Sonido (WebAudio): viento + cantos rascando la nieve ──
    let audio = null, sonidoOn = op.sonido !== false;
    function iniciarAudio() {
        if (audio || !sonidoOn) return;
        try {
            const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
            const c = new AC();
            const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0);
            let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = b * 6 + w * 0.15; }
            const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
            const fV = c.createBiquadFilter(); fV.type = 'bandpass'; fV.frequency.value = 500; fV.Q.value = 0.6;
            const gV = c.createGain(); gV.gain.value = 0;
            const src2 = c.createBufferSource(); src2.buffer = buf; src2.loop = true; src2.playbackRate.value = 1.7;
            const fC = c.createBiquadFilter(); fC.type = 'highpass'; fC.frequency.value = 2200;
            const gC = c.createGain(); gC.gain.value = 0;
            const master = c.createGain(); master.gain.value = 0.9;
            src.connect(fV); fV.connect(gV); gV.connect(master); src2.connect(fC); fC.connect(gC); gC.connect(master); master.connect(c.destination);
            src.start(); src2.start();
            audio = { c, fV, gV, gC, master };
        } catch { audio = null; }
    }
    function golpeAudio(fuerte = 1) {
        if (!audio || !sonidoOn) return;
        const c = audio.c, t = c.currentTime;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3);
        g.gain.setValueAtTime(0.5 * fuerte, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        o.connect(g); g.connect(audio.master); o.start(t); o.stop(t + 0.45);
    }
    function clackAudio() {
        if (!audio || !sonidoOn) return;
        const c = audio.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        o.connect(g); g.connect(audio.master); o.start(t); o.stop(t + 0.1);
    }

    // ── Teclado ──
    const MAPAS = [
        { izq: ['KeyA'], der: ['KeyD'], agach: ['KeyW'], freno: ['KeyS'] },
        { izq: ['ArrowLeft'], der: ['ArrowRight'], agach: ['ArrowUp'], freno: ['ArrowDown'] },
        { izq: ['KeyJ'], der: ['KeyL'], agach: ['KeyI'], freno: ['KeyK'] },
        { izq: ['Numpad4'], der: ['Numpad6'], agach: ['Numpad8'], freno: ['Numpad5'] },
    ];
    if (nJug === 1) { MAPAS[0] = { izq: ['KeyA', 'ArrowLeft'], der: ['KeyD', 'ArrowRight'], agach: ['KeyW', 'ArrowUp'], freno: ['KeyS', 'ArrowDown', 'Space'] }; }
    const teclas = new Set();
    const esCampo = (ev) => /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target?.tagName || '');
    const kd = (ev) => {
        if (esCampo(ev)) return;
        teclas.add(ev.code); iniciarAudio(); audio?.c.resume?.();
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(ev.code)) ev.preventDefault();
    };
    const ku = (ev) => teclas.delete(ev.code);
    const blur = () => teclas.clear();
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    const algunaDe = (l) => l.some(c => teclas.has(c));
    function leerEntrada(p) {
        const M = MAPAS[p.j];
        let giro = (algunaDe(M.der) ? 1 : 0) - (algunaDe(M.izq) ? 1 : 0), agachar = algunaDe(M.agach) ? 1 : 0, frenar = algunaDe(M.freno) ? 1 : 0;
        if (p.tactil.activo) { giro = clamp(giro + p.tactil.giro, -1, 1); frenar = Math.max(frenar, p.tactil.frenar || 0); agachar = Math.max(agachar, p.tactil.agachar || 0); }
        const xr = p.j === 0 ? vr?.entrada() : null; // mandos de las gafas
        if (xr) { giro = clamp(giro + xr.giro, -1, 1); agachar = Math.max(agachar, xr.agachar); frenar = Math.max(frenar, xr.frenar); }
        if (p.auto) { const a = p.auto(p); giro = a.giro; agachar = a.agachar || 0; frenar = 0; }
        // en táctil se agacha solo cuando va recto un rato
        if (p.tactil.activo && !agachar && !p.tactil.joystick) agachar = Math.abs(giro) < 0.15 ? 1 : 0;
        return { giro, agachar, frenar };
    }

    // ── Física de un esquiador ──
    const LIM_V = 33;
    function pasoFisica(p, dt, dtReal) {
        p.xPrev = p.x; p.zPrev = p.z;
        if (p.caida) {
            const C = p.caida; C.t += dt;
            p.lean *= Math.exp(-dt * 5); p.yawRate = 0;
            p.v *= Math.exp(-dt * (C.t < 0.9 ? 1.6 : 3.5));
            p.x += Math.sin(p.yaw) * p.v * dt; p.z -= Math.cos(p.yaw) * p.v * dt;
            if (C.t < 1.2 && p.v > 1.5 && Math.random() < 0.7) emitir(p.x, altura(p.x, p.z), p.z, Math.sin(p.yaw) * p.v * 0.5, 1.2, -Math.cos(p.yaw) * p.v * 0.5, 3, 1.2, 0.5, 1.2);
            if (C.t >= C.dur) {
                p.caida = null;
                if (p.eliminado) { p.terminado = true; p.v = 0; cb.onMeta?.({ jugador: p.j, dnf: true }); comprobarFin(); return; }
                p.v = 3.5; p.yaw *= 0.2; p.yawRate = 0;
            }
            limitesPista(p);
            p.y = altura(p.x, p.z); p.vy = 0; p.aire = false;
            return;
        }
        if (p.terminado) {
            // frenada de hockey en la zona de meta
            p.frenada = Math.min(1, p.frenada + dt * 2);
            p.yaw = lerp(p.yaw, (p.yaw >= 0 ? 1 : -1) * 1.25, Math.min(1, dt * 3));
            const antes = p.v;
            p.v = Math.max(0, p.v - (7 + p.v * 0.15) * dt);
            p.x += Math.sin(p.yaw * 0.25) * p.v * dt; p.z -= Math.cos(p.yaw * 0.25) * p.v * dt;
            if (antes > 2) emitir(p.x + Math.cos(p.yaw) * 0.4, altura(p.x, p.z), p.z + Math.sin(p.yaw) * 0.4, Math.sin(p.yaw) * 3, 1.6, -p.v * 0.5, 4, 1.4, 0.45, 1.1);
            limitesPista(p);
            p.y = altura(p.x, p.z); p.vy = 0; p.aire = false;
            return;
        }
        const ent = leerEntrada(p); p.entrada = ent;
        const enAire = p.aire;
        // dirección con inercia: el canto entra y sale poco a poco
        p.giro += (ent.giro - p.giro) * Math.min(1, dt * (Math.abs(ent.giro) > Math.abs(p.giro) ? 5 : 7));
        p.agach += ((ent.agachar ? 1 : 0.32) - p.agach) * Math.min(1, dt * 4);
        const s = relieve.pendienteEn(p.z), sinT = s / Math.hypot(1, s), cosT = 1 / Math.hypot(1, s);
        const v = Math.max(p.v, 0.5);
        const agarre = lerp(11.5, 6.5, p.agach > 0.8 ? 1 : 0) * (ent.frenar ? 0.7 : 1);
        const maxRate = Math.min(1.9, agarre / v);
        if (enAire) p.yawRate *= Math.exp(-dt * 3); // en el aire no se puede girar
        else p.yawRate += (p.giro * maxRate - p.yawRate) * Math.min(1, dt * 5.5);
        p.yaw = clamp(p.yaw + p.yawRate * dt, -1.5, 1.5);
        if (p.v < 1.2 && Math.abs(ent.giro) < 0.1) p.yaw *= Math.exp(-dt * 1.5); // parado: apunta los esquís a la pendiente
        const fac = op.dificultad === 'facil' ? 0.85 : 1;
        let a = enAire ? -(0.0042 * v * v) : G * sinT * Math.cos(p.yaw) * fac - (p.agach > 0.8 ? 0.0042 : 0.0062) * v * v - 0.035 * G * cosT;
        if (!enAire) { a -= Math.abs(p.yawRate) * v * 0.1; if (ent.frenar) a -= 5.5; }
        if (p.turbo > 0) { a += 3; p.turbo -= dt; }
        p.v = clamp(p.v + a * dt, 0, LIM_V);
        if (p.fase0) p.v = Math.max(p.v, 3.5); // empujón de la salida
        p.x += Math.sin(p.yaw) * p.v * dt; p.z -= Math.cos(p.yaw) * p.v * dt;
        // altura: sigue el suelo; en el labio de una rampa despega y vuela con gravedad
        const suelo = altura(p.x, p.z);
        if (p.aire) {
            p.vy -= G * dt; p.y += p.vy * dt; p.tAire += dt;
            if (p.y <= suelo) {
                const t = p.tAire, impacto = Math.max(0, -p.vy - p.v * relieve.pendienteEn(p.z));
                p.y = suelo; p.aire = false; p.vy = -p.v * relieve.pendienteEn(p.z);
                p.shake = Math.min(1, p.shake + 0.25 + impacto * 0.06);
                emitir(p.x, suelo + 0.05, p.z, 0, 1.6, -p.v * 0.35, 30, 2, 0.45, 1.1);
                golpeAudio(0.35);
                if (t > 0.25) { const pts = Math.round(t * 100); p.puntos += pts; p.saltos++; p.mejorSalto = Math.max(p.mejorSalto, t); cb.onSalto?.({ jugador: p.j, tiempo: t, puntos: pts }); }
            }
        } else if (dt > 1e-5) {
            const vyS = (suelo - p.y) / dt;
            const labio = relieve.saltos.some(S => Math.abs(p.z - S.z) < 2.5);
            if (labio && p.v > 4 && p.vy - vyS > G * dt + 1.5) { p.aire = true; p.tAire = 0; p.vy -= G * dt; p.y += p.vy * dt; p.ultPista = null; }
            else { p.vy = vyS; p.y = suelo; }
        }
        // inclinación (ángulo de canto) según la aceleración lateral
        const lat = p.v * p.yawRate;
        p.lean += ((enAire ? 0 : clamp(Math.atan2(lat, G) * 1.1, -1.0, 1.0)) - p.lean) * Math.min(1, dt * 6);
        p.derrape = ent.frenar ? 1 : clamp((Math.abs(lat) - agarre * 0.85) / 3, 0, 1);
        // spray de los cantos al girar fuerte o frenar
        const fuerza = clamp((Math.abs(lat) - 4) / 6, 0, 1) + p.derrape * 0.8;
        if (fuerza > 0.05 && p.v > 4 && !p.aire) {
            const lado = Math.sign(p.yawRate || 1);
            const ex = p.x - Math.cos(p.yaw) * 0.25 * lado, ez = p.z - Math.sin(p.yaw) * 0.25 * lado;
            emitir(ex, altura(ex, ez) + 0.05, ez, -Math.cos(p.yaw) * lado * p.v * 0.22 + Math.sin(p.yaw) * p.v * 0.3, 1.1 + fuerza, Math.cos(p.yaw) * p.v * -0.3 - Math.sin(p.yaw) * lado * p.v * 0.22, Math.ceil(fuerza * 4 * Math.min(1, dtReal * 60)), 0.9, 0.32, 0.9);
        }
        limitesPista(p);
        // huellas cada ~0,5 m
        if (!p.aire && (!p.ultPista || Math.hypot(p.x - (p.ultPista[0].x + p.ultPista[1].x) / 2, p.z - (p.ultPista[0].z + p.ultPista[1].z) / 2) > 0.5)) anadirHuella(p, p.derrape > 0.4 ? 0.22 : 0.035);
        // ¿cruza una puerta?
        const i = p.puertaSig;
        if (i < puertas.length) {
            const P = puertas[i];
            if (p.zPrev > P.z && p.z <= P.z) {
                const f = (p.zPrev - P.z) / Math.max(1e-6, p.zPrev - p.z), xi = lerp(p.xPrev, p.x, f);
                const dentro = Math.abs(xi - P.x) <= ANCHO_PUERTA / 2 + 0.25;
                p.puertaSig++;
                // palos que se doblan al rozarlos
                P.paneles.forEach(pn => { const d = xi - pn.x; if (Math.abs(d) < 0.75) { pn.vflex += -Math.sign(d || 1) * (3 + p.v * 0.18); clackAudio(); } });
                if (dentro) p.puntos += 50; else { p.saltadas++; p.penal += 3; }
                const preg = esPregunta(i);
                if (preg) { p.esperando = true; p.tRespuesta = 0; }
                cb.onPuerta?.({ jugador: p.j, indice: i, dentro, pregunta: preg, total: puertas.length });
            }
        }
        // meta
        if (p.z <= zMeta && !p.terminado) {
            p.terminado = true; p.tFinal = p.t + p.penal;
            p.puntos += Math.max(0, Math.round(1500 - p.tFinal * 15));
            cb.onMeta?.({ jugador: p.j, tiempo: p.tFinal });
            comprobarFin();
        }
    }
    function limitesPista(p) {
        const c = centroPista(p.z), d = p.x - c, lim = MEDIA_PISTA + 1.6;
        if (Math.abs(d) > lim) {
            p.x = c + Math.sign(d) * lim;
            if (!p.caida && !p.terminado) {
                const fuerte = Math.abs(Math.sin(p.yaw)) * p.v;
                p.yaw = -p.yaw * 0.35; p.yawRate = 0; p.v *= 0.6; p.shake = Math.min(1.2, p.shake + fuerte * 0.08);
                if (fuerte > 2) { cb.onRed?.({ jugador: p.j }); golpeAudio(0.5); emitir(p.x, altura(p.x, p.z) + 0.4, p.z, 0, 1.5, 0, 20, 1.5, 0.4, 1); }
            }
        }
    }
    function iniciarCaida(p) {
        p.caida = { t: 0, dur: op.vidas && p.vidas <= 0 ? 2.8 : 2.5, lado: Math.random() < 0.5 ? -1 : 1, giroS: (Math.random() - 0.5) * 4 };
        p.caidas++; p.shake = 1.3; p.turbo = 0;
        for (let k = 0; k < 3; k++) emitir(p.x, altura(p.x, p.z) + 0.3, p.z, Math.sin(p.yaw) * p.v * 0.6, 2.2, -Math.cos(p.yaw) * p.v * 0.6, 50, 2.6, 0.45, 1.5);
        golpeAudio(1);
        cb.onCaida?.({ jugador: p.j });
    }

    // ── Cámara de persecución ──
    function pasoCamara(p, dt) {
        const cam = p.cam;
        if (vr?.activo && p.j === 0) return; // en VR la cámara va en la plataforma
        if (p.camLibre) { const [dx, dy, dz] = p.camLibre; cam.position.set(p.x + dx, p.y + dy, p.z + dz); cam.lookAt(p.x, p.y + 0.35, p.z); return; }
        const lenta = p.escala < 0.7;
        p.camYaw += (p.yaw * 0.55 - p.camYaw) * Math.min(1, dt * 2.5);
        const fx = Math.sin(p.camYaw), fz = -Math.cos(p.camYaw);
        let dist = 5.6 + p.v * 0.05, alto = 2.3;
        if (lenta) { dist *= 0.62; alto = 1.5; }
        if (p.caida) { dist = 6.5; alto = 3; }
        let tx = p.x - fx * dist, tz = p.z - fz * dist, ty = p.y + alto;
        const sobre = p.y - altura(p.x, p.z); // altura sobre el suelo (en un salto)
        if (p.terminado && !p.caida && p.v < 3) { // al llegar, gira alrededor
            p.orb = (p.orb || 0) + dt * 0.35;
            tx = p.x + Math.sin(p.orb) * 6; tz = p.z + Math.cos(p.orb) * 6; ty = altura(p.x, p.z) + 2.2;
        }
        ty = Math.max(ty, altura(tx, tz) + 1.1);
        p.camPos.lerp(_v.set(tx, ty, tz), 1 - Math.exp(-dt * (lenta ? 3 : p.aire ? 10 : 6)));
        cam.position.copy(p.camPos);
        const mira = 7, lx = p.x + fx * mira, lz = p.z + fz * mira;
        const ly = p.caida || (p.terminado && p.v < 3) ? altura(p.x, p.z) + 0.6 : altura(lx, lz) + 0.7 + sobre * 0.6;
        cam.lookAt(p.caida || p.terminado ? p.x : lx, ly, p.caida || p.terminado ? p.z : lz);
        cam.rotateZ(-p.lean * 0.3);
        if (p.shake > 0.01) {
            const s = p.shake * 0.12;
            cam.position.x += (Math.random() - 0.5) * s; cam.position.y += (Math.random() - 0.5) * s;
            cam.rotateZ((Math.random() - 0.5) * s * 0.3);
            p.shake *= Math.exp(-dt * 4.5);
        }
        const fov = 58 + Math.min(20, p.v * 0.55) - (lenta ? 10 : 0);
        if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
    }

    // ── Animación del esquiador ──
    function colocarEsquiador(e, x, z, yaw, lean, agach, caidaT, caidaLado, tiempo, frenando, giroS = 0, y = null) {
        e.raiz.position.set(x, y ?? altura(x, z), z);
        e.raiz.rotation.y = -yaw;
        // pendiente: inclina el cuerpo con el terreno (de frente)
        const s = relieve.pendienteEn(z);
        e.caida.rotation.set(0, 0, 0); e.caida.position.set(0, 0, 0);
        e.raiz.rotation.x = -Math.atan(s) * 0.92; // perpendicular a la ladera (Rx se aplica en el marco del mundo)
        if (caidaT >= 0) {
            // tropiezo → de lado sobre la nieve → se levanta
            const a = suave(0, 0.45, caidaT), b = suave(1.7, 2.4, caidaT);
            const tumb = a * (1 - b);
            e.caida.rotation.z = caidaLado * 1.45 * tumb;
            e.caida.rotation.x = -0.5 * tumb * Math.sin(Math.min(caidaT, 1.2) * 3);
            e.caida.rotation.y = giroS * tumb * Math.min(caidaT, 1.4) * 0.5;
            e.caida.position.y = -0.1 * tumb;
            posar(e, { agach: lerp(0.5, 0.9, tumb), lean: 0, abiertos: lerp(0.12, 0.3, tumb), caidaT, tiempo });
        } else {
            posar(e, { agach, lean, abiertos: 0.12 + Math.abs(lean) * 0.04, tiempo, frenando });
        }
    }

    // ── Estado y bucle ──
    let fase = 'cuenta', tCuenta = 3.2, tiempo = 0, cierreEn = null, finEnviado = false, pausado = false, tFinTodos = null;
    let ultimaCuenta = 4;
    function comprobarFin() {
        if (jugadores.every(p => p.terminado)) { if (tFinTodos == null) tFinTodos = 2.8; }
        else if (nJug > 1 && cierreEn == null && jugadores.some(p => p.terminado && !p.eliminado)) cierreEn = 60;
    }
    function resultado() {
        return {
            jugadores: jugadores.map(p => ({
                nombre: p.nombre, color: p.color, terminado: p.terminado && !p.eliminado, dnf: !!p.eliminado || !p.tFinal,
                tiempo: p.tFinal != null ? Math.round(p.tFinal * 100) / 100 : null, tiempoBajada: Math.round(p.t * 100) / 100, penal: p.penal,
                puntos: p.puntos, aciertos: p.aciertos, fallos: p.fallos, caidas: p.caidas, saltadas: p.saltadas, comboMax: p.comboMax,
                saltos: p.saltos, mejorSalto: Math.round(p.mejorSalto * 100) / 100, puertas: puertas.length, grabacion: p.grabacion,
            })),
        };
    }
    const tamVista = { w: 1, h: 1 };
    function vistas() {
        const W = tamVista.w, H = tamVista.h;
        if (nJug === 1) return [[0, 0, W, H]];
        if (nJug === 2) return W >= H ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]] : [[0, H / 2, W, H / 2], [0, 0, W, H / 2]];
        const h2 = H / 2;
        if (nJug === 3) return [[0, h2, W / 2, h2], [W / 2, h2, W / 2, h2], [0, 0, W, h2]];
        return [[0, h2, W / 2, h2], [W / 2, h2, W / 2, h2], [0, 0, W / 2, h2], [W / 2, 0, W / 2, h2]];
    }
    function redimensionar() {
        if (renderer.xr.isPresenting) return; // en las gafas el tamaño lo pone WebXR
        const w = cont.clientWidth || window.innerWidth, h = cont.clientHeight || window.innerHeight;
        tamVista.w = w; tamVista.h = h;
        renderer.setSize(w, h, false);
        composer?.setSize(w, h);
        if (bloom) bloom.resolution.set(w / 2, h / 2);
        vistas().forEach(([, , vw, vh], j) => { jugadores[j].cam.aspect = vw / vh; jugadores[j].cam.updateProjectionMatrix(); });
    }
    const ro = new ResizeObserver(redimensionar); ro.observe(cont); redimensionar();

    // sombras que siguen al esquiador (encajadas a la rejilla de texels para que no tiemblen)
    const ejeX = new THREE.Vector3().crossVectors(solDir, new THREE.Vector3(0, 1, 0)).normalize(), ejeY = new THREE.Vector3().crossVectors(ejeX, solDir).normalize();
    function encuadrarSombra(p) {
        if (!Q.sombra) return;
        const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
        const c = _v.set(p.x + fx * 6, altura(p.x, p.z), p.z + fz * 6);
        const texel = 40 / Q.sombra;
        const a = Math.round(c.dot(ejeX) / texel) * texel - c.dot(ejeX), b = Math.round(c.dot(ejeY) / texel) * texel - c.dot(ejeY);
        c.addScaledVector(ejeX, a).addScaledVector(ejeY, b);
        sol.target.position.copy(c);
        sol.position.copy(c).addScaledVector(solDir, 90);
        sol.target.updateMatrixWorld();
    }

    // rendimiento adaptativo: baja la resolución si va lento y la sube si sobra
    let mediaMs = 16, tLento = 0, tRapido = 0;
    function adaptar(dtReal) {
        mediaMs = lerp(mediaMs, dtReal * 1000, 0.05);
        if (mediaMs > 21) { tLento += dtReal; tRapido = 0; } else if (mediaMs < 14) { tRapido += dtReal; tLento = 0; } else { tLento = 0; tRapido = 0; }
        if (tLento > 2 && pr > 0.6) { pr = Math.max(0.6, pr - 0.15); renderer.setPixelRatio(pr); composer?.setPixelRatio(pr); redimensionar(); tLento = 0; if (pr < 0.9 && bloom) { composer = null; } }
        if (tRapido > 5 && pr < prMax) { pr = Math.min(prMax, pr + 0.1); renderer.setPixelRatio(pr); composer?.setPixelRatio(pr); redimensionar(); tRapido = 0; }
    }

    let tAnterior = performance.now(), tEstado = 0, dtVR = 1 / 60;
    function bucle() {
        const ahora = performance.now();
        const dtReal = Math.min(0.05, (ahora - tAnterior) / 1000); tAnterior = ahora;
        if (!pausado) paso(dtReal);
        dtVR = dtReal; render();
        if (!vr?.activo) adaptar(dtReal);
        tEstado += dtReal;
        if (tEstado > 0.1) { tEstado = 0; emitirEstado(); }
    }
    function paso(dtReal) {
        // escala de tiempo: cámara lenta (o pausa) mientras responde
        jugadores.forEach(p => {
            // si la siguiente puerta está muy cerca, se congela del todo para no cruzarla sin responder
            const sig = puertas[p.puertaSig], cerca = sig && p.z - sig.z < 9;
            const obj = p.esperando ? (op.pausaTotal || cerca ? 0 : 0.1) : 1; p.escala += (obj - p.escala) * Math.min(1, dtReal * 7); if (Math.abs(p.escala - obj) < 0.004) p.escala = obj; });
        const escalaMundo = nJug === 1 ? Math.max(0.06, jugadores[0].escala) : 1;
        tiempo += dtReal * escalaMundo;
        if (fase === 'cuenta') {
            tCuenta -= dtReal;
            const n = Math.ceil(tCuenta);
            if (n !== ultimaCuenta && n >= 0) { ultimaCuenta = n; cb.onCuenta?.(n); }
            if (tCuenta <= 0) { fase = 'carrera'; jugadores.forEach(p => { p.v = 4; p.fase0 = true; setTimeout(() => { p.fase0 = false; }, 600); }); cb.onCuenta?.(-1); }
        }
        jugadores.forEach(p => {
            const dt = dtReal * p.escala;
            if (fase === 'carrera') {
                if (!p.terminado) {
                    p.t += p.esperando ? dtReal * 0.5 + dt : dt; // responder cuenta (a medias) en el crono
                    if (p.esperando) p.tRespuesta += dtReal;
                }
                pasoFisica(p, dt, dtReal);
                // grabación para el fantasma (cada 0,05 s de crono)
                if (!p.terminado && p.t - p.tGrab >= 0.05) { p.tGrab = p.t; p.grabacion.push([Math.round(p.t * 1000) / 1000, +p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(3), +p.lean.toFixed(3), +p.agach.toFixed(2), p.caida ? +p.caida.t.toFixed(2) : -1, p.caida?.lado || 0, +p.y.toFixed(2)]); }
            }
            colocarEsquiador(p.e, p.x, p.z, p.yaw, p.lean, p.aire ? Math.max(p.agach, 0.6) : p.agach, p.caida ? p.caida.t : -1, p.caida?.lado || 1, tiempo, p.terminado ? p.frenada : p.derrape * 0.6, p.caida?.giroS || 0, p.y);
            pasoCamara(p, dtReal);
            // sonido del primero (o del único)
            if (p.j === 0 && audio) {
                const vel = p.v * (p.escala < 0.5 ? 0.3 : 1);
                audio.gV.gain.setTargetAtTime(sonidoOn ? Math.min(0.32, vel / 80) : 0, audio.c.currentTime, 0.1);
                audio.fV.frequency.setTargetAtTime(300 + vel * 30, audio.c.currentTime, 0.1);
                const canto = clamp((Math.abs(p.v * p.yawRate) - 3) / 8, 0, 1) + p.derrape * 0.6;
                audio.gC.gain.setTargetAtTime(sonidoOn && !p.caida && fase === 'carrera' ? canto * 0.11 * (p.escala < 0.5 ? 0.2 : 1) : 0, audio.c.currentTime, 0.05);
            }
        });
        // fantasmas
        const tRef = jugadores[0].t;
        fantasmas.forEach(f => {
            const M = f.muestras; let k = f.k || 0;
            while (k < M.length - 2 && M[k + 1][0] < tRef) k++;
            while (k > 0 && M[k][0] > tRef) k--;
            f.k = k;
            const a = M[k], b = M[Math.min(k + 1, M.length - 1)], u = b[0] > a[0] ? clamp((tRef - a[0]) / (b[0] - a[0]), 0, 1) : 0;
            f.e.raiz.visible = fase === 'carrera' || fase === 'cuenta';
            colocarEsquiador(f.e, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u), lerp(a[4], b[4], u), lerp(a[5], b[5], u), a[6], a[7] || 1, tiempo, 0, 0, a[8] != null && b[8] != null ? lerp(a[8], b[8], u) : null);
        });
        // ❓ que flotan (desaparecen cuando todos han pasado la puerta)
        puertas.forEach((P, i) => { if (!P.marca) return; P.marca.visible = jugadores.some(p => p.puertaSig <= i); P.marca.position.y = P.yMarca + Math.sin(tiempo * 2.2 + i) * 0.15; });
        // banderas al viento y palos que se doblan
        const dtM = dtReal * escalaMundo;
        panelesTela.forEach(pn => {
            pn.vflex += (-60 * pn.flex - 5 * pn.vflex) * dtM; pn.flex += pn.vflex * dtM; pn.flex = clamp(pn.flex, -1.1, 1.1);
            pn.g.rotation.z = pn.flex;
            // solo se anima la tela de las puertas cercanas a alguna cámara
            const cerca = jugadores.some(p => Math.abs(p.z - pn.g.position.z) < 90);
            if (!cerca) return;
            const pos = pn.tela.geometry.attributes.position, O = pn.orig;
            for (let i = 0; i < pos.count; i++) {
                const x = O[i * 3], y = O[i * 3 + 1];
                const xn = (x + 0.37) / 0.74, yn = (y + 0.3) / 0.6;
                const amp = Math.sin(Math.PI * xn) * (0.35 + 0.65 * (1 - yn));
                pos.setZ(i, amp * (0.045 * Math.sin(tiempo * 6.5 + xn * 5 + yn * 2 + pn.fase) + 0.03 + 0.02 * Math.sin(tiempo * 11 + xn * 9)));
            }
            pos.needsUpdate = true; pn.tela.geometry.computeVertexNormals();
        });
        pasoSpray(dtM);
        jugadores.forEach((p, k) => pasoNevada(k, dtM, tiempo));
        // fin
        if (cierreEn != null && fase === 'carrera') {
            cierreEn -= dtReal;
            if (cierreEn <= 0) { jugadores.forEach(p => { if (!p.terminado) { p.terminado = true; p.eliminado = true; } }); comprobarFin(); }
        }
        if (tFinTodos != null) { tFinTodos -= dtReal; if (tFinTodos <= 0 && !finEnviado) { finEnviado = true; fase = 'fin'; cb.onFin?.(resultado()); } }
    }
    function render() {
        if (vr?.activo) { // gafas: una sola vista, sin posprocesado
            const p = jugadores[0];
            vr.actualizar(p, dtVR, altura, { ...estJ(p), cuenta: fase === 'cuenta' ? Math.max(0, Math.ceil(tCuenta)) : null });
            cielo.position.copy(vr.centro()); encuadrarSombra(p);
            matSpray.uniforms.uEscala.value = 800;
            renderer.render(escena, p.cam);
            return;
        }
        const vs = vistas();
        jugadores.forEach((p, j) => {
            const [x, y, w, h] = vs[j];
            cielo.position.copy(p.cam.position);
            encuadrarSombra(p);
            matSpray.uniforms.uEscala.value = (h * pr) / (2 * Math.tan(THREE.MathUtils.degToRad(p.cam.fov) / 2));
            if (nJug > 1) {
                if (Q.sombra) renderer.shadowMap.needsUpdate = true;
                renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true);
                renderer.render(escena, p.cam);
            } else if (composer) composer.render();
            else renderer.render(escena, p.cam);
        });
        if (nJug > 1) renderer.setScissorTest(false);
    }
    function emitirEstado() {
        cb.onEstado?.({
            fase, cierre: cierreEn != null ? Math.ceil(cierreEn) : null, calidad, pr: Math.round(pr * 100) / 100,
            jugadores: jugadores.map(estJ),
        });
    }
    function estJ(p) {
        return {
                nombre: p.nombre, color: p.color, kmh: Math.round(p.v * 3.6), tiempo: Math.max(0, p.t + p.penal), penal: p.penal,
                puntos: p.puntos, combo: p.combo, aciertos: p.aciertos, fallos: p.fallos, caidas: p.caidas,
                puerta: Math.min(p.puertaSig, puertas.length), total: puertas.length, vidas: p.vidas, eliminado: p.eliminado,
                terminado: p.terminado, tFinal: p.tFinal, esperando: p.esperando, cayendo: !!p.caida, turbo: p.turbo > 0, lento: p.escala < 0.6,
                velRel: clamp(p.v / 28, 0, 1),
                distPuerta: p.puertaSig < puertas.length ? Math.max(0, Math.round(p.z - puertas[p.puertaSig].z)) : null,
                sigEsPregunta: p.puertaSig < puertas.length && esPregunta(p.puertaSig),
                aire: p.aire, distSalto: (() => { const S = relieve.saltos.find(q => q.z < p.z); return S ? Math.round(p.z - S.z) : null; })(),
        };
    }
    renderer.setAnimationLoop(bucle);

    return {
        /** Respuesta a la pregunta de la puerta: ok = acierto. segundos = lo que tardó. */
        responder(j, ok, { segundos = 0, limite = 0 } = {}) {
            const p = jugadores[j]; if (!p || !p.esperando) return;
            p.esperando = false;
            const P = puertas[p.puertaSig - 1];
            if (ok) {
                p.aciertos++; p.combo++; p.comboMax = Math.max(p.comboMax, p.combo);
                // acierto: sigue a la velocidad que llevaba (sin acelerón)
                p.puntos += 100 + 25 * Math.min(p.combo, 10) + (limite ? Math.round(Math.max(0, limite - segundos) * 6) : 0);
                if (P) { P.matTela.emissive.set(0x00c853); P.matTela.emissiveIntensity = 0.9; setTimeout(() => { P.matTela.emissive.set(0x000000); }, 1400); }
                emitir(p.x, altura(p.x, p.z) + 0.1, p.z, 0, 1, -p.v * 0.3, 18, 1.2, 0.3, 0.8);
            } else {
                p.fallos++; p.combo = 0;
                if (op.vidas) { p.vidas = Math.max(0, p.vidas - 1); if (p.vidas <= 0) p.eliminado = true; }
                if (P) { P.matTela.emissive.set(0xd50000); P.matTela.emissiveIntensity = 0.7; setTimeout(() => { P.matTela.emissive.set(0x000000); }, 1400); }
                iniciarCaida(p);
            }
        },
        setEntradaTactil(j, o) { const p = jugadores[j]; if (!p) return; Object.assign(p.tactil, o, { activo: true }); iniciarAudio(); },
        setSonido(on) { sonidoOn = !!on; if (on) iniciarAudio(); if (audio) audio.master.gain.value = on ? 0.9 : 0; },
        despertarAudio() { iniciarAudio(); audio?.c.resume?.(); },
        pausar(on) { pausado = !!on; tAnterior = performance.now(); if (audio) audio.master.gain.value = on || !sonidoOn ? 0 : 0.9; },
        rendirse() { jugadores.forEach(p => { if (!p.terminado) { p.terminado = true; p.eliminado = true; } }); comprobarFin(); },
        /** Gafas VR (Meta Quest): solo con 1 esquiador. */
        async soportaVR() { return !!vr && vr.soportaVR(); },
        entrarVR: () => vr?.entrar(),
        salirVR: () => vr?.salir(),
        enVR: () => !!vr?.activo,
        mostrarPreguntaVR: (q, limite) => vr?.mostrarPregunta(q, limite),
        marcarRespuestaVR: (i, correcta) => vr?.marcarRespuesta(i, correcta),
        avisoVR: (t, color) => vr?.aviso(t, color),
        _simularVR: (on = true) => vr?.simular(on),
        destruir() {
            vr?.liberar(); renderer.setAnimationLoop(null); ro.disconnect();
            window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
            try { audio?.c.close(); } catch { /* */ }
            escena.traverse(o => { if (o.geometry) o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; ms.forEach(m => { Object.values(m).forEach(v => { if (v && v.isTexture) v.dispose(); }); m.dispose(); }); });
            escena.environment?.dispose();
            composer?.dispose?.();
            renderer.dispose();
            renderer.domElement.remove();
        },
        info: { puertas: puertas.length, calidad },
        // pruebas
        _paso(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) paso(dt); },
        _render: render,
        /** Pruebas: cámara fija mirando al esquiador j desde un lado (null = normal). */
        _camaraLibre(j = 0, desde = null) { jugadores[j].camLibre = desde; },
        _depurar: () => ({ fase, jugadores: jugadores.map(p => ({ x: p.x, z: p.z, y: p.y, suelo: altura(p.x, p.z), tactil: { ...p.tactil }, cam: p.cam.position.toArray().map(v => +v.toFixed(1)), escala: p.escala, aire: p.aire, v: p.v, yaw: p.yaw, puertaSig: p.puertaSig, esperando: p.esperando, terminado: p.terminado, t: p.t })), zMeta, puertas: puertas.map(P => ({ x: P.x, z: P.z })) }),
        /** Piloto automático hacia la siguiente puerta (pruebas sin manos). */
        _autopiloto(j = 0, on = true) {
            const p = jugadores[j]; if (!p) return;
            p.auto = on ? (q) => {
                const P = puertas[q.puertaSig]; const tx = P ? P.x : centroPista(q.z - 20), tz = P ? P.z : q.z - 20;
                const objYaw = Math.atan2(tx - q.x, -(tz - q.z));
                return { giro: clamp((objYaw - q.yaw) * 3, -1, 1), agachar: Math.abs(objYaw - q.yaw) < 0.1 ? 1 : 0 };
            } : null;
        },
    };
}
