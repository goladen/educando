// Evaluación de diagnóstico 4.º Primaria · Curso 2024-2025 · Competencias específicas de Lengua Castellana y Literatura
// (INEE). Soluciones de la Guía de codificación oficial (v1, 25-04-2025).
// Los dos audios venían en un único mp3 (instrucciones + pausas + cada audio dos veces): aquí está una sola escucha
// de cada uno, recortada con ffmpeg y recomprimida a 64 kbps mono. La pregunta 14 (equipo) no puntúa y no se incluye.

const F = n => `/diagnostico/4ep-2425-lengua/${n}.webp`;
const A = n => `/diagnostico/4ep-2425-lengua/${n}.mp3`;
const ORDEN = ['En primer lugar', 'A continuación', 'Finalmente'];
const PASOS = 'Este ejercicio consiste en leer, escuchar y contestar preguntas:\n1. Lee las preguntas (2 minutos).\n2. Escucha el audio.\n3. Contesta (1 minuto).\n4. Escucha el audio otra vez.\n5. Repasa tus respuestas.';
const NOTA = 'En la prueba oficial el audio se escucha dos veces. La transcripción se puede ver al terminar.';

const T_ADIVINA = `¿En qué juego puedes saltar a caballo, ir de lado, de frente y en todas direcciones, correr rápido o ir pasito a pasito? ¿Adivinas en qué juego tienes que hacer planes, diseñar estrategias, vigilar el reloj y controlar las emociones, todo a la vez y todo el tiempo? Y además de todo esto: ¿en qué juego puedes hacer magia, y convertir una pieza muy pequeña en una muy grande y poderosa, solo con tocarla?
Seguramente lo hayas adivinado: este juego es el ajedrez. Cada jugador tiene 16 piezas: caballos, alfiles, peones, torres, rey y reina, y cada pieza se mueve «a su manera», unos más y otros menos, pero siempre intentando crear peligro e inventar jugadas imaginativas. Porque el ajedrez no va solo de ganar: va de tener memoria, creatividad y mucha técnica. Además, puedes expresar tu personalidad, jugando a la defensa, al ataque, creando problemas, y mejorando la posición de tus piezas, teniendo siempre un gran respeto a tu oponente.
Sobre este juego mágico y creativo, encontrarás también variados libros y artículos interesantes, y muchas, muchas partidas de grandes jugadores y jugadoras del ajedrez. Con este material, un tablero y unas piezas, puedes pasar horas y horas jugando solo, contra otra persona o, también, contra varias, si participas en alguno de los muchos torneos que hay todo el año para gente de todas las edades, solo o en equipo.
Así que hagamos el primer movimiento sobre el tablero y… ¡que comience la aventura!`;

const T_LEON = `Después de un largo día de caza, un león se echó a descansar debajo de un árbol. Cuando se estaba quedando dormido, unos ratones se atrevieron a salir de su madriguera y se pusieron a jugar a su alrededor.
De pronto uno de los ratones, que se llamaba Remy y era el más travieso, tuvo la ocurrencia de esconderse entre la melena del gran felino, con tan mala suerte que lo despertó. Muy malhumorado por ver su descanso interrumpido, el león atrapó al ratón entre sus garras y dijo dando un rugido: —¿Cómo te atreves a interrumpir mi sueño, insignificante ratón? ¡Voy a comerte para que aprendas la lección!
El ratón, que estaba tan asustado que no podía moverse, le dijo temblando: —Por favor no me mates, león. Yo no quería molestarte. Si me perdonas te estaré eternamente agradecido. Déjame marchar, porque puede que algún día me necesites. El león se rió, mirándole. —Un ser tan diminuto como tú, ¿de qué forma va a ayudarme? ¡Ja, ja, ja! ¡No me hagas reír! Pero el ratón insistió una y otra vez hasta que el león, conmovido, le dejó marchar.
Unos días después, Remy se encontraba explorando entre la arboleda cuando de repente escuchó un rugido lastimero que provenía de un lugar cercano. Movido por la curiosidad, Remy se acercó y se encontró allí al león, que había quedado atrapado en una robusta red. El ratón, decidido a pagar su deuda, le dijo: —No te preocupes, yo te salvaré. Y el león, sin pensarlo le contestó: —Pero cómo, si eres tan pequeño para tanto esfuerzo. El ratón entonces le contestó —las apariencias engañan— y empezó a roer la cuerda de la red deshaciendo todos los nudos uno por uno.
El ratón, finalmente, le dijo: —Días atrás, te burlaste de mí pensando que nada podría hacer por ti en agradecimiento, pero ahora la tortilla ha dado la vuelta y yo te he salvado. El león no tuvo palabras para agradecer al pequeño ratón. Desde este día, los dos fueron amigos para siempre.`;

const PARTES = [
    {
        id: 'adivinanza', titulo: 'Adivina, adivinanza', emoji: '♟️', color: '#0ea5e9',
        intro: PASOS, notaAudio: NOTA, audio: A('adivinanza'), transcripcion: T_ADIVINA,
        figuras: [F('juegos')],
        items: [
            {
                n: 1, codigo: 'D4PL2208CO01', bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'opcion',
                enunciado: '¿Cómo se llama el juego del que se habla en el audio?', opciones: ['La jenga', 'El parchís', 'El ajedrez', 'Las damas'], correcta: 'C',
                explica: 'Después de las adivinanzas, el audio lo dice: «Seguramente lo hayas adivinado: este juego es el ajedrez».',
            },
            {
                n: 2, codigo: 'D4PL2208CO02', bloque: 'Localizar y obtener información', pagina: 5, tipo: 'opcion',
                enunciado: '¿Cuántas piezas tiene cada jugador al comienzo de una partida?', opciones: ['8', '16', '32', '10'], correcta: 'B',
                explica: 'El audio dice: «Cada jugador tiene 16 piezas». (32 son las de los dos jugadores juntos.)',
            },
            {
                n: 3, codigo: 'D4PL2208CO03', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 5, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones según el texto que has escuchado:',
                filas: [
                    { texto: 'En el texto se narran hechos, es como un cuento', sol: false },
                    { texto: 'El texto es un diálogo entre dos jugadores', sol: false },
                    { texto: 'El texto cuenta o expone las virtudes de un juego', sol: true },
                    { texto: 'En el texto hay información sobre las reglas de más de un juego', sol: false },
                ],
                explica: 'No cuenta una historia con personajes, ni hablan dos jugadores: habla una sola voz. Explica todo lo bueno del ajedrez (memoria, creatividad, torneos…). Solo habla del ajedrez, no de otros juegos.',
            },
            {
                n: 4, codigo: 'D4PL2208CO04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 5, tipo: 'opcion',
                enunciado: 'En el texto que has escuchado se dice que cada pieza se mueve «a su manera»: ¿qué quiere decir esto?',
                opciones: ['Las piezas pueden moverse como quieran', 'Todas las piezas se mueven de la misma manera', 'Cada pieza tiene su propia forma de moverse en el tablero', 'Cada pieza puede moverse de diferente manera según el turno'], correcta: 'C',
                explica: 'En el ajedrez cada pieza tiene su movimiento: el caballo salta, el alfil va en diagonal… «A su manera» significa que cada una se mueve de una forma propia, no como quiera.',
            },
            {
                n: 5, codigo: 'D4PL2208CO05', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué finalidad tiene el texto que acabas de escuchar?',
                opciones: ['Narrar la historia de un juego', 'Animarnos a jugar a cualquier juego', 'Ayudar a convertirnos en campeones de un juego', 'Convencernos de las virtudes de un juego en concreto'], correcta: 'D',
                explica: 'Todo el texto cuenta lo bueno del ajedrez y termina animando: «¡que comience la aventura!». Quiere convencernos de que el ajedrez merece la pena. Es un juego en concreto, no cualquiera.',
            },
            {
                n: 6, codigo: 'D4PL2208CO06', bloque: 'Realizar inferencias directas', pagina: 6, tipo: 'vf',
                enunciado: 'Según el texto que has escuchado, señala si son verdaderas o falsas estas afirmaciones sobre las características del juego:',
                filas: [
                    { texto: 'Es un juego sobre todo destinado a los niños', sol: false },
                    { texto: 'Es un juego que depende de la suerte', sol: false },
                    { texto: 'Hay muchos campeonatos de este juego', sol: true },
                    { texto: 'Es un juego que se puede practicar individualmente o en equipo', sol: true },
                ],
                explica: 'Hay torneos «para gente de todas las edades», no solo para niños. No depende de la suerte: hace falta estrategia, memoria y técnica. Habla de «los muchos torneos que hay todo el año». Y se juega «solo o en equipo».',
            },
            {
                n: 7, codigo: 'D4PL2208CO07', bloque: 'Realizar inferencias directas', pagina: 6, tipo: 'opcion',
                enunciado: 'En el texto que has escuchado se dice que el juego «no va solo de ganar»: ¿qué quiere decir esto?',
                opciones: ['Lo importante en este juego es vencer al rival', 'Da igual ganar que perder o que empatar en este juego', 'Si no ganas, en este juego no encuentras nada interesante', 'Ganar es el objetivo, pero hay otras cosas interesantes en el juego'], correcta: 'D',
                explica: '«No va SOLO de ganar»: ganar importa, pero además el ajedrez «va de tener memoria, creatividad y mucha técnica». Hay más cosas interesantes que ganar.',
            },
        ],
    },
    {
        id: 'leon', titulo: 'El león y el ratón', emoji: '🦁', color: '#dc2626',
        intro: PASOS, notaAudio: NOTA, audio: A('leon-raton'), transcripcion: T_LEON,
        figuras: [F('leon')],
        items: [
            {
                n: 8, codigo: 'D4PL2401CO01', bloque: 'Localizar y obtener información', pagina: 9, tipo: 'opcion',
                enunciado: 'Según el texto que acabas de escuchar, ¿cómo era Remy?', opciones: ['Valiente', 'Rebelde', 'Travieso', 'Mentiroso'], correcta: 'C',
                explica: 'El audio lo dice: «uno de los ratones, que se llamaba Remy y era el más travieso».',
            },
            {
                n: 9, codigo: 'D4PL2401CO02', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 9, tipo: 'opcion',
                enunciado: 'El texto que has escuchado es una…', opciones: ['fábula', 'poesía', 'novela', 'entrevista'], correcta: 'A',
                explica: 'Es una historia corta en la que los personajes son animales que hablan y nos deja una enseñanza (aunque seas pequeño puedes ayudar). Eso es una fábula.',
            },
            {
                n: 10, codigo: 'D4PL2401CO03', bloque: 'Realizar inferencias directas', pagina: 9, tipo: 'opcion',
                enunciado: 'Esta historia ocurre en…', opciones: ['una selva', 'una granja', 'un desierto', 'una montaña'], correcta: 'A',
                explica: 'Hay un león que caza, árboles y una arboleda. Los leones salvajes no viven en una granja; el lugar con árboles y animales salvajes es la selva.',
            },
            {
                n: 11, codigo: 'D4PL2401CO04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 9, tipo: 'elegir',
                enunciado: '¿En qué orden suceden los hechos?\n\n«Remy interrumpe el sueño del león» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'El león agradece el gesto del pequeño ratón', opciones: ORDEN, correcta: 2 },
                    { texto: 'El león se echa a descansar bajo un árbol', opciones: ORDEN, correcta: 0 },
                    { texto: 'El león queda atrapado en una red', opciones: ORDEN, correcta: 1 },
                ],
                explica: 'Primero el león se echa a descansar. Después Remy lo despierta (segundo lugar). A continuación, días más tarde, el león queda atrapado en la red. Finalmente, cuando Remy lo libera, el león se lo agradece.',
            },
            {
                n: 12, codigo: 'D4PL2401CO05', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 9, tipo: 'opcion',
                enunciado: 'Elige otro título adecuado para el texto que has escuchado:', opciones: ['El desdichado león', 'El diario de un león', 'Los ratones van de caza', 'Una amistad inesperada'], correcta: 'D',
                explica: 'Un buen título resume la historia. Nadie esperaba que un león y un ratón pudieran ayudarse, y al final «fueron amigos para siempre»: una amistad inesperada.',
            },
            {
                n: 13, codigo: 'D4PL2401CO06', bloque: 'Realizar inferencias directas', pagina: 9, tipo: 'opcion',
                enunciado: '¿Qué quiere decir la expresión «la tortilla ha dado la vuelta» que has escuchado en el texto?',
                opciones: ['Sentir rechazo hacia una situación', 'Demostrar valentía ante una situación', 'Tener una racha de mala suerte continuada', 'Indicar que una situación ha cambiado de manera radical'], correcta: 'D',
                explica: 'Al principio el león tenía al ratón atrapado; al final es el ratón quien salva al león. La situación se ha dado la vuelta por completo, como una tortilla.',
            },
        ],
    },
    {
        id: 'zoovilla', titulo: 'Zoovilla 2025', emoji: '🦒', color: '#65a30d',
        titularTexto: 'ZOOVILLA 2025 · Primer certamen de dibujo infantil',
        intro: `El Ayuntamiento convoca un certamen de dibujo con el fin de elegir el cartel que servirá para anunciar la apertura de un nuevo zoológico en la ciudad que se llamará Zoovilla. Pueden participar en el certamen los niños nacidos en el año 2017.
¡Ánimo! ¡Participa!

REQUISITOS
El tema será «los animales salvajes».
Los dibujos serán originales.
Solo se puede presentar un dibujo.

PLAZOS
Los dibujos se presentarán entre el jueves 1 de mayo y el jueves 15 de mayo de 2025 en el museo de Pintura Infantil.
El jurado estará compuesto por el Alcalde, el Concejal de Cultura y una pintora de reconocido prestigio.
El ganador del certamen se conocerá el día 1 de julio a través de la página web: www.zoovilla.es

PREMIOS
El jurado concederá tres premios. El dibujo elegido como ganador recibirá un premio consistente en una bicicleta de paseo y un abono anual de cuatro personas para visitar el zoo.
El jurado seleccionará otras dos obras que obtendrán, cada una de ellas, un abono anual de dos personas para visitar el zoo.`,
        figuras: [F('zoovilla')], portada: F('zoovilla'),
        items: [
            {
                n: 15, codigo: 'D4PL2401CE01', bloque: 'Localizar y obtener información', pagina: 12, tipo: 'opcion',
                enunciado: '¿Quién convoca el certamen de dibujo?', opciones: ['Zoovilla', 'El Ayuntamiento', 'El Concejal de Cultura', 'Una pintora de reconocido prestigio'], correcta: 'B',
                explica: 'La primera frase del cartel: «El Ayuntamiento convoca un certamen de dibujo». El concejal y la pintora forman parte del jurado; Zoovilla es el nombre del zoo.',
            },
            {
                n: 16, codigo: 'D4PL2401CE02', bloque: 'Realizar inferencias directas', pagina: 12, tipo: 'opcion',
                enunciado: 'En el año en que se celebra el certamen, ¿cuántos años cumplen los niños que se pueden presentar?', opciones: ['8', '9', '10', '12'], correcta: 'A',
                explica: 'Pueden participar los nacidos en 2017 y el certamen es en 2025. 2025 − 2017 = 8 años.',
            },
            {
                n: 17, codigo: 'D4PL2401CE03', bloque: 'Realizar inferencias directas', pagina: 12, tipo: 'opcion',
                enunciado: 'Si una niña presenta al certamen un dibujo que ha calcado de otra…',
                opciones: ['participa en el certamen', 'no puede entrar al zoológico', 'tiene más posibilidades de ganar', 'no cumple los requisitos y es descalificada'], correcta: 'D',
                explica: 'Un requisito es que «los dibujos serán originales». Un dibujo calcado no es original, así que no cumple los requisitos.',
            },
            {
                n: 18, codigo: 'D4PL2401CE04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 12, tipo: 'opcion',
                enunciado: '¿Cuántas personas podrán visitar gratis el zoológico gracias a los premios?', opciones: ['2', '4', '6', '8'], correcta: 'D',
                explica: 'El ganador recibe un abono de 4 personas. Hay otras dos obras premiadas con un abono de 2 personas cada una: 2 + 2 = 4. Total: 4 + 4 = 8 personas.',
            },
            {
                n: 19, codigo: 'D4PL2401CE05', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 12, tipo: 'opcion',
                enunciado: 'De las siguientes palabras, ¿cuál es un sinónimo de «certamen»?', opciones: ['Evento', 'Concurso', 'Exposición', 'Exhibición'], correcta: 'B',
                explica: 'En el certamen se presentan dibujos, un jurado los valora y da premios: es un concurso. Un sinónimo es una palabra que significa lo mismo.',
            },
            {
                n: 20, codigo: 'D4PL2401CE06', bloque: 'Realizar inferencias directas', pagina: 13, tipo: 'opcion',
                enunciado: 'El cartel ganador del certamen servirá para…',
                opciones: ['hacer publicidad del nuevo zoológico', 'preparar la exposición de fin de curso', 'entrar gratis los domingos a visitar el zoológico', 'inculcar el amor y la pasión por la pintura y el dibujo'], correcta: 'A',
                explica: 'El cartel «servirá para anunciar la apertura de un nuevo zoológico»: anunciar es hacer publicidad.',
            },
            {
                n: 21, codigo: 'D4PL2401CE07', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: '¿Durante cuántos días se pueden presentar los dibujos para el certamen?', opciones: ['10', '11', '13', '15'], correcta: 'D',
                explica: 'Del jueves 1 de mayo al jueves 15 de mayo, contando los dos: 1, 2, 3… hasta 15. Son 15 días.',
            },
            {
                n: 22, codigo: 'D4PL2401CE08', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: 'Este texto se ha escrito para…', opciones: ['explicar un hecho', 'describir un suceso', 'informar sobre un evento', 'dar una opinión o punto de vista'], correcta: 'C',
                explica: 'El cartel da la información del certamen: quién puede participar, requisitos, plazos y premios. Informa sobre un evento.',
            },
            {
                n: 23, codigo: 'D4PL2401CE09', bloque: 'Realizar inferencias directas', pagina: 13, tipo: 'vf', etiquetas: ['Sí', 'No'],
                enunciado: 'Señala qué animales podrían aparecer en el cartel del certamen.',
                filas: [
                    { texto: 'Loros y gatos', sol: false },
                    { texto: 'Tigres y jirafas', sol: true },
                    { texto: 'Gallinas y perros', sol: false },
                    { texto: 'Elefantes y gorilas', sol: true },
                ],
                explica: 'El tema es «los animales salvajes»: tienen que ser los dos animales salvajes. Gatos, gallinas y perros son domésticos, así que esas parejas no valen. Tigres, jirafas, elefantes y gorilas son salvajes.',
            },
        ],
    },
    {
        id: 'japon', titulo: 'Japón milenario', emoji: '🗾', color: '#7c3aed',
        titularTexto: 'www.viajesleyva.es · Ofertas de viajes exóticos · Bellezas de Japón',
        intro: `(Página web de VIAJES LEYVA. Menú: Ofertas · Vuelos + hotel · Viajes exóticos · Trenes · Cruceros · Islas · Contacto. En una estrella amarilla con picos: «10% descuento si reservas en la web». En el lateral: Consejos útiles · Geografía del país · Moverte en Japón · Rutas en bicicleta · Naturaleza · Conexiones aéreas con España · Gastronomía japonesa.)

Bellezas de Japón
A unas catorce horas de vuelo desde España se encuentra Japón, un país insular en el este de Asia. La visita a este inmenso país, lleno de contrastes, será una experiencia difícil de olvidar. Su extenso territorio ofrece todos los paisajes imaginables: entornos naturales con imponentes montañas como el monte Fuji, pequeños pueblos tradicionales rodeados de templos budistas o bulliciosos paisajes urbanos con rascacielos futuristas y modernos distritos comerciales como la ciudad de Osaka.
Japón es un lugar atractivo, con el irresistible encanto de una cultura milenaria que nos traslada a los antiguos templos orientales custodiados por los auténticos guerreros japoneses llamados samuráis. Y, aunque hoy Japón se ha convertido en un país moderno, todavía se mantienen vivas algunas tradiciones que hacen de la visita a este lugar algo inolvidable.
La capital de Japón es Tokio. Descubre sus barrios emblemáticos y su sofisticada gastronomía. Si viajas en primavera, parece obligado adentrarse en los jardines de HamaRikyu, en el centro de la ciudad, para admirar la floración de sus cerezos.
Kioto es otra de las ciudades que atrae a un mayor número de visitantes. Descubrir todos los rincones de este maravilloso lugar en unos pocos días puede ser un quebradero de cabeza ¡hay tanto por ver! Aquí encontrarás ríos pintorescos donde poder hacer un picnic, ejemplos de arquitectura tradicional y además, podrás alquilar un kimono real, la prenda japonesa tradicional por excelencia.
Déjate enamorar por la belleza de Japón y elige alguno de los circuitos que hemos diseñado especialmente para ti. ¡No deberías perdértelo! Más información sobre lugares de interés en la oficina de turismo japonesa: http//www.turismoenjapon.org`,
        figuras: [F('japon')], portada: F('japon'),
        items: [
            {
                n: 24, codigo: 'D4PL2402CE01', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 16, tipo: 'opcion',
                enunciado: '¿Cuál es el objetivo de la página web que acabas de leer?',
                opciones: ['Describir la geografía de Japón', 'Anunciar una agencia de viajes', 'Promocionar los viajes a Japón', 'Opinar sobre la cultura de Japón'], correcta: 'C',
                explica: 'La página cuenta lo bonito que es Japón y termina: «elige alguno de los circuitos que hemos diseñado… ¡No deberías perdértelo!». Quiere que viajemos a Japón: promociona esos viajes.',
            },
            {
                n: 25, codigo: 'D4PL2402CE02', bloque: 'Localizar y obtener información', pagina: 16, tipo: 'vf',
                enunciado: 'Lee las siguientes afirmaciones y señala si son verdaderas o falsas:',
                filas: [
                    { texto: 'Japón es un país tradicional y moderno a la vez', sol: true },
                    { texto: 'Los jardines HamaRikyu están en Kioto', sol: false },
                    { texto: 'El kimono japonés está reservado para personas nacidas en Japón', sol: false },
                    { texto: 'La palabra samurái designa a los guerreros del antiguo Japón', sol: true },
                ],
                explica: 'Japón «se ha convertido en un país moderno» pero «se mantienen vivas algunas tradiciones». Los jardines HamaRikyu están en Tokio, no en Kioto. En Kioto «podrás alquilar un kimono», así que cualquiera puede ponérselo. Los samuráis eran los «auténticos guerreros japoneses».',
            },
            {
                n: 26, codigo: 'D4PL2402CE03', bloque: 'Realizar inferencias directas', pagina: 16, tipo: 'opcion',
                enunciado: 'Esta página web pertenece a…', opciones: ['la agencia de viajes Leyva', 'la oficina de turismo japonesa', 'una persona enamorada de Japón', 'una japonesa que da a conocer su país'], correcta: 'A',
                explica: 'La dirección es www.viajesleyva.es, el logo dice «Viajes Leyva» y el menú ofrece vuelos, hoteles y cruceros. Es una agencia de viajes. La oficina de turismo solo aparece como enlace al final.',
            },
            {
                n: 27, codigo: 'D4PL2402CE04', bloque: 'Realizar inferencias directas', pagina: 16, tipo: 'opcion',
                enunciado: '¿Dónde aparecerá más información sobre platos típicos de la cocina japonesa?', opciones: ['Naturaleza', 'Consejos útiles', 'Rutas en bicicleta', 'Gastronomía japonesa'], correcta: 'D',
                explica: 'La gastronomía es la cocina y la comida típica de un lugar. Los platos típicos estarán en la sección «Gastronomía japonesa».',
            },
            {
                n: 28, codigo: 'D4PL2402CE05', bloque: 'Localizar y obtener información', pagina: 16, tipo: 'opcion',
                enunciado: 'Según el texto que has leído, ¿en qué ciudad japonesa puedes encontrar rascacielos futuristas?', opciones: ['Kioto', 'Tokio', 'Osaka', 'Japón'], correcta: 'C',
                explica: 'El primer párrafo dice: «paisajes urbanos con rascacielos futuristas y modernos distritos comerciales como la ciudad de Osaka». (Japón es el país, no una ciudad.)',
            },
            {
                n: 29, codigo: 'D4PL2402CE06', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: 'Observa las siguientes imágenes. Según el texto que acabas de leer, ¿cuál corresponde a Tokio?',
                opciones: [{ img: F('q29A') }, { img: F('q29B') }, { img: F('q29C') }, { img: F('q29D') }], correcta: 'C',
                explica: 'De Tokio el texto dice que en primavera hay que visitar los jardines HamaRikyu «para admirar la floración de sus cerezos». La foto C son flores de cerezo.',
            },
            {
                n: 30, codigo: 'D4PL2402CE07', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: 'La expresión «un quebradero de cabeza» que aparece en el texto hace referencia a…', opciones: ['un golpe', 'una rotura', 'una distracción', 'una preocupación'], correcta: 'D',
                explica: 'Ver todo Kioto en pocos días es difícil, «¡hay tanto por ver!». Un quebradero de cabeza es algo que te preocupa o te cuesta resolver, no un golpe de verdad.',
            },
            {
                n: 31, codigo: 'D4PL2402CE08', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: '¿Cuál de las siguientes informaciones podría aparecer en la sección «consejos útiles»?',
                opciones: ['Información sobre el relieve del país', 'Horarios de aviones para llegar a Japón', 'Opciones disponibles para hacer una ruta en bici', 'Validez mínima obligatoria del pasaporte para entrar al país'], correcta: 'D',
                explica: 'Las otras opciones ya tienen su propia sección: el relieve en «Geografía del país», los aviones en «Conexiones aéreas con España» y las bicis en «Rutas en bicicleta». Lo del pasaporte es un consejo útil para preparar el viaje.',
            },
            {
                n: 32, codigo: 'D4PL2402CE09', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: 'Fíjate en el recuadro amarillo con picos que aparece en el texto. ¿Por qué tiene ese color y esa forma?',
                opciones: ['El color empleado queda bien con el fondo', 'Proporciona variedad en las imágenes utilizadas', 'Se utiliza para resaltar aspectos útiles del viaje a Japón', 'Estrategia de venta para llamar la atención del consumidor'], correcta: 'D',
                explica: 'La estrella amarilla anuncia «10% de descuento si reservas en la web». El color llamativo y los picos sirven para que te fijes en la oferta y reserves: es una estrategia para vender.',
            },
        ],
    },
];

export const DIAG_LENGUA_4EP_2425 = {
    id: 'lengua_4ep_2425',
    materia: 'lengua',
    curso: '4.º Primaria',
    titulo: 'Evaluación de diagnóstico 4.º Primaria · Lengua',
    edicion: 'Curso 2024-2025',
    subtitulo: 'Competencias Específicas de Lengua Castellana y Literatura (comprensión oral y escrita)',
    pdf: '/diagnostico/4ep-2425-lengua/prueba.pdf',
    guia: '/diagnostico/4ep-2425-lengua/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 4.º de Educación Primaria 2024-2025 · Lengua Castellana y Literatura (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};
