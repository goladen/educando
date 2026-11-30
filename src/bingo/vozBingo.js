// Voz del locutor del Bingo.
// Reproduce los mp3 grabados en public/audio/bingo/ con Web Audio (encadenados
// sin cortes, con pausas medidas). Si un audio no carga (sin conexión, etc.) se
// dice ese trozo con la voz del navegador. También sintetiza el ruido del bombo.

const BASE = '/audio/bingo/';
const buffers = new Map();     // ruta → AudioBuffer | null (null = no hay audio)
const cargando = new Map();    // ruta → Promise
let generacion = 0;            // sube al cancelar: corta la secuencia en curso
let fuenteActual = null;
let volumen = 1;

const ctx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.gameAudioCtx) window.gameAudioCtx = new AC();
    if (window.gameAudioCtx.state === 'suspended') window.gameAudioCtx.resume().catch(() => {});
    return window.gameAudioCtx;
};

/** Llamar en un clic (Empezar) para que el navegador deje sonar el audio. */
export const despertarVoz = () => { try { ctx(); } catch { /* sin audio */ } };
export const setVolumenVoz = (v) => { volumen = Math.max(0, Math.min(1, v)); };

// Las voces grabadas traen silencio delante y detrás: se quita (deja 40 ms) para
// que las pausas las marque el juego y los trozos encadenados suenen seguidos.
function recortarSilencio(buf) {
    const c = ctx();
    if (!c || !buf) return buf;
    const d = buf.getChannelData(0);
    const umbral = 0.012;
    let ini = 0, fin = d.length - 1;
    while (ini < d.length && Math.abs(d[ini]) < umbral) ini++;
    while (fin > ini && Math.abs(d[fin]) < umbral) fin--;
    const margen = Math.round(buf.sampleRate * 0.04);
    ini = Math.max(0, ini - margen);
    fin = Math.min(d.length - 1, fin + margen * 2);
    if (fin - ini < buf.sampleRate * 0.1) return buf;   // casi vacío: mejor no tocar
    const out = c.createBuffer(buf.numberOfChannels, fin - ini + 1, buf.sampleRate);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) out.copyToChannel(buf.getChannelData(ch).subarray(ini, fin + 1), ch);
    return out;
}

function cargar(ruta) {
    if (buffers.has(ruta)) return Promise.resolve(buffers.get(ruta));
    if (cargando.has(ruta)) return cargando.get(ruta);
    const p = fetch(BASE + ruta + '.mp3')
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(ab => new Promise((ok, ko) => { const c = ctx(); if (!c) return ko(new Error('sin audio')); c.decodeAudioData(ab, ok, ko); }))
        .then(recortarSilencio)
        .catch(() => null)
        .then(b => { buffers.set(ruta, b); cargando.delete(ruta); return b; });
    cargando.set(ruta, p);
    return p;
}

export const precargar = (rutas) => Promise.all(rutas.filter(Boolean).map(cargar));

// ── Voz del navegador (reserva) ─────────────────────────────────────────────
function elegirVozNavegador(lang) {
    if (!window.speechSynthesis) return null;
    const voces = window.speechSynthesis.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2));
    const puntos = (v) => (v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase() ? 4 : 0) + (/natural|online|neural/i.test(v.name) ? 3 : 0)
        + (/alvaro|álvaro|jorge|pablo|google/i.test(v.name) ? 1 : 0);
    return voces.sort((a, b) => puntos(b) - puntos(a))[0] || null;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.getVoices();   // pide ya la lista (llega más tarde)
}

function decirNavegador(texto, gen, lang = 'es-ES') {
    return new Promise(ok => {
        const ss = window.speechSynthesis;
        if (!ss || !texto || gen !== generacion) return ok();
        const u = new SpeechSynthesisUtterance(texto);
        const v = elegirVozNavegador(lang);
        if (v) u.voice = v;
        u.lang = v?.lang || lang;
        u.rate = 0.92; u.pitch = 0.9; u.volume = volumen;
        const fin = setTimeout(ok, 1500 + texto.length * 110);
        u.onend = u.onerror = () => { clearTimeout(fin); ok(); };
        ss.speak(u);
    });
}

function sonarBuffer(buf, gen) {
    return new Promise(ok => {
        const c = ctx();
        if (!c || gen !== generacion) return ok();
        const src = c.createBufferSource();
        const g = c.createGain();
        g.gain.value = volumen;
        src.buffer = buf;
        src.connect(g).connect(c.destination);
        src.onended = () => { if (fuenteActual === src) fuenteActual = null; ok(); };
        fuenteActual = src;
        src.start();
    });
}

const esperar = (ms, gen) => new Promise(ok => {
    const t0 = Date.now();
    const iv = setInterval(() => { if (gen !== generacion || Date.now() - t0 >= ms) { clearInterval(iv); ok(); } }, 40);
});

/**
 * Dice una secuencia: [{ clip: 'canto/15', texto: 'El 15…' }, { pausa: 400 }, …]
 * Devuelve true si terminó entera, false si se canceló.
 */
export async function decir(secuencia, { silencio = false } = {}) {
    const gen = generacion;
    // carga todo antes de empezar para que no haya huecos entre trozos
    if (!silencio) await precargar(secuencia.map(s => s.clip));
    for (const paso of secuencia) {
        if (gen !== generacion) return false;
        if (paso.pausa) { await esperar(paso.pausa, gen); continue; }
        if (silencio) continue;
        const buf = paso.clip ? buffers.get(paso.clip) : null;
        if (buf) await sonarBuffer(buf, gen);
        else await decirNavegador(paso.texto, gen, paso.lang);
    }
    return gen === generacion;
}

/** Corta lo que se esté diciendo. */
export function callar() {
    generacion++;
    try { fuenteActual?.stop(); } catch { /* ya parado */ }
    fuenteActual = null;
    try { window.speechSynthesis?.cancel(); } catch { /* nada */ }
}

// ── Sonidos sintetizados ────────────────────────────────────────────────────
/** Bolas chocando dentro del bombo (≈ dur segundos). */
export function sonidoBombo(dur = 1.4) {
    const c = ctx();
    if (!c) return;
    const t0 = c.currentTime;
    // rumor de fondo
    const len = Math.floor(c.sampleRate * dur);
    const ruido = c.createBuffer(1, len, c.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.35;
    const fondo = c.createBufferSource();
    fondo.buffer = ruido;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.7;
    const gf = c.createGain();
    gf.gain.setValueAtTime(0.0001, t0);
    gf.gain.exponentialRampToValueAtTime(0.10 * volumen + 0.0001, t0 + 0.15);
    gf.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    fondo.connect(bp).connect(gf).connect(c.destination);
    fondo.start(t0); fondo.stop(t0 + dur);
    // golpecitos de las bolas
    const golpes = Math.round(dur * 26);
    for (let i = 0; i < golpes; i++) {
        const t = t0 + Math.random() * dur * 0.95;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'triangle';
        o.frequency.value = 1800 + Math.random() * 2600;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime((0.05 + Math.random() * 0.06) * volumen + 0.0001, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        o.connect(g).connect(c.destination);
        o.start(t); o.stop(t + 0.06);
    }
}

/** «Toc» de la bola al salir. */
export function sonidoBolaSale() {
    const c = ctx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.18);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25 * volumen + 0.0001, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.32);
}

/** Fanfarria corta para línea / bingo correctos. */
export function sonidoPremio(grande = false) {
    const c = ctx();
    if (!c) return;
    const notas = grande ? [523, 659, 784, 1047, 784, 1047] : [523, 659, 784];
    notas.forEach((f, i) => {
        const t = c.currentTime + i * 0.13;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'square';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.08 * volumen + 0.0001, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (i === notas.length - 1 ? 0.5 : 0.12));
        o.connect(g).connect(c.destination);
        o.start(t); o.stop(t + 0.55);
    });
}
