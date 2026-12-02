// Datos de un cole de EJEMPLO (el motor no sabe nada de este centro en concreto).
// Unidades: metros y grados. Plano visto desde arriba: x → derecha, z → abajo.
//  · salas: rectángulo de suelo y techo [x0, z0, x1, z1]
//  · muros: de `a` a `b`. colores: [cara que mira a +z si el muro va hacia +x, cara contraria]
//    huecos: `en` = distancia del inicio del muro al inicio del hueco
//    abre: 1 | -1 = hacia qué cara se abre la hoja
//  · muebles: x, z = centro; giro = grados (0 → el frente mira a +z). Tipos en muebles.js
//  · carteles: rectángulo en la pared con `texto` o `imagen` (URL de una foto o mural)
//  · info: puntos «i» con título y texto
const pupitres = [];
[-4.6, -3.2, -1.8].forEach(z => [2.6, 4.1, 5.6, 6.9].forEach(x => {
    pupitres.push({ tipo: 'pupitre', x, z, giro: 90 }, { tipo: 'silla', x: x + 0.5, z, giro: 270 });
}));

const CREMA = '#f3ead7', VERDE = '#cfe3d4', AZUL = '#cddff0', BLANCO = '#f5f3ee';

export default {
    nombre: 'Cole de ejemplo',
    inicio: { x: 1, z: 1.25, giro: -90 }, // giro 0 = mirando a −z; −90 = mirando a +x
    salas: [
        { id: 'pasillo', nombre: 'Pasillo', emoji: '🚪', rect: [0, 0, 16, 2.5], alto: 3, suelo: 'terrazo', color: '#d9d2c3' },
        { id: 'aula', nombre: 'Aula', emoji: '🏫', rect: [0, -7, 8, 0], alto: 3, suelo: 'baldosa', color: '#cfd6da', entrada: { x: 1.2, z: -1.3, giro: -45 } },
        { id: 'biblioteca', nombre: 'Biblioteca', emoji: '📚', rect: [8, -7, 16, 0], alto: 3, suelo: 'parquet', color: '#b98955', entrada: { x: 12, z: -1.3, giro: 0 } },
    ],
    muros: [
        { a: [0, 0], b: [8, 0], colores: [CREMA, VERDE], huecos: [{ tipo: 'puerta', en: 0.7, ancho: 0.95, alto: 2.1, abre: -1, color: '#3f7d63' }] },
        { a: [8, 0], b: [16, 0], colores: [CREMA, AZUL], huecos: [{ tipo: 'puerta', en: 3.5, ancho: 0.95, alto: 2.1, abre: -1, color: '#2f6690' }] },
        { a: [0, 2.5], b: [16, 2.5], colores: [BLANCO, CREMA], huecos: [2, 6, 10].map(en => ({ tipo: 'ventana', en, ancho: 2.4, desde: 1.1, alto: 1.3 })) },
        { a: [0, -7], b: [8, -7], colores: [VERDE, BLANCO], huecos: [1.4, 4.6].map(en => ({ tipo: 'ventana', en, ancho: 2.2, desde: 0.95, alto: 1.5 })) },
        { a: [8, -7], b: [16, -7], colores: [AZUL, BLANCO], huecos: [{ tipo: 'ventana', en: 2, ancho: 4, desde: 0.95, alto: 1.5 }] },
        { a: [0, -7], b: [0, 0], colores: [BLANCO, VERDE] },
        { a: [8, -7], b: [8, 0], colores: [VERDE, AZUL] },
        { a: [16, -7], b: [16, 0], colores: [AZUL, BLANCO] },
        { a: [0, 0], b: [0, 2.5], colores: [BLANCO, CREMA] },
        { a: [16, 0], b: [16, 2.5], colores: [CREMA, BLANCO] },
    ],
    muebles: [
        ...pupitres,
        { tipo: 'mesaProfe', x: 1.3, z: -5.6, giro: 90 }, { tipo: 'silla', x: 0.65, z: -5.6, giro: 90 },
        { tipo: 'armario', x: 7.65, z: -0.75, giro: 270, color: '#9c7a55' },
        { tipo: 'papelera', x: 0.4, z: -6.5 }, { tipo: 'planta', x: 7.5, z: -6.5 },
        ...[8.9, 10.1, 13.9, 15.1].map(x => ({ tipo: 'estanteria', x, z: -0.27, giro: 180 })),
        ...[-5.6, -4.4, -3.2, -2].map(z => ({ tipo: 'estanteria', x: 15.73, z, giro: 270 })),
        { tipo: 'mesaRedonda', x: 10.6, z: -3.6 }, { tipo: 'mesaRedonda', x: 13, z: -4.3 },
        ...[[10.6, -3.6], [13, -4.3]].flatMap(([x, z]) => [0, 90, 180, 270].map(g => {
            const r = g * Math.PI / 180;
            return { tipo: 'silla', x: x - Math.sin(r) * 0.85, z: z - Math.cos(r) * 0.85, giro: g, color: '#d9772b' };
        })),
        { tipo: 'sofa', x: 8.55, z: -4.2, giro: 90, color: '#c0563f' }, { tipo: 'planta', x: 8.5, z: -6.4 },
        { tipo: 'banco', x: 5, z: 2.1, giro: 180 }, { tipo: 'banco', x: 9.2, z: 2.1, giro: 180 },
        ...[3.2, 3.8, 4.4, 5, 5.6, 6.2].map((x, i) => ({ tipo: 'taquilla', x, z: 0.32, giro: 0, color: ['#e07a5f', '#f2b84b', '#5b9aa0'][i % 3] })),
        { tipo: 'planta', x: 15.5, z: 2.1 },
    ],
    carteles: [
        { x: 0.09, y: 1.6, z: -3.2, giro: 90, ancho: 3.2, alto: 1.2, marco: '#8a8f94', fondo: '#1f4d3a', color: '#f4f4e8', texto: '¡Bienvenidos a clase!' },
        { x: 7.91, y: 1.6, z: -3.8, giro: 270, ancho: 2.4, alto: 1.1, marco: '#8b6239', fondo: '#c79a63', color: '#3a2815', texto: 'Nuestros trabajos' },
        { x: 8.09, y: 1.9, z: -2.2, giro: 90, ancho: 1.6, alto: 0.8, marco: '#ffffff', fondo: '#2f6690', color: '#ffffff', texto: 'Leer es viajar' },
        { x: 1.18, y: 2.42, z: 0.09, giro: 0, ancho: 0.8, alto: 0.22, marco: '#3f7d63', fondo: '#ffffff', color: '#24503e', texto: 'AULA' },
        { x: 11.98, y: 2.42, z: 0.09, giro: 0, ancho: 1.1, alto: 0.22, marco: '#2f6690', fondo: '#ffffff', color: '#1e4463', texto: 'BIBLIOTECA' },
        { x: 15.91, y: 1.7, z: 1.25, giro: 270, ancho: 1.8, alto: 1.2, marco: '#f2b84b', fondo: '#fff6dd', color: '#7a4b00', texto: 'Aquí irá el mural o el logo del cole' },
    ],
    info: [
        { id: 'bienvenida', x: 2.6, z: 1.9, titulo: 'Bienvenida', texto: 'Este es el pasillo de la primera planta. Acércate a una puerta y púlsala para abrirla: a la izquierda están el aula y, más adelante, la biblioteca.' },
        { id: 'aula', x: 1.2, z: -3.2, titulo: 'El aula', texto: 'Un aula de ejemplo con doce puestos. Aquí pondremos los colores, los muebles y los trabajos reales de vuestra clase.' },
        { id: 'biblioteca', x: 11.8, z: -5.8, titulo: 'La biblioteca', texto: 'Espacio de lectura y trabajo en grupo. Este texto puede contar el horario, los proyectos o las normas de préstamo.' },
    ],
};
