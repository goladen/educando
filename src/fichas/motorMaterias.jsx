import { crearFuente } from './fuenteTexto';
import { crearMotorMultitema, conTema } from './motorMultitema';
import { BIOLOGIA } from './fuentes/biologia';
import { GEOGRAFIA } from './fuentes/geografia';
import { SINTAXIS } from './fuentes/sintaxis';
import { ORTOGRAFIA, MORFOLOGIA, LEXICO } from './fuentes/lengua';
import { MUSICA } from './fuentes/musica';
import { TIEMPOS, IRREGULARES, INGLES_BANCO } from './fuentes/ingles';
import { CONJUGAISON, VOCABULAIRE_FR, SYNTAXE_FR, FRANCES_BANCO } from './fuentes/frances';
import { IMPERIOS, PERSONAJES } from './fuentes/historia';

// ─────────────────────────────────────────────────────────────────────────────
//  Motores de fichas de MATERIAS: Biología, Geografía, Lengua (sintaxis,
//  ortografía, morfología, léxico) y Música. Mismo centro de fichas que Math
//  World (catálogo, filtros, galería, PDF, pizarra, enlace público), cada uno
//  con su colección. La materia de Lengua conserva la clave 'sintaxis' (y la
//  colección fichas_sintaxis) para que sigan valiendo los enlaces ya creados.
//  Rutas públicas: /fichas/biologia · /fichas/geografia · /fichas/lengua (= /fichas/sintaxis) · /fichas/musica · /fichas/ingles · /fichas/frances · /fichas/historia
// ─────────────────────────────────────────────────────────────────────────────

// [id, título, etapa, cursos, descripción, [[tipo, nivel, n] | [fuente, tipo, nivel, n]…]]
// (sin fuente explícita se usa la principal de la materia). Un texto al final es la categoría (catProb).
const catalogo = (fuente, items) => items.map(([id, titulo, etapa, cursos, desc, ejs]) => {
    const ejercicios = ejs.map(e0 => {
        const cat = typeof e0[e0.length - 1] === 'string' && e0.length > 3 && typeof e0[e0.length - 2] === 'number' ? e0[e0.length - 1] : null;
        const e = cat ? e0.slice(0, -1) : e0;
        const ej = e.length === 4 ? { fuente: e[0], tipo: e[1], nivel: e[2], n: e[3] } : { fuente, tipo: e[0], nivel: e[1], n: e[2] };
        return cat ? { ...ej, catProb: cat } : ej;
    });
    return { id, titulo, etapa, cursos, desc, temas: [...new Set(ejercicios.map(e => e.fuente))], ejercicios };
});

const P = ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º'];

export const MATERIAS_FICHAS = {
    biologia: {
        fuente: BIOLOGIA,
        opts: { coleccion: 'fichas_biologia', ruta: '/fichas/biologia', nombre: 'Fichas de Biología', tituloFicha: 'Ficha de Biología', emoji: '🔬', volver: 'Biología' },
        catalogo: [
            ['bio-p-animales', 'Los animales', 'primaria', ['2.º', '3.º', '4.º'], 'Vertebrados e invertebrados, grupos y alimentación', [['vertebradoInvertebrado', 1, 6], ['clasificarAnimales', 1, 9], ['alimentacion', 1, 6]]],
            ['bio-p-cuerpo', 'El cuerpo humano', 'primaria', ['4.º', '5.º', '6.º'], 'Órganos, huesos y músculos con fotos', [['anatomiaFoto', 1, 6], ['organoHuesoMusculo', 1, 9], ['aparatos', 1, 4]]],
            ['bio-p-aparatos', 'Aparatos y sistemas', 'primaria', ['5.º', '6.º'], 'Funciones de los aparatos y a qué sistema pertenece cada órgano', [['aparatos', 1, 6], ['anatomiaSistema', 1, 6]]],
            ['bio-e-celula', 'La célula', 'eso', ['1.º', '3.º'], 'Orgánulos y sus funciones', [['celula', 1, 8]]],
            ['bio-e-clasificacion', 'Clasificación de los seres vivos', 'eso', ['1.º'], 'Grupos de vertebrados e invertebrados', [['clasificarAnimales', 2, 12], ['vertebradoInvertebrado', 1, 6]]],
            ['bio-e-anatomia', 'Anatomía humana', 'eso', ['3.º'], 'Identificar órganos, huesos y músculos, definiciones y sistemas', [['anatomiaFoto', 2, 6], ['anatomiaDefinicion', 2, 4], ['anatomiaSistema', 2, 6]]],
            ['bio-p-alimentacion', 'Cómo se alimentan los animales', 'primaria', ['2.º', '3.º'], 'Herbívoros, carnívoros y omnívoros; vertebrados o invertebrados', [['alimentacion', 1, 9], ['vertebradoInvertebrado', 1, 6]]],
            ['bio-e-sistemas', 'Aparatos y sistemas del cuerpo', 'eso', ['3.º'], 'Funciones de los aparatos y órganos de cada sistema', [['aparatos', 2, 6], ['anatomiaSistema', 2, 8], ['anatomiaDefinicion', 2, 3]]],
            ['bio-e-repaso', 'Repaso: anatomía avanzada', 'eso', ['3.º', '4.º'], 'Todo el dataset de anatomía, también nivel experto', [['anatomiaFoto', 3, 9], ['anatomiaDefinicion', 3, 4]]],
        ],
    },
    geografia: {
        fuente: GEOGRAFIA,
        opts: { coleccion: 'fichas_geografia', ruta: '/fichas/geografia', nombre: 'Fichas de Geografía', tituloFicha: 'Ficha de Geografía', emoji: '🌍', volver: 'Geografía' },
        catalogo: [
            ['geo-p-espana', 'España: comunidades y provincias', 'primaria', ['5.º', '6.º'], 'Comunidades autónomas, capitales y provincias', [['ccaaCapitales', 1, 8], ['provincias', 1, 8]]],
            ['geo-p-rios', 'Ríos y montañas de España', 'primaria', ['5.º', '6.º'], 'Ríos y cordilleras de España y sus vertientes', [['relieve', 1, 6], ['vertientes', 1, 6]]],
            ['geo-p-continentes', 'Los continentes', 'primaria', ['3.º', '4.º', '5.º'], 'Cada país en su continente', [['continentes', 1, 12]]],
            ['geo-p-europa', 'Países y capitales de Europa', 'primaria', ['6.º'], 'Capitales y banderas de Europa', [['capitales', 1, 10], ['banderas', 1, 6]]],
            ['geo-e-europa', 'Europa: países, capitales y relieve', 'eso', ['1.º', '3.º'], 'Capitales, banderas, ríos y cordilleras de Europa', [['capitales', 1, 8], ['paisDeCapital', 1, 6], ['relieve', 2, 6]]],
            ['geo-e-mundo', 'El mundo: capitales y banderas', 'eso', ['1.º', '2.º', '3.º'], 'Países de todos los continentes', [['capitales', 3, 10], ['banderas', 3, 9], ['continentes', 1, 9]]],
            ['geo-e-relieve', 'Relieve del mundo', 'eso', ['1.º'], 'Grandes ríos y cordilleras de todos los continentes', [['relieve', 3, 10]]],
            ['geo-e-capitales', '¿De qué país es la capital?', 'eso', ['1.º', '2.º'], 'Capitales del mundo en los dos sentidos', [['capitales', 2, 8], ['paisDeCapital', 2, 8]]],
            ['geo-e-espana', 'Geografía de España', 'eso', ['3.º'], 'Comunidades, provincias, ríos y vertientes', [['ccaaCapitales', 1, 6], ['provincias', 1, 8], ['vertientes', 1, 6], ['relieve', 1, 6]]],
        ],
    },
    sintaxis: {
        fuente: SINTAXIS,
        otrasFuentes: [ORTOGRAFIA, MORFOLOGIA, LEXICO],
        opts: { coleccion: 'fichas_sintaxis', ruta: '/fichas/lengua', nombre: 'Fichas de Lengua', tituloFicha: 'Ficha de Lengua', emoji: '📖', volver: 'Lengua' },
        catalogo: [
            // Ortografía
            ['len-p-acentuacion', 'Agudas, llanas y esdrújulas', 'primaria', ['4.º', '5.º', '6.º'], 'Clasificar palabras, sílaba tónica y tilde', [['ortografia', 'acento', 1, 8], ['ortografia', 'tonica', 1, 6], ['ortografia', 'tilde', 1, 6]]],
            ['len-p-letras', 'Letras dudosas', 'primaria', ['3.º', '4.º', '5.º', '6.º'], 'b/v, g/j, h y ll/y', [['ortografia', 'letras', 1, 15]]],
            ['len-e-ortografia', 'Ortografía', 'eso', ['1.º', '2.º'], 'Acentuación y todas las letras dudosas', [['ortografia', 'acento', 2, 6], ['ortografia', 'tilde', 2, 6], ['ortografia', 'letras', 2, 12]]],
            // Morfología
            ['len-p-clases', 'Clases de palabras', 'primaria', ['3.º', '4.º', '5.º', '6.º'], 'Sustantivos, verbos, adjetivos y determinantes', [['morfologia', 'cazar', 1, 5], ['morfologia', 'clase', 1, 6]]],
            ['len-e-morfologia', 'Las clases de palabras', 'eso', ['1.º', '2.º'], 'Las ocho clases de palabras y sus tipos', [['morfologia', 'clase', 2, 8], ['morfologia', 'cazar', 2, 4], ['morfologia', 'tiposPalabra', 1, 6]]],
            // Léxico
            ['len-p-lexico', 'Sinónimos y antónimos', 'primaria', ['2.º', '3.º', '4.º', '5.º', '6.º'], 'Sinónimos, antónimos y campos semánticos', [['lexico', 'sinonimos', 1, 6], ['lexico', 'antonimos', 1, 6], ['lexico', 'emparejarSin', 1, 1], ['lexico', 'campos', 1, 4]]],
            ['len-p-unir', 'Une sinónimos y antónimos', 'primaria', ['2.º', '3.º', '4.º'], 'Unir con flechas y escribir el contrario', [['lexico', 'emparejarSin', 1, 1], ['lexico', 'emparejarAnt', 1, 1], ['lexico', 'antonimos', 1, 6]]],
            ['len-e-lexico', 'Semántica y léxico', 'eso', ['1.º', '2.º', '3.º'], 'Sinónimos, antónimos, familias de palabras, refranes y frases hechas', [['lexico', 'sinonimos', 2, 4], ['lexico', 'antonimos', 2, 4], ['lexico', 'familias', 1, 4], ['lexico', 'refranes', 1, 4]]],
            // Sintaxis
            ['sin-p-sujeto', 'Sujeto y predicado', 'primaria', ['4.º', '5.º', '6.º'], 'Separar sujeto y predicado en oraciones sencillas', [['sujetoPredicado', 1, 8]]],
            ['sin-p-funciones', 'Primeros complementos', 'primaria', ['5.º', '6.º'], 'Complemento directo y circunstancial', [['buscarComplemento', 1, 6], ['funcion', 1, 6]]],
            ['sin-e-analisis', 'Análisis de la oración simple', 'eso', ['1.º', '2.º'], 'Análisis completo de oraciones simples', [['sujetoPredicado', 2, 4], ['analisis', 2, 6]]],
            ['sin-e-complementos', 'Los complementos del verbo', 'eso', ['2.º', '3.º'], 'CD, CI, CC, atributo, régimen, predicativo y agente', [['buscarComplemento', 2, 8], ['funcion', 2, 8]]],
            ['sin-b-analisis', 'Análisis sintáctico (Bachillerato)', 'bach', ['1.º', '2.º'], 'Oraciones de nivel de Bachillerato', [['analisis', 3, 8], ['funcion', 3, 6]]],
        ],
    },
    musica: {
        fuente: MUSICA,
        opts: { coleccion: 'fichas_musica', ruta: '/fichas/musica', nombre: 'Fichas de Música', tituloFicha: 'Ficha de Música', emoji: '🎵', volver: 'Música' },
        catalogo: [
            ['mus-p-notas', 'Las notas en el pentagrama', 'primaria', P.slice(1, 4), 'Leer notas en clave de sol', [['leerNotas', 1, 12]]],
            ['mus-p-figuras', 'Figuras musicales', 'primaria', ['3.º', '4.º', '5.º'], 'Duración de las figuras y sumas', [['duracion', 1, 6], ['sumaFiguras', 1, 6]]],
            ['mus-p-instrumentos', 'Familias de instrumentos', 'primaria', ['4.º', '5.º', '6.º'], 'Cuerda, viento y percusión', [['instrumentos', 1, 10]]],
            ['mus-e-lenguaje', 'Lenguaje musical', 'eso', ['1.º', '2.º'], 'Notas, figuras con puntillo, compases e intervalos', [['leerNotas', 3, 9], ['sumaFiguras', 2, 4], ['compas', 1, 4], ['intervalos', 1, 6]]],
            ['mus-e-terminos', 'Dinámica y tempo', 'eso', ['1.º', '2.º', '3.º'], 'Términos de intensidad y velocidad', [['terminos', 1, 10]]],
            ['mus-e-repaso', 'Repaso de teoría musical', 'eso', ['2.º', '3.º'], 'Un poco de todo', [['leerNotas', 2, 6], ['compas', 1, 3], ['intervalos', 1, 4], ['instrumentos', 1, 4], ['terminos', 1, 4]]],
        ],
    },
    // Inglés: tiempos verbales (conjugador propio), irregular verbs (BibliotecaIrregularVerbs) y banco de ESO
    ingles: {
        fuente: TIEMPOS,
        otrasFuentes: [IRREGULARES, INGLES_BANCO],
        opts: { coleccion: 'fichas_ingles', ruta: '/fichas/ingles', nombre: 'Fichas de Inglés', tituloFicha: 'English worksheet', emoji: '🇬🇧', volver: 'Idiomas' },
        catalogo: [
            ['ing-p-presente', 'Present simple and continuous', 'primaria', ['5.º', '6.º'], 'Completar frases, -s / -ing y expresiones de tiempo', [['conjugar', 1, 8], ['formas', 1, 9], ['expresiones', 1, 6]]],
            ['ing-p-irregulares', 'My first irregular verbs', 'primaria', ['5.º', '6.º'], 'Los 10 verbos irregulares más usados', [['irregulares', 'tabla', 1, 8], ['irregulares', 'traducir', 1, 9]]],
            ['ing-e1-tiempos', 'Present and past tenses', 'eso', ['1.º', '2.º'], 'Presente y pasado simple y continuo: completar, negativas y preguntas', [['conjugar', 2, 8], ['negativa', 2, 4], ['pregunta', 2, 4], ['identificar', 2, 4]]],
            ['ing-e-irregulares', 'Irregular verbs', 'eso', ['1.º', '2.º', '3.º'], 'Tabla, pasado y participio', [['irregulares', 'tabla', 2, 12], ['irregulares', 'pasado', 2, 6], ['irregulares', 'participio', 2, 6]]],
            ['ing-e-regular', 'Regular or irregular?', 'eso', ['1.º', '2.º'], 'Distinguir verbos regulares e irregulares y escribir el pasado', [['irregulares', 'regular', 1, 8], ['irregulares', 'pasado', 1, 6]]],
            ['ing-e-preguntas', 'Questions and negatives', 'eso', ['1.º', '2.º', '3.º'], 'Hacer preguntas y negativas en todos los tiempos', [['pregunta', 2, 6], ['negativa', 2, 6]]],
            ['ing-e-futuro', 'Future and present perfect', 'eso', ['3.º', '4.º'], 'will, going to y present perfect: completar e identificar', [['conjugar', 3, 8], ['identificar', 3, 6], ['expresiones', 3, 4]]],
            ['ing-e-irregulares-todos', 'All the irregular verbs', 'eso', ['3.º', '4.º'], 'Todos los verbos de la lista, con una forma dada al azar', [['irregulares', 'tabla', 3, 20]]],
            ['ing-e-todos', 'All tenses review', 'eso', ['2.º', '3.º', '4.º'], 'Todos los tiempos: tablas, completar, identificar y expresiones', [['tabla', 3, 4], ['conjugar', 3, 8], ['identificar', 3, 4], ['expresiones', 3, 6]]],
        ],
    },
    // Francés: conjugador propio, vocabulario del Bingo, sintaxis (BibliotecaFrances) y banco Primaria/ESO
    frances: {
        fuente: CONJUGAISON,
        otrasFuentes: [VOCABULAIRE_FR, SYNTAXE_FR, FRANCES_BANCO],
        opts: { coleccion: 'fichas_frances', ruta: '/fichas/frances', nombre: 'Fichas de Francés', tituloFicha: 'Fiche de français', emoji: '🇫🇷', volver: 'Idiomas' },
        catalogo: [
            ['fr-p-vocab', 'Mon premier vocabulaire', 'primaria', ['3.º', '4.º', '5.º'], 'Palabras con dibujo, le / la y números hasta 20', [['vocabulaireFr', 'mot', 1, 9], ['vocabulaireFr', 'article', 1, 8], ['vocabulaireFr', 'nombres', 1, 6]]],
            ['fr-p-etre-avoir', 'Être, avoir et les verbes en -er', 'primaria', ['5.º', '6.º'], 'Presente de los verbos básicos', [['conjuguer', 1, 8], ['tableau', 1, 2]]],
            ['fr-e1-present', 'Le présent et la négation', 'eso', ['1.º', '2.º'], 'Presente, futur proche y ne … pas', [['conjuguer', 2, 8], ['tableau', 2, 2], ['negation', 2, 4]]],
            ['fr-e-passe', 'Le passé composé', 'eso', ['2.º', '3.º'], 'Participio, auxiliar y frases en pasado', [['participe', 1, 9], ['conjuguer', 2, 6], ['temps', 2, 4]]],
            ['fr-e-temps', 'Tous les temps', 'eso', ['3.º', '4.º'], 'Présent, passé composé, imparfait, futur', [['tableau', 3, 4], ['conjuguer', 3, 8], ['temps', 3, 4], ['negation', 3, 3]]],
            ['fr-e-nombres', 'Les nombres jusqu’à 100', 'eso', ['1.º', '2.º'], 'En letras y en cifras', [['vocabulaireFr', 'nombres', 3, 8], ['vocabulaireFr', 'chiffres', 3, 6]]],
            ['fr-p-traduis', 'Le vocabulaire en images', 'primaria', ['4.º', '5.º', '6.º'], 'Escribir la palabra con su artículo y traducir del inglés', [['vocabulaireFr', 'mot', 1, 9], ['vocabulaireFr', 'anglais', 1, 9]]],
            ['fr-e-participe', 'Les participes passés', 'eso', ['2.º', '3.º', '4.º'], 'Participios regulares e irregulares', [['participe', 2, 12]]],
            ['fr-e-ordonner', 'Remets les phrases dans l’ordre', 'eso', ['1.º', '2.º'], 'Ordenar palabras y completar frases', [['francesBanco', 'ordonner', 1, 6, 'e1'], ['francesBanco', 'trou', 1, 6, 'e2']]],
            ['fr-e-syntaxe', 'Syntaxe de la phrase', 'eso', ['3.º', '4.º'], 'Sujet, verbe, COD, COI y attribut', [['syntaxeFr', 'fonction', 2, 6], ['syntaxeFr', 'analyse', 2, 3]]],
        ],
    },
    // Historia: imperios (juego Imperios) y personajes (¿Quién es quién? histórico)
    historia: {
        fuente: IMPERIOS,
        otrasFuentes: [PERSONAJES],
        opts: { coleccion: 'fichas_historia', ruta: '/fichas/historia', nombre: 'Fichas de Historia', tituloFicha: 'Ficha de Historia', emoji: '🏛️', volver: 'Geografía e Historia' },
        catalogo: [
            ['his-p-civilizaciones', 'Grandes civilizaciones', 'primaria', ['5.º', '6.º'], 'Egipto, Grecia, Roma, mayas, aztecas e incas', [['test', 1, 6], ['paises', 1, 4], ['cronologia', 1, 2]]],
            ['his-p-personajes', '¿Quién soy?', 'primaria', ['5.º', '6.º'], 'Personajes famosos con pistas y opciones', [['personajes', 'quien', 1, 6], ['personajes', 'siglo', 1, 6]]],
            ['his-e-imperios', 'Los grandes imperios', 'eso', ['1.º', '2.º'], 'Fechas, religión, auge y caída; ordenar en el tiempo', [['test', 2, 8], ['cronologia', 2, 2], ['cualPrimero', 2, 4]]],
            ['his-e-personajes', 'Personajes de la historia', 'eso', ['2.º', '3.º', '4.º'], '¿Quién soy?, línea del tiempo, oficios y siglos', [['personajes', 'quien', 2, 4], ['personajes', 'linea', 2, 2], ['personajes', 'oficio', 2, 4], ['personajes', 'siglo', 2, 4]]],
            ['his-p-cientificos', 'Científicos e inventores', 'primaria', ['5.º', '6.º'], 'Quiénes fueron y qué descubrieron', [['personajes', 'quien', 1, 5, 'cientifico'], ['personajes', 'datos', 1, 5, 'cientifico']]],
            ['his-e-arte', 'Grandes artistas', 'eso', ['2.º', '3.º', '4.º'], 'Pintores, escritores y músicos: pistas, datos y línea del tiempo', [['personajes', 'quien', 2, 5, 'artista'], ['personajes', 'datos', 2, 5, 'artista'], ['personajes', 'linea', 2, 2, 'artista']]],
            ['his-e-lideres', 'Reyes, reinas y líderes', 'eso', ['2.º', '3.º', '4.º'], 'Mandatarios de la historia: quién fue, cuándo y qué hizo', [['personajes', 'quien', 2, 5, 'mandatario'], ['personajes', 'siglo', 2, 4, 'mandatario'], ['personajes', 'datos', 2, 4, 'mandatario']]],
            ['his-e-auge-caida', 'Auge y caída de los imperios', 'eso', ['2.º', '4.º'], 'Cómo crecieron y por qué cayeron los grandes imperios', [['test', 2, 5, 'crecimiento'], ['test', 2, 5, 'caida'], ['cualPrimero', 2, 3]]],
            ['his-e-religiones', 'Religiones y culturas', 'eso', ['1.º', '2.º'], 'Creencias y rasgos de cada civilización', [['test', 2, 5, 'religion'], ['test', 2, 5, 'caracteristicas']]],
            ['his-b-repaso', 'Repaso de historia universal', 'bach', ['1.º', '2.º'], 'Imperios y personajes, sin opciones', [['test', 3, 6], ['cronologia', 3, 2], ['personajes', 'quien', 3, 4], ['personajes', 'linea', 3, 2]]],
        ],
    },
};

const MOTORES = {};
// Motor de fichas de una materia (con un tema preseleccionado opcional)
export const motorMateria = (materia) => {
    const m = MATERIAS_FICHAS[materia];
    if (!m) return null;
    if (!MOTORES[materia]) {
        const fuente = crearFuente(m.fuente);
        const fuentes = { [fuente.id]: fuente };
        (m.otrasFuentes || []).forEach(def => { fuentes[def.id] = crearFuente(def); });
        MOTORES[materia] = conTema(crearMotorMultitema(fuentes, { ...m.opts, catalogo: catalogo(fuente.id, m.catalogo) }), fuente.id);
        MOTORES[materia].volver = m.opts.volver;
        MOTORES[materia].temaInicial = null; // en el centro se ven todos los temas
    }
    return MOTORES[materia];
};
