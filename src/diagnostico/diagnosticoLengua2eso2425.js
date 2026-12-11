// Evaluación de diagnóstico 2.º ESO · Curso 2024-2025 · Competencias específicas de Lengua Castellana y Literatura
// (INEE). Soluciones de la Guía de codificación oficial (v1, 28-04-2025).
// Audio: una sola escucha recortada del mp3 oficial (que traía instrucciones, pausas y dos escuchas), 64 kbps mono.
// La pregunta 13 (equipo) no puntúa y no se incluye. Explicaciones de Pikt.

const F = n => `/diagnostico/2eso-2425-lengua/${n}.webp`;
const ORDEN = ['En primer lugar', 'A continuación', 'Finalmente'];

const T_EXPLORADORA = `LOCUTOR: ¿Hay todavía por descubrir antiguas tumbas, templos escondidos, tesoros ocultos? Vamos a intentar responder a estas preguntas con la valiosa ayuda de Andrea Zamón, de profesión… exploradora. Os habla Luis Mur. Bienvenidos a Caminos a la luna, el programa donde hablamos de lo casi imposible…
LUIS: Licenciada en Historia, arqueóloga e investigadora. Has recorrido medio mundo impartiendo conferencias y has descubierto lugares que estaban ocultos en la jungla, en cuevas y hasta en desiertos. Te agradecemos que hayas hecho una pausa en tus viajes para estar en nuestro programa. Bienvenida, Andrea.
ANDREA: Un placer estar aquí, Luis.
LUIS: Gracias, Andrea. Oye, una pregunta: ¿de verdad quedan todavía sitios por descubrir?
ANDREA: Bueno, siempre hay zonas del mapa, en Asia o en la Polinesia, por ejemplo, donde el ser humano no se ha asentado. Digamos que son zonas de paso.
LUIS: Ya… y, para una investigadora como tú, eh… ¿son sitios interesantes?
ANDREA: Sí, sí, bueno, tienen su interés: pero como historiadora, prefiero los lugares que han estado habitados desde… desde hace siglos: porque en ellos se pueden hallar piezas antiguas, metales, armas milenarias…
LUIS: ¿Tesoros?
ANDREA: Claro, claro: para un investigador, pues cualquier resto del pasado es un tesoro. Pero si te refieres a oro, plata, monedas, etc., se encuentran muy, muy rara vez, y muchas veces por casualidad.
LUIS: Oye, y de la aventura, eh… ¿se puede vivir realmente? ¿Cuál es tu forma de trabajar?
ANDREA: Lo que suelo hacer es preparar un proyecto con otros colegas especialistas en historia y arqueología. En el proyecto calculamos los costes, el tiempo que necesitamos, y… y diseñamos… diseñamos el plan en el calendario. Luego lo presentamos a una universidad. Y ya luego, si lo aprueban, nos ponemos en marcha, en marcha, vamos, y comienza la excavación o el viaje.
LUIS: ¿Y después?
ANDREA: Después ofrecemos los resultados, que pueden ser descubrimientos o piezas antiguas. Por supuesto, al final todo, todo lo publicamos en páginas web de la universidad o en revistas y editoriales… editoriales especializadas, para que la comunidad científica o los aficionados del mundo conozcan el trabajo que hacemos, el trabajo que… que… que venimos realizando.
LUIS: ¿Puede llegar a ser un trabajo… un trabajo peligroso?
ANDREA: Puede serlo, sí. Por derrumbes de tierra, por picaduras de insectos o ataques de otros animales. Y, también, por la amenaza invisible de las trampas.
LUIS: ¡Trampas! ¡Bueno, bueno! Pues yo creo que esto se merece un ejemplo.
ANDREA: Claro que sí. Mira, os voy a contar una aventura un poco fuerte que me ocurrió hace algunos años, cuando una expedición internacional en la que yo participaba exploró un hipogeo, o sea, una tumba construida dentro de la montaña, excavada en la roca. Hay muchísimas en Egipto, y no todas han sido exploradas. Yo entré en una de ellas, con mi casco siempre bien puesto, eh…
LUIS: Claro: me imagino que en sitios así se te puede caer cualquier cosa encima ¿no?
ANDREA: Pues sí. Pero, además, es que en el casco llevo la linterna y… y la cámara grabadora, y así las manos quedan libres. Pues bien, yo iba iluminando un oscuro pasillo abovedado, y llegué a una especie de pared con un hueco en medio: y allí había… lo que quedaba de un esqueleto humano.
LUIS: ¡Ay, madre!
ANDREA: Alguien, siglos antes que yo, había intentado acceder al interior del hipogeo, y se había quedado atrapado en una de las trampas que se ponían contra… contra los saqueadores de tumbas.
LUIS: ¡Uf! ¡Madre mía! ¡Sin duda que es una profesión muy emocionante! ¿La recomendarías?
ANDREA: Mira, al que le gusten los libros y la historia, y además la acción y la aventura, desde luego. Pero tienen que ir juntas las dos cosas: si no se conoce bien la época y el terreno, pues de nada sirve ir dando carreras, saltos por ahí. Hay que dedicarle tiempo: tiempo a la documentación y a la investigación de biblioteca, también.
LUIS: Para terminar: ¿estás participando en algún proyecto ahora mismo?
ANDREA: Pues sí, desde hace dos años colaboro con una universidad francesa en la investigación de las bases secretas que tenían los piratas en el Canal de la Mancha en el siglo XVI.
LUIS: ¡Eso sí que suena a tesoro! ¿eh? ¿Nos hablarás de eso otro día?
ANDREA: Cuando queráis, cuando queráis…
LUIS: Muchísimas gracias, Andrea, por contarnos historias de primera mano sobre esta apasionante profesión.
ANDREA: Gracias a vosotros.
LUIS: Bueno, nos vemos, y nos oímos, en el próximo programa de Caminos a la luna.`;

const PARTES = [
    {
        id: 'exploradora', titulo: 'De profesión, exploradora', emoji: '🧭', color: '#0ea5e9',
        intro: 'Este ejercicio consiste en leer, escuchar y contestar preguntas:\n1. Lee las preguntas (2 minutos).\n2. Escucha el audio (primera vez).\n3. Escribe (1 minuto).\n4. Escucha el audio (segunda vez).\n5. Escribe.',
        notaAudio: 'En la prueba oficial el audio se escucha dos veces. La transcripción se puede ver al terminar.',
        audio: '/diagnostico/2eso-2425-lengua/exploradora.mp3', transcripcion: T_EXPLORADORA,
        figuras: [F('exploradora')],
        items: [
            {
                n: 1, codigo: 'D2SL2401CO01', bloque: 'Localizar y obtener información', pagina: 5, tipo: 'opcion',
                enunciado: '¿Dónde exploró Andrea un hipogeo?', opciones: ['En Asia', 'En Egipto', 'En Francia', 'En Polinesia'], correcta: 'B',
                explica: 'Andrea explica qué es un hipogeo («una tumba construida dentro de la montaña») y añade: «Hay muchísimas en Egipto… Yo entré en una de ellas». Asia y Polinesia salen como zonas de paso y Francia por la universidad con la que colabora.',
            },
            {
                n: 2, codigo: 'D2SL2401CO02', bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones del audio que has escuchado:',
                filas: [
                    { texto: 'Para Andrea, el éxito de una expedición es cuestión de suerte', sol: false },
                    { texto: 'Andrea cree que su profesión necesita entrenamiento físico y mental', sol: true },
                    { texto: 'Los descubrimientos de tesoros, como por ejemplo monedas, son habituales', sol: false },
                ],
                explica: 'Andrea prepara cada expedición con un proyecto, costes y calendario: no lo deja a la suerte. Dice que hacen falta «la acción y la aventura» y también estudio, documentación e investigación: cuerpo y mente. El oro o las monedas «se encuentran muy, muy rara vez».',
            },
            {
                n: 3, codigo: 'D2SL2401CO03', bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'opcion',
                enunciado: '¿Por qué el entrevistador pregunta a Andrea sobre «tesoros» y «trampas»?',
                opciones: ['Porque estas dos palabras interesarán al oyente', 'Porque es aficionado a la historia y la arqueología', 'Porque no cree que queden tesoros por descubrir', 'Porque quiere dedicarse a la exploración en el futuro'], correcta: 'A',
                explica: 'Es un programa de radio. Tesoros y trampas son temas emocionantes que enganchan a quien escucha: el entrevistador pregunta pensando en su público.',
            },
            {
                n: 4, codigo: 'D2SL2401CO04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'elegir',
                enunciado: 'En la entrevista, Andrea explica cómo se organiza un proyecto. Teniendo en cuenta lo que dice, ordena los enunciados.\n\n«Presentar el proyecto a una universidad» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'Calcular los costes y diseñar el plan en el calendario', opciones: ORDEN, correcta: 0 },
                    { texto: 'Publicar el resultado de las investigaciones', opciones: ORDEN, correcta: 2 },
                    { texto: 'Hacer excavaciones o viajes', opciones: ORDEN, correcta: 1 },
                ],
                explica: 'Andrea lo cuenta en orden: primero preparan el proyecto (costes y calendario); «luego lo presentamos a una universidad» (segundo lugar); «si lo aprueban… comienza la excavación o el viaje» (a continuación); «al final todo lo publicamos» (finalmente).',
            },
            {
                n: 5, codigo: 'D2SL2401CO05', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué tipo de texto predomina en el audio que has escuchado?', opciones: ['El diálogo', 'La narración', 'La descripción', 'La argumentación'], correcta: 'A',
                explica: 'Es una entrevista de radio: Luis pregunta y Andrea responde por turnos. Dentro hay un pequeño relato (la tumba), pero lo que predomina es el diálogo.',
            },
            {
                n: 6, codigo: 'D2SL2401CO06', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué significa la expresión «historias de primera mano» en el audio que has escuchado?',
                opciones: ['Historias que se han contado por primera vez', 'Hazañas o aventuras realizadas por primera vez', 'Historias que hay que comprobar si son ciertas o no', 'Historias vividas personalmente por quien las cuenta'], correcta: 'D',
                explica: 'Algo «de primera mano» viene directamente de quien lo vivió, sin intermediarios. Andrea cuenta lo que le pasó a ella misma.',
            },
            {
                n: 7, codigo: 'D2SL2401CO07', bloque: 'Localizar y obtener información', pagina: 7, tipo: 'opcion',
                enunciado: '¿Sobre qué tema colabora Andrea con una universidad francesa?',
                opciones: ['Sobre hipogeos en Oriente', 'Sobre piratas en la zona del Caribe', 'Sobre piratas en el Canal de la Mancha', 'Sobre piratas saqueadores de hipogeos'], correcta: 'C',
                explica: 'Al final dice: «colaboro con una universidad francesa en la investigación de las bases secretas que tenían los piratas en el Canal de la Mancha en el siglo XVI».',
            },
            {
                n: 8, codigo: 'D2SL2401CO08', bloque: 'Realizar inferencias directas', pagina: 7, tipo: 'opcion',
                enunciado: 'Según Andrea: ¿por qué el casco es fundamental en una exploración?',
                opciones: ['Protege la cabeza y lleva aparatos', 'Protege de golpes y desprendimientos', 'Protege de mordiscos, picaduras y arañazos', 'Protege la cabeza y conserva su temperatura'], correcta: 'A',
                explica: 'Luis dice que se te puede caer algo encima y Andrea añade: «además… en el casco llevo la linterna y la cámara grabadora, y así las manos quedan libres». Protege y lleva aparatos: las dos cosas.',
            },
            {
                n: 9, codigo: 'D2SL2401CO09', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 7, tipo: 'opcion',
                enunciado: 'En la entrevista, el sustantivo «tesoro»…',
                opciones: ['para Andrea significa «dedicación al trabajo»', 'para el entrevistador equivale a metales preciosos', 'significa lo mismo para el entrevistador que para Andrea', 'para Andrea equivale al dinero que le pagan por su trabajo'], correcta: 'B',
                explica: 'Luis piensa en oro, plata y monedas. Andrea le corrige: «para un investigador, cualquier resto del pasado es un tesoro». La palabra no significa lo mismo para los dos: para el entrevistador son metales preciosos.',
            },
            {
                n: 10, codigo: 'D2SL2401CO10', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 8, tipo: 'vf',
                enunciado: 'Fíjate en el título del programa, «Caminos a la luna»: ¿por qué es un título apropiado para la entrevista que has oído?',
                filas: [
                    { texto: 'Porque habla de actividades o profesiones con objetivos difíciles de lograr', sol: true },
                    { texto: 'El título sugiere que para dedicarse a ciertas actividades hay que estar un poco loco (o «lunático»)', sol: false },
                    { texto: 'Porque la arqueología y la exploración se practican de noche, con más calma, y a la luz de la luna', sol: false },
                ],
                explica: 'El programa se presenta como «el programa donde hablamos de lo casi imposible»: llegar a la luna es una meta muy difícil. No dice que haya que estar loco ni que se trabaje de noche.',
            },
            {
                n: 11, codigo: 'D2SL2401CO11', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 8, tipo: 'opcion',
                enunciado: '¿Cómo consigue el entrevistador que Andrea aporte un relato interesante a la entrevista?',
                opciones: ['Preguntándole sobre sus estudios', 'Pidiéndole un ejemplo de situación peligrosa', 'Pidiéndole que explique en qué consiste la arqueología', 'Pidiéndole que cuente cómo se aficionó a las exploraciones'], correcta: 'B',
                explica: 'Cuando Andrea habla de las trampas, Luis dice: «Pues yo creo que esto se merece un ejemplo». Así Andrea cuenta la aventura del hipogeo y el esqueleto.',
            },
            {
                n: 12, codigo: 'D2SL2401CO12', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 8, tipo: 'vf',
                enunciado: '¿Por qué te puedes fiar de la información que Andrea da en esta entrevista?',
                filas: [
                    { texto: 'Porque lo explica todo muy bien y se expresa con claridad', sol: false },
                    { texto: 'Porque se puede comprobar todo en publicaciones oficiales y páginas web', sol: true },
                    { texto: 'Porque no dice que su trabajo sea ideal, sino que nos habla también de la parte negativa', sol: false },
                ],
                explica: 'Hablar bien no hace que algo sea verdad. Lo que da fiabilidad es poder comprobarlo: Andrea dice que todo lo publican en webs de la universidad y revistas especializadas.',
            },
        ],
    },
    {
        id: 'luces', titulo: 'Luces de bahía', emoji: '🚢', color: '#c2410c',
        titularTexto: 'Luces de bahía',
        intro: `Cerca del río hay una pequeña cabaña donde se alquilan barcas. El dueño es un hombre solitario y reservado, pero se dice que, en sus buenos tiempos, fue capitán de crucero.
Era entonces un capitán alegre y desenfadado que se preocupaba de que sus pasajeros disfrutaran del viaje. Les mostraba las islas que iban apareciendo en el horizonte y les explicaba cómo eran sus gentes y su paisaje. Incluso les cantaba canciones populares, acompañado de su guitarra. Los pasajeros siempre volvían encantados del viaje.
En una de sus muchas travesías por el Mediterráneo, durante un verano muy caluroso, el crucero pasaba junto a la costa italiana. En lugar de ir a dormir a sus camarotes, los pasajeros habían subido a cubierta a tomar algo fresco con el capitán.
—Y esas hermosas luces de bahía que allí se ven —dijo, levantando su vaso de vino—, que parecen un collar de perlas brillantes, es una de las joyas de nuestro recorrido: lástima que solo podamos verla desde lejos.
Una exclamación de decepción recorrió la cubierta. Los pasajeros protestaron: «¿Por qué no nos acercamos un poco más, si es tan bonita?»; «¡Vamos, capitán, si es solo acercarse un poquito!»; «¡No todos tenemos su vista, capitán!», bromeaban.
El capitán dudó. El mar estaba en calma… sí, ¿por qué no? Ordenó virar a babor y pronto las luces del puerto se hicieron más grandes. Los pasajeros comenzaron a aplaudir, agradecidos. De pronto, un enorme crujido sacudió el barco: se había acercado demasiado a la costa y su casco se había encajado en la arena. Hubo que evacuar el crucero y algunos pasajeros resultaron heridos. El capitán fue el último en abandonar su puesto, antes de que la nave se volcara y se hundiera.
Ahora, a solas en su cabaña, el viejo capitán cuida las barcas y, en las noches estrelladas, se le oye silbar melodías de viejas canciones mediterráneas.`,
        figuras: [F('luces')], portada: F('luces'),
        items: [
            {
                n: 14, codigo: 'D2SL2402CE01', bloque: 'Localizar y obtener información', pagina: 12, tipo: 'opcion',
                enunciado: '¿Dónde ocurren los hechos de esta historia?', opciones: ['En el océano Atlántico', 'En el mar Mediterráneo', 'En algunas islas mediterráneas', 'En la costa de la península ibérica'], correcta: 'B',
                explica: 'El texto dice: «En una de sus muchas travesías por el Mediterráneo… el crucero pasaba junto a la costa italiana». Es el mar Mediterráneo, no la costa española ni una isla.',
            },
            {
                n: 15, codigo: 'D2SL2402CE02', bloque: 'Realizar inferencias directas', pagina: 12, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones:',
                filas: [
                    { texto: 'El capitán se atrevió a acercar el barco por complacer a los pasajeros', sol: true },
                    { texto: 'El capitán tenía curiosidad por ver las luces, y por eso acercó el barco', sol: false },
                    { texto: 'Aunque sabían que era peligroso, los pasajeros querían acercarse a la costa', sol: false },
                ],
                explica: 'El capitán duda y se acerca porque los pasajeros protestan y se lo piden. Él ya conocía las luces. Los pasajeros no sabían que fuera peligroso: lo pedían como un capricho («si es solo acercarse un poquito»).',
            },
            {
                n: 16, codigo: 'D2SL2402CE03', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 12, tipo: 'opcion',
                enunciado: 'Los hechos que se cuentan en el texto transcurren en pasado y en presente: ¿qué estructura tiene este texto?',
                opciones: ['Estructura pasado-presente-pasado', 'Estructura presente-pasado-presente', 'Comienza en pasado y acaba en presente', 'Comienza en presente y acaba en pasado'], correcta: 'B',
                explica: 'Empieza en el presente (hoy alquila barcas en una cabaña), vuelve al pasado (cuando era capitán y el naufragio) y termina otra vez en el presente («Ahora, a solas en su cabaña…»).',
            },
            {
                n: 17, codigo: 'D2SL2402CE04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: 'Las luces de la costa parecen «un collar de perlas brillantes»: ¿por qué es una buena comparación literaria?',
                opciones: ['Porque la perla es valiosa, como el barco del capitán', 'Porque los marineros adornaron el puerto con perlas', 'Porque las luces van en hilera, como un collar de perlas', 'Porque el crucero parecía una gran perla llena de luces'], correcta: 'C',
                explica: 'Las luces del puerto, vistas de lejos, son puntos brillantes en fila a lo largo de la costa, igual que las perlas de un collar. La comparación se basa en ese parecido.',
            },
            {
                n: 18, codigo: 'D2SL2402CE05', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 13, tipo: 'vf',
                enunciado: 'Los pasajeros quieren convencer al capitán de que se acerque a la costa. Para ello, usan varios argumentos. Señala si son verdaderas o falsas estas afirmaciones:',
                filas: [
                    { texto: 'Cuando algo es bonito o hermoso, hay que acercarse todo lo que se pueda, para verlo bien', sol: true },
                    { texto: 'La aventura y el riesgo es lo primero, y lo excitante es acercarse a la costa todo lo que se pueda, a pesar de los peligros, para vivir el viaje intensamente', sol: false },
                    { texto: 'Hay gente que tiene buena vista, y otros en cambio no ven bien de lejos: no es justo que estos no puedan ver algo bonito porque está lejos', sol: true },
                ],
                explica: 'Los argumentos que usan son: «¿Por qué no nos acercamos un poco más, si es tan bonita?» (la primera) y «¡No todos tenemos su vista, capitán!» (la tercera). Nunca hablan de buscar riesgo ni aventura.',
            },
            {
                n: 19, codigo: 'D2SL2402CE06', bloque: 'Localizar y obtener información', pagina: 13, tipo: 'opcion',
                enunciado: '¿Por qué naufragó el barco?',
                opciones: ['Porque el viento de una tormenta lo volcó', 'Porque chocó contra otra embarcación en la bahía', 'Porque golpeó en la arena y ya no se pudo mover', 'Porque se quedó sin combustible cerca de la playa'], correcta: 'C',
                explica: '«Se había acercado demasiado a la costa y su casco se había encajado en la arena». El mar estaba en calma, así que no fue una tormenta.',
            },
            {
                n: 20, codigo: 'D2SL2402CE07', bloque: 'Realizar inferencias directas', pagina: 13, tipo: 'opcion',
                enunciado: '¿Cuál de estas afirmaciones se corresponde con el texto?',
                opciones: ['El texto es un relato sobre un personaje', 'El texto describe paisajes marinos, islas y costas', 'El capitán habla consigo mismo: es un monólogo', 'Predomina la argumentación, la defensa de una idea'], correcta: 'A',
                explica: 'Cuenta la historia del capitán: cómo era, qué le pasó y cómo vive ahora. Es un relato (narración) centrado en un personaje.',
            },
            {
                n: 21, codigo: 'D2SL2402CE08', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 14, tipo: 'vf',
                enunciado: 'En el texto se describe al capitán como una persona despreocupada y alegre. Esta caracterización del personaje es adecuada para la narración porque…',
                filas: [
                    { texto: 'hace creíble que el capitán se descuide y sea capaz de cometer un grave error en su trabajo', sol: true },
                    { texto: 'nos habla de la fuerte personalidad del capitán, lo que sugiere que la culpa del accidente no es suya, sino de los pasajeros', sol: false },
                    { texto: 'nos sugiere que el capitán es capaz de crear un ambiente de confianza, lo que favorece que los pasajeros se animen a plantear propuestas, aunque sean peligrosas', sol: true },
                ],
                explica: 'Un capitán despreocupado puede tomar una decisión arriesgada; y uno alegre y cercano hace que los pasajeros se atrevan a pedirle cosas. Las dos cosas preparan el accidente. Pero la decisión fue suya: no se le quita la culpa.',
            },
            {
                n: 22, codigo: 'D2SL2402CE09', bloque: 'Realizar inferencias directas', pagina: 14, tipo: 'opcion',
                enunciado: '¿Con qué mito se relaciona claramente el texto que has leído?',
                opciones: ['Con el castigo eterno: el barco se volverá a hundir', 'Con el mito del gigante Cíclope, que vivía en una isla', 'Con las sirenas, que llevan al desastre a los navegantes', 'Con el mito de El Dorado: una tierra llena de riquezas'], correcta: 'C',
                explica: 'En el mito, las sirenas atraen a los marineros hacia la costa con algo bello (su canto) y los barcos naufragan. Aquí, las bellas luces de la bahía atraen al barco hasta encallarlo.',
            },
        ],
    },
    {
        id: 'desvan', titulo: 'El desván', emoji: '🕯️', color: '#9333ea',
        titularTexto: 'El desván',
        intro: `En el viejo caserón donde Miriam pasaba las vacaciones con su familia, los largos días de verano eran siempre iguales: por la mañana, compras en el pueblo y juegos en el jardín; por la tarde, siesta y lectura en el salón.
Un día descubrieron que ya no quedaban libros sin leer en la vieja biblioteca, así que la tía de Miriam le pidió que fuera al desván a buscar más. A Miriam la idea no le gustaba un pelo, pero ella era la única persona capaz de hacerlo. Su tía no podía subir escaleras y su hermano Toño era demasiado pequeño, y decía que le daba miedo aquel lugar lleno de polvo, baúles y juguetes abandonados donde a veces se oían ruidos extraños.
Miriam se decidió y comenzó a subir escalones. Cuando llegó al desván, sacó del bolsillo la fría y oxidada llave, y la puerta se abrió con una especie de lamento.
Miriam penetró en el desván con una bolsa de tela en la mano. Lamentó no haber llevado la linterna, aunque sus ojos se adaptaron pronto a la poca luz que entraba por un ventanuco. Amontonados en los rincones, o caídos por el suelo, había baúles, cajas, bultos tapados por sábanas polvorientas que podían ser jaulas, espejos y muebles variopintos. Sentada sobre un arcón, entre telarañas, una muñeca antigua parecía mirarla con una extraña sonrisa. Finalmente, bajo un escritorio de madera, descubrió la caja de los libros. Se agachó, abrió la bolsa y estaba empezando a llenarla cuando oyó cómo la puerta del desván se cerraba de golpe y una triste vocecilla decía su nombre:
—Miiiiiiiriam…
A Miriam se le heló la sangre en las venas. Durante unos segundos no se atrevió ni a pestañear. Sintió que unos pasos se acercaban lentamente, y notó con claridad que algo respiraba y se movía a su lado.
Al fin, reuniendo todo su valor, giró la cabeza y abrió los ojos.
Agachado junto a ella, nervioso, pero decidido, su hermano Toño ayudaba a echar libros en la bolsa.`,
        figuras: [F('desvan')], portada: F('desvan'),
        items: [
            {
                n: 23, codigo: 'D2SL2404CE01', bloque: 'Localizar y obtener información', pagina: 16, tipo: 'opcion',
                enunciado: '¿Dónde pasan los días de verano los personajes del texto?', opciones: ['En la vieja biblioteca', 'Siempre en el desván', 'En el jardín y en el desván', 'En el salón, en el jardín y en el pueblo'], correcta: 'D',
                explica: 'El primer párrafo: «por la mañana, compras en el pueblo y juegos en el jardín; por la tarde, siesta y lectura en el salón». Al desván solo sube Miriam un día.',
            },
            {
                n: 24, codigo: 'D2SL2404CE02', bloque: 'Realizar inferencias directas', pagina: 16, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones:',
                filas: [
                    { texto: 'En la biblioteca no había ningún libro', sol: false },
                    { texto: 'El hermano de Miriam era menor que ella', sol: true },
                    { texto: 'Miriam entró muy tranquila en el desván', sol: false },
                ],
                explica: 'En la biblioteca había libros, pero ya los habían leído todos («no quedaban libros sin leer»). Toño «era demasiado pequeño», así que es menor. A Miriam «la idea no le gustaba un pelo»: no entró tranquila.',
            },
            {
                n: 25, codigo: 'D2SL2404CE03', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 16, tipo: 'opcion',
                enunciado: '¿Cuál de estas afirmaciones se corresponde con el texto que has leído?',
                opciones: ['Es un relato sobre lo que hacen unos personajes', 'El texto informa de las ventajas de tener un desván', 'El texto da instrucciones para buscar algo en un desván', 'Está escrito para defender la importancia de la lectura'], correcta: 'A',
                explica: 'Es una narración: cuenta lo que hacen Miriam, su tía y Toño, con un narrador, un lugar y un final sorpresa. No informa, no da instrucciones ni defiende una idea.',
            },
            {
                n: 26, codigo: 'D2SL2404CE04', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: 'En el texto se dice que en el desván había «muebles variopintos»: ¿qué significa aquí variopintos?',
                opciones: ['Que eran muebles muy caros', 'Que eran muebles rotos y polvorientos', 'Que eran muebles usados por varias personas', 'Que eran muebles de diferentes tamaños y formas'], correcta: 'D',
                explica: '«Variopinto» significa variado, muy diferente entre sí (de muchos tipos, tamaños, formas o colores). En el desván había de todo, mezclado.',
            },
            {
                n: 27, codigo: 'D2SL2404CE05', bloque: 'Realizar inferencias directas', pagina: 17, tipo: 'vf',
                enunciado: 'Después de pensarlo, Miriam se decide a subir al desván. Señala si son verdaderas o falsas estas afirmaciones sobre esta decisión:',
                filas: [
                    { texto: 'Miriam sube porque le gustan las aventuras, y subir al desván es una gran aventura', sol: false },
                    { texto: 'Miriam no quiere subir, pero se decide a hacerlo entre otras razones porque hace falta coger libros', sol: true },
                    { texto: 'Miriam preferiría no subir al desván, pero lo hace porque sus familiares no quieren o no pueden hacerlo', sol: true },
                ],
                explica: 'A Miriam no le apetece nada («no le gustaba un pelo»). Sube porque se han acabado los libros y porque su tía no puede subir escaleras y Toño, pequeño, tiene miedo: era «la única persona capaz de hacerlo».',
            },
            {
                n: 28, codigo: 'D2SL2404CE06', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: '¿Cuál es la intención principal del emisor del texto con la aparición de una vocecilla que dice el nombre de Miriam?',
                opciones: ['Crear un momento de máxima tensión', 'Aclarar el misterio de los fantasmas del desván', 'Convencer de que existen sucesos paranormales', 'Ofrecer una moraleja: nunca te fíes de tus hermanos'], correcta: 'A',
                explica: 'La puerta se cierra de golpe, una voz triste la llama y algo respira a su lado: el autor busca que el lector pase miedo justo antes del final sorpresa. Es el momento de máxima tensión.',
            },
            {
                n: 29, codigo: 'D2SL2404CE07', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: 'Cuando Miriam entra en el desván, ve «una muñeca antigua» que «parecía mirarla con una extraña sonrisa»: ¿qué efecto produce esta personificación?',
                opciones: ['De inquietud o misterio', 'De relajación o tranquilidad', 'Un efecto cómico: la risa de la muñeca', 'De complicidad: por fin Miriam encuentra una amiga'], correcta: 'A',
                explica: 'Personificar es dar a un objeto rasgos de persona. Una muñeca vieja que «parece mirarte» con una sonrisa «extraña», entre telarañas y casi a oscuras, da inquietud: aumenta el misterio.',
            },
        ],
    },
    {
        id: 'bosques', titulo: 'Día internacional de los bosques', emoji: '🌲', color: '#16a34a',
        intro: 'Lee con atención esta infografía (fuente: FAO y ONU; publicada por el Ministerio para la Transición Ecológica y el Reto Demográfico).',
        figuras: [F('bosques')],
        items: [
            {
                n: 30, codigo: 'D2SL2406CE01', bloque: 'Localizar y obtener información', pagina: 20, tipo: 'opcion',
                enunciado: '¿Qué proporción de la población mundial emplea la madera en su cocina y para calentarse?', opciones: ['Más de la mitad', 'Dos terceras partes', 'Un tercio de la población', 'Un 50 por ciento de la población'], correcta: 'C',
                explica: 'La infografía dice: «1/3 de la población mundial usa su madera para cocinar y calentarse». 1/3 es un tercio.',
            },
            {
                n: 31, codigo: 'D2SL2406CE02', bloque: 'Realizar inferencias directas', pagina: 20, tipo: 'opcion',
                enunciado: 'En la parte inferior de la infografía se dice: «1600 millones de personas dependen de ellos para su sustento»: ¿a quién se refiere con «ellos»?', opciones: ['A los bosques', 'A los medicamentos', 'A los recursos renovables', 'A los animales de los bosques'], correcta: 'A',
                explica: '«Ellos» sustituye a algo masculino y plural que es el tema de toda la infografía: los bosques. La frase sigue: «en forma de comida, medicina o energía», que es lo que dan los bosques.',
            },
            {
                n: 32, codigo: 'D2SL2406CE03', bloque: 'Realizar inferencias directas', pagina: 20, tipo: 'opcion',
                enunciado: 'Selecciona una de estas opciones relacionadas con el contenido del texto:',
                opciones: ['Predomina la emoción: es un texto poético', 'Es un texto descriptivo con abundantes imágenes', 'Es un texto expositivo-informativo sobre los bosques', 'Es un texto narrativo sobre la historia de los bosques'], correcta: 'C',
                explica: 'La infografía da datos objetivos (13 millones de hectáreas, 30 %, 80 %…) para informar sobre los bosques. Es un texto expositivo-informativo; las imágenes solo acompañan.',
            },
            {
                n: 33, codigo: 'D2SL2406CE04', bloque: 'Realizar inferencias directas', pagina: 21, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones:',
                filas: [
                    { texto: 'En la infografía se sugiere que, en general, abusamos de las medicinas', sol: false },
                    { texto: 'Entre otras razones, los bosques son importantes para ciertos medicamentos, el agua y las especies animales', sol: true },
                    { texto: 'Los bosques proporcionan más de la mitad de la energía renovable mundial', sol: false },
                ],
                explica: 'No habla de abusar de medicinas, solo de que 1/4 vienen de plantas de los bosques. Sí habla de medicamentos, del 75 % del agua dulce y del 80 % de la biodiversidad. La energía renovable es el 40 %, menos de la mitad.',
            },
            {
                n: 34, codigo: 'D2SL2406CE05', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 21, tipo: 'vf',
                enunciado: '¿Qué se quiere conseguir con esta infografía? Contesta verdadero o falso:',
                filas: [
                    { texto: 'Celebrar el Día Internacional de los Bosques animando a la gente a que visite las zonas forestales', sol: false },
                    { texto: 'Concienciar de la importancia que tienen los bosques para gran parte de la población mundial', sol: true },
                    { texto: 'Aconsejar el uso de un recurso natural, la madera, para cocinar y calentarse', sol: false },
                ],
                explica: 'No invita a visitar bosques ni a usar madera: da datos de todo lo que nos aportan (y de lo que se pierde cada año) para que seamos conscientes de su importancia.',
            },
            {
                n: 35, codigo: 'D2SL2406CE06', bloque: 'Integrar e interpretar ideas e informaciones', pagina: 21, tipo: 'opcion',
                enunciado: 'En el texto se dice que millones de personas necesitan los bosques «para su sustento»: ¿qué significa aquí la palabra sustento?',
                opciones: ['Significa «ahorro» o «reserva»', 'Quiere decir «para su uso exclusivo»', 'Es una palabra equivalente a «comercio»', 'Significa lo mismo que «cosas indispensables»'], correcta: 'D',
                explica: 'El sustento es lo necesario para vivir. La frase lo aclara: «en forma de comida, medicina o energía», cosas indispensables.',
            },
            {
                n: 36, codigo: 'D2SL2406CE07', bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 22, tipo: 'vf',
                enunciado: '¿Por qué nos podemos fiar de la información que nos da esta infografía? Contesta verdadero o falso:',
                filas: [
                    { texto: 'Porque se da bastante información en poco espacio', sol: false },
                    { texto: 'Porque cita el origen o «fuente» de los datos (la FAO y la ONU) y porque la publica un organismo oficial (un ministerio)', sol: true },
                    { texto: 'Porque la información está muy bien organizada, con datos claros y con imágenes', sol: false },
                ],
                explica: 'Lo que hace fiable un texto es su fuente, no lo bonito u ordenado que esté. Arriba pone «Fuente: FAO y ONU» y abajo aparece el logo del Ministerio.',
            },
            {
                n: 37, codigo: 'D2SL2406CE08', bloque: 'Localizar y obtener información', pagina: 22, tipo: 'vf',
                enunciado: 'Atendiendo a la información que se da en la infografía, contesta verdadero o falso:',
                filas: [
                    { texto: 'Los bosques cubren el 30 % de la superficie de tierra del planeta', sol: true },
                    { texto: 'Los bosques nos proporcionan el 40 % de la energía total mundial', sol: false },
                    { texto: 'Todos los medicamentos provienen de plantas y de árboles de los bosques', sol: false },
                ],
                explica: 'El 30 % es exacto. El 40 % es de la energía RENOVABLE, no de toda la energía. Y son 1/4 de los medicamentos modernos, no todos.',
            },
        ],
    },
];

export const DIAG_LENGUA_2ESO_2425 = {
    id: 'lengua_2eso_2425',
    materia: 'lengua',
    curso: '2.º ESO',
    titulo: 'Evaluación de diagnóstico 2.º ESO · Lengua',
    edicion: 'Curso 2024-2025',
    subtitulo: 'Competencias Específicas de Lengua Castellana y Literatura (comprensión oral y escrita)',
    pdf: '/diagnostico/2eso-2425-lengua/prueba.pdf',
    guia: '/diagnostico/2eso-2425-lengua/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 2.º ESO 2024-2025 · Lengua Castellana y Literatura (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes). Infografía del Día Internacional de los Bosques (FAO, ONU, MITECO). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};
