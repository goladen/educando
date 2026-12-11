// Evaluación de diagnóstico 4.º Primaria · Curso 2025-2026 · Competencia Específica de Lengua Castellana y Literatura
// (INEE, contenido adaptado por el CEFyCA de Aragón). Soluciones de la Guía de codificación oficial (v0, 26-02-2026).
// Partes 1 y 2 = comprensión oral con audio (mp3 recomprimidos a 64 kbps mono). Explicaciones de Pikt.

const F = n => `/diagnostico/4ep-2526-lengua/${n}.webp`;
const A = n => `/diagnostico/4ep-2526-lengua/${n}.mp3`;
const ORDEN = ['En primer lugar', 'A continuación', 'Finalmente'];
const PASOS_AUDIO = 'Este ejercicio consiste en leer, escuchar y contestar preguntas:\n1. Lee las preguntas (2 minutos).\n2. Escucha el audio.\n3. Contesta (1 minuto).\n4. Escucha el audio otra vez.\n5. Repasa tus respuestas.';
const NOTA = 'En la prueba oficial el audio se escucha dos veces. La transcripción se puede ver al terminar.';

const T_MISTERIO = `Samanta y Omar no podían quitarse de la cabeza la imagen del hombre misterioso. Los hermanos habían visto, asomados desde la ventana de su casa, un hombre con abrigo largo, gorra y gafas de sol. Cada tarde se acercaba a la enorme mansión abandonada de enfrente con una bolsa, se aseguraba de que nadie le miraba, y se colaba por un pequeño hueco en la verja.
—¿Qué hará allí dentro? —se preguntó Samanta.
—Seguro que acude a una reunión secreta de espías —dijo Omar.
—Anda ya, seguro que estará buscando algún tesoro que se dejaron olvidado los anteriores dueños.
—¿Y si es uno de esos cazadores de fantasmas?
Samanta y Omar decidieron seguirle para descubrir sus intenciones.
—¡Omar, tengo un plan! Vamos a coger la linterna y la antigua cámara de fotos de papá.
—¡Qué buena idea! Le pillaremos in fraganti.
La tarde siguiente, los dos hermanos salieron sigilosamente de casa con tiempo suficiente para llegar antes que el hombre misterioso y sorprenderle. Al llegar a la verja de la mansión abandonada, vieron un enorme cartel que les advertía de que estaba prohibido el paso. Pero decididos, se introdujeron por el agujero que había en ella. Corrieron por el jardín cubierto de hojas secas, y empujaron la puerta para entrar. El interior estaba viejo y polvoriento. Buscaron un buen escondite y al poco tiempo, el hombre misterioso llegó. Desde allí le vieron arrodillarse y abrir su bolsa. Pero antes de que pudieran hacerle una foto, se oyeron varios maullidos. Cuatro pequeños gatos salieron de debajo de un sofá y se acercaron a comer. Los niños se miraron, aliviados y felices.
—Así que no era espía ni cazador de fantasmas. Solo quería alimentar a un grupo de gatitos hambrientos.
—Menos mal, no me apetecía nada perseguir fantasmas esta tarde. Y ahora me pregunto, ¿cuál será nuestro próximo caso?
Samanta y Omar acordaron guardar el secreto, sabiendo que este sería sólo el primero de muchos misterios por resolver.`;

const T_RECREO = `Muy buenos días a todos y todas. Bienvenidos, como cada lunes, a Bosque de Voces, la radio de nuestro cole. Hoy os traemos un tema que nos encanta y que da ilusión a raudales, el recreo.
Hace unas semanas, los compañeros y compañeras de sexto de primaria prepararon, junto con sus profesores, una encuesta para descubrir cómo sería el recreo ideal de los alumnos y alumnas del colegio.
Para hacer la encuesta, primero tuvieron que pensar las preguntas. Luego, hubo que redactarlas de manera sencilla para que todos pudieran entenderlas. Después, se organizaron por grupos para revisar y clasificar todas las respuestas obtenidas y, finalmente, las enviaron al equipo directivo.
Las preguntas eran muy curiosas. ¿Cuánto te gustaría que durara el recreo? ¿Qué actividades preferirías hacer? ¿Prefieres jugar libremente o que cada día haya una actividad distinta? En total, participaron 250 alumnos y alumnas. ¡Un montón! El alumnado de primaria utilizó los ordenadores de la sala de informática y a los más pequeños de infantil se les adaptó la encuesta para que pudieran dibujar su idea de recreo.
Y ahora, atentos, porque llegan los resultados. La mayoría pidió que el recreo fuera mucho más largo. En deportes, ganaron el fútbol, el baloncesto y el voleibol. Los peques de infantil pidieron columpios, una piscina de bolas y más espacio para correr. El abanico de propuestas era de lo más variopinto.
También hubo propuestas muy originales como poner un escenario para bailar o una caseta para hacer experimentos. Los resultados de la encuesta se enviarán al equipo directivo del colegio y, quién sabe, quizá muy pronto tengamos un recreo todavía más divertido, más largo y con actividades para todos los gustos. Gracias por escucharnos y hasta la próxima en Bosque de Voces.`;

const PARTES = [
    {
        id: 'misterio', titulo: 'El hombre misterioso', emoji: '🕵️', color: '#0ea5e9',
        intro: PASOS_AUDIO, notaAudio: NOTA, audio: A('hombre-misterioso'), transcripcion: T_MISTERIO,
        figuras: [F('misterio')],
        items: [
            {
                n: 1, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 5, tipo: 'opcion',
                enunciado: 'El audio que has escuchado es…', opciones: ['un cuento', 'una fábula', 'un reportaje', 'una descripción'], correcta: 'A',
                explica: 'El audio cuenta una historia inventada con personajes (Samanta y Omar), un problema y un final. Eso es un cuento. No es una fábula porque los personajes no son animales que hablan y no termina con una moraleja.',
            },
            {
                n: 2, bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones según el texto que has escuchado:',
                filas: [
                    { texto: 'Samanta y Omar son primos', sol: false },
                    { texto: 'Toda la historia transcurre en un mismo día', sol: false },
                    { texto: 'Samanta y Omar cruzan con decisión a través del agujero de la verja', sol: true },
                    { texto: 'La mansión abandonada está llena de objetos lujosos', sol: false },
                ],
                explica: 'El audio dice «los hermanos»: no son primos. Primero lo ven desde la ventana y van «la tarde siguiente»: son dos días. Dice «Pero decididos, se introdujeron por el agujero»: verdadero. El interior estaba «viejo y polvoriento», no lujoso.',
            },
            {
                n: 3, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 5, tipo: 'opcion',
                enunciado: 'En el audio que has escuchado se dice que Samanta y Omar quieren pillar «in fraganti» al hombre misterioso. Esta expresión significa…',
                opciones: ['ser sorprendido en plena acción', 'escapar de un lugar a escondidas', 'llegar tarde a una cita importante', 'observar con atención sin ser visto'], correcta: 'A',
                explica: 'Pillar a alguien «in fraganti» es descubrirle justo cuando está haciendo algo. Por eso llevan la cámara: quieren sorprenderle en plena acción y hacerle una foto.',
            },
            {
                n: 4, bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'opcion',
                enunciado: 'Según el audio que has escuchado, ¿qué adjetivo describe mejor la personalidad del hombre misterioso?',
                opciones: ['Egoísta', 'Temeroso', 'Bondadoso', 'Descuidado'], correcta: 'C',
                explica: 'Al final se descubre que va cada tarde a dar de comer a unos gatitos hambrientos. Alguien que cuida de los demás sin que nadie lo vea es bondadoso.',
            },
            {
                n: 5, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: 'La decisión de Samanta y Omar de no contarle a nadie lo que vieron en la mansión nos muestra que…',
                opciones: ['tenían miedo de ser castigados por sus padres', 'no les interesaba lo que había ocurrido realmente', 'estaban decepcionados porque no había fantasmas ni espías', 'eran capaces de guardar secretos y valorar la confianza mutua'], correcta: 'D',
                explica: 'Los hermanos «acordaron guardar el secreto» entre los dos. Eso muestra que confían el uno en el otro y saben guardar un secreto. Además se quedan «aliviados y felices», no decepcionados.',
            },
            {
                n: 6, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'elegir',
                enunciado: '¿En qué orden suceden los hechos? Samanta y Omar…\n\n«preparan lo necesario para resolver el misterio» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: '…observan al hombre misterioso abrir la bolsa', opciones: ORDEN, correcta: 2 },
                    { texto: '…ven al hombre misterioso a través de la ventana', opciones: ORDEN, correcta: 0 },
                    { texto: '…se cuelan en la mansión abandonada', opciones: ORDEN, correcta: 1 },
                ],
                explica: 'Al principio lo ven desde la ventana: en primer lugar. Luego preparan la linterna y la cámara (en segundo lugar). A continuación se cuelan por el agujero de la verja. Finalmente, escondidos, ven cómo abre la bolsa.',
            },
            {
                n: 7, bloque: 'Localizar y obtener información', pagina: 6, tipo: 'dos',
                enunciado: '¿Cuáles son los dos objetos que decidieron llevar Samanta y Omar para seguir adelante con su plan?',
                figuras: [F('q7')],
                afirmaciones: ['A. Linterna', 'B. Lupa', 'C. Cámara de fotos', 'D. Mapa', 'E. Mochila', 'F. Brújula'],
                correctas: [0, 2],
                explica: 'Samanta dice: «Vamos a coger la linterna y la antigua cámara de fotos de papá». Son la linterna (A) y la cámara de fotos (C).',
            },
        ],
    },
    {
        id: 'recreo', titulo: 'Tu recreo ideal', emoji: '📻', color: '#dc2626',
        intro: PASOS_AUDIO, notaAudio: NOTA, audio: A('recreo-ideal'), transcripcion: T_RECREO,
        figuras: [F('recreo')],
        items: [
            {
                n: 8, bloque: 'Localizar y obtener información', pagina: 9, tipo: 'opcion',
                enunciado: '¿Quién preparó la encuesta sobre el recreo ideal?',
                opciones: ['El director del colegio', 'Los miembros del equipo directivo', 'Todos los niños y niñas del colegio', 'El alumnado de 6.º curso junto con sus profesores'], correcta: 'D',
                explica: 'El audio dice: «los compañeros y compañeras de sexto de primaria prepararon, junto con sus profesores, una encuesta». El equipo directivo solo recibe los resultados.',
            },
            {
                n: 9, bloque: 'Realizar inferencias directas', pagina: 9, tipo: 'vf',
                enunciado: 'Señala si estas afirmaciones son verdaderas o falsas según el texto que has escuchado:',
                filas: [
                    { texto: 'Todo el alumnado utilizó el ordenador para contestar la encuesta', sol: false },
                    { texto: 'La encuesta pregunta, entre otras cosas, sobre la duración del recreo', sol: true },
                    { texto: 'Los presentadores consideran la encuesta algo negativo para el colegio', sol: false },
                    { texto: 'La radio escolar se emite los viernes', sol: false },
                ],
                explica: 'Los de infantil no usaron el ordenador: dibujaron su idea de recreo. Una pregunta era «¿Cuánto te gustaría que durara el recreo?»: verdadero. Los presentadores hablan con ilusión de la encuesta. La radio se emite «como cada lunes», no los viernes.',
            },
            {
                n: 10, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 9, tipo: 'opcion',
                enunciado: '¿Cuál es la finalidad del texto que acabas de escuchar?',
                opciones: ['Generar interés en el uso de la sala de informática', 'Explicar detalladamente la elaboración de una encuesta', 'Informar sobre los resultados obtenidos en una encuesta', 'Motivar al alumnado a practicar algunos deportes específicos cada día'], correcta: 'C',
                explica: 'El programa de radio cuenta para qué se hizo la encuesta y, sobre todo, «llegan los resultados»: qué pidió la mayoría. Su finalidad es informar de esos resultados.',
            },
            {
                n: 11, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 9, tipo: 'elegir',
                enunciado: 'Ordena los pasos que se siguieron para elaborar la encuesta.\n\n«Redactaron las preguntas de forma sencilla» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'Pensaron las preguntas de la encuesta', opciones: ORDEN, correcta: 0 },
                    { texto: 'Se organizaron en grupos para revisar y clasificar las respuestas obtenidas', opciones: ORDEN, correcta: 1 },
                    { texto: 'Enviaron las respuestas al equipo directivo', opciones: ORDEN, correcta: 2 },
                ],
                explica: 'El audio lo dice con estas palabras: «primero tuvieron que pensar las preguntas. Luego, hubo que redactarlas… Después, se organizaron por grupos… y, finalmente, las enviaron al equipo directivo».',
            },
            {
                n: 12, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 10, tipo: 'opcion',
                enunciado: 'En el audio se dice: «Hoy os traemos un tema que da ilusión a raudales». ¿Qué significa la expresión «a raudales» en este contexto?',
                opciones: ['Con rapidez', 'En gran cantidad', 'Con mucha dificultad', 'De manera inesperada'], correcta: 'B',
                explica: 'Un raudal es mucha agua que corre con fuerza. «A raudales» significa en gran cantidad, muchísimo: el recreo da mucha ilusión.',
            },
            {
                n: 13, bloque: 'Realizar inferencias directas', pagina: 10, tipo: 'opcion',
                enunciado: 'Según las respuestas de los participantes a la encuesta, ¿cuál de las siguientes opciones se ajusta más a su recreo ideal?',
                opciones: ['Prefieren solo actividades deportivas tradicionales', 'Prefieren variedad: deportes, juegos y opciones creativas', 'El recreo ideal debe permanecer igual que hasta el momento', 'La duración del tiempo de recreo es lo único que les interesa'], correcta: 'B',
                explica: 'Pidieron deportes (fútbol, baloncesto, voleibol), juegos (columpios, piscina de bolas) e ideas originales (escenario para bailar, caseta de experimentos). «El abanico de propuestas era de lo más variopinto»: prefieren variedad.',
            },
            {
                n: 14, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 10, tipo: 'opcion',
                enunciado: 'Tras escuchar el audio, ¿qué importancia tiene realizar la encuesta sobre el recreo ideal?',
                opciones: ['Sirve solo para conocer gustos de manera rápida', 'Organiza el recreo sin contar con la opinión de todos', 'Ayuda a practicar con la tecnología, sin influir en cambios', 'Fomenta la reflexión, expresión y participación en decisiones'], correcta: 'D',
                explica: 'Todos los alumnos pudieron dar su opinión (250 participaron) y los resultados se envían al equipo directivo para mejorar el recreo. Así participan en las decisiones del colegio.',
            },
        ],
    },
    {
        id: 'parque', titulo: 'El Parque de las Palmas', emoji: '🌴', color: '#16a34a',
        intro: 'Lee con atención este cartel sobre el Parque de las Palmas.',
        figuras: [F('parque')],
        items: [
            {
                n: 15, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 13, tipo: 'vf',
                enunciado: 'Lee las siguientes afirmaciones y señala si son verdaderas o falsas:',
                filas: [
                    { texto: 'Vehículos a motor pueden cruzar el parque solo si van despacio', sol: false },
                    { texto: 'El parque también es un espacio donde se celebran actos culturales', sol: true },
                    { texto: 'El parque tiene forma de polígono de cinco lados', sol: false },
                    { texto: 'El parque se encuentra en el centro de la ciudad', sol: true },
                ],
                explica: 'La señal de abajo prohíbe los vehículos a motor: no pueden entrar. El cartel dice que «aquí se celebran conciertos, ferias y actividades escolares»: verdadero. En el mapa el parque tiene forma de triángulo, no de cinco lados. Está «en el corazón de la ciudad», es decir, en el centro.',
            },
            {
                n: 16, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: 'Al Parque de las Palmas se le conoce como «el pulmón de la ciudad» porque…',
                opciones: ['está en el corazón de la ciudad', 'tiene muchas especies botánicas que producen oxígeno', 'tiene una forma característica que se asemeja a un pulmón', 'allí se celebran muchas actividades que dan vida a la ciudad'], correcta: 'B',
                explica: 'Los pulmones nos dan oxígeno. El cartel explica que es «el pulmón» por su gran espacio verde y la variedad de plantas: palmeras, yucas, buganvillas… Las plantas producen oxígeno para la ciudad.',
            },
            {
                n: 17, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: '¿Cuál es la finalidad del cartel que acabas de leer?',
                opciones: ['Recordar a la gente datos históricos sobre el parque', 'Dar información sobre las especies de árboles que hay', 'Anunciar las actividades que se van a hacer próximamente', 'Informar y animar a las personas a visitar y cuidar el parque'], correcta: 'D',
                explica: 'El cartel empieza con «¡Visita el Parque de las Palmas!», da información (dónde está, qué hay) y termina con «Respeta las normas… ¡El parque es de todos!». Informa y anima a visitarlo y cuidarlo.',
            },
            {
                n: 18, bloque: 'Realizar inferencias directas', pagina: 14, tipo: 'opcion',
                enunciado: 'Si quisieras ampliar información sobre el parque, ¿cuál de estas fuentes es la más fiable?',
                opciones: ['El canal de youtube de un influencer de viajes', 'La web oficial de la oficina de turismo de la ciudad', 'Un blog de una persona que visita muchos parques', 'Una revista escolar con opiniones de alumnos sobre el parque'], correcta: 'B',
                explica: 'Una fuente es fiable cuando la escribe alguien que conoce bien el tema y es responsable de lo que dice. La web oficial de turismo de la ciudad da información comprobada. Las demás son opiniones personales.',
            },
            {
                n: 19, bloque: 'Realizar inferencias directas', pagina: 14, tipo: 'huecos',
                enunciado: 'Completa el siguiente texto según la información que has leído. Usa solo dos de estas palabras: pulmón – corazón – cultural – moderno',
                campos: [
                    { antes: 'El Parque de las Palmas está ubicado en el', opciones: ['pulmón', 'corazón', 'cultural', 'moderno'], sol: ['corazón'] },
                    { antes: 'de la ciudad, al lado de la Plaza de España. Destaca por ser un espacio', opciones: ['pulmón', 'corazón', 'cultural', 'moderno'], sol: ['cultural'], despues: 'además de contar con zonas deportivas.' },
                ],
                explica: 'El cartel dice «Ubicado en el corazón de la ciudad». Y en «¿Por qué es importante?» dice que «también es lugar cultural».',
            },
        ],
    },
    {
        id: 'yeti', titulo: 'El yeti', emoji: '🦍', color: '#1e40af',
        intro: 'Lee con atención este artículo de divulgación.',
        figuras: [F('yeti')],
        items: [
            {
                n: 20, bloque: 'Realizar inferencias directas', pagina: 17, tipo: 'huecos',
                enunciado: 'Completa el crucigrama con los lugares mencionados en el texto siguiendo las pistas:\n1. Montañas en Europa donde también se cuentan historias sobre el yeti.\n2. Lugar de donde se recolectaron los restos de ADN que han permitido desvelar el misterio del yeti.\n3. Uno de los picos que forman parte del Himalaya.\n4. Continente en el que se sitúa el Himalaya.',
                figuras: [F('q20')],
                campos: [
                    { antes: '1:', texto: true, sol: ['ALPES'] },
                    { antes: '2:', texto: true, sol: ['HIMALAYA'] },
                    { antes: '3:', texto: true, sol: ['EVEREST'] },
                    { antes: '4:', texto: true, sol: ['ASIA'] },
                ],
                explica: 'Busca cada lugar en el texto. «También se cuentan historias sobre el yeti en los Alpes»: 1 ALPES. Los restos de ADN se recolectaron «en el Himalaya»: 2 HIMALAYA. En el Himalaya «se encuentra el pico Everest»: 3 EVEREST. El Himalaya está «en el continente asiático»: 4 ASIA. Cuenta las casillas para comprobar que caben.',
            },
            {
                n: 21, bloque: 'Localizar y obtener información', pagina: 17, tipo: 'vf',
                enunciado: 'Lee las siguientes afirmaciones y señala si son verdaderas o falsas:',
                filas: [
                    { texto: 'El rostro del yeti, según testimonios, se parecía al de un primate', sol: true },
                    { texto: 'Las pruebas científicas recientes confirman que el yeti es un animal real', sol: false },
                    { texto: 'El Himalaya y los Alpes son dos lugares donde se cuentan historias sobre el yeti', sol: true },
                    { texto: 'Los científicos comprobaron que los restos encontrados eran de osos', sol: true },
                ],
                explica: '«Su rostro sería similar al de un primate»: verdadero. La ciencia descubrió que las muestras eran de osos, así que NO confirma que el yeti exista. El texto nombra el Himalaya y los Alpes: verdadero. Las muestras «pertenecían a varios ejemplares de oso»: verdadero.',
            },
            {
                n: 22, bloque: 'Realizar inferencias directas', pagina: 18, tipo: 'opcion',
                enunciado: 'Según el texto, ¿por qué algunos exploradores de los años 50 creían haber visto huellas del yeti?',
                opciones: ['Era habitual encontrar osos en la zona', 'Ya existían pruebas científicas de su existencia', 'Los habitantes de la zona les habían mostrado fotografías', 'Las huellas eran de gran tamaño y no coincidían con las de otros animales'], correcta: 'D',
                explica: 'El texto dice que «aseguraron que habían visto sus enormes e inigualables huellas». Enormes = de gran tamaño; inigualables = no se parecían a las de ningún otro animal.',
            },
            {
                n: 23, bloque: 'Realizar inferencias directas', pagina: 18, tipo: 'opcion',
                enunciado: '¿Cuál de las siguientes fuentes aporta más fiabilidad científica sobre el yeti?',
                opciones: ['Los testimonios orales de los pueblos de montaña', 'Las investigaciones genéticas con muestras de ADN', 'Las numerosas expediciones de alpinistas en el Himalaya', 'Las opiniones de aquellos que afirmaban haberlo visto caminar erguido sobre las dos patas'], correcta: 'B',
                explica: 'Los testimonios y las opiniones pueden estar equivocados. El análisis de ADN es una prueba científica que se puede comprobar en un laboratorio. Por eso es la fuente más fiable.',
            },
            {
                n: 24, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 18, tipo: 'opcion',
                enunciado: 'El texto pertenece a un artículo de divulgación, ¿qué característica lo diferencia de otro tipo de textos?',
                opciones: ['Utiliza un lenguaje sencillo para explicar hechos', 'Narra experiencias personales del autor del texto', 'Utiliza un lenguaje poético con abundancia de rimas', 'Recoge únicamente los relatos de los habitantes de la montaña'], correcta: 'A',
                explica: 'Divulgar es explicar temas de ciencia para que cualquiera los entienda. Por eso un artículo de divulgación usa un lenguaje sencillo para explicar hechos. No cuenta experiencias del autor ni tiene rimas.',
            },
            {
                n: 25, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 18, tipo: 'opcion',
                enunciado: 'En el texto se habla de «el abominable hombre de las nieves» como otro nombre para el yeti. «Abominable» significa que…',
                opciones: ['resulta extraño o poco común', 'provoca rechazo y desagrada profundamente', 'está relacionado con la nieve y los climas fríos', 'resulta admirable y digno de respeto entre los alpinistas'], correcta: 'B',
                explica: 'Abominable es algo que da mucho miedo o asco, que provoca rechazo. Encaja con lo que dice el texto: el yeti «era un ser muy temido».',
            },
            {
                n: 26, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 19, tipo: 'opcion',
                enunciado: 'En el texto aparecen encabezados como «Apariencia», «Ubicación» y «¿Qué dice la ciencia?», que sirven para…',
                opciones: ['organizar la información para facilitar la lectura', 'adornar visualmente el texto con títulos llamativos', 'repetir la información para que el lector no la olvide', 'convencer al lector de que el contenido es verdadero'], correcta: 'A',
                explica: 'Cada encabezado dice de qué trata ese trozo del texto. Así la información está ordenada por temas y es más fácil encontrar lo que buscas.',
            },
            {
                n: 27, bloque: 'Realizar inferencias directas', pagina: 19, tipo: 'huecos',
                enunciado: 'Lee las pistas, busca la información en el texto y después localiza la palabra en la sopa de letras. Escribe cada palabra:',
                figuras: [F('q27')],
                campos: [
                    { antes: '1) Parte del cuerpo que, según el texto, recubre al yeti en diferentes tonos:', texto: true, sol: ['PELAJE'] },
                    { antes: '2) Además de en dientes y pelo, ¿dónde se encontraron restos de ADN?', texto: true, sol: ['HUESOS'] },
                    { antes: '3) ¿Cómo decían que caminaba el yeti?', texto: true, sol: ['ERGUIDO'] },
                    { antes: '4) Nombre de la persona autora del artículo:', texto: true, sol: ['NIEVES'] },
                ],
                explica: 'Busca cada dato en el texto. «Su cuerpo estaría cubierto por abundante pelaje»: PELAJE. «Restos de ADN encontrados en huesos, dientes y pelo»: HUESOS. «Caminaba erguido, sobre las dos patas»: ERGUIDO. La autora es Nieves López: NIEVES. En la sopa: PELAJE y HUESOS están en horizontal; ERGUIDO (última columna) y NIEVES (séptima columna) en vertical.',
            },
        ],
    },
    {
        id: 'sabios', titulo: 'Los cuatro sabios', emoji: '🐘', color: '#7c3aed',
        intro: 'Lee con atención este cuento.',
        figuras: [F('sabios')],
        items: [
            {
                n: 28, bloque: 'Localizar y obtener información', pagina: 21, tipo: 'elegir',
                enunciado: 'Escribe en los cuadros los números de los objetos con los que los sabios comparaban las partes del cuerpo del elefante: 1 árbol · 2 lanza · 3 serpiente · 4 abanico.',
                figuras: [F('q28')],
                frases: [
                    { texto: 'Cuadro de arriba a la izquierda (señala los colmillos)', opciones: ['1', '2', '3', '4'], correcta: 1 },
                    { texto: 'Cuadro de arriba a la derecha (señala la oreja)', opciones: ['1', '2', '3', '4'], correcta: 3 },
                    { texto: 'Cuadro de abajo a la izquierda (señala la trompa)', opciones: ['1', '2', '3', '4'], correcta: 2 },
                    { texto: 'Cuadro de abajo a la derecha (señala las patas)', opciones: ['1', '2', '3', '4'], correcta: 0 },
                ],
                explica: 'Busca en el cuento qué dijo cada sabio. La oreja «es como un gran abanico» (4). Las patas: «es como un árbol» (1). Los colmillos: «es como una lanza» (2). La trompa: «es como una serpiente» (3).',
            },
            {
                n: 29, bloque: 'Realizar inferencias directas', pagina: 21, tipo: 'opcion',
                enunciado: 'Según el texto que has leído, la relación que existe entre los cuatro sabios es de…',
                opciones: ['confianza entre ellos', 'confianza absoluta y sin conflictos', 'de indiferencia, pues apenas se trataban', 'competitiva en la que buscaban demostrar su inteligencia'], correcta: 'D',
                explica: 'El cuento dice que eran «más desconfiados incluso entre ellos». Cada uno decía que los otros se equivocaban («¡Te equivocas!», «Estáis todos equivocados») y discutieron horas. Querían demostrar que cada uno tenía razón: una relación competitiva.',
            },
            {
                n: 30, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 22, tipo: 'elegir',
                enunciado: '¿En qué orden suceden los hechos?\n\n«Los aldeanos llevaron el animal a los sabios» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'Cada sabio tocó una parte distinta del elefante', opciones: ORDEN, correcta: 1 },
                    { texto: 'El elefante llegó por primera vez a la aldea', opciones: ORDEN, correcta: 0 },
                    { texto: 'Los sabios discutieron y el elefante huyó', opciones: ORDEN, correcta: 2 },
                ],
                explica: 'Primero llega el elefante a la aldea. Después los aldeanos lo llevan a los sabios (segundo lugar). A continuación cada sabio toca una parte. Finalmente discuten tanto que el elefante se asusta y se va.',
            },
            {
                n: 31, bloque: 'Localizar y obtener información', pagina: 22, tipo: 'opcion',
                enunciado: 'El texto que has leído es de tipo…', opciones: ['narrativo', 'científico', 'publicitario', 'periodístico'], correcta: 'A',
                explica: 'Empieza con «Érase una vez», tiene personajes y cuenta una historia con principio, nudo y final. Es un texto narrativo (un cuento).',
            },
            {
                n: 32, bloque: 'Integrar e interpretar informaciones', pagina: 22, tipo: 'opcion',
                enunciado: 'Imagina que en tu clase ocurre la siguiente situación:\n«Se quiere pintar un mural en el pasillo. Un grupo de niños y niñas quiere dibujar animales, otro prefiere un paisaje y otro quiere un mural de superhéroes. Tras escuchar todas las ideas, se decide que cada grupo pinte una parte. Así, entre todos, logran crear un mural muy colorido, con partes distintas, pero que se ve como una obra completa.»\n\nComparando esta situación con el cuento de los cuatro sabios, ¿crees que ellos actuaron del mismo modo que los alumnos y alumnas de tu clase?',
                opciones: ['Sí, porque ambos lograron crear un dibujo', 'Sí, porque cada persona pensó de forma distinta y eso es lo importante', 'No, porque los sabios no se escucharon entre sí y el alumnado sí lo hizo', 'No, porque el mural del alumnado tenía más colores que el dibujo que harían los sabios'], correcta: 'C',
                explica: 'En la clase escucharon todas las ideas y las unieron en un mural. Los sabios, en cambio, discutieron sin escucharse y no lograron nada. El cuento dice: «Si tan solo… hubieran escuchado con atención a los demás».',
            },
            {
                n: 33, bloque: 'Realizar inferencias directas', pagina: 23, tipo: 'vf',
                enunciado: 'Lee las siguientes afirmaciones sobre los cuatro sabios y señala si son verdaderas o falsas:',
                filas: [
                    { texto: 'Vivían en una ciudad', sol: false },
                    { texto: 'Nacieron siendo ciegos', sol: false },
                    { texto: 'Utilizaron el tacto para conocer el animal', sol: true },
                    { texto: 'Compartieron su conocimiento entre ellos', sol: false },
                ],
                explica: 'Vivían en «una pequeña aldea», no en una ciudad. Quedaron ciegos «debido a un desafortunado accidente», no de nacimiento. «Decidieron tocar al elefante»: usaron el tacto. No compartieron lo que sintieron; justo eso es lo que les faltó.',
            },
            {
                n: 34, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 23, tipo: 'opcion',
                enunciado: 'Según el texto que has leído, ¿qué otro título podría tener?',
                opciones: ['El elefante y la serpiente', 'Cuando la sabiduría no basta', 'El misterio del animal perdido', 'La aldea y el consejo equivocado'], correcta: 'B',
                explica: 'Un buen título resume la enseñanza del cuento. Los sabios sabían mucho, pero no se escucharon y no descubrieron qué era el animal: ser sabio no basta si no escuchas a los demás.',
            },
            {
                n: 35, bloque: 'Integrar e interpretar informaciones', pagina: 23, tipo: 'opcion',
                enunciado: 'En el texto se dice: «Los aldeanos, desconcertados, llevaron al animal ante los cuatro sabios…» ¿Qué significa la palabra «desconcertados» en este contexto?',
                opciones: ['Alegres y sorprendidos', 'Asustados y temerosos', 'Enfadados con los sabios', 'Confundidos o sin saber qué hacer'], correcta: 'D',
                explica: 'Los aldeanos nunca habían visto un elefante y no sabían qué era. Por eso lo llevan a los sabios para que se lo digan. Estaban confundidos, sin saber qué pensar: desconcertados.',
            },
        ],
    },
];

export const DIAG_LENGUA_4EP_2526 = {
    id: 'lengua_4ep_2526',
    materia: 'lengua',
    curso: '4.º Primaria',
    titulo: 'Evaluación de diagnóstico 4.º Primaria · Lengua',
    edicion: 'Curso 2025-2026',
    subtitulo: 'Competencia Específica de Lengua Castellana y Literatura (comprensión oral y escrita)',
    pdf: '/diagnostico/4ep-2526-lengua/prueba.pdf',
    guia: '/diagnostico/4ep-2526-lengua/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 4.º de Educación Primaria 2025-2026 · Lengua Castellana y Literatura (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes; contenido adaptado por el CEFyCA de Aragón). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};
