// Evaluación de diagnóstico 2.º ESO · Curso 2025-2026 · Prueba de Competencia Específica de Lengua Castellana y Literatura
// (INEE, contenido adaptado por el CEFyCA de Aragón). Soluciones de la Guía de codificación oficial (v0, 02-03-2026).
// Parte 1 = comprensión oral con audio (public/diagnostico/2eso-2526-lengua/robot.mp3, recomprimido a 64 kbps mono).
// «pasos»: explicación paso a paso de Pikt.

const F = n => `/diagnostico/2eso-2526-lengua/${n}.webp`;
const ORDEN = ['En primer lugar', 'A continuación', 'Finalmente'];

const TRANSCRIPCION = `(Ruido de fondo: como un zumbido de máquinas continuo, pero suave. Algún sonido de bits que indican que hay botones de mando que se encienden y se apagan. Sonido de abrir y cerrar un micro, cada vez que habla un personaje).
CAPITÁN — Aquí Mercurio III, aquí Mercurio III: ¿me reciben?
VOZ DE MUJER — Te recibimos, Mercurio III: ¿cómo vas por ahí arriba?
CAPITÁN — Podría estar mejor. El motor ha dejado de funcionar.
VOZ DE MUJER — ¿No lo puede reparar el ordenador central?
CAPITÁN — ¿El ordenador central? Los robots solo hacen cosas fáciles.
VOZ DE ROBOT — Eso es injusto capitán. También sé jugar al ajedrez.
CAPITÁN — Encima, respondón.
VOZ DE MUJER — ¿Y qué va a hacer, capitán?
CAPITÁN — Creo que voy a salir yo mismo a repararlo. ¿Cuánto tiempo de oxígeno me queda?
VOZ DE ROBOT — Una hora y veinte minutos, antes de entrar en reserva.
CAPITÁN — Tiempo más que de sobra. ¿Qué herramientas necesito?
VOZ DE ROBOT — Un alicate pequeño; una llave inglesa; un destornillador de estrella y 20 centímetros de ultra cinta adhesiva. Y no olvide los guantes antideslizantes.
VOZ DE MUJER — Bueno, parece que el ordenador central no es tan inútil…
CAPITÁN — Quien va a arreglar el motor soy yo, con mis manos humanas. ¡Abriendo compuerta! (Sonido de puerta automática al abrirse) Tres, dos, uno… ¡Allá voy!
(Sonido de compuerta. Luego silencio y después se oye la respiración del capitán).
CAPITÁN — (Hablando para sí mismo) Bueno, ya estoy flotando en el espacio. Caray ¡qué bonito es el universo! Por muchas horas que me pase mirándolo, nunca me canso de verlo. Qué suerte tengo de ser el capitán del Mercurio III, y poder contemplar esos lejanos planetas relucientes como bolas de billar; esas estrellas que parpadean en la oscuridad; esas nebulosas que laten como un corazón blanco en los rincones de la galaxia; y… ¡Eh! ¡¿Qué es eso?! ¡Una estrella fugaz, como una flecha azul directa hacia los anillos de Saturno! Estaría días enteros contemplando esta belleza. Días enteros, me pasaría mirando todo esto. Días enteros. Días enteros. Días…
(El capitán repite esta última parte de forma cada vez más lenta y cada vez más en voz baja, hasta que se queda dormido. Se le oye respirar y roncar, y este sonido se va oyendo cada vez más bajo hasta que, durante algunos segundos, no se oye nada).
VOZ DE ROBOT — ¿Capitán?
(No hay contestación. Se oye la pesada respiración de alguien que duerme).
VOZ DE ROBOT — ¡Despierte, capitán!
CAPITÁN — (sobresaltándose): ¡Qué! ¡Qué pasa!
VOZ DE ROBOT — ¡Se ha quedado dormido capitán!
CAPITÁN — (despertándose del todo, asustado): ¡El oxígeno! ¿Cuánto oxígeno me queda?
VOZ DE ROBOT — Me temo que poco, capitán.
CAPITÁN — ¿Cómo que poco? ¿Cuánto exactamente? ¡Un robot tiene que hablar con precisión!
VOZ DE ROBOT — ¿Por qué? Hablar con precisión es difícil, y usted dijo que yo solo hacía cosas fáciles.
CAPITÁN — ¿Qué? ¿Te has vuelto loco? ¡Necesito saber si me da tiempo a volver al Mercurio III o si mi cuerpo va a quedar flotando en el espacio para siempre! ¡Cuánto oxígeno me queda, con precisión!
VOZ DE ROBOT — Pero ser preciso es difícil, y, según usted, yo solo hago…
CAPITÁN — (interrumpiéndole) ¡Está bien, está bien! ¡También haces cosas difíciles! ¡Dificilísimas! ¡Hiper-mega-difíciles! Y ahora: ¿Cuánto oxígeno…?
VOZ DE ROBOT — Le queda una hora y diecinueve minutos: solo ha dormido un minuto.
CAPITÁN — (Enfadado, pero aliviado) ¡Maldita sea, qué susto me has dado! (tranquilizándose) En fin, voy a reparar el motor. (Ensimismado) Por dónde tenía el destornillador…
VOZ DE ROBOT — En el bolsillo derecho del pantalón, capitán. ¿Quiere que le ponga música, para relajarse mientras trabaja?
CAPITÁN — Bueno. ¿Por qué no?
(Sonido de música clásica tranquila y ruido metálico de las herramientas del capitán).`;

const PARTES = [
    {
        id: 'robot', titulo: 'Un robot muy complicado', emoji: '🚀', color: '#0ea5e9',
        intro: 'Este ejercicio consiste en leer, escuchar y contestar preguntas:\n1. Lee las preguntas.\n2. Escucha el audio.\n3. Contesta las preguntas.\n4. Escucha el audio otra vez.\n5. Repasa las respuestas.',
        notaAudio: 'En la prueba oficial el audio se escucha dos veces. La transcripción se puede ver al terminar.',
        audio: '/diagnostico/2eso-2526-lengua/robot.mp3',
        transcripcion: TRANSCRIPCION,
        figuras: [F('robot')],
        items: [
            {
                n: 1, bloque: 'Localizar y obtener información', pagina: 5, tipo: 'opcion',
                enunciado: '¿Para qué tiene que salir el capitán del Mercurio III?',
                opciones: ['Para reponer oxígeno', 'Para reparar un motor', 'Para descansar un rato', 'Para observar con calma el universo'], correcta: 'B',
                pasos: ['Al principio el capitán dice: «El motor ha dejado de funcionar».', 'Y luego: «Creo que voy a salir yo mismo a repararlo».', 'Sale para reparar el motor. Mirar el universo es algo que hace una vez fuera, pero no es el motivo de salir.'],
            },
            {
                n: 2, bloque: 'Realizar inferencias directas', pagina: 5, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas afirmaciones según el audio que has escuchado:',
                filas: [
                    { texto: 'El ordenador central cree que jugar al ajedrez es difícil', sol: true },
                    { texto: 'El capitán cree que el ordenador central hace cosas difíciles', sol: false },
                    { texto: 'El ordenador central cree que él solo hace cosas fáciles', sol: false },
                ],
                pasos: [
                    'El capitán dice «Los robots solo hacen cosas fáciles» y el robot responde «Eso es injusto. También sé jugar al ajedrez»: pone el ajedrez como ejemplo de algo difícil → verdadera.',
                    'El capitán piensa lo contrario: que el ordenador solo hace cosas fáciles → falsa (solo lo admite al final, obligado).',
                    'El robot no está de acuerdo con eso; le parece injusto → falsa.',
                ],
            },
            {
                n: 3, bloque: 'Localizar y obtener información', pagina: 5, tipo: 'opcion',
                enunciado: '¿Cuánto tiempo de oxígeno le queda al capitán al salir de la nave Mercurio III?',
                opciones: ['Casi una hora', 'Justo una hora', 'Más de una hora', 'Solo diecinueve minutos'], correcta: 'C',
                pasos: ['El robot dice: «Una hora y veinte minutos, antes de entrar en reserva».', 'Una hora y veinte minutos es más de una hora.', 'Ojo: «diecinueve minutos» aparece al final (una hora y diecinueve), no al salir.'],
            },
            {
                n: 4, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 5, tipo: 'elegir',
                enunciado: 'Ordena los hechos que has escuchado usando estas palabras: En primer lugar · A continuación · Finalmente.\n\n«El capitán contempla la belleza del cosmos» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'El ordenador central despierta al capitán', opciones: ORDEN, correcta: 1 },
                    { texto: 'El capitán informa de una avería en la nave', opciones: ORDEN, correcta: 0 },
                    { texto: 'El capitán admite que el ordenador central puede hacer cosas difíciles', opciones: ORDEN, correcta: 2 },
                ],
                pasos: [
                    'Lo primero que pasa es la llamada por radio: el capitán informa de que el motor se ha roto → En primer lugar.',
                    'Después sale y contempla el cosmos (ya colocado: En segundo lugar) y se queda dormido.',
                    'El robot lo despierta → A continuación.',
                    'Para saber el oxígeno que le queda, el capitán acaba admitiendo que el robot hace cosas difíciles → Finalmente.',
                ],
            },
            {
                n: 5, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué tipo de texto predomina en el audio que has escuchado?',
                opciones: ['Diálogo', 'Narración', 'Descripción', 'Argumentación'], correcta: 'A',
                pasos: ['Todo el audio son personajes hablando entre ellos por turnos (capitán, voz de mujer, robot).', 'No hay un narrador que cuente los hechos: es un diálogo.', 'Hay un trozo descriptivo (cuando mira el universo), pero lo que predomina es el diálogo.'],
            },
            {
                n: 6, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué significa el adjetivo «respondón» en el audio que has escuchado?',
                opciones: ['Que da respuestas muy largas', 'Que responde irrespetuosamente', 'Que le gusta responder preguntas', 'Que responde con mucha educación'], correcta: 'B',
                pasos: ['«Respondón» se dice de quien replica o contesta de malas maneras, sobre todo a un superior.', 'El capitán lo dice cuando el robot le lleva la contraria («Eso es injusto, capitán»).', 'Significa que responde de forma irrespetuosa, no con educación ni con respuestas largas.'],
            },
            {
                n: 7, bloque: 'Realizar inferencias directas', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué teme el capitán cuando despierta?',
                opciones: ['Que no le quede suficiente oxígeno', 'Que no le quede más combustible al Mercurio III', 'Que el ordenador central haya reparado el motor', 'Que no le dé tiempo a contemplar la belleza del cosmos'], correcta: 'A',
                pasos: ['Lo primero que grita al despertar es: «¡El oxígeno! ¿Cuánto oxígeno me queda?».', 'Teme no tener oxígeno suficiente para volver a la nave.'],
            },
            {
                n: 8, bloque: 'Realizar inferencias directas', pagina: 6, tipo: 'opcion',
                enunciado: 'Cuando la voz de mujer le pregunta al capitán qué tal está, este responde: «Podría estar mejor». Con ello quiere decir…',
                opciones: ['que algo no va bien', 'que está muy bien, mejor imposible', 'que todo va mal, pero puede mejorar', 'que todo va bien, pero puede empeorar'], correcta: 'A',
                pasos: ['«Podría estar mejor» es una forma suave de decir que hay un problema.', 'Justo después lo explica: «El motor ha dejado de funcionar».', 'Quiere decir que algo no va bien (no que todo vaya mal).'],
            },
            {
                n: 9, bloque: 'Realizar inferencias directas', pagina: 6, tipo: 'opcion',
                enunciado: '¿Qué busca el capitán cuando dice que el ordenador central «hace cosas difíciles, dificilísimas, hiper-mega-difíciles»?',
                opciones: ['Convencer rápidamente al ordenador central', 'Confundir al ordenador usando palabras difíciles', 'Demostrar que él es más hábil usando el lenguaje', 'Hacer un chiste para que el ordenador central se ría'], correcta: 'A',
                pasos: ['El robot no le dice el oxígeno exacto porque el capitán dijo que solo hacía cosas fáciles.', 'El capitán tiene prisa por saberlo, así que le da la razón exagerando: «difíciles, dificilísimas, hiper-mega-difíciles».', 'Busca convencerlo rápido para que le conteste.'],
            },
            {
                n: 10, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 7, tipo: 'vf',
                enunciado: 'Fíjate en el título del audio, «Un robot muy complicado»: ¿por qué es un título apropiado?',
                filas: [
                    { texto: 'Porque el robot se equivoca continuamente', sol: false },
                    { texto: 'Porque el robot protagonista no acepta lo que otros personajes dicen de él', sol: true },
                    { texto: 'Porque se trata de un robot con una estructura muy simple, pero eficaz', sol: false },
                ],
                pasos: ['El robot no se equivoca: sabe las herramientas, el oxígeno y dónde está el destornillador → falsa.', 'Es «complicado» porque no acepta que digan que solo hace cosas fáciles y se lo hace pagar al capitán → verdadera.', 'El texto no habla de una estructura simple; al contrario, es un robot complicado de tratar → falsa.'],
            },
            {
                n: 11, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 7, tipo: 'opcion',
                enunciado: '¿Por qué el capitán le pregunta al ordenador central si se ha vuelto loco?',
                opciones: ['Porque lo que dice el ordenador le parece genial', 'Porque el ordenador dice palabras incomprensibles', 'Porque no le da una información que antes sí le daba', 'Porque el ordenador quiere ser el nuevo capitán de la nave'], correcta: 'C',
                pasos: ['Antes de salir, el robot le dijo el oxígeno con exactitud: «una hora y veinte minutos».', 'Ahora solo dice «Me temo que poco» y se niega a ser preciso.', 'Al capitán le parece una locura que no le dé un dato que antes sí le daba.'],
            },
            {
                n: 12, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 7, tipo: 'vf',
                enunciado: 'Cuando el capitán sale del Mercurio III, contempla el universo que tiene delante. ¿Para qué lo describe el autor del texto de manera tan poética?',
                filas: [
                    { texto: 'Para demostrar que se puede ser un astronauta y a la vez ser algo poeta', sol: false },
                    { texto: 'Para justificar que, distraído con el bello paisaje, el capitán se quede dormido', sol: true },
                    { texto: 'Para que la persona que oiga la historia comprenda la importancia de los viajes espaciales', sol: false },
                ],
                pasos: ['La descripción poética («Estaría días enteros contemplando esta belleza…») se va haciendo más lenta.', 'Así se entiende que el capitán se relaje y se quede dormido: sirve para la historia → verdadera la segunda.', 'No pretende demostrar que los astronautas son poetas ni hablar de la importancia de los viajes espaciales → falsas.'],
            },
        ],
    },
    {
        id: 'humos', titulo: 'Malos humos', emoji: '🚭', color: '#8b5cf6',
        intro: 'Lee con atención esta infografía del Ministerio de Sanidad sobre el cigarrillo electrónico (adaptación).',
        figuras: [F('infografia')],
        items: [
            {
                n: 13, bloque: 'Localizar y obtener información', pagina: 9, tipo: 'opcion',
                enunciado: 'Según la infografía, los cigarrillos electrónicos…',
                opciones: ['son de un solo uso', 'pueden ser de un solo uso o de más usos', 'son de varios usos si tienen líquido de varios colores', 'a diferencia del cigarrillo tradicional, son de varios usos'], correcta: 'B',
                pasos: ['En «¿Qué es?» la infografía dice: «Pueden ser recargables o de un solo uso».', 'Recargable = de más usos. Por tanto, pueden ser de un solo uso o de más usos.'],
            },
            {
                n: 14, bloque: 'Localizar y obtener información', pagina: 9, tipo: 'opcion',
                enunciado: '¿Qué información del cigarrillo electrónico da esta imagen?',
                figuras: [F('q14')],
                opciones: ['Que despeja la respiración', 'Que es bueno para el corazón', 'Que tiene sustancias tóxicas para el cuerpo', 'Que el cuerpo humano tiene defensas para anular cualquier toxicidad'], correcta: 'C',
                pasos: ['Es un pictograma de peligro: rombo rojo con una persona dañada por dentro.', 'Indica sustancias peligrosas para la salud.', 'Debajo, la infografía dice: «Es una sustancia tóxica y nociva».'],
            },
            {
                n: 15, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 9, tipo: 'opcion',
                enunciado: '¿Qué tipo de texto predomina en esta infografía?',
                opciones: ['La narración', 'La descripción porque tiene imágenes', 'Una mezcla de narración y descripción', 'La exposición porque transmite una serie de datos'], correcta: 'D',
                pasos: ['No cuenta una historia (no es narración).', 'Explica qué es el cigarrillo electrónico y sus efectos, con datos e información objetiva.', 'Eso es un texto expositivo. Que tenga imágenes no lo convierte en descripción.'],
            },
            {
                n: 16, bloque: 'Realizar inferencias directas', pagina: 9, tipo: 'vf',
                enunciado: '¿En qué parte del texto aparece la información esencial?',
                filas: [
                    { texto: 'En el título, con letras en gran tamaño', sol: false },
                    { texto: 'En el centro, donde explica qué es y los efectos que tiene sobre la salud', sol: true },
                    { texto: 'Al final, en la franja amarilla', sol: false },
                ],
                pasos: ['El título solo dice el tema (cigarrillo electrónico), no la información.', 'Lo importante está en el centro: «¿Qué es?» y «Efectos en la salud» → verdadera.', 'La franja amarilla solo lleva el logo del Ministerio → falsa.'],
            },
            {
                n: 17, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 9, tipo: 'opcion',
                enunciado: '¿Por qué es importante que se afirme que el cigarrillo electrónico «emite aerosol»?',
                opciones: ['Porque da olor al cigarrillo', 'Porque es peligroso para la salud', 'Porque aerosol significa vapor de agua', 'Porque es un componente del cigarrillo electrónico'], correcta: 'B',
                pasos: ['La infografía insiste en que «NO es vapor de agua», sino aerosol.', 'Y explica: «El aerosol contiene sustancias tóxicas, algunas pueden generar cáncer».', 'Es importante porque ese aerosol es peligroso para la salud, también para quien está alrededor.'],
            },
            {
                n: 18, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 10, tipo: 'opcion',
                enunciado: '¿Qué significa inocuo en el texto?',
                opciones: ['Que es inofensivo', 'Que no tiene sabor', 'Que está en todas partes', 'Que no tiene un color definido'], correcta: 'A',
                pasos: ['La frase es: «No es inocuo para quien consume ni para las personas de alrededor», y debajo habla de sustancias tóxicas.', '«Inocuo» significa que no hace daño, inofensivo.', 'Decir «no es inocuo» = sí hace daño.'],
            },
            {
                n: 19, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 10, tipo: 'opcion',
                enunciado: '¿Cuál es la intención del emisor de esta infografía?',
                opciones: ['Explicar cómo funciona un cigarrillo electrónico', 'Distinguir entre tabaco y cigarrillo electrónico', 'Presentar los diferentes tipos de cigarrillos que hay', 'Señalar los riesgos para la salud del cigarrillo electrónico'], correcta: 'D',
                pasos: ['El emisor es el Ministerio de Sanidad, que busca proteger la salud.', 'La mayor parte de la infografía son «Efectos en la salud»: tóxico, nocivo, impacto en jóvenes.', 'Su intención es avisar de los riesgos, no explicar cómo funciona.'],
            },
            {
                n: 20, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 10, tipo: 'opcion',
                enunciado: '¿Por qué nos podemos fiar de la información de la infografía?',
                opciones: ['Porque está muy bien organizada', 'Porque las imágenes son muy claras y atractivas', 'Porque las imágenes tienen relación con el texto', 'Porque el responsable es el Ministerio de Sanidad'], correcta: 'D',
                pasos: ['Para saber si una información es fiable hay que mirar la fuente: quién la publica.', 'La publica el Ministerio de Sanidad (aparece arriba, abajo y en el enlace oficial sanidad.gob.es).', 'Que esté bonita u ordenada no la hace verdadera.'],
            },
        ],
    },
    {
        id: 'arenas', titulo: 'Arenas movedizas', emoji: '🏜️', color: '#65a30d',
        titularTexto: 'Arenas movedizas',
        intro: `En este artículo de nuestra revista digital «Excursiones científicas» abordamos hoy el tema de las arenas movedizas.
Aunque las hayamos visto sobre todo en las películas, es posible que alguna vez nos encontremos con arenas movedizas en la vida real. ¿Dónde? En algunas playas, en las selvas, en los pantanos…
¿Cómo son? Hay variedad de arenas movedizas: unas son más densas que otras; las hay más grandes y más pequeñas; y, también, más o menos profundas (en general, no suelen tener más de un metro y medio de profundidad y es fácil flotar en ellas).
No obstante, y por si alguna vez, INADVERTIDAMENTE, metemos la pierna donde no debemos, vamos a dar aquí unos consejos que nos pueden librar de pasar un susto en alguna excursión…
1. No ponerse nervioso. Hay que controlar la respiración, serenarse y examinar las circunstancias.
2. No mover alocadamente los brazos y las piernas, porque agitar las arenas puede provocar un mayor hundimiento del cuerpo.
3. Si es posible, hay que liberarse de cualquier peso añadido que llevemos (una mochila, una bolsa, o incluso unas botas, si son muy pesadas). Así será más difícil que nos hundamos.
4. Tumbarse boca arriba: cuanta más parte de nuestro cuerpo esté en contacto con la superficie de las arenas, mejor flotaremos.
5. Finalmente, si nadie nos puede ayudar desde fuera, hay que intentar salir de las arenas movedizas. Busquemos algo a lo que agarrarnos y, si no hay nada, nos debemos mover muy lentamente hacia la parte que veamos más consistente.
Consejo «de propina»: cuando ya hayas salido y estés sano y salvo…, no dejes de contarlo a tus amistades: ¡es una aventura digna de ser relatada!

Felipe Lorenzo Alsina (investigador principal del Departamento de Geología de la Universidad Científica de Cantabria)
Para más información y lecturas sobre el tema: www.Whatisreallyquicksand? univbon.org; www.lasarenas movidizasensuentorno.org; www.espaciosdeaventura.blogspot.com`,
        figuras: [],
        items: [
            {
                n: 21, bloque: 'Localizar y obtener información', pagina: 13, tipo: 'opcion',
                enunciado: 'En general, ¿qué profundidad suelen tener las arenas movedizas?',
                opciones: ['Superan siempre el metro y medio', 'No suelen superar el metro y medio', 'Varios metros: por eso pueden ser peligrosas', 'Diferentes medidas, pero nunca menos de un par de metros'], correcta: 'B',
                pasos: ['Busca el dato en el tercer párrafo.', 'Dice: «en general, no suelen tener más de un metro y medio de profundidad».', 'Es decir, no suelen superar el metro y medio.'],
            },
            {
                n: 22, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 13, tipo: 'opcion',
                enunciado: '¿Qué predomina en el texto que has leído?',
                opciones: ['La narración de aventuras', 'La exposición de una información', 'La expresión de sentimientos de aventura', 'La argumentación: se aconseja no caminar por ciertas zonas'], correcta: 'B',
                pasos: ['Es un artículo de una revista científica que informa: dónde hay arenas movedizas, cómo son y qué hacer.', 'No cuenta una aventura ni expresa sentimientos: transmite información.', 'Tampoco argumenta para no caminar por esas zonas. Predomina la exposición.'],
            },
            {
                n: 23, bloque: 'Realizar inferencias directas', pagina: 13, tipo: 'opcion',
                enunciado: '¿Por qué palabra o palabras sustituirías «inadvertidamente», para que mantuviera el sentido que tiene en el texto?',
                opciones: ['Alocadamente', 'Relajadamente', 'Sin darte cuenta', 'Tomando precauciones'], correcta: 'C',
                pasos: ['«Advertir» es darse cuenta de algo. «In-» significa «no».', '«Inadvertidamente» = sin darse cuenta.', 'Comprueba en la frase: «si alguna vez, sin darnos cuenta, metemos la pierna donde no debemos» ✔.'],
            },
            {
                n: 24, bloque: 'Realizar inferencias directas', pagina: 13, tipo: 'vf',
                enunciado: 'Si caemos en arenas movedizas:',
                filas: [
                    { texto: 'En algún momento hay que pedir ayuda', sol: false },
                    { texto: 'Sencillamente, hay que nadar con energía hacia una salida', sol: false },
                    { texto: 'Hay que estar tranquilo siempre, es difícil hundirse si se actúa con calma', sol: true },
                ],
                pasos: ['Ningún consejo dice que haya que pedir ayuda; el 5 dice qué hacer «si nadie nos puede ayudar» → falsa.', 'El consejo 2 dice que NO hay que mover alocadamente brazos y piernas → falsa.', 'Consejo 1: no ponerse nervioso; y el texto dice que «es fácil flotar en ellas» → verdadera.'],
            },
            {
                n: 25, bloque: 'Realizar inferencias directas', pagina: 14, tipo: 'opcion',
                enunciado: 'Selecciona una de estas opciones relacionada con el contenido del texto:',
                opciones: ['Describe científicamente las arenas movedizas', 'Enseña a entrar sin peligro en arenas movedizas', 'Explica los errores de los personajes de las películas al caer en arenas movedizas', 'Nos aconseja sobre qué debemos hacer y qué no en caso de caer en arenas movedizas'], correcta: 'D',
                pasos: ['La mayor parte del texto son 5 consejos numerados.', 'Dicen qué hacer (tumbarse, liberarse de peso…) y qué no (ponerse nervioso, moverse alocadamente).', 'No enseña a entrar ni habla de errores de las películas.'],
            },
            {
                n: 26, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 14, tipo: 'elegir',
                enunciado: 'Ordena los pasos que, según el texto, tienes que seguir en caso de caer en arenas movedizas: En primer lugar · A continuación · Finalmente.\n\n«Liberarse de objetos pesados» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'Tumbarse boca arriba', opciones: ORDEN, correcta: 1 },
                    { texto: 'Observar con tranquilidad la situación', opciones: ORDEN, correcta: 0 },
                    { texto: 'Buscar algo a lo que agarrarse', opciones: ORDEN, correcta: 2 },
                ],
                pasos: ['Consejo 1: serenarse y examinar las circunstancias → observar con tranquilidad: En primer lugar.', 'Consejo 3: liberarse de peso (ya colocado, En segundo lugar).', 'Consejo 4: tumbarse boca arriba → A continuación.', 'Consejo 5, que empieza por «Finalmente»: buscar algo a lo que agarrarse.'],
            },
            {
                n: 27, bloque: 'Reflexionar y valorar contenidos e informaciones', pagina: 14, tipo: 'vf',
                enunciado: 'Señala si son verdaderas o falsas estas reflexiones sobre el texto:',
                filas: [
                    { texto: 'Los consejos aparecen en una revista digital y, por eso, no son fiables', sol: false },
                    { texto: 'Esta información es de fiar porque su autor es un investigador universitario', sol: true },
                    { texto: 'Esta información es fiable porque aparecen enlaces para ampliar la información', sol: false },
                ],
                pasos: ['Que algo esté en una revista digital no lo hace ni fiable ni falso: depende de quién lo escribe → falsa.', 'El autor es investigador del Departamento de Geología de una universidad: un experto → verdadera.', 'Poner enlaces no garantiza nada; cualquiera puede poner enlaces (y estos son raros) → falsa.'],
            },
        ],
    },
    {
        id: 'habitacion', titulo: 'El color de tu habitación', emoji: '🎨', color: '#ea580c',
        titularTexto: 'BiEnVeNiDoS aL BLOG DE LAS MIL COSAS: una curiosidad cada día',
        intro: `Hoy en nuestro blog te ofrecemos cuatro pasos para darle colorido a tu habitación:

Paso 1. ¿Qué ambiente va con mi personalidad?
Lo primero: ¿qué te gustaría sentir al entrar en tu habitación?, ¿hay un ambiente que vaya mejor con tu personalidad y carácter? Si buscas un ambiente sobrio y contenido, el blanco y el negro son tus colores. O tal vez prefieres colores cálidos, como los rojos o amarillos, que recuerden un atardecer. Si es la playa tu paisaje favorito, su recreación se consigue con marrones claros, beis, blanco y diferentes sombras de azul.

Paso 2. Sigue la regla 60-30-10
Esta regla hace referencia a las cantidades de cada color: porque no todos los colores tienen la misma presencia. El color principal debe usarse aproximadamente en el 60 % de la habitación, sobre todo en las paredes. El segundo color de la combinación debe usarse en un 30 %, en partes más pequeñas de la estancia como las alfombras, los muebles o el techo. El restante 10 % se reserva para el color de los accesorios y de los muebles más pequeños: para ESTOS DETALLES son frecuentes el cobre, el acero, el dorado, el platino…

Paso 3. Busca inspiración e ideas
Antes de hacer tu diseño, visita espacios exteriores y paisajes diferentes, en la ciudad y en el campo. A veces los edificios o los espacios naturales nos pueden sugerir colores con tonos de piedra, de arena, de distintos tipos de mármol… Si te gusta la historia, puedes recurrir a las tradiciones históricas de decoración en busca de inspiración. Fíjate en esos modelos históricos y quizá te DES DE BRUCES con el esquema ideal de tu habitación.

Paso 4. La luz y los detalles también cuentan
La cantidad de luz que entre en tu habitación puede hacer resaltar más unos colores que otros. La creación de una atmósfera es cuestión de luz y color, y los dos tienen que ir en armonía. También los detalles de color en objetos de la habitación deben ser tenidos en cuenta: el color de un edredón, de la puerta, de la mesa, de las cortinas`,
        figuras: [F('habitacion')],
        items: [
            {
                n: 28, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'opcion',
                enunciado: '¿Cuál es la idea principal del texto?',
                opciones: ['Las tradiciones históricas sirven de inspiración en la decoración', 'Se necesita ser un experto para elegir los colores apropiados de una habitación', 'Los colores primarios deben cubrir al menos el 60 % de la superficie de tu habitación', 'Siguiendo los pasos que aquí se ofrecen, puedes armonizar los colores de tu habitación'], correcta: 'D',
                pasos: ['La idea principal resume TODO el texto, no un detalle.', 'El blog empieza: «te ofrecemos cuatro pasos para darle colorido a tu habitación».', 'A es solo un detalle del paso 3; B y C no lo dice el texto (el 60 % es del color principal, no de los «primarios»).'],
            },
            {
                n: 29, bloque: 'Localizar y obtener información', pagina: 17, tipo: 'opcion',
                enunciado: 'Según el texto que has leído, ¿en qué te puedes inspirar para seleccionar los colores?',
                opciones: ['En el paisaje, en la publicidad y en el cine', 'En la naturaleza, en la ciudad y en la historia', 'En el cine, en el paisaje de la ciudad y en la literatura', 'En las tiendas, en catálogos y en las revistas de moda'], correcta: 'B',
                pasos: ['Busca en el «Paso 3. Busca inspiración e ideas».', 'Habla de espacios naturales y del campo (naturaleza), de edificios de la ciudad y de las tradiciones históricas (historia).', 'No menciona el cine, la publicidad, la literatura ni las tiendas.'],
            },
            {
                n: 30, bloque: 'Localizar y obtener información', pagina: 17, tipo: 'opcion',
                enunciado: '¿Qué tanto por ciento de color se debe emplear para los muebles pequeños de una habitación?',
                opciones: ['Un 10 %', 'Un 30 %', 'Un 50 %', 'Un 60 %'], correcta: 'A',
                pasos: ['Busca en el «Paso 2. Sigue la regla 60-30-10».', '«El restante 10 % se reserva para el color de los accesorios y de los muebles más pequeños».', 'Ojo: el 30 % es para alfombras, muebles (grandes) o techo.'],
            },
            {
                n: 31, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 17, tipo: 'elegir',
                enunciado: 'Ordena los pasos que, según el texto, tienes que seguir para dar color a tu habitación: En primer lugar · A continuación · Finalmente.\n\n«Distribuye la cantidad de los distintos colores» ya está colocado: va EN SEGUNDO LUGAR.',
                frases: [
                    { texto: 'Atiende a la luz y a los detalles de color', opciones: ORDEN, correcta: 2 },
                    { texto: 'Inspírate en diferentes paisajes', opciones: ORDEN, correcta: 1 },
                    { texto: 'Reflexiona sobre cuáles son tus preferencias para el color de tu habitación', opciones: ORDEN, correcta: 0 },
                ],
                pasos: ['Paso 1: ¿qué ambiente va con mi personalidad? → reflexiona sobre tus preferencias: En primer lugar.', 'Paso 2: la regla 60-30-10 → distribuir los colores (ya colocado).', 'Paso 3: busca inspiración en paisajes → A continuación.', 'Paso 4: la luz y los detalles → Finalmente.'],
            },
            {
                n: 32, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 18, tipo: 'opcion',
                enunciado: '¿Cuál es la finalidad del texto que acabas de leer?',
                opciones: ['Indicar a los lectores cómo combinar los colores', 'Dirigir los pasos de los decoradores profesionales', 'Vender el mobiliario de un fabricante de dormitorios', 'Hablar de cómo ambientar con luz y color una habitación'], correcta: 'D',
                pasos: ['El texto no vende nada ni va dirigido a profesionales: habla de «tu habitación».', 'No trata solo de combinar colores: también de la luz (paso 4) y del ambiente.', 'Su finalidad es explicar cómo ambientar la habitación con luz y color.'],
            },
            {
                n: 33, bloque: 'Realizar inferencias directas', pagina: 18, tipo: 'opcion',
                enunciado: 'En el «Paso 2» del texto se dice: «para estos detalles son frecuentes…»: ¿a qué se refiere con «estos detalles»?',
                opciones: ['A cualquier detalle en general', 'A muebles como la cama o un armario', 'A pequeñas pinceladas de pintura en muebles', 'A los accesorios y a los muebles más pequeños'], correcta: 'D',
                pasos: ['«Estos» señala algo que se acaba de nombrar justo antes.', 'Justo antes dice: «el color de los accesorios y de los muebles más pequeños».', 'Por tanto, «estos detalles» son los accesorios y los muebles más pequeños.'],
            },
            {
                n: 34, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 18, tipo: 'opcion',
                enunciado: '¿Qué significa «darse de bruces» en el texto?',
                opciones: ['Golpearse con algo en la cara', 'Chocarse de frente con alguien', 'Encontrarse de repente con un amigo', 'Encontrar de pronto algo que se busca'], correcta: 'D',
                pasos: ['Literalmente, «darse de bruces» es caerse o chocar de cara.', 'Pero en el texto es sentido figurado: «quizá te des de bruces con el esquema ideal de tu habitación».', 'Significa encontrar de repente lo que estabas buscando.'],
            },
            {
                n: 35, bloque: 'Realizar inferencias directas', pagina: 18, tipo: 'opcion',
                enunciado: '¿Qué se puede deducir de la decoración de una habitación?',
                opciones: ['Que vive en ella un artista', 'Los lugares que el dueño ha visitado', 'La profesión del dueño de la habitación', 'La personalidad y los gustos del que vive en ella'], correcta: 'D',
                pasos: ['El paso 1 pregunta: «¿hay un ambiente que vaya mejor con tu personalidad y carácter?».', 'Los colores se eligen según cómo eres y lo que te gusta.', 'Por eso la decoración refleja la personalidad y los gustos de quien vive allí.'],
            },
            {
                n: 36, bloque: 'Integrar e interpretar ideas e informaciones', pagina: 18, tipo: 'vf',
                enunciado: '¿Por qué el texto está en 2.ª persona, hablando de «tú» al lector?',
                filas: [
                    { texto: 'Porque hace más fáciles de entender los conceptos e ideas', sol: false },
                    { texto: 'Porque la 2.ª persona se usa siempre en textos expositivos', sol: false },
                    { texto: 'Porque el consejo se personaliza y es más atractivo para el lector', sol: true },
                ],
                pasos: ['Hablar de «tú» no hace más fáciles los conceptos; las ideas son las mismas → falsa.', 'Los textos expositivos suelen usar la 3.ª persona, no siempre la 2.ª → falsa.', 'Al decir «tu habitación», «tus colores», el lector siente que el consejo es para él: más cercano y atractivo → verdadera.'],
            },
        ],
    },
];

export const DIAG_LENGUA_2ESO_2526 = {
    id: 'lengua_2eso_2526',
    materia: 'lengua',
    curso: '2.º ESO',
    titulo: 'Evaluación de diagnóstico 2.º ESO · Lengua',
    edicion: 'Curso 2025-2026',
    subtitulo: 'Competencia Específica de Lengua Castellana y Literatura (comprensión oral y escrita)',
    pdf: '/diagnostico/2eso-2526-lengua/prueba.pdf',
    guia: '/diagnostico/2eso-2526-lengua/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 2.º ESO 2025-2026 · Lengua Castellana y Literatura (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes; contenido adaptado por el CEFyCA de Aragón). Infografía del Ministerio de Sanidad (adaptación). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones paso a paso son de Pikt.',
    partes: PARTES,
};
