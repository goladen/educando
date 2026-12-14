// Guardado local de PiKT Match (sin registro): progreso por pack, opciones y tableros propios.
// Los tableros propios se pueden compartir por enlace (/piktmatch?tablero=…): van dentro de la URL.

const KEY_PROG = 'pikt_match_progreso';
const KEY_OPC = 'pikt_match_opciones';
const KEY_MIOS = 'pikt_match_mis_tableros';

const leer = (key, def) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? def; } catch { return def; }
};
const escribir = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* lleno o bloqueado */ } };

export const OPCIONES_DEF = { tam: 6, estilo: 'guiado', libre: false, juego: 'match', jugadores: 1 };
export const leerOpciones = () => ({ ...OPCIONES_DEF, ...leer(KEY_OPC, {}) });
export const guardarOpciones = (o) => escribir(KEY_OPC, o);

/** { [packId]: { nivel: nivel desbloqueado, mejor: récord de puntos } } */
export const leerProgreso = () => leer(KEY_PROG, {});
export function guardarResultado(packId, nivelSuperado, puntos) {
    const p = leerProgreso();
    const prev = p[packId] || { nivel: 1, mejor: 0 };
    p[packId] = {
        nivel: Math.max(prev.nivel, nivelSuperado ? nivelSuperado + 1 : 1),
        mejor: Math.max(prev.mejor, puntos || 0),
    };
    escribir(KEY_PROG, p);
    return p[packId];
}

export const leerMios = () => {
    const l = leer(KEY_MIOS, []);
    return Array.isArray(l) ? l : [];
};
export function guardarMio(pack) {
    const l = leerMios().filter(p => p.id !== pack.id);
    l.unshift(pack);
    escribir(KEY_MIOS, l);
    return l;
}
export function borrarMio(id) {
    const l = leerMios().filter(p => p.id !== id);
    escribir(KEY_MIOS, l);
    return l;
}

/** Deja solo los campos que usa el juego (para guardar, exportar y compartir). */
export function limpiarPack(p) {
    return {
        id: String(p.id || `mio_${Date.now().toString(36)}`),
        titulo: String(p.titulo || '').trim().slice(0, 80),
        materia: String(p.materia || '').trim().slice(0, 40),
        emoji: String(p.emoji || '🧩').slice(0, 4),
        propio: true,
        categorias: (p.categorias || []).slice(0, 6).map(c => ({
            nombre: String(c.nombre || '').trim().slice(0, 40),
            icono: String(c.icono || '').trim().slice(0, 3),
            items: (c.items || []).map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 30),
        })),
    };
}

// UTF-8 → base64url y vuelta (para meter el tablero en la URL)
const aB64 = (txt) => btoa(String.fromCharCode(...new TextEncoder().encode(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0)));

export function enlaceDe(pack) {
    const { titulo, materia, emoji, categorias } = limpiarPack(pack);
    const datos = { t: titulo, m: materia, e: emoji, c: categorias.map(c => [c.nombre, c.icono, c.items]) };
    return `${window.location.origin}/piktmatch?tablero=${aB64(JSON.stringify(datos))}`;
}

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

export function packDeEnlace(param) {
    try {
        const d = JSON.parse(deB64(param));
        return limpiarPack({
            id: `enlace_${hash(param)}`, // estable: el progreso se recuerda si se vuelve a abrir
            titulo: d.t, materia: d.m, emoji: d.e,
            categorias: (d.c || []).map(([nombre, icono, items]) => ({ nombre, icono, items })),
        });
    } catch { return null; }
}

export function descargarJSON(pack) {
    const blob = new Blob([JSON.stringify(limpiarPack(pack), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `piktmatch-${(pack.titulo || 'tablero').toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
