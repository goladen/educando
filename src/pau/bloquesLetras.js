// ─────────────────────────────────────────────────────────────────────────────
//  🎓 PAU Aragón · tipos de ejercicio de INGLÉS y FRANCÉS (mismos tipos en los
//  dos idiomas), LENGUA CASTELLANA Y LITERATURA y BIOLOGÍA. Mismo formato que
//  categorias.js: qué piden, esquema, lo que hay que saber antes y dónde se
//  pierden puntos según los criterios específicos de corrección.
// ─────────────────────────────────────────────────────────────────────────────
const IDI = ['ing', 'fra'];

export const BLOQUES_LETRAS = [
    // ═══════════════════════════ INGLÉS Y FRANCÉS ═══════════════════════════
    {
        id: 'idi_vf', nombre: 'Verdadero o falso con cita', emoji: '✅', color: '#2563eb', asig: IDI,
        que: 'Tres afirmaciones sobre el texto (1,5 puntos): hay que decir si son verdaderas o falsas y justificarlo copiando la frase exacta del texto.',
        esquema: [
            'Lee la afirmación y subraya la palabra clave (quién, cuándo, cuánto, «all», «not», «only»…).',
            'Busca en el texto el párrafo que habla de eso y compara con cuidado: un matiz (todos/algunos, siempre/a veces) cambia la respuesta.',
            'Escribe T/F (o V/F en francés) y copia LITERALMENTE la frase que lo demuestra, entre comillas.',
            'Si la cita es larga, recorta lo que sobra con (…), pero sin quitar la parte que justifica.',
        ],
        previos: ['Lectura detallada del texto', 'Localizar información concreta (scanning)', 'Matices: all / some / not / only (tous, certains, ne… pas, seulement)'],
        trampas: ['Responder T/F sin cita, o con la cita equivocada: 0 puntos.', 'Escribir «Verdadero» en español en el examen de inglés: no se acepta.', 'Justificar con tus palabras o con el número de línea: no puntúa.', 'Cita demasiado corta o demasiado larga: pueden quitar hasta la mitad.'],
    },
    {
        id: 'idi_preguntas', nombre: 'Preguntas con tus palabras', emoji: '💬', color: '#7c3aed', asig: IDI,
        que: 'Elegir TRES de cuatro preguntas sobre el texto (0,8 cada una): 0,5 por entender y 0,3 por la corrección del idioma. Hay que responder con tus propias palabras.',
        esquema: [
            'Elige las tres preguntas cuya respuesta encuentres más clara en el texto.',
            'Localiza la información y reformúlala: cambia el orden, usa sinónimos y otra estructura.',
            'Responde en 2-3 frases completas, sin añadir opiniones ni datos que no estén en el texto.',
            'Repasa concordancias, tiempos verbales y ortografía (son 0,3 puntos por respuesta).',
        ],
        previos: ['Parafrasear (sinónimos, pasiva, cambio de estructura)', 'Conectores básicos (because, so, although / parce que, donc, bien que)', 'Tiempos verbales del texto'],
        trampas: ['Copiar frases enteras del texto: baja la nota.', 'Responder las cuatro: solo corrigen las tres primeras.', 'Añadir información que no está en el texto.', 'Respuesta incompleta: falta una de las dos partes de la pregunta.'],
    },
    {
        id: 'idi_lexico', nombre: 'Vocabulario del texto', emoji: '🔤', color: '#0891b2', asig: IDI,
        que: 'Encontrar en el texto la palabra o expresión que significa lo mismo que los sinónimos o la definición dados (4 × 0,25).',
        esquema: [
            'Fíjate en la categoría gramatical de la pista: si es un verbo en pasado (chose), la respuesta también (decided).',
            'Busca en el párrafo que trata ese tema y prueba a sustituir: la frase debe seguir teniendo sentido.',
            'Copia la palabra tal y como aparece en el texto (misma forma: plural, -ing, participio…).',
        ],
        previos: ['Categorías gramaticales', 'Sinónimos y familias de palabras', 'Formas verbales (-ed, -ing; participe passé)'],
        trampas: ['Dar otra forma de la palabra (decide en vez de decided): no vale.', 'Dar un hiperónimo o una palabra más general.', 'Copiar toda la frase en lugar de la palabra.'],
    },
    {
        id: 'idi_gramatica', nombre: 'Gramática: elegir la opción', emoji: '🧩', color: '#16a34a', asig: IDI,
        que: 'Completar DOS de tres frases eligiendo una de cuatro opciones (0,25 cada una): conectores, phrasal verbs, tiempos verbales, pronombres…',
        esquema: [
            'Lee la frase entera y decide qué falta: un conector, una preposición, un tiempo verbal, un pronombre.',
            'Descarta las opciones con errores de forma (Despite of, have you being…).',
            'Comprueba la que queda con el resto de la frase (sujeto, tiempo, complemento).',
        ],
        previos: ['Despite / In spite of / Although', 'Present perfect continuous', 'Phrasal verbs frecuentes', 'Pronoms en, y, le, lui / pronoms toniques', 'Imparfait, passé composé, futur, conditionnel'],
        trampas: ['Responder las tres: solo cuentan las dos primeras.', 'Confundir despite + -ing con although + frase.'],
    },
    {
        id: 'idi_transformacion', nombre: 'Reescribir frases', emoji: '🔁', color: '#ea580c', asig: IDI,
        que: 'Reescribir DOS de tres frases con el comienzo o la consigna dada, sin cambiar el significado (0,3 cada una): condicionales, estilo indirecto, pasiva, singular/plural, futuro…',
        esquema: [
            'Identifica la estructura que piden por el comienzo: «If I…» (consejo con condicional), «He asked…» (estilo indirecto), «… are being…» (pasiva).',
            'Aplica los cambios de esa estructura: tiempos hacia atrás, pronombres y adverbios en estilo indirecto; sujeto ↔ complemento en la pasiva.',
            'Lee la frase final: debe decir exactamente lo mismo que la original.',
        ],
        previos: ['Second conditional (If I were you…)', 'Reported speech (preguntas: if/whether, orden afirmativo)', 'Voz pasiva en todos los tiempos', 'Unless = if … not', 'Concordancia en singular/plural y futur simple en francés'],
        trampas: ['Cambiar el significado (pierdes los 0,3).', 'En estilo indirecto, dejar el orden de pregunta (asked if could I…).', 'Olvidar cambiar pronombres y demostrativos (this → that).'],
    },
    {
        id: 'idi_redaccion', nombre: 'Redacción (120-160 palabras)', emoji: '✍️', color: '#db2777', asig: IDI,
        que: 'Elegir UNA de dos tareas: e-mail (formal o informal), texto de opinión o ensayo. 4 puntos: 1 adecuación, 1,5 coherencia y cohesión, 1,5 corrección y variedad.',
        esquema: [
            'Lee la tarea y subraya: tipo de texto, destinatario (registro formal o informal) y qué tienes que hacer (sugerir, quejarte, convencer, opinar).',
            'Haz un esquema rápido: introducción, 2 párrafos con una idea cada uno, conclusión.',
            'Usa conectores variados (Firstly, Furthermore, However, In conclusion / D’abord, De plus, Cependant, En conclusion) y alguna estructura rica (condicional, pasiva, relativo).',
            'Cuenta las palabras (120-160) y pasa a limpio tachando el borrador.',
        ],
        previos: ['Estructura del e-mail formal e informal (saludo y despedida)', 'Estructura del texto de opinión', 'Conectores de adición, contraste y conclusión', 'Expresar opinión y hacer sugerencias'],
        trampas: ['No ajustarse al tipo de texto o al tema: 0 puntos en todo el ejercicio.', 'Copiar frases del texto del examen.', 'Pasarse mucho o quedarse corto de palabras.', 'Registro equivocado (Hi guys en un e-mail de queja).'],
    },

    // ══════════════════════ LENGUA CASTELLANA Y LITERATURA ══════════════════════
    {
        id: 'len_comprension', nombre: 'Tema, opinión e interpretación', emoji: '🧠', color: '#7c3aed', asig: ['len'],
        que: 'Sobre un texto periodístico (de opinión): enunciar el tema, la opinión de la autora o el autor y explicar el sentido de una frase (metáforas, ironía).',
        esquema: [
            'Tema: una frase nominal breve y abstracta que recoja la idea central (no un resumen).',
            'Opinión o tesis: qué piensa quien escribe sobre ese tema (en una o dos frases).',
            'Interpretar una frase: di qué figura usa (metáfora, ironía…) y qué significa en el contexto del texto.',
        ],
        previos: ['Diferencia entre tema, resumen y tesis', 'Figuras retóricas frecuentes en prensa (metáfora, ironía, hipérbole)', 'Géneros periodísticos de opinión (columna, artículo)'],
        trampas: ['Confundir el tema con un resumen del texto.', 'Dar tu opinión en vez de la de quien escribe.', 'Quedarse en el sentido literal de la frase.'],
    },
    {
        id: 'len_cohesion', nombre: 'Mecanismos de cohesión', emoji: '🔗', color: '#0891b2', asig: ['len'],
        que: 'Describir los principales mecanismos que dan cohesión y coherencia al texto (2 puntos), con ejemplos del propio texto.',
        esquema: [
            'Empieza por la coherencia: progresión temática y estructura (qué se dice en cada párrafo).',
            'Cohesión léxica: campos semánticos, sinónimos, repeticiones, hiperónimos (con ejemplos).',
            'Cohesión gramatical: deícticos y anáforas (pronombres, determinantes), elipsis, conectores o su ausencia (yuxtaposición).',
            'Rasgos de estilo que unifican el texto: ironía, alusiones (mitología), tono coloquial.',
        ],
        previos: ['Coherencia, cohesión y adecuación', 'Campos semánticos', 'Deixis y anáfora', 'Conectores y marcadores discursivos'],
        trampas: ['Dar rasgos genéricos que valen para cualquier texto, sin ejemplos.', 'Hacer una lista de conectores que el texto no tiene.'],
    },
    {
        id: 'len_sintaxis', nombre: 'Análisis sintáctico', emoji: '🌳', color: '#16a34a', asig: ['len'],
        que: 'Analizar una oración compuesta o compleja (1 punto): sujeto y predicado, subordinadas, funciones de los sintagmas y núcleos.',
        esquema: [
            'Localiza los verbos (y las perífrasis) para saber cuántas oraciones hay.',
            'Oración principal: sujeto (expreso o tácito), núcleo del predicado y complementos.',
            'Cada subordinada: nexo, tipo (sustantiva, de relativo, adverbial/temporal…) y función que cumple.',
            'Dentro de cada sintagma: núcleo, determinantes, complementos del nombre y términos de preposición.',
        ],
        previos: ['Sintagmas y sus funciones', 'Perífrasis verbales', 'Complemento de régimen y circunstanciales', 'Oraciones subordinadas sustantivas, de relativo y adverbiales'],
        trampas: ['No identificar la perífrasis como núcleo del predicado.', 'Confundir complemento de régimen o locativo argumental con circunstancial.', 'Olvidar el sujeto tácito.'],
    },
    {
        id: 'len_reflexion', nombre: 'Reflexión sobre la lengua', emoji: '🔍', color: '#ea580c', asig: ['len'],
        que: 'Elegir DOS de cuatro cuestiones (1 punto cada una): pares mínimos (explicar la diferencia semántica Y sintáctica), construir sintagmas con condiciones, elegir una función y justificarla.',
        esquema: [
            'Pares mínimos: explica primero la diferencia de significado y después la sintáctica (qué función o qué alcance cambia).',
            'Construir un sintagma: comprueba que cumple TODAS las condiciones que piden.',
            'Elegir una opción: di cuál es y justifica por qué las otras no lo son.',
        ],
        previos: ['Argumentos y adjuntos', 'Complemento del nombre y aposición explicativa', 'Pronombre y determinante interrogativo', 'Oraciones sustantivas como término de preposición'],
        trampas: ['Respuesta solo semántica: máximo 0,4. Solo sintáctica: máximo 0,75.', 'Elegir la opción correcta sin justificar: máximo 0,4.', 'Un sintagma que no cumple las dos condiciones: 0.'],
    },
    {
        id: 'len_poesia', nombre: 'Comentario de un poema', emoji: '🪶', color: '#db2777', asig: ['len'],
        que: 'Comentario dirigido de un poema de las lecturas obligatorias (3 puntos): autor y obra en su trayectoria, sentido de unos versos y su relación con la poética, y métrica.',
        esquema: [
            'Cuestión 1: autor, título del libro, año y lugar en su trayectoria y en su movimiento (Modernismo, etc.).',
            'Cuestión 2: significado literal de los versos, otros versos con el mismo tema (cita con comillas y número de verso) y rasgo de la poética que lo explica.',
            'Cuestión 3: estrofa y medida (cuenta sílabas, rima), qué tiene de original y por qué la elige el autor.',
        ],
        previos: ['Lecturas obligatorias de 2.º de Bachillerato', 'Modernismo: Rubén Darío y sus libros', 'Métrica: soneto, alejandrino, rima consonante', 'Mitología grecolatina básica'],
        trampas: ['Largas exposiciones teóricas sobre el autor: hasta −1 punto.', 'Citas sin comillas o sin número de verso: hasta −0,5.', 'Errores en el nombre del autor o de la obra.'],
    },
    {
        id: 'len_narrativa', nombre: 'Comentario de un fragmento narrativo', emoji: '📕', color: '#b45309', asig: ['len'],
        que: 'Comentario dirigido de un fragmento de novela de las lecturas obligatorias (3 puntos): autor y obra, caracterización de personajes y temas, y técnicas narrativas.',
        esquema: [
            'Cuestión 1: autor, título, año y etapa de su trayectoria; relación con otras obras suyas.',
            'Cuestión 2: caracteriza a cada personaje con citas del texto (gestos, palabras, acciones) y relaciónalos con un tema de la novela.',
            'Cuestión 3: técnicas del fragmento (puntuación, estilo directo libre, ritmo…) y qué efecto buscan en el lector.',
        ],
        previos: ['Lecturas obligatorias de 2.º de Bachillerato', 'Miguel Delibes y Los santos inocentes', 'Estilo directo, indirecto y directo libre', 'Narrador y técnicas de la novela experimental'],
        trampas: ['Caracterizar sin citar el texto.', 'Contar el argumento de la novela en lugar de comentar el fragmento.', 'Hablar de técnicas sin decir qué efecto producen.'],
    },

    // ═════════════════════════════════ BIOLOGÍA ═════════════════════════════════
    {
        id: 'bio_moleculas', nombre: 'Biomoléculas', emoji: '🧬', color: '#16a34a', asig: ['bio'],
        que: 'Lípidos (ácidos grasos, triglicéridos, fosfolípidos), proteínas y enzimas: tipos, enlaces, reacciones de formación e hidrólisis y propiedades (estado físico, actividad según pH y temperatura).',
        esquema: [
            'Identifica la biomolécula por su fórmula o dibujo y concreta lo máximo posible (lípido saponificable → ácido graso saturado…).',
            'Nombra el enlace (éster, fosfoéster, peptídico, glucosídico), la reacción (esterificación, condensación) y la molécula que se libera (agua).',
            'Relaciona estructura y propiedad: dobles enlaces → codos → menor empaquetamiento → menor punto de fusión.',
            'En enzimas: centro activo, energía de activación, pH y temperatura óptimos, desnaturalización e inhibidores.',
        ],
        previos: ['Grupos funcionales', 'Ácidos grasos saturados e insaturados', 'Triglicéridos y fosfolípidos', 'Enlace peptídico', 'Enzimas: centro activo y energía de activación'],
        trampas: ['Quedarse en «lípido» cuando piden concretar.', 'Olvidar decir qué molécula se desprende en la reacción.', 'Decir que la enzima aporta energía (lo que hace es bajar la energía de activación).'],
    },
    {
        id: 'bio_celula', nombre: 'Biología celular', emoji: '🔬', color: '#0891b2', asig: ['bio'],
        que: 'Identificar orgánulos y estructuras en un esquema (RER, Golgi, lisosomas, centrosoma, ribosomas…), su función y su relación, transporte de vesículas, y división celular (mitosis y meiosis).',
        esquema: [
            'Identifica cada número o letra con el nombre correcto (usa los términos del temario).',
            'Explica la función con una frase y relaciónala con el orgánulo anterior y el siguiente de la ruta.',
            'Rutas: núcleo → RER → vesícula → Golgi (cis → trans) → vesícula secretora, membrana o lisosoma.',
            'Diferencias entre célula animal, vegetal y procariota: pared, cloroplastos, centriolos, orgánulos membranosos.',
        ],
        previos: ['Orgánulos membranosos y no membranosos', 'Sistema de endomembranas', 'Citoesqueleto y centrosoma', 'Endocitosis y exocitosis', 'Mitosis y meiosis'],
        trampas: ['Confundir lisosoma primario y secundario.', 'Decir que las procariotas tienen orgánulos membranosos.', 'Olvidar razonar el «por qué» de animal o vegetal.'],
    },
    {
        id: 'bio_metabolismo', nombre: 'Metabolismo', emoji: '⚡', color: '#ea580c', asig: ['bio'],
        que: 'Glucólisis, ciclo de Krebs, cadena respiratoria, β-oxidación, fermentaciones y fotosíntesis: dónde ocurren, qué necesitan (O₂) y cuánto ATP dan; interpretar experimentos y gráficas.',
        esquema: [
            'Sitúa cada ruta: glucólisis y fermentación en el citosol; Krebs y β-oxidación en la matriz mitocondrial; cadena respiratoria en la membrana interna.',
            'Pregúntate si hay O₂: con O₂ respiración aerobia (≈30-32 ATP por glucosa); sin O₂ solo glucólisis + fermentación (2 ATP).',
            'En un experimento, razona qué puede hacer cada matraz con lo que contiene (sin citoplasma no hay glucólisis).',
            'Clasifica: anabolismo (síntesis, gasta ATP) o catabolismo (degradación, produce ATP).',
        ],
        previos: ['Respiración celular y sus fases', 'Fermentación alcohólica y láctica', 'β-oxidación de los ácidos grasos', 'Fotosíntesis: fase luminosa y ciclo de Calvin', 'ATP, NADH y NADPH'],
        trampas: ['Situar la glucólisis en la mitocondria.', 'Decir que las mitocondrias aisladas consumen glucosa.', 'Olvidar el papel del O₂ como aceptor final de electrones.'],
    },
    {
        id: 'bio_genetica', nombre: 'Genética molecular', emoji: '🧪', color: '#7c3aed', asig: ['bio'],
        que: 'Replicación (fragmentos de Okazaki), transcripción y traducción: hebras complementarias, ARNm, código genético, mutaciones y diferencias entre procariotas y eucariotas.',
        esquema: [
            'Escribe siempre los extremos 5′ y 3′: las cadenas son antiparalelas.',
            'ADN → ARNm: complementaria de la hebra molde, con U en vez de T. ARNm → proteína: lee codones 5′→3′ desde AUG hasta un STOP.',
            'Mutaciones: sustitución (puede crear un STOP), adición o deleción (cambia el marco de lectura).',
            'Procariotas: transcripción y traducción a la vez en el citoplasma; eucariotas: núcleo, maduración (intrones) y citoplasma.',
        ],
        previos: ['Estructura del ADN y del ARN', 'Replicación semiconservativa', 'Código genético', 'Ribosomas 70S y 80S', 'Tipos de mutaciones'],
        trampas: ['No indicar los extremos 5′ y 3′.', 'Poner T en el ARN.', 'Traducir sin empezar en AUG o sin parar en el STOP.'],
    },
    {
        id: 'bio_inmuno', nombre: 'Inmunología', emoji: '🛡️', color: '#dc2626', asig: ['bio'],
        que: 'Tipos de inmunidad (natural/artificial, activa/pasiva), vacunas y sueros, anticuerpos (IgM, IgG), opsonización y fagocitosis, inmunodeficiencias y autoinmunidad.',
        esquema: [
            'Pregúntate quién fabrica los anticuerpos: el propio organismo → activa (memoria); vienen de fuera → pasiva (temporal).',
            '¿Infección o madre? → natural. ¿Vacuna o suero? → artificial.',
            'Respuesta primaria: IgM primero; secundaria: IgG, más rápida e intensa (memoria).',
            'Relaciona las células: linfocitos B → células plasmáticas → anticuerpos; macrófagos fagocitan lo opsonizado.',
        ],
        previos: ['Inmunidad innata y adaptativa', 'Linfocitos B y T, células plasmáticas', 'Estructura de un anticuerpo', 'Vacunas y sueroterapia', 'Respuesta primaria y secundaria'],
        trampas: ['Decir que el suero genera memoria.', 'Confundir antígeno y anticuerpo.', 'No justificar el tipo de inmunidad con las células y moléculas implicadas.'],
    },
    {
        id: 'bio_biotec', nombre: 'Biotecnología', emoji: '🧫', color: '#0d9488', asig: ['bio'],
        que: 'Microorganismos en la industria (fermentaciones, vino, pan), organismos modificados genéticamente y transgénicos, y edición genética con CRISPR-Cas9.',
        esquema: [
            'Nombra el proceso y el microorganismo (levaduras como Saccharomyces cerevisiae).',
            'Escribe la reacción cuando la pidan: glucosa → 2 etanol + 2 CO₂ (+ 2 ATP).',
            'OMG: genoma modificado artificialmente. Transgénico: el gen procede de OTRA especie.',
            'CRISPR-Cas9: ARN guía que reconoce la secuencia + Cas9 que corta el ADN → se repara corrigiendo o cambiando el gen.',
        ],
        previos: ['Fermentación alcohólica', 'Ingeniería genética', 'OMG y transgénicos', 'CRISPR-Cas9'],
        trampas: ['Decir que todo OMG es transgénico.', 'Olvidar las condiciones (anaerobiosis) de la fermentación.'],
    },
];
