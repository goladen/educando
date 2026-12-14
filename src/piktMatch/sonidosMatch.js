// Sonidos sintetizados de PiKT Match (Web Audio, sin ficheros).
// El silencio es el común de la web (sonidoActivo / setSonidoActivo de sonidosFeedback).
import { sonidoActivo } from '../utils/sonidosFeedback';

const ctx = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.gameAudioCtx) window.gameAudioCtx = new AC();
    if (window.gameAudioCtx.state === 'suspended') window.gameAudioCtx.resume();
    return window.gameAudioCtx;
};

function nota(freq, { tipo = 'sine', dur = 0.12, vol = 0.08, delay = 0, freqFin = null } = {}) {
    if (!sonidoActivo()) return;
    try {
        const a = ctx();
        if (!a) return;
        const t = a.currentTime + delay;
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = tipo;
        o.frequency.setValueAtTime(freq, t);
        if (freqFin) o.frequency.exponentialRampToValueAtTime(freqFin, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(a.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
    } catch { /* sin audio */ }
}

// Escala pentatónica: suena bien la suban como la suban los combos.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];

export const sSeleccionar = () => nota(880, { dur: 0.06, vol: 0.05, tipo: 'triangle' });
export const sIntercambio = () => nota(420, { dur: 0.09, vol: 0.04, freqFin: 620 });
export const sError = () => { nota(220, { tipo: 'triangle', dur: 0.12, vol: 0.07, freqFin: 160 }); nota(180, { tipo: 'triangle', dur: 0.14, vol: 0.05, delay: 0.08, freqFin: 130 }); };

export function sTrio(combo = 1) {
    const base = Math.min(combo - 1, PENTA.length - 3);
    [0, 1, 2].forEach(i => nota(PENTA[base + i], { dur: 0.16, vol: 0.06, delay: i * 0.055, tipo: 'sine' }));
    nota(PENTA[base + 2] * 2, { dur: 0.25, vol: 0.025, delay: 0.17, tipo: 'triangle' });
}

export function sEspecial() {
    nota(200, { tipo: 'sawtooth', dur: 0.35, vol: 0.035, freqFin: 1400 });
    nota(1600, { tipo: 'sine', dur: 0.3, vol: 0.04, delay: 0.12, freqFin: 2400 });
}

export const sBarajar = () => [0, 1, 2, 3, 4].forEach(i => nota(300 + i * 90, { dur: 0.07, vol: 0.035, delay: i * 0.06, tipo: 'triangle' }));

export function sNivel() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => nota(f, { dur: 0.22, vol: 0.07, delay: i * 0.1, tipo: 'triangle' }));
    nota(1568, { dur: 0.6, vol: 0.05, delay: 0.5 });
}

export const sFin = () => [659.25, 523.25, 440].forEach((f, i) => nota(f, { dur: 0.25, vol: 0.06, delay: i * 0.16, tipo: 'triangle' }));
