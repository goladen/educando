// Pizarra de tiza dibujada en un <canvas> (sin three: el motor lo usa como textura).
// Dos capas: `fondo` (color de la pizarra, manchas de borrado y plantilla) y `tiza` (lo escrito, con
// transparencia). `vista` = las dos juntas, que es lo que se ve en el 3D.
// Coordenadas de trabajo: u, v de 0 a 1 (u a la derecha, v hacia ARRIBA, como las UV de three).
export const COLORES_TIZA = [
    { id: 'blanco', color: '#f4f1e6', nombre: 'Blanca' },
    { id: 'amarillo', color: '#f7e27a', nombre: 'Amarilla' },
    { id: 'rosa', color: '#f4a6c0', nombre: 'Rosa' },
    { id: 'azul', color: '#9fd3f5', nombre: 'Azul' },
    { id: 'verde', color: '#b6e59e', nombre: 'Verde' },
];
export const PLANTILLAS = [
    { id: 'lisa', nombre: 'Lisa' }, { id: 'cuadricula', nombre: 'Cuadrícula' },
    { id: 'pauta', nombre: 'Pauta' }, { id: 'ejes', nombre: 'Ejes' },
];
export const FUENTE_TIZA = '"Caveat", "Segoe Print", "Comic Sans MS", cursive';

let fuentePedida = null;
/** Carga la letra manuscrita de Google Fonts una sola vez (si falla, se usa la de reserva). */
export function cargarFuenteTiza() {
    if (fuentePedida) return fuentePedida;
    if (!document.querySelector('link[data-fuente-tiza]')) {
        const l = document.createElement('link');
        l.rel = 'stylesheet'; l.dataset.fuenteTiza = '1';
        l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap';
        document.head.appendChild(l);
    }
    fuentePedida = new Promise(res => {
        const fin = () => res();
        setTimeout(fin, 2500);
        (document.fonts?.load?.('600 80px "Caveat"') || Promise.resolve()).then(fin, fin);
    });
    return fuentePedida;
}

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function crearPizarraTiza(anchoM, altoM, { color = '#2b5d6a', alCambiar = () => { } } = {}) {
    const W = 2048, H = Math.round(W * altoM / anchoM), PX = W / anchoM; // píxeles por metro
    const vista = lienzo(W, H), fondo = lienzo(W, H), tiza = lienzo(W, H);
    const gV = vista.getContext('2d'), gF = fondo.getContext('2d'), gT = tiza.getContext('2d');
    let plantilla = 'lisa', s = 11;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

    function pintarFondo() {
        gF.globalCompositeOperation = 'source-over'; gF.globalAlpha = 1;
        gF.fillStyle = color; gF.fillRect(0, 0, W, H);
        s = 11;
        for (let i = 0; i < 26; i++) { // manchas de borrados anteriores
            const x = rnd() * W, y = rnd() * H, r = 90 + rnd() * 260, g = gF.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, `rgba(255,255,255,${0.025 + rnd() * 0.04})`); g.addColorStop(1, 'rgba(255,255,255,0)');
            gF.fillStyle = g; gF.fillRect(x - r, y - r, r * 2, r * 2);
        }
        gF.strokeStyle = 'rgba(244,241,230,.28)'; gF.lineWidth = 3;
        const linea = (x0, y0, x1, y1) => { gF.beginPath(); gF.moveTo(x0, y0); gF.lineTo(x1, y1); gF.stroke(); };
        const paso = Math.round(PX * 0.06); // 6 cm
        if (plantilla === 'cuadricula') {
            for (let x = paso; x < W; x += paso) linea(x, 0, x, H);
            for (let y = paso; y < H; y += paso) linea(0, y, W, y);
        } else if (plantilla === 'pauta') { // pauta doble, como la de los cuadernos de caligrafía
            for (let y = paso * 1.5; y < H - paso; y += paso * 2.5) { linea(0, y, W, y); gF.globalAlpha = 0.5; linea(0, y + paso, W, y + paso); gF.globalAlpha = 1; }
        } else if (plantilla === 'ejes') {
            gF.strokeStyle = 'rgba(244,241,230,.16)'; gF.lineWidth = 2;
            for (let x = W / 2 % paso; x < W; x += paso) linea(x, 0, x, H);
            for (let y = H / 2 % paso; y < H; y += paso) linea(0, y, W, y);
            gF.strokeStyle = 'rgba(244,241,230,.75)'; gF.lineWidth = 6;
            linea(30, H / 2, W - 30, H / 2); linea(W / 2, H - 30, W / 2, 30);
            gF.fillStyle = 'rgba(244,241,230,.75)';
            [[W - 30, H / 2, 1, 0], [W / 2, 30, 0, -1]].forEach(([x, y, dx, dy]) => { gF.beginPath(); gF.moveTo(x, y); gF.lineTo(x - dx * 30 - dy * 14, y - dy * 30 + dx * 14); gF.lineTo(x - dx * 30 + dy * 14, y - dy * 30 - dx * 14); gF.fill(); });
            gF.font = `600 44px ${FUENTE_TIZA}`; gF.textAlign = 'center'; gF.textBaseline = 'top';
            for (let k = -10; k <= 10; k++) {
                if (!k) continue;
                const x = W / 2 + k * paso, y = H / 2 - k * paso;
                if (k % 2 === 0 && x > 50 && x < W - 60) { linea(x, H / 2 - 12, x, H / 2 + 12); gF.fillText(String(k), x, H / 2 + 16); }
                if (k % 2 === 0 && y > 60 && y < H - 50) { linea(W / 2 - 12, y, W / 2 + 12, y); gF.textAlign = 'right'; gF.fillText(String(k), W / 2 - 18, y - 22); gF.textAlign = 'center'; }
            }
            gF.font = `600 56px ${FUENTE_TIZA}`; gF.fillText('x', W - 50, H / 2 + 20); gF.fillText('y', W / 2 + 40, 26);
        }
        gF.globalAlpha = 1;
    }
    function componer() { gV.drawImage(fondo, 0, 0); gV.drawImage(tiza, 0, 0); alCambiar(); }

    // Granulado: se «come» puntitos de lo recién pintado para que parezca tiza
    function granular(x0, y0, x1, y1, densidad) {
        gT.save(); gT.globalCompositeOperation = 'destination-out'; gT.fillStyle = '#000';
        const n = Math.round((x1 - x0) * (y1 - y0) * densidad);
        for (let i = 0; i < n; i++) { const t = 1 + Math.random() * 2.2; gT.globalAlpha = 0.4 + Math.random() * 0.6; gT.fillRect(x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0), t, t); }
        gT.restore();
    }

    // Deshacer: copias de la capa de tiza (pocas: cada una ocupa ~10 MB de memoria)
    const historia = [];
    function guardarPaso() {
        const c = historia.length >= 6 ? historia.shift() : lienzo(W, H);
        const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(tiza, 0, 0); historia.push(c);
    }

    let ultimo = null, herr = { modo: 'tiza', color: COLORES_TIZA[0].color, grosor: 1 };
    const aPx = (u, v) => ({ x: u * W, y: (1 - v) * H });
    function punto(u, v, inicio) {
        const p = aPx(u, v), a = inicio || !ultimo ? p : ultimo; ultimo = p;
        const borra = herr.modo === 'borrador', ancho = borra ? 70 * herr.grosor : 9 * herr.grosor;
        gT.save(); gT.lineCap = gT.lineJoin = 'round'; gT.lineWidth = ancho;
        gT.globalCompositeOperation = borra ? 'destination-out' : 'source-over';
        gT.strokeStyle = borra ? 'rgba(0,0,0,.85)' : herr.color;
        gT.beginPath(); gT.moveTo(a.x, a.y); gT.lineTo(p.x + (a === p ? 0.01 : 0), p.y); gT.stroke(); gT.restore();
        if (!borra) granular(Math.min(a.x, p.x) - ancho, Math.min(a.y, p.y) - ancho, Math.max(a.x, p.x) + ancho, Math.max(a.y, p.y) + ancho, 0.045);
        componer();
    }

    /** Parte el texto en líneas que quepan en `max` píxeles. */
    function lineas(texto, max) {
        const out = [];
        for (const parrafo of String(texto).split('\n')) {
            let act = '';
            for (const p of parrafo.split(' ')) {
                const n = act ? `${act} ${p}` : p;
                if (act && gT.measureText(n).width > max) { out.push(act); act = p; } else act = n;
            }
            out.push(act);
        }
        return out;
    }

    pintarFondo(); componer();

    return {
        canvas: vista, ancho: W, alto: H,
        /** `{ modo: 'tiza' | 'borrador' | 'texto', color, grosor }` (lo que no se pase, se queda igual). */
        herramienta(h) { herr = { ...herr, ...h }; },
        get modo() { return herr.modo; },
        empezar(u, v) { guardarPaso(); punto(u, v, true); },
        seguir(u, v) { punto(u, v, !ultimo); }, // si se había salido de la pizarra, empieza un tramo nuevo
        terminar() { ultimo = null; },
        /** Escribe `texto` con letra de tiza empezando en (u, v) (esquina de arriba a la izquierda). */
        async escribir(texto, u, v, { tam = 1, color = herr.color } = {}) {
            if (!String(texto).trim()) return;
            await cargarFuenteTiza();
            guardarPaso();
            const p = aPx(u, v), px = Math.round(78 * tam), alto = px * 1.12;
            gT.save(); gT.font = `600 ${px}px ${FUENTE_TIZA}`; gT.fillStyle = color; gT.textBaseline = 'top';
            const ls = lineas(texto, Math.max(px * 3, W - p.x - 40));
            ls.forEach((l, i) => gT.fillText(l, p.x, p.y + i * alto));
            const anchoMax = Math.max(...ls.map(l => gT.measureText(l).width), 0) + px;
            gT.restore();
            granular(p.x - 10, p.y - 10, Math.min(W, p.x + anchoMax), Math.min(H, p.y + ls.length * alto + 20), 0.03);
            componer();
        },
        /**
         * Borra y escribe lo de un paso de la lección: `{ titulo, lineas }`. Lo que va entre *asteriscos*
         * sale en tiza amarilla. La letra se ajusta para que quepa todo.
         */
        async escribirLeccion({ titulo = '', lineas = [] } = {}) {
            await cargarFuenteTiza();
            guardarPaso(); gT.clearRect(0, 0, W, H);
            const M = 70, max = W - M * 2, limpio = l => l.replace(/\*/g, '');
            const ancho = l => gT.measureText(limpio(l)).width;
            const partir = l => { // por palabras, conservando los asteriscos
                const out = []; let act = '';
                for (const p of String(l).split(' ')) { const n = act ? `${act} ${p}` : p; if (act && ancho(n) > max) { out.push(act); act = p; } else act = n; }
                out.push(act); return out;
            };
            let px = 104, filas = [];
            for (; px >= 34; px -= 4) {
                gT.font = `600 ${px}px ${FUENTE_TIZA}`;
                filas = lineas.map(l => ({ trozos: partir(l) }));
                const alto = (titulo ? px * 1.25 * 1.3 + 24 : 0) + filas.reduce((s, f) => s + f.trozos.length, 0) * px * 1.12;
                if (alto <= H - M * 2) break;
            }
            let y = M;
            gT.save(); gT.textBaseline = 'top'; gT.textAlign = 'left';
            if (titulo) {
                const pt = Math.round(px * 1.25); gT.font = `600 ${pt}px ${FUENTE_TIZA}`; gT.fillStyle = COLORES_TIZA[0].color;
                gT.fillText(limpio(titulo), M, y);
                const w = gT.measureText(limpio(titulo)).width;
                gT.strokeStyle = COLORES_TIZA[0].color; gT.lineWidth = 6; gT.lineCap = 'round';
                gT.beginPath(); gT.moveTo(M, y + pt * 1.08); gT.quadraticCurveTo(M + w / 2, y + pt * 1.14, M + w + 10, y + pt * 1.06); gT.stroke();
                y += pt * 1.3 + 24;
            }
            gT.font = `600 ${px}px ${FUENTE_TIZA}`;
            for (const f of filas) {
                let amarillo = false; // se reinicia en cada línea, por si la IA se deja un asterisco
                for (const trozo of f.trozos) {
                    let x = M;
                    for (const parte of trozo.split(/(\*)/)) {
                        if (parte === '*') { amarillo = !amarillo; continue; }
                        gT.fillStyle = amarillo ? COLORES_TIZA[1].color : COLORES_TIZA[0].color;
                        gT.fillText(parte, x, y); x += gT.measureText(parte).width;
                    }
                    y += px * 1.12;
                }
            }
            gT.restore();
            granular(0, 0, W, Math.min(H, y + 20), 0.02);
            componer();
        },
        deshacer() { const c = historia.pop(); if (!c) return false; gT.clearRect(0, 0, W, H); gT.drawImage(c, 0, 0); componer(); return true; },
        borrarTodo() { guardarPaso(); gT.clearRect(0, 0, W, H); componer(); },
        get plantilla() { return plantilla; },
        ponerPlantilla(id) { plantilla = PLANTILLAS.some(p => p.id === id) ? id : 'lisa'; pintarFondo(); componer(); },
        /** Para guardar: `{ plantilla, png }` (png = solo la tiza, con transparencia). */
        exportar() { return { plantilla, png: tiza.toDataURL('image/png') }; },
        cargar(datos) {
            if (!datos) return Promise.resolve();
            if (datos.plantilla) { plantilla = datos.plantilla; pintarFondo(); }
            if (!datos.png) { componer(); return Promise.resolve(); }
            return new Promise(res => {
                const img = new Image();
                img.onload = () => { gT.clearRect(0, 0, W, H); gT.drawImage(img, 0, 0, W, H); componer(); res(); };
                img.onerror = () => { componer(); res(); };
                img.src = datos.png;
            });
        },
        liberar() { historia.length = 0; [vista, fondo, tiza].forEach(c => { c.width = c.height = 1; }); },
    };
}
