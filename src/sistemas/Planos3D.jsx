// ─────────────────────────────────────────────────────────────────────────────
//  🧊 Los tres planos de un sistema 3×3 en 3D (three.js, se carga en diferido):
//  planos semitransparentes recortados a un cubo, rectas de corte dos a dos,
//  el punto solución y los ejes. Se gira con el ratón o el dedo.
//  Props: A = filas [a, b, c, d] · filas = ecuaciones en notación de MathRender
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { renderMath } from '../utils/MathRender';
import { analizar, caja, poligono, segmento } from './planosGeo.js';
import { dec } from './nucleo.js';

const COLORES = ['#2f80ed', '#eb5757', '#27ae60'];
const COLOR_RECTA = { '0-1': '#8e44ad', '0-2': '#16a085', '1-2': '#d35400' };
// (x, y, z) matemáticas → three.js con la z hacia arriba
const V = ([x, y, z]) => new THREE.Vector3(x, z, -y);

const etiqueta = (texto, color = '#1e293b', tam = 64) => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    ctx.font = `bold ${tam}px Segoe UI, sans-serif`;
    const w = Math.ceil(ctx.measureText(texto).width) + 24;
    c.width = w; c.height = tam + 24;
    const g = c.getContext('2d');
    g.font = `bold ${tam}px Segoe UI, sans-serif`;
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, w, tam + 24);
    g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(texto, 12, (tam + 24) / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    s.userData.aspecto = w / (tam + 24);
    s.renderOrder = 10;
    return s;
};

export default function Planos3D({ A, filas, alto = 420 }) {
    const caja3d = useRef(null);
    const escenaRef = useRef(null);
    const info = useMemo(() => analizar(A), [A]);
    const [ver, setVer] = useState({ p0: true, p1: true, p2: true, rectas: true, punto: true, ejes: true, girar: false });

    useEffect(() => {
        const cont = caja3d.current;
        if (!cont) return undefined;
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.touchAction = 'none';
        cont.appendChild(renderer.domElement);
        const escena = new THREE.Scene();
        escena.background = new THREE.Color('#f8fafc');
        const { c, h } = caja(info, A);
        const centro = V(c);
        const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 500);
        camara.position.copy(centro.clone().add(new THREE.Vector3(h * 2.1, h * 1.5, h * 2.6)));
        const controles = new OrbitControls(camara, renderer.domElement);
        controles.target.copy(centro);
        controles.enableDamping = true;
        controles.minDistance = h * 0.8; controles.maxDistance = h * 9;
        escena.add(new THREE.AmbientLight(0xffffff, 1.2));
        const grupos = { p0: new THREE.Group(), p1: new THREE.Group(), p2: new THREE.Group(), rectas: new THREE.Group(), punto: new THREE.Group(), ejes: new THREE.Group() };
        Object.values(grupos).forEach((g) => escena.add(g));

        // Cubo de referencia y ejes con marcas
        const cubo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * h, 2 * h, 2 * h)), new THREE.LineBasicMaterial({ color: 0xcbd5e1 }));
        cubo.position.copy(centro);
        grupos.ejes.add(cubo);
        const paso = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((p) => h / p <= 3.2) || 1000;
        [[0, 'x', '#c0392b'], [1, 'y', '#27ae60'], [2, 'z', '#2980b9']].forEach(([k, nom, col]) => {
            const a = [0, 0, 0], b = [0, 0, 0];
            a[k] = c[k] - h; b[k] = c[k] + h * 1.15;
            const otros = [0, 1, 2].filter((i) => i !== k);
            otros.forEach((i) => { a[i] = Math.min(Math.max(0, c[i] - h), c[i] + h); b[i] = a[i]; });
            grupos.ejes.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(a), V(b)]), new THREE.LineBasicMaterial({ color: col })));
            const fl = etiqueta(nom, col, 72); fl.position.copy(V(b)); fl.scale.set(h * 0.12 * fl.userData.aspecto, h * 0.12, 1); grupos.ejes.add(fl);
            for (let t = Math.ceil((c[k] - h) / paso) * paso; t <= c[k] + h; t += paso) {
                if (!t) continue;
                const q = [...a]; q[k] = t;
                const s = etiqueta(dec(t), '#475569', 48); s.position.copy(V(q)); s.scale.set(h * 0.07 * s.userData.aspecto, h * 0.07, 1);
                grupos.ejes.add(s);
            }
        });

        // Planos
        A.forEach((p, i) => {
            const pts = poligono(p, { c, h });
            if (pts.length < 3) return;
            const vs = pts.map(V);
            const pos = [];
            for (let k = 1; k + 1 < vs.length; k++) [vs[0], vs[k], vs[k + 1]].forEach((q) => pos.push(q.x, q.y, q.z));
            const geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            const malla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: COLORES[i], transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
            malla.renderOrder = i;
            grupos[`p${i}`].add(malla);
            grupos[`p${i}`].add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(vs), new THREE.LineBasicMaterial({ color: COLORES[i] })));
            const n = etiqueta(`(${i + 1})`, COLORES[i], 56);
            n.position.copy(vs[0]); n.scale.set(h * 0.09 * n.userData.aspecto, h * 0.09, 1);
            grupos[`p${i}`].add(n);
        });

        // Rectas de corte dos a dos (tubos para que se vean bien)
        const radio = h * 0.018;
        info.rectas.forEach((q) => {
            const s = segmento(q, { c, h });
            if (!s) return;
            const comun = info.tipo === 'SCI' && info.r === 2;
            const curva = new THREE.LineCurve3(V(s[0]), V(s[1]));
            const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 1, comun ? radio * 1.8 : radio, 10), new THREE.MeshBasicMaterial({ color: comun ? '#111827' : COLOR_RECTA[`${q.i}-${q.j}`] }));
            grupos.rectas.add(tubo);
        });

        // Punto solución
        if (info.sol) {
            const p = V(info.sol);
            const bola = new THREE.Mesh(new THREE.SphereGeometry(h * 0.05, 24, 16), new THREE.MeshBasicMaterial({ color: '#f59e0b' }));
            bola.position.copy(p);
            const borde = new THREE.Mesh(new THREE.SphereGeometry(h * 0.065, 24, 16), new THREE.MeshBasicMaterial({ color: '#111827', side: THREE.BackSide }));
            borde.position.copy(p);
            const t = etiqueta(`(${info.sol.map((v) => dec(v, 2)).join(', ')})`, '#92400e', 56);
            t.position.copy(p.clone().add(new THREE.Vector3(0, h * 0.14, 0))); t.scale.set(h * 0.1 * t.userData.aspecto, h * 0.1, 1);
            // proyecciones discontinuas hasta el plano z = 0 para «leer» las coordenadas
            const suelo = V([info.sol[0], info.sol[1], 0]);
            const guia = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, suelo]), new THREE.LineDashedMaterial({ color: 0x92400e, dashSize: h * 0.05, gapSize: h * 0.04 }));
            guia.computeLineDistances();
            grupos.punto.add(bola, borde, t, guia);
        }

        const medir = () => {
            const w = cont.clientWidth || 300;
            renderer.setSize(w, alto);
            camara.aspect = w / alto;
            camara.updateProjectionMatrix();
        };
        medir();
        const ro = new ResizeObserver(medir);
        ro.observe(cont);
        let vivo = true;
        const bucle = () => {
            if (!vivo) return;
            controles.update();
            renderer.render(escena, camara);
            requestAnimationFrame(bucle);
        };
        bucle();
        escenaRef.current = { grupos, controles, camara, centro, h };
        return () => {
            vivo = false;
            ro.disconnect();
            controles.dispose();
            escena.traverse((o) => { o.geometry?.dispose?.(); if (o.material) { o.material.map?.dispose?.(); o.material.dispose?.(); } });
            renderer.dispose();
            renderer.domElement.remove();
            escenaRef.current = null;
        };
    }, [A, info, alto]);

    useEffect(() => {
        const s = escenaRef.current;
        if (!s) return;
        Object.entries(s.grupos).forEach(([k, g]) => { g.visible = ver[k] !== false; });
        s.controles.autoRotate = ver.girar;
        s.controles.autoRotateSpeed = 1.6;
    }, [ver, A]);

    const vista = (dir) => {
        const s = escenaRef.current;
        if (!s) return;
        const d = { libre: [2.1, 1.5, 2.6], frente: [0, 0.01, 3.4], arriba: [0, 3.4, 0.01], lado: [3.4, 0.01, 0] }[dir];
        s.camara.position.copy(s.centro.clone().add(new THREE.Vector3(...d).multiplyScalar(s.h)));
        s.controles.update();
    };
    const chip = (on, color) => ({ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 20, border: `2px solid ${color}`, background: on ? color : 'white', color: on ? 'white' : color, fontWeight: 800, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' });
    const alterna = (k) => setVer((v) => ({ ...v, [k]: !v[k] }));
    return (
        <div style={{ width: '100%', color: '#1e293b' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                {A.map((_, i) => (
                    <button key={i} type="button" onClick={() => alterna(`p${i}`)} style={chip(ver[`p${i}`], COLORES[i])} title="Mostrar u ocultar este plano">
                        ({i + 1}) {filas?.[i] && <span style={{ fontWeight: 600 }}>{renderMath(filas[i], false, '0.95em')}</span>}
                    </button>
                ))}
            </div>
            <div ref={caja3d} style={{ width: '100%', height: alto, borderRadius: 14, overflow: 'hidden', border: '2px solid #e2e8f0', cursor: 'grab' }} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                {info.rectas.length > 0 && <button type="button" style={chip(ver.rectas, '#7c3aed')} onClick={() => alterna('rectas')}>━ Rectas de corte</button>}
                {info.sol && <button type="button" style={chip(ver.punto, '#d97706')} onClick={() => alterna('punto')}>● Punto solución</button>}
                <button type="button" style={chip(ver.ejes, '#475569')} onClick={() => alterna('ejes')}>Ejes</button>
                <button type="button" style={chip(ver.girar, '#0891b2')} onClick={() => alterna('girar')}>⟳ Girar solo</button>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginLeft: 4 }}>Vista:</span>
                {[['libre', '3D'], ['frente', 'Frente'], ['arriba', 'Arriba'], ['lado', 'Lado']].map(([k, l]) => <button key={k} type="button" style={chip(false, '#64748b')} onClick={() => vista(k)}>{l}</button>)}
            </div>
            <div style={{ marginTop: 8, padding: '10px 12px', borderRadius: 12, background: info.tipo === 'SCD' ? '#ecfdf5' : info.tipo === 'SCI' ? '#eff6ff' : '#fef2f2', fontWeight: 700, fontSize: 14, lineHeight: 1.5 }}>
                {info.tipo === 'SCD' ? '🎯 ' : info.tipo === 'SCI' ? '♾️ ' : '🚫 '}{info.texto}
                <div style={{ fontWeight: 500, fontSize: 12, color: '#475569', marginTop: 4 }}>Arrastra para girar · rueda o pellizco para acercar · las rectas de color son los cortes de cada pareja de planos{info.sol ? ' · el punto naranja es la solución' : ''}.</div>
            </div>
        </div>
    );
}
