// Lecciones para la clase 3D: la web NO llama a ninguna IA. Genera un prompt, el profe lo pega en su
// propia IA (ChatGPT, Gemini, Copilot…) y pega aquí la respuesta (JSON). Cada paso de la lección =
// una diapositiva en la pantalla digital + lo que se escribe en la pizarra de tiza + las notas del profe.

export const TEMAS_DIAPO = ['azul', 'verde', 'naranja', 'morado', 'oscuro', 'claro'];
export const DISENOS_DIAPO = ['portada', 'puntos', 'dos_columnas', 'emoji', 'proceso', 'dato', 'cita', 'pregunta', 'actividad'];
export const CURSOS = ['Infantil', '1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria',
    '1º ESO', '2º ESO', '3º ESO', '4º ESO', 'Bachillerato', 'FP', 'Adultos'];

export function construirPromptLeccion({ tema, curso = '', pasos = 8, pregunta = true, actividad = true, extra = '', idioma = 'español' }) {
    return `Actúa como un profesor/a experto/a que prepara una clase muy visual y amena.

TEMA DE LA CLASE: "${tema || '[escribe aquí el tema]'}"
${curso ? `CURSO: ${curso}\n` : ''}IDIOMA: ${idioma}
NÚMERO DE PASOS: ${pasos}
${extra ? `INDICACIONES DEL PROFESOR: ${extra}\n` : ''}
La clase se da en un aula con una PANTALLA DIGITAL (diapositivas) y una PIZARRA DE TIZA. Cada paso tiene:
- "diapositiva": lo que se proyecta.
- "pizarra": lo que el profesor escribe a mano con tiza en ese momento (esquemas, ejemplos resueltos, palabras clave, operaciones). Sin emojis.
- "notas": lo que el profesor dice en voz alta en ese paso (2 a 4 frases, cercanas y claras).

Devuelve SOLO un objeto JSON válido (sin texto antes ni después y sin bloques de código), con esta forma:
{
  "titulo": "Título de la clase",
  "tema": "azul" | "verde" | "naranja" | "morado" | "oscuro" | "claro",
  "pasos": [
    {
      "diapositiva": { "diseno": "portada", "titulo": "…", "subtitulo": "…", "emoji": "🔬" },
      "pizarra": { "titulo": "…", "lineas": ["…", "…"] },
      "notas": "…"
    }
  ]
}

DISEÑOS DE DIAPOSITIVA (campo "diseno") y los campos de cada uno:
- "portada": titulo, subtitulo, emoji
- "puntos": titulo, puntos (lista de 2 a 5 frases cortas), emoji
- "dos_columnas": titulo, izquierda { "titulo", "puntos": [...] }, derecha { "titulo", "puntos": [...] }  (para comparar)
- "emoji": titulo, emoji (1 a 3 emojis que ilustren la idea), texto (1 o 2 frases)
- "proceso": titulo, pasos (lista de 2 a 5 pasos en orden, máx. 6 palabras cada uno)
- "dato": cifra (ej. "70 %", "1492", "3/4"), texto (qué significa), emoji
- "cita": texto, autor
- "pregunta": pregunta, opciones (2 a 4), correcta (posición de la buena, empezando en 0), explicacion (1 frase)
- "actividad": titulo, instrucciones (2 a 4 pasos), minutos (número), agrupamiento ("individual" | "parejas" | "grupos")

REGLAS:
1. El primer paso es "portada". Varía los diseños; no repitas el mismo dos veces seguidas.
2. Textos de la diapositiva MUY cortos (máx. 12 palabras por punto). Lo largo va en "notas".
3. Pizarra: máx. 7 líneas de unos 40 caracteres. Rodea con *asteriscos* lo que quieras en tiza amarilla (lo importante). Si en un paso no se escribe nada, pon "pizarra": null.
${pregunta ? '4. Incluye al menos una "pregunta" para comprobar que se ha entendido.\n' : ''}${actividad ? `${pregunta ? 5 : 4}. Incluye una "actividad" práctica o dinámica para hacer en clase, con su tiempo.\n` : ''}Usa el nivel de vocabulario adecuado al curso. Comprueba que los datos sean correctos.`;
}

// ── Leer la respuesta de la IA ───────────────────────────────────────────────
const txt = (v, max = 200) => (v == null ? '' : String(v).replace(/\s+/g, ' ').trim().slice(0, max));
const lista = (v, max = 6, largo = 140) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\n|;|•/) : [])
    .map(x => txt(typeof x === 'object' && x ? (x.texto || x.text || x.titulo || '') : x, largo)).filter(Boolean).slice(0, max);

/** Saca el JSON aunque venga con ```json, texto alrededor, comas sobrantes o comillas tipográficas. */
export function extraerJSON(texto) {
    let t = String(texto || '').trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '');
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('No encuentro el JSON en la respuesta. Copia la respuesta completa de tu IA.');
    t = t.slice(a, b + 1);
    const intentos = [t, t.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')];
    for (const x of intentos) { try { return JSON.parse(x); } catch { /* siguiente */ } }
    throw new Error('La respuesta no es un JSON válido. Pide a tu IA: «devuélvelo solo como JSON válido» y vuelve a pegarlo.');
}

function diapositiva(d = {}) {
    let diseno = txt(d.diseno || d.diseño || d.tipo || d.layout, 30).toLowerCase().replace(/\s+/g, '_');
    if (!DISENOS_DIAPO.includes(diseno)) { // diseño desconocido: se deduce por los campos
        diseno = d.opciones ? 'pregunta' : d.instrucciones ? 'actividad' : d.izquierda ? 'dos_columnas' : d.cifra ? 'dato'
            : d.autor ? 'cita' : d.pasos ? 'proceso' : d.puntos ? 'puntos' : d.texto && d.emoji ? 'emoji' : 'puntos';
    }
    const col = c => ({ titulo: txt(c?.titulo, 60), puntos: lista(c?.puntos, 5, 90) });
    const o = { diseno, titulo: txt(d.titulo, 110), emoji: txt(d.emoji, 16) };
    if (diseno === 'portada') o.subtitulo = txt(d.subtitulo, 140);
    if (diseno === 'puntos') o.puntos = lista(d.puntos, 5);
    if (diseno === 'dos_columnas') { o.izquierda = col(d.izquierda); o.derecha = col(d.derecha); }
    if (diseno === 'emoji' || diseno === 'dato' || diseno === 'cita') o.texto = txt(d.texto, 240);
    if (diseno === 'proceso') o.pasos = lista(d.pasos, 5, 70);
    if (diseno === 'dato') o.cifra = txt(d.cifra, 14);
    if (diseno === 'cita') o.autor = txt(d.autor, 60);
    if (diseno === 'pregunta') {
        o.pregunta = txt(d.pregunta || d.titulo, 200); o.opciones = lista(d.opciones, 4, 90);
        const c = Number(d.correcta); o.correcta = Number.isInteger(c) && c >= 0 && c < o.opciones.length ? c : 0;
        o.explicacion = txt(d.explicacion, 200);
        if (o.opciones.length < 2) { o.diseno = 'puntos'; o.titulo = o.pregunta; o.puntos = o.opciones; }
    }
    if (diseno === 'actividad') {
        o.instrucciones = lista(d.instrucciones, 4, 110);
        o.minutos = Math.max(1, Math.min(60, Math.round(Number(d.minutos)) || 5));
        o.agrupamiento = ['individual', 'parejas', 'grupos'].includes(d.agrupamiento) ? d.agrupamiento : 'individual';
    }
    return o;
}
function pizarra(p) {
    if (!p) return null;
    if (typeof p === 'string' || Array.isArray(p)) p = { lineas: p };
    const lineas = (Array.isArray(p.lineas) ? p.lineas : String(p.lineas || p.texto || '').split('\n')).map(l => txt(l, 90)).slice(0, 10);
    const titulo = txt(p.titulo, 60);
    return titulo || lineas.some(Boolean) ? { titulo, lineas } : null;
}

/** Respuesta de la IA (texto) → lección lista para usar. Lanza Error con un mensaje para el profe. */
export function parsearLeccion(texto) {
    const j = typeof texto === 'string' ? extraerJSON(texto) : texto;
    const crudos = j.pasos || j.diapositivas || j.slides || [];
    if (!Array.isArray(crudos) || !crudos.length) throw new Error('La respuesta no trae «pasos». Asegúrate de copiar el prompt entero en tu IA.');
    const pasos = crudos.slice(0, 30).map(p => ({
        diapositiva: diapositiva(p.diapositiva || p.slide || p),
        pizarra: pizarra(p.pizarra),
        notas: txt(p.notas || p.notes, 900),
    }));
    return {
        titulo: txt(j.titulo, 110) || pasos[0].diapositiva.titulo || 'Mi lección',
        tema: TEMAS_DIAPO.includes(j.tema) ? j.tema : 'azul',
        pasos,
    };
}

/** Una lección corta para ver cómo queda sin usar ninguna IA. */
export const LECCION_EJEMPLO = parsearLeccion({
    titulo: 'Las fracciones', tema: 'azul',
    pasos: [
        { diapositiva: { diseno: 'portada', titulo: 'Las fracciones', subtitulo: 'Partes de un todo', emoji: '🍕' }, pizarra: { titulo: 'Las fracciones', lineas: ['Hoy vamos a aprender:', '- Qué es una fracción', '- Sus partes', '- Cómo compararlas'] }, notas: 'Hoy empezamos un tema muy útil: las fracciones. Las usamos más de lo que creemos, por ejemplo al repartir una pizza.' },
        { diapositiva: { diseno: 'emoji', titulo: '¿Qué es una fracción?', emoji: '🍕🍕', texto: 'Una fracción indica en cuántas partes iguales dividimos algo y cuántas cogemos.' }, pizarra: { titulo: 'Fracción', lineas: ['Partes que *cojo*', '-----------------', 'Partes *iguales* en total'] }, notas: 'Si partimos una pizza en 8 trozos iguales y nos comemos 3, nos hemos comido tres octavos.' },
        { diapositiva: { diseno: 'dos_columnas', titulo: 'Las partes de una fracción', izquierda: { titulo: 'Numerador', puntos: ['Va arriba', 'Partes que cogemos'] }, derecha: { titulo: 'Denominador', puntos: ['Va abajo', 'Partes iguales del total'] } }, pizarra: { titulo: '3/8', lineas: ['3 → *numerador*', '8 → *denominador*', 'Se lee: tres octavos'] }, notas: 'El número de arriba es el numerador y el de abajo, el denominador. Fijaos en que el denominador nunca puede ser cero.' },
        { diapositiva: { diseno: 'dato', cifra: '1/2', texto: 'Es la fracción más usada: la mitad.', emoji: '🍫' }, pizarra: null, notas: 'Media hora, medio litro, la mitad de la clase… La fracción un medio aparece en todas partes.' },
        { diapositiva: { diseno: 'pregunta', pregunta: '¿Qué fracción es mayor?', opciones: ['1/4', '1/2', '1/8'], correcta: 1, explicacion: 'Con el mismo numerador, cuanto menor es el denominador, mayor es el trozo.' }, pizarra: { lineas: ['1/2  >  1/4  >  1/8', '*Menos partes = trozos más grandes*'] }, notas: 'Pensad en la pizza: ¿preferís la mitad o un octavo? Votad antes de ver la respuesta.' },
        { diapositiva: { diseno: 'actividad', titulo: 'Fracciones con folios', instrucciones: ['Dobla un folio en partes iguales', 'Colorea algunas partes', 'Escribe la fracción coloreada', 'Compárala con tu pareja'], minutos: 5, agrupamiento: 'parejas' }, pizarra: { titulo: 'Actividad', lineas: ['1. Doblar', '2. Colorear', '3. Escribir la fracción', '4. Comparar'] }, notas: 'Ahora os toca a vosotros. Tenéis cinco minutos. Después algunas parejas nos enseñarán su folio.' },
        { diapositiva: { diseno: 'puntos', titulo: 'Lo que hemos aprendido', emoji: '✅', puntos: ['Una fracción reparte un todo en partes iguales', 'Numerador arriba, denominador abajo', 'Con igual numerador, gana el denominador menor'] }, pizarra: null, notas: 'Repasamos lo más importante. La próxima clase veremos cómo sumar fracciones.' },
    ],
});
