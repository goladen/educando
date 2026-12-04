// Estadísticas de uso anónimas para el panel 📊 del admin (colección stats, sin datos personales).
// Docs por periodo: stats/dia_AAAA-MM-DD, stats/sem_AAAA-Wss, stats/mes_AAAA-MM con:
//   dispositivos  → dispositivos distintos activos en el periodo (1 por dispositivo y periodo)
//   nuevos        → dispositivos que entran por primera vez
//   visitas       → sesiones del navegador (1 por pestaña abierta)
//   profes/alumnos→ cuentas distintas con sesión iniciada en el periodo
//   origen.{x}    → de dónde llega cada visita (utm_source, red social, buscador, QR…)
//   entrada.{x}   → primera página de la visita (temas, fichas, inicio…)
// El dispositivo recuerda en localStorage qué periodos ya ha contado (pikt_uso_v1).
import { doc, writeBatch, increment } from 'firebase/firestore';
import { db } from '../firebase';

const CLAVE = 'pikt_uso_v1';
export const CLAVE_NO_CONTAR = 'pikt_no_contar';

const dos = (n) => String(n).padStart(2, '0');
export function periodos(f = new Date()) {
    const dia = `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
    // Semana ISO (lunes a domingo); el año es el del jueves de esa semana
    const t = new Date(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()));
    const dw = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dw);
    const ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    const sem = `${t.getUTCFullYear()}-W${dos(Math.ceil(((t - ini) / 86400000 + 1) / 7))}`;
    return { d: 'dia_' + dia, s: 'sem_' + sem, m: 'mes_' + dia.slice(0, 7) };
}

const limpiar = (s, max = 30) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, max);

// De dónde viene la visita. Se puede marcar a mano con ?utm_source=correo_centros (o ?origen=)
export function origenVisita(href = location.href, referrer = document.referrer) {
    let u; try { u = new URL(href); } catch { return 'directo'; }
    const marcado = limpiar(u.searchParams.get('utm_source') || u.searchParams.get('origen'));
    if (marcado) return marcado;
    const p = u.searchParams;
    if (p.has('live') || p.has('aula') || p.has('escaner')) return 'qr_clase';
    if (p.has('reto') || p.has('r')) return 'reto_enlace';
    if (p.has('fc')) return 'codigo_ficha';
    let h = '';
    try { h = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : ''; } catch { h = ''; }
    if (!h || h === u.hostname.replace(/^www\./, '') || /(^|\.)pikt\.es$/.test(h)) return 'directo';
    if (h.includes('instagram')) return 'instagram';
    if (h.includes('classroom.google')) return 'classroom';
    if (/mail\.google|outlook|live\.com|office\.com|mail\./.test(h)) return 'correo';
    if (/(^|\.)google\./.test(h)) return 'google';
    if (/bing\.|duckduckgo|yahoo\.|ecosia|qwant|brave/.test(h)) return 'otros_buscadores';
    if (h.includes('youtube') || h === 'youtu.be') return 'youtube';
    if (h.includes('facebook') || h === 'fb.com' || h === 'm.me') return 'facebook';
    if (h === 't.co' || h.includes('twitter') || h === 'x.com') return 'x_twitter';
    if (h.includes('tiktok')) return 'tiktok';
    if (h.includes('whatsapp')) return 'whatsapp';
    if (h.includes('t.me') || h.includes('telegram')) return 'telegram';
    if (h.includes('linkedin') || h === 'lnkd.in') return 'linkedin';
    if (h.includes('aeducar')) return 'aeducar';
    if (h.includes('chatgpt') || h.includes('openai') || h.includes('perplexity') || h.includes('claude.ai') || h.includes('gemini.google')) return 'ia_chat';
    return 'web_' + limpiar(h, 40);
}

export function paginaEntrada(path = location.pathname) {
    const seg = path.split('/').filter(Boolean);
    if (seg[0] === 'alumno') seg.shift();
    return limpiar(seg[0]) || 'inicio';
}

const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = (e) => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* sin almacenamiento */ } };
const noContar = () => {
    try { if (localStorage.getItem(CLAVE_NO_CONTAR)) return true; } catch { return true; }
    return typeof navigator !== 'undefined' && navigator.webdriver; // prerender / robots
};

// Una vez al abrir la web. `nuevo` = es la primera visita de este dispositivo.
export async function registrarVisita({ nuevo = false } = {}) {
    if (noContar()) return;
    let sesion = false;
    try { sesion = !sessionStorage.getItem('pikt_uso_sesion'); } catch { sesion = false; }
    const per = periodos(), est = leer();
    const origen = sesion ? origenVisita() : null, entrada = sesion ? paginaEntrada() : null;
    const lote = writeBatch(db); let hay = false;
    for (const k of ['d', 's', 'm']) {
        const datos = {};
        if (est[k] !== per[k]) { datos.dispositivos = increment(1); if (nuevo) datos.nuevos = increment(1); }
        if (sesion) { datos.visitas = increment(1); datos.origen = { [origen]: increment(1) }; datos.entrada = { [entrada]: increment(1) }; }
        if (Object.keys(datos).length) { lote.set(doc(db, 'stats', per[k]), datos, { merge: true }); hay = true; }
    }
    if (!hay) return;
    try {
        await lote.commit();
        guardar({ ...leer(), d: per.d, s: per.s, m: per.m });
        try { sessionStorage.setItem('pikt_uso_sesion', '1'); } catch { /* */ }
    } catch (e) { console.warn('Estadísticas de uso:', e?.message || e); }
}

// Cuenta con sesión iniciada: 1 vez por cuenta y periodo (profes / alumnos)
export async function registrarCuenta(uid, rol) {
    const campo = rol === 'profesor' ? 'profes' : rol === 'alumno' ? 'alumnos' : null;
    if (!uid || !campo || noContar()) return;
    const per = periodos(), est = leer();
    const id = limpiar(uid, 12); // basta con un trozo para distinguir cuentas en este dispositivo
    const vistas = est.c?.[id] || {};
    const lote = writeBatch(db); let hay = false;
    for (const k of ['d', 's', 'm']) if (vistas[k] !== per[k]) { lote.set(doc(db, 'stats', per[k]), { [campo]: increment(1) }, { merge: true }); hay = true; }
    if (!hay) return;
    try {
        await lote.commit();
        const e = leer(); const c = { ...(e.c || {}), [id]: { d: per.d, s: per.s, m: per.m } };
        const ids = Object.keys(c); if (ids.length > 20) delete c[ids[0]];
        guardar({ ...e, c });
    } catch (e) { console.warn('Estadísticas de uso:', e?.message || e); }
}
