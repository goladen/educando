// Historial de partidas («Mis registros»).
// Cada vez que un alumno envía resultados al profesor o guarda en el ranking se guarda
// además una copia aquí. Va dentro del perfil de quien usa el dispositivo (utils/progreso.js),
// junto a su progreso por contenidos: se borra con él y, con cuenta de alumno, va a la nube.

import { guardarRegistrosDePerfil, registrosDePerfil } from './progreso';

const MAX_POR_JUEGO = 100; // tope defensivo para no llenar localStorage

// Metadatos de presentación por tipo de juego (icono + nombre + color).
export const JUEGOS_REGISTRO_META = {
    PASAPALABRA:  { nombre: 'Pasapalabra',     emoji: '🔤', color: '#273c75' },
    CAZABURBUJAS: { nombre: 'Burbujas',        emoji: '🫧', color: '#0097e6' },
    PIKATRON:     { nombre: 'Pikatron',        emoji: '🏃', color: '#e1b12c' },
    APAREJADOS:   { nombre: 'AparejaDOS',      emoji: '🃏', color: '#8e44ad' },
    RULETA:       { nombre: 'Ruleta',          emoji: '🎡', color: '#e84118' },
    WORDLE:       { nombre: 'WordLe',          emoji: '🔡', color: '#44bd32' },
    MATHLE:       { nombre: 'MathLe',          emoji: '🔢', color: '#0097e6' },
    SOPA:         { nombre: 'Sopa de letras',  emoji: '🔎', color: '#487eb0' },
    // --- Resto de juegos y herramientas ---
    CALCULO:             { nombre: 'Cálculo Mental',      emoji: '🧮', color: '#e67e22' },
    DIVISIBILIDAD:       { nombre: 'Divisibilidad',       emoji: '➗', color: '#16a085' },
    FRACCIONES:          { nombre: 'Fracciones',          emoji: '🍰', color: '#7b1fa2' },
    UNIDADES:            { nombre: 'Cambio de unidades',  emoji: '🔁', color: '#0891b2' },
    ALGEBRA:             { nombre: 'Álgebra',             emoji: '🅰️', color: '#9b59b6' },
    OCA:                 { nombre: 'Oca Matemática',      emoji: '🎲', color: '#27ae60' },
    OAOA:                { nombre: 'Mates OAOA',          emoji: '🔢', color: '#2980b9' },
    ECUACIONES:          { nombre: 'Ecuaciones',          emoji: '🟰', color: '#c0392b' },
    ECUACION_SISTEMAS:   { nombre: 'Sistemas de Ecuaciones', emoji: '🧮', color: '#6c5ce7' },
    FUNCIONES:           { nombre: 'Funciones',           emoji: '📈', color: '#2c3e50' },
    FUNCIONES_ANALISIS:  { nombre: 'Análisis Funciones',  emoji: '📉', color: '#34495e' },
    TRIGONOMETRIA:       { nombre: 'Trigonometría',       emoji: '🔺', color: '#0284c7' },
    DERIVADAS:           { nombre: 'Derivadas',           emoji: '📈', color: '#ea580c' },
    DIBUJO_TECNICO:      { nombre: 'Dibujo técnico',      emoji: '📐', color: '#1e40af' },
    PAU:                 { nombre: 'PAU Matemáticas',     emoji: '🎓', color: '#4f46e5' },
    PAU_FQ:              { nombre: 'PAU Física y Química', emoji: '🎓', color: '#2563eb' },
    PAU_IDIOMAS:         { nombre: 'PAU Inglés y Francés', emoji: '🎓', color: '#1d4ed8' },
    PAU_LENGUA:          { nombre: 'PAU Lengua y Literatura', emoji: '🎓', color: '#7B1FA2' },
    PAU_BIO:             { nombre: 'PAU Biología',      emoji: '🎓', color: '#16a34a' },
    GEOMETRIX_COMPUESTO: { nombre: 'Geometrix',           emoji: '📐', color: '#d35400' },
    PERIMETRO_AREA:      { nombre: 'Perímetro y Área',    emoji: '📏', color: '#16a085' },
    ETIQUETAS:           { nombre: 'EtiquetaMe',          emoji: '🏷️', color: '#e74c3c' },
    MEMORIA:             { nombre: 'Memoria',             emoji: '🧩', color: '#8e44ad' },
    RETOS:               { nombre: 'Sala de Retos',       emoji: '🧩', color: '#f39c12' },
    FUTBOLQUIZZ:         { nombre: 'Fútbol Quizz',        emoji: '⚽', color: '#16a085' },
    LINEA_TIEMPO:        { nombre: 'Línea del Tiempo',    emoji: '🕰️', color: '#2980b9' },
    IMPERIOS:            { nombre: 'Imperios',            emoji: '🏛️', color: '#b45309' },
    STORYCUBES:          { nombre: 'Story Cubes',         emoji: '🎲', color: '#e67e22' },
    PUZZLE_IMAGENES:     { nombre: 'Puzzle de Imágenes',  emoji: '🧩', color: '#6c5ce7' },
    PLATAFORMAS:         { nombre: 'Plataformas',         emoji: '🕹️', color: '#6c5ce7' },
    LISTENING:           { nombre: 'Listening',           emoji: '🎧', color: '#8e44ad' },
    OMNINTERACTIVE:      { nombre: 'Omninteractive',      emoji: '📚', color: '#6D28D9' },
    IRREGULAR_VERBS:     { nombre: 'Irregular Verbs',     emoji: '📝', color: '#0369a1' },
    FUNCIONES_EJECUTIVAS:{ nombre: 'Funciones Ejecutivas',emoji: '🧠', color: '#FF5722' },
    PARTES_PLANTA:       { nombre: 'Partes de la Planta', emoji: '🌱', color: '#27ae60' },
    ATOMOS_TEST:         { nombre: 'Átomos',              emoji: '⚛️', color: '#2c3e50' },
    MUSIC_GAMES:         { nombre: 'Música',              emoji: '🎵', color: '#8b5cf6' },
    MUSIC_COMPASS:       { nombre: 'Compás Musical',      emoji: '🎼', color: '#9b59b6' },
    MANSION_PITAGORICA:  { nombre: 'Mansión Pitagórica',  emoji: '🏛️', color: '#7f8c8d' },
    KARTINGED:           { nombre: 'Karting',             emoji: '🏎️', color: '#e84118' },
    KARTINGED_TRACK:     { nombre: 'Karting',             emoji: '🏁', color: '#2d3436' },
    KARTINGED_MULTI:     { nombre: 'Karting Multi',       emoji: '🏎️', color: '#0984e3' },
    QUIEN_ES_QUIEN:      { nombre: '¿Quién es quién?',    emoji: '🕵️', color: '#7c3aed' },
    DINAMICAS_AULA:      { nombre: 'Dinámicas de aula',   emoji: '🎉', color: '#ec4899' },
    QUIEN_HISTORICO:     { nombre: '¿Quién es quién? histórico', emoji: '🧐', color: '#8e44ad' },
    BUNKER:              { nombre: 'Bunker',              emoji: '🎯', color: '#27ae60' },
    ENIGMIC:             { nombre: 'Enigmic',             emoji: '🕵️', color: '#7c3aed' },
    SIXSEVEN:            { nombre: 'Six Seven',           emoji: '🔢', color: '#FF007F' },
    BINGO:               { nombre: 'Bingo',               emoji: '🎱', color: '#e11d48' },
    MATES_MANDOS:        { nombre: 'Mates con mandos',    emoji: '🎮', color: '#0d9488' },
    LAB_MICROBIT:        { nombre: 'Laboratorio micro:bit', emoji: '🛰️', color: '#0369a1' },
    CUERPO_HUMANO:       { nombre: 'Cuerpo humano 3D',    emoji: '🦴', color: '#38bdf8' },
    OVNI:                { nombre: 'Ovni Abducción',      emoji: '🛸', color: '#22d3ee' },
    RACING3D:            { nombre: 'Racing 3D',           emoji: '🏁', color: '#00C6FF' },
    AVIONES:             { nombre: 'Pilota el avión',     emoji: '✈️', color: '#29b6f6' },
    ESQUI:               { nombre: 'Slalom 3D',           emoji: '⛷️', color: '#4fc3f7' },
    EXPLORACION_ESPACIAL: { nombre: 'Misión Sistema Solar', emoji: '🚀', color: '#7c4dff' },
    PIKT_MATCH: { nombre: 'PiKT Match', emoji: '💎', color: '#818cf8' },
    ARCO:                { nombre: 'Tiro con arco',       emoji: '🏹', color: '#7cb342' },
    CONDUCCION:          { nombre: 'Simulador de conducción', emoji: '🛞', color: '#fb8c00' },
    INVASORES:           { nombre: 'Invasión Pi',         emoji: '👾', color: '#22d3ee' },
    VANILA:              { nombre: 'VaniLa',              emoji: '🔤', color: '#A78BFA' },
    CALAMAR:             { nombre: 'Luz roja · Luz verde', emoji: '🦑', color: '#e6317f' },
    ESCAPE_HALLOWEEN:    { nombre: 'Escape Room', emoji: '🎃', color: '#ff8c1a' },
    VISOR_3D:            { nombre: 'Visor 3D',            emoji: '🧊', color: '#0d9488' },
    ESCULPIR_3D:         { nombre: 'Taller de escultura', emoji: '🗿', color: '#b45309' },
    COMIC:               { nombre: 'Creador de cómics', emoji: '💬', color: '#e84393' },
    JEOPARDY:            { nombre: 'Money Board',         emoji: '💰', color: '#2563eb' },
    LENGUA:              { nombre: 'Lengua',              emoji: '📖', color: '#3498db' },
    PATIO:               { nombre: 'Patio de Juegos',     emoji: '🛝', color: '#8e5cff' },
    CALCULADORA:         { nombre: 'Calculadora',         emoji: '🧮', color: '#0f766e' },
    PIZARRAS_VERTICALES: { nombre: 'Pizarras verticales', emoji: '🧱', color: '#4338ca' },
    MENSEKI:             { nombre: 'Menseki (áreas)',     emoji: '📐', color: '#0d9488' },
    CANGURO:             { nombre: 'Canguro Matemático',  emoji: '🦘', color: '#b91c1c' },
    DIAGNOSTICO:         { nombre: 'Prueba de diagnóstico', emoji: '📋', color: '#0f766e' },
    QUIZ_MANOS:          { nombre: 'Quiz con los dedos',  emoji: '✋', color: '#7c3aed' },
    AVATAR_CUERPO:       { nombre: 'Avatar en movimiento', emoji: '🕺', color: '#0891b2' },
    ORIENTACION:         { nombre: 'Orientación',          emoji: '🚩', color: '#c026d3' },
    PHISHING:            { nombre: '¿Phishing o legítimo?', emoji: '🎣', color: '#5b5bd6' },
    CORRECTOR:           { nombre: 'Corrector de exámenes', emoji: '📝', color: '#0f766e' },
    RETO_SEMANA:         { nombre: 'Reto de la semana',   emoji: '🔥', color: '#ee5a24' },
    MBOT_RETOS:          { nombre: 'Retos del mBot2',     emoji: '🚗', color: '#0284c7' },
    TEMAS:               { nombre: 'Temas',               emoji: '📚', color: '#6d28d9' },
    EMPRESA_SOLAR:       { nombre: 'Mi empresa solar',    emoji: '☀️', color: '#d97706' },
    VISTAS_DIDRICAS:     { nombre: 'Vistas Diédricas',    emoji: '📐', color: '#7c3aed' },
};

export const metaDe = (tipo) => JUEGOS_REGISTRO_META[tipo] || { nombre: tipo, emoji: '🎮', color: '#718093' };

function leerTodo() {
    try { return registrosDePerfil(); } catch { return {}; }
}

function guardarTodo(obj) {
    try { guardarRegistrosDePerfil(obj); } catch { /* Silencioso: nunca debe romper el flujo de juego. */ }
}

/**
 * Añade un registro local para un juego.
 * @param {string} tipo  - identificador del juego (PASAPALABRA, CAZABURBUJAS, ...)
 * @param {object} datos - { titulo, aciertos, intentos, porcentaje, nombre, curso, via }
 */
export function guardarRegistroLocal(tipo, datos = {}) {
    if (!tipo) return;
    try {
        const todo = leerTodo();
        const lista = Array.isArray(todo[tipo]) ? todo[tipo] : [];
        const aciertos = Number(datos.aciertos) || 0;
        const intentos = Number(datos.intentos) || 0;
        const porcentaje = datos.porcentaje != null
            ? Number(datos.porcentaje)
            : (intentos > 0 ? Math.round((aciertos / intentos) * 100) : 0);

        lista.push({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
            fecha: new Date().toISOString(),
            titulo: datos.titulo || '',
            aciertos,
            intentos,
            porcentaje,
            nombre: datos.nombre || '',
            curso: datos.curso || '',
            via: datos.via || '',
        });

        // Mantener solo los últimos MAX_POR_JUEGO
        todo[tipo] = lista.slice(-MAX_POR_JUEGO);
        guardarTodo(todo);
    } catch {
        // Silencioso.
    }
}

/** Resumen para la rejilla: solo juegos con registros. */
export function getResumenRegistros() {
    const todo = leerTodo();
    return Object.keys(todo)
        .filter((tipo) => Array.isArray(todo[tipo]) && todo[tipo].length > 0)
        .map((tipo) => ({ tipo, count: todo[tipo].length, ...metaDe(tipo) }));
}

/** Registros de un juego, más reciente primero. */
export function getRegistrosPorTipo(tipo) {
    const todo = leerTodo();
    return Array.isArray(todo[tipo]) ? todo[tipo].slice().reverse() : [];
}

/** Borra un registro concreto. Devuelve cuántos quedan en ese juego. */
export function borrarRegistro(tipo, id) {
    const todo = leerTodo();
    if (!Array.isArray(todo[tipo])) return 0;
    todo[tipo] = todo[tipo].filter((r) => r.id !== id);
    if (todo[tipo].length === 0) delete todo[tipo];
    guardarTodo(todo);
    return todo[tipo] ? todo[tipo].length : 0;
}

/** Borra todos los registros de un juego. */
export function borrarTipo(tipo) {
    const todo = leerTodo();
    if (todo[tipo]) {
        delete todo[tipo];
        guardarTodo(todo);
    }
}

/** Borra TODOS los registros de TODOS los juegos (de quien usa el dispositivo). */
export function borrarTodo() {
    guardarTodo({});
}
