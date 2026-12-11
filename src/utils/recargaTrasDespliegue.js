// Tras publicar una versión nueva, quien tenía la web abierta sigue con el index
// viejo: al abrir un juego (React.lazy) pide un chunk con un hash que ya no existe,
// Vercel devuelve index.html y el navegador falla («'text/html' is not a valid
// JavaScript MIME type», «Failed to fetch dynamically imported module»…).
// Solución: recargar la página una vez para coger la versión nueva. Si vuelve a
// fallar enseguida (red caída de verdad) no se recarga otra vez y se registra.
import { reportarError } from './reportarError.js';

const CLAVE = 'pikt_recarga_chunk';
const ESPERA_MS = 30 * 1000;

export const ES_FALLO_CHUNK = /is not a valid JavaScript MIME type|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Loading (CSS )?chunk \S+ failed/i;

function recargarUnaVez(detalle) {
    let ultima = 0;
    try { ultima = Number(sessionStorage.getItem(CLAVE)) || 0; } catch { /* sin almacenamiento */ }
    if (Date.now() - ultima < ESPERA_MS) {
        // Ya se recargó hace nada y sigue fallando: no es una versión vieja
        reportarError('chunk', 'No se pudo cargar un módulo ni tras recargar', { detalle: String(detalle).slice(0, 300) });
        return false;
    }
    try { sessionStorage.setItem(CLAVE, String(Date.now())); } catch { /* sin almacenamiento */ }
    window.location.reload();
    return true;
}

export function instalarRecargaTrasDespliegue() {
    if (typeof window === 'undefined') return;
    // Aviso propio de Vite cuando falla la precarga de un import dinámico
    window.addEventListener('vite:preloadError', (e) => {
        if (recargarUnaVez(e.payload?.message || 'vite:preloadError')) e.preventDefault();
    });
    const mirar = (msg) => { if (msg && ES_FALLO_CHUNK.test(msg)) recargarUnaVez(msg); };
    window.addEventListener('error', (e) => mirar(e.error?.message || e.message));
    window.addEventListener('unhandledrejection', (e) => mirar(e.reason?.message || String(e.reason || '')));
}
