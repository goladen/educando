// Dibuja una diapositiva de la lección en un <canvas> 1280×720. El motor 3D lo usa como textura de la
// pantalla digital (y del monitor del profe), así que se ve igual en el ordenador y dentro de las gafas.
export const ANCHO_DIAPO = 1280, ALTO_DIAPO = 720;
const W = ANCHO_DIAPO, H = ALTO_DIAPO, M = 64;

const TEMAS = {
    azul: { fondo: ['#1e3a8a', '#2563eb'], texto: '#ffffff', suave: 'rgba(255,255,255,.78)', acento: '#fbbf24', tarjeta: 'rgba(255,255,255,.13)', sobreAcento: '#1e293b' },
    verde: { fondo: ['#065f46', '#10b981'], texto: '#ffffff', suave: 'rgba(255,255,255,.8)', acento: '#fde68a', tarjeta: 'rgba(255,255,255,.14)', sobreAcento: '#064e3b' },
    naranja: { fondo: ['#9a3412', '#f97316'], texto: '#ffffff', suave: 'rgba(255,255,255,.82)', acento: '#fef08a', tarjeta: 'rgba(255,255,255,.15)', sobreAcento: '#7c2d12' },
    morado: { fondo: ['#3b0764', '#7c3aed'], texto: '#ffffff', suave: 'rgba(255,255,255,.8)', acento: '#f9a8d4', tarjeta: 'rgba(255,255,255,.13)', sobreAcento: '#3b0764' },
    oscuro: { fondo: ['#0b1220', '#1e293b'], texto: '#f8fafc', suave: 'rgba(248,250,252,.75)', acento: '#38bdf8', tarjeta: 'rgba(255,255,255,.08)', sobreAcento: '#0b1220' },
    claro: { fondo: ['#fff7ed', '#fde7c7'], texto: '#1f2937', suave: '#4b5563', acento: '#c2410c', tarjeta: 'rgba(255,255,255,.75)', sobreAcento: '#ffffff' },
};
const LETRA = 'Nunito, "Segoe UI", Roboto, Arial, sans-serif';
const EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
const fuente = (px, peso = 800) => `${peso} ${Math.round(px)}px ${LETRA}`;

let fuentePedida = null;
/** Letra de las diapositivas (Google Fonts). Si no llega, se usa la del sistema. */
export function cargarFuenteDiapo() {
    if (fuentePedida) return fuentePedida;
    if (!document.querySelector('link[data-fuente-diapo]')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.fuenteDiapo = '1';
        l.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&display=swap';
        document.head.appendChild(l);
    }
    fuentePedida = new Promise(res => {
        setTimeout(res, 2500);
        Promise.all(['800 40px Nunito', '600 40px Nunito', '900 40px Nunito'].map(f => document.fonts?.load?.(f))).then(res, res);
    });
    return fuentePedida;
}

function envolver(g, texto, max) {
    const out = [];
    for (const parrafo of String(texto || '').split('\n')) {
        let act = '';
        for (const p of parrafo.split(' ')) {
            const n = act ? `${act} ${p}` : p;
            if (act && g.measureText(n).width > max) { out.push(act); act = p; } else act = n;
        }
        out.push(act);
    }
    return out;
}
/** La letra más grande (≤ max) con la que `texto` cabe en w × h. */
function encajar(g, texto, w, h, { max = 64, min = 18, peso = 800, inter = 1.18 } = {}) {
    let px = max, lineas = [];
    for (; px > min; px -= 2) {
        g.font = fuente(px, peso); lineas = envolver(g, texto, w);
        if (lineas.length * px * inter <= h && lineas.every(l => g.measureText(l).width <= w)) break;
    }
    g.font = fuente(px, peso);
    return { px, lineas, alto: lineas.length * px * inter, inter };
}
/** Escribe `texto` dentro de la caja, con la letra que quepa. alinear: 'left' | 'center'; vertical: 'top' | 'middle'. */
function caja(g, texto, x, y, w, h, { color, alinear = 'left', vertical = 'middle', ...op } = {}) {
    const e = encajar(g, texto, w, h, op);
    g.fillStyle = color; g.textAlign = alinear; g.textBaseline = 'top';
    const y0 = vertical === 'middle' ? y + (h - e.alto) / 2 : y, x0 = alinear === 'center' ? x + w / 2 : x;
    e.lineas.forEach((l, i) => g.fillText(l, x0, y0 + i * e.px * e.inter + e.px * (e.inter - 1) / 2));
    return e;
}
function rect(g, x, y, w, h, r, color) { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
// fillStyle opaco: Chrome aplica la transparencia del color de relleno también a los emojis de color
function emoji(g, e, x, y, px) { if (!e) return; g.fillStyle = '#000000'; g.font = `${Math.round(px)}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); }
/** Etiqueta redondeada con emoji + texto (arriba a la izquierda). */
function etiqueta(g, t, e, texto, ancho) {
    rect(g, M, 36, ancho, 52, 26, t.acento); emoji(g, e, M + 34, 63, 28);
    g.fillStyle = t.sobreAcento; g.font = fuente(28, 900); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(texto, M + 58, 63);
}
function circulo(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }

function fondo(g, t) {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, t.fondo[0]); gr.addColorStop(1, t.fondo[1]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.1; circulo(g, W - 90, 70, 230, '#ffffff'); circulo(g, 60, H - 30, 170, '#ffffff'); g.globalAlpha = 1;
}
function titulo(g, t, texto, conEmoji) {
    const w = W - M * 2 - (conEmoji ? 150 : 0);
    caja(g, texto, M, 40, w, 112, { color: t.texto, max: 60, peso: 900 });
    rect(g, M, 160, 120, 10, 5, t.acento);
}

const LETRAS = ['A', 'B', 'C', 'D'];
const DIBUJO = {
    portada(g, t, d) {
        emoji(g, d.emoji, W / 2, 185, 150);
        caja(g, d.titulo, 110, 285, W - 220, 210, { color: t.texto, max: 104, peso: 900, alinear: 'center' });
        rect(g, W / 2 - 80, 510, 160, 12, 6, t.acento);
        caja(g, d.subtitulo, 160, 540, W - 320, 90, { color: t.suave, max: 42, peso: 600, alinear: 'center' });
    },
    puntos(g, t, d) {
        titulo(g, t, d.titulo, !!d.emoji); emoji(g, d.emoji, W - M - 65, 100, 110);
        const ps = d.puntos.length ? d.puntos : [''], y0 = 200, alto = H - 70 - y0, hueco = 16, h = Math.min(120, (alto - hueco * (ps.length - 1)) / ps.length);
        const e = Math.min(...ps.map(p => encajar(g, p, W - M * 2 - 120, h - 20, { max: 44, peso: 700 }).px));
        ps.forEach((p, i) => {
            const y = y0 + i * (h + hueco);
            rect(g, M, y, W - M * 2, h, 22, t.tarjeta);
            circulo(g, M + 48, y + h / 2, 26, t.acento);
            g.fillStyle = t.sobreAcento; g.font = fuente(30, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), M + 48, y + h / 2 + 1);
            caja(g, p, M + 96, y + 10, W - M * 2 - 120, h - 20, { color: t.texto, max: e, peso: 700 });
        });
    },
    dos_columnas(g, t, d) {
        titulo(g, t, d.titulo);
        const y = 200, h = H - 70 - y, w = (W - M * 2 - 32) / 2;
        [d.izquierda, d.derecha].forEach((c, i) => {
            const x = M + i * (w + 32);
            rect(g, x, y, w, h, 26, t.tarjeta); rect(g, x, y, w, 82, 26, t.acento); g.fillStyle = t.acento; g.fillRect(x, y + 50, w, 32);
            caja(g, c?.titulo || '', x + 24, y + 8, w - 48, 66, { color: t.sobreAcento, max: 40, peso: 900, alinear: 'center' });
            caja(g, (c?.puntos || []).map(p => '• ' + p).join('\n'), x + 30, y + 104, w - 60, h - 128, { color: t.texto, max: 46, peso: 700, vertical: 'top', inter: 1.35 });
        });
    },
    emoji(g, t, d) {
        titulo(g, t, d.titulo);
        const n = [...(d.emoji || '')].filter(c => c.trim()).length || 1;
        circulo(g, 330, 430, 210, t.tarjeta); emoji(g, d.emoji, 330, 440, n > 2 ? 110 : n > 1 ? 150 : 210);
        caja(g, d.texto, 600, 220, W - 600 - M, 420, { color: t.texto, max: 54, peso: 700 });
    },
    proceso(g, t, d) {
        titulo(g, t, d.titulo);
        const ps = d.pasos.length ? d.pasos : [''], n = ps.length, flecha = 46, w = (W - M * 2 - flecha * (n - 1)) / n, y = 250, h = 330;
        const e = Math.min(...ps.map(p => encajar(g, p, w - 36, h - 130, { max: 40, peso: 700 }).px));
        ps.forEach((p, i) => {
            const x = M + i * (w + flecha);
            rect(g, x, y, w, h, 24, t.tarjeta);
            circulo(g, x + w / 2, y + 58, 36, t.acento);
            g.fillStyle = t.sobreAcento; g.font = fuente(38, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x + w / 2, y + 60);
            caja(g, p, x + 18, y + 112, w - 36, h - 130, { color: t.texto, max: e, peso: 700, alinear: 'center' });
            if (i < n - 1) { g.fillStyle = t.acento; g.beginPath(); const ax = x + w + 8, ay = y + h / 2; g.moveTo(ax, ay - 18); g.lineTo(ax + 30, ay); g.lineTo(ax, ay + 18); g.fill(); }
        });
    },
    dato(g, t, d) {
        circulo(g, W / 2, 300, 230, t.tarjeta);
        caja(g, d.cifra, 200, 150, W - 400, 270, { color: t.acento, max: 220, peso: 900, alinear: 'center' });
        emoji(g, d.emoji, W / 2 + 250, 140, 100);
        caja(g, d.texto, 140, 520, W - 280, 140, { color: t.texto, max: 48, peso: 700, alinear: 'center' });
    },
    cita(g, t, d) {
        g.fillStyle = t.acento; g.font = `900 260px Georgia, serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('“', M, 10);
        caja(g, d.texto, 150, 150, W - 300, 360, { color: t.texto, max: 62, peso: 700, alinear: 'center' });
        if (d.autor) caja(g, '— ' + d.autor, 150, 540, W - 300, 70, { color: t.acento, max: 40, peso: 800, alinear: 'center' });
    },
    pregunta(g, t, d, est) {
        etiqueta(g, t, '❓', 'Pregunta', 210);
        caja(g, d.pregunta, M, 100, W - M * 2, 150, { color: t.texto, max: 58, peso: 900 });
        const n = d.opciones.length, cols = n > 2 ? 2 : n, filas = Math.ceil(n / cols), y0 = 270, abajo = est.revelado && d.explicacion ? 150 : 30;
        const w = (W - M * 2 - 24 * (cols - 1)) / cols, h = (H - abajo - 40 - y0 - 20 * (filas - 1)) / filas;
        d.opciones.forEach((o, i) => {
            const x = M + (i % cols) * (w + 24), y = y0 + Math.floor(i / cols) * (h + 20), buena = i === d.correcta;
            g.globalAlpha = est.revelado && !buena ? 0.4 : 1;
            rect(g, x, y, w, h, 22, est.revelado && buena ? '#16a34a' : t.tarjeta);
            circulo(g, x + 50, y + h / 2, 30, est.revelado && buena ? '#ffffff' : t.acento);
            g.fillStyle = est.revelado && buena ? '#16a34a' : t.sobreAcento; g.font = fuente(32, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(est.revelado && buena ? '✓' : LETRAS[i], x + 50, y + h / 2 + 1);
            caja(g, o, x + 100, y + 10, w - 120, h - 20, { color: est.revelado && buena ? '#ffffff' : t.texto, max: 44, peso: 800 });
            g.globalAlpha = 1;
        });
        if (est.revelado && d.explicacion) {
            rect(g, M, H - 158, W - M * 2, 100, 20, 'rgba(0,0,0,.25)'); emoji(g, '💡', M + 40, H - 108, 40);
            caja(g, d.explicacion, M + 80, H - 150, W - M * 2 - 104, 84, { color: '#ffffff', max: 34, peso: 700 });
        }
    },
    actividad(g, t, d, est) {
        etiqueta(g, t, '🧩', 'Actividad', 225);
        caja(g, d.titulo, M, 100, W - M * 2 - 360, 110, { color: t.texto, max: 56, peso: 900 });
        caja(g, d.instrucciones.map((p, i) => `${i + 1}. ${p}`).join('\n'), M, 230, W - M * 2 - 380, H - 230 - 60, { color: t.texto, max: 40, peso: 700, vertical: 'top', inter: 1.4 });
        // reloj
        const cx = W - M - 160, cy = 330, r = 140;
        circulo(g, cx, cy, r + 14, t.tarjeta);
        const total = d.minutos * 60, quedan = est.quedan ?? total;
        g.strokeStyle = t.acento; g.lineWidth = 18; g.lineCap = 'round';
        g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.0001, quedan / total)); g.stroke();
        const mm = Math.floor(quedan / 60), ss = String(quedan % 60).padStart(2, '0');
        g.fillStyle = t.texto; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (quedan <= 0) { g.font = fuente(52, 900); g.fillText('¡Tiempo!', cx, cy); }
        else { g.font = fuente(78, 900); g.fillText(`${mm}:${ss}`, cx, cy - 6); g.font = fuente(26, 700); g.fillStyle = t.suave; g.fillText(est.quedan == null ? 'minutos' : 'quedan', cx, cy + 56); }
        const [ico, nombre] = { individual: ['🙋', 'Individual'], parejas: ['👫', 'Por parejas'], grupos: ['👥', 'En grupos'] }[d.agrupamiento] || ['🙋', 'Individual'];
        rect(g, cx - 150, 520, 300, 80, 40, t.tarjeta); emoji(g, ico, cx - 95, 561, 44);
        g.fillStyle = t.texto; g.font = fuente(32, 800); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(nombre, cx - 58, 562);
    },
};

/**
 * Dibuja el paso `i` de la lección. `est` = { revelado (pregunta), quedan (segundos de la actividad, o null) }.
 */
export function dibujarDiapositiva(canvas, leccion, i, est = {}) {
    canvas.width = W; canvas.height = H;
    const g = canvas.getContext('2d'), t = TEMAS[leccion.tema] || TEMAS.azul, d = leccion.pasos[i].diapositiva;
    fondo(g, t);
    (DIBUJO[d.diseno] || DIBUJO.puntos)(g, t, d, est);
    // pie: título de la lección, número de paso y barra de avance
    if (d.diseno !== 'portada') {
        g.fillStyle = t.suave; g.font = fuente(20, 700); g.textBaseline = 'middle';
        g.textAlign = 'left'; g.fillText(leccion.titulo.slice(0, 60), M, H - 26);
        g.textAlign = 'right'; g.fillText(`${i + 1} / ${leccion.pasos.length}`, W - M, H - 26);
    }
    g.fillStyle = t.acento; g.fillRect(0, H - 7, W * (i + 1) / leccion.pasos.length, 7);
    return canvas;
}
