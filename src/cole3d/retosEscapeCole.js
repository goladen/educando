// 🎄 Escape room de Navidad en el instituto 3D («Mi cole»): un único escape, igual para todo el centro (no editable).
// El Grinch ha cerrado el instituto. Las 12 aulas con alumnos (las de las dos plantas) tienen un reto: al resolverlo se
// abre su puerta y dentro hay un regalo; al abrirlo sale una sorpresa y una letra. Con todas, en la puerta principal os
// dicen en qué orden ponerlas para formar la clave (FRASE)… pero allí espera el Grinch: batalla final al estilo Six Seven
// o VaniLa. Fuera, nieve. Los retos reutilizan herramientas de Pikt: salas de juego del escape room y preguntas del
// generador del escape (cuerpo humano, banderas, fracciones, historia, verbos) + un banco propio de provincias de España.
import { generarPregunta, barajar, pick } from '../escapeHalloween/bancoEscape';

/** La clave: una frase corta. Cada letra (sin contar los espacios) está en el regalo de una clase. */
export const FRASE = 'FELIZ NAVIDAD';
export const PALABRA = FRASE.replace(/ /g, '');
export const MINUTOS = 50;
export const VIDAS_GRINCH = 7;

/** Retos de las 12 aulas con alumnos. `letra` = posición en PALABRA (0-11). `tipo`: 'JUEGO' (sala de juego del escape) o 'PREGUNTAS' (n aciertos).
 *  `sorpresa`: lo que sale del regalo al abrirlo (`efecto: 'tiempo'` = +1 minuto). */
export const RETOS = [
    { aula: 'a101', emoji: '🫀', titulo: 'El cuerpo humano', texto: 'Pikt tiene un cuerpo humano en 3D… pero el Grinch ha mezclado las etiquetas. Acertad 5 preguntas sobre los órganos del cuerpo.', tipo: 'PREGUNTAS', materia: 'BIOLOGIA', tema: 'ORGANOS', aciertos: 5, letra: 3,
        sorpresa: { emoji: '⛄', titulo: 'Un muñeco de nieve', texto: '«¿Sabéis qué le pasa a un muñeco de nieve en un examen? ¡Que se queda en blanco!»' } },
    { aula: 'a102', emoji: '🗺️', titulo: 'Las provincias de España', texto: 'El mapa de España de la clase está hecho trizas. Acertad 5 preguntas: ¿de qué comunidad autónoma es cada provincia?', tipo: 'PREGUNTAS', materia: 'PROVINCIAS', aciertos: 5, letra: 8,
        sorpresa: { emoji: '⏰', titulo: '¡Un reloj mágico!', texto: 'Papá Noel os regala tiempo: tenéis un minuto más.', efecto: 'tiempo' } },
    { aula: 'a103', emoji: '🔢', titulo: 'La caja fuerte', texto: 'El Grinch ha guardado el regalo en una caja fuerte que se abre con una suma secreta (como en MathLe).', tipo: 'JUEGO', juego: 'MATHLE', cfg: { operacion: 'SUMA', cifras: 2 }, letra: 0,
        sorpresa: { emoji: '🧦', titulo: 'Un calcetín navideño', texto: 'Dentro hay otro regalo más pequeño… y dentro otro… y dentro del último, ¡la letra!' } },
    { aula: 'a104', emoji: '🔌', titulo: 'Los cables de las luces', texto: 'Las luces del árbol de esta clase están desenchufadas: unid cada pareja de puntos de su color (como en Retos).', tipo: 'JUEGO', juego: 'CONECTA', cfg: { nivel: 1 }, letra: 5,
        sorpresa: { emoji: '❄️', titulo: 'Un copo de nieve gigante', texto: '¿Sabíais que casi todos los copos de nieve tienen seis puntas? Contadlas en los que caigan fuera.' } },
    { aula: 'aula', emoji: '🤔', titulo: 'El acertijo', texto: 'En la pizarra de esta clase el Grinch ha dejado un acertijo. Pensad juntos.', tipo: 'JUEGO', juego: 'ACERTIJO', cfg: { id: 'AZAR' }, letra: 2,
        sorpresa: { emoji: '🥧', titulo: '¡Pi vestido de elfo!', texto: '«¡Hola! Me he colado en el regalo para daros ánimos. ¡Vais genial, ya queda menos!»' } },
    { aula: 'a106', emoji: '⏳', titulo: 'Los relojes de arena', texto: 'Para hornear las galletas hay que medir el tiempo justo con dos relojes de arena (como en Pizarras verticales).', tipo: 'JUEGO', juego: 'RELOJES', cfg: { reto: 'A' }, letra: 1,
        sorpresa: { emoji: '🍪', titulo: 'Galletas de jengibre', texto: '¡Recién hechas con los relojes de arena! Una galleta le dice a otra: «¡Qué crack eres!»' } },
    { aula: 'a107', emoji: '🚩', titulo: 'Las banderas del mundo', texto: 'Papá Noel reparte regalos por todo el mundo, pero el Grinch le ha quitado los nombres a las banderas. Acertad 5.', tipo: 'PREGUNTAS', materia: 'GEOGRAFIA', tema: 'BANDERAS', aciertos: 5, letra: 9,
        sorpresa: { emoji: '🦌', titulo: 'Un reno de peluche', texto: 'Curiosidad: en los renos, los machos y también las hembras tienen cuernos.' } },
    { aula: 'a108', emoji: '🍰', titulo: 'El reparto del turrón', texto: 'Hay que repartir el turrón a partes iguales y el Grinch ha liado las cuentas. Acertad 5 preguntas de fracciones.', tipo: 'PREGUNTAS', materia: 'MATES', tema: 'FRACCIONES', aciertos: 5, letra: 11,
        sorpresa: { emoji: '😈', titulo: '¡Una caja trampa del Grinch!', texto: '¡Puf! Os ha salpicado confeti verde… pero debajo seguía la letra. ¡El Grinch no puede con vosotros!' } },
    { aula: 'a109', emoji: '🇬🇧', titulo: 'Los verbos irregulares', texto: 'Santa Claus left a message in English… Acertad 5 verbos irregulares en pasado (como en Irregular Verbs).', tipo: 'PREGUNTAS', materia: 'INGLES', tema: 'PAST', aciertos: 5, letra: 7,
        sorpresa: { emoji: '🐧', titulo: 'Un pingüino', texto: 'Curiosidad: los pingüinos viven en el sur y los osos polares en el norte, así que nunca se encuentran.' } },
    { aula: 'a110', emoji: '🍫', titulo: 'El chocolate caliente', texto: 'Hace falta la cantidad exacta de chocolate y solo hay dos jarras sin marcas (como en Pizarras verticales).', tipo: 'JUEGO', juego: 'JARRAS', cfg: { reto: 'A' }, letra: 4,
        sorpresa: { emoji: '☕', titulo: 'Una taza de chocolate', texto: 'Calentita y con nubes de azúcar. ¡A por el siguiente regalo!' } },
    { aula: 'a001', emoji: '🏛️', titulo: 'Personajes de la historia', texto: 'El Grinch ha borrado los nombres del mural de la historia. Acertad 5 preguntas sobre personajes históricos (como en ¿Quién es quién?).', tipo: 'PREGUNTAS', materia: 'HISTORIA', tema: 'MIX', aciertos: 5, letra: 6,
        sorpresa: { emoji: '⌛', titulo: '¡Un reloj de arena mágico!', texto: 'Le dais la vuelta y… ¡ganáis un minuto más!', efecto: 'tiempo' } },
    { aula: 'a002', emoji: '🧩', titulo: 'El enigma de los regalos', texto: 'Los regalos están mezclados: colocad cada cosa en su casilla (como en Enigmic).', tipo: 'JUEGO', juego: 'ENIGMIC', cfg: { N: 3, nivel: 'FACIL' }, letra: 10,
        sorpresa: { emoji: '🎅', titulo: 'Una nota de Papá Noel', texto: '«Este año habéis sido muy buenos… casi siempre. ¡Seguid así!»' } },
];
export const AULAS_ESCAPE = RETOS.map(r => r.aula);
export const retoDeAula = id => RETOS.find(r => r.aula === id) || null;
export const letraDe = (r, palabra = PALABRA) => palabra[r.letra];

// ── Personalización del profesor (frase y sorpresas; los retos no cambian) ──────
/** Deja solo letras (A-Z y Ñ, sin tildes) y espacios simples. Devuelve { frase, palabra }. */
export function normalizarFrase(texto) {
    const frase = String(texto || '').toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\u0001/g, 'Ñ').replace(/[^A-ZÑ ]/g, ' ').replace(/\s+/g, ' ').trim();
    return { frase, palabra: frase.replace(/ /g, '') };
}
/** Configuración del escape con lo que haya guardado el profesor (o lo de por defecto). */
export function configEscape(guardada) {
    const { frase, palabra } = normalizarFrase(guardada?.frase);
    const ok = palabra.length === PALABRA.length;
    const sorpresas = Object.fromEntries(RETOS.map(r => {
        const g = guardada?.sorpresas?.[r.aula];
        return [r.aula, g && (g.titulo || g.texto) ? { emoji: g.emoji || '🎁', titulo: g.titulo || '', texto: g.texto || '', efecto: g.tiempo ? 'tiempo' : undefined } : r.sorpresa];
    }));
    return { frase: ok ? frase : FRASE, palabra: ok ? palabra : PALABRA, sorpresas, propia: !!guardada };
}

// ── Provincias de España y su comunidad autónoma ─────────────────────────────
const CCAA = {
    'Andalucía': ['Almería', 'Cádiz', 'Córdoba', 'Granada', 'Huelva', 'Jaén', 'Málaga', 'Sevilla'],
    'Aragón': ['Huesca', 'Teruel', 'Zaragoza'],
    'Asturias': ['Asturias'],
    'Islas Baleares': ['Islas Baleares'],
    'Canarias': ['Las Palmas', 'Santa Cruz de Tenerife'],
    'Cantabria': ['Cantabria'],
    'Castilla y León': ['Ávila', 'Burgos', 'León', 'Palencia', 'Salamanca', 'Segovia', 'Soria', 'Valladolid', 'Zamora'],
    'Castilla-La Mancha': ['Albacete', 'Ciudad Real', 'Cuenca', 'Guadalajara', 'Toledo'],
    'Cataluña': ['Barcelona', 'Girona', 'Lleida', 'Tarragona'],
    'Comunidad Valenciana': ['Alicante', 'Castellón', 'Valencia'],
    'Extremadura': ['Badajoz', 'Cáceres'],
    'Galicia': ['A Coruña', 'Lugo', 'Ourense', 'Pontevedra'],
    'La Rioja': ['La Rioja'],
    'Comunidad de Madrid': ['Madrid'],
    'Región de Murcia': ['Murcia'],
    'Navarra': ['Navarra'],
    'País Vasco': ['Álava', 'Gipuzkoa', 'Bizkaia'],
};
// las uniprovinciales se preguntan poco (la respuesta sale en la pregunta)
const PROVINCIAS = Object.entries(CCAA).flatMap(([cc, ps]) => ps.filter(p => !cc.includes(p) && p !== cc).map(p => ({ p, cc })));
function preguntaProvincia() {
    const { p, cc } = pick(PROVINCIAS);
    if (Math.random() < 0.7) {
        const otras = barajar(Object.keys(CCAA).filter(c => c !== cc)).slice(0, 3), opciones = barajar([cc, ...otras]);
        return { texto: `¿De qué comunidad autónoma es la provincia de ${p}?`, opciones, correcta: opciones.indexOf(cc) };
    }
    // al revés: ¿cuál de estas provincias es de…?
    const otras = barajar(PROVINCIAS.filter(x => x.cc !== cc)).slice(0, 3).map(x => x.p), opciones = barajar([p, ...otras]);
    return { texto: `¿Cuál de estas provincias es de ${cc}?`, opciones, correcta: opciones.indexOf(p) };
}

/** Pregunta de un reto de tipo PREGUNTAS. */
export function preguntaDeReto(r) {
    if (r.materia === 'PROVINCIAS') return preguntaProvincia();
    return generarPregunta(r.materia, 'ESO', r.tema || 'MIX');
}

// ── Batalla final ─────────────────────────────────────────────────────────────
/** Six Seven: cálculo mental con el 67 (como en el juego). */
export function preguntaSixSeven() {
    const t = Math.floor(Math.random() * 5);
    let texto, sol;
    if (t === 0) { const a = 10 + Math.floor(Math.random() * 50); texto = `${a} + ? = 67`; sol = 67 - a; }
    else if (t === 1) { const a = 67 + 3 + Math.floor(Math.random() * 60); texto = `${a} − ? = 67`; sol = a - 67; }
    else if (t === 2) { const a = 2 + Math.floor(Math.random() * 8); texto = `6 × ${a} + 7 = ?`; sol = 6 * a + 7; }
    else if (t === 3) { const a = 2 + Math.floor(Math.random() * 8); texto = `7 × ${a} − 6 = ?`; sol = 7 * a - 6; }
    else { const a = 1 + Math.floor(Math.random() * 9); texto = `67 + 6 × ${a} = ?`; sol = 67 + 6 * a; }
    const opciones = new Set([sol]);
    while (opciones.size < 4) { const d = [1, 2, 6, 7, 10, -1, -6, -7, -10][Math.floor(Math.random() * 9)]; if (sol + d > 0) opciones.add(sol + d); }
    const lista = barajar([...opciones]).map(String);
    return { texto, opciones: lista, correcta: lista.indexOf(String(sol)), segundos: 12 };
}
