// ─────────────────────────────────────────────────────────────────────────────
//  TEMAS (/temas): «soy profe de 2.º ESO, hoy toca ecuaciones». No duplica contenido:
//   · Matemáticas → colecciones de fichas (fichas/catalogo.js), con ejercicios generados
//   · Inglés, Francés, Historia, Biología, Geografía, Lengua y Música → colecciones de fichas de
//     materias (fichas/motorMaterias.jsx), también con ejercicios generados (se cargan aparte)
//   · Lengua, idiomas y Tecnología → bancos de PiKT que llevan curso y tema
//  Si se añade una colección o un tema a los bancos, aparece aquí solo.
// ─────────────────────────────────────────────────────────────────────────────
import { createElement } from 'react';
import { CATALOGO_MATES } from '../fichas/catalogo';
import { FUENTES, motorMathWorld } from '../fichas/motorMathWorld';
import { cargarPreguntasPikt, ETIQUETAS_PIKT } from '../bancoPreguntas/recursosPikt';
import { barajar, opcionesSinAzar } from '../utils/normalizarPreguntas';
import { generarPreguntasMates } from '../mandos/preguntasMates';

export { motorMathWorld };
export const ETAPAS = { pri: 'Primaria', eso: 'ESO', bach: 'Bachillerato' };
export const CURSOS = { pri: ['1', '2', '3', '4', '5', '6'], eso: ['1', '2', '3', '4'], bach: ['1', '2'] };
const ETAPA_MATES = { primaria: 'pri', eso: 'eso', bach: 'bach' };

// App de PiKT donde se trabaja cada fuente (y, si la tiene, su teoría interactiva)
const APP_FUENTE = {
    calculo: ['/calculo', 'Cálculo Mental'], fracciones: ['/fracciones', 'Fracciones'], dinero: ['/dinero', 'Cálculo con Dinero'],
    divisibilidad: ['/primaria/divisibilidad', 'Divisibilidad'], potencias: ['/potencias', 'Potencias y Raíces'],
    unidades: ['/primaria/geometria/unidades', 'Cambio de unidades'], medidas: ['/primaria/geometria/unidades', 'Cambio de unidades'],
    geometria: ['/geometrix', 'Geometrix'], trigonometria: ['/trigonometria', 'Trigonometría'],
    estadistica: ['/estadistica', 'Estadística'], probabilidad: ['/probabilidad', 'Probabilidad'],
    ecuaciones: ['/ecuaciones', 'Ecuaciones'], sistemas: ['/sistemas', 'Sistemas de ecuaciones'],
    polinomios: ['/polinomios', 'Álgebra'], expresiones: ['/polinomios', 'Álgebra'],
    funciones: ['/funciones', 'Funciones'], geoAnalitica: ['/geometria_analitica', 'Geometría analítica'],
};

// Fuentes de las materias (Inglés, Historia…): llegan con cargarTemas(), en su propio chunk
let FUENTES_MATERIAS = {};
const fuenteDe = (id) => FUENTES[id] || FUENTES_MATERIAS[id];
const delegar = (nombre) => function Delegado(props) {
    const C = fuenteDe(props.ap?.fuente)?.[nombre];
    return C ? createElement(C, props) : null;
};
/** Enunciado y solución de cualquier apartado (Matemáticas o materias). */
export const motorTemas = { Enunciado: delegar('Enunciado'), Solucion: delegar('Solucion'), get fuentes() { return { ...FUENTES_MATERIAS, ...FUENTES }; } };

const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const claveEj = (e) => `m:${e.fuente}.${e.tipo}`;
const limpiarLabel = (s) => String(s || '').replace(/^[^\p{L}\p{N}¿¡]+/u, '').trim();
export const nombreEj = (e) => {
    const f = fuenteDe(e.fuente);
    return `${f?.nombre || e.fuente}: ${limpiarLabel(f?.tipos?.[e.tipo]?.label) || e.tipo}`;
};

// Álgebra (/polinomios?modulo=…): abre directamente el apartado del tipo de ejercicio
const MODULO_ALGEBRA = {
    factorizar: ['factorizacion', 'Factorización paso a paso'], factorizarGrafica: ['factorizacion', 'Factorización paso a paso'],
    factorComun: ['factorcomun', 'Factor común'], identidades: ['identidades', 'Identidades notables'],
    producto: ['polinomios', 'Operaciones con polinomios'], sumaResta: ['polinomios', 'Operaciones con polinomios'], combPolinomios: ['polinomios', 'Operaciones con polinomios'],
    combMonomios: ['monomios', 'Operaciones con monomios'], valorNumerico: ['valores', 'Valor numérico'],
    termMonomio: ['terminologia', 'Lenguaje algebraico'], termPolinomio: ['terminologia', 'Lenguaje algebraico'], traducir: ['terminologia', 'Lenguaje algebraico'], traducirUnir: ['terminologia', 'Lenguaje algebraico'],
    formulas: ['formulas', 'Fórmulas'], formulasDespejar: ['formulas', 'Fórmulas'], areasPoli: ['geopoli', 'Áreas y perímetros'],
};
const appsDeTema = (c) => {
    const out = new Map();
    for (const e of c.ejercicios) {
        const m = (e.fuente === 'polinomios' || e.fuente === 'expresiones') && MODULO_ALGEBRA[e.tipo];
        if (m) { out.set(`/polinomios?modulo=${m[0]}`, `Álgebra · ${m[1]}`); continue; }
        const a = APP_FUENTE[e.fuente];
        if (a && !out.has(a[0])) out.set(a[0], a[1]);
    }
    for (const t of c.temas) { const a = APP_FUENTE[t]; if (a && t !== 'polinomios' && t !== 'expresiones' && !out.has(a[0])) out.set(a[0], a[1]); }
    return [...out].map(([ruta, nombre]) => ({ ruta, nombre }));
};

const temasMates = () => CATALOGO_MATES.map(c => {
    const apps = appsDeTema(c);
    return {
        id: c.id, clase: 'mates', materia: 'matematicas', titulo: c.titulo, desc: c.desc, etapa: ETAPA_MATES[c.etapa],
        cursos: c.cursos.map(x => x.replace(/\D/g, '')), emoji: FUENTES[c.temas[0]]?.emoji || '🔢',
        ejercicios: c.ejercicios, apps,
        ficha: `${c.etapa === 'primaria' ? '/primaria/fichas' : '/fichas'}?col=${c.id}`,
        generador: { coleccion: c.id }, // BotonFichas (generador PDF de Math World)
    };
});

// Colecciones de fichas de materias → temas. Clave de MATERIAS_FICHAS → materia de los filtros
const MATERIA_FICHAS = { biologia: 'biologia', geografia: 'geografia', sintaxis: 'lengua', musica: 'musica', ingles: 'ingles', frances: 'frances', historia: 'historia' };
const APP_MATERIA = {
    biologia: ['/biologia', 'Biología'], geografia: ['/geografia', 'Geografía'],
    sintaxis: ['/sintaxis', 'Sintaxis'], ortografia: ['/lenguacastellana', 'Lengua'], morfologia: ['/lenguacastellana', 'Lengua'], lexico: ['/lenguacastellana', 'Lengua'],
    musica: ['/musica', 'Música'], tiempos: ['/idiomas', 'Idiomas'], inglesBanco: ['/idiomas', 'Idiomas'], irregulares: ['/irregular_verbs', 'Irregular Verbs'],
    conjugaison: ['/idiomas', 'Idiomas'], vocabulaireFr: ['/idiomas', 'Idiomas'], syntaxeFr: ['/idiomas', 'Idiomas'], francesBanco: ['/idiomas', 'Idiomas'],
    imperios: ['/imperios', 'Imperios'], personajes: ['/geohistoria', 'Geografía e Historia'],
};
const temasMaterias = (mod) => Object.entries(mod.MATERIAS_FICHAS).flatMap(([clave, m]) => {
    const motor = mod.motorMateria(clave);
    if (!motor) return [];
    Object.assign(FUENTES_MATERIAS, motor.fuentes);
    const materia = MATERIA_FICHAS[clave] || clave;
    return (motor.catalogo || []).map(c => {
        const apps = new Map();
        c.ejercicios.forEach(e => { const a = APP_MATERIA[e.fuente]; if (a && !apps.has(a[0])) apps.set(a[0], a[1]); });
        return {
            id: c.id, clase: 'materia', materia, titulo: c.titulo, desc: c.desc, etapa: ETAPA_MATES[c.etapa],
            cursos: c.cursos.map(x => x.replace(/\D/g, '')), emoji: m.opts.emoji || ETIQUETAS_PIKT.MATERIAS[materia]?.emoji || '📘',
            ejercicios: c.ejercicios, apps: [...apps].map(([ruta, nombre]) => ({ ruta, nombre })),
            ficha: `${m.opts.ruta}?col=${c.id}`,
            generador: { materia: clave, coleccion: c.id }, // BotonFichas (generador PDF de la materia)
        };
    });
});

const temasBanco = (preguntas) => {
    const grupos = new Map();
    preguntas.filter(p => p.tema && p.curso && !p.ordenar).forEach(p => {
        const k = `${p.etapa}|${p.materia}|${p.curso}|${p.tema}`;
        if (!grupos.has(k)) grupos.set(k, []);
        grupos.get(k).push(p);
    });
    const porCurso = [...grupos.values()].filter(l => l.length >= 4).map(l => {
        const { etapa, materia, curso, tema } = l[0];
        return {
            id: `${materia}-${etapa}${curso}-${slug(tema)}`, clase: 'banco', materia, titulo: tema, etapa, cursos: [String(curso)],
            desc: `${l.length} preguntas`, emoji: ETIQUETAS_PIKT.MATERIAS[materia]?.emoji || '📘', preguntas: l, apps: [], ficha: null,
        };
    });
    // Preguntas sin curso (Historia, Geografía, Ciencias, Biología, FyQ, Inglés de Primaria…): un tema por
    // materia y etapa (o por su tema si lo tienen), visible en todos los cursos de la etapa.
    // Deportes y Espectáculos son trivial, no materias del currículo.
    const sinCurso = new Map();
    preguntas.filter(p => !p.curso && !p.ordenar && p.materia && p.etapa && !SIN_TEMA.has(p.materia) && CURSOS[p.etapa]).forEach(p => {
        const nombreMat = ETIQUETAS_PIKT.MATERIAS[p.materia]?.label || nombreMateria(p.materia);
        const titulo = p.tema || `Repaso de ${nombreMat} (${ETAPAS[p.etapa]})`;
        const k = `${p.etapa}|${p.materia}|${titulo}`;
        if (!sinCurso.has(k)) sinCurso.set(k, []);
        sinCurso.get(k).push({ ...p, tema: titulo });
    });
    const generales = [...sinCurso.values()].filter(l => l.length >= 4).map(l => {
        const { etapa, materia, tema } = l[0];
        return {
            id: `${materia}-${etapa}-${slug(tema)}`, clase: 'banco', materia, titulo: tema, etapa, cursos: [...CURSOS[etapa]].map(String),
            desc: `${l.length} preguntas variadas de ${ETAPAS[etapa]}`, emoji: ETIQUETAS_PIKT.MATERIAS[materia]?.emoji || '📘', preguntas: l, apps: [], ficha: null,
        };
    });
    return [...porCurso, ...generales];
};
const SIN_TEMA = new Set(['deportes', 'espectaculos']);

let promesa = null;
/** Todos los temas. Si fallan los bancos, al menos salen los de Matemáticas. */
export function cargarTemas() {
    if (!promesa) {
        const banco = cargarPreguntasPikt().then(temasBanco).catch(e => { console.warn('[Temas]', e); promesa = null; return []; });
        const materias = import('../fichas/motorMaterias').then(temasMaterias).catch(e => { console.warn('[Temas]', e); promesa = null; return []; });
        const fisica = import('./temasFisica').then(m => m.temasFisica()).catch(e => { console.warn('[Temas]', e); return []; });
        promesa = Promise.all([materias, fisica, banco]).then(([m, f, b]) => [...temasMates(), ...m, ...f, ...b]);
    }
    return promesa;
}

const OTRAS_MATERIAS = { musica: 'Música' };
export const nombreMateria = (m) => ETIQUETAS_PIKT.MATERIAS[m]?.label || OTRAS_MATERIAS[m] || m;
export const textoCurso = (t) => (CURSOS[t.etapa] && t.cursos.length === CURSOS[t.etapa].length && t.cursos.length > 2
    ? `Toda la ${ETAPAS[t.etapa]}`
    : `${t.cursos.map(c => `${c}.º`).join(', ')} ${ETAPAS[t.etapa]}`);
const plano = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function filtrarTemas(temas, { etapa, curso, materia, texto }) {
    const palabras = plano(texto).split(/\s+/).filter(Boolean);
    return temas.filter(t => (!etapa || t.etapa === etapa) && (!curso || t.cursos.includes(curso)) && (!materia || t.materia === materia)
        && palabras.every(w => plano(`${t.titulo} ${t.desc} ${nombreMateria(t.materia)} ${(t.ejercicios || []).map(nombreEj).join(' ')}`).includes(w)));
}

// ── Ejercicios ───────────────────────────────────────────────────────────────
// Ítem común de práctica y prueba:
//   { tipo:'ficha', ap, respuestas, contenido } (motor de fichas)
//   { tipo:'opciones', pregunta, correcta, opciones, contenido }
const contenidoEj = (e) => ({ clave: claveEj(e), nombre: nombreEj(e), ej: { fuente: e.fuente, tipo: e.tipo, nivel: e.nivel || 1, ...(e.catProb ? { catProb: e.catProb } : {}) } });

/** Un apartado que se puede corregir solo (null si este tipo no tiene respuesta comprobable). */
function generarItem(e, vistos) {
    const f = fuenteDe(e.fuente);
    if (!f?.tipos?.[e.tipo]) return null;
    const ej = { ...e, catProb: e.catProb || f.categorias?.(e.tipo)?.[0]?.[0] || 'todos' };
    for (let i = 0; i < 12; i++) {
        let ap;
        try { ap = f.generarApartados(ej, 1)?.[0]; } catch (err) { console.warn('[Temas]', ej, err); return null; }
        if (!ap) return null;
        const k = JSON.stringify(ap);
        if (ap.noJuego || (vistos.has(k) && i < 11)) continue;
        ap = { ...ap, fuente: e.fuente };
        const respuestas = (f.respuestas(ap) || []).filter(q => q.comprobar);
        if (!respuestas.length) return null;
        vistos.add(k);
        return { tipo: 'ficha', ap, respuestas, titulo: f.titulos?.[e.tipo] || '', contenido: contenidoEj(e) };
    }
    return null;
}

/** n ejercicios repartidos entre los tipos, en orden. */
export function itemsDeEjercicios(ejercicios, n) {
    const vistos = new Set(), porTipo = ejercicios.map(() => []);
    let total = 0, hubo = true;
    while (total < n && hubo) {
        hubo = false;
        for (let k = 0; k < ejercicios.length && total < n; k++) {
            const it = generarItem(ejercicios[k], vistos);
            if (it) { porTipo[k].push(it); total++; hubo = true; }
        }
    }
    return porTipo.flat();
}

const itemBanco = (p) => ({
    tipo: 'opciones', pregunta: p.pregunta, correcta: p.respuesta, opciones: barajar([p.respuesta, ...p.incorrectas]),
    contenido: { clave: `b:${p.materia}|${p.tema}`, nombre: `${nombreMateria(p.materia)}: ${p.tema}` },
});
export const itemsDeTema = (tema, n) => (tema.ejercicios
    ? itemsDeEjercicios(tema.ejercicios, n) : barajar(tema.preguntas).slice(0, n).map(itemBanco));

/** Repaso: primero las preguntas falladas y después ejercicios nuevos de los contenidos flojos. */
export function itemsDeRepaso(fallos, flojos, n = 10) {
    const respuestas = fallos.map(f => f.r);
    const guardadas = barajar(fallos).map(f => {
        const mal = f.i.length ? f.i : barajar(respuestas.filter(r => r !== f.r)).slice(0, 3);
        const base = { pregunta: f.p, correcta: f.r, contenido: { clave: f.c, nombre: f.n } };
        return mal.length ? { ...base, tipo: 'opciones', opciones: opcionesSinAzar(f.r, mal) } : { ...base, tipo: 'texto' };
    });
    const ejs = flojos.filter(c => c.ej).map(c => c.ej);
    const nuevos = ejs.length ? itemsDeEjercicios(ejs, Math.max(ejs.length ? 4 : 0, n - guardadas.length)) : [];
    return [...guardadas.slice(0, Math.max(0, n - Math.min(nuevos.length, n))), ...nuevos].slice(0, n);
}

/** Un ejemplo de cada tipo de ejercicio, con su solución (teoría de Matemáticas). */
export function ejemplosDeTema(tema) {
    const vistos = new Set();
    return (tema.ejercicios || []).filter(e => { const k = claveEj(e); if (vistos.has(k)) return false; vistos.add(k); return true; })
        .map(e => {
            const f = fuenteDe(e.fuente);
            if (!f) return null;
            try {
                const ap = f.generarApartados({ ...e, catProb: e.catProb || f.categorias?.(e.tipo)?.[0]?.[0] || 'todos' }, 1)?.[0];
                return ap ? { nombre: nombreEj(e), titulo: f.titulos?.[e.tipo] || '', ap: { ...ap, fuente: e.fuente } } : null;
            } catch { return null; }
        }).filter(Boolean);
}

// ── Jugar ────────────────────────────────────────────────────────────────────
// Enunciado en texto, para los juegos que solo pintan texto (null si necesita dibujo o notación)
function textoDeApartado(p) {
    const ap = p.ap;
    if (ap.img || ap.v || ap.sis || ap.m || ap.columna || ap.probId || ap.tipo === 'identificar') return null;
    const base = ap.problema ? ap.problema.texto : ap.e || ap.enunciado || (ap.text ? `${ap.text} = ?` : '');
    if (!base) return null;
    const pregunta = [ap.e && p.instruccion ? `${p.instruccion.replace(/[.:]+$/, '')}:` : '', base, p.etiqueta ? `→ ${p.etiqueta}` : ''].filter(Boolean).join(' ').trim();
    return pregunta.length <= 260 ? pregunta : null;
}

/** Preguntas A-D del tema: [{ pregunta, respuesta, incorrectas, clave, nombre }] */
export function preguntasDeTema(tema) {
    if (tema.clase === 'banco') return tema.preguntas.map(p => ({ pregunta: p.pregunta, respuesta: p.respuesta, incorrectas: p.incorrectas, clave: `b:${p.materia}|${p.tema}`, nombre: `${nombreMateria(p.materia)}: ${p.tema}` }));
    const out = new Map();
    if (tema.clase === 'materia') {
        // Apartados de una sola respuesta y sin imagen: valen como pregunta A-D. Si la respuesta es escrita,
        // las opciones incorrectas salen de las respuestas de otros apartados del mismo tipo.
        tema.ejercicios.forEach(e => {
            const f = fuenteDe(e.fuente);
            if (!f) return;
            let aps = [];
            try { aps = f.generarApartados({ ...e, catProb: e.catProb || f.categorias?.(e.tipo)?.[0]?.[0] || 'todos' }, 10); } catch (err) { console.warn('[Temas]', e, err); }
            const lote = [];
            aps.forEach(ap => {
                const r = f.respuestas(ap);
                if (r.length !== 1 || ap.img || (ap.v && !ap.v.soloSolucion) || ap.sis || ap.m) return;
                const q = r[0];
                const v = Array.isArray(q.v) ? q.v[0] : q.v;
                if (v != null && typeof v === 'object') return;
                const correcta = String(q.tipo === 'opcion' ? v : (q.vTxt ?? v ?? '')).split(/\s+\/\s+/)[0].trim();
                let malas = (q.tipo === 'opcion' ? (q.opciones || []).filter(o => o !== q.v) : (q.distractores || [])).map(String);
                // Lista «a) … b) …» del papel dentro del enunciado: sus elementos son las opciones
                const lista = [...String(ap.e || '').matchAll(/(?:^|\s)[a-h]\)\s+(.+?)(?=\s+[a-h]\)\s|$)/gs)].map(m => m[1].trim());
                let enun = String(ap.e || '');
                if (lista.length >= 2) {
                    enun = enun.replace(/(?:^|\s)a\)\s[\s\S]*$/, '').trim();
                    if (!(q.tipo === 'opcion' && q.opciones?.length)) {
                        if (/^[a-h]+$/i.test(correcta) || !lista.includes(correcta)) return; // ordenar letras: no vale como A-D
                        malas = lista.filter(x => x !== correcta);
                    }
                    if (!enun && malas.length < 3) return; // el enunciado era solo la lista (¿cuál fue antes?)
                }
                const titulo = f.titulos?.[e.tipo] || '';
                const pregunta = [titulo && !enun.includes(titulo) ? titulo.replace(/[.:]+$/, ':') : '', enun, q.etiqueta ? `→ ${q.etiqueta}` : ''].filter(Boolean).join(' ').trim();
                if (!correcta || /^[a-h]{2,}$/i.test(correcta) || correcta.length > 110 || pregunta.length > 260 || out.has(pregunta)) return;
                lote.push({ pregunta, correcta, malas });
            });
            const pool = [...new Set(lote.map(x => x.correcta))];
            lote.forEach(({ pregunta, correcta, malas }) => {
                const otras = malas.length >= 3 ? malas : [...new Set([...malas, ...barajar(pool.filter(x => x !== correcta && !malas.includes(x)))])];
                if (otras.length >= 3 && !out.has(pregunta)) out.set(pregunta, { pregunta, respuesta: correcta, incorrectas: barajar(otras).slice(0, 3), ...contenidoEj(e) });
            });
        });
        return [...out.values()];
    }
    tema.ejercicios.forEach(e => {
        generarPreguntasMates([{ tema: e.fuente, tipo: e.tipo }], Math.min(8, Math.max(4, e.n || 4)), { nivel: e.nivel || 1, numerico: false, maxNum: 9999 }).forEach(p => {
            const pregunta = textoDeApartado(p);
            const respuesta = p.opciones[p.correcta];
            const incorrectas = p.opciones.filter(o => o !== respuesta);
            if (pregunta && incorrectas.length >= 3 && !out.has(pregunta)) out.set(pregunta, { pregunta, respuesta, incorrectas, ...contenidoEj(e) });
        });
    });
    return [...out.values()];
}

export const MIN_JUGABLES = 5;
/** Recurso virtual para cualquier juego (ElegirJuegoFicha). El prefijo pikt-- evita escrituras sobre un recurso inexistente. */
export const recursoParaJugar = (id, titulo, preguntas) => ({
    id: `pikt--TEMA--${id}`, esPikt: true, etapaPikt: 'tema', titulo, tipoJuego: 'CAZABURBUJAS', temas: titulo, profesorNombre: 'PiKT',
    isFinished: true, isPrivate: false, playCount: 0, config: { aleatorio: true, numPreguntas: Math.min(15, preguntas.length), isFinished: true },
    hojas: [{ nombreHoja: titulo, preguntas: barajar(preguntas).map(({ pregunta, respuesta, incorrectas }) => ({ pregunta, respuesta, incorrectas })) }],
});

/** Invasión Pi con los tipos exactos del tema (admite fracciones, raíces, dibujos…). */
export function rutaInvasores(tema) {
    if (tema.clase !== 'mates') return null;
    const fuentes = [...new Set(tema.ejercicios.map(e => e.fuente))];
    const tipos = [...new Set(tema.ejercicios.map(e => e.tipo))];
    const niveles = tema.ejercicios.map(e => e.nivel || 1);
    const nivel = Math.round(niveles.reduce((a, b) => a + b, 0) / niveles.length);
    const valen = tema.ejercicios.filter(e => generarPreguntasMates([{ tema: e.fuente, tipo: e.tipo }], 3, { nivel, numerico: false, maxNum: 9999 }).length).length;
    return valen ? `/invasores?mates=${fuentes.join(',')}&nivel=${nivel}&tipos=${tipos.join(',')}` : null;
}
