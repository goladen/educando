// El aula real (fotos de 2026-12-03, medidas aproximadas del profesor: 8,6 × 6,4 m, 2,5 m de alto).
// Mirando a la pizarra: ventanas a la izquierda (x = 0), pasillo a la derecha (x = 6,4), fondo en z = 0.
// Las fotos NO se usan como textura (salen mochilas, abrigos y apuntes): solo colores y posiciones.
// Formato de los datos: ver coleEjemplo.js.
const ALTO = 2.5, LARGO = 8.6, ANCHO = 6.4, P = 0.075; // P = media pared
const BAJO = '#bcb3a6', ARRIBA = '#f0ede7', FACHADA = '#e2d6c2';
const zocalo = (interior, otro = FACHADA, cara = 0) => ({ alto: 1.45, colores: cara === 0 ? [interior, otro] : [otro, interior] });
const pared = (a, b, interior, cara, extra = {}) => ({
    a, b, alto: ALTO, rodapie: '#a39886',
    colores: cara === 0 ? [ARRIBA, extra.otro || FACHADA] : [extra.otro || FACHADA, ARRIBA],
    bajo: zocalo(BAJO, extra.otroBajo || extra.otro || FACHADA, cara), huecos: extra.huecos || [],
});
const ventana = en => ({ tipo: 'ventana', en, ancho: 2.1, desde: 0.85, alto: 1.6, cajon: 0.3, persiana: 0.4, hoja: 0.55, marco: '#7b3f1f', colorCajon: '#8a4524' });
const puerta = en => ({ tipo: 'puerta', en, ancho: 0.92, alto: 2.05, abre: -1, color: '#7a3420', marco: '#b0703a' });

// ── Distribuciones de las mesas ──────────────────────────────────────────────
// Zona de alumnos: x 0,6…5,9 (pilares y radiadores a la izquierda) y z −7…−0,9 (delante, la mesa del
// profe; detrás queda libre el sitio por donde se entra). Entre mesas se dejan ≥ 0,45 m para pasar.
const MESA = '#d5d9a4', SILLA = '#a9c38a', METAL = '#557d3c';
const silla = (x, z, giro) => ({ tipo: 'silla', x, z, giro, color: SILLA, metal: METAL });
let ESC = 1; // escala de pupitres y sillas de alumnos (más pequeños para los peques); la pone montarAula
/** Pupitre con su silla; `giro` = hacia dónde mira el alumno (180 = a la pizarra). */
function puesto(x, z, giro) {
    const a = giro * Math.PI / 180, fx = Math.sin(a), fz = Math.cos(a), k = 0.42 * ESC;
    return [{ tipo: 'pupitre', x, z, giro, color: MESA, metal: METAL, escala: ESC }, { ...silla(+(x - fx * k).toFixed(3), +(z - fz * k).toFixed(3), giro), escala: ESC }];
}
/** Reparte n puestos en filas de `cols` posiciones; la última fila, centrada. */
function enFilas(n, xs, zs, giro = 180) {
    const out = [];
    for (let f = 0; f < zs.length && n > 0; f++) {
        const k = Math.min(n, xs.length), salto = Math.floor((xs.length - k) / 2);
        for (let i = 0; i < k; i++) out.push(...puesto(xs[salto + i], zs[f], giro));
        n -= k;
    }
    return out;
}
const FILAS_Z = [-6.45, -5.3, -4.15, -3.0, -1.85];

export const DISTRIBUCIONES = {
    parejas: { nombre: 'Por parejas', emoji: '👫', max: 30, colocar: n => enFilas(n, [0.9, 1.6, 2.85, 3.55, 4.8, 5.5], FILAS_Z) },
    filas: { nombre: 'En filas', emoji: '🪑', max: 30, colocar: n => enFilas(n, [0.95, 2.07, 3.2, 4.33, 5.45], [-6.45, -5.45, -4.45, -3.45, -2.45, -1.45]) },
    examen: { nombre: 'Examen', emoji: '📝', max: 20, colocar: n => enFilas(n, [0.95, 2.05, 3.15, 4.25, 5.35], [-6.45, -5.15, -3.85, -2.55]) },
    grupos: {
        nombre: 'Grupos de 4', emoji: '👥', max: 36,
        colocar(n) { // dos mesas mirando a dos, las sillas por fuera
            const out = [];
            for (const z of [-6.1, -4.0, -1.9]) for (const x of [1.35, 3.2, 5.05]) {
                for (const [dx, dz, giro] of [[-0.35, 0.25, 180], [0.35, 0.25, 180], [-0.35, -0.25, 0], [0.35, -0.25, 0]]) {
                    if (n-- <= 0) return out;
                    out.push(...puesto(x + dx, z + dz, giro));
                }
            }
            return out;
        },
    },
    u: {
        nombre: 'En U', emoji: '🔲', max: 15,
        colocar(n) { // abierta hacia la pizarra; esquinas libres para pasar y, a la derecha, sitio para la puerta de delante
            const lados = [-6.6, -5.88, -5.16, -4.44, -3.72, -3.0], sitios = [];
            lados.forEach(z => sitios.push([1.1, z, 90]));
            lados.filter(z => z < -6.4 || z > -4.8).forEach(z => sitios.push([5.4, z, 270]));
            [1.8, 2.5, 3.2, 3.9, 4.6].forEach(x => sitios.push([x, -1.7, 180]));
            // se ocupa empezando por el fondo y alternando lados, para que quede simétrica
            sitios.sort((a, b) => (b[1] - a[1]) || (a[0] - b[0]));
            return sitios.slice(0, n).flatMap(([x, z, g]) => puesto(x, z, g));
        },
    },
    asamblea: {
        nombre: 'Asamblea', emoji: '⭕', max: 30,
        colocar(n) { // solo sillas en corro, mirando al centro
            const cx = 3.2, cz = -3.95, r = Math.max(1.1, n * 0.62 / (2 * Math.PI)), rx = Math.min(2.3, r), rz = Math.min(2.85, r);
            return Array.from({ length: n }, (_, i) => {
                const a = i / n * Math.PI * 2, x = cx + Math.sin(a) * rx, z = cz + Math.cos(a) * rz;
                return { ...silla(+x.toFixed(3), +z.toFixed(3), Math.round(Math.atan2(cx - x, cz - z) * 180 / Math.PI)), escala: ESC };
            });
        },
    },
};

// Pantallas con pikt.es: se ven con la portada y al pulsarlas se abre la web de verdad
const PIKT = { url: '/', imagen: '/og-image.png', titulo: 'pikt.es' };
const enPared = { frente: -LARGO + P, fondo: -P, ventanas: P, pasillo: ANCHO - P }; // caras interiores

/** Curso aproximado para una estatura media (solo orientativo, para el panel). */
export function cursoDeEstatura(h) {
    return h < 1.12 ? 'Infantil' : h < 1.24 ? '1º-2º Primaria' : h < 1.37 ? '3º-4º Primaria' : h < 1.5 ? '5º-6º Primaria' : h < 1.62 ? '1º-2º ESO' : h < 1.7 ? '3º-4º ESO' : 'Bachillerato / adultos';
}

/** Alumnos en las sillas: mezcla de chicas y chicos (siempre la misma para la misma clase) y estaturas variadas. */
function sentarAlumnos(puestos, chicas, estatura) {
    const sillas = puestos.filter(m => m.tipo === 'silla'), n = sillas.length;
    const sexos = sillas.map((_, i) => (i < Math.min(chicas, n) ? 'chica' : 'chico'));
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [sexos[i], sexos[j]] = [sexos[j], sexos[i]]; }
    return sillas.map((m, i) => {
        const a = m.giro * Math.PI / 180, atras = 0.2 * ESC + 0.12; // de pie, detrás de su silla
        return {
            id: i, sexo: sexos[i], semilla: i + 1, estatura: +(estatura * (0.94 + rnd() * 0.12)).toFixed(3),
            x: +(m.x - Math.sin(a) * atras).toFixed(3), z: +(m.z - Math.cos(a) * atras).toFixed(3), giro: m.giro,
            asiento: 0.465 * ESC, pz: atras - 0.04 * ESC, sentado: true,
        };
    });
}

/**
 * El aula con `alumnos` puestos colocados según `distribucion` (clave de DISTRIBUCIONES).
 * `conAlumnos`: sienta a los alumnos (`chicas` de ellos son chicas) de `estatura` media; `profe`: 'profesora' | 'profesor'.
 * `enEdificio`: el aula va dentro del instituto (instituto.js): sin el pasillo inventado (lo pone el edificio).
 */
export function montarAula({ alumnos = 24, distribucion = 'parejas', conAlumnos = true, chicas = 12, estatura = 1.6, profe = 'profesora', enEdificio = false } = {}) {
    const d = DISTRIBUCIONES[distribucion] || DISTRIBUCIONES.parejas;
    ESC = +Math.max(0.66, Math.min(1, estatura / 1.62)).toFixed(3);
    const puestos = d.colocar(Math.max(0, Math.min(d.max, Math.round(alumnos) || 0)));
    const personas = conAlumnos ? sentarAlumnos(puestos, chicas, estatura) : [];
    personas.push({ id: 'profe', profe: true, sexo: profe === 'profesor' ? 'chico' : 'chica', semilla: profe === 'profesor' ? 41 : 57, estatura: profe === 'profesor' ? 1.76 : 1.67, x: 4.35, z: -7.75, giro: 0, asiento: 0.465, pz: 0.3, sentado: false });
    const aula = {
        personas,
        nombre: 'Nuestra clase',
        exterior: 'ciudad',
        inicio: { x: 2.22, z: -0.6, giro: 0 },
        salas: [
            { id: 'aula', nombre: 'Clase', emoji: '🏫', rect: [0, -LARGO, ANCHO, 0], alto: ALTO, suelo: 'terrazo', color: '#cbb89f', luces: 'tubo', ejeTubos: 'x' },
            { id: 'pasillo', nombre: 'Pasillo', emoji: '🚪', rect: [ANCHO, -LARGO, ANCHO + 2.5, 0], alto: ALTO, suelo: 'terrazo', color: '#cbb89f', luces: 'tubo', entrada: { x: ANCHO + 1.2, z: -3.8, giro: 30 } }, // mirando a la puerta de delante
        ],
        muros: [
            pared([0, -LARGO], [ANCHO, -LARGO], BAJO, 0),                                                  // pizarra
            pared([0, -LARGO], [0, 0], BAJO, 1, { huecos: [ventana(1.0), ventana(4.2)] }),                // ventanas
            pared([0, 0], [ANCHO, 0], BAJO, 1, enEdificio ? { otro: ARRIBA, otroBajo: BAJO } : {}),        // fondo (detrás, otra aula)
            pared([ANCHO, -LARGO], [ANCHO, 0], BAJO, 0, { otro: ARRIBA, otroBajo: BAJO, huecos: [puerta(2.4), puerta(7.35)] }), // pasillo
            // pasillo
            pared([ANCHO + 2.5, -LARGO], [ANCHO + 2.5, 0], BAJO, 0, { huecos: [ventana(1.5), ventana(5.0)] }),
            pared([ANCHO, -LARGO], [ANCHO + 2.5, -LARGO], BAJO, 0),
            pared([ANCHO, 0], [ANCHO + 2.5, 0], BAJO, 1),
        ],
        muebles: [
            ...puestos,
            // mesa del profe junto a las ventanas, delante
            { tipo: 'mesaProfe', x: 1.35, z: -7.6, giro: 0, ordenador: { giro: -45, web: PIKT } }, silla(1.35, -8.15, 0),
            // pared de la pizarra
            { tipo: 'pantalla', x: 3.0, y: 1.45, z: enPared.frente + 0.035, web: PIKT },
            { tipo: 'reloj', x: 4.1, y: 2.0, z: enPared.frente + 0.02 },
            { tipo: 'pizarra', x: 5.25, y: 1.5, z: enPared.frente + 0.015, ancho: 1.9, alto: 1.2, tiza: true },
            { tipo: 'aire', x: 2.7, y: 2.22, z: enPared.frente + 0.11 },
            { tipo: 'altavoz', x: 1.5, y: 2.25, z: enPared.frente + 0.1 },
            { tipo: 'altavoz', x: 6.1, y: 2.25, z: enPared.frente + 0.1 },
            // pared de las ventanas: pilares y radiadores
            { tipo: 'pilar', x: P + 0.125, z: enPared.frente + 0.2, ancho: 0.25, fondo: 0.4, altoPilar: ALTO, colores: [BAJO, ARRIBA] },
            { tipo: 'pilar', x: P + 0.125, z: -4.95, ancho: 0.25, fondo: 0.4, altoPilar: ALTO, colores: [BAJO, ARRIBA] },
            { tipo: 'radiador', x: P + 0.06, z: -6.55, giro: 90, ancho: 1.2 },
            { tipo: 'radiador', x: P + 0.06, z: -3.35, giro: 90, ancho: 1.2 },
            // fondo: corcho, colgadores y un cuadro
            { tipo: 'corcho', x: 1.25, y: 1.45, z: enPared.fondo - 0.015, giro: 180, ancho: 1.9, alto: 1.0 },
            { tipo: 'perchero', x: 2.9, y: 1.72, z: enPared.fondo - 0.013, giro: 180, ancho: 1.0 },
            { tipo: 'perchero', x: 3.95, y: 1.72, z: enPared.fondo - 0.013, giro: 180, ancho: 1.0 },
            { tipo: 'cuadro', x: 5.3, y: 1.95, z: enPared.fondo - 0.01, giro: 180 },
            // pared del pasillo: puerta, armario empotrado, puerta
            { tipo: 'armarioPared', x: enPared.pasillo - 0.03, z: -4.2, giro: 270, ancho: 1.6, alto: 2.1 },
            { tipo: 'emergencia', x: enPared.pasillo - 0.035, y: 2.3, z: -5.74, giro: 270 },
            { tipo: 'papelera', x: 6.1, z: -0.2 },
            // pasillo
            { tipo: 'banco', x: ANCHO + 2.15, z: -3.3, giro: 270 },
            { tipo: 'planta', x: ANCHO + 2.15, z: -0.4 },
        ],
        // sitios en el suelo para los objetos grandes de la clase conjunta (giro = hacia dónde miran; max = tamaño máximo)
        huecosObjetos: [
            ...[0.7, 1.45, 3.3, 4.1, 4.9].map(x => ({ x, z: -0.4, giro: 180, max: 0.6 })),
            { x: 6.0, z: -8.1, giro: 0, max: 0.6 }, { x: 0.55, z: -1.6, giro: 90, max: 0.6 },
            ...[-7.8, -6.6, -5.4, -1.6].map(z => ({ x: ANCHO + 2.1, z, giro: 270, max: 0.7 })),
        ],
        // pedestales para los modelos del Visor 3D (delante de la clase y por el pasillo, sin cortar el paso)
        pedestales: [
            { x: 3.25, z: -7.15, giro: 0 }, { x: 5.85, z: -7.3, giro: 0 },
            ...[-7.9, -6.75, -2.4, -1.25].map(z => ({ x: ANCHO + 1.1, z, giro: 270 })),
        ],
        carteles: [],
        info: [
            { id: 'clase', x: 4.17, z: -7.1, titulo: 'Nuestra clase', texto: 'Aquí va lo que queráis contar del aula: el curso, las asignaturas que se dan, la pizarra digital o los proyectos que hacéis.' },
            { id: 'pasillo', x: ANCHO + 1.25, z: -6.2, titulo: 'El pasillo', texto: 'Desde aquí se sigue al resto del cole. Más adelante se podrán añadir más aulas, la biblioteca o el gimnasio.' },
        ],
    };
    if (!enEdificio) return aula;
    // Dentro del instituto: fuera el pasillo inventado (sala, sus 3 paredes, banco, planta y su punto «i»);
    // al fondo del pasillo real hay un despacho: nada de huecos ni pedestales delante de él
    const enPasillo = (x, z) => x > ANCHO && z < -5.3;
    return {
        ...aula,
        salas: aula.salas.filter(s => s.id !== 'pasillo'),
        muros: aula.muros.slice(0, 4),
        muebles: aula.muebles.filter(m => m.tipo !== 'banco' && !(m.tipo === 'planta' && m.x > ANCHO)),
        huecosObjetos: aula.huecosObjetos.filter(h => !enPasillo(h.x, h.z)),
        pedestales: aula.pedestales.filter(h => !enPasillo(h.x, h.z)),
        info: aula.info.filter(i => i.id !== 'pasillo'),
    };
}

export default montarAula();
