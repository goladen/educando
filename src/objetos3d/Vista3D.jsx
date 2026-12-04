import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { crearObjeto } from './construir';

/**
 * Vista 3D del objeto. modo 'moldear': pulsar = elegir pieza (onElegir(línea | null));
 * modo 'probar': animaciones en marcha y pulsar = «al tocar». `encuadrar` (número): al cambiar, recoloca la cámara.
 */
export default function Vista3D({ modelo, modo, seleccion, onElegir, onDecir, onTamano, encuadrar = 0 }) {
    const div = useRef(null), mundo = useRef(null);
    const cbs = useRef({}); cbs.current = { onElegir, onDecir, onTamano };

    // escena (una vez)
    useEffect(() => {
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
        div.current.appendChild(renderer.domElement);
        const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9f1f6');
        const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 50);
        scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cbb5, 2.2));
        const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(1.5, 3, 2); scene.add(sol);
        const controles = new OrbitControls(camera, renderer.domElement); controles.enableDamping = true;
        const suelo = new THREE.Group(); scene.add(suelo);
        const w = { renderer, scene, camera, controles, suelo, objeto: null, modo: 'moldear' };
        mundo.current = w;
        const medir = () => { const r = div.current.getBoundingClientRect(); renderer.setSize(r.width || 1, r.height || 1, false); camera.aspect = (r.width || 1) / (r.height || 1); camera.updateProjectionMatrix(); };
        const ro = new ResizeObserver(medir); ro.observe(div.current); medir();
        // pulsar sin arrastrar
        const ray = new THREE.Raycaster(); let ini = null;
        const abajo = e => { ini = { x: e.clientX, y: e.clientY }; };
        const arriba = e => {
            if (!ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 6 || !w.objeto) return;
            const r = renderer.domElement.getBoundingClientRect();
            ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
            const h = ray.intersectObjects(w.objeto.mallas, false)[0];
            if (w.modo === 'probar') { if (h) w.objeto.tocar(); }
            else cbs.current.onElegir?.(h ? w.modelo.piezas[h.object.userData.pieza]?.linea ?? null : null);
        };
        renderer.domElement.addEventListener('pointerdown', abajo); renderer.domElement.addEventListener('pointerup', arriba);
        let antes = performance.now(), vivo = true;
        const bucle = ahora => {
            if (!vivo) return;
            const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
            if (w.modo === 'probar') w.objeto?.paso(dt);
            controles.update(); renderer.render(scene, camera);
            requestAnimationFrame(bucle);
        };
        requestAnimationFrame(bucle);
        return () => {
            vivo = false; ro.disconnect(); controles.dispose();
            renderer.domElement.removeEventListener('pointerdown', abajo); renderer.domElement.removeEventListener('pointerup', arriba);
            w.objeto?.liberar(); renderer.dispose(); renderer.domElement.remove();
        };
    }, []);

    // objeto (cada vez que cambia el código o el modo)
    useEffect(() => {
        const w = mundo.current; if (!w) return;
        if (w.objeto) { w.scene.remove(w.objeto.grupo); w.objeto.liberar(); }
        w.modo = modo; w.modelo = modelo;
        w.objeto = crearObjeto(modelo, { modo: modo === 'probar' ? 'jugar' : 'editar', alDecir: t => cbs.current.onDecir?.(t) });
        w.scene.add(w.objeto.grupo);
        cbs.current.onTamano?.(w.objeto.tamano.clone());
    }, [modelo, modo]);

    // resaltar la pieza elegida
    useEffect(() => {
        const w = mundo.current; if (!w?.objeto || modo !== 'moldear') return;
        for (const m of w.objeto.mallas) {
            const elegida = w.modelo.piezas[m.userData.pieza]?.linea === seleccion;
            if (m.material.emissive) m.material.emissive.setHex(elegida ? 0x6b3a00 : 0x000000);
            else m.material.opacity = 1;
        }
    }, [seleccion, modelo, modo]);

    // base de referencia (pupitre o suelo) y cámara
    useEffect(() => {
        const w = mundo.current; if (!w) return;
        w.suelo.children.forEach(o => { o.geometry?.dispose(); o.material?.dispose(); }); w.suelo.clear();
        const enMesa = modelo.sitio === 'mesa', lado = enMesa ? 0.7 : 2;
        const base = new THREE.Mesh(new THREE.BoxGeometry(lado, 0.03, enMesa ? 0.5 : 2), new THREE.MeshLambertMaterial({ color: enMesa ? '#d5d9a4' : '#d9cbb3' }));
        base.position.y = -0.016; w.suelo.add(base);
        const rejilla = new THREE.GridHelper(enMesa ? 0.5 : 2, enMesa ? 5 : 20, 0x8a8a6a, 0xb5b59a); rejilla.position.y = 0.001; w.suelo.add(rejilla); // cuadros de 10 cm
    }, [modelo.sitio]);
    useEffect(() => {
        const w = mundo.current; if (!w?.objeto) return;
        const t = w.objeto.tamano, alto = Math.max(t.y, 0.1), r = Math.max(t.x, t.y, t.z, 0.15);
        w.controles.target.set(0, alto / 2, 0);
        w.camera.position.set(r * 1.6, alto / 2 + r * 1.1, r * 2.4); w.controles.update();
    }, [encuadrar]); // eslint-disable-line react-hooks/exhaustive-deps

    return <div ref={div} style={{ position: 'absolute', inset: 0 }} />;
}
