// Misión Sistema Solar — escena three.js (sin React).
// Modos: 'viaje' (la nave va de la Tierra al destino) · 'base' (el laboratorio se va construyendo)
//        · 'ficha' (vista del planeta con la nave en órbita y el laboratorio terminado).
// Reutiliza los materiales del simulador del Sistema Solar (texturas + borde Fresnel).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { materialPlaneta, anilloSaturno, fondoViaLactea } from '../Simuladores física/sistemaSolarVisual';
import { TEX_TIERRA, irradiancia } from './destinos';
import moonUrl from '../assets/solar/moon.jpg';

const ESC_LAB = 0.5; // tamaño de la base sobre la superficie
const R = 3; // radio del destino en la escena (no es a escala: la escala real está en la ficha)
const LUNAS = {
    Calisto: { color: 0x9a8c78 },
    'Titán': { color: 0xe0a050, bruma: 0xe8a040 },
    'Tritón': { color: 0xf2ddd6 },
};

function nave(track) {
    const g = new THREE.Group();
    const blanco = track(new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.4, metalness: 0.3 }));
    const rojo = track(new THREE.MeshStandardMaterial({ color: 0xe53935, roughness: 0.5 }));
    const cuerpo = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.8, 16)), blanco);
    const punta = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.36, 16)), rojo);
    punta.position.y = 0.58;
    g.add(cuerpo, punta);
    for (let i = 0; i < 3; i++) {
        const aleta = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.26, 0.2)), rojo);
        const a = (i / 3) * Math.PI * 2;
        aleta.position.set(Math.cos(a) * 0.2, -0.32, Math.sin(a) * 0.2);
        aleta.rotation.y = -a;
        g.add(aleta);
    }
    const llama = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.5, 12)),
        track(new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })));
    llama.rotation.x = Math.PI; llama.position.y = -0.66;
    g.add(llama);
    g.userData.llama = llama;
    // la geometría apunta a +Y; un contenedor la gira para que la nave mire hacia +Z (lookAt)
    const cont = new THREE.Group(); g.rotation.x = Math.PI / 2; cont.add(g);
    cont.userData.llama = llama;
    return cont;
}

/** Laboratorio por piezas: cada pieza aparece cuando el progreso llega a su turno. */
function laboratorio(tipo, solar, track) {
    const g = new THREE.Group();
    const piezas = [];
    const blanco = track(new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5, metalness: 0.2 }));
    const metal = track(new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.4, metalness: 0.7 }));
    const panel = track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.3, metalness: 0.6, emissive: 0x0a1540 }));
    const verde = track(new THREE.MeshStandardMaterial({ color: 0x8ef0a0, roughness: 0.2, transparent: true, opacity: 0.75, emissive: 0x2a8a3a, emissiveIntensity: 0.6 }));
    const rtg = track(new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.5, emissive: 0xff5a00, emissiveIntensity: 0.35 }));
    const add = (m) => { m.visible = false; m.userData.escala = m.scale.clone(); g.add(m); piezas.push(m); return m; };
    const energia = (x, z) => {
        if (solar) {
            const p = new THREE.Group();
            const placa = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.03, 0.5)), panel);
            placa.position.y = 0.35; placa.rotation.x = -0.5;
            const pata = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6)), metal); pata.position.y = 0.17;
            p.add(placa, pata); p.position.set(x, 0, z); return p;
        }
        const p = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 12)), rtg);
        p.position.set(x, 0.22, z); return p;
    };
    if (tipo === 'superficie' || tipo === 'luna') {
        const cupula = (r, x, z, mat = blanco) => { const m = new THREE.Mesh(track(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mat); m.position.set(x, 0, z); m.scale.y = 0.7; return m; };
        // plataforma de regolito compactado (siempre visible): asienta la base sobre la superficie curva
        // casquete esférico con la misma curvatura que el astro (en coordenadas de la base, su radio es R / ESC_LAB)
        const rs = R / ESC_LAB;
        const suelo = new THREE.Mesh(track(new THREE.SphereGeometry(rs + 0.03, 48, 6, 0, Math.PI * 2, 0, Math.asin(2.1 / rs))), track(new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 1 })));
        suelo.position.y = -rs; g.add(suelo);
        add(cupula(0.55, 0, 0));
        const tubo1 = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 10)), metal); tubo1.rotation.z = Math.PI / 2; tubo1.position.set(0.85, 0.08, 0); add(tubo1);
        add(cupula(0.4, 1.5, 0));
        add(cupula(0.42, -0.5, 1.0, verde)); // invernadero
        add(energia(-1.3, -0.4)); add(energia(-1.3, 0.4)); add(energia(0.9, -1.0));
        const antena = new THREE.Group();
        const mastil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6)), metal); mastil.position.y = 0.45;
        const plato = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3)), blanco); plato.position.y = 0.9; plato.rotation.x = Math.PI * 0.7;
        antena.add(mastil, plato); antena.position.set(0.3, 0.3, -0.7); add(antena);
    } else if (tipo === 'flotante') {
        const globo = new THREE.Mesh(track(new THREE.SphereGeometry(1, 32, 16)), blanco); globo.scale.set(1.6, 0.7, 0.7); globo.position.y = 0.9; add(globo);
        const gondola = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.3, 0.4)), metal); gondola.position.y = 0; add(gondola);
        const inv = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.26, 0.36)), verde); inv.position.set(0.85, 0, 0); add(inv);
        const p1 = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.02, 0.5)), panel); p1.position.set(0, 1.55, 0); add(p1);
        const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6)), metal); cable.position.y = 0.4; add(cable);
    } else { // orbital
        const toro = new THREE.Mesh(track(new THREE.TorusGeometry(0.9, 0.12, 12, 40)), blanco); add(toro);
        const eje = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 12)), metal); eje.rotation.x = Math.PI / 2; add(eje);
        for (let i = 0; i < 4; i++) {
            const radio = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6)), metal);
            radio.rotation.z = (i / 4) * Math.PI; radio.position.set(0, 0, 0); add(radio);
        }
        const inv = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 16, 12)), verde); inv.position.z = 0.75; add(inv);
        add(energia(0, -0.9));
        const ant = new THREE.Mesh(track(new THREE.ConeGeometry(0.2, 0.25, 16, 1, true)), blanco); ant.position.z = -0.8; ant.rotation.x = -Math.PI / 2; add(ant);
    }
    g.userData.piezas = piezas;
    return g;
}

export function crearEscena(contenedor) {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', touchAction: 'none' });
    contenedor.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000);
    const loader = new THREE.TextureLoader();
    const recursos = [];
    const track = (x) => { recursos.push(x); return x; };
    const fijos = [];
    const trackFijo = (x) => { fijos.push(x); return x; };
    fondoViaLactea(scene, loader, trackFijo, 0.45);
    scene.add(new THREE.AmbientLight(0xffffff, 0.22));
    const sol = new THREE.DirectionalLight(0xffffff, 2.8);
    sol.position.set(-30, 10, 18);
    scene.add(sol);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false;
    controls.minDistance = 3; controls.maxDistance = 60;

    const raiz = new THREE.Group();
    scene.add(raiz);
    const st = { destino: null, modo: 'viaje', progreso: 0, t0: performance.now(), objs: null };

    function limpiar() {
        while (raiz.children.length) raiz.remove(raiz.children[0]);
        recursos.forEach(r => r.dispose?.());
        recursos.length = 0;
    }

    function construir(d) {
        limpiar();
        const o = {};
        // destino
        o.planeta = new THREE.Mesh(track(new THREE.SphereGeometry(R, 64, 32)), materialPlaneta(d, loader, track));
        o.pivote = new THREE.Group();
        o.pivote.add(o.planeta);
        if (d.anillos) { const ring = anilloSaturno(R, loader, track); o.pivote.add(ring); }
        o.pivote.rotation.z = THREE.MathUtils.degToRad(d.id === 'Urano' ? 60 : 18);
        raiz.add(o.pivote);
        // Tierra (origen del viaje)
        o.tierra = new THREE.Mesh(track(new THREE.SphereGeometry(1.1, 48, 24)), materialPlaneta({ id: 'Tierra', tex: TEX_TIERRA, color: '#4f94d4' }, loader, track));
        raiz.add(o.tierra);
        // luna del laboratorio (Calisto, Titán, Tritón)
        const tipoLab = d.laboratorio.lab;
        if (tipoLab === 'luna' && d.luna) {
            const cfg = LUNAS[d.luna] || { color: 0xcccccc };
            const t = track(loader.load(moonUrl)); t.colorSpace = THREE.SRGBColorSpace;
            o.luna = new THREE.Mesh(track(new THREE.SphereGeometry(R, 64, 32)), track(new THREE.MeshStandardMaterial({ map: t, color: cfg.color, roughness: 1 })));
            if (cfg.bruma) {
                const b = new THREE.Mesh(track(new THREE.SphereGeometry(R * 1.04, 48, 24)), track(new THREE.MeshStandardMaterial({ color: cfg.bruma, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false })));
                o.luna.add(b);
            }
            raiz.add(o.luna);
        }
        // laboratorio
        o.lab = laboratorio(tipoLab, irradiancia(d) > 300, track);
        raiz.add(o.lab);
        // nave
        o.nave = nave(track);
        raiz.add(o.nave);
        st.objs = o;
        colocar();
    }

    // Sitúa cada objeto según el modo
    function colocar() {
        const o = st.objs, d = st.destino;
        if (!o) return;
        const tipoLab = d.laboratorio.lab;
        o.tierra.visible = st.modo === 'viaje';
        o.lab.visible = st.modo !== 'viaje';
        if (o.luna) o.luna.visible = st.modo !== 'viaje';
        o.pivote.position.set(0, 0, 0); o.pivote.scale.setScalar(1);
        o.lab.position.set(0, 0, 0); o.lab.quaternion.identity(); o.lab.scale.setScalar(1);
        if (st.modo === 'viaje') {
            o.pivote.position.set(7, 0, 0);
            o.tierra.position.set(-13, -1.5, -4);
            camera.position.set(-3, 7, 23);
            controls.target.set(-3, 0, -1);
        } else if (st.modo === 'base') {
            if (tipoLab === 'luna' && o.luna) {
                o.luna.position.set(0, 0, 0);
                o.luna.scale.setScalar(1);
                o.pivote.position.set(-6, 3, -30); o.pivote.scale.setScalar(2.6);
                ponerEnSuperficie(o.lab, o.luna.position, new THREE.Vector3(0, 1, 0.45), 1, ESC_LAB);
                camera.position.copy(o.lab.position).add(new THREE.Vector3(0.8, 0.9, 2.0));
                controls.target.set(-0.6, 2.9, -2.5); // el planeta se ve en el cielo, detrás de la base
            } else if (tipoLab === 'superficie') {
                const n = new THREE.Vector3(0, 1, 0.45).normalize();
                ponerEnSuperficie(o.lab, o.pivote.position, n, 1, ESC_LAB);
                camera.position.copy(o.lab.position).addScaledVector(n, 0.9).add(new THREE.Vector3(0.8, 0, 1.5));
                controls.target.copy(o.lab.position).addScaledVector(n, 0.15);
            } else if (tipoLab === 'flotante') {
                o.lab.position.set(0, R + 0.75, 1.2); o.lab.scale.setScalar(0.45);
                camera.position.set(1.7, R + 1.5, 4.2);
                controls.target.set(0, R + 0.5, 1.0);
            } else {
                o.lab.position.set(R + 2.2, 0.6, 0);
                camera.position.set(7, 3, 9);
                controls.target.set(2, 0, 0);
            }
        } else { // ficha
            if (o.luna) {
                o.luna.position.set(6.5, 1.2, -2); o.luna.scale.setScalar(0.32);
                ponerEnSuperficie(o.lab, o.luna.position, new THREE.Vector3(0, 1, 0.45), 0.32, 0.32 * ESC_LAB);
            } else if (tipoLab === 'superficie') {
                o.lab.visible = false;
            } else if (tipoLab === 'flotante') {
                o.lab.position.set(0, R + 0.6, 1.2); o.lab.scale.setScalar(0.35);
            } else {
                o.lab.scale.setScalar(0.5);
            }
            camera.position.set(0, 3, 13);
            controls.target.set(0, 0, 0);
        }
        controls.update();
    }

    function ponerEnSuperficie(obj, centro, dir, escCuerpo = 1, escObj = escCuerpo) {
        const n = dir.clone().normalize();
        obj.position.copy(centro).addScaledVector(n, (R - 0.02) * escCuerpo);
        obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
        obj.scale.setScalar(escObj);
    }

    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();
    function bezier(t, a, b, c, out) {
        const u = 1 - t;
        return out.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(b, 2 * u * t).addScaledVector(c, t * t);
    }

    let raf = 0, ultimo = performance.now();
    function frame() {
        raf = requestAnimationFrame(frame);
        const ahora = performance.now();
        const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
        const t = (ahora - st.t0) / 1000;
        const o = st.objs, d = st.destino;
        if (o && d) {
            const quieto = st.modo === 'base' && (d.laboratorio.lab === 'superficie');
            const vel = d.diaSolarH < 30 ? 0.25 : 0.05;
            if (!quieto) o.planeta.rotation.y += dt * vel * (d.retro ? -1 : 1);
            o.tierra.rotation.y += dt * 0.3;
            if (o.luna && st.modo === 'ficha') o.luna.rotation.y += dt * 0.1;
            // nave
            const llama = o.nave.userData.llama;
            if (st.modo === 'viaje') {
                const p = Math.min(1, t / 8);
                const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
                const a = tmpA.set(o.tierra.position.x + 1.4, o.tierra.position.y + 0.4, o.tierra.position.z);
                const c = tmpC.set(o.pivote.position.x - R - 1.2, 0.6, 1.5);
                const b = tmpB.set((a.x + c.x) / 2, 5, 3);
                if (p < 1) {
                    bezier(ease, a, b, c, o.nave.position);
                    const sig = bezier(Math.min(1, ease + 0.01), a, b, c, new THREE.Vector3());
                    o.nave.lookAt(sig);
                    llama.visible = true; llama.scale.setScalar(0.8 + Math.random() * 0.4);
                } else orbitar(o, o.pivote.position, R + 1.2, t - 8);
                o.nave.scale.setScalar(1);
            } else if (st.modo === 'base') {
                const d0 = d.laboratorio.lab;
                if (d0 === 'orbital') {
                    const ang = t * 0.25;
                    o.lab.position.set(Math.cos(ang) * (R + 2.2), 0.6, Math.sin(ang) * (R + 2.2) * -1);
                    o.lab.rotation.set(0.3, ang, 0);
                    controls.target.lerp(o.lab.position, 0.05);
                    o.nave.visible = false;
                } else if (d0 === 'flotante') {
                    o.lab.position.y = R + 0.75 + Math.sin(t * 1.2) * 0.06;
                    o.lab.rotation.y = Math.sin(t * 0.3) * 0.3;
                    o.nave.visible = false;
                } else {
                    // la nave aparcada en órbita alta
                    orbitar(o, o.luna ? o.luna.position : o.pivote.position, R + 2.5, t);
                    o.nave.scale.setScalar(0.7);
                }
            } else {
                o.nave.visible = true;
                orbitar(o, o.pivote.position, R + 1.6, t);
                o.nave.scale.setScalar(0.8);
                if (d.laboratorio.lab === 'orbital') {
                    const ang = t * 0.2 + Math.PI;
                    o.lab.position.set(Math.cos(ang) * (R + 2.4), 0.3, Math.sin(ang) * (R + 2.4));
                    o.lab.rotation.set(0.3, ang, 0);
                }
            }
            // piezas del laboratorio según el progreso
            const pz = o.lab.userData.piezas;
            const n = st.modo === 'ficha' ? pz.length : Math.round(st.progreso * pz.length);
            pz.forEach((m, i) => {
                const debe = i < n;
                if (debe && !m.visible) { m.visible = true; m.userData.aparece = 0; }
                if (!debe) m.visible = false;
                if (m.visible && m.userData.aparece != null && m.userData.aparece < 1) {
                    m.userData.aparece = Math.min(1, m.userData.aparece + dt * 2.5);
                    const k = 1 - Math.pow(1 - m.userData.aparece, 3);
                    m.scale.copy(m.userData.escala).multiplyScalar(Math.max(0.01, k));
                }
            });
        }
        controls.update();
        renderer.render(scene, camera);
    }

    function orbitar(o, centro, radio, t) {
        const ang = t * 0.5;
        o.nave.visible = true;
        o.nave.position.set(centro.x + Math.cos(ang) * radio, centro.y + Math.sin(ang * 0.7) * 0.4, centro.z + Math.sin(ang) * radio);
        const sig = new THREE.Vector3(centro.x + Math.cos(ang + 0.05) * radio, o.nave.position.y, centro.z + Math.sin(ang + 0.05) * radio);
        o.nave.lookAt(sig);
        o.nave.userData.llama.visible = false;
    }

    const ro = new ResizeObserver(() => {
        const w = contenedor.clientWidth || 1, h = contenedor.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    });
    ro.observe(contenedor);
    frame();

    return {
        setDestino(d) { if (st.destino?.id === d.id) return; st.destino = d; st.t0 = performance.now(); construir(d); },
        setModo(m) { if (st.modo === m) return; st.modo = m; st.t0 = performance.now(); colocar(); },
        setProgreso(k) { st.progreso = Math.max(0, Math.min(1, k)); },
        reiniciarViaje() { st.t0 = performance.now(); },
        destruir() {
            cancelAnimationFrame(raf);
            ro.disconnect();
            controls.dispose();
            limpiar();
            fijos.forEach(r => r.dispose?.());
            renderer.dispose();
            renderer.domElement.remove();
        },
    };
}
