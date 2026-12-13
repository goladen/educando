// El instituto entero (sin nombre), calcado del plano de evacuación: planta primera, con NUESTRA aula (miAula.js)
// arriba a la derecha, y planta baja. Las escaleras llevan de una planta a otra.
//
// Medidas: se toma el aula real (8,6 m de largo) como regla. Las salas se escriben en PÍXELES de la foto del plano
// (4000 × 3000; x → este, y → sur) y se pasan a metros. Cada planta tiene tres franjas: aulas del norte (6,4 m),
// pasillo (2,5 m) y aulas del sur (6,4 m); en `y` se puede poner 'N', 'Cn', 'Cs' o 'S' (los bordes de las franjas).
// Luego todo se lleva al sistema del aula (miAula.js), que NO se mueve: x = metros hacia el sur desde la fachada norte,
// z = metros hacia el oeste desde la pared del fondo del aula (la pizarra está en z = −8,6, en la fachada este).
// Las dos plantas están a la misma altura (y = 0) pero separadas 300 m: así el motor no necesita pisos.
import { montarAula } from './miAula';

const LARGO = 57.93; // (3860 − 155) px × 8,6 m / 550 px
const FRANJAS = [0, 6.4, 8.9, 15.3];
const ALTO = 2.5;
export const PLANTAS = {
    1: { W: 155, E: 3860, N: 1735, Cn: 2195, Cs: 2305, S: 2750, desplaza: 0, cota: 3.4, nombre: 'Planta primera' },
    0: { W: 170, E: 3845, N: 345, Cn: 790, Cs: 900, S: 1345, desplaza: 300, cota: 0, nombre: 'Planta baja' },
};
const r2 = v => Math.round(v * 100) / 100;
const Xm = (pl, px) => r2((px - PLANTAS[pl].W) / (PLANTAS[pl].E - PLANTAS[pl].W) * LARGO);
function Ym(pl, py) {
    const P = PLANTAS[pl];
    if (typeof py === 'string') py = P[py];
    const b = [P.N, P.Cn, P.Cs, P.S];
    let i = py <= b[1] ? 0 : py <= b[2] ? 1 : 2;
    return r2(FRANJAS[i] + (py - b[i]) / (b[i + 1] - b[i]) * (FRANJAS[i + 1] - FRANJAS[i]) + P.desplaza);
}
const XW = Xm(1, 3310); // pared del fondo del aula (z = 0)
/** Del plano (metros) al sistema del aula. */
const L = (X, Y) => [r2(Y), r2(XW - X)];
/** Giro del sistema del aula para algo que en el plano mira hacia (nX, nY). */
const giroDe = (nX, nY) => Math.round(Math.atan2(nY, -nX) * 180 / Math.PI);

const ARRIBA = '#f0ede7', BAJO = '#bcb3a6', FACHADA = '#e2d6c2';
const ESTILO = {
    aula: { arriba: ARRIBA, bajo: BAJO, suelo: 'terrazo', color: '#cbb89f' },
    pasillo: { arriba: '#f4f4f1', bajo: '#e6dfcf', suelo: 'terrazo', color: '#d3c6b0' },
    vestibulo: { arriba: '#3fb1b3', bajo: '#38a2a5', suelo: 'terrazo', color: '#ddd3c0' },
    cabina: { arriba: '#dfe4e6', bajo: '#c7ced2', suelo: 'terrazo', color: '#cbb89f', ventana: 'alta' },
    escalera: { arriba: ARRIBA, bajo: BAJO, suelo: 'terrazo', color: '#c2b6a2' },
    aseo: { arriba: '#eef2f3', bajo: '#c9dbe2', suelo: 'baldosa', color: '#d5dade', ventana: 'alta' },
    despacho: { arriba: '#f3efe6', bajo: '#c8bda9', suelo: 'terrazo', color: '#cbb89f' },
    almacen: { arriba: '#ece8df', bajo: '#b9b2a5', suelo: 'baldosa', color: '#bfbab0', ventana: 'alta' },
    biblioteca: { arriba: '#f3ead7', bajo: '#c9a978', suelo: 'parquet', color: '#b98955' },
    lab: { arriba: '#eef3ef', bajo: '#a9c5b4', suelo: 'baldosa', color: '#cfd6da' },
    taller: { arriba: '#eeeae2', bajo: '#9fb0bf', suelo: 'baldosa', color: '#b8bec4' },
    porche: { arriba: FACHADA, bajo: '#c9b89c', suelo: 'terrazo', color: '#bfb3a0', ventana: false },
};
const EMOJI = { vestibulo: '🚶', cabina: '🛎️', aula: '🏫', pasillo: '🚶', escalera: '🪜', aseo: '🚻', despacho: '🗂️', almacen: '📦', biblioteca: '📚', lab: '🧪', taller: '🛠️', porche: '🌳' };

// ── Las salas, planta por planta ─────────────────────────────────────────────
// [id, nombre, tipo, x0, y0, x1, y1, { puertas: [[lado n|s|e|w, centro en px, ancho m?, 'salida'|'doble'?]], abierto, oculta, propia }]
// abierto = sin pared con otra sala abierta (pasillos, vestíbulos, escaleras). propia = la dibuja miAula.js.
const a2 = (x0, x1) => [['s', x0 + 68], ['s', x1 - 68]]; // dos puertas de aula al pasillo (norte)
const n2 = (x0, x1) => [['n', x0 + 68], ['n', x1 - 68]]; // (sur)
const SALAS = {
    1: [
        ['dpto3', 'Departamento 3', 'despacho', 155, 'N', 385, 1915, { puertas: [['e', 1870]] }],
        ['dpto2', 'Departamento 2', 'despacho', 155, 1915, 385, 2075, { puertas: [['e', 1995]] }],
        ['dpto1', 'Departamento 1', 'despacho', 155, 2075, 385, 2230, { puertas: [['e', 2140]] }],
        ['pdptos', 'Pasillo de departamentos', 'pasillo', 385, 'N', 460, 'Cn', { abierto: true }],
        ['dpto4', 'Departamento 4', 'despacho', 460, 'N', 645, 1990, { puertas: [['w', 1900]] }],
        ['dpto5', 'Departamento 5', 'despacho', 460, 1990, 645, 'Cn', { puertas: [['w', 2080]] }],
        ['vestuario', 'Aseo y vestuario', 'aseo', 155, 2230, 385, 2470, { puertas: [['e', 2268]] }],
        ['ascensor1', 'Ascensor', 'almacen', 385, 'Cs', 500, 2470, { oculta: true }],
        ['pasooeste1', 'Paso a la escalera oeste', 'pasillo', 500, 'Cs', 645, 'S', { abierto: true }],
        ['rellanooeste1', 'Rellano de la escalera oeste', 'pasillo', 377, 2470, 500, 'S', { abierto: true, oculta: true }],
        ['a101', '2º A', 'aula', 645, 'N', 1235, 'Cn', { puertas: a2(645, 1235), mesas: 25, tablero: 'e' }],
        ['a102', '1º B', 'aula', 1235, 'N', 1835, 'Cn', { puertas: a2(1235, 1835), mesas: 22, tablero: 'e' }],
        ['a103', '1º A', 'aula', 1835, 'N', 2420, 'Cn', { puertas: a2(1835, 2420), mesas: 27, tablero: 'e' }],
        ['cuarto1', 'Cuarto', 'almacen', 2420, 'N', 2750, 1830, { oculta: true }],
        ['aseosf1', 'Aseos de chicas', 'aseo', 2420, 1830, 2585, 'Cn', { puertas: [['s', 2500]] }],
        ['aseosm1', 'Aseos de chicos', 'aseo', 2585, 1830, 2750, 'Cn', { puertas: [['s', 2670]] }],
        ['a104', '3º B', 'aula', 2750, 'N', 3310, 'Cn', { puertas: a2(2750, 3310), mesas: 17, tablero: 'e' }],
        ['aula', '3º A', 'aula', 3310, 'N', 3860, 'Cn', { propia: true }],
        ['pasillo', 'Pasillo', 'pasillo', 385, 'Cn', 2420, 'Cs', { abierto: true }],
        ['vestibulo1', 'Vestíbulo (planta primera)', 'pasillo', 2420, 'Cn', 2750, 2405, { abierto: true }],
        ['pasilloe1', 'Pasillo este', 'pasillo', 2750, 'Cn', 3720, 'Cs', { abierto: true }],
        ['despacho1', 'Despacho', 'despacho', 3720, 'Cn', 3860, 'Cs', { puertas: [['w', 2250]] }],
        ['informatica', 'Informática', 'aula', 645, 'Cs', 1230, 'S', { puertas: n2(645, 1230), mesas: 24, tablero: 'e', pc: true, sinTablero: true }],
        ['a106', '2º B', 'aula', 1230, 'Cs', 1835, 'S', { puertas: n2(1230, 1835), mesas: 21, tablero: 'w' }],
        ['a107', '2º PAI', 'aula', 1835, 'Cs', 2120, 'S', { puertas: [['n', 1977]], mesas: 18, tablero: 'w' }],
        ['a108', '1º PAI', 'aula', 2120, 'Cs', 2420, 'S', { puertas: [['n', 2270, 1.35, 'doble']], mesas: 6, tablero: 'w' }],
        ['a109', '4º B', 'aula', 2750, 'Cs', 3310, 'S', { puertas: n2(2750, 3310), mesas: 15, tablero: 'e' }],
        ['a110', '4º A', 'aula', 3310, 'Cs', 3860, 'S', { puertas: [['n', 3378], ['n', 3650]], mesas: 23, tablero: 'e' }],
    ],
    0: [
        ['aseosf0', 'Aseos de chicas', 'aseo', 170, 'N', 400, 580, { puertas: [['e', 530]] }],
        ['adaptado0', 'Aseo adaptado', 'aseo', 170, 580, 400, 690, { puertas: [['e', 635]] }],
        ['aseoprof0', 'Aseo del profesorado', 'aseo', 170, 690, 400, 'Cn', { puertas: [['e', 740]] }],
        ['paseos0', 'Pasillo de los aseos', 'pasillo', 400, 'N', 470, 'Cn', { abierto: true }],
        ['aseosm0', 'Aseos de chicos', 'aseo', 470, 'N', 670, 'Cn', { puertas: [['w', 700]] }],
        ['direccion', 'Dirección', 'despacho', 170, 'Cn', 390, 1065, { puertas: [['e', 845]] }],
        ['vestoeste0', 'Vestíbulo oeste', 'pasillo', 390, 'Cn', 650, 1210, { abierto: true }],
        ['despachooeste0', 'Despacho', 'despacho', 390, 1210, 650, 'S', { puertas: [['n', 520]] }],
        ['a001', '4º DIV', 'aula', 670, 'N', 1240, 'Cn', { puertas: a2(670, 1240), mesas: 9, tablero: 'e' }],
        ['laboratorio', 'Laboratorio', 'lab', 1240, 'N', 1835, 'Cn', { puertas: a2(1240, 1835), puerta: 'pino' }],
        ['porche', 'Porche', 'porche', 1835, 'N', 2005, 'Cn', { puertas: [['s', 1920, 1.5, 'doble'], ['n', 1920, 1.5, 'salida']] }],
        ['almacen1', 'Almacén', 'almacen', 2005, 'N', 2420, 515, { puertas: [['w', 430]] }],
        ['almacen2', 'Almacén', 'almacen', 2005, 515, 2420, 655, { puertas: [['w', 585]] }],
        ['aseo0', 'Conserjería', 'cabina', 2005, 655, 2420, 'Cn', { puertas: [['s', 2300]] }],
        ['acceso', 'Entrada', 'vestibulo', 2420, 'N', 2740, 550, { puertas: [['n', 2580, 1.6, 'salida'], ['s', 2580, 1.6, 'doble']] }],
        ['vestibulo0', 'Vestíbulo', 'vestibulo', 2420, 550, 2740, 1000, { abierto: true }],
        ['aseosf0b', 'Aseos de chicas', 'aseo', 2740, 'N', 2885, 'Cn', { puertas: [['s', 2812]] }],
        ['aseosm0b', 'Aseos de chicos', 'aseo', 2885, 'N', 3025, 'Cn', { puertas: [['s', 2955]] }],
        // el taller llega hasta el pasillo y tiene dentro la salida de emergencia del este (se entra desde el pasillo)
        ['taller', 'Taller de tecnología', 'taller', 3025, 'N', 3845, 'Cn', { puertas: [['s', 3400, 1.5, 'doble'], ['e', 720, 1.0, 'salida']] }],
        ['pasillo0', 'Pasillo (planta baja)', 'pasillo', 650, 'Cn', 2420, 'Cs', { abierto: true }],
        ['pasilloe0', 'Pasillo este (planta baja)', 'pasillo', 2740, 'Cn', 3560, 'Cs', { abierto: true }],
        ['despachoeste0', 'Secretaría', 'despacho', 3560, 'Cn', 3845, 'Cs', { puertas: [['w', 845]] }],
        ['musica', 'Música', 'aula', 650, 'Cs', 1240, 'S', { puertas: n2(650, 1240), tablero: 'e', soloMonitor: true, puerta: 'pino' }],
        ['plastica', 'Plástica', 'aula', 1240, 'Cs', 1835, 'S', { puertas: n2(1240, 1835), tablero: 'e', soloMonitor: true, puerta: 'pino' }],
        ['biblioteca', 'Biblioteca', 'biblioteca', 1835, 'Cs', 2420, 'S', { puertas: [['n', 1910], ['n', 2340, 1.5, 'doble']], puerta: 'pino' }],
        ['conserjeria', 'Administración', 'despacho', 2740, 'Cs', 3020, 'S', { puertas: [['n', 2880]] }],
        ['a002', '3º DIV', 'aula', 3020, 'Cs', 3300, 'S', { puertas: [['n', 3160]], mesas: 6, tablero: 'w' }],
        ['salaprof', 'Sala del profesorado', 'despacho', 3300, 'Cs', 3845, 'S', { puertas: [['n', 3380], ['n', 3500]] }],
    ],
};
// Escaleras: [planta primera, planta baja]; `entra` = lado por el que se entra (n | e) y `espejo` = tramo de subida al otro lado
const ESCALERAS = [
    // la misma escalera en las dos plantas (mismo sitio y tamaño) y en ESPEJO: el tramo por el que se baja desde arriba
    // es el mismo por el que se sube desde abajo, así se puede ir andando (motor: «escaleras andables»)
    { id: 'central', nombre: 'Escalera central', p: { 1: [2420, 2405, 2750, 'S', 'n', true], 0: [2420, 1000, 2740, 'S', 'n'] } },
    { id: 'oeste', nombre: 'Escalera oeste', p: { 1: [155, 2470, 377, 'S', 'e'], 0: [170, 1065, 390, 'S', 'e', true] } },
];

// ── Paredes a partir de las salas ─────────────────────────────────────────────
// Cada borde de sala es un trozo de línea; donde dos salas comparten borde va UNA pared (con el color de cada lado).
// Entre dos salas abiertas no hay pared; lo que da a la calle es fachada (con ventanas).
function generar(salas) {
    const lineas = new Map(); // 'H:y' | 'V:x' → [{ a, b, mas: sala del lado +, menos: sala del lado − }]
    const meter = (k, a, b, lado, s) => { if (!lineas.has(k)) lineas.set(k, []); lineas.get(k).push({ a, b, lado, s }); };
    salas.forEach(s => {
        const [x0, y0, x1, y1] = s.r;
        meter('H:' + y0, x0, x1, 1, s); meter('H:' + y1, x0, x1, -1, s); // en y0 la sala queda al lado +y
        meter('V:' + x0, y0, y1, 1, s); meter('V:' + x1, y0, y1, -1, s);
    });
    const muros = [];
    for (const [k, trozos] of lineas) {
        const H = k[0] === 'H', c = +k.slice(2);
        const cortes = [...new Set(trozos.flatMap(t => [t.a, t.b]))].sort((p, q) => p - q);
        let actual = null;
        const cerrar = () => { if (actual) muros.push(actual); actual = null; };
        for (let i = 0; i < cortes.length - 1; i++) {
            const p = cortes[i], q = cortes[i + 1], m = (p + q) / 2;
            const mas = trozos.find(t => t.lado === 1 && t.a <= m && t.b >= m)?.s || null;
            const menos = trozos.find(t => t.lado === -1 && t.a <= m && t.b >= m)?.s || null;
            const sin = (!mas && !menos) || mas?.propia || menos?.propia || (mas?.abierto && menos?.abierto);
            const clave = `${mas?.id}|${menos?.id}`;
            if (sin) { cerrar(); continue; }
            if (actual && actual.clave === clave && Math.abs(actual.q - p) < 1e-6) { actual.q = q; continue; }
            cerrar(); actual = { H, c, p, q, mas, menos, clave };
        }
        cerrar();
    }
    return muros;
}

// Fachada como en la foto: ladrillo caravista claro y, en la planta baja, enfoscado rosa por encima del zócalo
export const LADRILLO = '#d8bb88', ROSA = '#e4b6a2';
function cara(s, pl) { const e = s ? ESTILO[s.tipo] : null; return e ? [e.arriba, e.bajo] : pl === 0 ? [ROSA, LADRILLO] : [FACHADA, FACHADA]; }
/** Ventana de fachada según la sala: `fuera` = lado de la calle en el sistema del muro (1 = +z, −1 = −z). */
function ventana(en, ancho, tipo, fuera) {
    if (tipo === 'taller') return { tipo: 'ventana', en, ancho, desde: 0.35, alto: 2.0, marco: '#e9e9e4', lamas: fuera }; // celosía blanca de lamas
    if (tipo === 'aseo' || tipo === 'almacen') return { tipo: 'ventana', en, ancho: 0.5, desde: 1.45, alto: 0.55, marco: '#7b3f1f', rejas: fuera };
    return { tipo: 'ventana', en, ancho, desde: 0.85, alto: 1.6, cajon: 0.3, persiana: 0.4, hoja: 0.55, marco: '#7b3f1f', colorCajon: '#8a4524', colorPersiana: '#f1efe9' };
}

/** Texto de la placa verde de la puerta. */
const placa = s => (/chicas/i.test(s.nombre) ? 'SERVICIO CHICAS' : /chicos/i.test(s.nombre) ? 'SERVICIO CHICOS' : s.nombre.toUpperCase());

// ── Aulas: pupitres, mesa del profe, pizarra (PI) y monitor interactivo (MI) ──
// `tablero` = pared de la pizarra ('e' | 'w'); la pizarra va del lado del pasillo y el monitor del de las ventanas (como en
// nuestra aula). Los pupitres, por parejas mirando al tablero. Todo se calcula en el plano y se pasa con L().
const MESA = '#d5d9a4', SILLA = '#a9c38a', METAL = '#557d3c';
function amueblar(s) {
    if (!s.tablero) return [];
    const [X0, Y0, X1, Y1] = s.r, k = s.tablero === 'e' ? 1 : -1, Xb = k > 0 ? X1 : X0;
    const norte = (Y0 % 300) < 6.3, ventana = norte ? Y0 : Y1, pasillo = norte ? Y1 : Y0, haciaDentro = norte ? 1 : -1;
    const g = plan => ((plan + 90) % 360 + 360) % 360; // giro del plano → del aula
    const mira = k > 0 ? 90 : 270, alProfe = k > 0 ? 270 : 90;
    const out = [], pos = (X, Y) => L(X, Y);
    const pared = (Yc, tipo, extra) => { const [x, z] = pos(Xb - k * (tipo === 'pantalla' ? 0.11 : 0.09), Yc); out.push({ tipo, x, z, giro: g(alProfe), ...extra }); };
    pared(ventana + haciaDentro * 3.0, 'pantalla', { y: 1.45 });
    if (!s.soloMonitor && !s.sinTablero) pared(pasillo - haciaDentro * 1.15, 'pizarra', { y: 1.5, ancho: 1.9, alto: 1.2 });
    if (s.soloMonitor && !s.mesas) return out;
    { const [x, z] = pos(Xb - k * 1.15, ventana + haciaDentro * 1.35); out.push({ tipo: 'mesaProfe', x, z, giro: g(alProfe) }); const [sx, sz] = pos(Xb - k * 0.6, ventana + haciaDentro * 1.35); out.push({ tipo: 'silla', x: sx, z: sz, giro: g(alProfe) }); }
    const cols = [0.9, 1.6, 2.85, 3.55, 4.8, 5.5], largo = X1 - X0, filas = Math.max(1, Math.floor((largo - 2.0 - 0.75) / 1.1) + 1);
    let n = Math.min(s.mesas || 0, filas * cols.length);
    for (let f = 0; f < filas && n > 0; f++) {
        const q = Math.min(n, cols.length), salto = Math.floor((cols.length - q) / 2), X = Xb - k * (2.05 + f * 1.1);
        for (let i = 0; i < q; i++) {
            const Y = ventana + haciaDentro * cols[salto + i], [x, z] = pos(X, Y), [sx, sz] = pos(X - k * 0.42, Y);
            out.push({ tipo: s.pc ? 'puestoPC' : 'pupitre', x, z, giro: g(mira), color: MESA, metal: METAL, otra: true }, { tipo: 'silla', x: sx, z: sz, giro: g(mira), color: SILLA, metal: METAL });
        }
        n -= q;
    }
    return out;
}

/** Una planta: salas, paredes, carteles, escaleras y saltos entre plantas. */
function planta(pl, cerrojos = null) { // cerrojos: Set de ids de sala con la puerta cerrada con llave (escape room)
    const salas = SALAS[pl].map(([id, nombre, tipo, x0, y0, x1, y1, o = {}]) => ({ id, nombre, tipo, ...o, r: [Xm(pl, x0), Ym(pl, y0), Xm(pl, x1), Ym(pl, y1)] }));
    ESCALERAS.forEach(e => {
        const [x0, y0, x1, y1] = e.p[pl];
        // abajo, el hueco de la escalera llega hasta el techo de la planta primera (se sube andando)
        salas.push({ id: `esc_${e.id}_${pl}`, nombre: e.nombre, tipo: 'escalera', abierto: true, oculta: true, alto: pl === 0 ? ALTO + PLANTAS[1].cota : ALTO, r: [Xm(pl, x0), Ym(pl, y0), Xm(pl, x1), Ym(pl, y1)] });
    });
    const muros = generar(salas), carteles = [], muebles = salas.flatMap(amueblar);
    // escape room: un regalo delante de la pizarra de cada aula con reto (lo dibuja y anima EscapeCole: se abre al pulsarlo)
    const regalos = [];
    if (cerrojos) salas.filter(s => cerrojos.has(s.id)).forEach((s, i) => {
        const [X0, Y0, X1, Y1] = s.r, k = s.tablero === 'w' ? -1 : 1, [x, z] = L((k > 0 ? X1 : X0) - k * 1.0, (Y0 + Y1) / 2);
        regalos.push({ aula: s.id, x, z, giro: 20 * i, color: ['#dc2626', '#16a34a', '#2563eb', '#7c3aed', '#db2777'][(i + pl) % 5] });
    });
    // Puertas (en la pared que las contiene) y un cartel con el nombre por fuera de cada sala
    const huecos = new Map();
    salas.forEach(s => (s.puertas || []).forEach(([lado, centro, ancho = 0.92, tipo], k) => {
        const H = lado === 'n' || lado === 's', c = H ? (lado === 'n' ? s.r[1] : s.r[3]) : (lado === 'w' ? s.r[0] : s.r[2]);
        const u = H ? Xm(pl, centro) : Ym(pl, centro);
        const m = muros.find(w => w.H === H && Math.abs(w.c - c) < 1e-6 && (w.mas === s || w.menos === s) && w.p <= u && w.q >= u);
        if (!m) { console.warn('Puerta sin pared', s.id, lado); return; }
        const en = Math.max(0.1, Math.min(m.q - m.p - ancho - 0.1, u - ancho / 2 - m.p));
        const dentroMas = m.mas === s; // la sala está al lado + de la pared
        // abre: 1 = la hoja va hacia la cara colores[0] (H: lado +y; V: lado −x)
        const haciaCara0 = H ? dentroMas : !dentroMas;
        const salida = tipo === 'salida';
        const h = { tipo: 'puerta', en: r2(en), ancho, alto: salida || tipo === 'doble' ? 2.2 : 2.05, fija: true, abierta: !salida, doble: tipo === 'doble' || salida,
            abre: (salida ? !haciaCara0 : haciaCara0) ? 1 : -1, color: salida ? '#7a4a2a' : '#7a3420', marco: '#b0703a' };
        // puertas de la calle: de madera con cristal, cerradas; se abren al pulsarlas (hacia fuera) y se sale al patio
        if (salida) Object.assign(h, { fija: false, abierta: false, doble: false, cristal: true }, cerrojos ? { cerrojo: 'salida' } : {});
        // como en las fotos: aulas en crema con cristal encima (montante); biblioteca, plástica… de pino con cristal; el resto, madera oscura
        else Object.assign(h, s.puerta === 'pino' ? { color: '#a8652e', cristal: true, manilla: '#c9a43a', marco: '#8a4f22' }
            : s.tipo === 'cabina' ? { color: '#dfe3e6', cristal: true, manilla: '#55595c', marco: '#c9cdd0' }
            : s.tipo === 'aula' ? { color: '#efe2bf', montante: 2.05, alto: 2.42, manilla: '#e8e8e8', marco: '#8a5a33' }
            : { color: '#7a3f22', manilla: '#c9a43a', marco: '#6b3a20' });
        if (cerrojos?.has(s.id) && !salida) Object.assign(h, { fija: false, abierta: false, doble: false, montante: undefined, alto: 2.05, cerrojo: s.id }); // cerrada con llave
        if (!huecos.has(m)) huecos.set(m, []); huecos.get(m).push(h);
        // cartel encima: por fuera de la sala (en las salidas, por dentro y en verde)
        const fuera = (dentroMas ? -1 : 1) * (salida ? -1 : 1), nX = H ? 0 : fuera, nY = H ? fuera : 0;
        const X = H ? u : c, Y = H ? c : u;
        if (salida) {
            const [x, z] = L(X + nX * 0.095, Y + nY * 0.095);
            carteles.push({ x, y: 2.4, z, giro: giroDe(nX, nY), ancho: 0.9, alto: 0.2, marco: '#1f7a3a', fondo: '#1f9d4a', color: '#ffffff', texto: 'SALIDA' });
        } else if (k === 0) { // la placa verde con el nombre, en la pared junto a la puerta (como en el instituto)
            const texto = placa(s), ancho = Math.min(1.4, Math.max(0.5, 0.25 + texto.length * 0.06)), du = ancho / 2 + h.ancho / 2 + 0.35;
            const [x, z] = L((H ? u - du : X) + nX * 0.09, (H ? Y : u - du) + nY * 0.09);
            carteles.push({ x, y: 1.95, z, giro: giroDe(nX, nY), ancho, alto: 0.1, marco: '#145c32', fondo: '#1f8a4c', color: '#ffffff', texto });
        }
    }));
    // Paredes al formato del motor (coordenadas del aula)
    const paredes = muros.map(m => {
        const A = m.H ? [m.p, m.c] : [m.c, m.p], B = m.H ? [m.q, m.c] : [m.c, m.q];
        // colores[0] mira, en una pared H (hacia +x), al lado +y; en una V (hacia +y), al lado −x
        const [c0, c1] = m.H ? [m.mas, m.menos] : [m.menos, m.mas];
        const [a0, b0] = cara(c0, pl), [a1, b1] = cara(c1, pl);
        const lista = [...(huecos.get(m) || [])], fachada = !m.mas || !m.menos, fuera = c0 ? -1 : 1;
        if (fachada) { // ventanas repartidas (en los aseos, varias pequeñas con rejas)
            const s = m.mas || m.menos, largo = m.q - m.p, estilo = ESTILO[s.tipo], peq = s.tipo === 'aseo' || s.tipo === 'almacen';
            const ocupado = (e, w) => lista.some(h => e < h.en + h.ancho + 0.3 && e + w > h.en - 0.3);
            if (estilo.ventana !== false && largo > 1.6) {
                const n = peq ? Math.max(1, Math.floor(largo / 1.1)) : Math.max(1, Math.floor(largo / 3.1)), w = peq ? 0.5 : Math.min(s.tipo === 'taller' ? 2.6 : 2.1, largo / n - 0.7);
                for (let i = 0; i < n; i++) { const e = r2((i + 0.5) * largo / n - w / 2); if (!ocupado(e, w)) lista.push(ventana(e, r2(w), s.tipo, fuera)); }
            }
        }
        // en la planta baja, la fachada sube hasta el forjado (encima va la de la planta primera, ver montarInstituto)
        const deEscalera = pl === 0 && !fachada && (m.mas?.tipo === 'escalera' || m.menos?.tipo === 'escalera');
        return { a: L(...A), b: L(...B), alto: fachada && pl === 0 ? PLANTAS[1].cota : deEscalera ? ALTO + PLANTAS[1].cota : ALTO, rodapie: '#a39886', colores: [a0, a1], bajo: { alto: 1.45, colores: [b0, b1] }, huecos: lista, fuera: fachada ? fuera : 0 };
    });
    // Escaleras: los peldaños, la zona que al pisarla te lleva a la otra planta y el icono para pulsar
    const otra = pl === 1 ? 0 : 1, saltos = [], info = [], extra = [];
    ESCALERAS.forEach(e => {
        const sala = salas.find(s => s.id === `esc_${e.id}_${pl}`), [X0, Y0, X1, Y1] = sala.r, entra = e.p[pl][4];
        const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, n = entra === 'n';
        const [x, z] = L(cx, cy);
        muebles.push({ tipo: 'escalera', x, z, giro: (n ? 180 : 90) + 90, ancho: r2(n ? X1 - X0 : Y1 - Y0) - 0.1, largo: r2(n ? Y1 - Y0 : X1 - X0) - 0.1, sentido: pl === 1 ? -1 : 1, espejo: !!e.p[pl][5] });
        if (pl === 1) sala.sinSuelo = true; // baja: se ve el hueco
        // En la entrada, la mitad del OTRO tramo: arriba, barandilla de malla (como la del vestíbulo, en la foto) sobre el
        // hueco; abajo, pared (debajo pasa el tramo que sube). Y el murete entre los dos tramos, que no se puede cruzar.
        const gp = n ? 180 : 90, fd = [Math.sin(gp * Math.PI / 180), Math.cos(gp * Math.PI / 180)], ex = [Math.cos(gp * Math.PI / 180), -Math.sin(gp * Math.PI / 180)];
        const esp = e.p[pl][5] ? -1 : 1, f2 = [ex[0] * esp, ex[1] * esp], medio = n ? [cx, Y0] : [X1, cy], mitad = (n ? X1 - X0 : Y1 - Y0) / 2;
        const esquina = [medio[0] + f2[0] * mitad, medio[1] + f2[1] * mitad], otraEsq = [medio[0] - f2[0] * mitad, medio[1] - f2[1] * mitad];
        extra.push(pl === 1
            ? { a: L(...medio), b: L(...esquina), alto: 1.0, malla: true, colores: ['#2b2f33', '#2b2f33'], huecos: [] }
            : { a: L(...medio), b: L(...esquina), alto: ALTO + PLANTAS[1].cota, rodapie: '#a39886', colores: [ARRIBA, ARRIBA], bajo: { alto: 1.45, colores: [BAJO, BAJO] }, huecos: [] });
        if (pl === 0) extra.push({ a: L(...otraEsq), b: L(...esquina), y: ALTO, alto: PLANTAS[1].cota, colores: [ARRIBA, ARRIBA], huecos: [] }); // encima de la entrada
        const largoEsc = r2(n ? Y1 - Y0 : X1 - X0) - 0.1, [mx, mz] = L(cx + fd[0] * 0.575, cy + fd[1] * 0.575);
        muebles.push({ tipo: 'murete', x: mx, z: mz, giro: (n ? 180 : 90) + 90, ancho: 0.14, fondo: r2(largoEsc - 1.15) });
        // zona que te lleva: la escalera menos 0,6 m de la entrada
        const zona = n ? [X0, Y0 + 0.6, X1, Y1] : [X0, Y0, X1 - 0.6, Y1];
        // a dónde llegas: delante de la misma escalera en la otra planta, de espaldas a ella
        const [ox0, oy0, ox1, oy1] = e.p[otra], o = { X0: Xm(otra, ox0), Y0: Ym(otra, oy0), X1: Xm(otra, ox1), Y1: Ym(otra, oy1) }, on = e.p[otra][4] === 'n';
        const llegada = on ? L((o.X0 + o.X1) / 2, o.Y0 - 1.3) : L(o.X1 + 1.3, o.Y0 + 0.9); // (la del oeste solo se abre por su mitad norte)
        const ir = { x: llegada[0], z: llegada[1], giro: on ? 90 : 0, planta: otra }; // mirando al norte (−x) o al este (−z)
        const za = L(zona[0], zona[1]), zb = L(zona[2], zona[3]);
        saltos.push({ id: e.id, rect: [Math.min(za[0], zb[0]), Math.min(za[1], zb[1]), Math.max(za[0], zb[0]), Math.max(za[1], zb[1])], ir });
        const ce = n ? cx : Y0 + 0.9, [ix, iz] = n ? L(cx, Y0 + 0.35) : L(X1 - 0.35, ce);
        const texto = pl === 1 ? 'Bajar a la planta baja' : 'Subir a la planta primera';
        info.push({ id: `ir_${e.id}_${pl}`, x: ix, z: iz, y: 1.75, titulo: `${pl === 1 ? '⬇️' : '⬆️'} ${texto}`, texto: '', portal: ir, flecha: pl === 1 ? '↓' : '↑' });
        const [kx, kz] = n ? L(cx, Y0 - 0.02) : L(X1 + 0.02, ce);
        carteles.push({ x: kx, y: 2.32, z: kz, giro: giroDe(n ? 0 : 1, n ? -1 : 0), ancho: 1.7, alto: 0.2, marco: '#1f7a3a', fondo: '#ffffff', color: '#1f5f30', texto: pl === 1 ? '⬇ Planta baja' : '⬆ Planta primera' });
    });
    const P = PLANTAS[pl];
    const salasMotor = salas.filter(s => !s.propia).map(s => {
        const e = ESTILO[s.tipo], [X0, Y0, X1, Y1] = s.r, a = L(X0, Y0), b = L(X1, Y1);
        return { id: s.id, nombre: s.tipo === 'aula' && /^d/.test(s.nombre) ? `Aula ${s.nombre}` : s.nombre, emoji: EMOJI[s.tipo], rect: [a[0], b[1], b[0], a[1]], alto: s.alto || ALTO, suelo: s.sinSuelo ? 'ninguno' : e.suelo, color: e.color,
            luces: 'tubo', planta: pl, cota: P.cota, oculta: !!s.oculta, evacuable: ['aula', 'lab', 'taller', 'biblioteca'].includes(s.tipo) };
    });
    return { salas: salasMotor, muros: [...paredes, ...extra], carteles, muebles, saltos, info, regalos };
}

// ── Por fuera ────────────────────────────────────────────────────────────────
// Las plantas están separadas 300 m, así que desde la calle no se vería la de arriba: encima de la planta baja se
// dibuja una COPIA de las fachadas de la planta primera (solo pared y ventanas, con oscuro detrás del cristal) y el tejado.
const D = PLANTAS[0].desplaza, H1 = PLANTAS[1].cota, ANCHO_ED = FRANJAS[3];
const Z_OESTE = XW, Z_ESTE = r2(XW - LARGO); // extremos del edificio (z): oeste = departamentos/dirección, este = taller
function fachadaDeArriba(muros) {
    return muros.map(m => ({
        a: [r2(m.a[0] + D), m.a[1]], b: [r2(m.b[0] + D), m.b[1]], y: H1, alto: ALTO + 0.25, colores: [LADRILLO, LADRILLO],
        huecos: (m.huecos || []).filter(h => h.tipo === 'ventana').map(h => ({ ...h, fondo: '#2b3036', fondoLado: -m.fuera, persiana: h.persiana ? 0.55 : 0 })),
    }));
}
/** Patio, pista, ping-pong, árboles, pabellón vecino y calle. `dx`, `dy`: para repetirlo (solo de adorno) bajo la planta primera. */
function adornos(dx = 0, dy = 0) {
    const m = (tipo, x, z, o = {}) => ({ tipo, x: r2(x + dx), z, y: dy + (o.y || 0), giro: o.giro || 0, ...o, ...(o.y != null ? { y: dy + o.y } : {}) });
    const out = [
        m('losa', D - 4.5, 5, { ancho: 9, fondo: 10, color: '#d6d2c9', y: 0.02 }), // losa del ping-pong (la de la foto)
        m('pista', D - 15, 27, { ancho: 9, largo: 15 }), // pista pequeña, sin canastas
        m('jardin', D - 6, Z_OESTE + 2.5, { ancho: 6, fondo: 5 }), // jardincito junto a la salida del recinto (hacia la avenida)
        m('pingpong', D - 4.6, 5.2), m('banco', D - 0.7, 2.4, { giro: 270 }), m('banco', D - 0.7, 7.4, { giro: 270 }), m('papelera', D - 0.4, 4.9),
        m('arbol', D - 5.5, 9.2, { joven: true, alto: 3.2 }), m('arbol', D - 6, 15.5, { joven: true, alto: 3 }),
        m('rosal', D - 0.45, 9.8), m('aplique', D - 0.08, 12.9, { y: 2.2, giro: 270 }), // rosal a la izquierda de la puerta y farolillo a la derecha (foto)
        ...[-12, -4, 4, 44, 52].map((z, i) => m('arbol', D - 26.5, z, { alto: 5 + (i % 3) })),
        ...[-12, -2, 8, 18, 28, 38, 48].map((z, i) => m('arbol', D + ANCHO_ED + 3.6, z, { alto: 6 + (i % 2), color: '#4e8344' })),
        ...[18, 34, 50].map(z => m('farola', D - 1.2, z)),
        m('gimnasio', D + ANCHO_ED + 17, 22, { ancho: 18, fondo: 30, alto: 7.5 }),
    ];
    // bajo la planta primera no hay salas de exterior: el suelo del recinto va como losas
    // la avenida y su acera: en la planta baja son salas (se sale por la puerta corredera); aquí, losas
    if (dy) out.push(m('losa', D - 4, Z_OESTE + 13.2, { ancho: 90, fondo: 6.9, color: '#4b4f55' }), m('losa', D - 4, Z_OESTE + 8.9, { ancho: 90, fondo: 2.4, color: '#b9b5ad' }),m('losa', D - 11.15, 20.5, { ancho: 62, fondo: 73, color: '#bdb3a2' }), m('losa', D - 14, 20.5, { ancho: 28, fondo: 73, color: '#cdc8be', y: 0.01 }));
    return out;
}
const EXTERIOR = [ // salas sin techo alrededor del edificio (planta baja)
    { id: 'patio', nombre: 'Patio', emoji: '🌳', rect: [D - 28, Z_ESTE - 7.4, D, Z_OESTE + 7.7], suelo: 'hormigon', color: '#cdc8be' },
    { id: 'trasera', nombre: 'Parte de atrás', emoji: '🌳', rect: [D + ANCHO_ED, Z_ESTE - 7.4, D + ANCHO_ED + 5.7, Z_OESTE + 7.7], suelo: 'grava', color: '#bdb3a2', oculta: true },
    { id: 'ladooeste', nombre: 'Lado de la calle', emoji: '🌳', rect: [D, Z_OESTE, D + ANCHO_ED, Z_OESTE + 7.7], suelo: 'grava', color: '#bdb3a2', oculta: true },
    { id: 'acera', nombre: 'Salida a la calle', emoji: '🚪', rect: [D - 36, Z_OESTE + 7.7, D + ANCHO_ED + 14, Z_OESTE + 10.1], suelo: 'hormigon', color: '#b9b5ad' },
    { id: 'avenida', nombre: 'Avenida', emoji: '🛣️', rect: [D - 36, Z_OESTE + 10.1, D + ANCHO_ED + 14, Z_OESTE + 16.6], suelo: 'grava', color: '#55595f', oculta: true },
    { id: 'ladoeste', nombre: 'Lado del taller', emoji: '🌳', rect: [D, Z_ESTE - 7.4, D + ANCHO_ED, Z_ESTE], suelo: 'grava', color: '#bdb3a2', oculta: true },
].map(s => ({ ...s, alto: 3, techo: false, planta: 0, cota: 0 }));
function valla() { // valla verde alrededor del recinto
    const [x0, z0, x1, z1] = [D - 28, Z_ESTE - 7.4, D + ANCHO_ED + 5.7, Z_OESTE + 7.7], V = '#3e6b4a';
    return [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]]]
        .map(([a, b], i) => ({ a, b, alto: 1.6, malla: true, colores: [V, V], rodapie: '#5c6b5f',
            // puerta corredera de salida a la calle, junto al jardincito (se abre al pulsarla)
            huecos: i === 2 ? [{ tipo: 'puerta', en: r2(D - 12.5 - x0), ancho: 4.2, alto: 1.6, corredera: true, color: '#3e6b4a', marco: '#2f5139' }] : [] }));
}

/** El instituto con nuestra aula montada como diga `opciones` (las de montarAula). */
export function montarInstituto(opciones = {}) {
    const aula = montarAula({ ...opciones, enEdificio: true });
    // escape room de Navidad (`opciones.escape` = ids de las aulas con reto): puertas con llave, regalos, árboles y se empieza abajo
    const cerrojos = opciones.escape ? new Set(opciones.escape) : null;
    const p1 = planta(1, cerrojos), p0 = planta(0, cerrojos);
    if (cerrojos?.has('aula')) aula.muros[3].huecos.forEach(h => { if (h.tipo === 'puerta') h.cerrojo = 'aula'; });
    const navidad = cerrojos ? [
        { tipo: 'arbolNavidad', x: D + 3.6, z: 9.4, alto: 2.0 }, { tipo: 'arbolNavidad', x: 7.0, z: 13.2, alto: 1.9 },
    ] : [];
    // fachadas de la planta primera: las generadas y las dos del aula (ventanas al norte, pizarra al este)
    const deAula = [{ ...aula.muros[1], fuera: 1 }, { ...aula.muros[0], fuera: -1 }];
    const arriba = fachadaDeArriba([...p1.muros.filter(m => m.fuera), ...deAula]);
    const zE = r2((Xm(0, 2420) + Xm(0, 2740)) / 2), zEntrada = r2(XW - zE);
    return {
        ...aula,
        nombre: 'Nuestro instituto',
        exterior: 'campo', // sin bloques de pisos alrededor: el instituto está a las afueras (árboles y el pabellón)
        plantas: { 1: PLANTAS[1].nombre, 0: PLANTAS[0].nombre },
        salas: [...aula.salas.map(s => ({ ...s, nombre: s.id === 'aula' ? 'Mi aula' : s.nombre, planta: 1, cota: PLANTAS[1].cota, evacuable: s.id === 'aula' })), ...p1.salas, ...p0.salas, ...EXTERIOR],
        muros: [...aula.muros, ...p1.muros, ...p0.muros, ...arriba, ...valla()],
        ...(cerrojos ? { inicio: { x: D + 5.2, z: r2(XW - (Xm(0, 2420) + Xm(0, 2740)) / 2), giro: 90 } } : {}),
        muebles: [...aula.muebles, ...p1.muebles, ...p0.muebles, ...navidad, ...adornos(), ...adornos(-D, -H1),
            // la entrada de la foto: balcón encima de la puerta y chimenea en el tejado
            { tipo: 'balcon', x: D - 0.08, z: zEntrada, y: H1, giro: 270, ancho: 4.4, fondo: 1.4 },
            { tipo: 'chimenea', x: D + 3.2, z: zEntrada + 1.5, y: H1 + ALTO + 0.25 + 0.75 }],
        tejados: [{ rect: [D - 0.6, Z_ESTE - 0.6, D + ANCHO_ED + 0.6, Z_OESTE + 0.6], y: H1 + ALTO + 0.25, alto: 2.3, color: '#a8553a' }],
        // placa verde «3º A» junto a su puerta de delante, por el lado del pasillo
        carteles: [...aula.carteles, { x: 6.49, y: 1.95, z: -4.65, giro: 90, ancho: 0.5, alto: 0.1, marco: '#145c32', fondo: '#1f8a4c', color: '#ffffff', texto: '3º A' }, ...p1.carteles, ...p0.carteles],
        info: [...aula.info, ...p1.info, ...p0.info],
        saltos: [...p1.saltos, ...p0.saltos],
        regalos: [...p1.regalos, ...p0.regalos],
        // simulacro de incendio: punto de encuentro en el patio (lejos de la fachada) y escaleras con nombre
        puntoEncuentro: { x: D - 16, z: 8 },
        escaleras: ESCALERAS.map(e => ({ id: e.id, nombre: e.nombre })),
        // escaleras andables: el motor sube y baja la cámara con los peldaños y, a media escalera, cambia de planta
        escalerasAndables: { dx: D, dy: PLANTAS[1].cota },
        // escalera de cada clase según el plano de evacuación: en la planta primera, las del oeste del núcleo central (aseos
        // y vestíbulo) bajan por la escalera oeste; las del este, por la central
        escaleraDe: sala => ((sala.rect[1] + sala.rect[3]) / 2 > r2(XW - Xm(1, 2420)) ? 'oeste' : 'central'),
    };
}
