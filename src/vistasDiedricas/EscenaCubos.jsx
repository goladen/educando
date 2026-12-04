// Escena 3D de cubos (three.js) para Vistas Diédricas.
// Cámara ortográfica: las vistas rápidas (alzado, planta, perfil) son proyecciones reales.
// Táctil: arrastrar = girar, pellizcar = zoom, tocar = poner / quitar / pintar.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { clave, parsear } from './cubos';

// Coordenadas figura → three: x → x, z (altura) → y, y (profundidad, 0 = frente) → -z
const aTres = (x, y, z, N) => new THREE.Vector3(x - N / 2 + 0.5, z + 0.5, N / 2 - 0.5 - y);

function textoSprite(texto, color = '#fb923c') {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d');
  g.font = 'bold 64px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = 'rgba(15,23,42,0.9)';
  g.strokeText(texto, 256, 64);
  g.fillStyle = color; g.fillText(texto, 256, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(2.4, 0.6, 1);
  sp.renderOrder = 10;
  return sp;
}

/**
 * props:
 *  cubos {"x,y,z": color} · onChange(nuevos) (sin él, solo mirar)
 *  herramienta 'poner'|'quitar'|'pintar' · color
 *  N (base N×N) · altoMax · vista { tipo:'3d'|'alzado'|'planta'|'perfil', n }
 *  perfilLado 'izq'|'der' · fantasma {"x,y,z":color} (solución semitransparente)
 *  etiquetas (flechas de dirección de observación)
 */
export default function EscenaCubos({
  cubos, onChange, herramienta = 'poner', color = '#3b82f6',
  N = 4, altoMax = 5, vista, perfilLado = 'izq', fantasma = null, etiquetas = true,
  alto = '100%',
}) {
  const montaje = useRef(null);
  const T = useRef(null); // estado three
  const props = useRef({});
  props.current = { cubos, onChange, herramienta, color, N, altoMax };

  // ── Crear escena (una vez por tamaño de base) ─────────────────────────────
  useEffect(() => {
    const el = montaje.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 200);
    const controls = new OrbitControls(cam, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.15;
    controls.enablePan = false;
    controls.minZoom = 0.5; controls.maxZoom = 3;
    controls.target.set(0, 1.9, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const sol = new THREE.DirectionalLight(0xffffff, 1.1);
    sol.position.set(-4, 10, 7); scene.add(sol);
    const sol2 = new THREE.DirectionalLight(0xffffff, 0.35);
    sol2.position.set(6, 4, -5); scene.add(sol2);

    // Suelo con cuadrícula
    const suelo = new THREE.Mesh(
      new THREE.PlaneGeometry(N, N),
      new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide }),
    );
    suelo.rotation.x = -Math.PI / 2;
    suelo.userData.suelo = true;
    scene.add(suelo);
    const rejilla = new THREE.GridHelper(N, N, 0x64748b, 0x475569);
    rejilla.position.y = 0.002;
    scene.add(rejilla);
    // Borde del frente resaltado
    const frenteGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-N / 2, 0.01, N / 2), new THREE.Vector3(N / 2, 0.01, N / 2)]);
    scene.add(new THREE.Line(frenteGeo, new THREE.LineBasicMaterial({ color: 0xfb923c })));

    // Flechas de observación
    const flechas = new THREE.Group();
    scene.add(flechas);

    const grupo = new THREE.Group(); scene.add(grupo);
    const grupoFantasma = new THREE.Group(); scene.add(grupoFantasma);
    const caja = new THREE.BoxGeometry(1, 1, 1);
    const bordes = new THREE.EdgesGeometry(caja);
    const matBorde = new THREE.LineBasicMaterial({ color: 0x0f172a });
    const mats = {};
    const mat = (c) => (mats[c] ||= new THREE.MeshLambertMaterial({ color: c }));

    // Previsualización con ratón
    const guia = new THREE.Mesh(caja, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false }));
    const guiaBorde = new THREE.LineSegments(bordes, new THREE.LineBasicMaterial({ color: 0xfbbf24 }));
    guia.add(guiaBorde); guia.visible = false; scene.add(guia);

    const t = {
      renderer, scene, cam, controls, grupo, grupoFantasma, flechas, caja, bordes, matBorde, mat, guia,
      anim: null, raf: 0,
    };
    T.current = t;

    // Tamaño
    const ajustar = () => {
      const w = el.clientWidth || 300, h = el.clientHeight || 300;
      renderer.setSize(w, h);
      // Encuadre: base + flechas + altura
      const tam = N + 5.6;
      const asp = w / h;
      if (asp >= 1) { cam.top = tam / 2; cam.left = -tam * asp / 2; cam.right = tam * asp / 2; }
      else { cam.left = -tam / 2; cam.right = tam / 2; cam.top = tam / asp / 2; }
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(ajustar);
    ro.observe(el);
    ajustar();

    // Bucle
    const bucle = (ts) => {
      t.raf = requestAnimationFrame(bucle);
      if (t.anim) {
        const a = t.anim;
        const k = Math.min(1, (ts - a.t0) / 450);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        cam.position.lerpVectors(a.desde, a.hasta, e);
        cam.zoom = a.zDesde + (a.zHasta - a.zDesde) * e;
        cam.updateProjectionMatrix();
        if (k >= 1) t.anim = null;
      }
      controls.update();
      renderer.render(scene, cam);
    };
    t.raf = requestAnimationFrame(bucle);

    // ── Interacción ──────────────────────────────────────────────────────────
    const ray = new THREE.Raycaster();
    const v2 = new THREE.Vector2();
    const objetivo = (ev) => {
      const r = renderer.domElement.getBoundingClientRect();
      v2.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, cam);
      const hits = ray.intersectObjects([...grupo.children.filter(o => o.isMesh), suelo], false);
      if (!hits.length) return null;
      const h = hits[0];
      const P = props.current;
      if (h.object.userData.suelo) {
        const x = Math.floor(h.point.x + P.N / 2), y = Math.floor(P.N / 2 - h.point.z);
        if (x < 0 || y < 0 || x >= P.N || y >= P.N) return null;
        return { nuevo: [x, y, 0] };
      }
      const [x, y, z] = h.object.userData.pos;
      const n = h.face.normal; // la caja no está girada
      const nx = Math.round(n.x), ny = Math.round(n.y), nz = Math.round(n.z);
      return { cubo: [x, y, z], nuevo: [x + nx, y - nz, z + ny] };
    };
    const dentro = ([x, y, z]) => {
      const P = props.current;
      return x >= 0 && y >= 0 && z >= 0 && x < P.N && y < P.N && z < P.altoMax;
    };

    let abajo = null;
    const onDown = (ev) => { abajo = { x: ev.clientX, y: ev.clientY, t: performance.now() }; };
    const onUp = (ev) => {
      const P = props.current;
      if (!abajo || !P.onChange) { abajo = null; return; }
      const mov = Math.hypot(ev.clientX - abajo.x, ev.clientY - abajo.y);
      const dur = performance.now() - abajo.t;
      abajo = null;
      if (mov > 8 || dur > 600) return; // era un giro
      const o = objetivo(ev);
      if (!o) return;
      const sig = { ...P.cubos };
      if (P.herramienta === 'poner') {
        if (!dentro(o.nuevo)) return;
        const k = clave(...o.nuevo);
        if (sig[k]) return;
        sig[k] = P.color;
      } else if (o.cubo) {
        const k = clave(...o.cubo);
        if (P.herramienta === 'quitar') delete sig[k];
        else if (sig[k] === P.color) return;
        else sig[k] = P.color;
      } else return;
      P.onChange(sig);
    };
    const onMove = (ev) => {
      const P = props.current;
      if (ev.pointerType !== 'mouse' || ev.buttons || !P.onChange) { guia.visible = false; return; }
      const o = objetivo(ev);
      if (!o) { guia.visible = false; return; }
      const pos = P.herramienta === 'poner' ? o.nuevo : o.cubo;
      if (!pos || (P.herramienta === 'poner' && (!dentro(pos) || P.cubos[clave(...pos)]))) { guia.visible = false; return; }
      guia.position.copy(aTres(...pos, P.N));
      guia.scale.setScalar(P.herramienta === 'poner' ? 1 : 1.04);
      guia.material.color.set(P.herramienta === 'quitar' ? 0xef4444 : P.color);
      guia.visible = true;
    };
    const onLeave = () => { guia.visible = false; };
    const cv = renderer.domElement;
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(t.raf);
      ro.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      controls.dispose();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map?.dispose(); m.dispose(); }); }
      });
      Object.values(mats).forEach(m => m.dispose());
      renderer.dispose();
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      T.current = null;
    };
  }, [N, altoMax]);

  // ── Cubos ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = T.current; if (!t) return;
    t.grupo.clear();
    for (const [k, c] of Object.entries(cubos || {})) {
      const [x, y, z] = parsear(k);
      const m = new THREE.Mesh(t.caja, t.mat(c));
      m.position.copy(aTres(x, y, z, N));
      m.userData.pos = [x, y, z];
      m.add(new THREE.LineSegments(t.bordes, t.matBorde));
      t.grupo.add(m);
    }
    t.guia.visible = false;
  }, [cubos, N, altoMax]);

  // ── Fantasma (solución) ─────────────────────────────────────────────────────
  useEffect(() => {
    const t = T.current; if (!t) return;
    t.grupoFantasma.children.forEach(o => { if (o.material) o.material.dispose(); });
    t.grupoFantasma.clear();
    if (!fantasma) return;
    for (const k of Object.keys(fantasma)) {
      if (cubos && cubos[k]) continue;
      const [x, y, z] = parsear(k);
      const m = new THREE.Mesh(t.caja, new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.28, depthWrite: false }));
      m.position.copy(aTres(x, y, z, N));
      m.add(new THREE.LineSegments(t.bordes, new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.8 })));
      t.grupoFantasma.add(m);
    }
  }, [fantasma, cubos, N, altoMax]);

  // ── Flechas de observación ──────────────────────────────────────────────────
  useEffect(() => {
    const t = T.current; if (!t) return;
    t.flechas.children.forEach(o => o.traverse(p => { p.material?.map?.dispose(); p.material?.dispose?.(); p.geometry?.dispose?.(); }));
    t.flechas.clear();
    if (!etiquetas) return;
    const d = N / 2 + 1.6, h = 0.6;
    const poner = (dir, origen, texto, color, posTexto) => {
      const a = new THREE.ArrowHelper(dir, origen, 1.1, color, 0.4, 0.3);
      t.flechas.add(a);
      const s = textoSprite(texto, '#' + new THREE.Color(color).getHexString());
      s.position.copy(posTexto);
      t.flechas.add(s);
    };
    poner(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, h, d), 'ALZADO', 0xfb923c, new THREE.Vector3(0, h + 0.55, d + 0.3));
    const sx = perfilLado === 'izq' ? -1 : 1;
    poner(new THREE.Vector3(-sx, 0, 0), new THREE.Vector3(sx * d, h, 0), perfilLado === 'izq' ? 'PERFIL IZQ.' : 'PERFIL DCHO.', 0xa78bfa, new THREE.Vector3(sx * (d + 0.4), h + 0.55, 0));
    const top = Math.min(altoMax, 4) + 1.1;
    poner(new THREE.Vector3(0, -1, 0), new THREE.Vector3(N / 2 - 0.3, top, -N / 2 + 0.3), 'PLANTA', 0x34d399, new THREE.Vector3(N / 2 - 0.3, top + 0.35, -N / 2 + 0.3));
  }, [etiquetas, perfilLado, N, altoMax]);

  // ── Vistas rápidas ──────────────────────────────────────────────────────────
  useEffect(() => {
    const t = T.current; if (!t) return;
    const D = 40, tgt = t.controls.target;
    const sx = perfilLado === 'izq' ? -1 : 1;
    const tipo = vista?.tipo || '3d';
    const dirs = {
      '3d': new THREE.Vector3(sx * 0.75, 0.7, 1).normalize(),
      alzado: new THREE.Vector3(0, 0, 1),
      planta: new THREE.Vector3(0, 1, 0.0005).normalize(),
      perfil: new THREE.Vector3(sx, 0, 0),
    };
    const hasta = tgt.clone().add((dirs[tipo] || dirs['3d']).multiplyScalar(D));
    if (!vista || !t.posicionada) { t.posicionada = true; t.cam.position.copy(hasta); t.cam.lookAt(tgt); return; }
    t.anim = { desde: t.cam.position.clone(), hasta, t0: performance.now(), zDesde: t.cam.zoom, zHasta: 1 };
  }, [vista, perfilLado, N, altoMax]);

  return <div ref={montaje} style={{ width: '100%', height: alto, position: 'relative', overflow: 'hidden', borderRadius: 14, background: 'radial-gradient(circle at 50% 35%, #1e293b, #0b1120)' }} />;
}
