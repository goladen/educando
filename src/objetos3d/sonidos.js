// Sonidos de los objetos («al tocar … sonido "ding"»), sintetizados con Web Audio: sin ficheros.
import { sonidoActivo } from '../utils/sonidosFeedback';

let ctx = null;
const audio = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

function tono(c, { tipo = 'sine', f0, f1 = f0, t0 = 0, dur = 0.3, vol = 0.25 }) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
function ruido(c, { t0 = 0, dur = 0.15, vol = 0.3, filtro = 1200 }) {
    const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = filtro; g.gain.value = vol;
    s.connect(f).connect(g).connect(c.destination); s.start(t);
}

const SONIDOS = {
    ding: c => tono(c, { f0: 1320, dur: 0.6, vol: 0.2 }),
    campana: c => { tono(c, { f0: 660, dur: 1.4, vol: 0.18 }); tono(c, { f0: 1650, dur: 0.9, vol: 0.07 }); },
    tambor: c => { tono(c, { f0: 140, f1: 50, dur: 0.35, vol: 0.5 }); ruido(c, { dur: 0.08, vol: 0.2, filtro: 2500 }); },
    pito: c => tono(c, { tipo: 'square', f0: 900, f1: 1400, dur: 0.35, vol: 0.08 }),
    boing: c => tono(c, { f0: 500, f1: 90, dur: 0.5, vol: 0.3 }),
    aplauso: c => { for (let i = 0; i < 10; i++) ruido(c, { t0: i * 0.07 + Math.random() * 0.03, dur: 0.06, vol: 0.25, filtro: 1800 + Math.random() * 1500 }); },
    laser: c => tono(c, { tipo: 'sawtooth', f0: 1800, f1: 200, dur: 0.4, vol: 0.08 }),
    magia: c => [784, 988, 1175, 1568].forEach((f, i) => tono(c, { f0: f, t0: i * 0.08, dur: 0.4, vol: 0.12 })),
};

export function sonar(nombre) {
    if (!sonidoActivo()) return;
    try { (SONIDOS[nombre] || SONIDOS.ding)(audio()); } catch { /* sin audio */ }
}
