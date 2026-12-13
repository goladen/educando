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
    puestoPC: { // pupitre del aula de informática con su ordenador (el monitor mira al alumno: +z es hacia donde mira… el alumno está en −z)
        huella: [0.7, 0.5],
        dibujar(p, m) {
            MUEBLES.pupitre.dibujar(p, m);
            p.caja(0.48, 0.3, 0.03, 0, 0.95, 0.12, '#2b2f33'); p.caja(0.44, 0.26, 0.01, 0, 0.95, 0.103, '#3d5a73'); p.caja(0.06, 0.1, 0.06, 0, 0.8, 0.14, '#2b2f33');
            p.caja(0.4, 0.02, 0.13, 0, 0.755, -0.1, '#3a3e42');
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
    // ── Exterior ──
    arbol: { // `alto` (≈ 3-6 m); `joven` = arbolito recién plantado con tutor
        huella: [0.4, 0.4],
        dibujar(p, m) {
            const a = m.alto || 4.5, copa = m.joven ? 0.9 : a * 0.32;
            p.cil(m.joven ? 0.04 : 0.14, a * 0.55, 0, a * 0.275, 0, '#7a5535', m.joven ? 0.035 : 0.11);
            p.cil(copa, a * 0.5, 0, a * 0.7, 0, m.color || '#5b9350', copa * 0.15);
            p.cil(copa * 0.8, a * 0.3, 0, a * 0.5, 0, m.color || '#5b9350', copa);
        },
    },
    pingpong: { // mesa de ping-pong de exterior (azul, patas en arco)
        huella: [1.6, 2.8],
        dibujar(p) {
            p.caja(1.52, 0.05, 2.74, 0, 0.74, 0, '#2f5d8a'); p.caja(1.52, 0.02, 0.02, 0, 0.775, 0, '#ffffff');
            p.caja(1.6, 0.16, 0.03, 0, 0.84, 0, '#dfe6ea'); // red
            p.caja(0.03, 0.01, 2.74, 0, 0.767, 0, '#ffffff');
            LADOS.forEach(s => { p.caja(1.2, 0.7, 0.08, 0, 0.36, s * 0.9, '#2c4f73'); p.caja(1.4, 0.06, 0.35, 0, 0.03, s * 0.9, '#2c4f73'); });
        },
    },
    pista: { // líneas de una pista (`ancho` × `largo`); `canastas: true` = canastas de baloncesto en los fondos (±z)
        dibujar(p, m) {
            const W = m.ancho || 15, L = m.largo || 28, l = 0.06, y = 0.006, B = '#f4f4ee';
            p.caja(W + 2, 0.008, L + 2, 0, 0.002, 0, m.color || '#a7584a'); // suelo de la pista
            LADOS.forEach(s => { p.caja(W, 0.01, l, 0, y, s * L / 2, B); p.caja(l, 0.01, L, s * W / 2, y, 0, B); });
            p.caja(W, 0.01, l, 0, y, 0, B);
            for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p.caja(0.12, 0.01, 0.12, Math.cos(a) * 1.8, y, Math.sin(a) * 1.8, B); }
            if (m.canastas) LADOS.forEach(s => {
                p.caja(4.9, 0.01, l, 0, y, s * (L / 2 - 5.8), B); LADOS.forEach(k => p.caja(l, 0.01, 5.8, k * 2.45, y, s * (L / 2 - 2.9), B));
                p.cil(0.06, 3.05, 0, 1.525, s * (L / 2 + 0.6), '#5c6670');
                p.caja(1.8, 1.05, 0.04, 0, 3.3, s * (L / 2 - 0.3), '#f4f4ee'); p.caja(0.6, 0.45, 0.045, 0, 3.2, s * (L / 2 - 0.3), '#c0392b');
                p.caja(0.06, 0.06, 0.9, 0, 3.05, s * (L / 2 - 0.75), '#5c6670');
                for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.caja(0.05, 0.03, 0.05, Math.cos(a) * 0.23, 3.05, s * (L / 2 - 1.2) + Math.sin(a) * 0.23, '#e8590c'); }
            });
        },
    },
    jardin: { // jardincito: bordillo, tierra con césped, arbustos y un par de árboles (`ancho` × `fondo`)
        huella: m => [m.ancho || 5, m.fondo || 4],
        dibujar(p, m) {
            const W = m.ancho || 5, D = m.fondo || 4;
            LADOS.forEach(s => { p.caja(W, 0.18, 0.12, 0, 0.09, s * D / 2, '#b8b2a6'); p.caja(0.12, 0.18, D, s * W / 2, 0.09, 0, '#b8b2a6'); });
            p.caja(W - 0.12, 0.12, D - 0.12, 0, 0.06, 0, '#6f9a4c');
            [[-0.3, -0.25], [0.3, 0.2], [-0.1, 0.3], [0.35, -0.3], [0, 0], [-0.38, 0.05]].forEach(([u, v], i) => {
                const x = u * W, z = v * D, r = 0.35 + (i % 3) * 0.12;
                if (i < 2) { p.cil(0.08, 1.5, x, 0.85, z, '#7a5535', 0.06); p.cil(0.9, 1.6, x, 2.2, z, i ? '#4e8344' : '#5b9350', 0.2); }
                else p.cil(r, r * 1.4, x, 0.12 + r * 0.7, z, i % 2 ? '#3f7a3a' : '#567f3c', r * 0.4);
            });
        },
    },
    losa: { // suelo plano (hormigón, grava, calle…) de `ancho` × `fondo`; su cara de arriba queda en `y`
        dibujar(p, m) { p.caja(m.ancho || 4, 0.05, m.fondo || 4, 0, -0.025 + 0.004, 0, m.color || '#c9c5bd'); },
    },
    farola: { huella: [0.3, 0.3], dibujar(p) { p.cil(0.05, 3.6, 0, 1.8, 0, '#3a4148'); p.cil(0.2, 0.3, 0, 3.75, 0, '#f4f2e6', 0.12); } },
    balcon: { // losa volada con barandilla de barrotes; el frente (+z) da a la calle; se pone con `y` = altura del piso
        dibujar(p, m) {
            const W = m.ancho || 3.6, D = m.fondo || 1.5, H = 1.0, M = '#3b3f44';
            p.caja(W, 0.18, D, 0, -0.09, D / 2, '#e9e1d0');
            p.caja(W, 0.04, 0.05, 0, H, D - 0.03, M); LADOS.forEach(s => p.caja(0.05, 0.04, D, s * (W / 2 - 0.03), H, D / 2, M));
            for (let x = -W / 2 + 0.05; x <= W / 2; x += 0.12) p.caja(0.02, H, 0.02, x, H / 2, D - 0.03, M);
            LADOS.forEach(s => { for (let z = 0.1; z < D; z += 0.12) p.caja(0.02, H, 0.02, s * (W / 2 - 0.03), H / 2, z, M); });
        },
    },
    rosal: { huella: [0.7, 0.5], dibujar(p) { p.cil(0.35, 1.3, 0, 0.75, 0, '#3f7a3a', 0.15); [[0.1, 1.2, 0.3], [-0.2, 0.9, 0.32], [0.25, 0.7, 0.3], [-0.05, 1.45, 0.2], [0.2, 1.05, -0.3], [-0.25, 0.6, 0.3]].forEach(([x, y, z]) => p.caja(0.09, 0.09, 0.09, x, y, z, '#c81e3a')); } },
    aplique: { dibujar(p) { p.caja(0.08, 0.08, 0.12, 0, 0, 0.06, '#555b60'); p.cil(0.17, 0.3, 0, 0, 0.26, '#fbfaf3', 0.13); } }, // farolillo de globo en la pared (y = altura)
    chimenea: { dibujar(p) { p.caja(0.6, 1.4, 0.6, 0, 0.7, 0, '#c9a46e'); p.caja(0.75, 0.08, 0.75, 0, 1.44, 0, '#8d8375'); p.caja(0.4, 0.3, 0.4, 0, 1.63, 0, '#3b3f44'); } },
    gimnasio: { // pabellón vecino: caja con tejado a dos aguas (`ancho` × `fondo` × `alto`)
        dibujar(p, m) {
            const W = m.ancho || 18, D = m.fondo || 30, H = m.alto || 7;
            p.caja(W, H, D, 0, H / 2, 0, '#d8c6a6'); p.caja(W + 0.1, 0.8, D + 0.1, 0, 0.4, 0, '#c4a98a');
            for (let z = -D / 2 + 2; z < D / 2 - 1; z += 3) LADOS.forEach(s => p.caja(0.04, 1, 1.8, s * (W / 2 + 0.02), H - 1.4, z, '#2f3a44'));
            p.caja(W + 0.6, 0.3, D + 0.6, 0, H + 0.15, 0, '#8f8a80');
        },
    },
    arbolNavidad: { // abeto con bolas y estrella (escape room de Navidad)
        huella: [1.1, 1.1],
        dibujar(p, m) {
            const a = m.alto || 2.2, BOLAS = ['#dc2626', '#facc15', '#2563eb', '#f8fafc', '#db2777'];
            p.caja(0.5, 0.35, 0.5, 0, 0.175, 0, '#b91c1c'); p.cil(0.07, 0.3, 0, 0.45, 0, '#6b4423');
            [[0.62, 0.55], [0.5, 1.05], [0.36, 1.5]].forEach(([r, y], i) => p.cil(r * a / 2.2, 0.75 * a / 2.2, 0, y * a / 2.2 + 0.35, 0, i % 2 ? '#166534' : '#15803d', 0.04));
            for (let i = 0; i < 16; i++) { const t = i / 16, ang = i * 2.4, r = (0.55 - t * 0.42) * a / 2.2, y = (0.55 + t * 1.25) * a / 2.2 + 0.3; p.caja(0.08, 0.08, 0.08, Math.cos(ang) * r, y, Math.sin(ang) * r, BOLAS[i % BOLAS.length]); }
            p.caja(0.16, 0.16, 0.04, 0, a + 0.3, 0, '#facc15'); p.caja(0.04, 0.16, 0.16, 0, a + 0.3, 0, '#facc15');
            [[-0.45, 0.35, '#7c3aed'], [0.4, 0.4, '#dc2626'], [0.1, -0.5, '#16a34a']].forEach(([x, z, c]) => { p.caja(0.3, 0.24, 0.3, x, 0.12, z, c); p.caja(0.32, 0.04, 0.06, x, 0.25, z, '#facc15'); });
        },
    },
    regalo: { // caja de regalo con lazo
        huella: [0.45, 0.45],
        dibujar(p, m) { const c = m.color || '#dc2626'; p.caja(0.42, 0.34, 0.42, 0, 0.17, 0, c); p.caja(0.44, 0.35, 0.07, 0, 0.175, 0, '#facc15'); p.caja(0.07, 0.35, 0.44, 0, 0.175, 0, '#facc15'); p.caja(0.18, 0.08, 0.06, 0, 0.38, 0, '#facc15'); },
    },
    murete: { huella: m => [m.ancho || 0.14, m.fondo || 3], dibujar() { } }, // solo choca (el murete de la escalera lo dibuja la escalera)
    // Escalera de ida y vuelta (dos tramos y un rellano al fondo). Se entra por el frente (+z), por el tramo de la
    // izquierda (−x) y se vuelve por el de la derecha. `sentido`: 1 = sube (planta baja), −1 = baja (hueco hacia abajo:
    // la sala no debe tener suelo). `ancho` × `largo` = el hueco entero. Sin huella: se pisa (al entrar, se cambia de planta).
    escalera: {
        dibujar(p, m) {
            const W = m.ancho || 3, L = m.largo || 4.5, s = m.sentido === -1 ? -1 : 1, n = 9, h = 0.17, rell = 1.15, e = m.espejo ? -1 : 1; // espejo: se sube por la derecha
            const run = (L - rell) / n, w = W / 2 - 0.08, FONDO = -3.4, PELD = '#cfc3ad', LADO = '#e6e1d6';
            const peldano = (cx, cz, top, prof, ancho = w) => { // macizo hasta el suelo (sube) o desde el fondo del hueco (baja)
                const y0 = s > 0 ? 0 : FONDO, y1 = top;
                p.caja(ancho, y1 - y0, prof, cx, (y0 + y1) / 2, cz, PELD);
                p.caja(ancho, 0.02, prof, cx, y1 + 0.01, cz, '#bdb09a');
            };
            for (let i = 0; i < n; i++) {
                const zA = L / 2 - (i + 0.5) * run; // tramo 1: del frente al fondo
                peldano(e * (-W / 4 - 0.02), zA, s * (i + 1) * h, run);
                peldano(e * (W / 4 + 0.02), -L / 2 + rell + (i + 0.5) * run, s * (n + 2 + i) * h, run); // tramo 2: vuelve
            }
            peldano(0, -L / 2 + rell / 2, s * (n + 1) * h, rell, W); // rellano
            // murete central con pasamanos y paredes del hueco (si baja)
            const yM0 = s > 0 ? 0 : FONDO, yM1 = s > 0 ? 4.3 : 0.95; // abajo, hasta por encima del tramo que sube
            p.caja(0.12, yM1 - yM0, L - rell, 0, (yM0 + yM1) / 2, rell / 2, LADO);
            p.caja(0.06, 0.05, L - rell, 0, yM1 + 0.02, rell / 2, '#7b3f1f');
            if (s < 0) {
                p.caja(W, -FONDO, 0.08, 0, FONDO / 2, -L / 2, LADO);
                LADOS.forEach(k => p.caja(0.08, -FONDO, L, k * W / 2, FONDO / 2, 0, LADO));
                p.caja(W / 2, -FONDO, 0.08, e * W / 4, FONDO / 2, L / 2, LADO); // bajo la barandilla de la entrada: el hueco del otro tramo
            }
        },
    },
};
