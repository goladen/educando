// ─────────────────────────────────────────────────────────────────────────────
//  Progreso por CONTENIDOS en este dispositivo (localStorage, sin cuenta ni Firestore).
//  Cada juego llama a registrarRespuesta(); aquí se acumula qué contenido domina cada
//  alumno y qué preguntas ha fallado (repaso). En ordenadores compartidos cada alumno
//  tiene su «perfil» (solo un nombre). Al profesor solo le llega si el alumno lo envía.
//  Archivo ligero a propósito: lo importan los juegos.
//
//  Claves de contenido:  m:<fuente>.<tipo>  ejercicio generado de Math World
//                        b:<materia>|<tema> tema de los bancos de PiKT
//                        r:<título> · <hoja> recurso de un profesor
// ─────────────────────────────────────────────────────────────────────────────

const KEY = 'pikt_progreso_v1';
const MAX_HIST = 20;      // últimas respuestas que cuentan por contenido
const MAX_FALLOS = 80;
const MAX_CONTENIDOS = 300;
const MAX_PERFILES = 40;
export const MIN_RESPUESTAS = 4; // con menos no se puede decir si lo domina

// Perfil: c = contenidos, f = fallos para repasar, r = partidas de «Mis registros» { TIPO: [registro] }
const vacio = () => ({ c: {}, f: [], r: {} });
const MAX_REG_POR_JUEGO = 100;
const MAX_REGISTROS = 600; // en total por perfil (cabe de sobra en el documento de la nube)
const KEY_REG_ANTIGUO = 'misRegistrosJuegos'; // «Mis registros» de antes: de todo el dispositivo, sin nombre

/** Une dos colecciones de partidas sin repetir (por id), las más recientes al final. */
export function unirRegistros(a, b) {
    const out = {};
    for (const fuente of [a, b]) {
        if (!fuente || typeof fuente !== 'object') continue;
        for (const [tipo, lista] of Object.entries(fuente)) {
            if (!Array.isArray(lista)) continue;
            const m = new Map((out[tipo] || []).map(x => [x.id, x]));
            lista.forEach(x => { if (x && typeof x === 'object') m.set(x.id || `${tipo}-${x.fecha}`, x); });
            out[tipo] = [...m.values()].sort((x, y) => String(x.fecha || '').localeCompare(String(y.fecha || ''))).slice(-MAX_REG_POR_JUEGO);
        }
    }
    const todos = Object.entries(out).flatMap(([tipo, l]) => l.map(x => [tipo, x]));
    if (todos.length > MAX_REGISTROS) {
        const quedan = new Set(todos.sort((x, y) => String(x[1].fecha || '').localeCompare(String(y[1].fecha || ''))).slice(-MAX_REGISTROS).map(t => t[1]));
        Object.keys(out).forEach(t => { out[t] = out[t].filter(x => quedan.has(x)); if (!out[t].length) delete out[t]; });
    }
    return out;
}

function leer() {
    let d = null;
    try {
        d = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (!(d && typeof d === 'object' && d.perfiles)) d = null;
    } catch { d = null; /* dañado o sin acceso */ }
    if (!d) d = { perfil: '', perfiles: {} };
    // Una sola vez: las partidas de «Mis registros» de antes pasan a quien usa ahora el dispositivo
    try {
        const raw = localStorage.getItem(KEY_REG_ANTIGUO);
        if (raw !== null) {
            let viejo = null; try { viejo = JSON.parse(raw); } catch { /* dañado */ }
            const p = d.perfil || '';
            const x = Object.hasOwn(d.perfiles, p) ? d.perfiles[p] : vacio();
            d.perfiles = { ...d.perfiles, [p]: { ...x, r: unirRegistros(x.r, viejo) } };
            localStorage.setItem(KEY, JSON.stringify(d));
            localStorage.removeItem(KEY_REG_ANTIGUO);
        }
    } catch { /* sin acceso: se reintenta la próxima vez */ }
    return d;
}
// Avisos al guardar (copia en la nube de la cuenta de alumno, refrescar pantallas)
const oyentes = new Set();
export function alGuardarProgreso(fn) { oyentes.add(fn); return () => oyentes.delete(fn); }
function guardar(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* lleno o bloqueado: nunca rompe el juego */ }
    oyentes.forEach(fn => { try { fn(d); } catch { /* nunca rompe el juego */ } });
    try { window.dispatchEvent(new Event('pikt-progreso')); } catch { /* sin ventana */ }
}

// ── Cuenta de alumno (la copia en Firestore la lleva utils/progresoNube.js) ──
const KEY_CUENTA = 'pikt_progreso_cuenta';
/** Nombre del perfil enlazado a la cuenta de alumno con sesión, o ''. */
export const perfilDeCuenta = () => { try { return localStorage.getItem(KEY_CUENTA) || ''; } catch { return ''; } };
export function marcarPerfilDeCuenta(nombre) { try { if (nombre) localStorage.setItem(KEY_CUENTA, nombre); else localStorage.removeItem(KEY_CUENTA); } catch { /* nada */ } }
/** Datos de un perfil ({ c, f }) para subirlos. */
export const datosDePerfil = (p) => { const d = leer(); return Object.hasOwn(d.perfiles, p) ? d.perfiles[p] : null; };
/** Une los datos de otro dispositivo: por contenido gana el más reciente; los fallos se juntan. */
export function fusionarPerfil(p, remoto) {
    if (!p || !remoto || typeof remoto !== 'object') return;
    const d = leer();
    d.perfiles = { ...d.perfiles };
    const x = Object.hasOwn(d.perfiles, p) ? d.perfiles[p] : vacio();
    const c = { ...x.c };
    Object.entries(remoto.c || {}).forEach(([k, v]) => { if (v && Array.isArray(v.h) && (!c[k] || (v.t || 0) > (c[k].t || 0))) c[k] = v; });
    const f = new Map();
    [...(x.f || []), ...(Array.isArray(remoto.f) ? remoto.f : [])].forEach(e => { if (e?.p) { const k = norm(e.p); if (!f.has(k) || (e.t || 0) > (f.get(k).t || 0)) f.set(k, e); } });
    d.perfiles[p] = { c, f: [...f.values()].sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-MAX_FALLOS), r: unirRegistros(x.r, remoto.r) };
    guardar(d);
}
/** Quita un perfil solo de este dispositivo (al cerrar sesión: sus datos siguen en la nube). */
export function olvidarPerfilLocal(p) {
    borrarAvancesSecuencia(p);
    const d = leer();
    if (!Object.hasOwn(d.perfiles, p)) return;
    delete d.perfiles[p];
    if (d.perfil === p) d.perfil = '';
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* nada */ }
    try { window.dispatchEvent(new Event('pikt-progreso')); } catch { /* sin ventana */ }
}

// Pregunta igual aunque cambien espacios o mayúsculas
const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

// ── Perfil ───────────────────────────────────────────────────────────────────
export const perfilActual = () => leer().perfil || '';
export const perfiles = () => Object.keys(leer().perfiles).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
export function cambiarPerfil(nombre) {
    const d = leer();
    const antes = d.perfil || '';
    d.perfil = String(nombre || '').trim().slice(0, 40);
    d.perfiles = { ...d.perfiles };
    // Primer nombre en este dispositivo: lo jugado antes sin nombre pasa a ese nombre
    const sinNombre = Object.hasOwn(d.perfiles, '') ? d.perfiles[''] : null;
    if (d.perfil && !antes && !Object.hasOwn(d.perfiles, d.perfil) && sinNombre && (Object.keys(sinNombre.c || {}).length || (sinNombre.f || []).length || Object.keys(sinNombre.r || {}).length)) {
        d.perfiles[d.perfil] = sinNombre;
        delete d.perfiles[''];
    }
    if (!Object.hasOwn(d.perfiles, d.perfil)) {
        const nombres = Object.keys(d.perfiles);
        if (nombres.length >= MAX_PERFILES) {
            const ultimo = (p) => Math.max(0, ...Object.values(d.perfiles[p].c).map(c => c.t || 0));
            delete d.perfiles[nombres.sort((a, b) => ultimo(a) - ultimo(b))[0]];
        }
        d.perfiles[d.perfil] = vacio();
    }
    guardar(d);
}
/** Hash corto (también lo usan las claves del avance de secuencias: pikt_sec_<sec>_<perfil>). */
export const hashTexto = (t) => { let h = 5381; for (const c of String(t)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
function borrarAvancesSecuencia(nombre) {
    try {
        const fin = `_${hashTexto(nombre || '')}`;
        const claves = [];
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('pikt_sec_') && k.endsWith(fin)) claves.push(k); }
        claves.forEach(k => localStorage.removeItem(k));
    } catch { /* sin acceso */ }
}
export function borrarPerfil(nombre = perfilActual()) {
    borrarAvancesSecuencia(nombre);
    const d = leer();
    delete d.perfiles[nombre];
    if (d.perfil === nombre) d.perfil = '';
    guardar(d);
}
const datosDe = (d, p = d.perfil || '') => (Object.hasOwn(d.perfiles, p) ? d.perfiles[p] : vacio());

// ── Partidas («Mis registros», utils/registrosLocales.js) del perfil actual ──
export const registrosDePerfil = () => ({ ...(datosDe(leer()).r || {}) });
export function guardarRegistrosDePerfil(r) {
    const d = leer();
    const p = d.perfil || '';
    d.perfiles = { ...d.perfiles, [p]: { ...datosDe(d, p), r: unirRegistros(null, r) } };
    guardar(d);
}

// ── Contenido de una pregunta de recurso ─────────────────────────────────────
// Al lanzar un juego desde un tema se declara a qué contenido pertenece cada enunciado
// (los juegos solo conservan el texto de la pregunta).
const declarados = new Map();
export function declararContenidos(lista) {
    declarados.clear();
    (lista || []).forEach(({ pregunta, clave, nombre, ej }) => declarados.set(norm(pregunta), { clave, nombre, ej }));
}

/** Contenido a partir del recurso y la hoja que se están jugando. */
export function contenidoDeRecurso(recurso, hoja) {
    const h = hoja && hoja !== 'General' ? String(hoja) : '';
    if (recurso?.esPikt && recurso.materiaPikt && h && !/^tema/.test(recurso.etapaPikt || '')) {
        return { clave: `b:${String(recurso.materiaPikt).replace(/-(imp|c\d)$/, '')}|${h}`, nombre: h };
    }
    const titulo = String(recurso?.titulo || 'Recurso').slice(0, 80);
    const nombre = h ? `${titulo} · ${h}` : titulo;
    return { clave: `r:${nombre}`, nombre };
}

// ── Registro ─────────────────────────────────────────────────────────────────
let ultima = null;
let pausado = false;
export const pausarProgreso = (v) => { pausado = !!v; };
/**
 * @param {object} r { pregunta, correcta, incorrectas?, ok, contenido: {clave, nombre, ej?}, repasable? }
 * Tras fallar una pregunta, acertarla enseguida en el mismo intento no cuenta como acierto.
 */
/**
 * Atajo para juegos con preguntas de utils/normalizarPreguntas ({ tipo, enunciado, correcta, opciones? }).
 * Ordenar/rellenar huecos cuentan para el contenido pero no van a la lista de repaso.
 */
export function registrarPreguntaRecurso(p, ok, recurso, hoja = '') {
    if (!p) return;
    registrarRespuesta({
        pregunta: p.enunciado, correcta: p.correcta, ok: !!ok,
        incorrectas: Array.isArray(p.opciones) ? p.opciones.filter(o => o !== p.correcta) : [],
        repasable: p.tipo === 'MULTIPLE' || p.tipo === 'CORTA',
        contenido: contenidoDeRecurso(recurso, hoja),
    });
}

export function registrarRespuesta({ pregunta, correcta, incorrectas, ok, contenido, repasable = true } = {}) {
    if (pausado) return;
    try {
        if (new URLSearchParams(window.location.search).has('dual')) return; // dos alumnos en la misma pantalla
        const p = String(pregunta ?? '').trim();
        const cont = declarados.get(norm(p)) || contenido;
        if (!cont?.clave) return;
        const ahora = Date.now();
        if (repasable && p && ultima && ultima.p === p && !ultima.ok && ahora - ultima.t < 30000) return;
        ultima = { p, ok: !!ok, t: ahora };

        const d = leer();
        const perfil = d.perfil || '';
        const x = datosDe(d, perfil);
        const c = x.c[cont.clave] || { n: '', h: [], ok: 0, tot: 0 };
        c.n = String(cont.nombre || c.n || cont.clave).slice(0, 120);
        c.h = [...c.h, ok ? 1 : 0].slice(-MAX_HIST);
        c.ok += ok ? 1 : 0; c.tot += 1; c.t = ahora;
        if (cont.ej) c.ej = cont.ej; // { fuente, tipo, nivel, catProb }: permite generar ejercicios nuevos
        x.c[cont.clave] = c;

        // Cola de fallos: sale de ella al acertarla dos veces
        if (repasable && p && correcta) {
            const i = x.f.findIndex(f => norm(f.p) === norm(p));
            if (!ok) {
                const f = { p: p.slice(0, 400), r: String(correcta).slice(0, 160), i: (incorrectas || []).map(o => String(o).slice(0, 160)).filter(Boolean).slice(0, 3), c: cont.clave, n: c.n, ok: 0, t: ahora };
                if (i >= 0) x.f.splice(i, 1);
                x.f = [...x.f, f].slice(-MAX_FALLOS);
            } else if (i >= 0) {
                x.f[i].ok += 1;
                if (x.f[i].ok >= 2) x.f.splice(i, 1);
            }
        }
        const claves = Object.keys(x.c);
        if (claves.length > MAX_CONTENIDOS) claves.sort((a, b) => x.c[a].t - x.c[b].t).slice(0, claves.length - MAX_CONTENIDOS).forEach(k => delete x.c[k]);
        d.perfiles[perfil] = x;
        guardar(d);
    } catch { /* el progreso nunca rompe un juego */ }
}

// ── Lectura ──────────────────────────────────────────────────────────────────
export const NIVELES_DOMINIO = {
    dominado: { label: 'Dominado', emoji: '🟢', color: '#15803d', fondo: '#dcfce7' },
    progreso: { label: 'En progreso', emoji: '🟡', color: '#a16207', fondo: '#fef9c3' },
    reforzar: { label: 'A reforzar', emoji: '🔴', color: '#b91c1c', fondo: '#fee2e2' },
    pocos: { label: 'Pocos datos', emoji: '⚪', color: '#64748b', fondo: '#f1f5f9' },
};
export const nivelDominio = (pct, n) => (n < MIN_RESPUESTAS ? 'pocos' : pct >= 80 ? 'dominado' : pct >= 50 ? 'progreso' : 'reforzar');

/** Contenidos del perfil: [{ clave, nombre, pct (últimas respuestas), ok, tot, nivel, t, ej? }] */
export function resumenContenidos(perfil) {
    const d = leer();
    return Object.entries(datosDe(d, perfil).c).map(([clave, c]) => {
        const pct = Math.round((c.h.reduce((s, v) => s + v, 0) / Math.max(1, c.h.length)) * 100);
        return { clave, nombre: c.n, pct, ok: c.ok, tot: c.tot, nivel: nivelDominio(pct, c.h.length), t: c.t, ej: c.ej };
    }).sort((a, b) => b.t - a.t);
}
export const fallosGuardados = (perfil) => datosDe(leer(), perfil).f;
