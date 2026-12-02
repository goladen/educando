// Motor de la visita 3D: construye el cole a partir de sus datos y deja recorrerlo con ratón,
// teclado, pantalla táctil o gafas (WebXR). Todo lo fijo se funde en una malla: pocas llamadas
// de dibujo, que es lo que necesitan las Quest para ir fluidas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crearLectorMandosXR, panelVR, cajaR, textoEnLineas, vinetaConfort } from '../utils/vrJuegos';
import { MUEBLES } from './muebles';
import { crearColisiones, datosMuro, GROSOR, rad } from './geometria';

const OJOS = 1.6, VEL = 2.2, VEL_VR = 1.8, ALCANCE = 8;
const ARRIBA = new THREE.Vector3(0, 1, 0);

export function crearCole(div, cole, cb = {}) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.xr.enabled = true;
    const lienzo = renderer.domElement;
    lienzo.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
    div.appendChild(lienzo);
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#bfe0f5');
    const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 150);
    const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf0e9de, 2.6));
    const sol = new THREE.DirectionalLight(0xfff3dd, 1.1); sol.position.set(4, 9, 6); scene.add(sol);

    const liberables = [], limpiezas = [];
    const guardar = o => { liberables.push(o); return o; };
    const on = (o, ev, f) => { o.addEventListener(ev, f); limpiezas.push(() => o.removeEventListener(ev, f)); };
    const v1 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion();

    // ── Geometría fija fundida con color por vértice ─────────────────────────
    const solidas = [], cristales = [], luces = [];
    const base = new THREE.Matrix4(), m4 = new THREE.Matrix4(), col = new THREE.Color();
    function meter(lista, geo, x, y, z, color, caras) {
        const g = geo.toNonIndexed(); geo.dispose();
        g.deleteAttribute('uv');
        const n = g.attributes.normal, c = new Float32Array(n.count * 3);
        for (let i = 0; i < n.count; i++) {
            const nz = n.getZ(i);
            col.set(caras ? (nz > 0.5 ? caras[0] : nz < -0.5 ? caras[1] : '#e8e4da') : color);
            c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(c, 3));
        g.applyMatrix4(m4.makeTranslation(x, y, z).premultiply(base));
        lista.push(g);
    }
    const caja = (w, h, d, x, y, z, color) => meter(solidas, new THREE.BoxGeometry(w, h, d), x, y, z, color);
    const cil = (r, h, x, y, z, color, rArriba = r) => meter(solidas, new THREE.CylinderGeometry(rArriba, r, h, 14), x, y, z, color);
    const situar = (x, z, ang) => base.makeRotationY(ang).setPosition(x, 0, z);

    // ── Suelos (textura pintada), techos y luces ─────────────────────────────
    function texturaSuelo(tipo, color) {
        const c = document.createElement('canvas'); c.width = c.height = 256;
        const g = c.getContext('2d');
        let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        g.fillStyle = color; g.fillRect(0, 0, 256, 256);
        if (tipo === 'parquet') {
            for (let y = 0; y < 8; y++) {
                g.fillStyle = `rgba(60,30,5,${0.04 + rnd() * 0.16})`; g.fillRect(0, y * 32, 256, 32);
                g.fillStyle = 'rgba(50,25,5,.4)'; g.fillRect(0, y * 32, 256, 1.5); g.fillRect(rnd() * 256, y * 32, 2, 32);
            }
        } else {
            for (let i = 0; i < (tipo === 'terrazo' ? 900 : 250); i++) {
                g.fillStyle = `rgba(${rnd() < 0.5 ? '70,60,50' : '255,255,255'},${rnd() * 0.3})`;
                const t = 1 + rnd() * 3; g.fillRect(rnd() * 256, rnd() * 256, t, t);
            }
            g.fillStyle = 'rgba(80,80,80,.35)';
            for (let i = 0; i < 256; i += 128) { g.fillRect(i, 0, 1.5, 256); g.fillRect(0, i, 256, 1.5); }
        }
        const t = guardar(new THREE.CanvasTexture(c));
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        return t;
    }
    const suelos = [];
    cole.salas.forEach(sala => {
        const [x0, z0, x1, z1] = sala.rect, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        const geo = guardar(new THREE.PlaneGeometry(w, d)), uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d); // 1 repetición por metro
        const suelo = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: texturaSuelo(sala.suelo, sala.color) })));
        suelo.rotation.x = -Math.PI / 2; suelo.position.set(cx, 0, cz); scene.add(suelo); suelos.push(suelo);
        base.identity();
        caja(w, 0.1, d, cx, sala.alto + 0.05, cz, '#f4f2ec');
        const nx = Math.max(1, Math.round(w / 3)), nz = Math.max(1, Math.round(d / 3));
        for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) meter(luces, new THREE.BoxGeometry(1.2, 0.03, 0.3), x0 + (i + 0.5) * w / nx, sala.alto - 0.015, z0 + (k + 0.5) * d / nz, '#fffdf2');
    });

    // ── Muros, puertas y ventanas ────────────────────────────────────────────
    const col2d = crearColisiones(cole, Object.fromEntries(Object.entries(MUEBLES).map(([k, v]) => [k, v.huella])));
    const puertas = [], pulsables = [];
    const metal = guardar(new THREE.MeshLambertMaterial({ color: '#c9cdd0' })), geoManilla = guardar(new THREE.BoxGeometry(0.13, 0.025, 0.02));
    function crearPuerta(h, d, clave) {
        const eje = new THREE.Group(); // bisagra en el inicio del hueco
        eje.position.set(h.en + 0.045, 0, 0).applyMatrix4(base); eje.rotation.y = d.ang;
        const pivote = new THREE.Group(); eje.add(pivote);
        const w = h.ancho - 0.1, alto = h.alto - 0.06;
        const hoja = new THREE.Mesh(guardar(new THREE.BoxGeometry(w, alto, 0.045)), guardar(new THREE.MeshLambertMaterial({ color: h.color || '#8a5a33' })));
        hoja.position.set(w / 2, alto / 2, 0); pivote.add(hoja);
        [-1, 1].forEach(s => { const a = new THREE.Mesh(geoManilla, metal); a.position.set(w - 0.12, 1.02, s * 0.04); pivote.add(a); });
        scene.add(eje);
        const p = { pivote, sentido: h.abre || 1, bloque: col2d.puertas.get(clave), abierta: false, t: 0 };
        hoja.userData.puerta = p; puertas.push(p); pulsables.push(hoja);
    }
    cole.muros.forEach((m, i) => {
        const d = datosMuro(m); situar(m.a[0], m.a[1], d.ang);
        const caras = m.colores || ['#f3ead7', '#f3ead7'];
        d.trozos.forEach(t => {
            meter(solidas, new THREE.BoxGeometry(t.u1 - t.u0, t.y1 - t.y0, GROSOR), (t.u0 + t.u1) / 2, (t.y0 + t.y1) / 2, 0, null, caras);
            if (t.y0 === 0) caja(t.u1 - t.u0, 0.09, GROSOR + 0.025, (t.u0 + t.u1) / 2, 0.045, 0, '#8d8375');
        });
        d.huecos.forEach((h, k) => {
            const cx = h.en + h.ancho / 2, y0 = h.desde || 0, marco = h.tipo === 'puerta' ? '#7a6146' : '#e9edf0', f = GROSOR + 0.05;
            [h.en + 0.02, h.en + h.ancho - 0.02].forEach(u => caja(0.05, h.alto, f, u, y0 + h.alto / 2, 0, marco));
            caja(h.ancho - 0.09, 0.05, f, cx, y0 + h.alto - 0.02, 0, marco);
            if (h.tipo === 'ventana') {
                const hojas = Math.max(1, Math.round(h.ancho / 1.1));
                caja(h.ancho, 0.05, f + 0.08, cx, y0 + 0.02, 0, marco);
                for (let u = 1; u < hojas; u++) caja(0.04, h.alto - 0.1, 0.06, h.en + u * h.ancho / hojas, y0 + h.alto / 2, 0, marco);
                meter(cristales, new THREE.BoxGeometry(h.ancho, h.alto, 0.01), cx, y0 + h.alto / 2, 0, '#cfeaf7');
            } else if (h.tipo === 'puerta') crearPuerta(h, d, `${i}-${k}`);
        });
    });
    cole.muebles.forEach(m => {
        const f = MUEBLES[m.tipo];
        if (!f) { console.warn('Mueble desconocido:', m.tipo); return; }
        situar(m.x, m.z, rad(m.giro)); f.dibujar({ caja, cil }, m);
    });

    // Exterior que se ve por las ventanas
    base.identity();
    const xs = cole.salas.flatMap(s => [s.rect[0], s.rect[2]]), zs = cole.salas.flatMap(s => [s.rect[1], s.rect[3]]);
    const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs);
    caja(160, 0.1, 160, (X0 + X1) / 2, -0.12, (Z0 + Z1) / 2, '#8fb573');
    for (let x = X0 - 6, i = 0; x < X1 + 8; x += 4.5, i++) [Z0 - 9 - (i % 3) * 2, Z1 + 9 + (i % 2) * 3].forEach(z => {
        cil(0.2, 2.4, x, 1.2, z, '#7a5535'); cil(1.7, 3.6, x, 3.6, z, i % 2 ? '#5b9350' : '#6fa35c', 0.15);
    });

    function fundir(lista, mat) {
        guardar(mat);
        if (!lista.length) return;
        const g = guardar(mergeGeometries(lista)); lista.forEach(x => x.dispose());
        const malla = new THREE.Mesh(g, mat); malla.matrixAutoUpdate = false; scene.add(malla);
        return malla;
    }
    const fija = fundir(solidas, new THREE.MeshLambertMaterial({ vertexColors: true }));
    fundir(luces, new THREE.MeshBasicMaterial({ vertexColors: true }));
    fundir(cristales, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.18, depthWrite: false }));

    // ── Carteles (texto o imagen) ────────────────────────────────────────────
    function texturaTexto(k) {
        const c = document.createElement('canvas'), esc = Math.min(400, 1024 / k.ancho);
        c.width = Math.round(k.ancho * esc); c.height = Math.round(k.alto * esc);
        const g = c.getContext('2d'), max = c.width * 0.9;
        g.fillStyle = k.fondo || '#ffffff'; g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = k.color || '#222222'; g.textAlign = 'center'; g.textBaseline = 'middle';
        let tam = c.height * 0.62, lineas = [];
        for (; tam > 8; tam *= 0.93) { // la letra más grande que cabe
            g.font = `bold ${tam}px "Segoe UI", sans-serif`; lineas = [];
            let cabe = true, act = '';
            for (const p of k.texto.split(' ')) {
                if (g.measureText(p).width > max) cabe = false;
                const n = act ? `${act} ${p}` : p;
                if (act && g.measureText(n).width > max) { lineas.push(act); act = p; } else act = n;
            }
            lineas.push(act);
            if (cabe && lineas.length * tam * 1.2 < c.height * 0.92) break;
        }
        lineas.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lineas.length - 1) / 2) * tam * 1.2));
        return new THREE.CanvasTexture(c);
    }
    (cole.carteles || []).forEach(k => {
        const g = new THREE.Group(); g.position.set(k.x, k.y, k.z); g.rotation.y = rad(k.giro);
        g.add(new THREE.Mesh(guardar(new THREE.BoxGeometry(k.ancho + 0.08, k.alto + 0.06, 0.02)), guardar(new THREE.MeshLambertMaterial({ color: k.marco || '#ffffff' }))));
        const tex = guardar(k.imagen ? new THREE.TextureLoader().load(k.imagen) : texturaTexto(k));
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const cara = new THREE.Mesh(guardar(new THREE.PlaneGeometry(k.ancho, k.alto)), guardar(new THREE.MeshLambertMaterial({ map: tex })));
        cara.position.z = 0.013; g.add(cara); scene.add(g);
    });

    // ── Puntos de información ────────────────────────────────────────────────
    const cI = document.createElement('canvas'); cI.width = cI.height = 128;
    const gI = cI.getContext('2d');
    [[62, '#ffffff'], [53, '#e8590c']].forEach(([r, c]) => { gI.fillStyle = c; gI.beginPath(); gI.arc(64, 64, r, 0, 7); gI.fill(); });
    gI.fillStyle = '#ffffff'; gI.font = 'bold 88px Georgia, serif'; gI.textAlign = 'center'; gI.textBaseline = 'middle'; gI.fillText('i', 64, 66);
    const texI = guardar(new THREE.CanvasTexture(cI)); texI.colorSpace = THREE.SRGBColorSpace;
    const geoI = guardar(new THREE.CircleGeometry(0.17, 32)), matI = guardar(new THREE.MeshBasicMaterial({ map: texI, transparent: true }));
    const iconos = (cole.info || []).map(inf => {
        const m = new THREE.Mesh(geoI, matI); m.position.set(inf.x, inf.y || 1.35, inf.z);
        // Se pulsa como una esfera: el rayo podía colarse por las aristas del círculo, y así cuesta menos apuntar
        m.raycast = (rc, hits) => {
            const point = rc.ray.intersectSphere(new THREE.Sphere(m.position, 0.22), new THREE.Vector3());
            if (!point) return;
            const distance = rc.ray.origin.distanceTo(point);
            if (distance >= rc.near && distance <= rc.far) hits.push({ distance, point, object: m });
        };
        m.userData.info = inf; scene.add(m); pulsables.push(m); return m;
    });

    // Panel con el texto dentro de las gafas (el HTML no se ve allí). Se cierra pulsándolo.
    const panel = panelVR(1.1, 0.66, 900); panel.mesh.visible = false; panel.mesh.userData.panel = true;
    scene.add(panel.mesh); pulsables.push(panel.mesh);
    const cabeza = () => camera.getWorldPosition(v3);
    function mostrarInfo(inf) {
        if (!renderer.xr.isPresenting) { cb.onInfo?.(inf); return; }
        panel.dibujar((x, W, H) => {
            cajaR(x, 0, 0, W, H, 40, 'rgba(255,252,245,.97)'); cajaR(x, 0, 0, W, 118, 40, '#e8590c');
            x.textBaseline = 'middle'; x.textAlign = 'left';
            x.fillStyle = '#ffffff'; x.font = 'bold 60px "Segoe UI", sans-serif'; x.fillText(inf.titulo, 44, 62);
            x.fillStyle = '#2b2b2b'; x.font = '42px "Segoe UI", sans-serif'; textoEnLineas(x, inf.texto, 44, 170, W - 88, 56, 6);
            x.fillStyle = '#777777'; x.textAlign = 'center'; x.font = '32px "Segoe UI", sans-serif'; x.fillText('Apunta aquí y pulsa el gatillo para cerrar', W / 2, H - 38);
        });
        camera.getWorldDirection(v1); v1.y = 0; v1.normalize();
        const h = cabeza();
        panel.mesh.position.set(h.x + v1.x * 1.2, h.y - 0.1, h.z + v1.z * 1.2);
        panel.mesh.lookAt(h.x, h.y - 0.1, h.z); panel.mesh.visible = true;
    }
    function activar(obj) {
        const { panel: esPanel, info, puerta } = obj.userData;
        if (esPanel) panel.mesh.visible = false;
        else if (info) mostrarInfo(info);
        else if (puerta) {
            const h = cabeza(); // no se cierra con alguien en medio
            if (!puerta.abierta || Math.hypot(h.x - puerta.bloque.x, h.z - puerta.bloque.z) > 0.6) puerta.abierta = !puerta.abierta;
        }
    }

    // ── Jugador ──────────────────────────────────────────────────────────────
    let yaw = 0, pitch = 0, destino = null, salaActual = null, fin = false;
    function moverCabezaA(x, z) {
        const h = cabeza(); rig.position.x += x - h.x; rig.position.z += z - h.z;
        rig.updateMatrixWorld(true); panel.mesh.visible = false;
    }
    function ir({ x, z, giro = 0 }) {
        destino = null; yaw = rad(giro); pitch = 0;
        if (renderer.xr.isPresenting) moverCabezaA(x, z); else rig.position.set(x, 0, z);
    }
    function irASala(id) {
        const s = cole.salas.find(k => k.id === id); if (!s) return;
        const esInicio = col2d.enSala(cole.inicio.x, cole.inicio.z) === s;
        ir(s.entrada || (esInicio ? cole.inicio : { x: (s.rect[0] + s.rect[2]) / 2, z: (s.rect[1] + s.rect[3]) / 2 }));
    }
    ir(cole.inicio);

    const ray = new THREE.Raycaster(); ray.far = 25;
    /** Lo primero que hay bajo el rayo. `conFija` = false: no mira paredes ni muebles (para cada fotograma). */
    function apuntado(conFija = true) {
        const lista = [...pulsables.filter(o => o.visible), ...suelos];
        if (conFija && fija) lista.push(fija);
        const hit = ray.intersectObjects(lista, false);
        return hit.find(h => h.object.userData.panel) || hit[0] || null; // el panel se ve siempre por delante
    }
    const esPulsable = h => pulsables.includes(h.object) && h.distance < ALCANCE;
    const puedeIr = (x, z) => { const h = cabeza(); return col2d.libre(x, z) && Math.hypot(x - h.x, z - h.z) < 10 && col2d.visible(h.x, h.z, x, z); };

    // ── Ratón, dedo y teclado ────────────────────────────────────────────────
    const teclas = new Set(), joy = { x: 0, y: 0 };
    let arrastre = null;
    on(lienzo, 'pointerdown', e => {
        if (arrastre) return;
        arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, mov: 0 };
        try { lienzo.setPointerCapture(e.pointerId); } catch { /* */ }
        lienzo.style.cursor = 'grabbing';
    });
    on(lienzo, 'pointermove', e => {
        if (!arrastre || arrastre.id !== e.pointerId) return;
        const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
        arrastre.x = e.clientX; arrastre.y = e.clientY; arrastre.mov += Math.abs(dx) + Math.abs(dy);
        yaw += dx * 0.0042; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * 0.0042));
    });
    const soltar = e => {
        if (!arrastre || arrastre.id !== e.pointerId) return;
        const toque = e.type === 'pointerup' && arrastre.mov < 8;
        arrastre = null; lienzo.style.cursor = 'grab';
        if (!toque || renderer.xr.isPresenting) return;
        const r = lienzo.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
        const h = apuntado(); if (!h) return;
        if (esPulsable(h)) activar(h.object);
        else if (suelos.includes(h.object) && puedeIr(h.point.x, h.point.z)) destino = { x: h.point.x, z: h.point.z };
    };
    on(lienzo, 'pointerup', soltar); on(lienzo, 'pointercancel', soltar);
    on(window, 'keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
        const k = (e.key || '').toLowerCase();
        if (['w', 'a', 's', 'd', 'q', 'e'].includes(k) || k.startsWith('arrow')) { teclas.add(k); e.preventDefault(); }
    });
    on(window, 'keyup', e => teclas.delete((e.key || '').toLowerCase()));
    on(window, 'blur', () => { teclas.clear(); arrastre = null; });

    function controlesNormales(dt) {
        const t = k => (teclas.has(k) ? 1 : 0), p = rig.position;
        yaw += (t('arrowleft') + t('q') - t('arrowright') - t('e')) * 1.8 * dt;
        let mx = t('d') - t('a') + joy.x, mz = t('s') + t('arrowdown') - t('w') - t('arrowup') + joy.y;
        const n = Math.hypot(mx, mz); if (n > 1) { mx /= n; mz /= n; }
        if (n > 0.05) {
            destino = null; const s = Math.sin(yaw), c = Math.cos(yaw);
            col2d.mover(p, (mx * c + mz * s) * VEL * dt, (-mx * s + mz * c) * VEL * dt);
        } else if (destino) {
            const dx = destino.x - p.x, dz = destino.z - p.z, d = Math.hypot(dx, dz), paso = Math.min(d, 3 * dt), ax = p.x, az = p.z;
            if (d < 0.03) destino = null;
            else { col2d.mover(p, dx / d * paso, dz / d * paso); if (Math.hypot(p.x - ax, p.z - az) < paso * 0.15) destino = null; }
        }
        p.y = 0; rig.rotation.y = yaw; camera.position.set(0, OJOS, 0); camera.rotation.set(pitch, 0, 0);
        rig.updateMatrixWorld(true);
    }

    // ── Gafas ────────────────────────────────────────────────────────────────
    const lector = crearLectorMandosXR(renderer), vineta = vinetaConfort(); camera.add(vineta.mesh);
    const negro = new THREE.Mesh(guardar(new THREE.SphereGeometry(0.3, 12, 8)), guardar(new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, depthTest: false })));
    negro.renderOrder = 2000; negro.visible = false; negro.frustumCulled = false; camera.add(negro);
    const matLaser = guardar(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
    const geoLaser = guardar(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]));
    const matTP = guardar(new THREE.MeshBasicMaterial({ color: 0x2ecc71, transparent: true, opacity: 0.85, depthWrite: false }));
    const matArco = guardar(new THREE.LineBasicMaterial({ color: 0x2ecc71 }));
    const marca = new THREE.Mesh(guardar(new THREE.RingGeometry(0.2, 0.28, 32).rotateX(-Math.PI / 2)), matTP); marca.visible = false; scene.add(marca);
    const geoArco = guardar(new THREE.BufferGeometry()); geoArco.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
    const arco = new THREE.Line(geoArco, matArco); arco.frustumCulled = false; arco.visible = false; scene.add(arco);
    const geoMando = guardar(new THREE.CylinderGeometry(0.018, 0.024, 0.13, 10).rotateX(Math.PI / 2)), matMando = guardar(new THREE.MeshLambertMaterial({ color: 0x3a3a44 }));
    const tp = { mano: null, ok: false, x: 0, z: 0 };
    let giroListo = true, alinear = false;

    function rayoDe(c) {
        c.updateWorldMatrix(true, false);
        ray.ray.origin.setFromMatrixPosition(c.matrixWorld); c.getWorldQuaternion(q1); ray.ray.direction.set(0, 0, -1).applyQuaternion(q1);
    }
    const mandos = [0, 1].map(i => {
        const c = renderer.xr.getController(i), cuerpo = new THREE.Mesh(geoMando, matMando), laser = new THREE.Line(geoLaser, matLaser);
        cuerpo.position.z = 0.04; laser.scale.z = 3; c.add(cuerpo, laser); c.userData.laser = laser;
        on(c, 'connected', e => { c.userData.fuente = e.data; cuerpo.visible = !e.data.hand; laser.visible = true; });
        on(c, 'disconnected', () => { c.userData.fuente = null; laser.visible = false; });
        // gatillo (o pellizco con la mano): pulsa lo apuntado o salta al suelo apuntado
        on(c, 'selectstart', () => {
            if (tp.mano) return;
            rayoDe(c); const h = apuntado(); if (!h) return;
            if (esPulsable(h)) activar(h.object);
            else if (suelos.includes(h.object) && puedeIr(h.point.x, h.point.z)) moverCabezaA(h.point.x, h.point.z);
        });
        rig.add(c); return c;
    });
    const mandoDe = lado => mandos.find(c => c.userData.fuente?.handedness === lado) || null;

    function apuntarTP(c) { // parábola a 7 m/s
        rayoDe(c);
        const p = geoArco.attributes.position, d = ray.ray.direction;
        let { x, y, z } = ray.ray.origin, vy = d.y * 7, n = 0, suelo = false;
        for (let i = 0; i < 90; i++) {
            p.setXYZ(i, x, y, z); n = i + 1; if (suelo) break;
            const nx = x + d.x * 0.14, nz = z + d.z * 0.14, ny = y + vy * 0.02; vy -= 9.8 * 0.02;
            if (ny <= 0.02) suelo = true;
            else if (col2d.enMuro(nx, nz) || !col2d.enSala(nx, nz)) break;
            x = nx; z = nz; y = Math.max(0.02, ny);
        }
        geoArco.setDrawRange(0, n); p.needsUpdate = true;
        tp.ok = suelo && puedeIr(x, z); tp.x = x; tp.z = z;
        marca.position.set(x, 0.02, z); marca.visible = suelo; arco.visible = true;
        const color = tp.ok ? 0x2ecc71 : 0xe74c3c; matTP.color.setHex(color); matArco.color.setHex(color);
    }
    function controlesVR(dt) {
        const m = lector.leer();
        // Teletransporte: joystick derecho hacia delante, o A / X mantenidos; se salta al soltar
        const quiere = (m.der.y < -0.6 || m.der.b1) ? 'right' : m.izq.b1 ? 'left' : null;
        if (tp.mano) {
            const sigue = tp.mano === 'right' ? (m.der.y < -0.3 || m.der.b1) : m.izq.b1, c = mandoDe(tp.mano);
            if (sigue && c) apuntarTP(c);
            else { if (tp.ok && c) moverCabezaA(tp.x, tp.z); tp.mano = null; tp.ok = false; marca.visible = arco.visible = false; }
        } else if (quiere && mandoDe(quiere)) tp.mano = quiere;
        if (Math.abs(m.der.x) < 0.3) giroListo = true;
        else if (giroListo && !tp.mano && Math.abs(m.der.x) > 0.7) { // giro de 30° alrededor de la cabeza
            giroListo = false; const a = m.der.x > 0 ? -Math.PI / 6 : Math.PI / 6, h = cabeza();
            v1.set(rig.position.x - h.x, 0, rig.position.z - h.z).applyAxisAngle(ARRIBA, a);
            rig.position.x = h.x + v1.x; rig.position.z = h.z + v1.z; rig.rotation.y += a; rig.updateMatrixWorld(true);
        }
        const anda = Math.hypot(m.izq.x, m.izq.y) > 0.2 && !tp.mano;
        if (anda) {
            camera.getWorldDirection(v1); v1.y = 0; v1.normalize();
            const h = cabeza(), pos = { x: h.x, z: h.z }, ix = h.x, iz = h.z;
            col2d.mover(pos, (-v1.x * m.izq.y - v1.z * m.izq.x) * VEL_VR * dt, (-v1.z * m.izq.y + v1.x * m.izq.x) * VEL_VR * dt);
            rig.position.x += pos.x - ix; rig.position.z += pos.z - iz; rig.updateMatrixWorld(true);
        }
        vineta.poner(anda ? 0.6 : 0, dt);
        const c = cabeza(); negro.visible = col2d.enMuro(c.x, c.z) || !col2d.enSala(c.x, c.z); // no se ve a través de las paredes
        mandos.forEach(k => {
            if (!k.userData.fuente) return;
            rayoDe(k); const hit = apuntado(false); k.userData.laser.scale.z = Math.min(hit ? hit.distance : 4, 6);
        });
    }
    async function entrarVR() {
        const ses = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });
        const poner = tipo => { renderer.xr.setReferenceSpaceType(tipo); rig.position.y = tipo === 'local' ? OJOS : 0; return renderer.xr.setSession(ses); };
        try { await poner('local-floor'); }
        catch { try { await poner('local'); } catch (e) { try { ses.end(); } catch { /* */ } throw e; } }
    }
    on(renderer.xr, 'sessionstart', () => {
        renderer.xr.setFoveation(1);
        camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); rig.rotation.y = yaw; alinear = true;
        teclas.clear(); arrastre = null; destino = null; cb.onVR?.(true);
    });
    on(renderer.xr, 'sessionend', () => {
        const h = cabeza(), ok = col2d.libre(h.x, h.z); camera.getWorldDirection(v1);
        yaw = Math.atan2(-v1.x, -v1.z); pitch = 0;
        rig.position.set(ok ? h.x : cole.inicio.x, 0, ok ? h.z : cole.inicio.z);
        tp.mano = null; tp.ok = false;
        [panel.mesh, marca, arco, negro, vineta.mesh].forEach(o => { o.visible = false; });
        if (!fin) { medir(); cb.onVR?.(false); }
    });

    // ── Bucle ────────────────────────────────────────────────────────────────
    function medir() {
        if (renderer.xr.isPresenting) return;
        const w = div.clientWidth || 1, h = div.clientHeight || 1;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 80 : 68; camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(medir); ro.observe(div); limpiezas.push(() => ro.disconnect()); medir();
    let tAntes = 0;
    function cuadro(t) {
        if (fin) return;
        const dt = Math.min(0.05, Math.max(0.001, (t - tAntes) / 1000)); tAntes = t;
        if (renderer.xr.isPresenting) {
            if (alinear && camera.position.lengthSq() > 1e-6) { // primera pose: la cabeza, al punto de partida
                alinear = false; const { x, z } = rig.position; moverCabezaA(x, z);
            }
            controlesVR(dt);
        } else controlesNormales(dt);
        for (const p of puertas) {
            const o = p.abierta ? 1 : 0; p.t += Math.sign(o - p.t) * Math.min(Math.abs(o - p.t), dt * 1.8);
            p.pivote.rotation.y = -p.sentido * (p.t * p.t * (3 - 2 * p.t)) * 1.6; p.bloque.activo = p.t < 0.6;
        }
        const h = cabeza();
        iconos.forEach((m, i) => { m.position.y = (m.userData.info.y || 1.35) + Math.sin(t / 600 + i) * 0.03; m.rotation.y = Math.atan2(h.x - m.position.x, h.z - m.position.z); });
        const s = col2d.enSala(h.x, h.z); if (s && s !== salaActual) { salaActual = s; cb.onSala?.(s); }
        renderer.render(scene, camera);
    }
    renderer.setAnimationLoop(cuadro);

    return {
        irASala, entrarVR, joystick(x, y) { joy.x = x; joy.y = y; },
        // Para comprobar desde la consola en desarrollo (el navegador automatizado casi no dibuja fotogramas)
        _ir: ir,
        _frames(n = 1) { for (let i = 0; i < n; i++) cuadro(tAntes + 33); },
        _puertas(v) { puertas.forEach(p => { p.abierta = v; }); },
        _info: () => ({ x: rig.position.x, z: rig.position.z, yaw, sala: salaActual?.id, llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
        destruir() {
            fin = true; renderer.setAnimationLoop(null);
            renderer.xr.getSession()?.end().catch(() => { });
            limpiezas.forEach(f => f()); liberables.forEach(o => o.dispose());
            panel.liberar(); vineta.mesh.geometry.dispose(); vineta.mesh.material.dispose();
            renderer.dispose(); lienzo.remove();
        },
    };
}
