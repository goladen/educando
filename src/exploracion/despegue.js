// Misión Sistema Solar — secuencia de despegue (three.js, sin React).
// Cuenta atrás en la plataforma → ignición → despegue con giro → separación de propulsores laterales,
// 1.ª etapa, cofia y 2.ª etapa (cada pieza cae por su cuenta) → la nave en el espacio sobre la curvatura de la Tierra.
// Línea de tiempo T en segundos: negativa durante la cuenta atrás, 0 = despegue.
import * as THREE from 'three';
import { TEX_TIERRA } from './destinos';
import { sonidoActivo } from '../utils/sonidosFeedback';

export const CUENTA = 10;
export const FIN = 24;
const IGNICION = -3;
const R_E = 3000; // radio de la Tierra en la escena (exagera la curvatura)
const SEP = { propulsores: 7, etapa1: 11, cofia: 15, etapa2: 20 };

// Explicación de cada momento (T de inicio)
export function eventos(destino) {
    return [
        { T: -CUENTA, icono: '⏱️', titulo: 'Cuenta atrás', texto: 'Comprobaciones finales. Los depósitos están llenos de combustible y de oxígeno líquido: en el espacio no hay aire para quemarlo.' },
        { T: -5, icono: '🏗️', titulo: 'Brazo de acceso', texto: 'La torre retira el brazo por el que entró la tripulación.' },
        { T: IGNICION, icono: '🔥', titulo: 'Ignición', texto: 'Arrancan los motores. Para despegar, el empuje tiene que superar el peso del cohete.' },
        { T: 0, icono: '🚀', titulo: '¡Despegue!', texto: '3.ª ley de Newton (acción y reacción): los gases salen disparados hacia abajo y empujan el cohete hacia arriba.' },
        { T: 3, icono: '↗️', titulo: 'Maniobra de giro', texto: 'El cohete se inclina poco a poco: para quedarse en órbita necesita mucha velocidad horizontal, no solo subir.' },
        { T: SEP.propulsores, icono: '✂️', titulo: 'Separación de los propulsores laterales', texto: 'Han gastado su combustible. Soltarlos hace el cohete más ligero, así acelera más con el mismo empuje.' },
        { T: SEP.etapa1, icono: '✂️', titulo: 'Separación de la 1.ª etapa', texto: 'Sus depósitos están vacíos: se apaga y cae (algunas vuelven a aterrizar para reutilizarse). Se enciende la 2.ª etapa.' },
        { T: SEP.cofia, icono: '✂️', titulo: 'Separación de la cofia', texto: 'Fuera de la atmósfera ya no hace falta proteger la nave del rozamiento y el calor del aire.' },
        { T: 17.5, icono: '🌌', titulo: 'Casi sin aire', texto: 'El cielo se vuelve negro porque ya no hay aire que disperse la luz del Sol. Y sin aire, el sonido no se propaga.' },
        { T: SEP.etapa2, icono: '✂️', titulo: 'Separación de la 2.ª etapa', texto: 'La nave alcanza unos 28.000 km/h, la velocidad necesaria para mantenerse en órbita alrededor de la Tierra.' },
        { T: 22, icono: '🛰️', titulo: `Rumbo a ${destino}`, texto: 'Ahora solo queda la nave con su tripulación. ¡Empieza el viaje!' },
    ];
}
export const PIEZAS = [
    { id: 'propulsores', nombre: 'Propulsores laterales', T: SEP.propulsores },
    { id: 'etapa1', nombre: '1.ª etapa', T: SEP.etapa1 },
    { id: 'cofia', nombre: 'Cofia', T: SEP.cofia },
    { id: 'etapa2', nombre: '2.ª etapa', T: SEP.etapa2 },
    { id: 'nave', nombre: 'Nave', T: Infinity },
];

// Valores aproximados de una misión real (tiempo acelerado): T de la escena → segundos reales, km, km/h
const TABLA = { t: [0, 7, 11, 15, 20, 24], real: [0, 120, 160, 210, 540, 600], alt: [0, 50, 75, 110, 200, 210], vel: [0, 5000, 8500, 10000, 28000, 28000] };
const interp = (ys, x) => {
    const xs = TABLA.t;
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) { const k = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + (ys[i] - ys[i - 1]) * k; }
    return ys[ys.length - 1];
};
const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

function texturaHumo() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

export function crearDespegue(contenedor, { onEstado, onFin } = {}) {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%' });
    contenedor.appendChild(renderer.domElement);

    const recursos = [];
    const tr = (x) => { recursos.push(x); return x; };
    const scene = new THREE.Scene();
    const CIELO = new THREE.Color(0x87c5f0), ESPACIO = new THREE.Color(0x02030a);
    scene.background = CIELO.clone();
    scene.fog = new THREE.FogExp2(CIELO.clone(), 0.0025);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 30000);

    scene.add(new THREE.HemisphereLight(0xdfefff, 0x4a5a3a, 0.9));
    const sol = new THREE.DirectionalLight(0xffffff, 2.2);
    sol.position.set(60, 90, 40);
    scene.add(sol);

    // ── Tierra (la plataforma está en lo alto de la esfera) + atmósfera
    const loader = new THREE.TextureLoader();
    const texT = tr(loader.load(TEX_TIERRA)); texT.colorSpace = THREE.SRGBColorSpace; texT.anisotropy = 8;
    const tierra = new THREE.Mesh(tr(new THREE.SphereGeometry(R_E, 128, 64)), tr(new THREE.MeshStandardMaterial({ map: texT, roughness: 1 })));
    tierra.position.set(0, -R_E, 0);
    tierra.rotation.set(THREE.MathUtils.degToRad(28 - 90), THREE.MathUtils.degToRad(-10), 0); // costa de Florida arriba
    scene.add(tierra);
    const atm = new THREE.Mesh(tr(new THREE.SphereGeometry(R_E * 1.025, 96, 48)), tr(new THREE.MeshBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })));
    atm.position.copy(tierra.position);
    scene.add(atm);

    // ── Base de lanzamiento
    const base = new THREE.Group();
    scene.add(base);
    const matSuelo = tr(new THREE.MeshStandardMaterial({ color: 0x5f8a3c, roughness: 1, transparent: true }));
    const suelo = new THREE.Mesh(tr(new THREE.CircleGeometry(600, 64)), matSuelo);
    suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0.01; base.add(suelo);
    const hormigon = tr(new THREE.MeshStandardMaterial({ color: 0xa8a8a8, roughness: 0.9 }));
    const pad = new THREE.Mesh(tr(new THREE.BoxGeometry(10, 0.6, 10)), hormigon); pad.position.y = 0.3; base.add(pad);
    const camino = new THREE.Mesh(tr(new THREE.BoxGeometry(3, 0.05, 60)), hormigon); camino.position.set(0, 0.03, 34); base.add(camino);
    const rojo = tr(new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.7, metalness: 0.3 }));
    const torre = new THREE.Group();
    const altoTorre = 13;
    [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => {
        const p = new THREE.Mesh(tr(new THREE.BoxGeometry(0.14, altoTorre, 0.14)), rojo); p.position.set(x, altoTorre / 2, z); torre.add(p);
    });
    for (let y = 1; y < altoTorre; y += 1.3) {
        const h1 = new THREE.Mesh(tr(new THREE.BoxGeometry(1.1, 0.08, 0.08)), rojo); h1.position.set(0, y, -0.5); torre.add(h1);
        const h2 = h1.clone(); h2.position.z = 0.5; torre.add(h2);
        const h3 = new THREE.Mesh(tr(new THREE.BoxGeometry(0.08, 0.08, 1.1)), rojo); h3.position.set(-0.5, y, 0); torre.add(h3);
    }
    const brazo = new THREE.Group();
    const brazoM = new THREE.Mesh(tr(new THREE.BoxGeometry(1.6, 0.3, 0.4)), rojo); brazoM.position.x = 0.8; brazo.add(brazoM);
    brazo.position.set(0.5, 9.6, 0); torre.add(brazo);
    torre.position.set(-2.4, 0.6, 0);
    base.add(torre);
    const blanco = tr(new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.45, metalness: 0.2 }));
    [[18, -14], [22, -10]].forEach(([x, z]) => { const dep = new THREE.Mesh(tr(new THREE.SphereGeometry(1.6, 20, 14)), blanco); dep.position.set(x, 1.6, z); base.add(dep); });
    const nave1 = new THREE.Mesh(tr(new THREE.BoxGeometry(14, 9, 8)), tr(new THREE.MeshStandardMaterial({ color: 0xd9d4c7, roughness: 0.9 }))); nave1.position.set(-30, 4.5, -40); base.add(nave1);
    const pino = tr(new THREE.MeshStandardMaterial({ color: 0x2f5d2a, roughness: 1 })), conoP = tr(new THREE.ConeGeometry(1.2, 4, 8));
    for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 120;
        const m = new THREE.Mesh(conoP, pino); m.position.set(Math.cos(a) * r, 2, Math.sin(a) * r - 20); m.scale.setScalar(0.7 + Math.random() * 0.8); base.add(m);
    }
    const mar = new THREE.Mesh(tr(new THREE.PlaneGeometry(1200, 500)), tr(new THREE.MeshStandardMaterial({ color: 0x2f6f9f, roughness: 0.3, metalness: 0.1, transparent: true })));
    mar.rotation.x = -Math.PI / 2; mar.position.set(0, 0.02, -420); base.add(mar);

    // ── Cohete por piezas (y = 0 en la base del cohete)
    const negro = tr(new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 }));
    const gris = tr(new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.5, metalness: 0.6 }));
    const rojoN = tr(new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.5 }));
    const llamaGeo = (r, h) => { const g = tr(new THREE.ConeGeometry(r, h, 16, 1, true)); g.rotateX(Math.PI); g.translate(0, -h / 2, 0); return g; };
    const matLlama = tr(new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    const matNucleo = tr(new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    const llama = (r, h, y) => {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(llamaGeo(r, h), matLlama));
        const n = new THREE.Mesh(llamaGeo(r * 0.55, h * 0.55), matNucleo); g.add(n);
        g.position.y = y; g.visible = false; g.userData.base = h;
        return g;
    };
    const tobera = (r, y) => { const m = new THREE.Mesh(tr(new THREE.CylinderGeometry(r * 0.55, r, r * 1.2, 16, 1, true)), gris); m.position.y = y; return m; };

    const cohete = new THREE.Group();
    cohete.position.y = 0.6;
    scene.add(cohete);

    const etapa1 = new THREE.Group();
    const c1 = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.55, 0.55, 5, 24)), blanco); c1.position.y = 2.5; etapa1.add(c1);
    const banda = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.56, 0.56, 0.35, 24)), negro); banda.position.y = 4.2; etapa1.add(banda);
    const inter = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 24)), negro); inter.position.y = 5.2; etapa1.add(inter);
    etapa1.add(tobera(0.42, -0.3));
    const llama1 = llama(0.5, 4, -0.8); etapa1.add(llama1);
    cohete.add(etapa1);

    const propulsores = [];
    [-1, 1].forEach(s => {
        const b = new THREE.Group();
        const cb = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.3, 0.3, 3.6, 16)), blanco); cb.position.y = 1.8; b.add(cb);
        const nb = new THREE.Mesh(tr(new THREE.ConeGeometry(0.3, 0.8, 16)), blanco); nb.position.y = 4; b.add(nb);
        const bb = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.31, 0.31, 0.25, 16)), negro); bb.position.y = 3.2; b.add(bb);
        b.add(tobera(0.24, -0.15));
        const lb = llama(0.28, 3, -0.5); b.add(lb); b.userData.llama = lb;
        b.position.x = s * 0.86;
        cohete.add(b); propulsores.push(b);
    });

    const etapa2 = new THREE.Group();
    const c2 = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 24)), blanco); c2.position.y = 6.6; etapa2.add(c2);
    const b2 = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.51, 0.51, 0.25, 24)), negro); b2.position.y = 7.5; etapa2.add(b2);
    etapa2.add(tobera(0.3, 5.25));
    const llama2 = llama(0.34, 3, 4.8); etapa2.add(llama2);
    cohete.add(etapa2);

    const nave = new THREE.Group();
    const cn = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.3, 0.34, 0.9, 20)), blanco); cn.position.y = 8.3; nave.add(cn);
    const pn = new THREE.Mesh(tr(new THREE.ConeGeometry(0.3, 0.6, 20)), rojoN); pn.position.y = 9.05; nave.add(pn);
    for (let i = 0; i < 3; i++) {
        const al = new THREE.Mesh(tr(new THREE.BoxGeometry(0.03, 0.3, 0.22)), rojoN);
        const a = (i / 3) * Math.PI * 2; al.position.set(Math.cos(a) * 0.36, 7.95, Math.sin(a) * 0.36); al.rotation.y = -a; nave.add(al);
    }
    nave.add(tobera(0.2, 7.75));
    const llamaN = llama(0.2, 1.6, 7.5); nave.add(llamaN);
    cohete.add(nave);

    const cofias = [];
    [0, Math.PI].forEach((t0, i) => {
        const h = new THREE.Group();
        const cil = new THREE.Mesh(tr(new THREE.CylinderGeometry(0.56, 0.56, 1.7, 24, 1, false, t0, Math.PI)), blanco); cil.position.y = 8.65; h.add(cil);
        const con = new THREE.Mesh(tr(new THREE.ConeGeometry(0.56, 1.3, 24, 1, false, t0, Math.PI)), blanco); con.position.y = 10.15; h.add(con);
        const tapa = new THREE.Mesh(tr(new THREE.PlaneGeometry(1.12, 1.7)), tr(new THREE.MeshStandardMaterial({ color: 0xdddddd, side: THREE.DoubleSide }))); tapa.position.y = 8.65; tapa.rotation.y = t0 + Math.PI / 2; h.add(tapa);
        h.userData.lado = i === 0 ? 1 : -1;
        cohete.add(h); cofias.push(h);
    });

    // ── Humo y vapor
    const texHumo = tr(texturaHumo());
    const N_HUMO = 320;
    const humo = [];
    for (let i = 0; i < N_HUMO; i++) {
        const s = new THREE.Sprite(tr(new THREE.SpriteMaterial({ map: texHumo, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })));
        s.visible = false; scene.add(s);
        humo.push({ s, vel: new THREE.Vector3(), vida: 0, max: 1, t0: 1, t1: 2, caliente: false });
    }
    let iHumo = 0;
    const emitir = (pos, vel, max, t0, t1, caliente) => {
        const h = humo[iHumo]; iHumo = (iHumo + 1) % N_HUMO;
        h.s.position.copy(pos); h.vel.copy(vel); h.vida = 0; h.max = max; h.t0 = t0; h.t1 = t1; h.caliente = caliente;
        h.s.visible = true;
    };

    // ── Estrellas
    const nE = 1800, posE = new Float32Array(nE * 3);
    for (let i = 0; i < nE; i++) {
        const v = new THREE.Vector3().randomDirection().multiplyScalar(12000);
        if (v.y < -2000) v.y = -v.y;
        posE.set([v.x, v.y, v.z], i * 3);
    }
    const geoE = tr(new THREE.BufferGeometry()); geoE.setAttribute('position', new THREE.BufferAttribute(posE, 3));
    const matE = tr(new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    const estrellas = new THREE.Points(geoE, matE);
    scene.add(estrellas);

    // ── Sonido (opcional): pitidos de la cuenta atrás y rugido de los motores
    let audio = null;
    try {
        const a = sonidoActivo() && window.gameAudioCtx;
        if (a) {
            if (a.state === 'suspended') a.resume();
            const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
            const d = buf.getChannelData(0); let ult = 0;
            for (let i = 0; i < d.length; i++) { const b = Math.random() * 2 - 1; ult = (ult + 0.02 * b) / 1.02; d[i] = ult * 3.5; }
            const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
            const filtro = a.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 500;
            const gan = a.createGain(); gan.gain.value = 0;
            src.connect(filtro); filtro.connect(gan); gan.connect(a.destination); src.start();
            audio = { a, src, gan };
        }
    } catch { audio = null; }
    const pitido = (f) => {
        if (!audio) return;
        try {
            const { a } = audio; const o = a.createOscillator(), g = a.createGain();
            o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.12, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.18);
            o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.2);
        } catch { /* nada */ }
    };

    // ── Estado del vuelo
    const libres = []; // piezas soltadas: { obj, vel, giro }
    const soltadas = new Set();
    const velCohete = new THREE.Vector3();
    const dir = new THREE.Vector3(0, 1, 0);
    let inicio = performance.now(), ultimo = inicio, raf = 0, ultEstado = 0, ultSeg = null, terminado = false;
    const v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), q = new THREE.Quaternion();
    const camSuelo = new THREE.Vector3(12, 3, 19), camSuelo2 = new THREE.Vector3(10, 2.4, 16);
    const offVuelo = new THREE.Vector3();

    function soltar(obj, impulsoLocal, giro) {
        scene.attach(obj);
        const imp = impulsoLocal.clone().applyQuaternion(cohete.quaternion);
        libres.push({ obj, vel: velCohete.clone().add(imp), giro });
    }
    function separar(id) {
        if (soltadas.has(id)) return;
        soltadas.add(id);
        if (id === 'propulsores') propulsores.forEach((b, i) => { b.userData.llama.visible = false; soltar(b, new THREE.Vector3(i ? 3 : -3, 0.5, 0), new THREE.Vector3(0, 0, i ? -0.9 : 0.9)); });
        if (id === 'etapa1') { llama1.visible = false; soltar(etapa1, new THREE.Vector3(0, -2.5, 0), new THREE.Vector3(0.35, 0, 0.2)); }
        if (id === 'cofia') cofias.forEach(h => soltar(h, new THREE.Vector3(h.userData.lado * 2.6, 0.5, 0), new THREE.Vector3(0, 0, -h.userData.lado * 1.4)));
        if (id === 'etapa2') { llama2.visible = false; soltar(etapa2, new THREE.Vector3(0, -2, 0), new THREE.Vector3(0.3, 0, -0.25)); }
    }

    function frame() {
        raf = requestAnimationFrame(frame);
        const ahora = performance.now();
        const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
        const T = (ahora - inicio) / 1000 - CUENTA;

        // pitidos de la cuenta atrás
        if (T < 0) { const s = Math.ceil(-T); if (s !== ultSeg) { ultSeg = s; pitido(s <= 3 ? 1320 : 880); } }

        // brazo de acceso
        brazo.rotation.y = -Math.PI * 0.55 * suave(-5, -3.5, T);

        // motores
        const enc1 = T >= IGNICION;
        llama1.visible = enc1 && !soltadas.has('etapa1');
        propulsores.forEach(b => { if (!soltadas.has('propulsores')) b.userData.llama.visible = T >= IGNICION + 1; });
        llama2.visible = T >= SEP.etapa1 + 0.6 && !soltadas.has('etapa2');
        llamaN.visible = T >= SEP.etapa2 + 0.6;
        const alt = cohete.position.y;
        const aire = 1 - suave(40, 330, alt);
        [llama1, llama2, llamaN, ...propulsores.map(b => b.userData.llama)].forEach(l => {
            if (!l.visible) return;
            const k = (T < 0 ? 0.4 + 0.6 * suave(IGNICION, 0, T) : 1) * (0.85 + Math.random() * 0.3);
            l.scale.set(1 + (1 - aire) * 0.8, k * (1 + (1 - aire) * 0.6), 1 + (1 - aire) * 0.8); // en el vacío la llama se abre
        });

        // movimiento
        if (T > 0) {
            const tv = T;
            const a = 0.6 + 0.12 * tv - (tv > SEP.etapa1 && tv < SEP.etapa1 + 0.6 ? 0.8 : 0);
            const pitch = THREE.MathUtils.degToRad(40) * suave(3, FIN, tv);
            dir.set(Math.sin(pitch), Math.cos(pitch), 0);
            const vel = velCohete.length() + a * dt;
            velCohete.copy(dir).multiplyScalar(vel);
            cohete.position.addScaledVector(velCohete, dt);
            cohete.rotation.z = -pitch;
        }
        Object.entries(SEP).forEach(([id, t]) => { if (T >= t) separar(id); });

        // piezas sueltas: caen con la gravedad y el rozamiento, girando
        for (const p of libres) {
            p.vel.y -= 9 * dt;
            p.vel.multiplyScalar(1 - 0.12 * dt);
            p.obj.position.addScaledVector(p.vel, dt);
            p.obj.rotation.x += p.giro.x * dt; p.obj.rotation.y += p.giro.y * dt; p.obj.rotation.z += p.giro.z * dt;
        }

        // humo: en la plataforma se expande por el suelo; arriba deja una estela fina
        const toberas = [];
        if (llama1.visible) toberas.push([etapa1, -0.8, 0.5]);
        if (llama2.visible) toberas.push([etapa2, 4.8, 0.3]);
        propulsores.forEach(b => { if (b.userData.llama.visible) toberas.push([b, -0.5, 0.3]); });
        const tasa = alt < 30 ? 5 : alt < 200 ? 2 : 1;
        for (const [obj, y, r] of toberas) {
            for (let k = 0; k < tasa; k++) {
                obj.localToWorld(v3.set((Math.random() - 0.5) * r, y - 1.5, (Math.random() - 0.5) * r));
                if (alt < 30 && T < 6) {
                    const ang = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 8;
                    v4.set(Math.cos(ang) * sp, 0.5 + Math.random() * 2, Math.sin(ang) * sp);
                    v3.y = Math.max(0.8, v3.y);
                    emitir(v3, v4, 3 + Math.random() * 3, 1.5, 6 + Math.random() * 4, false);
                } else if (aire > 0.05) {
                    v4.set((Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5); // la estela se queda atrás
                    emitir(v3, v4, 4 + Math.random() * 2, 0.8, 3.5 * (1 + alt / 100) * aire + 1, true);
                }
            }
        }
        if (T > -CUENTA + 0.5 && T < 0) { // vapor de oxígeno líquido
            cohete.localToWorld(v3.set(0.55, 3 + Math.random() * 1.5, 0));
            emitir(v3, v4.set(0.8 + Math.random(), -0.2, (Math.random() - 0.5)), 2.5, 0.4, 2.2, false);
        }
        for (const h of humo) {
            if (!h.s.visible) continue;
            h.vida += dt;
            if (h.vida > h.max) { h.s.visible = false; continue; }
            const k = h.vida / h.max;
            h.vel.multiplyScalar(1 - 1.4 * dt);
            if (h.s.position.y < 0.8) { h.vel.y = Math.abs(h.vel.y) * 0.2; h.s.position.y = 0.8; }
            h.s.position.addScaledVector(h.vel, dt);
            h.s.scale.setScalar(h.t0 + (h.t1 - h.t0) * Math.sqrt(k));
            h.s.material.opacity = (k < 0.1 ? k / 0.1 : 1 - k) * 0.75;
            h.s.material.color.setHex(h.caliente && k < 0.15 ? 0xffc890 : 0xe8e8e8);
        }

        // cielo, niebla, atmósfera y estrellas según la altitud
        const kc = suave(0, 290, alt);
        scene.background.copy(CIELO).lerp(ESPACIO, Math.pow(kc, 0.8));
        scene.fog.color.copy(scene.background);
        scene.fog.density = 0.0025 * Math.pow(1 - kc, 2) + 0.00001;
        matE.opacity = suave(0.45, 1, kc);
        atm.material.opacity = 0.45 * suave(0.3, 1, kc);
        const kSuelo = 1 - suave(60, 200, alt);
        matSuelo.opacity = kSuelo; mar.material.opacity = kSuelo;
        base.visible = kSuelo > 0.01;
        estrellas.position.copy(camera.position);

        // cámara
        const mira = v3.copy(cohete.position).addScaledVector(dir, 5);
        if (T < 4) {
            const temblor = T > IGNICION ? 0.06 * (1 - suave(2, 4, T)) : 0;
            camera.position.copy(camSuelo).lerp(camSuelo2, suave(-CUENTA, 0, T));
            camera.position.x += (Math.random() - 0.5) * temblor; camera.position.y += (Math.random() - 0.5) * temblor;
            camera.lookAt(T < 0 ? new THREE.Vector3(0, 5.5, 0) : mira);
        } else {
            // sigue al cohete sin retraso (si no, al acelerar se queda atrás); el desplazamiento cambia con suavidad
            const lejos = suave(SEP.etapa2 - 3, FIN - 1, T);
            offVuelo.set(8 + 8 * lejos, -2 + 13 * lejos, 11 + 9 * lejos);
            const deseo = v4.copy(cohete.position).add(offVuelo);
            const k = suave(4, 6.5, T);
            camera.position.copy(camSuelo2).lerp(deseo, k);
            q.copy(camera.quaternion);
            camera.lookAt(mira);
            if (T < 6.5) { const qObj = camera.quaternion.clone(); camera.quaternion.copy(q).slerp(qObj, 0.25); }
        }

        // rugido: más fuerte al despegar, se apaga al quedarse sin aire
        if (audio) {
            const vol = T < IGNICION ? 0 : 0.5 * Math.min(1, (T - IGNICION) / 1.5) * aire;
            audio.gan.gain.setTargetAtTime(vol, audio.a.currentTime, 0.1);
        }

        renderer.render(scene, camera);

        if (ahora - ultEstado > 100) {
            ultEstado = ahora;
            onEstado?.({ T, alt: interp(TABLA.alt, T), vel: interp(TABLA.vel, T), real: T < 0 ? T : interp(TABLA.real, T), soltadas: [...soltadas] });
        }
        if (T >= FIN && !terminado) { terminado = true; onFin?.(); }
    }

    const ro = new ResizeObserver(() => {
        const w = contenedor.clientWidth || 1, h = contenedor.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    });
    ro.observe(contenedor);
    camera.position.copy(camSuelo);
    frame();

    return {
        destruir() {
            cancelAnimationFrame(raf);
            ro.disconnect();
            if (audio) { try { audio.gan.gain.value = 0; audio.src.stop(); audio.gan.disconnect(); } catch { /* nada */ } }
            recursos.forEach(r => r.dispose?.());
            humo.forEach(h => h.s.material.dispose());
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}
