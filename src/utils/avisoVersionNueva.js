// Aviso mientras se descarga una versión nueva de la web (service worker de vite-plugin-pwa).
// Con la versión vieja en caché, un enlace a algo recién publicado no abre hasta que el SW
// nuevo termina de descargarse; entonces main.jsx recarga la página (controllerchange) y el
// enlace ya funciona. Este aviso solo explica la espera: no recarga ni cambia nada.
// Solo si ya había un SW controlando la página (en la primera visita no hay versión vieja).

const ID = 'pikt-aviso-version';
const RETRASO_MS = 1200; // actualizaciones muy rápidas: no mostrar nada

function mostrar() {
    if (document.getElementById(ID)) return;
    const caja = document.createElement('div');
    caja.id = ID;
    caja.setAttribute('role', 'status');
    caja.style.cssText = [
        'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)', 'z-index:2147483000',
        'max-width:min(92vw,520px)', 'display:flex', 'align-items:center', 'gap:10px',
        'padding:10px 14px', 'border-radius:12px', 'background:#1e293b', 'color:#fff',
        'font:14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
        'box-shadow:0 6px 24px rgba(0,0,0,.35)',
    ].join(';');
    const texto = document.createElement('span');
    texto.textContent = '🔄 Se está descargando una versión nueva de PiKT. Si el enlace no abre lo que esperabas, espera unos segundos: la página se recargará sola.';
    const cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.textContent = '✕';
    cerrar.title = 'Cerrar';
    cerrar.style.cssText = 'flex:none;background:none;border:none;color:#cbd5e1;font-size:16px;cursor:pointer;padding:2px 4px';
    cerrar.onclick = () => caja.remove();
    caja.append(texto, cerrar);
    (document.body || document.documentElement).appendChild(caja);
}

function ocultar() {
    document.getElementById(ID)?.remove();
}

function vigilar(worker) {
    if (!worker) return;
    const t = setTimeout(() => {
        if (worker.state === 'installing' || worker.state === 'installed' || worker.state === 'activating') mostrar();
    }, RETRASO_MS);
    worker.addEventListener('statechange', () => {
        // activated → main.jsx recarga; redundant → falló la instalación: quitar el aviso
        if (worker.state === 'activated' || worker.state === 'redundant') { clearTimeout(t); ocultar(); }
    });
}

export function instalarAvisoVersionNueva() {
    try {
        if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
        if (!navigator.serviceWorker.controller) return;
        navigator.serviceWorker.ready.then(reg => {
            vigilar(reg.installing || reg.waiting);
            reg.addEventListener('updatefound', () => vigilar(reg.installing));
        }).catch(() => {});
    } catch { /* nunca romper el arranque por el aviso */ }
}
