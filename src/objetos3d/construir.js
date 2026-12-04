// Del código leído (lenguaje.js) a three.js, y sus animaciones.
//   modo 'editar': una malla por pieza (para elegirlas y moldearlas con el ratón)
//   modo 'jugar' : piezas fundidas por grupo con nombre (pocas llamadas de dibujo, para la clase y las Quest)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sonar } from './sonidos';

const rad = g => g * Math.PI / 180;

export function geometriaPieza({ tipo, medidas: m }) {
    switch (tipo) {
        case 'caja': return new THREE.BoxGeometry(m[0], m[1], m[2]);
        case 'esfera': return new THREE.SphereGeometry(m[0], 20, 14);
        case 'cilindro': return new THREE.CylinderGeometry(m[0], m[0], m[1], 20);
        case 'cono': return new THREE.ConeGeometry(m[0], m[1], 20);
        case 'piramide': return new THREE.ConeGeometry(m[0] / Math.SQRT2, m[1], 4).rotateY(Math.PI / 4);
        case 'toro': return new THREE.TorusGeometry(m[0], m[1], 10, 24);
        case 'capsula': return new THREE.CapsuleGeometry(m[0], Math.max(0.001, m[1] - 2 * m[0]), 4, 12);
        default: return new THREE.BoxGeometry(0.1, 0.1, 0.1);
    }
}
const e = new THREE.Euler(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4();
/** Matrices de cada copia de la pieza (repetir: desplazada `cada` y girada `girando` alrededor del eje vertical). */
export function matricesPieza(p) {
    const out = [];
    for (let k = 0; k < p.repetir.n; k++) {
        const m = new THREE.Matrix4().makeRotationY(rad(p.repetir.girando * k));
        m.multiply(mA.makeTranslation(p.en[0] + p.repetir.cada[0] * k, p.en[1] + p.repetir.cada[1] * k, p.en[2] + p.repetir.cada[2] * k));
        m.multiply(mB.makeRotationFromEuler(e.set(rad(p.giro[0]), rad(p.giro[1]), rad(p.giro[2]))));
        out.push(m);
    }
    return out;
}
function pintar(geo, hex) {
    const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
}

/**
 * Construye el objeto. `opc` = { modo: 'editar' | 'jugar', alDecir(texto), sonido: true }.
 * Devuelve { grupo, mallas (modo editar), tamano: Vector3, tocar(), paso(dt), liberar() }.
 */
export function crearObjeto(modelo, opc = {}) {
    const modo = opc.modo || 'jugar', grupo = new THREE.Group(), efecto = new THREE.Group(); grupo.add(efecto);
    const liberables = [], mallas = [];
    // Un «pivote» por cada nombre de pieza (y '' = el objeto entero), para poder animarlos por separado
    const pivotes = new Map([['', { obj: efecto, brillo: [], normales: [] }]]);
    const nombres = [...new Set(modelo.piezas.map(p => p.nombre).filter(Boolean))];
    const caja = new THREE.Box3();

    // centro de cada grupo con nombre (para que gire sobre sí mismo)
    const centros = new Map();
    for (const n of nombres) {
        const b = new THREE.Box3();
        modelo.piezas.filter(p => p.nombre === n).forEach(p => { const g = geometriaPieza(p); matricesPieza(p).forEach(m => { g.computeBoundingBox(); b.union(g.boundingBox.clone().applyMatrix4(m)); }); g.dispose(); });
        const c = b.getCenter(new THREE.Vector3()), o = new THREE.Group(); o.position.copy(c); efecto.add(o);
        centros.set(n, c); pivotes.set(n, { obj: o, brillo: [], normales: [] });
    }

    if (modo === 'editar') {
        modelo.piezas.forEach((p, i) => {
            const geo = geometriaPieza(p); liberables.push(geo);
            matricesPieza(p).forEach((m, k) => {
                const mat = p.brillo ? new THREE.MeshBasicMaterial({ color: p.color }) : new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.55 });
                liberables.push(mat);
                const malla = new THREE.Mesh(geo, mat); malla.applyMatrix4(m);
                malla.userData = { pieza: i, copia: k }; efecto.add(malla); mallas.push(malla);
                geo.computeBoundingBox(); caja.union(geo.boundingBox.clone().applyMatrix4(m));
            });
        });
    } else {
        // por grupo y por «brillo»: una malla fundida con color por vértice
        const lotes = new Map();
        modelo.piezas.forEach(p => {
            const geo = geometriaPieza(p), c = centros.get(p.nombre);
            const clave = `${p.nombre}|${p.brillo}`;
            if (!lotes.has(clave)) lotes.set(clave, []);
            matricesPieza(p).forEach(m => {
                let g = geo.clone().applyMatrix4(m);
                if (g.index) { const ni = g.toNonIndexed(); g.dispose(); g = ni; } // todas igual para poder fundirlas
                g.deleteAttribute('uv'); pintar(g, p.color);
                if (c) g.translate(-c.x, -c.y, -c.z); // relativo al centro de su grupo
                lotes.get(clave).push(g);
                geo.computeBoundingBox(); caja.union(geo.boundingBox.clone().applyMatrix4(m));
            });
            geo.dispose();
        });
        for (const [k, gs] of lotes) {
            const [nombre, brillo] = k.split('|'), geo = mergeGeometries(gs); gs.forEach(g => g.dispose()); liberables.push(geo);
            const mat = brillo === 'true' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshLambertMaterial({ vertexColors: true });
            liberables.push(mat);
            const malla = new THREE.Mesh(geo, mat), pv = pivotes.get(nombre);
            pv.obj.add(malla); (brillo === 'true' ? pv.brillo : pv.normales).push(malla); mallas.push(malla);
        }
    }
    if (caja.isEmpty()) caja.set(new THREE.Vector3(), new THREE.Vector3());
    const tamano = caja.getSize(new THREE.Vector3());

    // ── Animación ──
    const estado = new Map([...pivotes.keys()].map(k => [k, { base: pivotes.get(k).obj.position.clone(), acciones: [] }]));
    let t = 0;
    const pivoteDe = n => (n && pivotes.has(n) ? n : '');
    function tocar() {
        for (const a of modelo.alTocar) {
            const k = pivoteDe(a.objetivo);
            if (['girar', 'saltar', 'latir', 'despegar', 'temblar'].includes(a.tipo)) estado.get(k).acciones.push({ tipo: a.tipo, t: 0 });
            else if (a.tipo === 'sonido') { if (opc.sonido !== false) sonar(a.sonido); }
            else if (a.tipo === 'decir') opc.alDecir?.(a.texto);
            else if (a.tipo === 'cambiar color') recolorear(k, a.color);
            else if (a.tipo === 'encender' || a.tipo === 'apagar') pivotes.get(k).brillo.forEach(m => { m.material.color.setScalar(a.tipo === 'encender' ? 1 : 0.35); });
        }
    }
    function recolorear(k, hex) {
        const c = new THREE.Color(hex), ms = k === '' ? mallas : [...pivotes.get(k).normales, ...pivotes.get(k).brillo];
        for (const m of ms) {
            if (modo === 'editar') { m.material.color.copy(c); continue; }
            const a = m.geometry.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b); a.needsUpdate = true;
        }
    }
    const DUR = { girar: 0.8, saltar: 0.6, latir: 0.45, despegar: 2.6, temblar: 0.5 };
    function paso(dt) {
        t += dt;
        for (const [k, est] of estado) {
            const o = pivotes.get(k).obj;
            let y = 0, x = 0, rotY = 0, rotZ = 0, esc = 1;
            for (const s of modelo.siempre) {
                if (pivoteDe(s.objetivo) !== k) continue;
                const v = s.valor;
                if (s.tipo === 'girar') { const ang = rad((v ?? 45) * t); if (s.eje === 'x') o.rotation.x = ang; else if (s.eje === 'z') rotZ += ang; else rotY += ang; }
                else if (s.tipo === 'flotar') y += Math.sin(t * 2.2) * (v ?? 0.02);
                else if (s.tipo === 'latir') esc *= 1 + Math.sin(t * 5) * (v ?? 0.05);
                else if (s.tipo === 'balancear') rotZ += Math.sin(t * 2) * rad(v ?? 10);
                else if (s.tipo === 'parpadear') { const on = Math.sin(t * Math.PI * (v ?? 2)) > 0; pivotes.get(k).brillo.forEach(m => { m.visible = on; }); }
            }
            est.acciones = est.acciones.filter(a => (a.t += dt) < DUR[a.tipo]);
            for (const a of est.acciones) {
                const u = a.t / DUR[a.tipo];
                if (a.tipo === 'girar') rotY += u * u * (3 - 2 * u) * Math.PI * 2;
                if (a.tipo === 'saltar') y += Math.sin(u * Math.PI) * 0.12;
                if (a.tipo === 'latir') esc *= 1 + Math.sin(u * Math.PI) * 0.25;
                if (a.tipo === 'temblar') x += Math.sin(u * 60) * 0.012 * (1 - u);
                if (a.tipo === 'despegar') y += u < 0.55 ? Math.pow(u / 0.55, 2) * 1.4 : (1 - (u - 0.55) / 0.45) * 1.4; // sube y vuelve
            }
            o.position.set(est.base.x + x, est.base.y + y, est.base.z);
            o.rotation.y = rotY; o.rotation.z = rotZ; o.scale.setScalar(esc);
        }
    }
    return {
        grupo, mallas, tamano, tocar, paso,
        liberar() { liberables.forEach(x => x.dispose()); },
    };
}
