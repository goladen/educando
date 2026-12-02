// Secuencias: teoría → práctica → juego → ficha → prueba en un solo enlace. Todo va en la URL
// (/temas/secuencia?s=…), así que no hace falta cuenta ni Firestore para crearlas ni hacerlas.
import { hashTexto } from '../utils/progreso';

export const PASOS = {
    teoria: { nombre: 'Teoría', emoji: '📖', color: '#0284c7' },
    practica: { nombre: 'Práctica', emoji: '✏️', color: '#7c3aed', n: 8 },
    juego: { nombre: 'Juego', emoji: '🎮', color: '#db2777' },
    ficha: { nombre: 'Ficha', emoji: '🖨️', color: '#c2410c' },
    prueba: { nombre: 'Prueba', emoji: '📝', color: '#15803d', n: 10, min: 50 },
};
const MAX_PASOS = 20;

const aB64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const entre = (v, a, b, def) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Math.min(b, Math.max(a, Math.round(Number(v)))) : def);

/** { titulo, codigo, orden, pasos: [{ tipo, tema, n?, min? }] } → texto para la URL */
export const codificarSecuencia = (s) => aB64(JSON.stringify({
    t: s.titulo, c: s.codigo || '', o: s.orden ? 1 : 0,
    p: s.pasos.map(p => [p.tipo, p.tema, ...(PASOS[p.tipo].n ? [p.n || PASOS[p.tipo].n, ...(p.tipo === 'prueba' ? [p.min ?? PASOS.prueba.min] : [])] : [])]),
}));

/** Lanza Error si el enlace está cortado o no es válido. */
export function decodificarSecuencia(texto) {
    let d;
    try { d = JSON.parse(deB64(String(texto || ''))); } catch { throw new Error('El enlace de la secuencia está incompleto. Pide a tu profe que lo copie entero.'); }
    const pasos = (Array.isArray(d?.p) ? d.p : []).slice(0, MAX_PASOS)
        .filter(p => Array.isArray(p) && Object.hasOwn(PASOS, p[0]) && typeof p[1] === 'string')
        .map(([tipo, tema, n, min]) => ({
            tipo, tema,
            ...(PASOS[tipo].n ? { n: entre(n, 1, 30, PASOS[tipo].n) } : {}),
            ...(tipo === 'prueba' ? { min: entre(min, 0, 100, PASOS.prueba.min) } : {}),
        }));
    if (!pasos.length) throw new Error('Esta secuencia no tiene pasos.');
    return { titulo: String(d.t || 'Secuencia').slice(0, 100), codigo: String(d.c || '').toUpperCase().slice(0, 12), orden: !!d.o, pasos };
}

export const enlaceSecuencia = (s) => `${window.location.origin}/temas/secuencia?s=${codificarSecuencia(s)}`;

// ── Avance del alumno (por perfil y por secuencia, en este dispositivo) ──────
const hash = hashTexto; // mismo cálculo que borrarPerfil (utils/progreso) para poder borrar el avance de un alumno
const claveAvance = (s, perfil) => `pikt_sec_${hash(codificarSecuencia(s))}_${hash(perfil || '')}`;
export function leerAvance(s, perfil) {
    try { return JSON.parse(localStorage.getItem(claveAvance(s, perfil)) || '{}') || {}; } catch { return {}; }
}
export function guardarAvance(s, perfil, avance) {
    try { localStorage.setItem(claveAvance(s, perfil), JSON.stringify(avance)); } catch { /* sin almacenamiento */ }
}
/** Paso superado: en la prueba hay que llegar al mínimo; el resto, con hacerlo. */
export const superado = (paso, a) => !!a?.hecho && (paso.tipo !== 'prueba' || (a.pct ?? 0) >= paso.min);
export const desbloqueado = (s, avance, i) => !s.orden || s.pasos.slice(0, i).every((p, k) => superado(p, avance[k]));
