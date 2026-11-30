// Tablero 3D de Menseki (volúmenes): prismas con three.js que se pueden girar,
// separar las piezas, etiquetas HTML (CSS2D) nítidas en la PDI y lápiz encima.
// Las etiquetas de las piezas que quedan detrás se atenúan (raycast cada fotograma).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { CapaDibujo, COLORES_LAPIZ, btnHerr } from '../MensekiBoard';
import { caraVisible, separacionCota, DIR_VISTA as DV } from './motor3d';

const PALETA = ['#bfdbfe', '#bbf7d0', '#c7d2fe', '#fbcfe8', '#a5f3fc', '#ddd6fe', '#fecaca', '#d9f99d'];
const AMBAR = '#fcd34d', VERDE = '#86efac';
const DIR_VISTA = new THREE.Vector3(...DV);

const pill = (html, estilo = {}) => {
    const el = document.createElement('div');
    el.innerHTML = html;
    Object.assign(el.style, {
        fontFamily: "'Segoe UI', system-ui, sans-serif", fontWeight: '900', whiteSpace: 'nowrap',
        borderRadius: '999px', padding: '3px 10px', fontSize: '15px', lineHeight: '1.2',
        background: 'rgba(255,255,255,0.94)', border: '2px solid #475569', color: '#1f2937',
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)', pointerEvents: 'none', transition: 'opacity .15s',
        ...estilo,
    });
    return el;
};

function construirEscena(reto, revelado, separar) {
    const grupo = new THREE.Group();
    const cajas = reto.cajas;
    const max = { x: Math.max(...cajas.map(c => c.x + c.w)), y: Math.max(...cajas.map(c => c.y + c.h)), z: Math.max(...cajas.map(c => c.z + c.d)) };
    const centro = new THREE.Vector3(max.x / 2, max.y / 2, max.z / 2);
    const mallas = [];
    const etiquetas = []; // { obj, malla }

    cajas.forEach((c, i) => {
        const inc = c.vol === '?';
        const color = inc ? (revelado ? VERDE : AMBAR) : PALETA[i % PALETA.length];
        const g = new THREE.BoxGeometry(c.w - 0.04, c.h - 0.04, c.d - 0.04);
        const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
        const malla = new THREE.Mesh(g, m);
        const cc = new THREE.Vector3(c.x + c.w / 2, c.y + c.h / 2, c.z + c.d / 2);
        const desp = cc.clone().sub(centro).multiplyScalar(separar * 0.9);
        malla.position.copy(cc).add(desp).sub(centro);
        const bordes = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: inc ? '#b45309' : '#111827' }));
        malla.add(bordes);
        grupo.add(malla);
        mallas.push(malla);

        // etiqueta en la cara visible (delante, arriba o derecha); si está tapada, en el centro
        const cara = caraVisible(cajas, c);
        if (!cara && separar < 0.1) return; // pieza oculta: su letra solo se ve al separar
        const pos = new THREE.Vector3(0, 0, 0);
        if (cara === 'z') pos.z = c.d / 2 + 0.02;
        else if (cara === 'y') pos.y = c.h / 2 + 0.02;
        else if (cara === 'x') pos.x = c.w / 2 + 0.02;
        let html, estilo = {};
        if (inc) {
            html = revelado ? `<span style="color:#94a3b8;font-size:12px">${c.id}</span> ${reto.solucion} cm³` : '?';
            estilo = revelado
                ? { borderColor: '#16a34a', color: '#15803d', background: 'rgba(220,252,231,0.96)' }
                : { borderColor: '#d97706', color: '#d97706', background: 'rgba(254,243,199,0.96)', fontSize: '28px', padding: '0 14px' };
        } else if (typeof c.vol === 'number') {
            html = `<span style="color:#94a3b8;font-size:12px">${c.id}</span> ${c.vol} cm³`;
        } else {
            html = c.id;
            estilo = { color: '#94a3b8', borderColor: '#cbd5e1', fontSize: '13px', padding: '1px 8px' };
        }
        const et = new CSS2DObject(pill(html, estilo));
        et.position.copy(pos);
        malla.add(et);
        etiquetas.push({ obj: et, malla });
    });

    // Cotas: sobre el bloque sin separar, hacia fuera (se ocultan con las piezas separadas)
    for (const ct of separar > 0.1 ? [] : (reto.cotas || [])) {
        const inc = ct.valor === '?';
        const color = inc ? (revelado ? '#16a34a' : '#d97706') : '#475569';
        const a = new THREE.Vector3(...ct.desde), b = new THREE.Vector3(...ct.hasta);
        const off = new THREE.Vector3(...separacionCota(ct, max)).multiplyScalar(0.6);
        const mat = new THREE.LineBasicMaterial({ color });
        const linea = (p1, p2, m = mat) => grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1.clone().sub(centro), p2.clone().sub(centro)]), m));
        const a2 = a.clone().add(off), b2 = b.clone().add(off);
        linea(a2, b2);
        const ext = new THREE.LineDashedMaterial({ color, dashSize: 0.1, gapSize: 0.07 });
        const l1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a.clone().sub(centro), a2.clone().add(off.clone().multiplyScalar(0.25)).sub(centro)]), ext);
        const l2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([b.clone().sub(centro), b2.clone().add(off.clone().multiplyScalar(0.25)).sub(centro)]), ext);
        l1.computeLineDistances(); l2.computeLineDistances();
        grupo.add(l1, l2);
        // topes
        const t = off.clone().normalize().multiplyScalar(0.16);
        linea(a2.clone().sub(t), a2.clone().add(t));
        linea(b2.clone().sub(t), b2.clone().add(t));
        const txt = inc ? (revelado ? `${reto.solucion} cm` : '?') : `${ct.valor} cm`;
        const et = new CSS2DObject(pill(txt, inc
            ? (revelado ? { borderColor: '#16a34a', color: '#15803d', background: 'rgba(220,252,231,0.96)' } : { borderColor: '#d97706', color: '#d97706', background: 'rgba(254,243,199,0.96)', fontSize: '20px' })
            : { fontSize: '14px' }));
        et.position.copy(a2.clone().add(b2).multiplyScalar(0.5).add(off.clone().multiplyScalar(0.35)).sub(centro));
        grupo.add(et);
    }
    const radio = (Math.hypot(max.x, max.y, max.z) / 2) * (1 + separar * 0.9) + 0.7;
    return { grupo, mallas, etiquetas, radio };
}

// Distancia para que quepa la figura (también a lo ancho si la pantalla es estrecha)
function distancia(camera, radio) {
    const fovV = THREE.MathUtils.degToRad(camera.fov / 2);
    const fovH = Math.atan(Math.tan(fovV) * camera.aspect);
    return radio / Math.sin(Math.min(fovV, fovH)) * 1.02;
}

export default function Menseki3DBoard({ reto, revelado = false }) {
    const contRef = useRef(null);
    const t = useRef({}); // three: renderer, labelRenderer, scene, camera, controls, escena actual
    const [error, setError] = useState('');
    const [separar, setSeparar] = useState(0);
    const [girar, setGirar] = useState(false);
    const [herramienta, setHerramienta] = useState(null);
    const [color, setColor] = useState(COLORES_LAPIZ[0]);
    const trazosRef = useRef([]);
    const [version, setVersion] = useState(0);
    const [hayTrazos, setHayTrazos] = useState(false);

    const limpiar = useCallback(() => { trazosRef.current = []; setHayTrazos(false); setVersion(v => v + 1); }, []);
    useEffect(() => { limpiar(); setSeparar(0); }, [reto?.id, limpiar]);

    // Montaje de three.js (una vez)
    useEffect(() => {
        const cont = contRef.current;
        if (!cont) return undefined;
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true });
        } catch (e) {
            setError('Tu navegador no puede mostrar gráficos 3D (WebGL).');
            return undefined;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor('#ffffff');
        cont.appendChild(renderer.domElement);
        Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', borderRadius: '14px', touchAction: 'none' });
        const labelRenderer = new CSS2DRenderer();
        Object.assign(labelRenderer.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '2' });
        cont.appendChild(labelRenderer.domElement);

        const scene = new THREE.Scene();
        scene.add(new THREE.AmbientLight('#ffffff', 1.6));
        const luz = new THREE.DirectionalLight('#ffffff', 1.4);
        luz.position.set(4, 8, 6);
        scene.add(luz);
        const luz2 = new THREE.DirectionalLight('#ffffff', 0.5);
        luz2.position.set(-5, 2, -3);
        scene.add(luz2);
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.autoRotateSpeed = 1.6;

        const ray = new THREE.Raycaster();
        const tmp = new THREE.Vector3();
        let raf = 0;
        const bucle = () => {
            raf = requestAnimationFrame(bucle);
            controls.update();
            const esc = t.current.escena;
            if (esc) {
                // atenuar etiquetas tapadas por otras piezas
                for (const { obj, malla } of esc.etiquetas) {
                    obj.getWorldPosition(tmp);
                    const dist = camera.position.distanceTo(tmp);
                    ray.set(camera.position, tmp.clone().sub(camera.position).normalize());
                    const hit = ray.intersectObjects(esc.mallas, false)[0];
                    const tapada = hit && hit.distance < dist - 0.08 && hit.object !== malla;
                    obj.element.style.opacity = tapada ? '0.22' : '1';
                }
            }
            renderer.render(scene, camera);
            labelRenderer.render(scene, camera);
        };
        const ajustar = () => {
            const r = cont.getBoundingClientRect();
            const w = Math.max(1, r.width), h = Math.max(1, r.height);
            renderer.setSize(w, h, false);
            labelRenderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        };
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(ajustar) : null;
        if (ro) ro.observe(cont); else window.addEventListener('resize', ajustar);
        t.current = { renderer, labelRenderer, scene, camera, controls };
        ajustar();
        bucle();
        return () => {
            cancelAnimationFrame(raf);
            if (ro) ro.disconnect(); else window.removeEventListener('resize', ajustar);
            controls.dispose();
            if (t.current.escena) liberar(t.current.escena, scene);
            renderer.dispose();
            renderer.domElement.remove();
            labelRenderer.domElement.remove();
            t.current = {};
        };
    }, []);

    const vistaInicial = useCallback(() => {
        const { camera, controls, escena } = t.current;
        if (!camera || !escena) return;
        camera.position.copy(DIR_VISTA).multiplyScalar(distancia(camera, escena.radio));
        controls.target.set(0, 0, 0);
        camera.lookAt(0, 0, 0);
        controls.update();
    }, []);

    // (Re)construir la escena al cambiar de reto, revelar o separar
    useEffect(() => {
        const { scene } = t.current;
        if (!scene || !reto?.cajas) return;
        const anterior = t.current.escena;
        if (anterior) liberar(anterior, scene);
        const escena = construirEscena(reto, revelado, separar);
        scene.add(escena.grupo);
        t.current.escena = escena;
        // al separar, alejar la cámara sin cambiar el giro que haya elegido el usuario
        const { camera, controls } = t.current;
        if (anterior && camera && anterior.radio !== escena.radio) {
            camera.position.sub(controls.target).setLength(distancia(camera, escena.radio)).add(controls.target);
            controls.update();
        }
    }, [reto, revelado, separar]);

    useEffect(() => { vistaInicial(); }, [reto?.id, vistaInicial]);

    useEffect(() => {
        const { controls } = t.current;
        if (!controls) return;
        controls.autoRotate = girar && !herramienta;
        controls.enabled = !herramienta;
    }, [girar, herramienta]);

    if (!reto) return null;

    return (
        <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                <button onClick={() => setHerramienta(h => (h === 'lapiz' ? null : 'lapiz'))} style={btnHerr(herramienta === 'lapiz')} title="Dibujar encima (la figura deja de girar)">✏️ Lápiz</button>
                <button onClick={() => setHerramienta(h => (h === 'goma' ? null : 'goma'))} style={btnHerr(herramienta === 'goma', '#64748b')}>🧽 Borrador</button>
                {herramienta === 'lapiz' && COLORES_LAPIZ.map(c => (
                    <button key={c} onClick={() => setColor(c)} aria-label="Color del lápiz"
                        style={{ width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer', border: color === c ? '3px solid #0f172a' : '3px solid white', boxShadow: '0 0 0 1px #cbd5e1' }} />
                ))}
                <button onClick={limpiar} disabled={!hayTrazos} style={{ ...btnHerr(false), opacity: hayTrazos ? 1 : 0.5, cursor: hayTrazos ? 'pointer' : 'default' }}>🗑️ Borrar trazos</button>
                <span style={{ width: 1, height: 28, background: '#e2e8f0' }} />
                <button onClick={() => setGirar(g => !g)} style={btnHerr(girar, '#4338ca')}>🔄 Girar solo</button>
                <button onClick={vistaInicial} style={btnHerr(false)}>🎯 Vista inicial</button>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.88rem', color: '#334155' }}>
                    🧩 Separar
                    <input type="range" min={0} max={1} step={0.05} value={separar} onChange={e => setSeparar(Number(e.target.value))} style={{ width: 110, accentColor: '#0d9488' }} />
                </label>
            </div>
            <div ref={contRef} style={{
                position: 'relative', height: 'clamp(320px, 58vh, 640px)', background: 'white', borderRadius: 16, overflow: 'hidden',
                border: herramienta ? '3px dashed #0d9488' : '3px solid #e2e8f0',
            }}>
                {error && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', color: '#b91c1c', fontWeight: 700 }}>{error}</div>}
                <div style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
                    <CapaDibujo herramienta={herramienta} color={color} trazosRef={trazosRef} version={version} onTrazo={() => setHayTrazos(true)} />
                </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic', marginTop: 6 }}>
                {separar > 0.1
                    ? 'Piezas separadas: las medidas se ven al juntarlas (Separar a 0)'
                    : 'Dibujo no a escala · Arrastra para girar la figura y usa «Separar» para ver las piezas de dentro'}
            </div>
        </div>
    );
}

function liberar(escena, scene) {
    scene.remove(escena.grupo);
    escena.grupo.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
        if (o.isCSS2DObject && o.element) o.element.remove();
    });
}
