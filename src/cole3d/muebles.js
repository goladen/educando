// Muebles hechos con piezas simples, en metros reales. El frente mira a +z.
//   p.caja(ancho, alto, fondo, x, y, z, color)  ·  p.cil(radio, alto, x, y, z, color, radioArriba)
// `huella` = [ancho, fondo] que bloquea el paso.
const patas = (p, w, d, h, color) => [-1, 1].forEach(sx => [-1, 1].forEach(sz => p.caja(0.035, h, 0.035, sx * (w / 2 - 0.04), h / 2, sz * (d / 2 - 0.04), color)));
const LIBROS = ['#b23a48', '#2f6690', '#f2b84b', '#3f7d63', '#6d597a', '#e07a5f', '#264653', '#d8c9a8'];
const LADOS = [-1, 1];

export const MUEBLES = {
    pupitre: {
        huella: [0.7, 0.5],
        dibujar(p, m) { p.caja(0.7, 0.03, 0.5, 0, 0.73, 0, m.color || '#d8b582'); p.caja(0.6, 0.02, 0.36, 0, 0.58, 0, '#7d8488'); patas(p, 0.7, 0.5, 0.715, '#6a7075'); },
    },
    silla: { // el respaldo va detrás (−z): quien se sienta mira a +z
        huella: [0.4, 0.4],
        dibujar(p, m) {
            const c = m.color || '#3f7d9a';
            p.caja(0.4, 0.03, 0.4, 0, 0.45, 0, c); p.caja(0.38, 0.22, 0.03, 0, 0.74, -0.19, c);
            LADOS.forEach(s => p.caja(0.025, 0.42, 0.025, s * 0.16, 0.66, -0.19, '#6a7075'));
            patas(p, 0.4, 0.4, 0.435, '#6a7075');
        },
    },
    mesaProfe: {
        huella: [1.5, 0.7],
        dibujar(p) {
            p.caja(1.5, 0.04, 0.7, 0, 0.74, 0, '#a9784a'); p.caja(1.4, 0.5, 0.03, 0, 0.47, 0.3, '#8d6340'); patas(p, 1.5, 0.7, 0.72, '#555b60');
            p.caja(0.36, 0.02, 0.25, 0, 0.77, 0.02, '#33383c'); p.caja(0.36, 0.24, 0.015, 0, 0.88, 0.16, '#22262a');
        },
    },
    mesaRedonda: {
        huella: [1, 1],
        dibujar(p, m) { p.cil(0.6, 0.04, 0, 0.73, 0, m.color || '#e3c79c'); p.cil(0.06, 0.7, 0, 0.36, 0, '#777d82'); p.cil(0.32, 0.03, 0, 0.015, 0, '#777d82'); },
    },
    armario: {
        huella: [1.2, 0.45],
        dibujar(p, m) {
            p.caja(1.2, 2, 0.43, 0, 1, 0, m.color || '#9c7a55');
            LADOS.forEach(s => { p.caja(0.57, 1.9, 0.02, s * 0.295, 1, 0.22, '#b48d63'); p.caja(0.02, 0.16, 0.02, s * 0.05, 1.05, 0.24, '#333333'); });
        },
    },
    estanteria: {
        huella: [1.15, 0.35],
        dibujar(p, m) {
            const c = m.color || '#a87845';
            p.caja(1.09, 1.98, 0.02, 0, 1, -0.155, '#7d5a35');
            LADOS.forEach(s => p.caja(0.03, 2.03, 0.34, s * 0.56, 1.015, 0, c));
            for (let i = 0; i < 6; i++) p.caja(1.09, 0.025, 0.29, 0, 0.06 + i * 0.385, 0.02, c);
            for (let i = 0; i < 5; i++) for (let x = -0.5, k = i * 3; x < 0.48; k++) { // libros
                const w = 0.07 + (k * 7 % 5) * 0.02, h = 0.2 + (k * 5 % 4) * 0.03;
                if (k % 7 !== 5 && x + w < 0.54) p.caja(w - 0.006, h, 0.22, x + w / 2, 0.073 + i * 0.385 + h / 2, 0.02, LIBROS[(k * 3 + i) % LIBROS.length]);
                x += w;
            }
        },
    },
    sofa: {
        huella: [1.7, 0.8],
        dibujar(p, m) {
            const c = m.color || '#c0563f';
            p.caja(1.36, 0.38, 0.73, 0, 0.23, 0, c); p.caja(1.36, 0.45, 0.2, 0, 0.6, -0.26, c);
            LADOS.forEach(s => p.caja(0.18, 0.55, 0.75, s * 0.76, 0.32, 0, c));
        },
    },
    banco: {
        huella: [1.4, 0.4],
        dibujar(p) { [-0.13, 0, 0.13].forEach(z => p.caja(1.4, 0.04, 0.11, 0, 0.43, z, '#b8864f')); LADOS.forEach(s => p.caja(0.06, 0.41, 0.36, s * 0.55, 0.205, 0, '#50565b')); },
    },
    taquilla: {
        huella: [0.6, 0.45],
        dibujar(p, m) { p.caja(0.58, 1.8, 0.43, 0, 0.9, 0, '#8c9297'); [0.48, 1.35].forEach(y => { p.caja(0.54, 0.82, 0.02, 0, y, 0.22, m.color || '#5b9aa0'); p.caja(0.02, 0.1, 0.02, 0.2, y, 0.24, '#33383c'); }); },
    },
    papelera: { huella: [0.32, 0.32], dibujar(p) { p.cil(0.12, 0.38, 0, 0.19, 0, '#4b5358', 0.16); } },
    planta: {
        huella: [0.4, 0.4],
        dibujar(p) {
            p.cil(0.14, 0.34, 0, 0.17, 0, '#b5653d', 0.2);
            for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + (i % 3) * 0.07; p.cil(0.11, 0.42, Math.cos(a) * r, 0.5 + (i % 4) * 0.12, Math.sin(a) * r, i % 2 ? '#3f8a4f' : '#2f6f3e', 0.01); }
        },
    },
};
