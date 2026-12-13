// Simulacro de incendio en el instituto 3D (instituto.js): recorrido de evacuación de cada clase hasta el punto de
// encuentro y cuatro simulaciones: salir en orden o apelotonados, mucho humo, una escalera bloqueada y abrir la
// puerta con la ventana abierta. Es una simulación SENCILLA para explicar en clase, no un cálculo de ingeniería.
//
// Se engancha al motor por `motor.interno` (escena, colisiones, cámara y una lista de funciones por fotograma).
// Caminos: una rejilla de 0,2 m con lo que se puede pisar (salas menos paredes y muebles) y las distancias al punto de
// encuentro (Dijkstra); las escaleras son «atajos» entre las dos plantas (que en el motor están separadas 300 m).
import { dentro } from './geometria';

const CELDA = 0.2, RADIO = 0.15, COSTE_ESCALERA = 12; // metros «equivalentes» de bajar un tramo de escalera
const VERDE = 0x22c55e;

/** null si el cole no es el instituto (sin escaleras ni punto de encuentro). */
export function crearSimulacro(motor) {
    const I = motor?.interno, cole = I?.cole;
    if (!I || !cole?.saltos?.length || !cole.puntoEncuentro) return null;
    const { THREE, scene } = I;
    const objetos = [], liberar = [];
    const poner = o => { scene.add(o); objetos.push(o); return o; };
    const gua = o => { liberar.push(o); return o; };
    const pasos = new Set(); // animaciones activas de este simulacro
    const alPaso = (dt, t) => { for (const f of pasos) f(dt, t); };
    I.alPaso.add(alPaso);

    // ── Rejilla de lo que se puede pisar ──────────────────────────────────────
    const xs = cole.salas.flatMap(s => [s.rect[0], s.rect[2]]), zs = cole.salas.flatMap(s => [s.rect[1], s.rect[3]]);
    const X0 = Math.min(...xs) - 1, Z0 = Math.min(...zs) - 1;
    const NX = Math.ceil((Math.max(...xs) + 1 - X0) / CELDA), NZ = Math.ceil((Math.max(...zs) + 1 - Z0) / CELDA);
    const idx = (x, z) => { const i = Math.floor((x - X0) / CELDA), k = Math.floor((z - Z0) / CELDA); return i < 0 || k < 0 || i >= NX || k >= NZ ? -1 : k * NX + i; };
    const cx = i => X0 + (i % NX + 0.5) * CELDA, cz = i => Z0 + (Math.floor(i / NX) + 0.5) * CELDA;
    const base = new Uint8Array(NX * NZ);
    for (const s of cole.salas) {
        const [a, b, c, d] = s.rect;
        for (let k = Math.max(0, Math.floor((b - Z0) / CELDA)); k < Math.min(NZ, Math.ceil((d - Z0) / CELDA)); k++)
            for (let i = Math.max(0, Math.floor((a - X0) / CELDA)); i < Math.min(NX, Math.ceil((c - X0) / CELDA)); i++) {
                const n = k * NX + i, x = cx(n), z = cz(n); if (x >= a - 1e-6 && x <= c + 1e-6 && z >= b - 1e-6 && z <= d + 1e-6) base[n] = 1; // con el borde: si no, una línea de casillas justo en el límite entre dos salas haría de muro
            }
    }
    const puertasMotor = new Set(I.col2d.puertas.values());
    for (const b of I.col2d.bloques) {
        if (puertasMotor.has(b) || (!b.activo && !b.muro) || b.tipo === 'silla') continue; // puertas (se abren), alumnos sentados y sillas (se meten bajo la mesa)
        const R = Math.hypot(b.hw, b.hd) + RADIO + CELDA;
        for (let k = Math.max(0, Math.floor((b.z - R - Z0) / CELDA)); k <= Math.min(NZ - 1, Math.floor((b.z + R - Z0) / CELDA)); k++)
            for (let i = Math.max(0, Math.floor((b.x - R - X0) / CELDA)); i <= Math.min(NX - 1, Math.floor((b.x + R - X0) / CELDA)); i++) {
                const n = k * NX + i; if (base[n] && dentro(b, cx(n), cz(n), b.muro ? RADIO : 0.1)) base[n] = 0;
            }
    }
    function cercana(x, z, libre = base) { // la celda libre más cercana (los alumnos empiezan en su silla, que está ocupada)
        const i0 = Math.floor((x - X0) / CELDA), k0 = Math.floor((z - Z0) / CELDA);
        for (let r = 0; r < 12; r++) for (let dk = -r; dk <= r; dk++) for (let di = -r; di <= r; di++) {
            if (Math.max(Math.abs(di), Math.abs(dk)) !== r) continue;
            const i = i0 + di, k = k0 + dk; if (i < 0 || k < 0 || i >= NX || k >= NZ) continue;
            if (libre[k * NX + i]) return k * NX + i;
        }
        return -1;
    }

    // ── Distancias al punto de encuentro (con o sin una escalera) ─────────────
    const PE = cole.puntoEncuentro, VEC = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
    function campo(bloqueada = null) {
        const libre = base.slice(), enlaces = new Map(), zona = new Map(); // zona: celda → id de la escalera
        const enlazar = (a, b) => { if (!enlaces.has(a)) enlaces.set(a, []); enlaces.get(a).push(b); };
        for (const s of cole.saltos) {
            const celdas = [];
            for (let z = s.rect[1] + CELDA / 2; z < s.rect[3]; z += CELDA) for (let x = s.rect[0] + CELDA / 2; x < s.rect[2]; x += CELDA) { const n = idx(x, z); if (n >= 0 && libre[n]) celdas.push(n); }
            if (s.id === bloqueada) { celdas.forEach(n => { libre[n] = 0; }); continue; }
            const llegada = cercana(s.ir.x, s.ir.z, libre); if (llegada < 0) continue;
            celdas.forEach(n => { enlazar(n, llegada); enlazar(llegada, n); zona.set(n, s.id); });
            zona.set(llegada, s.id); // (el salto también puede empezar en la llegada de la otra planta)
        }
        const dist = new Float64Array(NX * NZ).fill(Infinity), meta = cercana(PE.x, PE.z, libre);
        // montículo binario de [distancia, celda]
        const h = [], push = (d, n) => { h.push([d, n]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
        const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
        dist[meta] = 0; push(0, meta);
        while (h.length) {
            const [d, n] = pop(); if (d > dist[n]) continue;
            const i = n % NX, k = (n - i) / NX;
            for (const [di, dk, c] of VEC) {
                const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= NX || nk >= NZ) continue;
                const m = nk * NX + ni; if (!libre[m]) continue;
                if (di && dk && (!libre[k * NX + ni] || !libre[nk * NX + i])) continue; // sin cortar esquinas
                const nd = d + c * CELDA; if (nd < dist[m]) { dist[m] = nd; push(nd, m); }
            }
            for (const m of enlaces.get(n) || []) { const nd = d + COSTE_ESCALERA; if (nd < dist[m]) { dist[m] = nd; push(nd, m); } }
        }
        return { dist, libre, enlaces, zona, meta };
    }
    /** Siguiente celda (la de menos distancia alrededor, o el salto de la escalera). */
    function siguiente(C, n) {
        let mejor = n, md = C.dist[n], salto = false;
        const i = n % NX, k = (n - i) / NX;
        for (const [di, dk] of VEC) { const m = (k + dk) * NX + (i + di); if (m >= 0 && m < C.dist.length && C.dist[m] < md && C.libre[m]) { md = C.dist[m]; mejor = m; salto = false; } }
        for (const m of C.enlaces.get(n) || []) if (C.dist[m] + COSTE_ESCALERA <= C.dist[n] + 1e-3 && C.dist[m] < md) { md = C.dist[m]; mejor = m; salto = true; }
        return { n: mejor, salto };
    }
    /** Camino desde (x, z): tramos de puntos (uno por planta) y la escalera usada. */
    function camino(C, x, z) {
        let n = cercana(x, z, C.libre); const tramos = [[]]; let escalera = null, metros = 0;
        if (n < 0 || !isFinite(C.dist[n])) return null;
        metros = C.dist[n];
        for (let p = 0; p < 6000 && n !== C.meta; p++) {
            tramos[tramos.length - 1].push([cx(n), cz(n)]);
            const s = siguiente(C, n); if (s.n === n) break;
            if (s.salto) { escalera = C.zona.get(n) || escalera; tramos.push([]); }
            n = s.n;
        }
        tramos[tramos.length - 1].push([PE.x, PE.z]);
        return { tramos: tramos.filter(t => t.length > 1).map(suavizar), escalera, metros };
    }
    function suavizar(t) { // quita el zigzag de la rejilla: un punto cada ~0,6 m y media móvil
        const r = t.filter((_, i) => i % 3 === 0 || i === t.length - 1);
        return r.map((p, i) => (i === 0 || i === r.length - 1 ? p : [(r[i - 1][0] + p[0] * 2 + r[i + 1][0]) / 4, (r[i - 1][1] + p[1] * 2 + r[i + 1][1]) / 4]));
    }
    // Cada clase baja por SU escalera, la del plano de evacuación (cole.escaleraDe(sala)); para obligar a usarla se
    // calcula el campo con la otra «bloqueada». Los campos se guardan (cuestan ~50 ms).
    const campos = new Map(), campoSin = b => { const k = b || '-'; if (!campos.has(k)) campos.set(k, campo(b)); return campos.get(k); };
    const otras = id => (cole.escaleras || []).map(e => e.id).filter(e => e !== id);
    const oficial = sala => (sala.planta === 1 && cole.escaleraDe ? cole.escaleraDe(sala) : null);
    /** Campo para una clase: por su escalera, o (con `sinEsa`) sin poder usarla. */
    function campoDe(sala, sinEsa = false) {
        const e = oficial(sala); if (!e) return campoSin(null);
        return sinEsa ? campoSin(e) : campoSin(otras(e)[0] || null);
    }

    // ── Las clases: de dónde salen los alumnos ────────────────────────────────
    const enRect = (r, x, z) => x > r[0] && x < r[2] && z > r[1] && z < r[3];
    const clases = cole.salas.filter(s => s.evacuable).map(s => ({ id: s.id, nombre: s.nombre, planta: s.planta, sala: s }));
    function puestos(sala) { // sillas de alumnos (sin la del profe, que está detrás de su mesa) y la mesa del profe
        const r = sala.rect, mesa = cole.muebles.find(m => m.tipo === 'mesaProfe' && enRect(r, m.x, m.z));
        let sillas = cole.muebles.filter(m => m.tipo === 'silla' && enRect(r, m.x, m.z) && !(mesa && Math.hypot(m.x - mesa.x, m.z - mesa.z) < 0.8));
        if (!sillas.length) { // sin pupitres (música, laboratorio, biblioteca…): 16 alumnos repartidos
            const out = []; for (let i = 0; i < 16; i++) out.push({ x: r[0] + 1.2 + (i % 4) * (r[2] - r[0] - 2.4) / 3, z: r[1] + 1.4 + Math.floor(i / 4) * (r[3] - r[1] - 2.8) / 3 });
            sillas = out;
        }
        const c = { x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2 };
        return { alumnos: sillas.map(m => ({ x: m.x, z: m.z })), profe: mesa ? { x: mesa.x, z: mesa.z } : c, centro: c };
    }
    const salaDe = id => cole.salas.find(s => s.id === id);

    // ── Dibujos: flechas del recorrido, fuego, punto de encuentro, alumnos ────
    const geoFlecha = gua(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-0.13, -0.18); s.lineTo(0.13, -0.18); s.lineTo(0.13, 0.02); s.lineTo(0.26, 0.02); s.lineTo(0, 0.3); s.lineTo(-0.26, 0.02); s.lineTo(-0.13, 0.02); s.closePath(); return s; })()).rotateX(-Math.PI / 2));
    const matFlecha = gua(new THREE.MeshBasicMaterial({ color: VERDE, transparent: true, opacity: 0.9, depthWrite: false }));
    let flechas = null, fase = 0;
    function dibujarRecorrido(rec, color = VERDE) {
        quitar(flechas); flechas = null; if (!rec) return;
        const pts = [];
        for (const t of rec.tramos) {
            let resto = 0;
            for (let i = 1; i < t.length; i++) {
                const [ax, az] = t[i - 1], [bx, bz] = t[i], L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue;
                for (let d = resto; d < L; d += 0.8) pts.push([ax + (bx - ax) * d / L, az + (bz - az) * d / L, Math.atan2(bx - ax, bz - az)]);
                resto = (resto - L) % 0.8; if (resto < 0) resto += 0.8;
            }
        }
        matFlecha.color.set(color);
        flechas = poner(new THREE.InstancedMesh(geoFlecha, matFlecha, Math.max(1, pts.length)));
        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
        pts.forEach(([x, z, a], i) => { q.setFromEuler(e.set(0, a + Math.PI, 0)); m.compose(new THREE.Vector3(x, 0.03, z), q, new THREE.Vector3(1, 1, 1)); flechas.setMatrixAt(i, m); });
        flechas.count = pts.length; flechas.frustumCulled = false;
    }
    pasos.add(dt => { fase += dt; matFlecha.opacity = 0.55 + 0.4 * Math.abs(Math.sin(fase * 2.5)); });

    function cartelPE() { // poste con el cartel verde del punto de encuentro
        const g = new THREE.Group(); g.position.set(PE.x, 0, PE.z);
        const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
        x.fillStyle = '#15803d'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; x.font = 'bold 64px "Segoe UI", sans-serif'; x.textAlign = 'center';
        x.fillText('PUNTO DE', 256, 105); x.fillText('ENCUENTRO', 256, 185);
        const tex = gua(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        const tabla = new THREE.Mesh(gua(new THREE.PlaneGeometry(1.2, 0.6)), gua(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })));
        tabla.position.y = 2.2; g.add(tabla);
        g.add(new THREE.Mesh(gua(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8).translate(0, 1.1, 0)), gua(new THREE.MeshLambertMaterial({ color: '#6b7280' }))));
        pasos.add((dt, t) => { const h = I.cabeza(); tabla.rotation.y = Math.atan2(h.x - PE.x, h.z - PE.z); });
        return poner(g);
    }
    cartelPE();

    const matFuego = [0xff7a1a, 0xffb020, 0xff4d00].map(c => gua(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false })));
    const geoLlama = gua(new THREE.ConeGeometry(0.25, 1, 10).translate(0, 0.5, 0));
    function fuego(x, z, tam = 1) {
        const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.tam = tam;
        for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(geoLlama, matFuego[i % 3]); l.position.set((Math.random() - 0.5) * 0.7, 0, (Math.random() - 0.5) * 0.7); l.userData.f = Math.random() * 6; g.add(l); }
        // (sin luz propia: añadir una luz obliga a recompilar todos los materiales y la imagen se para un momento)
        const anim = (dt, t) => g.children.forEach(l => { const k = g.userData.tam * (0.7 + 0.35 * Math.sin(t / 90 + l.userData.f)); l.scale.set(k, k * (1.3 + 0.5 * Math.sin(t / 60 + l.userData.f)), k); });
        pasos.add(anim); g.userData.anim = anim;
        return poner(g);
    }

    const geoAlumno = gua((() => {
        const a = new THREE.CylinderGeometry(0.15, 0.19, 1.1, 10).translate(0, 0.55, 0), b = new THREE.SphereGeometry(0.13, 10, 8).translate(0, 1.27, 0);
        const g = new THREE.BufferGeometry(); // fundir a mano (sin importar utilidades)
        const pa = a.toNonIndexed().attributes, pb = b.toNonIndexed().attributes;
        const pos = new Float32Array([...pa.position.array, ...pb.position.array]), nor = new Float32Array([...pa.normal.array, ...pb.normal.array]);
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        a.dispose(); b.dispose(); return g;
    })());
    const matAlumno = gua(new THREE.MeshLambertMaterial({ color: 0xffffff }));

    // ── Quitar lo de cada simulación ─────────────────────────────────────────
    let limpiezas = [];
    function quitar(o) { if (!o) return; scene.remove(o); const i = objetos.indexOf(o); if (i >= 0) objetos.splice(i, 1); if (o.userData?.anim) pasos.delete(o.userData.anim); }
    function limpiar() {
        limpiezas.forEach(f => f()); limpiezas = [];
        quitar(flechas); flechas = null;
        scene.fog = null; I.ojos(null); I.saltos(true); I.verPersonas(true);
    }

    // ── 1. Recorrido de una clase (y recorrerlo uno mismo, con o sin humo) ────
    let recorridoActual = null;
    function recorrido(id, { bloqueada = false } = {}) {
        const sala = salaDe(id); if (!sala) return null;
        const C = campoDe(sala, bloqueada), p = puestos(sala);
        const rec = camino(C, p.centro.x, p.centro.z);
        recorridoActual = rec; dibujarRecorrido(rec, bloqueada ? 0xf59e0b : VERDE);
        return rec && { metros: Math.round(rec.metros), segundos: Math.round(rec.metros / 1.1), escalera: rec.escalera, nombreEscalera: cole.escaleras?.find(e => e.id === rec.escalera)?.nombre || null };
    }
    /** La cámara recorre el camino actual. `humo`: el humo baja del techo; agacharse con agachar(true). */
    let agachado = false;
    function recorrer({ humo = false, alAcabar } = {}) {
        const rec = recorridoActual; if (!rec || I.enVR()) return;
        let tramo = 0, d = 0, fin = false, nivelHumo = 2.1, t0 = 0;
        const largos = rec.tramos.map(t => t.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - t[i][0], p[1] - t[i][1]), 0));
        const punto = (t, dd) => { for (let i = 1; i < t.length; i++) { const L = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (dd <= L) return [t[i - 1][0] + (t[i][0] - t[i - 1][0]) * dd / L, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * dd / L]; dd -= L; } return t[t.length - 1]; };
        I.saltos(false);
        let capas = [];
        if (humo) {
            const plantas = new Map(); cole.salas.filter(s => s.techo !== false).forEach(s => { const k = s.planta || 0; const r = plantas.get(k) || [Infinity, Infinity, -Infinity, -Infinity]; plantas.set(k, [Math.min(r[0], s.rect[0]), Math.min(r[1], s.rect[1]), Math.max(r[2], s.rect[2]), Math.max(r[3], s.rect[3])]); });
            const mat = gua(new THREE.MeshBasicMaterial({ color: 0x2f2f2f, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false }));
            capas = [...plantas.values()].map(r => { const m = poner(new THREE.Mesh(gua(new THREE.PlaneGeometry(r[2] - r[0], r[3] - r[1]).rotateX(-Math.PI / 2)), mat)); m.position.set((r[0] + r[2]) / 2, nivelHumo, (r[1] + r[3]) / 2); return m; });
            scene.fog = new THREE.Fog(0x3a3a3a, 1, 12);
        }
        const paso = dt => {
            if (fin) return;
            t0 += dt;
            if (humo) {
                nivelHumo = Math.max(1.1, 2.1 - t0 * 0.07); // a los ~7 s ya está a la altura de los ojos capas.forEach(c => { c.position.y = nivelHumo; });
                const h = I.cabeza(), fuera = I.col2d.enSala(h.x, h.z)?.techo === false;
                if (fuera) scene.fog = null;
                else { if (!scene.fog) scene.fog = new THREE.Fog(0x3a3a3a, 1, 12); const dentro = h.y > nivelHumo - 0.05; scene.fog.near = dentro ? 0.2 : 1.5; scene.fog.far = dentro ? 2.6 : 9; }
            }
            const v = agachado ? 0.7 : 1.2; d += v * dt;
            while (tramo < rec.tramos.length && d > largos[tramo]) { d -= largos[tramo]; tramo++; }
            if (tramo >= rec.tramos.length) { fin = true; pasos.delete(paso); I.saltos(true); alAcabar?.(); return; }
            const t = rec.tramos[tramo], [x, z] = punto(t, d), [ax, az] = punto(t, Math.min(largos[tramo], d + 1.5));
            I.ir({ x, z, giro: Math.atan2(-(ax - x), -(az - z)) * 180 / Math.PI });
        };
        pasos.add(paso);
        limpiezas.push(() => { pasos.delete(paso); capas.forEach(quitar); agachado = false; });
    }
    function agachar(v) { agachado = v; I.ojos(v ? 0.85 : null); }

    // ── 2. Evacuación de toda la clase: en orden o apelotonados ──────────────
    function evacuar(id, modo, alCambiar) {
        const sala = salaDe(id); if (!sala) return;
        const C = campoDe(sala), p = puestos(sala), orden = modo === 'orden';
        // azar con semilla (la misma clase da siempre lo mismo: se puede comparar y explicar)
        let semilla = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
        I.abrirPuertas(true); I.verPersonas(false);
        const gente = p.alumnos.map((a, i) => ({ ...a, i, profe: false })).concat([{ ...p.profe, i: p.alumnos.length, profe: true }]);
        // en orden: salen por filas, el primero el más cercano a la puerta; el profe, el último (cierra ventanas y puerta)
        const dIni = g => { const n = cercana(g.x, g.z, C.libre); return n < 0 ? Infinity : C.dist[n]; };
        const ord = [...gente].filter(g => !g.profe).sort((a, b) => dIni(a) - dIni(b));
        gente.forEach(g => {
            const n = cercana(g.x, g.z, C.libre); if (n >= 0) { g.x = cx(n); g.z = cz(n); }
            g.espera = orden ? (g.profe ? ord.length * 0.9 + 4 : ord.indexOf(g) * 0.9) : azar() * 0.6;
            g.vx = 0; g.vz = 0; g.estado = 'espera'; g.caido = 0; g.escalera = 0; g.llegado = false;
        });
        const N = gente.length, malla = poner(new THREE.InstancedMesh(geoAlumno, matAlumno, N)); malla.frustumCulled = false;
        const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), s0 = new THREE.Vector3(0, 0, 0);
        const colores = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
        let t = 0, caidas = 0, atasco = 0, acabado = false, ultimoAviso = 0;
        const VMAX = orden ? 1.15 : 2.1, HUECO = orden ? 0.85 : 0.36;
        const libre = (x, z) => { const n = idx(x, z); return n >= 0 && C.libre[n] === 1; };
        const paso = dt => {
            if (acabado) return;
            dt = Math.min(dt, 0.05); t += dt;
            for (const g of gente) {
                if (g.llegado) continue;
                if (g.espera > 0) { g.espera -= dt; continue; }
                if (g.caido > 0) { g.caido -= dt; continue; }
                if (g.escalera > 0) { // bajando: no se ve; al acabar aparece en la planta baja
                    g.escalera -= dt;
                    if (g.escalera <= 0) { const n = cercana(g.destX + (azar() - 0.5) * 0.8, g.destZ + (azar() - 0.5) * 0.8, C.libre); if (n >= 0) { g.x = cx(n); g.z = cz(n); } }
                    continue;
                }
                const n = idx(g.x, g.z); if (n < 0) continue;
                if (Math.hypot(g.x - PE.x, g.z - PE.z) < 2.2 + (g.i % 5) * 0.35) { g.llegado = true; continue; }
                const s = siguiente(C, n);
                if (s.salto) { // a la escalera: en orden 9 s; apelotonados, más (empujones en los peldaños)
                    const enEsc = gente.filter(k => k.escalera > 0).length;
                    g.escalera = orden ? 9 : 9 + enEsc * 1.4; g.destX = cx(s.n); g.destZ = cz(s.n); continue;
                }
                let dx = cx(s.n) - g.x, dz = cz(s.n) - g.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
                // los de delante: en orden se espera; apelotonados se empuja
                let vecinos = 0, bloqueo = false, sx = 0, sz = 0;
                for (const k of gente) {
                    if (k === g || k.llegado || k.escalera > 0 || k.espera > 0) continue;
                    const ex = k.x - g.x, ez = k.z - g.z, d = Math.hypot(ex, ez);
                    if (d < 0.75) vecinos++;
                    if (d < HUECO && (ex * dx + ez * dz) > d * 0.5) bloqueo = true;
                    if (d < 0.34 && d > 1e-4) { sx -= ex / d * (0.34 - d); sz -= ez / d * (0.34 - d); }
                    if (k.caido > 0 && d < 0.5) bloqueo = true;
                }
                let v = VMAX;
                g.parado = bloqueo ? (g.parado || 0) + dt : 0;
                if (orden && bloqueo) v = g.parado > 2.5 ? 0.35 : 0; // si lleva rato parado, avanza despacio (no se quedan atascados para siempre)
                if (!orden) {
                    if (vecinos >= 3) { v *= vecinos >= 4 ? 0.06 : 0.2; atasco += dt; } // atasco: casi no se avanza
                    else if (bloqueo) v *= 0.45;
                    if (vecinos >= 5 && !g.seCayo && azar() < dt * 0.01) { g.caido = 4; g.seCayo = true; caidas++; } // empujado, al suelo (una vez cada uno)
                    dx += (azar() - 0.5) * 0.6; dz += (azar() - 0.5) * 0.6;
                }
                // quien lleva mucho rato sin acercarse a la salida se abre paso despacio (si no, el atasco podría no acabar nunca)
                if (C.dist[n] < (g.mejor ?? Infinity) - 0.05) { g.mejor = C.dist[n]; g.sinAvanzar = 0; } else g.sinAvanzar = (g.sinAvanzar || 0) + dt;
                if (g.sinAvanzar > 6) { v = 0.5; sx = sz = 0; dx = cx(s.n) - g.x; dz = cz(s.n) - g.z; const l2 = Math.hypot(dx, dz) || 1; dx /= l2; dz /= l2; if (s.n === n || g.sinAvanzar > 12) { g.x = cx(s.n); g.z = cz(s.n); g.sinAvanzar = 5; } }
                const nx = g.x + dx * v * dt + sx * 0.5, nz = g.z + dz * v * dt + sz * 0.5;
                if (libre(nx, nz)) { g.x = nx; g.z = nz; } else if (libre(nx, g.z)) g.x = nx; else if (libre(g.x, nz)) g.z = nz;
                g.ang = Math.atan2(dx, dz);
            }
            gente.forEach((g, i) => {
                const oculto = g.escalera > 0;
                q.setFromEuler(e.set(g.caido > 0 ? Math.PI / 2 : 0, g.ang || 0, 0));
                m4.compose(v3.set(g.x, g.caido > 0 ? 0.18 : 0, g.z), q, oculto ? s0 : s1); malla.setMatrixAt(i, m4);
                malla.setColorAt(i, col.set(g.caido > 0 ? '#dc2626' : g.profe ? '#111827' : colores[i % colores.length]));
            });
            malla.instanceMatrix.needsUpdate = true; if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
            const fuera = gente.filter(g => g.llegado).length;
            if (fuera === N) acabado = true;
            if (acabado || t - ultimoAviso > 0.25) { ultimoAviso = t; alCambiar?.({ segundos: Math.round(t), fuera, total: N, caidas, atasco: Math.round(atasco / N), acabado, escalera: gente.filter(g => g.escalera > 0).length }); }
        };
        pasos.add(paso);
        limpiezas.push(() => { pasos.delete(paso); quitar(malla); I.abrirPuertas(false); });
        dibujarRecorrido(camino(C, p.centro.x, p.centro.z));
        camara('puerta', id);
    }
    /** Planos para mirar la evacuación: 'puerta' (de la clase), 'escalera', 'encuentro'. */
    function camara(donde, id) {
        if (I.enVR()) return;
        const sala = salaDe(id), C = sala && campoDe(sala), p = sala && puestos(sala), rec = p && camino(C, p.centro.x, p.centro.z);
        if (!rec) return;
        if (donde === 'encuentro') { I.encuadrar({ x: PE.x - 6, y: 3.2, z: PE.z + 6 }, { x: PE.x + 3, y: 0.8, z: PE.z - 2 }); return; }
        const t = donde === 'escalera' && rec.tramos[1] ? rec.tramos[1] : rec.tramos[0];
        // puerta: el punto del camino que ya está fuera de la sala; escalera: el principio del tramo de la planta baja
        const k = donde === 'escalera' ? 0 : Math.max(0, t.findIndex(([x, z]) => !enRect(sala.rect, x, z)));
        const [x, z] = t[Math.min(k, t.length - 1)], [ax, az] = t[Math.min(k + 5, t.length - 1)];
        const dx = ax - x, dz = az - z, L = Math.hypot(dx, dz) || 1;
        I.encuadrar({ x: x + dx / L * 3.2, y: 2.3, z: z + dz / L * 3.2 }, { x: x - dx / L * 0.5, y: 0.9, z: z - dz / L * 0.5 });
    }

    // ── 3. Escalera bloqueada: el fuego en la escalera de siempre y el camino que queda ──
    function bloquear(id) {
        const normal = recorrido(id); if (!normal?.escalera) return { normal, alternativa: null };
        const s = cole.saltos.filter(k => k.id === normal.escalera);
        s.forEach(k => { const f = fuego((k.rect[0] + k.rect[2]) / 2, (k.rect[1] + k.rect[3]) / 2, 1.5); limpiezas.push(() => quitar(f)); });
        const alternativa = recorrido(id, { bloqueada: true });
        return { normal, alternativa };
    }

    // ── 4. Abrir la puerta con la ventana abierta (o cerrada) ────────────────
    function puertaVentana(id, ventanaAbierta, alCambiar) {
        const sala = salaDe(id); if (!sala) return;
        const r = sala.rect, enBorde = (x, z) => Math.min(Math.abs(x - r[0]), Math.abs(x - r[2])) < 0.12 && z > r[1] && z < r[3] || Math.min(Math.abs(z - r[1]), Math.abs(z - r[3])) < 0.12 && x > r[0] && x < r[2];
        let puerta = null, ventana = null;
        for (const m of cole.muros) for (const h of m.huecos || []) {
            if (m.y) continue;
            const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), ux = (m.b[0] - m.a[0]) / L, uz = (m.b[1] - m.a[1]) / L, c = h.en + h.ancho / 2;
            const x = m.a[0] + ux * c, z = m.a[1] + uz * c; if (!enBorde(x, z)) continue;
            let nx = -uz, nz = ux, signo = 1; if (enRect(r, x + nx * 0.4, z + nz * 0.4)) { nx = -nx; nz = -nz; signo = -1; } // n: hacia fuera de la sala
            const o = { x, z, nx, nz, ux, uz, ancho: h.ancho, signo }; // signo: hacia dónde girar la hoja para que se abra hacia dentro
            if (h.tipo === 'puerta' && !puerta && I.col2d.enSala(x + nx * 0.6, z + nz * 0.6)) puerta = o;
            if (h.tipo === 'ventana' && !ventana && !I.col2d.enSala(x + nx * 0.6, z + nz * 0.6)) ventana = o;
        }
        if (!puerta) return;
        I.abrirPuertas(true); // (en nuestra aula, las puertas de verdad se abren; la que se ve cerrada es la provisional)
        if (!ventana) ventana = { x: (r[0] + r[2]) / 2 - puerta.nx * 3, z: (r[1] + r[3]) / 2 - puerta.nz * 3, nx: -puerta.nx, nz: -puerta.nz };
        // el fuego, en el pasillo delante de la puerta; el humo, arriba en el pasillo
        const fx = puerta.x + puerta.nx * 1.4, fz = puerta.z + puerta.nz * 1.4, llamas = fuego(fx, fz, 0.9); // justo enfrente: se ve por la puerta al abrir
        // la puerta de la clase, cerrada (una hoja provisional que se abre)
        const bisagra = new THREE.Group(); bisagra.position.set(puerta.x - puerta.ux * (puerta.ancho / 2 - 0.05), 0, puerta.z - puerta.uz * (puerta.ancho / 2 - 0.05)); bisagra.rotation.y = Math.atan2(-puerta.uz, puerta.ux);
        const hoja = new THREE.Mesh(gua(new THREE.BoxGeometry(puerta.ancho - 0.1, 2.0, 0.05).translate((puerta.ancho - 0.1) / 2, 1.0, 0)), gua(new THREE.MeshLambertMaterial({ color: '#efe2bf' })));
        bisagra.add(hoja); poner(bisagra);
        // partículas de humo
        const N = 420, pos = new Float32Array(N * 3), vel = [];
        const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
        gr.addColorStop(0, 'rgba(60,60,60,0.9)'); gr.addColorStop(1, 'rgba(60,60,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        const geoP = gua(new THREE.BufferGeometry()); geoP.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const humo = poner(new THREE.Points(geoP, gua(new THREE.PointsMaterial({ size: 0.9, map: gua(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false, color: 0x777777 }))));
        humo.frustumCulled = false;
        const enPasillo = i => { const a = (Math.random() - 0.5) * 7, b = 0.5 + Math.random() * 1.6; pos[i * 3] = puerta.x + puerta.ux * a + puerta.nx * b; pos[i * 3 + 1] = 1.7 + Math.random() * 0.75; pos[i * 3 + 2] = puerta.z + puerta.uz * a + puerta.nz * b; vel[i] = { dentro: false, t: 0 }; };
        for (let i = 0; i < N; i++) enPasillo(i);
        // flechas azules de la corriente de aire en la ventana abierta
        let viento = null;
        if (ventanaAbierta) {
            viento = poner(new THREE.Group());
            for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(geoFlecha, gua(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide }))); f.rotation.set(0, Math.atan2(-ventana.nx, -ventana.nz) + Math.PI, 0); f.position.set(ventana.x - ventana.nx * (0.6 + i * 0.7), 1.3 + (i - 1) * 0.25, ventana.z - ventana.nz * (0.6 + i * 0.7)); f.scale.setScalar(1.6); viento.add(f); }
        }
        let abierta = 0, abriendo = false, t = 0, dentroN = 0;
        const paso = dt => {
            t += dt;
            if (abriendo && abierta < 1) abierta = Math.min(1, abierta + dt * 0.8);
            bisagra.rotation.y = Math.atan2(-puerta.uz, puerta.ux) + abierta * 1.5 * puerta.signo;
            // con la ventana abierta, al abrir la puerta entra aire: el fuego crece y se inclina hacia el aula
            const tiro = ventanaAbierta && abierta > 0.3;
            llamas.userData.tam = tiro ? Math.min(2.4, llamas.userData.tam + dt * 0.9) : 0.9;
            llamas.rotation.set(tiro ? 0.35 : 0, Math.atan2(-puerta.nx, -puerta.nz), 0);
            if (viento) viento.children.forEach((f, i) => { f.position.y = 1.3 + (i - 1) * 0.25 + Math.sin(t * 4 + i) * 0.05; });
            let cuenta = 0;
            for (let i = 0; i < N; i++) {
                const p = i * 3, x = pos[p], z = pos[p + 2];
                const dentro = enRect(r, x, z); if (dentro) cuenta++;
                if (abierta > 0.3 && (Math.hypot(x - puerta.x, z - puerta.z) < 2.2 || dentro)) {
                    // hacia el aula: con tiro, deprisa hacia la ventana; sin tiro, despacio y pegado al techo
                    const tx = dentro ? ventana.x : puerta.x - puerta.nx * 0.5, tz = dentro ? ventana.z : puerta.z - puerta.nz * 0.5;
                    const dx = tx - x, dz = tz - z, L = Math.hypot(dx, dz) || 1, v = tiro ? 2.6 : (dentro ? 0.12 : 0.35);
                    pos[p] += dx / L * v * dt + (Math.random() - 0.5) * 0.04; pos[p + 2] += dz / L * v * dt + (Math.random() - 0.5) * 0.04;
                    pos[p + 1] += ((tiro ? 1.2 + (i % 10) * 0.12 : 2.3) - pos[p + 1]) * dt * 0.8;
                    if (tiro && dentro && L < 0.6) enPasillo(i); // sale por la ventana y vuelve a salir del fuego
                    if (!tiro && dentro && Math.hypot(x - puerta.x, z - puerta.z) > 2.2) { pos[p] -= dx / L * v * dt; pos[p + 2] -= dz / L * v * dt; } // se para
                } else { pos[p] += (Math.random() - 0.5) * 0.03; pos[p + 2] += (Math.random() - 0.5) * 0.03; }
            }
            geoP.attributes.position.needsUpdate = true;
            if (Math.abs(cuenta - dentroN) > 3 || t < 0.1) { dentroN = cuenta; alCambiar?.({ humoDentro: Math.round(cuenta / N * 100), abierta: abierta > 0.3, fuego: Math.round(llamas.userData.tam / 0.9 * 100) }); }
        };
        pasos.add(paso);
        limpiezas.push(() => { pasos.delete(paso); [llamas, bisagra, humo, viento].forEach(quitar); I.abrirPuertas(false); });
        // la cámara, dentro del aula mirando a la puerta (de lado, para ver también la ventana)
        if (!I.enVR()) I.encuadrar({ x: puerta.x - puerta.nx * 4.2 + puerta.ux * 2.2, y: 1.7, z: puerta.z - puerta.nz * 4.2 + puerta.uz * 2.2 }, { x: puerta.x, y: 1.4, z: puerta.z });
        return { abrir() { abriendo = true; } };
    }

    return {
        clases: () => clases.map(({ id, nombre, planta }) => ({ id, nombre, planta })),
        escaleras: cole.escaleras || [],
        limpiar, recorrido, recorrer, agachar, evacuar, camara, bloquear, puertaVentana,
        destruir() {
            limpiar(); I.alPaso.delete(alPaso);
            [...objetos].forEach(quitar); liberar.forEach(o => o.dispose?.());
        },
    };
}
