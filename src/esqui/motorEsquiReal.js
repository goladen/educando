// ─── Motor del Slalom 3D en ESTACIONES REALES (modo aparte) ──────────────────
// No sustituye al motor de la pista PiKT (motorEsqui.js): reutiliza sus piezas (esquiador,
// nieve, cielo, puertas, pinos…) y cambia el mundo:
//   · relieve real (rejillas de alturas generadas con scripts/esqui/prepararEstacion.mjs),
//     por bloques con más detalle cerca de la pista y faldones para que no se vean grietas;
//   · la bajada sigue el trazado real de OpenStreetMap (gira en cualquier dirección): la física
//     usa la pendiente REAL del terreno en la dirección de los esquís;
//   · el resto de pistas pisadas, remontes con sillas que se mueven, bosques reales, pueblos y
//     nombres de los picos.
// Misma API que crearDescenso (responder, setEntradaTactil, pausar…), así que la interfaz,
// las preguntas, los móviles como mando y la pantalla dividida funcionan igual.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { crearVREsqui } from './vrEsqui';
import {
    COLORES_JUGADOR, ANCHO_PUERTA, clamp, lerp, suave, rng, fbm, lienzo, texturasNieve, texturaTexto, texturaTela,
    texturaRed, texturaChispa, materialNieve, crearCielo, geometriaPino, geometriaRoca, crearEsquiador, posar,
} from './motorEsqui';

const G = 9.81;
const MEDIA = 16;  // media anchura de la pista de juego (m)

export { ESTACIONES_REALES } from './estacionesReales';

/** Descarga y decodifica los datos de una estación (public/esqui/<clave>/). */
export async function cargarEstacion(clave) {
    const base = `/esqui/${clave}/`;
    const est = await (await fetch(base + 'estacion.json')).json();
    const leer = async (archivo, n) => {
        const r = await fetch(base + archivo); if (!r.ok) throw new Error(`No se pudo cargar ${archivo}`);
        const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        const c = document.createElement('canvas'); c.width = n; c.height = n;
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
        const d = g.getImageData(0, 0, n, n).data, a = new Float32Array(n * n);
        for (let i = 0; i < n * n; i++) a[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 10 - 500;
        return a;
    };
    const [hCerca, hLejos, osm] = await Promise.all([leer(est.cerca.archivo, est.cerca.n), leer(est.lejos.archivo, est.lejos.n), fetch(base + 'osm.json').then(r => r.json())]);
    return { ...est, hCerca, hLejos, osm };
}

// ─── Relieve ─────────────────────────────────────────────────────────────────
function muestreador(arr, { n, paso, radio }) {
    return (x, z) => {
        const fx = (x + radio) / paso, fz = (z + radio) / paso;
        if (fx < 0 || fz < 0 || fx > n - 1.001 || fz > n - 1.001) return null;
        const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * n + i;
        return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + n] * (1 - u) + arr[k + n + 1] * u) * v;
    };
}
const distSeg = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1; const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
const dentroPoligono = (x, z, pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, zi] = pol[i], [xj, zj] = pol[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
/** computeVertexNormals + arregla las normales nulas (triángulos degenerados) que darían NaN en el shader. */
function normales(g) {
    g.computeVertexNormals();
    const n = g.attributes.normal.array;
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]); if (!(l > 1e-6)) { n[i] = 0; n[i + 1] = 1; n[i + 2] = 0; } }
    return g;
}
const difAng = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

/** Remuestrea y suaviza el trazado de la pista: muestras cada 2 m con tangente y normal. */
function prepararTrazado(puntos, altura) {
    let pts = puntos.filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.5).map(([x, z]) => new THREE.Vector3(x, 0, z));
    // de arriba abajo
    if (altura(pts[0].x, pts[0].z) < altura(pts[pts.length - 1].x, pts[pts.length - 1].z)) pts.reverse();
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const L = curva.getLength(), n = Math.max(20, Math.round(L / 2));
    let m = curva.getSpacedPoints(n).map(p => ({ x: p.x, z: p.z }));
    // suavizado lateral (media móvil de ±12 m) para que el esquiador no tenga que hacer zigzags del dibujo
    for (let pasada = 0; pasada < 2; pasada++) {
        m = m.map((p, i) => { if (i < 3 || i > m.length - 4) return p; let sx = 0, sz = 0, c = 0; for (let k = -6; k <= 6; k++) { const q = m[clamp(i + k, 0, m.length - 1)]; sx += q.x; sz += q.z; c++; } return { x: sx / c, z: sz / c }; });
    }
    let s = 0;
    return m.map((p, i) => {
        const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)];
        const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
        if (i) s += Math.hypot(p.x - m[i - 1].x, p.z - m[i - 1].z);
        return { x: p.x, z: p.z, tx: tx / l, tz: tz / l, nx: -tz / l, nz: tx / l, s, yaw: Math.atan2(tx / l, -tz / l) };
    });
}

/**
 * @param op { estacion (de cargarEstacion), pistaId, jugadores, nombres, puertas, dificultad, nPreguntas, pausaTotal, vidas, calidad,
 *            conPreguntas, fantasmas, colores, dorsales, semilla, sonido }
 * @param cb igual que crearDescenso
 */
export function crearDescensoReal(cont, op = {}, cb = {}) {
    const E = op.estacion;
    const nJug = clamp(op.jugadores || 1, 1, 4);
    const esMovil = window.matchMedia?.('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 820;
    let calidad = op.calidad && op.calidad !== 'auto' ? op.calidad : (esMovil ? 'media' : 'alta');
    if (nJug >= 3 && calidad === 'alta') calidad = 'media';
    const Q = {
        alta: { pr: Math.min(window.devicePixelRatio || 1, 2), sombra: 2048, arboles: 6000, nieve: 1800, bloom: true, aa: true, spray: 1600, pasoLejos: 2 },
        media: { pr: Math.min(window.devicePixelRatio || 1, 1.5), sombra: 1024, arboles: 4000, nieve: 900, bloom: false, aa: true, spray: 900, pasoLejos: 3 },
        baja: { pr: 1, sombra: 0, arboles: 1800, nieve: 450, bloom: false, aa: false, spray: 600, pasoLejos: 4 },
    }[calidad];
    if (nJug >= 3) { Q.aa = false; Q.pr = Math.min(Q.pr, 1.25); Q.nieve = Math.round(Q.nieve / 2); if (calidad !== 'alta') Q.sombra = 0; }

    // ── relieve y trazado ──
    const hC = muestreador(E.hCerca, E.cerca), hL = muestreador(E.hLejos, E.lejos);
    const RC = E.cerca.radio;
    const altura = (x, z) => {
        const c = hC(x, z), l = hL(x, z) ?? 0;
        if (c == null) return l;
        const borde = RC - Math.max(Math.abs(x), Math.abs(z)); // fundido en los últimos 300 m de la zona cercana
        return borde < 300 ? lerp(l, c, borde / 300) : c;
    };
    const pistaOSM = E.osm.pistas.find(p => p.id === op.pistaId) || E.osm.pistas.filter(p => !p.area).sort((a, b) => b.largo - a.largo)[0];
    const T = prepararTrazado(pistaOSM.puntos, altura);
    const sFin = T[T.length - 1].s;
    const kMeta = T.length - 8;
    // puertas repartidas por la bajada
    const r = rng(op.semilla || 7);
    const [o0, o1] = { facil: [2, 3.6], normal: [3, 5.2], dificil: [4, 6.5] }[op.dificultad] || [3, 5.2];
    const sepMin = op.dificultad === 'dificil' ? 30 : op.dificultad === 'facil' ? 42 : 36;
    const nP = Math.max(4, Math.min(op.puertas || 20, Math.floor((sFin - 110) / sepMin) + 1));
    const puertas = [];
    let lado = r() < 0.5 ? 1 : -1;
    for (let i = 0; i < nP; i++) {
        const s = 55 + i * (sFin - 110) / (nP - 1);
        const k = T.findIndex(t => t.s >= s), t = T[k];
        const u = clamp(lado * (o0 + r() * (o1 - o0)), -(MEDIA - 4), MEDIA - 4);
        puertas.push({ k, s: t.s, u, x: t.x + t.nx * u, z: t.z + t.nz * u, yaw: t.yaw, color: i % 2 ? 'azul' : 'rojo', i });
        lado = -lado;
    }
    const conPreguntas = op.conPreguntas !== false;
    const nPreg = conPreguntas ? Math.min(puertas.length, op.nPreguntas || puertas.length) : 0;
    const conjPreg = new Set();
    for (let q = 0; q < nPreg; q++) conjPreg.add(Math.min(puertas.length - 1, Math.floor((q + 0.5) * puertas.length / nPreg)));
    const esPregunta = (i) => conjPreg.has(i);

    // ── renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: Q.aa, powerPreference: 'high-performance', logarithmicDepthBuffer: false });
    let pr = Q.pr; const prMax = Q.pr;
    renderer.setPixelRatio(pr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = Q.sombra > 0;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (nJug > 1) renderer.shadowMap.autoUpdate = false;
    Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none' });
    cont.appendChild(renderer.domElement);
    const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const escena = new THREE.Scene();
    // sol de invierno, bajo, que entra desde el sur
    const solDir = new THREE.Vector3(0.45, 0.38, 0.8).normalize();
    const uniformes = { uSol: { value: solDir } };
    const nieblaCol = new THREE.Color().setRGB(0.44, 0.57, 0.78, THREE.LinearSRGBColorSpace);
    escena.fog = new THREE.FogExp2(nieblaCol, 0.00009);
    const cielo = crearCielo(solDir, 30000); escena.add(cielo);
    {
        const pm = new THREE.PMREMGenerator(renderer), esEnv = new THREE.Scene();
        const cieloEnv = crearCielo(solDir, 100, 6); cieloEnv.material.depthTest = true; esEnv.add(cieloEnv);
        const sueloEnv = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.55, 0.62, 0.72, THREE.LinearSRGBColorSpace) }));
        sueloEnv.rotation.x = -Math.PI / 2; sueloEnv.position.y = -8; esEnv.add(sueloEnv);
        escena.environment = pm.fromScene(esEnv, 0, 0.1, 300).texture; escena.environmentIntensity = 0.5;
        pm.dispose();
    }
    const sol = new THREE.DirectionalLight(0xffeccf, 2.5);
    sol.castShadow = Q.sombra > 0;
    if (Q.sombra) { sol.shadow.mapSize.set(Q.sombra, Q.sombra); Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 260 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04; }
    escena.add(sol, sol.target);
    escena.add(new THREE.HemisphereLight(0x9cc0f0, 0xe8edf5, 0.22));

    // ── texturas y materiales ──
    const tex = texturasNieve(calidad === 'baja' ? 256 : 512);
    [tex.pana, tex.polvo, tex.rug].forEach(t => { t.anisotropy = anis; });
    const matPista = materialNieve({ normalMap: tex.pana, roughnessMap: tex.rug, color: 0xe4ebf4, rugosidad: 1, normalEscala: 0.9, uniformes });
    matPista.polygonOffset = true; matPista.polygonOffsetFactor = -2; matPista.polygonOffsetUnits = -2;
    const matOtras = materialNieve({ normalMap: tex.pana, roughnessMap: tex.rug, color: 0xe1e8f2, rugosidad: 1, normalEscala: 0.7, uniformes });
    matOtras.polygonOffset = true; matOtras.polygonOffsetFactor = -1; matOtras.polygonOffsetUnits = -1;
    const matNieve = materialNieve({ normalMap: tex.polvo, roughnessMap: null, color: 0xecf1f8, rugosidad: 0.92, normalEscala: 0.6, vertexColors: true, uniformes });

    // muestras del trazado de todas las pistas (para alejar árboles y saber dónde hay detalle)
    const pistasLineas = E.osm.pistas.filter(p => !p.area && p.puntos.length > 1);
    const celdaPista = new Set(), clCelda = (i, j) => (i + 4000) * 10000 + (j + 4000);
    const marcarTrazado = (pts, radioCeldas) => { for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; const L = Math.hypot(bx - ax, bz - az) || 1; for (let t = 0; t <= L; t += 5) { const ci = Math.floor((ax + (bx - ax) * t / L) / 10), cj = Math.floor((az + (bz - az) * t / L) / 10); for (let dx = -radioCeldas; dx <= radioCeldas; dx++) for (let dz = -radioCeldas; dz <= radioCeldas; dz++) celdaPista.add(clCelda(ci + dx, cj + dz)); } } };
    pistasLineas.forEach(p => marcarTrazado(p.puntos, 1));
    marcarTrazado(T.map(t => [t.x, t.z]), 2);
    const cercaDePista = (x, z) => celdaPista.has(clCelda(Math.floor(x / 10), Math.floor(z / 10)));
    // ¿está a menos de r metros de la bajada de juego? (rejilla de 20 m con las muestras)
    const rejCurso = new Map();
    T.forEach((t, i) => { if (i % 3) return; const c = `${Math.floor(t.x / 20)},${Math.floor(t.z / 20)}`; if (!rejCurso.has(c)) rejCurso.set(c, []); rejCurso.get(c).push(t); });
    const cercaDelCurso = (x, z, r) => { const ci = Math.floor(x / 20), cj = Math.floor(z / 20), R = Math.ceil(r / 20); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const l = rejCurso.get(`${ci + a},${cj + b}`); if (l && l.some(t => Math.hypot(t.x - x, t.z - z) < r)) return true; } return false; };
    const distTrazado = (x, z) => { let d = Infinity; for (let i = 0; i < T.length; i += 10) d = Math.min(d, Math.hypot(x - T[i].x, z - T[i].z)); return d; };

    // color del terreno: nieve; roca en paredes empinadas; algo de tierra/hierba en el fondo del valle
    function colorTerreno(x, z, y, inclin, out, k) {
        const roca = suave(0.78, 1.15, inclin + (fbm(x / 40, z / 40, 3) - 0.5) * 0.5);
        const valle = suave(1350, 1150, y) * 0.6;
        const v = 0.95 + fbm(x / 30 + 9, z / 30, 3) * 0.08;
        let rr = v, gg = v, bb = v * 1.02;
        rr = lerp(rr, 0.22, roca); gg = lerp(gg, 0.22, roca); bb = lerp(bb, 0.25, roca);
        rr = lerp(rr, 0.42, valle); gg = lerp(gg, 0.4, valle); bb = lerp(bb, 0.36, valle);
        out[k] = rr; out[k + 1] = gg; out[k + 2] = bb;
    }
    // ── terreno cercano por bloques (32×32 celdas de 10 m): más detalle cerca de la bajada, faldones en los bordes ──
    {
        const { n, paso, radio } = E.cerca, B = 32;
        const bloques = Math.ceil((n - 1) / B);
        for (let bj = 0; bj < bloques; bj++) for (let bi = 0; bi < bloques; bi++) {
            const i0 = bi * B, j0 = bj * B, i1 = Math.min(n - 1, i0 + B), j1 = Math.min(n - 1, j0 + B);
            const cx = -radio + (i0 + i1) / 2 * paso, cz = -radio + (j0 + j1) / 2 * paso;
            const d = distTrazado(cx, cz);
            let hayPista = false; for (let i = i0; i <= i1 && !hayPista; i += 2) for (let j = j0; j <= j1; j += 2) if (cercaDePista(-radio + i * paso, -radio + j * paso)) { hayPista = true; break; }
            const st = d < 350 ? 1 : (d < 1400 || hayPista) ? 2 : 4;
            const is = [], js = [];
            for (let i = i0; i < i1; i += st) is.push(i); is.push(i1);
            for (let j = j0; j < j1; j += st) js.push(j); js.push(j1);
            const nc = is.length, nf = js.length;
            const pos = [], col = [], uv = [], idx = [];
            const vert = (i, j, bajar = 0) => {
                const x = -radio + i * paso, z = -radio + j * paso, y = E.hCerca[j * n + i];
                const e = paso, gx = (E.hCerca[j * n + Math.min(n - 1, i + 1)] - E.hCerca[j * n + Math.max(0, i - 1)]) / (2 * e), gz = (E.hCerca[Math.min(n - 1, j + 1) * n + i] - E.hCerca[Math.max(0, j - 1) * n + i]) / (2 * e);
                // bajo las pistas el terreno se hunde un poco (la pista pisada va encima)
                const hund = cercaDePista(x, z) ? 0.5 : 0;
                pos.push(x, y - hund - bajar, z); uv.push(x / 9, z / 9);
                const c = [0, 0, 0]; colorTerreno(x, z, y, Math.hypot(gx, gz), c, 0); col.push(...c);
                return pos.length / 3 - 1;
            };
            const ids = [];
            for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) ids.push(vert(is[c], js[f]));
            for (let f = 0; f < nf - 1; f++) for (let c = 0; c < nc - 1; c++) { const a = ids[f * nc + c], b = ids[f * nc + c + 1], dd = ids[(f + 1) * nc + c], ee = ids[(f + 1) * nc + c + 1]; idx.push(a, dd, b, b, dd, ee); }
            // faldones (tapan las grietas entre bloques de distinto detalle)
            const faldon = (lista) => { for (let q = 0; q < lista.length - 1; q++) { const [ia, ja] = lista[q], [ib, jb] = lista[q + 1]; const a = vert(ia, ja), b = vert(ib, jb), a2 = vert(ia, ja, 25), b2 = vert(ib, jb, 25); idx.push(a, a2, b, b, a2, b2, a, b, a2, b, b2, a2); } };
            faldon(is.map(i => [i, js[0]])); faldon(is.map(i => [i, js[nf - 1]])); faldon(js.map(j => [is[0], j])); faldon(js.map(j => [is[nc - 1], j]));
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            g.setIndex(idx); normales(g);
            const m = new THREE.Mesh(g, matNieve); m.receiveShadow = st === 1; escena.add(m);
        }
    }
    // ── montañas lejanas (60 m, más bajas dentro de la zona cercana para no asomar) ──
    {
        const { n, paso, radio } = E.lejos, st = Q.pasoLejos;
        const is = []; for (let i = 0; i < n; i += st) is.push(i);
        const nc = is.length, pos = new Float32Array(nc * nc * 3), col = new Float32Array(nc * nc * 3), uv = new Float32Array(nc * nc * 2), idx = [];
        for (let f = 0; f < nc; f++) for (let c = 0; c < nc; c++) {
            const i = is[c], j = is[f], x = -radio + i * paso, z = -radio + j * paso, k = f * nc + c;
            let y = E.hLejos[j * n + i];
            const dentro = RC - Math.max(Math.abs(x), Math.abs(z));
            if (dentro > -60) y -= 40 * suave(-60, 200, dentro);
            pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / 40; uv[k * 2 + 1] = z / 40;
            const e = paso * st, i2 = Math.min(n - 1, i + st), j2 = Math.min(n - 1, j + st);
            const inclin = Math.hypot((E.hLejos[j * n + i2] - E.hLejos[j * n + i]) / e, (E.hLejos[j2 * n + i] - E.hLejos[j * n + i]) / e);
            colorTerreno(x, z, y, inclin * 1.25, col, k * 3);
            if (f < nc - 1 && c < nc - 1) idx.push(k, k + nc, k + 1, k + 1, k + nc, k + nc + 1);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setIndex(idx); normales(g);
        escena.add(new THREE.Mesh(g, matNieve));
    }

    // ── cinta pisada a lo largo de un trazado ──
    function cinta(muestras, media, pasoT, mat, alto = 0.12) {
        const us = []; for (let u = -media; u <= media + 0.01; u += pasoT) us.push(u);
        const nc = us.length, pos = [], uv = [], idx = [];
        muestras.forEach((t, f) => {
            us.forEach((u, c) => {
                const x = t.x + t.nx * u, z = t.z + t.nz * u;
                const borde = suave(media - 1.5, media, Math.abs(u)); // bordes que bajan a la nieve virgen
                pos.push(x, altura(x, z) + alto - borde * 0.3, z); uv.push(u / 6, t.s / 6); // borde suave (el terreno ya va 0,5 m hundido bajo las pistas)
                if (f && c < nc - 1) { const a = (f - 1) * nc + c; idx.push(a, a + nc, a + 1, a + 1, a + nc, a + nc + 1); }
            });
        });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); normales(g);
        const m = new THREE.Mesh(g, mat); m.receiveShadow = true; escena.add(m); return m;
    }
    // la bajada de juego (y 40 m antes de la salida y después de la meta)
    cinta(T.filter((_, i) => i % 1 === 0), MEDIA + 2.5, calidad === 'baja' ? 1.6 : 1, matPista, 0.16);
    // el resto de pistas de la estación
    pistasLineas.forEach(p => {
        if (p.id === pistaOSM.id) return;
        const pts = p.puntos.filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.5); if (pts.length < 2) return;
        const m = [];
        let s = 0;
        for (let i = 0; i < pts.length; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1;
            if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
            m.push({ x: pts[i][0], z: pts[i][1], nx: -tz / l, nz: tx / l, s });
        }
        // densificar cada ~6 m
        const den = []; for (let i = 1; i < m.length; i++) { const a = m[i - 1], b = m[i], L = Math.hypot(b.x - a.x, b.z - a.z); for (let t = 0; t < L; t += 6) { const f = t / L; den.push({ x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), nx: lerp(a.nx, b.nx, f), nz: lerp(a.nz, b.nz, f), s: a.s + t }); } } den.push(m[m.length - 1]);
        // se corta donde pisa la bajada de juego (si no, las dos cintas se pelean al dibujarse)
        const media = p.dificultad === 'novice' ? 8 : 12;
        let tramo = [];
        const cerrar = () => { if (tramo.length > 2) cinta(tramo, media, 4, matOtras, 0.1); tramo = []; };
        den.forEach(q => { if (cercaDelCurso(q.x, q.z, MEDIA + media + 4)) cerrar(); else tramo.push(q); });
        cerrar();
    });

    // ── bosques reales (y pinos sueltos) ──
    const rnd = rng((op.semilla || 7) * 31 + 5);
    const geoPino = geometriaPino(rnd), matPino = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.6 });
    {
        const pols = E.osm.bosques.filter(p => p.length > 3).map(p => {
            let xmin = Infinity, xmax = -Infinity, zmin = Infinity, zmax = -Infinity, area = 0;
            p.forEach(([x, z], i) => { xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); const [x2, z2] = p[(i + 1) % p.length]; area += x * z2 - x2 * z; });
            return { p, xmin, xmax, zmin, zmax, area: Math.abs(area / 2) };
        }).filter(b => b.area > 500);
        const total = pols.reduce((s, b) => s + b.area, 0) || 1;
        const tramos = new Map(); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
        let puestos = 0, intentos = 0;
        while (puestos < Q.arboles && intentos < Q.arboles * 8 && pols.length) {
            intentos++;
            let a = rnd() * total, b = pols[0]; for (const pp of pols) { a -= pp.area; if (a <= 0) { b = pp; break; } }
            const x = lerp(b.xmin, b.xmax, rnd()), z = lerp(b.zmin, b.zmax, rnd());
            if (Math.abs(x) > RC - 50 || Math.abs(z) > RC - 50) continue;
            if (!dentroPoligono(x, z, b.p) || cercaDePista(x, z)) continue;
            const y = altura(x, z); if (y > 2250) continue;
            const gx = (altura(x + 3, z) - altura(x - 3, z)) / 6, gz = (altura(x, z + 3) - altura(x, z - 3)) / 6; if (Math.hypot(gx, gz) > 1.1) continue;
            const esc = 0.8 + rnd() * 0.8;
            e.set((rnd() - 0.5) * 0.08, rnd() * 6.28, (rnd() - 0.5) * 0.08); q.setFromEuler(e); sc.set(esc * (0.85 + rnd() * 0.3), esc, esc * (0.85 + rnd() * 0.3)); ps.set(x, y - 0.3, z);
            m4.compose(ps, q, sc);
            const clave = `${Math.floor(x / 400)}_${Math.floor(z / 400)}`;
            if (!tramos.has(clave)) tramos.set(clave, []); tramos.get(clave).push(m4.clone());
            puestos++;
        }
        tramos.forEach((ms, clave) => {
            const im = new THREE.InstancedMesh(geoPino, matPino, ms.length);
            ms.forEach((mm, i) => im.setMatrixAt(i, mm)); im.computeBoundingSphere();
            const [bx, bz] = clave.split('_').map(Number);
            im.castShadow = Q.sombra > 0 && distTrazado(bx * 400 + 200, bz * 400 + 200) < 500;
            escena.add(im);
        });
    }
    // rocas sueltas en las laderas empinadas cerca de la bajada
    {
        const geoRoca = geometriaRoca(rnd), matRoca = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.6 });
        const ms = [];
        for (let i = 0; i < 260; i++) {
            const t = T[Math.floor(rnd() * T.length)], u = (rnd() < 0.5 ? -1 : 1) * (MEDIA + 15 + rnd() * 250);
            const x = t.x + t.nx * u, z = t.z + t.nz * u; if (cercaDePista(x, z)) continue;
            const y = altura(x, z), esc = 1 + Math.pow(rnd(), 2) * 4;
            ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y - esc * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.4, rnd() * 6.28, rnd() * 0.4)), new THREE.Vector3(esc * (1 + rnd() * 0.6), esc, esc * (1 + rnd() * 0.5))));
        }
        const im = new THREE.InstancedMesh(geoRoca, matRoca, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); escena.add(im);
    }

    // ── remontes: torres, cables y sillas que se mueven ──
    const sillas = [];
    {
        const matTorre = new THREE.MeshStandardMaterial({ color: 0x8a939c, metalness: 0.6, roughness: 0.4 });
        const matCable = new THREE.LineBasicMaterial({ color: 0x2b2f35 });
        const matSilla = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.5, metalness: 0.3 });
        const geoTorre = new THREE.CylinderGeometry(0.35, 0.5, 1, 8); geoTorre.translate(0, 0.5, 0);
        const geoBrazo = new THREE.BoxGeometry(6, 0.3, 0.4);
        const geoSilla = (() => { const a = new THREE.BoxGeometry(1.8, 0.12, 0.6); a.translate(0, -2.1, 0); const b = new THREE.BoxGeometry(1.8, 0.7, 0.1); b.translate(0, -1.75, 0.3); const c = new THREE.CylinderGeometry(0.03, 0.03, 2, 4); c.translate(0, -1, 0); return mergeGeometries([a, b, c]); })();
        const geoCabina = (() => { const a = new THREE.BoxGeometry(1.8, 2, 1.8); a.translate(0, -2.6, 0); const c = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4); c.translate(0, -0.8, 0); return mergeGeometries([a.toNonIndexed(), c.toNonIndexed()]); })();
        const geoEstacion = new THREE.BoxGeometry(12, 7, 9);
        const matEstacion = new THREE.MeshStandardMaterial({ color: 0x6d7b86, roughness: 0.7 });
        const torres = [], brazos = [];
        E.osm.remontes.filter(rm => ['chair_lift', 'gondola', 'cable_car', 'mixed_lift'].includes(rm.tipo) && rm.puntos.length >= 2).forEach(rm => {
            const pts = rm.puntos; const a = pts[0], b = pts[pts.length - 1];
            if (Math.max(Math.abs(a[0]), Math.abs(a[1]), Math.abs(b[0]), Math.abs(b[1])) > RC + 2000) return;
            const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 80) return;
            const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, px = -dz, pz = dx, ang = Math.atan2(dx, dz);
            const alto = rm.tipo === 'gondola' ? 14 : 10;
            const nT = Math.max(2, Math.round(L / 140));
            const tops = [];
            for (let t = 0; t <= nT; t++) {
                const x = a[0] + (b[0] - a[0]) * t / nT, z = a[1] + (b[1] - a[1]) * t / nT, y = altura(x, z);
                tops.push(new THREE.Vector3(x, y + alto, z));
                if (t === 0 || t === nT) { const est = new THREE.Mesh(geoEstacion, matEstacion); est.position.set(x, y + 3.5, z); est.rotation.y = ang; est.castShadow = true; escena.add(est); }
                else { torres.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, alto, 1))); brazos.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + alto, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ang + Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1))); }
            }
            // dos cables (subida y bajada) con un poco de catenaria
            [-2.5, 2.5].forEach(off => {
                const v = [];
                for (let t = 0; t < tops.length - 1; t++) for (let q = 0; q <= 8; q++) { const f = q / 8, A = tops[t], B = tops[t + 1]; v.push(new THREE.Vector3(lerp(A.x, B.x, f) + px * off, lerp(A.y, B.y, f) - Math.sin(Math.PI * f) * 1.2, lerp(A.z, B.z, f) + pz * off)); }
                escena.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(v), matCable));
            });
            const nS = Math.max(4, Math.round(L / (rm.tipo === 'gondola' ? 60 : 22)));
            sillas.push({ tops, px, pz, ang, nS, gondola: rm.tipo === 'gondola', L, fase: Math.random() });
        });
        if (torres.length) { const im = new THREE.InstancedMesh(geoTorre, matTorre, torres.length); torres.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); escena.add(im); }
        if (brazos.length) { const im = new THREE.InstancedMesh(geoBrazo, matTorre, brazos.length); brazos.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); escena.add(im); }
        const totalS = sillas.reduce((s, r2) => s + r2.nS * 2, 0), totalC = sillas.filter(r2 => r2.gondola).reduce((s, r2) => s + r2.nS * 2, 0);
        const imS = new THREE.InstancedMesh(geoSilla, matSilla, Math.max(1, totalS - totalC)), imC = new THREE.InstancedMesh(geoCabina, new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.35, metalness: 0.2 }), Math.max(1, totalC));
        imS.frustumCulled = false; imC.frustumCulled = false; escena.add(imS, imC);
        sillas.im = { imS, imC };
    }
    const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s1 = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
    function moverSillas(tiempo) {
        let kS = 0, kC = 0;
        sillas.forEach(r2 => {
            const { tops, px, pz, ang, nS } = r2, segs = tops.length - 1;
            for (let sentido = 0; sentido < 2; sentido++) for (let q = 0; q < nS; q++) {
                let f = ((q / nS + tiempo * (r2.gondola ? 5 : 2.3) / r2.L + r2.fase) % 1); if (sentido) f = 1 - f;
                const ft = f * segs, t = Math.min(segs - 1, Math.floor(ft)), u = ft - t, A = tops[t], B = tops[t + 1], off = sentido ? 2.5 : -2.5;
                _p.set(lerp(A.x, B.x, u) + px * off, lerp(A.y, B.y, u) - Math.sin(Math.PI * u) * 1.2, lerp(A.z, B.z, u) + pz * off);
                _q.setFromEuler(_e.set(0, ang + (sentido ? Math.PI : 0), 0)); _m4.compose(_p, _q, _s1);
                if (r2.gondola) sillas.im.imC.setMatrixAt(kC++, _m4); else sillas.im.imS.setMatrixAt(kS++, _m4);
            }
        });
        sillas.im.imS.instanceMatrix.needsUpdate = true; sillas.im.imC.instanceMatrix.needsUpdate = true;
    }

    // ── pueblos (edificios de OSM, extruidos) ──
    {
        const geos = [];
        E.osm.edificios.forEach(b => {
            const pts = b.puntos; if (pts.length < 4) return;
            const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
            if (Math.max(Math.abs(cx), Math.abs(cz)) > RC - 30) return;
            const forma = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x - cx, -(z - cz))));
            const g = new THREE.ExtrudeGeometry(forma, { depth: Math.min(25, b.alto), bevelEnabled: false });
            g.rotateX(-Math.PI / 2);
            let ymin = Infinity; pts.forEach(([x, z]) => { ymin = Math.min(ymin, altura(x, z)); });
            g.translate(cx, ymin - 1, cz);
            geos.push(g.index ? g.toNonIndexed() : g);
        });
        if (geos.length) {
            const g = mergeGeometries(geos); normales(g);
            const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9a8f84, roughness: 0.85 })); m.castShadow = false; m.receiveShadow = true; escena.add(m);
        }
    }

    // ── nombres de los picos (los más altos) ──
    const etiquetas = [];
    {
        const vistos = [];
        E.osm.picos.filter(p => p.ele && p.ele > 2500 && Math.hypot(p.x, p.z) < E.lejos.radio - 1000).sort((a, b) => b.ele - a.ele).forEach(p => {
            if (etiquetas.length >= 8 || vistos.some(v => Math.hypot(v.x - p.x, v.z - p.z) < 4500)) return;
            vistos.push(p);
            const [c, g] = lienzo(512, 128);
            g.fillStyle = 'rgba(8,22,40,0.55)'; g.beginPath(); g.roundRect?.(6, 18, 500, 92, 40); g.fill();
            g.fillStyle = '#fff'; g.font = 'bold 44px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(`▲ ${p.nombre} · ${p.ele} m`, 256, 66);
            const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false, transparent: true, toneMapped: false, fog: false }));
            sp.scale.set(0.16, 0.04, 1); sp.position.set(p.x, altura(p.x, p.z) + 60, p.z); sp.renderOrder = 5;
            escena.add(sp); etiquetas.push(sp);
        });
    }

    // ── redes, salida y meta ──
    {
        const texR = texturaRed(); texR.anisotropy = anis;
        const matRed = new THREE.MeshStandardMaterial({ color: 0xff5a1f, map: texR, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.7 });
        [-1, 1].forEach(l => {
            const pos = [], uv = [], idx = []; let k = 0, acum = 0, prev = null;
            for (let i = 0; i < T.length; i += 2) {
                const t = T[i], x = t.x + t.nx * l * (MEDIA + 3.2), z = t.z + t.nz * l * (MEDIA + 3.2), y = altura(x, z);
                if (prev) acum += Math.hypot(x - prev[0], z - prev[1]); prev = [x, z];
                pos.push(x, y + 0.05, z, x, y + 1.55, z); uv.push(acum / 1.2, 0, acum / 1.2, 1.3);
                if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
                k++;
            }
            const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); normales(g);
            escena.add(new THREE.Mesh(g, matRed));
        });
        const arco = (t, texto, fondo, ancho) => {
            const mPost = new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.35, metalness: 0.5 });
            const y0 = Math.max(altura(t.x + t.nx * ancho / 2, t.z + t.nz * ancho / 2), altura(t.x - t.nx * ancho / 2, t.z - t.nz * ancho / 2));
            const grupo = new THREE.Group(); grupo.position.set(t.x, y0, t.z); grupo.rotation.y = -t.yaw; escena.add(grupo);
            [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 7, 12), mPost); p.position.set(s * ancho / 2, 1.5, 0); p.castShadow = true; grupo.add(p); });
            const tt = texturaTexto(texto, { fondo, w: 2048, h: 160, fuente: 'bold 110px Segoe UI, Arial', borde: '#ffffff' }); tt.anisotropy = anis;
            const mt = new THREE.MeshStandardMaterial({ map: tt, roughness: 0.6 });
            const b = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1.2, 0.12), [mPost, mPost, mPost, mPost, mt, mt]); b.position.y = 4.7; b.castShadow = true; grupo.add(b);
        };
        arco(T[2], `SALIDA · ${pistaOSM.nombre.toUpperCase()}`, '#0d47a1', 10);
        arco(T[kMeta], `META · ${E.nombre.toUpperCase()} · PiKT`, '#c62828', MEDIA * 2 + 4);
    }

    // ── puertas (como en la pista PiKT) ──
    const panelesTela = [];
    {
        const texTela = { rojo: texturaTela('#d32f2f'), azul: texturaTela('#1565c0') };
        const matPalo = { rojo: new THREE.MeshPhysicalMaterial({ color: 0xd32f2f, roughness: 0.25, clearcoat: 1 }), azul: new THREE.MeshPhysicalMaterial({ color: 0x1565c0, roughness: 0.25, clearcoat: 1 }) };
        const geoPalo = new THREE.CylinderGeometry(0.017, 0.017, 1.85, 8); geoPalo.translate(0, 0.925, 0);
        const geoBase = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8); geoBase.translate(0, 0.11, 0);
        const matBase = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 });
        const [cq, gq] = lienzo(128, 128);
        gq.fillStyle = '#ffd600'; gq.beginPath(); gq.arc(64, 64, 58, 0, Math.PI * 2); gq.fill(); gq.lineWidth = 7; gq.strokeStyle = '#fff'; gq.stroke();
        gq.fillStyle = '#1a237e'; gq.font = 'bold 86px Segoe UI, Arial'; gq.textAlign = 'center'; gq.textBaseline = 'middle'; gq.fillText('?', 64, 70);
        const texQ = new THREE.CanvasTexture(cq); texQ.colorSpace = THREE.SRGBColorSpace;
        const matQ = new THREE.SpriteMaterial({ map: texQ, depthWrite: false, toneMapped: false });
        const t0 = T[0];
        puertas.forEach((P, i) => {
            const t = T[P.k];
            P.matTela = new THREE.MeshPhysicalMaterial({ map: texTela[P.color], side: THREE.DoubleSide, roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(P.color === 'rojo' ? 0xff8a80 : 0x82b1ff) });
            P.paneles = [];
            [-1, 1].forEach(s => {
                const px = P.x + t.nx * s * ANCHO_PUERTA / 2, pz = P.z + t.nz * s * ANCHO_PUERTA / 2;
                const g = new THREE.Group(); g.position.set(px, altura(px, pz) + 0.1, pz); g.rotation.y = -t.yaw; escena.add(g);
                [-1, 1].forEach(q => { const palo = new THREE.Mesh(geoPalo, matPalo[P.color]); palo.position.x = q * 0.38; palo.castShadow = true; g.add(palo); const b = new THREE.Mesh(geoBase, matBase); b.position.x = q * 0.38; g.add(b); });
                const geoT = new THREE.PlaneGeometry(0.74, 0.6, 10, 6);
                const tela = new THREE.Mesh(geoT, P.matTela); tela.position.y = 1.42; tela.castShadow = true; g.add(tela);
                const pn = { g, tela, orig: Float32Array.from(geoT.attributes.position.array), fase: Math.random() * 6, flex: 0, vflex: 0, u: P.u + s * ANCHO_PUERTA / 2, k: P.k };
                P.paneles.push(pn); panelesTela.push(pn);
            });
            if (esPregunta(i)) { const sp = new THREE.Sprite(matQ); sp.scale.set(1.25, 1.25, 1); P.yMarca = altura(P.x, P.z) + 3.1; sp.position.set(P.x, P.yMarca, P.z); escena.add(sp); P.marca = sp; }
        });
        void t0;
    }

    // ── esquiadores ──
    const jugadores = Array.from({ length: nJug }, (_, j) => {
        const color = op.colores?.[j] || COLORES_JUGADOR[j];
        const e = crearEsquiador(color, op.dorsales?.[j] ?? j + 1); escena.add(e.raiz);
        const cam = new THREE.PerspectiveCamera(62, 1, 0.4, 40000); cam.layers.enable(j + 1);
        const t = T[4], u = nJug > 1 ? (j - (nJug - 1) / 2) * 2.4 : 0, x0 = t.x + t.nx * u, z0 = t.z + t.nz * u;
        return {
            j, color, nombre: op.nombres?.[j] || (nJug > 1 ? `Jugador ${j + 1}` : 'Tú'), e, cam,
            x: x0, z: z0, y: altura(x0, z0), vy: 0, xPrev: x0, zPrev: z0, k: 4, kPrev: 4, u, yaw: t.yaw, yawRate: 0, v: 0, giro: 0, agach: 0.3, lean: 0,
            t: 0, penal: 0, puntos: 0, combo: 0, comboMax: 0, aciertos: 0, fallos: 0, caidas: 0, saltadas: 0, saltos: 0, mejorSalto: 0,
            vidas: op.vidas || 0, eliminado: false, puertaSig: 0, esperando: false, escala: 1, turbo: 0,
            caida: null, terminado: false, tFinal: null, frenada: 0, derrape: 0,
            camYaw: t.yaw, shake: 0, camPos: new THREE.Vector3(x0 - Math.sin(t.yaw) * 8, altura(x0, z0) + 3, z0 + Math.cos(t.yaw) * 8),
            entrada: { giro: 0, agachar: 0, frenar: 0 }, tactil: { giro: 0, frenar: 0, activo: false },
            grabacion: [], tGrab: 0, pistas: null, ultPista: null, tRespuesta: 0,
        };
    });
    const fantasmas = (op.fantasmas || []).filter(f => f?.muestras?.length > 2).map(f => { const e = crearEsquiador(f.color || '#ffffff', '', { fantasma: true }); escena.add(e.raiz); return { ...f, e }; });

    // ── huellas ──
    const MAX_SEG = calidad === 'baja' ? 350 : 700;
    const matHuella = new THREE.MeshStandardMaterial({ color: 0xaebdd0, roughness: 0.45, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    jugadores.forEach(p => {
        const pos = new Float32Array(MAX_SEG * 2 * 6 * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setDrawRange(0, 0);
        const m = new THREE.Mesh(g, matHuella); m.frustumCulled = false; escena.add(m); p.pistas = { g, pos, n: 0, k: 0 };
    });
    function anadirHuella(p, w) {
        const pts = [-1, 1].map(s => ({ x: p.x + Math.cos(p.yaw) * s * 0.14, z: p.z + Math.sin(p.yaw) * s * 0.14 }));
        if (!p.ultPista) { p.ultPista = pts; return; }
        const Tt = p.pistas;
        pts.forEach((b, i) => {
            const a = p.ultPista[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w;
            const ya = altura(a.x, a.z) + 0.2, yb = altura(b.x, b.z) + 0.2;
            Tt.pos.set([a.x - nx, ya, a.z - nz, a.x + nx, ya, a.z + nz, b.x - nx, yb, b.z - nz, a.x + nx, ya, a.z + nz, b.x + nx, yb, b.z + nz, b.x - nx, yb, b.z - nz], (Tt.k * 2 + i) * 18);
        });
        Tt.k = (Tt.k + 1) % MAX_SEG; Tt.n = Math.min(MAX_SEG, Tt.n + 1); Tt.g.setDrawRange(0, Tt.n * 12); Tt.g.attributes.position.needsUpdate = true; p.ultPista = pts;
    }

    // ── partículas ──
    const NS = Q.spray;
    const spray = { pos: new Float32Array(NS * 3), vel: new Float32Array(NS * 3), vida: new Float32Array(NS), dur: new Float32Array(NS), tam: new Float32Array(NS), alfa: new Float32Array(NS), sig: 0 };
    const geoSpray = new THREE.BufferGeometry();
    geoSpray.setAttribute('position', new THREE.BufferAttribute(spray.pos, 3)); geoSpray.setAttribute('aTam', new THREE.BufferAttribute(spray.tam, 1)); geoSpray.setAttribute('aAlfa', new THREE.BufferAttribute(spray.alfa, 1));
    const matSpray = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uEscala: { value: 400 } }]),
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
            spray.vida[i] -= dt; const f = Math.exp(-dt * 2.2);
            spray.vel[i * 3] *= f; spray.vel[i * 3 + 2] *= f; spray.vel[i * 3 + 1] = spray.vel[i * 3 + 1] * f - 5.5 * dt;
            spray.pos[i * 3] += spray.vel[i * 3] * dt; spray.pos[i * 3 + 1] += spray.vel[i * 3 + 1] * dt; spray.pos[i * 3 + 2] += spray.vel[i * 3 + 2] * dt;
            spray.alfa[i] = Math.min(1, spray.vida[i] / spray.dur[i] * 2.2) * 0.55; spray.tam[i] += dt * 0.9;
        }
        geoSpray.attributes.position.needsUpdate = true; geoSpray.attributes.aTam.needsUpdate = true; geoSpray.attributes.aAlfa.needsUpdate = true;
    }
    const texChispa = texturaChispa(), B = 46;
    const nevadas = jugadores.map(p => {
        const n = Q.nieve, pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { pos[i * 3] = p.x + (Math.random() - 0.5) * B; pos[i * 3 + 1] = p.y + Math.random() * B * 0.6; pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * B; }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const m = new THREE.Points(g, new THREE.PointsMaterial({ map: texChispa, size: 0.075, transparent: true, opacity: 0.9, depthWrite: false })); m.frustumCulled = false; m.layers.set(p.j + 1); escena.add(m);
        return { m, pos, n };
    });
    function pasoNevada(k, dt, tiempo) {
        const N = nevadas[k], c = vr?.activo && k === 0 ? vr.centro() : jugadores[k].cam.position, P = N.pos;
        for (let i = 0; i < N.n; i++) {
            const o = i * 3;
            P[o + 1] -= (0.9 + (i % 7) * 0.12) * dt; P[o] += (Math.sin(tiempo * 0.7 + i) * 0.35 + 0.4) * dt; P[o + 2] += Math.cos(tiempo * 0.5 + i * 1.3) * 0.25 * dt;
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

    let composer = null, bloom = null;
    if (Q.bloom && nJug === 1) {
        composer = new EffectComposer(renderer); composer.addPass(new RenderPass(escena, jugadores[0].cam));
        bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.45, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
    }

    // ── sonido ──
    let audio = null, sonidoOn = op.sonido !== false;
    function iniciarAudio() {
        if (audio || !sonidoOn) return;
        try {
            const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
            const c = new AC(), buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0);
            let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = b * 6 + w * 0.15; }
            const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
            const fV = c.createBiquadFilter(); fV.type = 'bandpass'; fV.frequency.value = 500; fV.Q.value = 0.6; const gV = c.createGain(); gV.gain.value = 0;
            const src2 = c.createBufferSource(); src2.buffer = buf; src2.loop = true; src2.playbackRate.value = 1.7;
            const fC = c.createBiquadFilter(); fC.type = 'highpass'; fC.frequency.value = 2200; const gC = c.createGain(); gC.gain.value = 0;
            const master = c.createGain(); master.gain.value = 0.9;
            src.connect(fV); fV.connect(gV); gV.connect(master); src2.connect(fC); fC.connect(gC); gC.connect(master); master.connect(c.destination); src.start(); src2.start();
            audio = { c, fV, gV, gC, master };
        } catch { audio = null; }
    }
    function golpeAudio(fuerte = 1) {
        if (!audio || !sonidoOn) return;
        const c = audio.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.3);
        g.gain.setValueAtTime(0.5 * fuerte, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); o.connect(g); g.connect(audio.master); o.start(t); o.stop(t + 0.45);
    }
    function clackAudio() {
        if (!audio || !sonidoOn) return;
        const c = audio.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.05);
        g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08); o.connect(g); g.connect(audio.master); o.start(t); o.stop(t + 0.1);
    }

    // ── teclado ──
    const MAPAS = [
        { izq: ['KeyA'], der: ['KeyD'], agach: ['KeyW'], freno: ['KeyS'] },
        { izq: ['ArrowLeft'], der: ['ArrowRight'], agach: ['ArrowUp'], freno: ['ArrowDown'] },
        { izq: ['KeyJ'], der: ['KeyL'], agach: ['KeyI'], freno: ['KeyK'] },
        { izq: ['Numpad4'], der: ['Numpad6'], agach: ['Numpad8'], freno: ['Numpad5'] },
    ];
    if (nJug === 1) MAPAS[0] = { izq: ['KeyA', 'ArrowLeft'], der: ['KeyD', 'ArrowRight'], agach: ['KeyW', 'ArrowUp'], freno: ['KeyS', 'ArrowDown', 'Space'] };
    const teclas = new Set();
    const kd = (ev) => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target?.tagName || '')) return; teclas.add(ev.code); iniciarAudio(); audio?.c.resume?.(); if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(ev.code)) ev.preventDefault(); };
    const ku = (ev) => teclas.delete(ev.code), blur = () => teclas.clear();
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    const algunaDe = (l) => l.some(c => teclas.has(c));
    function leerEntrada(p) {
        const M = MAPAS[p.j];
        let giro = (algunaDe(M.der) ? 1 : 0) - (algunaDe(M.izq) ? 1 : 0), agachar = algunaDe(M.agach) ? 1 : 0, frenar = algunaDe(M.freno) ? 1 : 0;
        if (p.tactil.activo) { giro = clamp(giro + p.tactil.giro, -1, 1); frenar = Math.max(frenar, p.tactil.frenar || 0); agachar = Math.max(agachar, p.tactil.agachar || 0); }
        const xr = p.j === 0 ? vr?.entrada() : null; // mandos de las gafas
        if (xr) { giro = clamp(giro + xr.giro, -1, 1); agachar = Math.max(agachar, xr.agachar); frenar = Math.max(frenar, xr.frenar); }
        if (p.auto) { const a = p.auto(p); giro = a.giro; agachar = a.agachar || 0; frenar = 0; }
        if (p.tactil.activo && !agachar && !p.tactil.joystick) agachar = Math.abs(giro) < 0.15 ? 1 : 0;
        return { giro, agachar, frenar };
    }

    // ── posición sobre el trazado (índice de la muestra más cercana) ──
    function seguirTrazado(p) {
        let mejor = p.k, dmin = Infinity;
        for (let k = Math.max(0, p.k - 25); k < Math.min(T.length, p.k + 40); k++) { const d = (p.x - T[k].x) ** 2 + (p.z - T[k].z) ** 2; if (d < dmin) { dmin = d; mejor = k; } }
        p.kPrev = p.k; p.k = mejor;
        const t = T[mejor]; p.u = (p.x - t.x) * t.nx + (p.z - t.z) * t.nz;
    }
    const gradiente = (x, z) => [(altura(x + 1, z) - altura(x - 1, z)) / 2, (altura(x, z + 1) - altura(x, z - 1)) / 2];

    // ── física ──
    const LIM_V = 33;
    function pasoFisica(p, dt, dtReal) {
        p.xPrev = p.x; p.zPrev = p.z;
        if (p.caida) {
            const C = p.caida; C.t += dt; p.lean *= Math.exp(-dt * 5); p.yawRate = 0;
            p.v *= Math.exp(-dt * (C.t < 0.9 ? 1.6 : 3.5));
            p.x += Math.sin(p.yaw) * p.v * dt; p.z -= Math.cos(p.yaw) * p.v * dt;
            if (C.t < 1.2 && p.v > 1.5 && Math.random() < 0.7) emitir(p.x, altura(p.x, p.z), p.z, Math.sin(p.yaw) * p.v * 0.5, 1.2, -Math.cos(p.yaw) * p.v * 0.5, 3, 1.2, 0.5, 1.2);
            if (C.t >= C.dur) {
                p.caida = null;
                if (p.eliminado) { p.terminado = true; p.v = 0; cb.onMeta?.({ jugador: p.j, dnf: true }); comprobarFin(); return; }
                // se levanta mirando hacia la bajada
                p.v = 3.5; p.yaw = T[Math.min(T.length - 1, p.k + 3)].yaw; p.yawRate = 0;
            }
            seguirTrazado(p); limitesPista(p); p.y = altura(p.x, p.z);
            return;
        }
        if (p.terminado) {
            p.frenada = Math.min(1, p.frenada + dt * 2);
            const antes = p.v; p.v = Math.max(0, p.v - (7 + p.v * 0.15) * dt);
            p.x += Math.sin(p.yaw) * p.v * dt; p.z -= Math.cos(p.yaw) * p.v * dt;
            if (antes > 2) emitir(p.x, altura(p.x, p.z), p.z, Math.cos(p.yaw) * 3, 1.6, Math.sin(p.yaw) * 3, 4, 1.4, 0.45, 1.1);
            seguirTrazado(p); limitesPista(p); p.y = altura(p.x, p.z);
            return;
        }
        const ent = leerEntrada(p); p.entrada = ent;
        p.giro += (ent.giro - p.giro) * Math.min(1, dt * (Math.abs(ent.giro) > Math.abs(p.giro) ? 5 : 7));
        p.agach += ((ent.agachar ? 1 : 0.32) - p.agach) * Math.min(1, dt * 4);
        // pendiente REAL en la dirección de los esquís
        const [hx, hz] = gradiente(p.x, p.z), fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
        const sEsq = -(hx * fx + hz * fz), g2 = Math.hypot(hx, hz), cosT = 1 / Math.hypot(1, g2);
        const v = Math.max(p.v, 0.5);
        const agarre = lerp(11.5, 6.5, p.agach > 0.8 ? 1 : 0) * (ent.frenar ? 0.7 : 1);
        p.yawRate += (p.giro * Math.min(1.9, agarre / v) - p.yawRate) * Math.min(1, dt * 5.5);
        p.yaw += p.yawRate * dt;
        // parado o subiendo: los esquís buscan la línea de máxima pendiente
        if ((p.v < 1.2 || sEsq < -0.05) && Math.abs(ent.giro) < 0.1 && g2 > 0.03) { const caidaYaw = Math.atan2(-hx, hz); p.yaw += difAng(caidaYaw, p.yaw) * Math.min(1, dt * 1.2); }
        const fac = op.dificultad === 'facil' ? 0.85 : 1;
        let a = G * (sEsq / Math.hypot(1, sEsq)) * fac - (p.agach > 0.8 ? 0.0042 : 0.0062) * v * v - 0.035 * G * cosT;
        a -= Math.abs(p.yawRate) * v * 0.1;
        if (ent.frenar) a -= 5.5;
        else if (p.v < 3.5 && sEsq < 0.06) a += 1.8; // tramo llano o de subida: patina
        p.v = clamp(p.v + a * dt, 0, LIM_V);
        if (p.fase0) p.v = Math.max(p.v, 3.5);
        p.x += Math.sin(p.yaw) * p.v * dt; p.z -= Math.cos(p.yaw) * p.v * dt;
        p.y = altura(p.x, p.z);
        const lat = p.v * p.yawRate;
        p.lean += (clamp(Math.atan2(lat, G) * 1.1, -1, 1) - p.lean) * Math.min(1, dt * 6);
        p.derrape = ent.frenar ? 1 : clamp((Math.abs(lat) - agarre * 0.85) / 3, 0, 1);
        const fuerza = clamp((Math.abs(lat) - 4) / 6, 0, 1) + p.derrape * 0.8;
        if (fuerza > 0.05 && p.v > 4) {
            const ladoS = Math.sign(p.yawRate || 1), ex = p.x - Math.cos(p.yaw) * 0.25 * ladoS, ez = p.z - Math.sin(p.yaw) * 0.25 * ladoS;
            emitir(ex, altura(ex, ez) + 0.2, ez, -Math.cos(p.yaw) * ladoS * p.v * 0.22 + Math.sin(p.yaw) * p.v * 0.3, 1.1 + fuerza, -Math.cos(p.yaw) * p.v * 0.3 - Math.sin(p.yaw) * ladoS * p.v * 0.22, Math.ceil(fuerza * 4 * Math.min(1, dtReal * 60)), 0.9, 0.32, 0.9);
        }
        seguirTrazado(p);
        limitesPista(p);
        if (!p.ultPista || Math.hypot(p.x - (p.ultPista[0].x + p.ultPista[1].x) / 2, p.z - (p.ultPista[0].z + p.ultPista[1].z) / 2) > 0.5) anadirHuella(p, p.derrape > 0.4 ? 0.22 : 0.035);
        // puertas: se cruzan al pasar su muestra del trazado
        while (p.puertaSig < puertas.length && p.k >= puertas[p.puertaSig].k) {
            const i = p.puertaSig, P = puertas[i];
            const dentro = Math.abs(p.u - P.u) <= ANCHO_PUERTA / 2 + 0.25;
            p.puertaSig++;
            P.paneles.forEach(pn => { const d = p.u - pn.u; if (Math.abs(d) < 0.75) { pn.vflex += -Math.sign(d || 1) * (3 + p.v * 0.18); clackAudio(); } });
            if (dentro) p.puntos += 50; else { p.saltadas++; p.penal += 3; }
            const preg = esPregunta(i);
            if (preg) { p.esperando = true; p.tRespuesta = 0; }
            cb.onPuerta?.({ jugador: p.j, indice: i, dentro, pregunta: preg, total: puertas.length });
            if (preg) break;
        }
        if (p.k >= kMeta && !p.terminado) {
            p.terminado = true; p.tFinal = p.t + p.penal;
            p.puntos += Math.max(0, Math.round(1500 - p.tFinal * 10));
            cb.onMeta?.({ jugador: p.j, tiempo: p.tFinal }); comprobarFin();
        }
    }
    function limitesPista(p) {
        const lim = MEDIA + 2.6;
        if (Math.abs(p.u) > lim) {
            const t = T[p.k], d = Math.sign(p.u) * (Math.abs(p.u) - lim);
            p.x -= t.nx * d; p.z -= t.nz * d; p.u = Math.sign(p.u) * lim;
            if (!p.caida && !p.terminado) {
                // rebote: la componente hacia la red se invierte y se pierde velocidad
                const haciaRed = Math.sin(difAng(p.yaw, t.yaw)) * Math.sign(p.u);
                if (haciaRed > 0) {
                    const fuerte = haciaRed * p.v;
                    p.yaw = t.yaw - difAng(p.yaw, t.yaw) * 0.35; p.yawRate = 0; p.v *= 0.6; p.shake = Math.min(1.2, p.shake + fuerte * 0.08);
                    if (fuerte > 2) { cb.onRed?.({ jugador: p.j }); golpeAudio(0.5); emitir(p.x, altura(p.x, p.z) + 0.4, p.z, 0, 1.5, 0, 20, 1.5, 0.4, 1); }
                }
            }
        }
    }
    function iniciarCaida(p) {
        p.caida = { t: 0, dur: op.vidas && p.vidas <= 0 ? 2.8 : 2.5, lado: Math.random() < 0.5 ? -1 : 1, giroS: (Math.random() - 0.5) * 4 };
        p.caidas++; p.shake = 1.3; p.turbo = 0;
        for (let k = 0; k < 3; k++) emitir(p.x, altura(p.x, p.z) + 0.3, p.z, Math.sin(p.yaw) * p.v * 0.6, 2.2, -Math.cos(p.yaw) * p.v * 0.6, 50, 2.6, 0.45, 1.5);
        golpeAudio(1); cb.onCaida?.({ jugador: p.j });
    }

    // ── cámara ──
    const _v = new THREE.Vector3();
    function pasoCamara(p, dt) {
        const cam = p.cam;
        if (vr?.activo && p.j === 0) return; // en VR la cámara va en la plataforma
        if (p.camLibre) { const [dx, dy, dz] = p.camLibre; cam.position.set(p.x + dx, p.y + dy, p.z + dz); cam.lookAt(p.x, p.y + 0.35, p.z); return; }
        const lenta = p.escala < 0.7;
        // la cámara mira entre los esquís y la dirección de la pista (para que se vea venir la siguiente curva)
        const objYaw = p.yaw + difAng(T[Math.min(T.length - 1, p.k + 6)].yaw, p.yaw) * 0.35;
        p.camYaw += difAng(objYaw, p.camYaw) * Math.min(1, dt * 2.5);
        const fx = Math.sin(p.camYaw), fz = -Math.cos(p.camYaw);
        let dist = 5.6 + p.v * 0.05, alto = 2.3;
        if (lenta) { dist *= 0.62; alto = 1.5; }
        if (p.caida) { dist = 6.5; alto = 3; }
        let tx = p.x - fx * dist, tz = p.z - fz * dist, ty = p.y + alto;
        if (p.terminado && !p.caida && p.v < 3) { p.orb = (p.orb || 0) + dt * 0.35; tx = p.x + Math.sin(p.orb) * 6; tz = p.z + Math.cos(p.orb) * 6; ty = p.y + 2.2; }
        ty = Math.max(ty, altura(tx, tz) + 1.1);
        p.camPos.lerp(_v.set(tx, ty, tz), 1 - Math.exp(-dt * (lenta ? 3 : 6)));
        cam.position.copy(p.camPos);
        const lx = p.x + fx * 7, lz = p.z + fz * 7;
        const ly = p.caida || (p.terminado && p.v < 3) ? p.y + 0.6 : altura(lx, lz) + 0.7;
        cam.lookAt(p.caida || p.terminado ? p.x : lx, ly, p.caida || p.terminado ? p.z : lz);
        cam.rotateZ(-p.lean * 0.3);
        if (p.shake > 0.01) { const s = p.shake * 0.12; cam.position.x += (Math.random() - 0.5) * s; cam.position.y += (Math.random() - 0.5) * s; cam.rotateZ((Math.random() - 0.5) * s * 0.3); p.shake *= Math.exp(-dt * 4.5); }
        const fov = 58 + Math.min(20, p.v * 0.55) - (lenta ? 10 : 0);
        if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
    }
    function colocarEsquiador(e, x, z, yaw, lean, agach, caidaT, caidaLado, tiempo, frenando, giroS = 0, y = null) {
        e.raiz.position.set(x, (y ?? altura(x, z)) + 0.14, z);
        // perpendicular a la ladera: primero el rumbo (Y) y luego la inclinación en el marco del mundo (orden XZY)
        const [hx, hz] = gradiente(x, z);
        e.raiz.rotation.order = 'XZY';
        e.raiz.rotation.set(-Math.atan(hz) * 0.92, -yaw, Math.atan(hx) * 0.92);
        e.caida.rotation.set(0, 0, 0); e.caida.position.set(0, 0, 0);
        if (caidaT >= 0) {
            const tumb = suave(0, 0.45, caidaT) * (1 - suave(1.7, 2.4, caidaT));
            e.caida.rotation.z = caidaLado * 1.45 * tumb; e.caida.rotation.x = -0.5 * tumb * Math.sin(Math.min(caidaT, 1.2) * 3);
            e.caida.rotation.y = giroS * tumb * Math.min(caidaT, 1.4) * 0.5; e.caida.position.y = -0.1 * tumb;
            posar(e, { agach: lerp(0.5, 0.9, tumb), lean: 0, abiertos: lerp(0.12, 0.3, tumb), caidaT, tiempo });
        } else posar(e, { agach, lean, abiertos: 0.12 + Math.abs(lean) * 0.04, tiempo, frenando });
    }

    // ── bucle ──
    let fase = 'cuenta', tCuenta = 3.2, tiempo = 0, cierreEn = null, finEnviado = false, pausado = false, tFinTodos = null, ultimaCuenta = 4;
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
                saltos: 0, mejorSalto: 0, puertas: puertas.length, grabacion: p.grabacion,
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
        tamVista.w = cont.clientWidth || window.innerWidth; tamVista.h = cont.clientHeight || window.innerHeight;
        renderer.setSize(tamVista.w, tamVista.h, false); composer?.setSize(tamVista.w, tamVista.h); if (bloom) bloom.resolution.set(tamVista.w / 2, tamVista.h / 2);
        vistas().forEach(([, , vw, vh], j) => { jugadores[j].cam.aspect = vw / vh; jugadores[j].cam.updateProjectionMatrix(); });
    }
    const ro = new ResizeObserver(redimensionar); ro.observe(cont); redimensionar();
    const ejeX = new THREE.Vector3().crossVectors(solDir, new THREE.Vector3(0, 1, 0)).normalize(), ejeY = new THREE.Vector3().crossVectors(ejeX, solDir).normalize();
    function encuadrarSombra(p) {
        if (!Q.sombra) return;
        const c = _v.set(p.x + Math.sin(p.yaw) * 6, p.y, p.z - Math.cos(p.yaw) * 6), texel = 44 / Q.sombra;
        c.addScaledVector(ejeX, Math.round(c.dot(ejeX) / texel) * texel - c.dot(ejeX)).addScaledVector(ejeY, Math.round(c.dot(ejeY) / texel) * texel - c.dot(ejeY));
        sol.target.position.copy(c); sol.position.copy(c).addScaledVector(solDir, 120); sol.target.updateMatrixWorld();
    }
    let mediaMs = 16, tLento = 0, tRapido = 0;
    function adaptar(dtReal) {
        mediaMs = lerp(mediaMs, dtReal * 1000, 0.05);
        if (mediaMs > 21) { tLento += dtReal; tRapido = 0; } else if (mediaMs < 14) { tRapido += dtReal; tLento = 0; } else { tLento = 0; tRapido = 0; }
        if (tLento > 2 && pr > 0.6) { pr = Math.max(0.6, pr - 0.15); renderer.setPixelRatio(pr); composer?.setPixelRatio(pr); redimensionar(); tLento = 0; if (pr < 0.9 && bloom) composer = null; }
        if (tRapido > 5 && pr < prMax) { pr = Math.min(prMax, pr + 0.1); renderer.setPixelRatio(pr); composer?.setPixelRatio(pr); redimensionar(); tRapido = 0; }
    }
    let tAnterior = performance.now(), tEstado = 0, dtVR = 1 / 60;
    function bucle() {
        const ahora = performance.now(), dtReal = Math.min(0.05, (ahora - tAnterior) / 1000); tAnterior = ahora;
        if (!pausado) paso(dtReal);
        dtVR = dtReal; render(); if (!vr?.activo) adaptar(dtReal);
        tEstado += dtReal; if (tEstado > 0.1) { tEstado = 0; emitirEstado(); }
    }
    function paso(dtReal) {
        jugadores.forEach(p => { const sig = puertas[p.puertaSig], cerca = sig && sig.s - T[p.k].s < 9; const obj = p.esperando ? (op.pausaTotal || cerca ? 0 : 0.1) : 1; p.escala += (obj - p.escala) * Math.min(1, dtReal * 7); if (Math.abs(p.escala - obj) < 0.004) p.escala = obj; });
        const escalaMundo = nJug === 1 ? Math.max(0.06, jugadores[0].escala) : 1;
        tiempo += dtReal * escalaMundo;
        if (fase === 'cuenta') {
            tCuenta -= dtReal; const n = Math.ceil(tCuenta);
            if (n !== ultimaCuenta && n >= 0) { ultimaCuenta = n; cb.onCuenta?.(n); }
            if (tCuenta <= 0) { fase = 'carrera'; jugadores.forEach(p => { p.v = 4; p.fase0 = true; setTimeout(() => { p.fase0 = false; }, 600); }); cb.onCuenta?.(-1); }
        }
        jugadores.forEach(p => {
            const dt = dtReal * p.escala;
            if (fase === 'carrera') {
                if (!p.terminado) { p.t += p.esperando ? dtReal * 0.5 + dt : dt; if (p.esperando) p.tRespuesta += dtReal; }
                pasoFisica(p, dt, dtReal);
                if (!p.terminado && p.t - p.tGrab >= 0.05) { p.tGrab = p.t; p.grabacion.push([Math.round(p.t * 1000) / 1000, +p.x.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(3), +p.lean.toFixed(3), +p.agach.toFixed(2), p.caida ? +p.caida.t.toFixed(2) : -1, p.caida?.lado || 0, +p.y.toFixed(2)]); }
            }
            colocarEsquiador(p.e, p.x, p.z, p.yaw, p.lean, p.agach, p.caida ? p.caida.t : -1, p.caida?.lado || 1, tiempo, p.terminado ? p.frenada : p.derrape * 0.6, p.caida?.giroS || 0, p.y);
            pasoCamara(p, dtReal);
            if (p.j === 0 && audio) {
                const vel = p.v * (p.escala < 0.5 ? 0.3 : 1);
                audio.gV.gain.setTargetAtTime(sonidoOn ? Math.min(0.32, vel / 80) : 0, audio.c.currentTime, 0.1);
                audio.fV.frequency.setTargetAtTime(300 + vel * 30, audio.c.currentTime, 0.1);
                const canto = clamp((Math.abs(p.v * p.yawRate) - 3) / 8, 0, 1) + p.derrape * 0.6;
                audio.gC.gain.setTargetAtTime(sonidoOn && !p.caida && fase === 'carrera' ? canto * 0.11 * (p.escala < 0.5 ? 0.2 : 1) : 0, audio.c.currentTime, 0.05);
            }
        });
        const tRef = jugadores[0].t;
        fantasmas.forEach(f => {
            const M = f.muestras; let k = f.k || 0;
            while (k < M.length - 2 && M[k + 1][0] < tRef) k++; while (k > 0 && M[k][0] > tRef) k--; f.k = k;
            const a = M[k], b = M[Math.min(k + 1, M.length - 1)], u = b[0] > a[0] ? clamp((tRef - a[0]) / (b[0] - a[0]), 0, 1) : 0;
            f.e.raiz.visible = fase === 'carrera' || fase === 'cuenta';
            colocarEsquiador(f.e, lerp(a[1], b[1], u), lerp(a[2], b[2], u), a[3] + difAng(b[3], a[3]) * u, lerp(a[4], b[4], u), lerp(a[5], b[5], u), a[6], a[7] || 1, tiempo, 0, 0, a[8] != null && b[8] != null ? lerp(a[8], b[8], u) : null);
        });
        puertas.forEach((P, i) => { if (!P.marca) return; P.marca.visible = jugadores.some(p => p.puertaSig <= i); P.marca.position.y = P.yMarca + Math.sin(tiempo * 2.2 + i) * 0.15; });
        const dtM = dtReal * escalaMundo;
        panelesTela.forEach(pn => {
            pn.vflex += (-60 * pn.flex - 5 * pn.vflex) * dtM; pn.flex = clamp(pn.flex + pn.vflex * dtM, -1.1, 1.1); pn.tela.parent.rotation.z = pn.flex;
            if (!jugadores.some(p => Math.abs(p.k - pn.k) < 45)) return;
            const pos = pn.tela.geometry.attributes.position, O = pn.orig;
            for (let i = 0; i < pos.count; i++) { const xn = (O[i * 3] + 0.37) / 0.74, yn = (O[i * 3 + 1] + 0.3) / 0.6, amp = Math.sin(Math.PI * xn) * (0.35 + 0.65 * (1 - yn)); pos.setZ(i, amp * (0.045 * Math.sin(tiempo * 6.5 + xn * 5 + yn * 2 + pn.fase) + 0.03 + 0.02 * Math.sin(tiempo * 11 + xn * 9))); }
            pos.needsUpdate = true; pn.tela.geometry.computeVertexNormals();
        });
        moverSillas(tiempo);
        pasoSpray(dtM);
        jugadores.forEach((p, k) => pasoNevada(k, dtM, tiempo));
        if (cierreEn != null && fase === 'carrera') { cierreEn -= dtReal; if (cierreEn <= 0) { jugadores.forEach(p => { if (!p.terminado) { p.terminado = true; p.eliminado = true; } }); comprobarFin(); } }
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
            if (nJug > 1) { if (Q.sombra) renderer.shadowMap.needsUpdate = true; renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true); renderer.render(escena, p.cam); }
            else if (composer) composer.render(); else renderer.render(escena, p.cam);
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
                terminado: p.terminado, tFinal: p.tFinal, esperando: p.esperando, cayendo: !!p.caida, turbo: false, lento: p.escala < 0.6,
                velRel: clamp(p.v / 28, 0, 1),
                distPuerta: p.puertaSig < puertas.length ? Math.max(0, Math.round(puertas[p.puertaSig].s - T[p.k].s)) : null,
                sigEsPregunta: p.puertaSig < puertas.length && esPregunta(p.puertaSig), aire: false, distSalto: null,
                altitud: Math.round(p.y), restante: Math.max(0, Math.round(T[kMeta].s - T[p.k].s)),
        };
    }
    renderer.setAnimationLoop(bucle);

    return {
        responder(j, ok, { segundos = 0, limite = 0 } = {}) {
            const p = jugadores[j]; if (!p || !p.esperando) return;
            p.esperando = false;
            const P = puertas[p.puertaSig - 1];
            if (ok) {
                p.aciertos++; p.combo++; p.comboMax = Math.max(p.comboMax, p.combo);
                p.puntos += 100 + 25 * Math.min(p.combo, 10) + (limite ? Math.round(Math.max(0, limite - segundos) * 6) : 0);
                if (P) { P.matTela.emissive.set(0x00c853); P.matTela.emissiveIntensity = 0.9; setTimeout(() => P.matTela.emissive.set(0x000000), 1400); }
                emitir(p.x, p.y + 0.1, p.z, 0, 1, 0, 18, 1.2, 0.3, 0.8);
            } else {
                p.fallos++; p.combo = 0;
                if (op.vidas) { p.vidas = Math.max(0, p.vidas - 1); if (p.vidas <= 0) p.eliminado = true; }
                if (P) { P.matTela.emissive.set(0xd50000); P.matTela.emissiveIntensity = 0.7; setTimeout(() => P.matTela.emissive.set(0x000000), 1400); }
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
            escena.environment?.dispose(); composer?.dispose?.(); renderer.dispose(); renderer.domElement.remove();
        },
        info: { puertas: puertas.length, calidad, pista: pistaOSM.nombre, largo: Math.round(T[kMeta].s), estacion: E.nombre },
        _paso(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) paso(dt); },
        _render: render,
        _escena: escena,
        _camaraLibre(j = 0, desde = null) { jugadores[j].camLibre = desde; },
        _depurar: () => ({ fase, jugadores: jugadores.map(p => ({ x: p.x, z: p.z, y: p.y, k: p.k, u: p.u, v: p.v, yaw: p.yaw, puertaSig: p.puertaSig, esperando: p.esperando, terminado: p.terminado, t: p.t, tactil: { ...p.tactil }, aire: false, suelo: altura(p.x, p.z), cam: p.cam.position.toArray().map(v => +v.toFixed(1)), escala: p.escala })), puertas: puertas.map(P => ({ k: P.k, u: P.u })), largo: sFin }),
        _autopiloto(j = 0, on = true) {
            const p = jugadores[j]; if (!p) return;
            p.auto = on ? (q) => {
                const P = puertas[q.puertaSig];
                const tgt = P ? { x: P.x, z: P.z } : T[Math.min(T.length - 1, q.k + 15)];
                // si la puerta está casi encima, apuntar a un punto un poco más allá
                const objYaw = Math.atan2(tgt.x - q.x, -(tgt.z - q.z));
                const d = difAng(objYaw, q.yaw);
                return { giro: clamp(d * 3, -1, 1), agachar: Math.abs(d) < 0.1 ? 1 : 0 };
            } : null;
        },
    };
}
