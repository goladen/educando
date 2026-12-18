// Motor de la visita 3D: construye el cole a partir de sus datos y deja recorrerlo con ratón,
// teclado, pantalla táctil o gafas (WebXR). Todo lo fijo se funde en una malla: pocas llamadas
// de dibujo, que es lo que necesitan las Quest para ir fluidas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { crearLectorMandosXR, panelVR, cajaR, textoEnLineas, vinetaConfort } from '../utils/vrJuegos';
import { MUEBLES } from './muebles';
import { crearColisiones, datosMuro, GROSOR, rad, bloque } from './geometria';
import { crearPersona } from './personas';
import { crearObjeto } from '../objetos3d/construir';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { crearPizarraTiza } from './pizarraTiza';

const OJOS = 1.6, VEL = 2.2, VEL_VR = 1.8, ALCANCE = 8;
const ARRIBA = new THREE.Vector3(0, 1, 0);

/** `opc.desde` = { x, z, giro } donde empezar (si está libre); `opc.pizarra` = lo escrito en la pizarra de tiza (exportar()). */
export function crearCole(div, cole, cb = {}, opc = {}) {
    // alpha: el lienzo es transparente donde no hay nada (cielo) y en el «hueco» de las pantallas con web,
    // para que se vea la capa CSS 3D que hay detrás (ver «Pantallas con la web de verdad»)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.xr.enabled = true;
    const lienzo = renderer.domElement;
    lienzo.style.cssText = 'position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;touch-action:none;cursor:grab';
    div.appendChild(lienzo);
    const scene = new THREE.Scene(), CIELO = new THREE.Color('#bfe0f5'); // el cielo lo pinta el fondo del div (en VR, la escena)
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
        const g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) geo.dispose();
        if (!g.attributes.normal) g.computeVertexNormals(); // (tejados: geometría propia, normales planas)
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
    const disco = (r, grosor, x, y, z, color) => meter(solidas, new THREE.CylinderGeometry(r, r, grosor, 24).rotateX(Math.PI / 2), x, y, z, color); // mira a +z
    const situar = (x, z, ang, y = 0) => base.makeRotationY(ang).setPosition(x, y, z);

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
        } else if (tipo === 'grava' || tipo === 'hormigon') { // exterior: grava suelta u hormigón con juntas cada 2 m
            const grava = tipo === 'grava';
            for (let i = 0; i < (grava ? 2600 : 700); i++) {
                g.fillStyle = `rgba(${rnd() < 0.5 ? '60,55,48' : '255,255,250'},${rnd() * (grava ? 0.45 : 0.18)})`;
                const t = grava ? 1.5 + rnd() * 3.5 : 1 + rnd() * 2; g.fillRect(rnd() * 256, rnd() * 256, t, t);
            }
            if (!grava) { g.fillStyle = 'rgba(80,80,80,.25)'; g.fillRect(0, 0, 1.5, 256); g.fillRect(0, 0, 256, 1.5); }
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
    // Los suelos del mismo tipo y color van en UNA malla (un instituto tiene decenas de salas); `suelo: 'ninguno'` = sin
    // suelo (el hueco de una escalera que baja). UV = metros del mundo: 1 repetición por metro.
    const suelos = [], gruposSuelo = new Map();
    cole.salas.forEach(sala => {
        const [x0, z0, x1, z1] = sala.rect, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        if (sala.suelo !== 'ninguno') {
            const geo = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(cx, 0, cz), pos = geo.attributes.position, uv = geo.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i), -pos.getZ(i));
            const k = `${sala.suelo}|${sala.color}`;
            if (!gruposSuelo.has(k)) gruposSuelo.set(k, { sala, geos: [] });
            gruposSuelo.get(k).geos.push(geo);
        }
        base.identity();
        if (sala.techo === false) return; // exterior: sin techo ni luces
        caja(w, 0.1, d, cx, sala.alto + 0.05, cz, '#f4f2ec');
        const nx = Math.max(1, Math.round(w / 3)), nz = Math.max(1, Math.round(d / 3));
        // luces: 'panel' (por defecto) o 'tubo' (fluorescente, en filas a lo largo de la sala)
        // `ejeTubos`: 'x' | 'z' (por defecto, a lo largo de la sala)
        const tubo = sala.luces === 'tubo', enZ = sala.ejeTubos ? sala.ejeTubos === 'z' : w < d;
        const [lx, ly, lz] = tubo ? (enZ ? [0.09, 0.06, 1.25] : [1.25, 0.06, 0.09]) : [1.2, 0.03, 0.3];
        for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
            const px = x0 + (i + 0.5) * w / nx, pz = z0 + (k + 0.5) * d / nz;
            if (tubo) caja(lx + 0.04, 0.04, lz + 0.04, px, sala.alto - 0.02, pz, '#e9e9e4');
            meter(luces, new THREE.BoxGeometry(lx, ly, lz), px, sala.alto - 0.04 - ly / 2, pz, '#fffdf2');
        }
    });
    for (const { sala, geos } of gruposSuelo.values()) {
        const geo = guardar(geos.length > 1 ? mergeGeometries(geos) : geos[0]); if (geos.length > 1) geos.forEach(g => g.dispose());
        const suelo = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: texturaSuelo(sala.suelo, sala.color) })));
        suelo.matrixAutoUpdate = false; scene.add(suelo); suelos.push(suelo);
    }

    // ── Muros, puertas y ventanas ────────────────────────────────────────────
    const col2d = crearColisiones(cole, Object.fromEntries(Object.entries(MUEBLES).map(([k, v]) => [k, v.huella])));
    const puertas = [], pulsables = [];
    const matCristalPuerta = guardar(new THREE.MeshLambertMaterial({ color: '#b9d3e0' }));
    const metal = guardar(new THREE.MeshLambertMaterial({ color: '#c9cdd0' })), geoManilla = guardar(new THREE.BoxGeometry(0.13, 0.025, 0.02));
    function crearPuerta(h, d, clave) {
        const eje = new THREE.Group(); // bisagra en el inicio del hueco
        eje.position.set(h.en + 0.045, 0, 0).applyMatrix4(base); eje.rotation.y = d.ang;
        const pivote = new THREE.Group(); eje.add(pivote);
        const w = h.ancho - 0.1, alto = h.alto - 0.06;
        const hoja = new THREE.Mesh(guardar(new THREE.BoxGeometry(w, alto, 0.045)), guardar(new THREE.MeshLambertMaterial({ color: h.color || '#8a5a33' })));
        hoja.position.set(w / 2, alto / 2, 0); pivote.add(hoja);
        if (h.corredera) { // puerta de barrotes: la hoja se queda solo para pulsarla y se dibujan el marco y los barrotes
            hoja.material.visible = false;
            const piezas = [[w, 0.08, 0.06, w / 2, alto - 0.04], [w, 0.08, 0.06, w / 2, 0.12], [w, 0.05, 0.05, w / 2, alto * 0.55], [0.08, alto, 0.06, 0.04, alto / 2], [0.08, alto, 0.06, w - 0.04, alto / 2]];
            for (let x = 0.16; x < w - 0.1; x += 0.12) piezas.push([0.025, alto - 0.1, 0.025, x, alto / 2]);
            const g = mergeGeometries(piezas.map(([a, b, c, x, y]) => new THREE.BoxGeometry(a, b, c).translate(x, y, 0)));
            const barrotes = new THREE.Mesh(guardar(g), guardar(new THREE.MeshLambertMaterial({ color: h.color || '#3e6b4a' }))); barrotes.raycast = () => { }; pivote.add(barrotes);
            [-1, 1].forEach(k => { const r = new THREE.Mesh(geoManilla, metal); r.position.set(w / 2, 0.04, k * 0.05); r.scale.set(w / 0.13, 1, 1); pivote.add(r); }); // carril
        }
        if (h.cristal) { // puerta de la calle: cristal arriba (como la de la foto)
            const c = new THREE.Mesh(guardar(new THREE.BoxGeometry(w - 0.3, alto * 0.38, 0.055)), matCristalPuerta); c.position.set(w / 2, alto * 0.7, 0); pivote.add(c);
            c.userData.puerta = null; c.raycast = () => { };
        }
        [-1, 1].forEach(s => { const a = new THREE.Mesh(geoManilla, metal); a.position.set(w - 0.12, 1.02, s * 0.04); pivote.add(a); });
        scene.add(eje);
        // `corredera`: la hoja se desliza por fuera, a lo largo del muro (la puerta de la valla), en vez de girar
        if (h.corredera) pivote.position.z = 0.11;
        // `cerrojo`: puerta cerrada con llave (escape room); al pulsarla se avisa (cb.onCerrojo) y solo se abre con desbloquear(id)
        const p = { pivote, sentido: h.abre || 1, bloque: col2d.puertas.get(clave), abierta: false, t: 0, corredera: h.corredera ? h.ancho - 0.15 : 0, cerrojo: h.cerrojo || null };
        hoja.userData.puerta = p; puertas.push(p); pulsables.push(hoja);
    }
    const mGiro = new THREE.Matrix4(), mallas = [], desbloqueadas = new Set();
    /** Dibuja con `fn` girado `ang` alrededor de la bisagra (a `u` metros del inicio del muro). */
    function girada(u, ang, fn) { const antes = base.clone(); base.multiply(mGiro.makeRotationY(ang).setPosition(u, 0, 0)); fn(); base.copy(antes); }
    cole.muros.forEach((m, i) => {
        const d = datosMuro(m); situar(m.a[0], m.a[1], d.ang, m.y || 0); // `y`: pared que empieza en alto (no choca)
        const caras = m.colores || ['#f3ead7', '#f3ead7'];
        // Zócalo pintado: `bajo` = { alto, colores } (la pared cambia de color a esa altura)
        const bajo = m.bajo, tramo = (t, y0, y1, cs) => meter(solidas, new THREE.BoxGeometry(t.u1 - t.u0, y1 - y0, GROSOR), (t.u0 + t.u1) / 2, (y0 + y1) / 2, 0, null, cs);
        if (m.malla) { // valla de malla de simple torsión: postes y tubo arriba macizos; la malla, una textura con huecos
            const P = m.colores?.[0] || '#3e6b4a';
            d.trozos.filter(t => t.y0 === 0).forEach(t => {
                const L = t.u1 - t.u0, cx = (t.u0 + t.u1) / 2;
                const g = new THREE.PlaneGeometry(L, t.y1).translate(cx, t.y1 / 2, 0), uv = g.attributes.uv;
                for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * L * 5, uv.getY(k) * t.y1 * 5);
                g.applyMatrix4(base); mallas.push(g);
                for (let u = t.u0 + 0.05; u < t.u1; u += 2.5) caja(0.05, t.y1 + 0.05, 0.05, u, (t.y1 + 0.05) / 2, 0, P);
                caja(0.05, t.y1 + 0.05, 0.05, t.u1 - 0.05, (t.y1 + 0.05) / 2, 0, P);
                caja(L, 0.045, 0.045, cx, t.y1, 0, P); caja(L, 0.12, 0.08, cx, 0.06, 0, '#9a9488'); // tubo y bordillo
            });
        } else d.trozos.forEach(t => {
            if (bajo && t.y0 < bajo.alto && t.y1 > bajo.alto) { tramo(t, t.y0, bajo.alto, bajo.colores); tramo(t, bajo.alto, t.y1, caras); }
            else tramo(t, t.y0, t.y1, bajo && t.y1 <= bajo.alto ? bajo.colores : caras);
            if (t.y0 === 0) caja(t.u1 - t.u0, 0.09, GROSOR + 0.025, (t.u0 + t.u1) / 2, 0.045, 0, m.rodapie || '#8d8375');
        });
        d.huecos.forEach((h, k) => {
            const cx = h.en + h.ancho / 2, y0 = h.desde || 0, f = GROSOR + 0.05;
            const marco = h.marco || (h.tipo === 'puerta' ? '#7a6146' : '#e9edf0');
            [h.en + 0.02, h.en + h.ancho - 0.02].forEach(u => caja(0.05, h.alto, f, u, y0 + h.alto / 2, 0, marco));
            if (!h.corredera) caja(h.ancho - 0.09, 0.05, f, cx, y0 + h.alto - 0.02, 0, marco); // (la corredera de la valla, sin dintel)
            if (h.tipo === 'ventana') {
                // `cajon` = alto del cajón de la persiana (arriba, macizo); `persiana` = parte del cristal tapada (0..1)
                const cajon = h.cajon || 0, vid = h.alto - cajon, hojas = Math.max(1, Math.round(h.ancho / (h.hoja || 1.1)));
                caja(h.ancho, 0.05, f + 0.08, cx, y0 + 0.02, 0, marco);
                if (cajon) caja(h.ancho - 0.09, cajon, f, cx, y0 + vid + cajon / 2, 0, h.colorCajon || marco);
                for (let u = 1; u < hojas; u++) caja(0.05, vid - 0.05, 0.07, h.en + u * h.ancho / hojas, y0 + vid / 2, 0, marco);
                if (h.persiana) caja(h.ancho - 0.1, vid * h.persiana, 0.015, cx, y0 + vid - vid * h.persiana / 2, 0.025, h.colorPersiana || '#ddd2b4');
                // `fondo`: oscuro detrás del cristal (fachadas sin nada dentro); `lamas`: celosía blanca por fuera; `rejas`: barrotes
                if (h.fondo) caja(h.ancho - 0.06, vid - 0.04, 0.02, cx, y0 + vid / 2, h.fondoLado === 1 ? 0.05 : -0.05, h.fondo);
                if (h.lamas) for (let y = y0 + 0.06; y < y0 + vid - 0.03; y += 0.13) caja(h.ancho - 0.04, 0.07, 0.03, cx, y, (h.lamas === 1 ? 1 : -1) * (GROSOR / 2 + 0.03), '#f3f3ef');
                if (h.rejas) for (let u = h.en + 0.1; u < h.en + h.ancho - 0.05; u += 0.11) caja(0.018, vid - 0.04, 0.018, u, y0 + vid / 2, (h.rejas === 1 ? 1 : -1) * (GROSOR / 2 + 0.02), '#2f3236');
                meter(cristales, new THREE.BoxGeometry(h.ancho, vid, 0.01), cx, y0 + vid / 2, -0.02, '#cfeaf7');
            } else if (h.tipo === 'puerta' && h.fija) { // fija (las del resto del edificio): fundida con lo demás, abierta o cerrada
                // `montante` = alto de la hoja; encima, cristal hasta arriba del hueco (como las de las aulas)
                const alto = (h.montante || h.alto) - 0.06, giro = h.abierta ? -(h.abre || 1) * 1.6 : 0, color = h.color || '#8a5a33';
                if (h.montante) { caja(h.ancho - 0.09, 0.06, f, cx, h.montante, 0, marco); meter(cristales, new THREE.BoxGeometry(h.ancho - 0.1, h.alto - h.montante - 0.08, 0.01), cx, (h.alto + h.montante) / 2, 0, '#cfeaf7'); }
                // `cristal`: dos cuarterones de cristal translúcido en la hoja (biblioteca, plástica…)
                const cristal = w => { if (!h.cristal) return; [[alto * 0.62, alto * 0.42], [alto * 0.22, alto * 0.3]].forEach(([y, a]) => caja(w - 0.22, a, 0.055, 0, y, 0, '#e6eef0')); };
                if (h.doble) {
                    const w = h.ancho / 2 - 0.06;
                    girada(h.en + 0.045, giro, () => { caja(w, alto, 0.045, w / 2, alto / 2, 0, color); girada(w / 2, 0, () => cristal(w)); });
                    girada(h.en + h.ancho - 0.045, -giro, () => { caja(w, alto, 0.045, -w / 2, alto / 2, 0, color); girada(-w / 2, 0, () => cristal(w)); });
                } else {
                    const w = h.ancho - 0.1;
                    girada(h.en + 0.045, giro, () => { caja(w, alto, 0.045, w / 2, alto / 2, 0, color); caja(0.13, 0.025, 0.1, w - 0.12, 1.02, 0, h.manilla || '#c9cdd0'); girada(w / 2, 0, () => cristal(w)); });
                }
            } else if (h.tipo === 'puerta') crearPuerta(h, d, `${i}-${k}`);
        });
    });
    // Pantallas que muestran una web (imagen) y la abren al pulsarlas. `web` = { url, imagen, titulo }
    const texturasWeb = new Map(), m4b = new THREE.Matrix4(), pantallas = [];
    function pantallaWeb(w, h, x, y, z, web) {
        if (!web) return;
        const img = web.imagen || '/og-image.png';
        if (!texturasWeb.has(img)) {
            const tex = guardar(new THREE.TextureLoader().load(img)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
            texturasWeb.set(img, guardar(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
        }
        const malla = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), texturasWeb.get(img));
        malla.applyMatrix4(m4.makeTranslation(x, y, z).premultiply(base));
        const p = { malla, w, h, web, obj: null, hueco: null };
        malla.userData.pantalla = p; scene.add(malla); pulsables.push(malla); pantallas.push(p);
    }
    // Pizarra de tiza: un canvas como textura; se escribe con el ratón, el dedo o el mando de las gafas
    const tizas = [];
    function pizarraTiza(w, h, x, y, z, color) {
        const t = { w, h, tiza: true, sucio: false };
        t.pz = crearPizarraTiza(w, h, { color, alCambiar: () => { t.sucio = true; } });
        t.tex = guardar(new THREE.CanvasTexture(t.pz.canvas)); t.tex.colorSpace = THREE.SRGBColorSpace; t.tex.anisotropy = 8;
        t.malla = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: t.tex })));
        t.malla.applyMatrix4(m4.makeTranslation(x, y, z).premultiply(base));
        t.malla.userData.tiza = t; scene.add(t.malla); pulsables.push(t.malla); tizas.push(t);
    }
    /** Dibuja con `fn` en un sistema desplazado y girado respecto al del mueble (p. ej. un monitor orientado). */
    function con(x, y, z, ang, fn) { const antes = base.clone(); base.multiply(m4b.makeRotationY(ang).setPosition(x, y, z)); fn(); base.copy(antes); }
    cole.muebles.forEach(m => {
        const f = MUEBLES[m.tipo];
        if (!f) { console.warn('Mueble desconocido:', m.tipo); return; }
        situar(m.x, m.z, rad(m.giro), m.y || 0);
        if (m.escala) base.multiply(m4b.makeScale(m.escala, m.escala, m.escala)); // pupitres y sillas de peques
        f.dibujar({ caja, cil, disco, con, pantallaWeb, pizarraTiza }, m); // `y`: para lo que cuelga de la pared
    });
    if (opc.pizarra && tizas[0]) tizas[0].pz.cargar(opc.pizarra);

    // Exterior que se ve por las ventanas
    (cole.tejados || []).forEach(t => {
        const [x0, z0, x1, z1] = t.rect, y = t.y, h = t.alto || 2, enZ = z1 - z0 >= x1 - x0;
        // en el sistema del tejado: u = a lo ancho (sube hacia la cumbrera), v = a lo largo
        const P = (u, v, yy) => (enZ ? [u, yy, v] : [v, yy, u]);
        const u0 = enZ ? x0 : z0, u1 = enZ ? x1 : z1, v0 = enZ ? z0 : x0, v1 = enZ ? z1 : x1, um = (u0 + u1) / 2;
        const pts = [P(u0, v0, y), P(u0, v1, y), P(um, v0, y + h), P(um, v1, y + h), P(u1, v0, y), P(u1, v1, y)].flat();
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const tri = [0, 2, 1, 1, 2, 3, 4, 5, 2, 2, 5, 3, 0, 4, 2, 1, 3, 5, 0, 1, 4, 1, 5, 4];
        geo.setIndex([...tri, ...tri.map((_, i) => tri[i - (i % 3) + 2 - (i % 3)])]); // las dos caras (el orden de los vértices da igual)
        base.identity(); meter(solidas, geo, 0, 0, 0, t.color || '#a8553a');
        for (let v = v0 + 0.25; v < v1; v += 0.5) [[u0, um], [um, u1]].forEach(([a, b]) => { // filas de teja
            const g2 = new THREE.BufferGeometry(), e = 0.02;
            g2.setAttribute('position', new THREE.Float32BufferAttribute([P(a, v, y + (a === u0 ? 0 : h) + e), P(a, v + 0.06, y + (a === u0 ? 0 : h) + e), P(b, v, y + (b === u1 ? 0 : h) + e), P(b, v + 0.06, y + (b === u1 ? 0 : h) + e)].flat(), 3));
            g2.setIndex([0, 2, 1, 1, 2, 3, 0, 1, 2, 1, 3, 2]); meter(solidas, g2, 0, 0, 0, '#8e4330');
        });
    });
    // Cada planta (`sala.planta`) tiene su exterior; `sala.cota` = altura del piso sobre la calle (planta primera: se ve desde arriba)
    const plantas = new Map();
    cole.salas.forEach(s => { const k = s.planta || 0; if (!plantas.has(k)) plantas.set(k, []); plantas.get(k).push(s); });
    for (const lista of plantas.values()) {
        base.identity();
        const xs = lista.flatMap(s => [s.rect[0], s.rect[2]]), zs = lista.flatMap(s => [s.rect[1], s.rect[3]]), Y = -(lista[0].cota || 0);
        const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs);
        caja(160, 0.1, 160, (X0 + X1) / 2, Y - 0.12, (Z0 + Z1) / 2, '#8fb573');
        const arbol = (x, z, i) => { cil(0.2, 2.4, x, Y + 1.2, z, '#7a5535'); cil(1.7, 3.6, x, Y + 3.6, z, i % 2 ? '#5b9350' : '#6fa35c', 0.15); };
        for (let x = X0 - 6, i = 0; x < X1 + 8; x += 4.5, i++) [Z0 - 9 - (i % 3) * 2, Z1 + 9 + (i % 2) * 3].forEach(z => arbol(x, z, i));
        if (Z1 - Z0 > 20) for (let z = Z0 + 2, i = 0; z < Z1 - 2; z += 5, i++) [X0 - 9 - (i % 3) * 2, X1 + 9 + (i % 2) * 3].forEach(x => arbol(x, z, i)); // edificio largo
        if (cole.exterior === 'ciudad') { // bloques de pisos alrededor, por encima de los árboles
            const LADRILLO = ['#b7765a', '#c98f6a', '#a9654b', '#d2b48c'];
            const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, R = Math.max(X1 - X0, Z1 - Z0) / 2 + 16;
            for (let i = 0; i < 14; i++) {
                const a = i / 14 * Math.PI * 2, r = R + (i % 3) * 5, ancho = 9 + (i % 4) * 3, alto = 9 + (i * 7 % 5) * 3;
                const px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r;
                situar(px, pz, -a, Y); caja(6, alto, ancho, 0, alto / 2, 0, LADRILLO[i % 4]);
                for (let p = 1; p * 3 < alto - 1; p++) for (let v = -ancho / 2 + 1.5; v < ancho / 2 - 1; v += 2.5) caja(0.05, 1.2, 1.3, -3, p * 3, v, '#2f3a44');
            }
        }
    }
    base.identity();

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
    if (mallas.length) { // rombos de alambre verde (se ve a través)
        const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
        g.strokeStyle = '#3f5f48'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke();
        const t = guardar(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        const g2 = guardar(mergeGeometries(mallas)); mallas.forEach(x => x.dispose());
        const malla = new THREE.Mesh(g2, guardar(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.4, transparent: false, side: THREE.DoubleSide })));
        malla.matrixAutoUpdate = false; scene.add(malla);
    }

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
    // ── Alumnos y profe ──────────────────────────────────────────────────────
    // Una malla por persona con posturas mezclables (ver personas.js). De pie estorban el paso.
    const matPersona = guardar(new THREE.MeshLambertMaterial({ vertexColors: true }));
    const personas = (cole.personas || []).map(d => {
        const { geo, ojos } = crearPersona(d); guardar(geo);
        const m = new THREE.Mesh(geo, matPersona); m.position.set(d.x, 0, d.z); m.rotation.y = rad(d.giro);
        const s0 = d.sentado ? 1 : 0, b = bloque(d.x, d.z, rad(d.giro), 0.42, 0.3, false);
        const p = { d, malla: m, ojos, s: s0, sObj: s0, mano: 0, manoObj: 0, bloque: b };
        m.userData.persona = p; scene.add(m); pulsables.push(m); col2d.bloques.push(b);
        return p;
    });
    const profe = personas.find(p => p.d.profe);
    let yo = null, enMiSitio = false, alturaOjos = OJOS; // yo = el alumno que maneja quien visita (null = el profe)
    if (profe) profe.malla.visible = false; // al empezar eres el profe
    const datosPersona = p => ({ id: p.d.id, profe: !!p.d.profe, sexo: p.d.sexo, estatura: p.d.estatura, sentado: p.sObj > 0.5, mano: p.manoObj > 0.5, yo: p === yo });
    function animarPersonas(dt) {
        for (const p of personas) {
            p.s += Math.sign(p.sObj - p.s) * Math.min(Math.abs(p.sObj - p.s), dt * 1.7);
            p.mano += Math.sign(p.manoObj - p.mano) * Math.min(Math.abs(p.manoObj - p.mano), dt * 3);
            const k = p.s * p.s * (3 - 2 * p.s), inf = p.malla.morphTargetInfluences;
            if (p.habla) { p.th = (p.th || 0) + dt; p.malla.rotation.y = rad(p.d.giro) + Math.sin(p.th * 5) * 0.06; p.malla.position.y = Math.abs(Math.sin(p.th * 9)) * 0.012; }
            else if (p.th) { p.th = 0; p.malla.rotation.y = rad(p.d.giro); p.malla.position.y = 0; }
            inf[0] = k; inf[1] = p.mano * (1 - k); inf[2] = p.mano * k;
            p.bloque.activo = p.malla.visible && p.s < 0.5;
        }
    }
    animarPersonas(1);
    /** Cambia la postura de una persona: { sentado, mano } (lo que no se pase, igual). */
    function postura(p, { sentado, mano } = {}) {
        if (!p || p === yo) return;
        if (sentado != null && !p.d.profe) p.sObj = sentado ? 1 : 0;
        if (mano != null) p.manoObj = mano ? 1 : 0;
    }
    /** Quien visita se sienta en su silla (si es un alumno) o se levanta y se queda de pie detrás. */
    function miSitio(si) {
        if (!yo) return;
        if (sentado) levantarse();
        const g = rad(yo.d.giro), adelante = si ? yo.ojos.z : 0;
        rig.position.set(yo.d.x + Math.sin(g) * adelante, 0, yo.d.z + Math.cos(g) * adelante);
        if (si) { yaw = g + Math.PI; pitch = -0.08; }
        alturaOjos = si ? yo.ojos.sentado : yo.ojos.pie; enMiSitio = si; destino = null;
        cb.onYo?.(datosPersona(yo), si);
    }
    /** Ponerse en el lugar de un alumno (id) o volver a ser el profe (null). Devuelve false si ese alumno no existe. */
    function serPersona(id) {
        const nuevo = id == null ? null : personas.find(p => p.d.id === id && !p.d.profe);
        if (id != null && !nuevo) return false;
        if (yo) { yo.malla.visible = true; yo.sObj = yo.s = 1; }
        yo = nuevo;
        if (profe) profe.malla.visible = !!yo;
        if (yo) { yo.malla.visible = false; miSitio(true); }
        else { alturaOjos = OJOS; enMiSitio = false; cb.onYo?.(null, false); }
        return true;
    }

    // ── Objetos de la clase conjunta (los diseñan los alumnos en /objeto3d) ──
    // Los de «mesa», encima de los pupitres; los de «suelo» (o si no quedan pupitres), en cole.huecosObjetos.
    const sitiosMesa = cole.muebles.filter(m => m.tipo === 'pupitre' && !m.otra).map((m, k) => ({ k, x: m.x, z: m.z, y: 0.745 * (m.escala || 1), giro: (m.giro || 0) + 180, max: 0.4 }));
    const sitiosSuelo = (cole.huecosObjetos || []).map(h => ({ ...h, y: 0, max: h.max || 1 }));
    let objetosClase = [];
    function quitarObjetos() {
        for (const e of objetosClase) {
            scene.remove(e.obj.grupo); e.obj.liberar();
            e.obj.mallas.forEach(m => { const i = pulsables.indexOf(m); if (i >= 0) pulsables.splice(i, 1); });
            if (e.bloque) { const i = col2d.bloques.indexOf(e.bloque); if (i >= 0) col2d.bloques.splice(i, 1); }
        }
        objetosClase = [];
    }
    /** lista = [{ id, autor, modelo }] (modelo = leerCodigo(código)). Devuelve cuántos NO han cabido. */
    function ponerObjetos(lista = []) {
        quitarObjetos();
        const mesa = [...sitiosMesa], suelo = [...sitiosSuelo];
        let sinSitio = 0;
        for (const o of lista) {
            const s = (o.modelo.sitio === 'mesa' && mesa.shift()) || suelo.shift() || mesa.shift();
            if (!s) { sinSitio++; continue; }
            const e = { id: o.id, autor: o.autor, nombre: o.modelo.nombre, bloque: null, actor: s.k ?? null }; // actor = alumno de ese pupitre
            e.obj = crearObjeto(o.modelo, { modo: 'jugar', alDecir: t => decirObjeto(e, t) });
            const t = e.obj.tamano, k = Math.min(1, s.max / Math.max(t.x, t.y, t.z, 0.01)); // si no cabe, se encoge
            e.obj.grupo.scale.setScalar(k); e.obj.grupo.position.set(s.x, s.y, s.z); e.obj.grupo.rotation.y = rad(s.giro);
            scene.add(e.obj.grupo);
            e.obj.mallas.forEach(m => { m.userData.objetoClase = e; pulsables.push(m); });
            if (s.y === 0) { e.bloque = bloque(s.x, s.z, rad(s.giro), t.x * k + 0.1, t.z * k + 0.1, false); col2d.bloques.push(e.bloque); }
            objetosClase.push(e);
        }
        return sinSitio;
    }
    function decirObjeto(e, texto) {
        const titulo = `${e.nombre} · de ${e.autor}`;
        if (renderer.xr.isPresenting) mostrarInfo({ titulo, texto }); else cb.onObjeto?.({ nombre: e.nombre, autor: e.autor, texto });
    }
    /** Ponerse delante de un objeto para verlo. */
    function irAObjeto(id) {
        const e = objetosClase.find(k => k.id === id); if (!e || renderer.xr.isPresenting) return;
        if (sentado) levantarse();
        const g = e.obj.grupo, a = g.rotation.y, d = 0.6 + g.scale.x * Math.max(e.obj.tamano.x, e.obj.tamano.y) * 1.5;
        ir({ x: g.position.x + Math.sin(a) * d, z: g.position.z + Math.cos(a) * d, giro: a * 180 / Math.PI });
        pitch = -0.35;
    }

    // ── Modelos del Visor 3D (.glb) en el aula ──
    // sitio: 'mesaProfe' (encima de la mesa del profe) | 'pedestal' (gira despacio) | 'suelo' (grande). Se cargan de uno
    // en uno (la red del aula) y se pulsan con una caja invisible (no se recorre el modelo, que puede ser enorme).
    const pedestales = cole.pedestales || [], mesaProfe = cole.muebles.find(k => k.tipo === 'mesaProfe');
    const MAX_PIE = { mesaProfe: 0.45, pedestal: 0.55, suelo: 1.1 };
    const cacheGLB = new Map(), matCaja = guardar(new THREE.MeshBasicMaterial({ visible: false }));
    const matPedestal = guardar(new THREE.MeshLambertMaterial({ color: '#f2efe8' })), geoPedestal = guardar(new THREE.CylinderGeometry(0.26, 0.3, 0.8, 24));
    let cargadorGLB = null, modelosAula = [], turnoModelos = 0;
    function cargarGLB(url) {
        if (!cargadorGLB) {
            const draco = new DRACOLoader().setDecoderPath('/draco/'), ktx2 = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer);
            cargadorGLB = new GLTFLoader(); cargadorGLB.setDRACOLoader(draco); cargadorGLB.setKTX2Loader(ktx2);
            limpiezas.push(() => { draco.dispose(); ktx2.dispose(); });
        }
        if (!cacheGLB.has(url)) cacheGLB.set(url, cargadorGLB.loadAsync(url));
        return cacheGLB.get(url);
    }
    function quitarModelos() {
        for (const e of modelosAula) {
            scene.remove(e.soporte);
            const i = pulsables.indexOf(e.caja); if (i >= 0) pulsables.splice(i, 1);
            const j = col2d.bloques.indexOf(e.bloque); if (j >= 0) col2d.bloques.splice(j, 1);
            e.caja?.geometry.dispose();
        }
        modelosAula = [];
    }
    /** lista = [{ pid, url, nombre, autor, licencia, sitio, altura, gira }]. Devuelve { sinSitio }. alCargar(pid, error) al acabar cada uno. */
    function ponerModelos(lista = [], alCargar) {
        const turno = ++turnoModelos; quitarModelos();
        const libres = [...pedestales]; let mesaLibre = !!mesaProfe, sinSitio = 0;
        const sitios = lista.map(d => {
            if (d.sitio === 'mesaProfe' && mesaLibre) { mesaLibre = false; const g = rad(mesaProfe.giro || 0); return { x: mesaProfe.x + Math.cos(g) * 0.5 + Math.sin(g) * 0.14, z: mesaProfe.z - Math.sin(g) * 0.5 + Math.cos(g) * 0.14, y: 0.76, giro: mesaProfe.giro || 0, tipo: 'mesaProfe' }; }
            const p = libres.shift(); if (!p) { sinSitio++; return null; }
            return { ...p, y: d.sitio === 'suelo' ? 0 : 0.8, tipo: d.sitio === 'suelo' ? 'suelo' : 'pedestal' };
        });
        (async () => {
            for (let i = 0; i < lista.length; i++) {
                const d = lista[i], s = sitios[i]; if (!s) continue;
                const soporte = new THREE.Group(); soporte.position.set(s.x, 0, s.z); soporte.rotation.y = rad(s.giro || 0); scene.add(soporte);
                const e = { pid: d.pid, d, soporte, gira: d.gira !== false && s.tipo === 'pedestal', bloque: null, caja: null, giro: null };
                if (s.tipo !== 'mesaProfe') { e.bloque = bloque(s.x, s.z, 0, s.tipo === 'suelo' ? 0.9 : 0.6, s.tipo === 'suelo' ? 0.9 : 0.6, false); col2d.bloques.push(e.bloque); }
                if (s.tipo === 'pedestal') { const ped = new THREE.Mesh(geoPedestal, matPedestal); ped.position.y = 0.4; soporte.add(ped); }
                modelosAula.push(e);
                try {
                    const gltf = await cargarGLB(d.url);
                    if (turno !== turnoModelos) return; // ha cambiado la lista mientras cargaba
                    const raiz = gltf.scene.clone(true), caja = new THREE.Box3().setFromObject(raiz), t = caja.getSize(new THREE.Vector3()), c = caja.getCenter(new THREE.Vector3());
                    // centrar la RAÍZ y escalar un grupo PADRE (si se escala la raíz centrada, se descentra)
                    raiz.position.set(-c.x, -caja.min.y, -c.z);
                    const k = Math.min((d.altura || 0.5) / Math.max(t.y, 0.001), MAX_PIE[s.tipo] / Math.max(t.x, t.z, 0.001));
                    const giro = new THREE.Group(), esc = new THREE.Group(); esc.scale.setScalar(k); esc.add(raiz); giro.add(esc); giro.position.y = s.y; soporte.add(giro); e.giro = giro;
                    const hx = t.x * k, hy = t.y * k, hz = t.z * k;
                    e.caja = new THREE.Mesh(new THREE.BoxGeometry(Math.max(hx, hz, 0.15), Math.max(hy, 0.1) + (s.tipo === 'pedestal' ? 0.8 : 0), Math.max(hx, hz, 0.15)), matCaja);
                    e.caja.position.y = (s.tipo === 'pedestal' ? 0 : s.y) + (Math.max(hy, 0.1) + (s.tipo === 'pedestal' ? 0.8 : 0)) / 2;
                    e.caja.userData.modeloAula = e; soporte.add(e.caja); pulsables.push(e.caja);
                    alCargar?.(d.pid, null);
                } catch (err) { console.warn('Modelo 3D', d.url, err); alCargar?.(d.pid, err); }
            }
        })();
        return { sinSitio };
    }

    // Icono de escalera (verde, con flecha): al pulsarlo se cambia de planta
    const matsFlecha = new Map();
    function matFlecha(f) {
        if (!matsFlecha.has(f)) {
            const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
            [[62, '#ffffff'], [53, '#1f9d4a']].forEach(([r, k]) => { g.fillStyle = k; g.beginPath(); g.arc(64, 64, r, 0, 7); g.fill(); });
            g.fillStyle = '#ffffff'; g.font = 'bold 80px "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f, 64, 68);
            const t = guardar(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace;
            matsFlecha.set(f, guardar(new THREE.MeshBasicMaterial({ map: t, transparent: true })));
        }
        return matsFlecha.get(f);
    }
    const iconos = (cole.info || []).map(inf => {
        const m = new THREE.Mesh(geoI, inf.flecha ? matFlecha(inf.flecha) : matI); m.position.set(inf.x, inf.y || 1.35, inf.z);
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
    function activar(obj, hit) {
        const { panel: esPanel, info, puerta, pantalla, tiza, diapo, persona, objetoClase, modeloAula, accion } = obj.userData;
        if (accion) { accion(); return; } // objetos que pone un módulo de fuera (regalos del escape room)
        if (esPanel) panel.mesh.visible = false;
        else if (diapo) { // lección: de lejos, acercarse; delante o en las gafas, pasar (a la izquierda, volver)
            if (renderer.xr.isPresenting || sentado === diapo) cb.onDiapo?.(hit?.uv && hit.uv.x < 0.3 ? -1 : 1);
            else sentarse(diapo);
        }
        else if (tiza) { if (!renderer.xr.isPresenting) sentarse(tiza); } // en las gafas se escribe directamente
        else if (modeloAula) {
            const d = modeloAula.d, texto = [d.autor && `Autor: ${d.autor}`, d.licencia].filter(Boolean).join(' · ') || 'Modelo del Visor 3D';
            if (renderer.xr.isPresenting) mostrarInfo({ titulo: `${d.emoji || '🧊'} ${d.nombre}`, texto }); else cb.onModelo?.(d);
        }
        else if (objetoClase) { cb.onObjeto?.({ nombre: objetoClase.nombre, autor: objetoClase.autor, texto: null }); objetoClase.obj.tocar(); }
        else if (persona) { // en las gafas, se sienta o se levanta; con ratón o dedo, se abre su ficha
            if (renderer.xr.isPresenting) postura(persona, { sentado: persona.sObj < 0.5 });
            else cb.onPersona?.(datosPersona(persona));
        }
        else if (info?.portal) saltar(info.portal);
        else if (info) mostrarInfo(info);
        else if (pantalla) { // una web no se puede dibujar dentro de las gafas: se sale de VR y se usa en la pantalla
            const ses = renderer.xr.getSession();
            if (ses) ses.end().catch(() => { }).finally(() => sentarse(pantalla)); else sentarse(pantalla);
        }
        else if (puerta?.cerrojo && !desbloqueadas.has(puerta.cerrojo)) cb.onCerrojo?.(puerta.cerrojo);
        else if (puerta) {
            const h = cabeza(); // no se cierra con alguien en medio
            if (!puerta.abierta || Math.hypot(h.x - puerta.bloque.x, h.z - puerta.bloque.z) > 0.6) puerta.abierta = !puerta.abierta;
        }
    }

    // ── Jugador ──────────────────────────────────────────────────────────────
    let yaw = 0, pitch = 0, destino = null, salaActual = null, fin = false;
    let giroPend = 0; // órdenes de voz: radianes que quedan por girar (positivo = izquierda)
    let alturaPlano = 0; // desplazamiento vertical de la cámara mientras dura un plano (estudio de grabación)
    function moverCabezaA(x, z) {
        const h = cabeza(); rig.position.x += x - h.x; rig.position.z += z - h.z;
        rig.updateMatrixWorld(true); panel.mesh.visible = false;
    }
    function ir({ x, z, giro = 0 }) {
        destino = null; yaw = rad(giro); pitch = 0; alturaPlano = 0;
        if (renderer.xr.isPresenting) moverCabezaA(x, z); else rig.position.set(x, 0, z);
    }
    /** Escaleras: cambiar de planta (las plantas están lado a lado, lejos: es un salto). */
    function saltar(d) {
        if (sentado) { sentado = null; trazo = null; lienzo.style.pointerEvents = ''; lienzo.style.cursor = 'grab'; cb.onSentado?.(null); }
        anim = null; destino = null; panel.mesh.visible = false;
        if (renderer.xr.isPresenting) moverCabezaA(d.x, d.z); else ir(d);
        cb.onPlanta?.(d.planta);
    }
    let saltosOn = true; // el simulacro los apaga mientras recorre el camino él solo
    // ── Escaleras andables (cole.escalerasAndables = { dx, dy }): la cámara sube y baja con los peldaños. Las plantas están
    // una al lado de otra (dx), así que a media escalera (pasado el rellano) se cambia de planta; como la escalera de arriba
    // es la misma que la de abajo en espejo, bajada dy, no se nota el salto.
    const andables = cole.escalerasAndables ? cole.muebles.filter(m => m.tipo === 'escalera').map(m => ({ m, c: Math.cos(rad(m.giro)), s: Math.sin(rad(m.giro)) })) : [];
    let alturaSuelo = 0, baseVR = 0;
    function alturaEscalera(e, x, z) { // altura de los peldaños bajo (x, z), o null si está fuera de esa escalera
        const dx = x - e.m.x, dz = z - e.m.z, lx = dx * e.c - dz * e.s, lz = dx * e.s + dz * e.c, W = e.m.ancho, L = e.m.largo;
        if (Math.abs(lx) > W / 2 + 0.05 || Math.abs(lz) > L / 2 + 0.05) return null;
        const n = 9, h = 0.17, rell = 1.15, run = (L - rell) / n, sen = e.m.sentido === -1 ? -1 : 1, esp = e.m.espejo ? -1 : 1, z0 = -L / 2 + rell;
        let k;
        if (lz < z0) k = n + 1; // rellano
        else if (esp * lx < 0) k = Math.max(0, Math.min(n + 1, (L / 2 - lz) / run)); // tramo 1: del frente al fondo
        else k = Math.max(n + 1, Math.min(2 * n + 1, n + 1 + (lz - z0) / run)); // tramo 2: del rellano al frente
        return sen * k * h;
    }
    function pisarEscaleras(vuelta = 0) {
        if (!andables.length) return;
        const h = cabeza(), { dx, dy } = cole.escalerasAndables;
        let alt = 0;
        for (const e of andables) {
            const a = alturaEscalera(e, h.x, h.z); if (a == null) continue;
            const cambio = e.m.sentido === -1 ? (a < -dy / 2 - 0.05 ? dx : 0) : (a > dy / 2 + 0.05 ? -dx : 0);
            if (cambio && vuelta === 0) { // a la otra planta, en el mismo punto de la misma escalera
                rig.position.x += cambio; rig.updateMatrixWorld(true); destino = null; enSalto = null;
                cb.onPlanta?.(e.m.sentido === -1 ? 0 : 1); return pisarEscaleras(1);
            }
            alt = a; break;
        }
        alturaSuelo = alt;
    }
    const alPaso = new Set(); // funciones de módulos de fuera (simulacro) que se llaman cada fotograma
    let enSalto = null; // zona de escalera en la que está (para saltar solo al entrar)
    function mirarSaltos() {
        if (!cole.saltos?.length || anim) return;
        const h = cabeza(), z = cole.saltos.find(k => h.x > k.rect[0] && h.x < k.rect[2] && h.z > k.rect[1] && h.z < k.rect[3]) || null;
        if (z && z !== enSalto) { enSalto = null; saltar(z.ir); return; }
        enSalto = z;
    }
    function irASala(id) {
        const s = cole.salas.find(k => k.id === id); if (!s) return;
        const esInicio = col2d.enSala(cole.inicio.x, cole.inicio.z) === s;
        ir(s.entrada || (esInicio ? cole.inicio : { x: (s.rect[0] + s.rect[2]) / 2, z: (s.rect[1] + s.rect[3]) / 2 }));
    }
    const d0 = opc.desde; ir(d0 && col2d.libre(d0.x, d0.z) ? d0 : cole.inicio);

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
    let arrastre = null, trazo = null, textoEn = null;
    /** Punto (u, v) de la pizarra bajo el puntero, o null. */
    function enPizarra(e, t) {
        const r = lienzo.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
        const h = ray.intersectObject(t.malla, false)[0];
        return h?.uv ? h.uv : null;
    }
    on(lienzo, 'pointerdown', e => {
        if (sentado?.tiza) { // delante de la pizarra: el puntero escribe
            if (anim || trazo) return;
            const uv = enPizarra(e, sentado); if (!uv) return;
            if (sentado.pz.modo === 'texto') { textoEn = { u: uv.x, v: uv.y }; return; } // se avisa al soltar: si no, el cuadro de texto pierde el foco
            trazo = e.pointerId; try { lienzo.setPointerCapture(e.pointerId); } catch { /* */ }
            sentado.pz.empezar(uv.x, uv.y); return;
        }
        if (arrastre) return;
        arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, mov: 0 };
        try { lienzo.setPointerCapture(e.pointerId); } catch { /* */ }
        lienzo.style.cursor = 'grabbing';
    });
    on(lienzo, 'pointermove', e => {
        if (trazo === e.pointerId && sentado?.tiza) { const uv = enPizarra(e, sentado); if (uv) sentado.pz.seguir(uv.x, uv.y); else sentado.pz.terminar(); return; }
        if (!arrastre || arrastre.id !== e.pointerId) return;
        const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
        arrastre.x = e.clientX; arrastre.y = e.clientY; arrastre.mov += Math.abs(dx) + Math.abs(dy);
        if (!sentado) { yaw += dx * 0.0042; pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * 0.0042)); }
    });
    const soltar = e => {
        if (textoEn) { const t = textoEn; textoEn = null; if (e.type === 'pointerup') cb.onTexto?.(t); return; }
        if (trazo === e.pointerId) { trazo = null; sentado?.pz?.terminar(); return; }
        if (!arrastre || arrastre.id !== e.pointerId) return;
        const toque = e.type === 'pointerup' && arrastre.mov < 8;
        arrastre = null; lienzo.style.cursor = 'grab';
        if (!toque || renderer.xr.isPresenting) return;
        const r = lienzo.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
        const h = apuntado(); if (!h) return;
        if (esPulsable(h)) activar(h.object, h);
        else if (suelos.includes(h.object) && puedeIr(h.point.x, h.point.z)) destino = { x: h.point.x, z: h.point.z };
    };
    on(lienzo, 'pointerup', soltar); on(lienzo, 'pointercancel', soltar);
    on(window, 'keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
        const k = (e.key || '').toLowerCase();
        if (k === 'escape' && sentado) { levantarse(); return; }
        if (sentado) return;
        if (['w', 'a', 's', 'd', 'q', 'e'].includes(k) || k.startsWith('arrow')) { teclas.add(k); e.preventDefault(); }
    });
    on(window, 'keyup', e => teclas.delete((e.key || '').toLowerCase()));
    on(window, 'blur', () => { teclas.clear(); arrastre = null; });

    function controlesNormales(dt) {
        const t = k => (teclas.has(k) ? 1 : 0), p = rig.position;
        yaw += (t('arrowleft') + t('q') - t('arrowright') - t('e')) * 1.8 * dt;
        let mx = t('d') - t('a') + joy.x, mz = t('s') + t('arrowdown') - t('w') - t('arrowup') + joy.y;
        const n = Math.hypot(mx, mz); if (n > 1) { mx /= n; mz /= n; }
        if (enMiSitio && (n > 0.05 || destino)) { const d = destino; miSitio(false); destino = d; } // al querer andar, se levanta
        if (n > 0.05 || destino) alturaPlano = 0; // al andar, la cámara vuelve a la altura de los ojos
        if (giroPend) { const g = Math.sign(giroPend) * Math.min(Math.abs(giroPend), 2.4 * dt); yaw += g; giroPend -= g; if (Math.abs(giroPend) < 1e-4) giroPend = 0; }
        if (n > 0.05) {
            destino = null; giroPend = 0; const s = Math.sin(yaw), c = Math.cos(yaw);
            col2d.mover(p, (mx * c + mz * s) * VEL * dt, (-mx * s + mz * c) * VEL * dt);
        } else if (destino) {
            const dx = destino.x - p.x, dz = destino.z - p.z, d = Math.hypot(dx, dz), paso = Math.min(d, (destino.vel || 3) * dt), ax = p.x, az = p.z;
            if (d < 0.03) destino = null;
            else { col2d.mover(p, dx / d * paso, dz / d * paso); if (Math.hypot(p.x - ax, p.z - az) < paso * 0.15) destino = null; }
        }
        p.y = alturaPlano + alturaSuelo; rig.rotation.y = yaw; camera.position.set(0, alturaOjos, 0); camera.rotation.set(pitch, 0, 0);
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
    let giroListo = true, alinear = false, trazoVR = null;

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
            const t = h.object.userData.tiza;
            if (t && h.distance < ALCANCE && h.uv) { // gatillo = tiza; con el agarre apretado, borrador
                t.pz.herramienta({ modo: c.userData.agarra ? 'borrador' : 'tiza' });
                trazoVR = { c, t }; t.pz.empezar(h.uv.x, h.uv.y); return;
            }
            if (esPulsable(h)) activar(h.object, h);
            else if (suelos.includes(h.object) && puedeIr(h.point.x, h.point.z)) moverCabezaA(h.point.x, h.point.z);
        });
        on(c, 'selectend', () => { if (trazoVR?.c === c) { trazoVR.t.pz.terminar(); trazoVR = null; } });
        on(c, 'squeezestart', () => { c.userData.agarra = true; });
        on(c, 'squeezeend', () => { c.userData.agarra = false; });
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
        if (trazoVR) { // escribiendo en la pizarra
            rayoDe(trazoVR.c); const h = ray.intersectObject(trazoVR.t.malla, false)[0];
            if (h?.uv && h.distance < ALCANCE) trazoVR.t.pz.seguir(h.uv.x, h.uv.y); else trazoVR.t.pz.terminar();
        }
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
        rig.position.y = baseVR + alturaSuelo;
        const c = cabeza(); negro.visible = col2d.enMuro(c.x, c.z) || !col2d.enSala(c.x, c.z); // no se ve a través de las paredes
        mandos.forEach(k => {
            if (!k.userData.fuente) return;
            rayoDe(k); const hit = apuntado(false); k.userData.laser.scale.z = Math.min(hit ? hit.distance : 4, 6);
        });
    }
    async function entrarVR() {
        const ses = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });
        const poner = tipo => { renderer.xr.setReferenceSpaceType(tipo); baseVR = tipo === 'local' ? OJOS : 0; rig.position.y = baseVR; return renderer.xr.setSession(ses); };
        try { await poner('local-floor'); }
        catch { try { await poner('local'); } catch (e) { try { ses.end(); } catch { /* */ } throw e; } }
    }
    on(renderer.xr, 'sessionstart', () => {
        renderer.xr.setFoveation(1);
        scene.background = CIELO; capa.style.display = 'none';
        visibilidadPantallas();
        camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); rig.rotation.y = yaw; alinear = true;
        teclas.clear(); arrastre = null; destino = null; cb.onVR?.(true);
    });
    on(renderer.xr, 'sessionend', () => {
        const h = cabeza(), ok = col2d.libre(h.x, h.z); camera.getWorldDirection(v1);
        yaw = Math.atan2(-v1.x, -v1.z); pitch = 0;
        rig.position.set(ok ? h.x : cole.inicio.x, 0, ok ? h.z : cole.inicio.z);
        tp.mano = null; tp.ok = false;
        scene.background = null; capa.style.display = '';
        visibilidadPantallas();
        [panel.mesh, marca, arco, negro, vineta.mesh].forEach(o => { o.visible = false; });
        if (!fin) { medir(); cb.onVR?.(false); }
    });

    // ── Pantallas con la web de verdad ───────────────────────────────────────
    // La web es un <iframe> en una capa DETRÁS del lienzo; cada fotograma se deforma (matrix3d) para que
    // encaje en las 4 esquinas de la pantalla vistas por la cámara. La pantalla se dibuja como un «hueco»
    // (alfa 0) que deja verla: lo que esté delante la tapa como cualquier objeto.
    // Al pulsarla, la vista se pone delante («sentarse») y el iframe pasa a una transformación 2D sin
    // perspectiva: los navegadores no siempre aciertan el clic sobre un elemento en perspectiva
    // (p. ej. con el escalado de Windows al 125 %), y así el clic llega siempre. El iframe no se mueve
    // de sitio en el DOM, así que la web no se recarga.
    const capa = document.createElement('div');
    capa.style.cssText = 'position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none';
    div.insertBefore(capa, lienzo);
    let ancho = 1, alto = 1;
    const matHueco = guardar(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, blending: THREE.NoBlending }));
    function encender(p) {
        if (p.el) return;
        p.W = 1280; p.H = Math.round(p.W * p.h / p.w);
        const el = document.createElement('iframe');
        el.src = p.web.url; el.title = p.web.titulo || 'Web'; el.allow = 'fullscreen; autoplay; microphone; camera'; el.allowFullscreen = true;
        el.style.cssText = `position:absolute;left:0;top:0;width:${p.W}px;height:${p.H}px;border:0;background:#fff;transform-origin:0 0;pointer-events:none;display:none`;
        capa.appendChild(el); p.el = el;
        p.malla.updateMatrixWorld();
        p.hueco = new THREE.Mesh(p.malla.geometry, matHueco); p.malla.matrixWorld.decompose(p.hueco.position, p.hueco.quaternion, p.hueco.scale);
        p.hueco.userData.pantalla = p; scene.add(p.hueco); pulsables.push(p.hueco); visibilidadPantallas();
    }
    /** Resuelve A·x = b (8×8) por Gauss con pivote. */
    function resolver(A, b) {
        const n = b.length, M = A.map((fila, i) => [...fila, b[i]]);
        for (let c = 0; c < n; c++) {
            let piv = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[piv][c])) piv = i;
            if (Math.abs(M[piv][c]) < 1e-12) return null;
            [M[c], M[piv]] = [M[piv], M[c]];
            for (let i = 0; i < n; i++) if (i !== c) { const k = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= k * M[c][j]; }
        }
        return M.map((fila, i) => fila[n] / fila[i]);
    }
    /** matrix3d que lleva el rectángulo W×H a los 4 puntos q (arriba-izq., arriba-der., abajo-der., abajo-izq.). */
    function homografia(W, H, q) {
        const A = [], b = [];
        [[0, 0], [W, 0], [W, H], [0, H]].forEach(([x, y], i) => {
            const [u, v] = q[i];
            A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
            A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
        });
        const h = resolver(A, b); if (!h) return null;
        return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
    }
    const ESQUINAS = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    function colocarWebs() {
        if (renderer.xr.isPresenting) return;
        for (const p of pantallas) {
            if (!p.el || leccion) continue;
            const q = [];
            for (const [sx, sy] of ESQUINAS) {
                v1.set(sx * p.w / 2, sy * p.h / 2, 0).applyMatrix4(p.malla.matrixWorld);
                v3.copy(v1).applyMatrix4(camera.matrixWorldInverse);
                if (v3.z > -0.06 || v3.length() > 25) break; // detrás de la cámara o muy lejos
                v1.project(camera); q.push([(v1.x + 1) / 2 * ancho, (1 - v1.y) / 2 * alto]);
            }
            if (q.length < 4) { p.el.style.display = 'none'; continue; }
            const usando = sentado === p && !anim;
            const t = usando // delante y de frente: transformación plana (el clic llega siempre)
                ? `matrix(${(q[1][0] - q[0][0]) / p.W},0,0,${(q[3][1] - q[0][1]) / p.H},${q[0][0]},${q[0][1]})`
                : homografia(p.W, p.H, q);
            if (!t) { p.el.style.display = 'none'; continue; }
            p.el.style.display = ''; p.el.style.transform = t; p.el.style.pointerEvents = usando ? 'auto' : 'none';
        }
    }
    // ── Lección: la diapositiva (un canvas) tapa la web en todas las pantallas ──
    let leccion = false, texDiapo = null;
    const matDiapo = guardar(new THREE.MeshBasicMaterial({ toneMapped: false }));
    limpiezas.push(() => texDiapo?.dispose());
    function visibilidadPantallas() {
        const vr = renderer.xr.isPresenting;
        pantallas.forEach(p => {
            if (p.diapo) p.diapo.visible = leccion;
            p.malla.visible = !leccion && (vr || !p.hueco); // la imagen: en VR o si la web aún no se ha abierto
            if (p.hueco) p.hueco.visible = !leccion && !vr;
            if (p.el && leccion) p.el.style.display = 'none';
        });
    }
    /** Muestra el canvas de la diapositiva en las pantallas (null = volver a la web). */
    function mostrarDiapositiva(canvas) {
        if (canvas) {
            if (texDiapo?.image !== canvas) {
                texDiapo?.dispose(); texDiapo = new THREE.CanvasTexture(canvas);
                texDiapo.colorSpace = THREE.SRGBColorSpace; texDiapo.anisotropy = 8; matDiapo.map = texDiapo; matDiapo.needsUpdate = true;
            }
            texDiapo.needsUpdate = true;
            pantallas.forEach(p => {
                if (p.diapo) return;
                p.malla.updateMatrixWorld();
                p.diapo = new THREE.Mesh(p.malla.geometry, matDiapo); p.malla.matrixWorld.decompose(p.diapo.position, p.diapo.quaternion, p.diapo.scale);
                p.diapo.translateZ(0.002); p.diapo.userData.diapo = p; scene.add(p.diapo); pulsables.push(p.diapo);
            });
        }
        if (leccion !== !!canvas && sentado && !sentado.tiza) levantarse(); // cambia lo que se ve en la pantalla en la que estaba
        leccion = !!canvas; visibilidadPantallas();
    }
    let sentado = null, anim = null, antesDeSentarse = null;
    // ── Planos de cámara (estudio de grabación) ──
    /** Lleva la cámara (suave) a `desde` mirando a `hacia` ({x,y,z} en metros; y = altura de los ojos). */
    function encuadrar(desde, hacia, seg = 1.1) {
        if (renderer.xr.isPresenting) return;
        if (sentado) { sentado = null; trazo = null; lienzo.style.pointerEvents = ''; lienzo.style.cursor = 'grab'; cb.onSentado?.(null); }
        const dx = hacia.x - desde.x, dy = hacia.y - desde.y, dz = hacia.z - desde.z;
        const y = desde.y - alturaOjos; destino = null;
        animar({ x: desde.x, y, z: desde.z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }, () => { alturaPlano = y; }, seg);
    }
    /** Delante de una pantalla o pizarra, a la distancia justa para que llene el encuadre. */
    function frenteA(malla, w, h, margen = 1.15) {
        const c = new THREE.Vector3(), q = new THREE.Quaternion(); malla.getWorldPosition(c); malla.getWorldQuaternion(q);
        const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q); n.y = 0; n.normalize();
        const tan = Math.tan(rad(camera.fov) / 2), d = Math.max(h / 2 / tan, w / 2 / (tan * camera.aspect)) * margen;
        return [{ x: c.x + n.x * d, y: c.y, z: c.z + n.z * d }, { x: c.x, y: c.y, z: c.z }];
    }
    const aula = col2d.enSala(cole.inicio.x, cole.inicio.z) || cole.salas[0];
    const PLANOS = {
        general: { nombre: '🎥 General', ir() { const [x0, z0, x1, z1] = aula.rect; encuadrar({ x: x1 - 0.45, y: Math.min(aula.alto - 0.25, 2.2), z: z1 - 0.4 }, { x: (x0 + x1) / 2 - 0.4, y: 0.9, z: (z0 + z1) / 2 - 1.2 }); } },
        frente: { nombre: '👀 Desde delante', ir() { const [x0, z0, x1, z1] = aula.rect; encuadrar({ x: (x0 + x1) / 2 + 0.6, y: 1.85, z: z0 + 0.9 }, { x: (x0 + x1) / 2, y: 0.8, z: (z0 + z1) / 2 + 0.6 }); } },
        pantalla: { nombre: '📺 Pantalla', ir() { const p = [...pantallas].sort((a, b) => b.w * b.h - a.w * a.h)[0]; if (p) { const [d, h] = frenteA(p.malla, p.w, p.h, 1.08); encuadrar(d, h); } } },
        pizarra: { nombre: '✏️ Pizarra', ir() { const t = tizas[0]; if (t) { const [d, h] = frenteA(t.malla, t.w, t.h, 1.08); encuadrar(d, h); } } },
        pantallaPizarra: { nombre: '🖼️ Pantalla y pizarra', ir() {
            const ps = [pantallas[pantallas.length - 1], tizas[0]].filter(Boolean).map(k => k.malla); if (!ps.length) return;
            const b = new THREE.Box3(); ps.forEach(k => b.expandByObject(k)); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
            const q = new THREE.Quaternion(); ps[0].getWorldQuaternion(q); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q); n.y = 0; n.normalize();
            const tan = Math.tan(rad(camera.fov) / 2), d = Math.max(s.y / 2 / tan, Math.max(s.x, s.z) / 2 / (tan * camera.aspect)) * 1.15;
            encuadrar({ x: c.x + n.x * d, y: c.y + 0.1, z: c.z + n.z * d }, { x: c.x, y: c.y, z: c.z });
        } },
        profe: { nombre: '👩‍🏫 La profe', ir() {
            const p = profe?.malla.visible ? profe : null, mesa = cole.muebles.find(k => k.tipo === 'mesaProfe');
            const o = p ? { x: p.d.x, z: p.d.z, g: rad(p.d.giro), y: p.ojos.pie } : mesa ? { x: mesa.x, z: mesa.z, g: rad(mesa.giro || 0) + Math.PI, y: 1.0 } : null;
            if (!o) return;
            encuadrar({ x: o.x + Math.sin(o.g) * 1.9 + Math.cos(o.g) * 0.5, y: o.y + 0.05, z: o.z + Math.cos(o.g) * 1.9 - Math.sin(o.g) * 0.5 }, { x: o.x, y: o.y - 0.25, z: o.z });
        } },
    };
    function animar(hasta, alAcabar, seg) { anim = { t: 0, desde: { x: rig.position.x, y: rig.position.y, z: rig.position.z, yaw, pitch }, hasta, alAcabar, seg: seg || 0.7 }; }
    /** Ponerse delante de una pantalla con web (`p.web`) o de la pizarra de tiza (`p.tiza`) para usarla. */
    function sentarse(p) {
        const usaWeb = p.web && !leccion;
        if (usaWeb) encender(p);
        const c = new THREE.Vector3(), q = new THREE.Quaternion(); p.malla.getWorldPosition(c); p.malla.getWorldQuaternion(q);
        const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q); n.y = 0; n.normalize();
        const tan = Math.tan(rad(camera.fov) / 2), d = Math.max(p.h / 2 / tan, p.w / 2 / (tan * camera.aspect)) * (p.tiza ? 1.28 : 1.2); // que quepa entera, con sitio para la barra de arriba
        if (!sentado) antesDeSentarse = { x: rig.position.x, y: 0, z: rig.position.z, yaw, pitch };
        sentado = p; destino = null; alturaPlano = 0; teclas.clear(); joy.x = joy.y = 0;
        animar({ x: c.x + n.x * d, y: c.y - alturaOjos, z: c.z + n.z * d, yaw: Math.atan2(n.x, n.z), pitch: 0 });
        if (usaWeb) lienzo.style.pointerEvents = 'none'; // el ratón va a la web
        lienzo.style.cursor = p.tiza ? 'crosshair' : usaWeb ? 'grab' : 'pointer';
        cb.onSentado?.(p.tiza ? { tipo: 'tiza' } : usaWeb ? { tipo: 'web', web: p.web } : { tipo: 'diapo' });
    }
    function levantarse() {
        if (!sentado) return;
        sentado = null; trazo = null; lienzo.style.pointerEvents = ''; lienzo.style.cursor = 'grab';
        animar(antesDeSentarse); cb.onSentado?.(null);
    }
    function pasoAnimacion(dt) {
        const a = anim; a.t = Math.min(1, a.t + dt / a.seg);
        const k = a.t * a.t * (3 - 2 * a.t), L = (u, v) => u + (v - u) * k;
        let dy = a.hasta.yaw - a.desde.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); // por el lado corto
        rig.position.set(L(a.desde.x, a.hasta.x), L(a.desde.y, a.hasta.y), L(a.desde.z, a.hasta.z));
        yaw = a.desde.yaw + dy * k; pitch = L(a.desde.pitch, a.hasta.pitch);
        rig.rotation.y = yaw; camera.position.set(0, alturaOjos, 0); camera.rotation.set(pitch, 0, 0); rig.updateMatrixWorld(true);
        if (a.t >= 1) { anim = null; a.alAcabar?.(); }
    }

    // ── Bucle ────────────────────────────────────────────────────────────────
    function medir() {
        if (renderer.xr.isPresenting) return;
        const w = div.clientWidth || 1, h = div.clientHeight || 1;
        renderer.setSize(w, h, false); ancho = w; alto = h; camera.aspect = w / h; camera.fov = w < h ? 80 : 68; camera.updateProjectionMatrix();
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
        } else if (anim) pasoAnimacion(dt);
        else if (!sentado) controlesNormales(dt);
        if (!sentado && saltosOn && !cole.escalerasAndables) mirarSaltos(); // con escaleras andables se sube y se baja andando
        if (!sentado && !anim) pisarEscaleras();
        for (const f of alPaso) f(dt, t);
        animarPersonas(dt);
        for (const e of objetosClase) e.obj.paso(dt);
        for (const e of modelosAula) if (e.gira && e.giro) e.giro.rotation.y += dt * 0.35;
        for (const p of puertas) {
            const o = p.abierta ? 1 : 0; p.t += Math.sign(o - p.t) * Math.min(Math.abs(o - p.t), dt * 1.8);
            const k = p.t * p.t * (3 - 2 * p.t);
            if (p.corredera) p.pivote.position.x = -k * p.corredera; else p.pivote.rotation.y = -p.sentido * k * 1.6;
            p.bloque.activo = p.t < 0.6;
        }
        const h = cabeza();
        iconos.forEach((m, i) => { m.position.y = (m.userData.info.y || 1.35) + Math.sin(t / 600 + i) * 0.03; m.rotation.y = Math.atan2(h.x - m.position.x, h.z - m.position.z); });
        const s = col2d.enSala(h.x, h.z); if (s && s !== salaActual) { salaActual = s; cb.onSala?.(s); }
        for (const k of tizas) if (k.sucio) { k.sucio = false; k.tex.needsUpdate = true; }
        renderer.render(scene, camera);
        colocarWebs();
    }
    renderer.setAnimationLoop(cuadro);

    return {
        irASala, entrarVR, levantarse, joystick(x, y) { joy.x = x; joy.y = y; },
        /** Órdenes de voz (moverse por voz): andar m metros (negativo = atrás; Infinity = hasta chocar), girar g grados
         *  (positivo = izquierda), parar, y abrir/cerrar la puerta más cercana. Sin efecto sentado o en VR. */
        voz: {
            andar(m) {
                if (sentado || renderer.xr.isPresenting) return false;
                if (enMiSitio) miSitio(false);
                const d = Math.sign(m) * Math.min(Math.abs(m), 40), p = rig.position;
                destino = { x: p.x - Math.sin(yaw) * d, z: p.z - Math.cos(yaw) * d, vel: 1.4 }; alturaPlano = 0; return true;
            },
            girar(g) { if (sentado || renderer.xr.isPresenting) return false; giroPend += rad(g); return true; },
            parar() { destino = null; giroPend = 0; },
            ocupado: () => !!destino || !!giroPend,
            puerta(abrir = true) {
                const h = cabeza();
                const p = puertas.filter(q => !(q.cerrojo && !desbloqueadas.has(q.cerrojo)))
                    .map(q => ({ q, d: Math.hypot(h.x - q.bloque.x, h.z - q.bloque.z) })).filter(o => o.d < 2.8).sort((a, b) => a.d - b.d)[0];
                if (!p) return false;
                if (!abrir && p.d < 0.6) return false; // no se cierra con alguien en medio
                p.q.abierta = abrir; return true;
            },
        },
        /** Quita el cerrojo `id` (y abre esas puertas si `abrir`). */
        desbloquear(id, abrir = true) { desbloqueadas.add(id); puertas.forEach(p => { if (p.cerrojo === id && abrir) p.abierta = true; }); },
        /** Posición de las puertas con cerrojo (para poner cosas delante: regalos, carteles…). */
        puertasCerrojo: () => puertas.filter(p => p.cerrojo).map(p => { p.pivote.parent.updateMatrixWorld(); const v = new THREE.Vector3(); p.pivote.parent.getWorldPosition(v); return { id: p.cerrojo, x: v.x, z: v.z }; }),
        /** Para módulos que dibujan y animan cosas en la escena (simulacro de incendio). */
        interno: {
            THREE, scene, camera, col2d, cole, cabeza: () => cabeza().clone(), ir, encuadrar, alPaso,
            enVR: () => renderer.xr.isPresenting,
            /** Hace pulsable una malla (ya en la escena): al pulsarla se llama a `fn`. */
            pulsable(m, fn) { m.userData.accion = fn; if (!pulsables.includes(m)) pulsables.push(m); },
            quitarPulsable(m) { const i = pulsables.indexOf(m); if (i >= 0) pulsables.splice(i, 1); },
            saltos(v) { saltosOn = v; }, abrirPuertas(v) { puertas.forEach(p => { p.abierta = v; }); },
            ojos(h) { alturaOjos = h ?? (yo ? yo.ojos.pie : OJOS); },
            verPersonas(v) { personas.forEach(p => { p.malla.visible = v ? (p === profe ? !!yo : p !== yo) : false; }); },
        },
        /** La pizarra de tiza (ver pizarraTiza.js), o null si el cole no tiene. */
        pizarra: tizas[0]?.pz || null,
        /** Ir a la pizarra de tiza a escribir. */
        mostrarDiapositiva,
        /** Alumnos: postura de uno (id) o de todos (id = null; el profe no se sienta). */
        postura(id, cambios) { (id == null ? personas.filter(p => !p.d.profe) : personas.filter(p => p.d.id === id)).forEach(p => postura(p, cambios)); },
        persona: id => { const p = personas.find(k => k.d.id === id); return p ? datosPersona(p) : null; },
        serPersona, miSitio, ponerObjetos, irAObjeto, ponerModelos,
        /** Ponerse delante de un modelo del Visor 3D. */
        irAModelo(pid) {
            const e = modelosAula.find(k => k.pid === pid); if (!e || renderer.xr.isPresenting) return;
            const s = e.soporte.position, a = e.soporte.rotation.y, y = (e.caja?.position.y || 1) + 0.2;
            // en diagonal y desde arriba (delante suele haber alumnos), por el lado que quede dentro de la misma sala
            const sala = col2d.enSala(s.x, s.z), en = b => ({ x: s.x + Math.sin(b) * 1.35, z: s.z + Math.cos(b) * 1.35 });
            const p = [a + 0.85, a - 0.85, a].map(en).find(q => col2d.enSala(q.x, q.z) === sala && !col2d.enMuro(q.x, q.z)) || en(a);
            encuadrar({ x: p.x, y: Math.max(1.45, y + 0.55), z: p.z }, { x: s.x, y, z: s.z });
        },
        /** Pausar el dibujo (mientras está abierto el Visor 3D encima: dos escenas a la vez pesan). */
        pausar(si) { renderer.setAnimationLoop(si || fin ? null : cuadro); },
        // ── Escena (diálogos de la clase conjunta) ──
        /** Alumno del pupitre donde está el objeto (o null si está en el suelo). */
        actorDeObjeto: id => { const e = objetosClase.find(k => k.id === id); return e?.actor != null && personas.some(p => p.d.id === e.actor) ? e.actor : null; },
        alumnosLibres: () => personas.filter(p => !p.d.profe && p !== yo).map(p => p.d.id),
        tocarObjeto(id) { objetosClase.find(k => k.id === id)?.obj.tocar(); },
        hablando(id, si) { const p = personas.find(k => k.d.id === id); if (p) p.habla = !!si; },
        /** Durante la escena se ve a la profe aunque seas tú. */
        verProfe(si) { if (profe) profe.malla.visible = si || !!yo; },
        /** Plano de una persona (de frente, que se vea también su pupitre). */
        planoPersona(id) {
            const p = personas.find(k => k.d.id === id); if (!p) return;
            const g = rad(p.d.giro), d = p.d.profe ? 2.0 : 1.75, lado = 0.35, ojo = p.ojos.pie;
            encuadrar({ x: p.d.x + Math.sin(g) * d + Math.cos(g) * lado, y: ojo + 0.25, z: p.d.z + Math.cos(g) * d - Math.sin(g) * lado }, { x: p.d.x + Math.sin(g) * 0.25, y: ojo - 0.3, z: p.d.z + Math.cos(g) * 0.25 }, 0.9);
        },
        datosActor: id => { const p = personas.find(k => k.d.id === id); return p ? { sexo: p.d.sexo, profe: !!p.d.profe } : null; },
        /** Cambia la web de la pizarra digital (la pantalla más grande): Canva, YouTube… Se ve al momento si ya estaba abierta. */
        ponerWeb(url, titulo = '') {
            const p = [...pantallas].sort((x, y) => y.w * y.h - x.w * x.h)[0]; if (!p || p.web.url === url) return;
            p.web = { ...p.web, url, titulo: titulo || p.web.titulo };
            if (p.el) { p.el.src = url; p.el.title = p.web.titulo; }
            else if (!renderer.xr.isPresenting) encender(p); // que se vea ya desde lejos
        },
        /** Ponerse delante de la pantalla más grande (la pizarra digital). */
        irAPantalla() { const p = [...pantallas].sort((a, b) => b.w * b.h - a.w * a.h)[0]; if (p && !renderer.xr.isPresenting) sentarse(p); },
        /** Planos de cámara para grabar: [{ id, nombre }] y plano(id). */
        planos: () => Object.entries(PLANOS).filter(([id]) => (id !== 'pizarra' && id !== 'pantallaPizarra') || tizas.length).map(([id, p]) => ({ id, nombre: p.nombre })),
        plano(id) { PLANOS[id]?.ir(); },
        /** Ocultar los puntos «i» (en el estudio de grabación estorban). */
        verIconos(v) { iconos.forEach(k => { k.visible = v; }); },
        /** El lienzo 3D (para grabarlo cuando no se puede capturar la pestaña). */
        lienzo,
        irAPizarra() { if (tizas[0] && !renderer.xr.isPresenting) sentarse(tizas[0]); },
        /** Dónde está (para volver al mismo sitio al recolocar la clase). */
        posicion() { const p = sentado ? antesDeSentarse : { x: rig.position.x, z: rig.position.z, yaw }; return { x: p.x, z: p.z, giro: p.yaw * 180 / Math.PI }; },
        // Para comprobar desde la consola en desarrollo (el navegador automatizado casi no dibuja fotogramas)
        _ir: ir,
        _frames(n = 1) { for (let i = 0; i < n; i++) cuadro(tAntes + 33); },
        _puertas(v) { puertas.forEach(p => { p.abierta = v; }); },
        _info: () => ({ x: rig.position.x, z: rig.position.z, yaw, sala: salaActual?.id, llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }),
        destruir() {
            fin = true; renderer.setAnimationLoop(null);
            renderer.xr.getSession()?.end().catch(() => { });
            limpiezas.forEach(f => f()); liberables.forEach(o => o.dispose());
            panel.liberar(); tizas.forEach(t => t.pz.liberar()); quitarObjetos(); quitarModelos(); turnoModelos++;
            cacheGLB.forEach(p => p.then(g => g.scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(x => { Object.values(x).forEach(v => v?.isTexture && v.dispose()); x.dispose(); }); } })).catch(() => { })); vineta.mesh.geometry.dispose(); vineta.mesh.material.dispose();
            renderer.dispose(); lienzo.remove(); capa.remove();
        },
    };
}
