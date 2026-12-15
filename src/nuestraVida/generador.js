// «El juego de nuestras vidas» — generador de preguntas.
// Convierte las fichas aceptadas en preguntas con plantillas: directa, inversa
// (se responde tocando a la persona), verdadero/falso, comparativa e intruso.
// Las opciones falsas salen de las respuestas de los demás amigos (y, si no
// llegan, de listas de reserva creíbles).
//
// Cada pregunta: { id, clave, cat, tipo, texto, opciones:[{texto, foto?}], correcta, sobre:[fichaId], autor? }
//   sobre → personas a las que no se les debe hacer (saben la respuesta)
//   autor → quien escribió la anécdota
//   clave → «tema» de la pregunta: se evita repetir dos del mismo tema seguidas
import CULTURA_JSON from '../preguntas_trivial.json';
import { COMIDAS, INTOLERANCIAS, MASCOTAS, MESES, nombrePais } from './datos';

export const CATEGORIAS = [
    { id: 'familia', nombre: 'Raíces y familia', emoji: '👨‍👩‍👧', color: '#2563eb' },
    { id: 'fechas', nombre: 'Fechas y edades', emoji: '🎂', color: '#ca8a04' },
    { id: 'gustos', nombre: 'Gustos y viajes', emoji: '🌍', color: '#16a34a' },
    { id: 'pasado', nombre: 'Nuestro pasado', emoji: '📼', color: '#ea580c' },
    { id: 'anecdotas', nombre: 'Anécdotas', emoji: '😂', color: '#9333ea' },
    { id: 'cultura', nombre: 'Cultura general', emoji: '🧠', color: '#dc2626' },
];
export const CAT = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]));

// ── utilidades ───────────────────────────────────────────────────────────────
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export function barajar(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}
const unicos = (lista) => { const vistos = new Set(); return lista.filter(x => { const k = norm(x); if (!k || vistos.has(k)) return false; vistos.add(k); return true; }); };

/** Opciones de texto: la correcta + hasta n-1 distractores (primero de los amigos, luego de reserva). */
function opcionesTexto(correcta, deAmigos, reserva = [], n = 4) {
    const k = norm(correcta);
    const amigos = barajar(unicos(deAmigos).filter(x => norm(x) !== k));
    const extra = barajar(unicos(reserva).filter(x => norm(x) !== k && !amigos.some(a => norm(a) === norm(x))));
    const falsas = [...amigos, ...extra].slice(0, n - 1);
    const opciones = barajar([correcta, ...falsas]);
    return { opciones: opciones.map(texto => ({ texto: String(texto) })), correcta: opciones.indexOf(correcta) };
}

const persona = (f) => ({ texto: f.nombre, foto: f.fotoUrl || '', fichaId: f.id });

/** Opciones de personas: la correcta + otras (las que seguro NO son la respuesta). */
function opcionesPersonas(correcta, otras, n = 4) {
    const lista = barajar([correcta, ...barajar(otras).slice(0, n - 1)]);
    return { opciones: lista.map(persona), correcta: lista.indexOf(correcta) };
}

const NOMBRES_H = ['Antonio', 'José', 'Manuel', 'Francisco', 'Juan', 'Javier', 'Carlos', 'Miguel', 'Luis', 'Pedro', 'Jesús', 'Ángel', 'Rafael', 'Fernando', 'Pablo', 'Alberto', 'Ramón', 'Joaquín'];
const NOMBRES_M = ['María', 'Carmen', 'Ana', 'Isabel', 'Laura', 'Pilar', 'Lucía', 'Cristina', 'Marta', 'Elena', 'Rosa', 'Teresa', 'Dolores', 'Mercedes', 'Paula', 'Sara', 'Concha', 'Begoña'];
const CIUDADES = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga', 'Bilbao', 'Murcia', 'Valladolid', 'Granada', 'Alicante', 'Huesca', 'Pamplona', 'Salamanca', 'Oviedo', 'Logroño'];
const TRABAJOS = ['Camarero/a', 'Dependiente/a', 'Monitor/a de campamento', 'Repartidor/a', 'Canguro', 'Socorrista', 'Vendimia', 'Becario/a', 'Teleoperador/a', 'Clases particulares', 'Azafato/a de eventos', 'Reponedor/a'];
const PAISES_RESERVA = ['FR', 'IT', 'PT', 'GB', 'DE', 'US', 'MA', 'MX', 'AR', 'GR', 'NL', 'BE', 'CH', 'AT', 'IE', 'JP', 'TH', 'CU', 'BR', 'TR', 'EG', 'HR', 'CZ', 'NO', 'IS', 'PE', 'CN', 'IN', 'AU'];
const SIGNOS = ['Capricornio', 'Acuario', 'Piscis', 'Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario'];

// Plantillas de los campos de texto
const TEXTO = {
    padre: { cat: 'familia', reserva: NOMBRES_H, dir: n => `¿Cómo se llama el padre de ${n}?`, inv: v => `¿Quién tiene un padre que se llama ${v}?`, vf: (n, v) => `El padre de ${n} se llama ${v}.` },
    madre: { cat: 'familia', reserva: NOMBRES_M, dir: n => `¿Cómo se llama la madre de ${n}?`, inv: v => `¿Quién tiene una madre que se llama ${v}?`, vf: (n, v) => `La madre de ${n} se llama ${v}.` },
    abuelos: { cat: 'familia', reserva: [...NOMBRES_H, ...NOMBRES_M], dir: n => `¿Cómo se llama uno de los abuelos de ${n}?`, inv: v => `¿De quién es abuelo o abuela: ${v}?`, vf: (n, v) => `Uno de los abuelos de ${n} se llama ${v}.` },
    nombresHermanos: { cat: 'familia', dir: n => `¿Cómo se llaman los hermanos de ${n}?`, inv: v => `¿Quién tiene estos hermanos: ${v}?` },
    ciudad: { cat: 'familia', reserva: CIUDADES, dir: n => `¿Dónde se crio ${n}?`, inv: v => `¿Quién se crio en ${v}?`, vf: (n, v) => `${n} se crio en ${v}.` },
    comida: { cat: 'gustos', reserva: COMIDAS, dir: n => `¿Cuál es la comida favorita de ${n}?`, inv: v => `¿Quién tiene como comida favorita: ${v}?`, vf: (n, v) => `La comida favorita de ${n} es: ${v}.` },
    intolerancia: { cat: 'gustos', reserva: INTOLERANCIAS, nada: 'Ninguna', dir: n => `¿Qué alergia o intolerancia tiene ${n}?`, inv: v => `¿Quién tiene alergia o intolerancia a: ${v}?` },
    mascota: { cat: 'gustos', reserva: MASCOTAS, nada: 'Ninguna', dir: n => `¿Qué mascota ha tenido ${n}?`, inv: v => `¿Quién ha tenido esta mascota: ${v}?`, vf: (n, v) => v === 'Ninguna' ? `${n} no ha tenido nunca mascota.` : `${n} ha tenido esta mascota: ${v}.` },
    mania: { cat: 'gustos', dir: n => `¿Cuál de estas manías es de ${n}?`, inv: v => `¿De quién es esta manía: «${v}»?` },
    apodo: { cat: 'gustos', dir: n => `¿Qué apodo tiene ${n}?`, inv: v => `¿A quién llaman «${v}»?` },
    primerTrabajo: { cat: 'pasado', reserva: TRABAJOS, dir: n => `¿Cuál fue el primer trabajo de ${n}?`, inv: v => `¿De quién fue este primer trabajo: ${v}?`, vf: (n, v) => `El primer trabajo de ${n} fue: ${v}.` },
    primeraPareja: { cat: 'pasado', reserva: [...NOMBRES_H, ...NOMBRES_M], dir: n => `¿Cómo se llamaba la primera pareja de ${n}?`, inv: v => `¿Quién tuvo como primera pareja a ${v}?`, vf: (n, v) => `La primera pareja de ${n} se llamaba ${v}.` },
    colegio: { cat: 'pasado', dir: n => `¿A qué colegio o instituto fue ${n}?`, inv: v => `¿Quién fue al colegio o instituto «${v}»?`, vf: (n, v) => `${n} fue al colegio o instituto «${v}».` },
};

// ── fechas ───────────────────────────────────────────────────────────────────
const textoCumple = (c) => { const [d, m] = c.split('-').map(Number); return `${d} de ${MESES[m - 1]}`; };
const ordenCumple = (c) => { const [d, m] = c.split('-').map(Number); return m * 100 + d; };
function signo(c) {
    const [d, m] = c.split('-').map(Number);
    const cortes = [20, 19, 20, 20, 21, 21, 22, 22, 22, 22, 22, 21]; // día en que empieza el signo siguiente
    const i = d < cortes[m - 1] ? m - 1 : m % 12;
    return SIGNOS[i];
}
/** Valor comparable de nacimiento (año + cumple si lo hay). null si no hay año. */
const nacimiento = (f) => {
    const a = Number(f.datos?.anio);
    if (!a) return null;
    const c = f.datos?.cumple;
    return { valor: a * 10000 + (c ? ordenCumple(c) : 0), exacto: !!c, anio: a };
};

/** Parejas distintas (a, b) con como mucho `max` por persona. */
function parejas(fichas, max = 2) {
    const usos = new Map();
    const out = [];
    for (const a of barajar(fichas)) for (const b of barajar(fichas)) {
        if (a.id >= b.id) continue;
        if ((usos.get(a.id) || 0) >= max || (usos.get(b.id) || 0) >= max) continue;
        usos.set(a.id, (usos.get(a.id) || 0) + 1); usos.set(b.id, (usos.get(b.id) || 0) + 1);
        out.push([a, b]);
    }
    return out;
}

/**
 * Genera todas las preguntas sobre el grupo a partir de las fichas aceptadas.
 * No incluye cultura general (ver preguntasCultura).
 */
export function generarPreguntas(fichas) {
    const P = [];
    const add = (q) => { if (q.opciones.length >= 2 && q.correcta >= 0) P.push(q); };
    const valores = (campo, salvo) => fichas.filter(f => f.id !== salvo?.id).map(f => f.datos?.[campo]).filter(v => typeof v === 'string' && v.trim());

    // 1) Campos de texto: directa, inversa y verdadero/falso
    for (const [campo, t] of Object.entries(TEXTO)) {
        for (const f of fichas) {
            const v = f.datos?.[campo];
            if (typeof v !== 'string' || !v.trim()) continue;
            const clave = `${f.id}:${campo}`;
            const base = { clave, cat: t.cat, sobre: [f.id] };
            // Directa
            const d = opcionesTexto(v, valores(campo, f), t.reserva);
            if (d.opciones.length >= 3) add({ ...base, id: `dir:${clave}`, tipo: 'directa', texto: t.dir(f.nombre), ...d });
            // Inversa: opciones = personas que seguro no son (otro valor conocido), luego sin dato
            if (v !== t.nada) {
                const conOtro = fichas.filter(o => o.id !== f.id && typeof o.datos?.[campo] === 'string' && norm(o.datos[campo]) !== norm(v));
                const sinDato = fichas.filter(o => o.id !== f.id && !o.datos?.[campo]);
                const otras = [...barajar(conOtro), ...barajar(sinDato)].slice(0, 3);
                if (otras.length >= 2) add({ ...base, id: `inv:${clave}`, tipo: 'inversa', texto: t.inv(v), ...opcionesPersonas(f, otras) });
            }
            // Verdadero o falso
            if (t.vf) {
                const falsos = unicos([...valores(campo, f), ...(t.reserva || [])]).filter(x => norm(x) !== norm(v));
                const verdad = Math.random() < 0.5 || !falsos.length;
                const mostrado = verdad ? v : barajar(falsos)[0];
                add({ ...base, id: `vf:${clave}`, tipo: 'vf', texto: `¿Verdadero o falso? ${t.vf(f.nombre, mostrado)}`, opciones: [{ texto: 'Verdadero' }, { texto: 'Falso' }], correcta: verdad ? 0 : 1 });
            }
        }
    }

    // 2) Hermanos (número)
    const conHermanos = fichas.filter(f => Number.isFinite(f.datos?.hermanos));
    for (const f of conHermanos) {
        const v = f.datos.hermanos;
        const cand = barajar([v - 1, v + 1, v + 2, v + 3, v - 2].filter(x => x >= 0)).slice(0, 3);
        const ops = barajar([v, ...cand]);
        add({ id: `num:${f.id}:hermanos`, clave: `${f.id}:hermanos`, cat: 'familia', tipo: 'directa', sobre: [f.id], texto: `¿Cuántos hermanos tiene ${f.nombre}?`, opciones: ops.map(x => ({ texto: String(x) })), correcta: ops.indexOf(v) });
    }
    for (const [a, b] of parejas(conHermanos)) {
        if (a.datos.hermanos === b.datos.hermanos) continue;
        const gana = a.datos.hermanos > b.datos.hermanos ? a : b;
        add({ id: `cmp:hermanos:${a.id}:${b.id}`, clave: `cmp:hermanos:${a.id}:${b.id}`, cat: 'familia', tipo: 'comparativa', sobre: [a.id, b.id], texto: `¿Quién tiene más hermanos?`, opciones: [a, b].map(persona), correcta: gana === a ? 0 : 1 });
    }

    // 3) Cumpleaños y edades
    const conCumple = fichas.filter(f => /^\d\d-\d\d$/.test(f.datos?.cumple || ''));
    for (const f of conCumple) {
        const c = f.datos.cumple;
        const otrasFechas = conCumple.filter(o => o.datos.cumple !== c).map(o => textoCumple(o.datos.cumple));
        const reserva = Array.from({ length: 8 }, () => textoCumple(`${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}`));
        add({ id: `dir:${f.id}:cumple`, clave: `${f.id}:cumple`, cat: 'fechas', tipo: 'directa', sobre: [f.id], texto: `¿Cuándo es el cumpleaños de ${f.nombre}?`, ...opcionesTexto(textoCumple(c), otrasFechas, reserva) });
        const s = signo(c);
        add({ id: `dir:${f.id}:signo`, clave: `${f.id}:signo`, cat: 'fechas', tipo: 'directa', sobre: [f.id], texto: `¿De qué signo del zodiaco es ${f.nombre}?`, ...opcionesTexto(s, [], SIGNOS) });
        const mes = c.split('-')[1];
        const otrasMes = conCumple.filter(o => o.id !== f.id && o.datos.cumple.split('-')[1] !== mes);
        if (otrasMes.length >= 2) add({ id: `inv:${f.id}:mes`, clave: `${f.id}:cumple`, cat: 'fechas', tipo: 'inversa', sobre: [f.id], texto: `¿Quién cumple años en ${MESES[Number(mes) - 1]}?`, ...opcionesPersonas(f, otrasMes.slice(0, 3)) });
    }
    for (const [a, b] of parejas(conCumple)) {
        if (a.datos.cumple === b.datos.cumple) continue;
        const antes = ordenCumple(a.datos.cumple) < ordenCumple(b.datos.cumple) ? 0 : 1;
        add({ id: `cmp:cumple:${a.id}:${b.id}`, clave: `cmp:cumple:${a.id}:${b.id}`, cat: 'fechas', tipo: 'comparativa', sobre: [a.id, b.id], texto: '¿Quién cumple años antes, contando desde el 1 de enero?', opciones: [a, b].map(persona), correcta: antes });
    }
    const conAnio = fichas.filter(f => nacimiento(f));
    const anioActual = new Date().getFullYear();
    for (const f of conAnio) {
        const a = nacimiento(f).anio;
        const ops = barajar([a, ...barajar([a - 1, a + 1, a - 2, a + 2, a + 3, a - 3]).slice(0, 3)]);
        add({ id: `dir:${f.id}:anio`, clave: `${f.id}:anio`, cat: 'fechas', tipo: 'directa', sobre: [f.id], texto: `¿En qué año nació ${f.nombre}?`, opciones: ops.map(x => ({ texto: String(x) })), correcta: ops.indexOf(a) });
        const edad = anioActual - a;
        const opsE = barajar([edad, ...barajar([edad - 1, edad + 1, edad - 2, edad + 2]).slice(0, 3)]);
        add({ id: `dir:${f.id}:edad`, clave: `${f.id}:anio`, cat: 'fechas', tipo: 'directa', sobre: [f.id], texto: `¿Cuántos años cumple ${f.nombre} en ${anioActual}?`, opciones: opsE.map(x => ({ texto: String(x) })), correcta: opsE.indexOf(edad) });
    }
    for (const [a, b] of parejas(conAnio, 3)) {
        const na = nacimiento(a), nb = nacimiento(b);
        if (na.anio === nb.anio && !(na.exacto && nb.exacto)) continue;
        if (na.valor === nb.valor) continue;
        add({ id: `cmp:edad:${a.id}:${b.id}`, clave: `cmp:edad:${a.id}:${b.id}`, cat: 'fechas', tipo: 'comparativa', sobre: [a.id, b.id], texto: '¿Quién es mayor?', opciones: [a, b].map(persona), correcta: na.valor < nb.valor ? 0 : 1 });
    }
    if (conAnio.length >= 3) {
        // ¿Quién es el más joven / mayor de estos tres o cuatro?
        for (let k = 0; k < Math.min(4, conAnio.length); k++) {
            const grupo = barajar(conAnio).slice(0, 4);
            const vals = grupo.map(nacimiento);
            if (new Set(vals.map(v => v.valor)).size < grupo.length) continue;
            const joven = Math.random() < 0.5;
            const idx = vals.reduce((m, v, i) => (joven ? v.valor > vals[m].valor : v.valor < vals[m].valor) ? i : m, 0);
            const ids = grupo.map(g => g.id).sort().join(':');
            add({ id: `cmp:${joven ? 'joven' : 'mayor'}:${ids}`, clave: `grupo:edad:${ids}`, cat: 'fechas', tipo: 'comparativa', sobre: grupo.map(g => g.id), texto: joven ? '¿Quién es el más joven de estos?' : '¿Quién es el mayor de estos?', opciones: grupo.map(persona), correcta: idx });
        }
    }

    // 4) Países (sin contar España: casi todos han estado)
    const paisesDe = (f) => (Array.isArray(f.datos?.paises) ? f.datos.paises : []).filter(c => c !== 'ES');
    const conPaises = fichas.filter(f => Array.isArray(f.datos?.paises));
    for (const f of conPaises) {
        const mios = paisesDe(f);
        const noMios = barajar(unicos([...conPaises.flatMap(paisesDe), ...PAISES_RESERVA]).filter(c => c !== 'ES' && !mios.includes(c)));
        if (mios.length >= 3 && noMios.length) {
            const ops = barajar([...barajar(mios).slice(0, 3), noMios[0]]);
            add({ id: `int:${f.id}:paises`, clave: `${f.id}:paises`, cat: 'gustos', tipo: 'intruso', sobre: [f.id], texto: `¿Qué país NO ha visitado ${f.nombre}?`, opciones: ops.map(c => ({ texto: nombrePais(c) })), correcta: ops.indexOf(noMios[0]) });
        }
        for (const c of barajar(mios).slice(0, 2)) {
            const ops = barajar([c, ...noMios.slice(1, 4)]);
            if (ops.length >= 3) add({ id: `dir:${f.id}:pais:${c}`, clave: `${f.id}:paises`, cat: 'gustos', tipo: 'directa', sobre: [f.id], texto: `¿En cuál de estos países ha estado ${f.nombre}?`, opciones: ops.map(x => ({ texto: nombrePais(x) })), correcta: ops.indexOf(c) });
        }
        for (const c of barajar(mios).slice(0, 3)) {
            const otras = conPaises.filter(o => o.id !== f.id && !paisesDe(o).includes(c));
            if (otras.length >= 2) add({ id: `inv:${f.id}:pais:${c}`, clave: `pais:${c}`, cat: 'gustos', tipo: 'inversa', sobre: [f.id], texto: `¿Quién ha estado en ${nombrePais(c)}?`, ...opcionesPersonas(f, otras.slice(0, 3)) });
        }
    }
    for (const [a, b] of parejas(conPaises)) {
        const na = paisesDe(a).length, nb = paisesDe(b).length;
        if (na === nb) continue;
        add({ id: `cmp:paises:${a.id}:${b.id}`, clave: `cmp:paises:${a.id}:${b.id}`, cat: 'gustos', tipo: 'comparativa', sobre: [a.id, b.id], texto: '¿Quién ha visitado más países?', opciones: [a, b].map(persona), correcta: na > nb ? 0 : 1 });
    }

    // 5) Anécdotas
    const todasRespuestas = fichas.flatMap(f => (f.anecdotas || []).map(a => a.respuesta));
    const porNombre = new Map(fichas.map(f => [norm(f.nombre), f]));
    for (const f of fichas) {
        (f.anecdotas || []).forEach((a, i) => {
            if (!a?.pregunta || !a?.respuesta) return;
            const clave = `${f.id}:anecdota:${i}`;
            const quien = porNombre.get(norm(a.respuesta));
            const base = { id: `anec:${clave}`, clave, cat: 'anecdotas', tipo: 'anecdota', autor: f.id, texto: a.pregunta };
            if (quien && !(a.falsas || []).length) {
                // La respuesta es alguien del grupo: se contesta tocando su cara
                const otras = fichas.filter(o => o.id !== quien.id);
                if (otras.length >= 1) add({ ...base, sobre: [quien.id], ...opcionesPersonas(quien, otras) });
                return;
            }
            const falsas = a.falsas || [];
            // Relleno con respuestas de otras anécdotas del mismo «tipo» (nombres con nombres)
            const relleno = falsas.length >= 3 ? [] : todasRespuestas.filter(r => norm(r) !== norm(a.respuesta) && porNombre.has(norm(r)) === !!quien);
            const ops = opcionesTexto(a.respuesta, falsas, relleno);
            add({ ...base, sobre: quien ? [quien.id] : [], ...ops });
        });
    }
    return P;
}

/** Banco de cultura general (el del Trivial de Pikt, 300 preguntas en 6 temas). */
let culturaCache = null;
export function preguntasCultura() {
    if (culturaCache) return culturaCache;
    culturaCache = Object.entries(CULTURA_JSON).flatMap(([tema, lista]) => (lista || []).map((q, i) => {
        if (!q?.q || !q?.a) return null;
        const ops = barajar([q.a, ...(q.w || [])]);
        return { id: `cul:${tema}:${i}`, clave: `cul:${tema}:${i}`, cat: 'cultura', tipo: 'cultura', sobre: [], texto: q.q, opciones: ops.map(texto => ({ texto: String(texto) })), correcta: ops.indexOf(q.a) };
    }).filter(Boolean));
    return culturaCache;
}

/** Recuento por categoría (para la barra del panel del creador). */
export function resumenPreguntas(fichas) {
    const ps = generarPreguntas(fichas);
    const porCat = Object.fromEntries(CATEGORIAS.map(c => [c.id, 0]));
    ps.forEach(q => { porCat[q.cat] = (porCat[q.cat] || 0) + 1; });
    porCat.cultura = preguntasCultura().length;
    return { total: ps.length, porCat };
}

/**
 * Elige la siguiente pregunta de una categoría para un jugador: nunca sobre él
 * ni escrita por él, sin repetir y evitando temas ya preguntados. Si la
 * categoría se agota, tira de cultura general.
 */
export function elegirPregunta({ preguntas, cat, fichaId, usadas, clavesUsadas }) {
    const valida = (q) => !usadas.has(q.id) && !(fichaId && (q.sobre?.includes(fichaId) || q.autor === fichaId));
    const deCat = (lista) => {
        const pool = lista.filter(q => q.cat === cat && valida(q));
        const frescas = pool.filter(q => !clavesUsadas.has(q.clave));
        const fuente = frescas.length ? frescas : pool;
        return fuente.length ? fuente[Math.floor(Math.random() * fuente.length)] : null;
    };
    if (cat !== 'cultura') {
        const q = deCat(preguntas);
        if (q) return q;
    }
    const cultura = preguntasCultura().filter(q => !usadas.has(q.id));
    if (!cultura.length) { preguntasCultura().forEach(q => usadas.delete(q.id)); return elegirPregunta({ preguntas, cat: 'cultura', fichaId, usadas, clavesUsadas }); }
    return { ...cultura[Math.floor(Math.random() * cultura.length)], deReserva: cat !== 'cultura' };
}

/** ¿Le quedan preguntas propias de esa categoría a ese jugador? */
export function quedanPreguntas(preguntas, cat, fichaId, usadas) {
    if (cat === 'cultura') return true;
    return preguntas.some(q => q.cat === cat && !usadas.has(q.id) && !(fichaId && (q.sobre?.includes(fichaId) || q.autor === fichaId)));
}
