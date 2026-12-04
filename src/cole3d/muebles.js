// Muebles hechos con piezas simples, en metros reales. El frente mira a +z.
//   p.caja(ancho, alto, fondo, x, y, z, color)  ·  p.cil(radio, alto, x, y, z, color, radioArriba)
// `huella` = [ancho, fondo] que bloquea el paso (o una función del mueble). Sin huella = no estorba.
const patas = (p, w, d, h, color) => [-1, 1].forEach(sx => [-1, 1].forEach(sz => p.caja(0.035, h, 0.035, sx * (w / 2 - 0.04), h / 2, sz * (d / 2 - 0.04), color)));
const LIBROS = ['#b23a48', '#2f6690', '#f2b84b', '#3f7d63', '#6d597a', '#e07a5f', '#264653', '#d8c9a8'];
const LADOS = [-1, 1];

export const MUEBLES = {
    pupitre: { // `metal` = color de la estructura
        huella: [0.7, 0.5],
        dibujar(p, m) {
            const metal = m.metal || '#6a7075';
            p.caja(0.7, 0.03, 0.5, 0, 0.73, 0, m.color || '#d8b582'); p.caja(0.6, 0.02, 0.36, 0, 0.58, 0, m.metal || '#7d8488');
            patas(p, 0.7, 0.5, 0.715, metal);
        },
    },
    silla: { // el respaldo va detrás (−z): quien se sienta mira a +z
        huella: [0.4, 0.4],
        dibujar(p, m) {
            const c = m.color || '#3f7d9a', metal = m.metal || '#6a7075';
            p.caja(0.4, 0.03, 0.4, 0, 0.45, 0, c); p.caja(0.38, 0.22, 0.03, 0, 0.74, -0.19, c);
            LADOS.forEach(s => p.caja(0.025, 0.42, 0.025, s * 0.16, 0.66, -0.19, metal));
            patas(p, 0.4, 0.4, 0.435, metal);
        },
    },

    // ── Lo que va en la pared: `y` = altura del centro; el fondo toca la pared y el frente mira a +z ──
    pantalla: { // pizarra digital
        dibujar(p, m) { // `web`: { url, imagen } → la pantalla enseña esa web y la abre al pulsarla
            const w = m.ancho || 1.68, h = m.alto || 0.98; p.caja(w, h, 0.07, 0, 0, 0, '#26292c');
            if (m.web) p.pantallaWeb(w - 0.06, h - 0.06, 0, 0, 0.037, m.web); else p.caja(w - 0.06, h - 0.06, 0.01, 0, 0, 0.036, '#14181c');
        },
    },
    pizarra: { // pizarra de tiza con marco y cajetín; `tiza: true` = se puede escribir en ella
        dibujar(p, m) {
            const w = m.ancho || 1.9, h = m.alto || 1.2, marco = m.marco || '#5b8a3a';
            p.caja(w, h, 0.03, 0, 0, 0, marco);
            if (m.tiza) p.pizarraTiza(w - 0.08, h - 0.08, 0, 0, 0.0235, m.color || '#2b5d6a');
            else p.caja(w - 0.08, h - 0.08, 0.01, 0, 0, 0.018, m.color || '#2b5d6a');
            p.caja(w, 0.03, 0.08, 0, -h / 2 - 0.01, 0.03, marco);
        },
    },
    corcho: {
        dibujar(p, m) {
            const w = m.ancho || 1.8, h = m.alto || 1, marco = m.marco || '#5b8a3a';
            p.caja(w, h, 0.03, 0, 0, 0, marco); p.caja(w - 0.06, h - 0.06, 0.01, 0, 0, 0.018, '#c79a62');
            [[-0.38, 0.22, 0.16, 0.22, '#ffffff'], [-0.18, 0.18, 0.18, 0.12, '#8de05a'], [0.36, 0.2, 0.2, 0.3, '#ffffff'], [0.36, -0.1, 0.2, 0.2, '#ffffff'], [0.1, 0.25, 0.1, 0.06, '#ffffff']]
                .forEach(([x, y, a, b, c]) => p.caja(a, b, 0.004, x * w, y * h, 0.025, c));
        },
    },
    cuadro: { dibujar(p, m) { const w = m.ancho || 0.4, h = m.alto || 0.3; p.caja(w, h, 0.02, 0, 0, 0, '#8b5a2b'); p.caja(w - 0.06, h - 0.06, 0.005, 0, 0, 0.012, '#f1ede4'); } },
    reloj: { dibujar(p, m) { const r = m.radio || 0.17; p.disco(r, 0.04, 0, 0, 0, '#f7f7f5'); p.caja(0.012, r * 0.6, 0.01, 0, r * 0.25, 0.025, '#333333'); p.caja(r * 0.55, 0.012, 0.01, r * 0.25, 0, 0.026, '#333333'); } },
    aire: { dibujar(p, m) { p.caja(0.88, 0.28, 0.22, 0, 0, 0, m.color || '#ece4c8'); p.caja(0.8, 0.03, 0.02, 0, -0.08, 0.11, '#3a3a3a'); } },
    altavoz: { dibujar(p) { p.caja(0.2, 0.28, 0.2, 0, 0, 0, '#1e1f22'); } },
    emergencia: { dibujar(p) { p.caja(0.32, 0.1, 0.07, 0, 0, 0, '#f4f4f0'); p.caja(0.24, 0.05, 0.01, 0, -0.005, 0.036, '#fff8d8'); } },
    perchero: { // tira de colgadores
        dibujar(p, m) { const w = m.ancho || 1; p.caja(w, 0.09, 0.025, 0, 0, 0, '#f2f0ea'); for (let x = -w / 2 + 0.1; x < w / 2 - 0.05; x += 0.16) p.caja(0.02, 0.06, 0.06, x, -0.02, 0.03, '#9aa0a6'); },
    },
    radiador: {
        huella: m => [m.ancho || 1.2, 0.12],
        dibujar(p, m) { const w = m.ancho || 1.2; for (let x = -w / 2 + 0.03; x < w / 2; x += 0.06) p.caja(0.045, 0.6, 0.09, x, 0.42, 0, '#eeeeec'); p.caja(w, 0.03, 0.03, 0, 0.14, 0, '#d8d8d4'); },
    },
    pilar: { // columna adosada; `colores` = [zócalo, arriba], `zocalo` = altura del cambio
        huella: m => [m.ancho || 0.3, m.fondo || 0.3],
        dibujar(p, m) {
            const w = m.ancho || 0.3, d = m.fondo || 0.3, alto = m.altoPilar || 2.5, z = m.zocalo || 1.45, [c0, c1] = m.colores || ['#bdb4a7', '#f1eee8'];
            p.caja(w, z, d, 0, z / 2, 0, c0); p.caja(w, alto - z, d, 0, z + (alto - z) / 2, 0, c1);
        },
    },
    armarioPared: { // armario empotrado de dos hojas
        huella: m => [m.ancho || 1.6, 0.1],
        dibujar(p, m) {
            const w = m.ancho || 1.6, h = m.alto || 2.1, c = m.color || '#9a5a2c';
            p.caja(w, h, 0.06, 0, h / 2, 0, m.marco || '#b06a35');
            LADOS.forEach(s => { p.caja(w / 2 - 0.06, h - 0.08, 0.02, s * w / 4, h / 2, 0.035, c); p.caja(0.02, 0.05, 0.03, s * 0.06, 1.05, 0.055, '#c9a43a'); });
        },
    },
    mesaProfe: {
        huella: [1.5, 0.7],
        // `ordenador`: { web, giro } → ordenador de sobremesa; el monitor mira a quien se sienta (−z), girado `giro` grados
        dibujar(p, m) {
            p.caja(1.5, 0.04, 0.7, 0, 0.74, 0, '#a9784a'); p.caja(1.4, 0.5, 0.03, 0, 0.47, 0.3, '#8d6340'); patas(p, 1.5, 0.7, 0.72, '#555b60');
            const o = m.ordenador;
            if (!o) { p.caja(0.36, 0.02, 0.25, 0, 0.77, 0.02, '#33383c'); p.caja(0.36, 0.24, 0.015, 0, 0.88, 0.16, '#22262a'); return; }
            p.caja(0.44, 0.02, 0.14, -0.05, 0.77, -0.2, '#2b2d30'); p.caja(0.07, 0.02, 0.1, 0.27, 0.77, -0.2, '#2b2d30'); // teclado y ratón
            p.caja(0.19, 0.42, 0.42, 0.5, 0.23, 0.02, '#2b2d30'); p.caja(0.01, 0.02, 0.02, 0.5, 0.38, -0.2, '#7cf29a'); // torre bajo la mesa
            p.con(0, 0, 0.08, Math.PI + (o.giro || 0) * Math.PI / 180, () => { // aquí +z = frente de la pantalla
                p.caja(0.22, 0.015, 0.16, 0, 0.765, 0, '#1f2124'); p.caja(0.05, 0.2, 0.03, 0, 0.87, -0.04, '#1f2124');
                p.caja(0.6, 0.35, 0.035, 0, 1.06, 0, '#1f2124');
                p.pantallaWeb(0.56, 0.3, 0, 1.06, 0.019, o.web);
            });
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
