// Evaluación de diagnóstico 4.º Primaria · Curso 2025-2026 · Competencia Específica de Matemáticas
// (INEE, contenido adaptado por el CEFyCA de Aragón). Soluciones de la Guía de codificación oficial (v0, 26-02-2026).
// Explicaciones de Pikt (se parten en pasos al practicar).

const F = n => `/diagnostico/4ep-2526/${n}.webp`;
const FORMAS = ['círculo', 'cuadrado', 'pentágono', 'hexágono', 'rectángulo', 'triángulo'];
const PUESTOS = ['1.º', '2.º', '3.º', '4.º', '5.º'];
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];

const PARTES = [
    {
        id: 'casa', titulo: 'Colaboramos en casa', emoji: '🏠', color: '#0ea5e9',
        intro: 'Sara y su hermano Javier ayudan en casa. Para organizarse mejor, han creado un horario semanal con sus tareas diarias donde han indicado cuánto tiempo dedican a cada actividad y qué día se encargan de algunas cosas, como tender o limpiar.',
        figuras: [F('tareas')],
        items: [
            {
                n: 1, sentido: 'Numérico', bloque: 'Conexiones', pagina: 5, tipo: 'vf',
                enunciado: 'Observa las tablas de las tareas diarias e indica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('tareas')],
                filas: [
                    { texto: 'Las tareas que se hacen el jueves duran la mitad que las que se hacen el lunes', sol: false },
                    { texto: 'Se tarda el doble de tiempo en barrer el salón que en tender la ropa', sol: false },
                ],
                explica: 'El lunes: poner la mesa (10 min) y barrer (15 min) = 25 minutos. El jueves: tender (10 min) y preparar el desayuno (20 min) = 30 minutos. El jueves se tarda MÁS, no la mitad. Barrer son 15 minutos y tender 10: el doble de 10 sería 20, así que tampoco es verdad.',
            },
            {
                n: 2, sentido: 'Espacial', bloque: 'Conexiones', pagina: 5, tipo: 'huecos',
                enunciado: 'Al recoger la habitación, ven muchos objetos con distintas formas geométricas. Escribe su forma al lado de cada objeto:',
                figuras: [F('q2')],
                campos: [
                    { antes: '🖼️ El cuadro:', opciones: FORMAS, sol: ['cuadrado'] },
                    { antes: '🪞 El espejo:', opciones: FORMAS, sol: ['rectángulo'] },
                    { antes: '🕒 El reloj:', opciones: FORMAS, sol: ['círculo'] },
                    { antes: '👕 La percha:', opciones: FORMAS, sol: ['triángulo'] },
                    { antes: '🌈 El juguete de colores:', opciones: FORMAS, sol: ['pentágono'] },
                    { antes: '🌸 El mandala:', opciones: FORMAS, sol: ['hexágono'] },
                ],
                explica: 'Cuenta los lados de cada objeto. El cuadro tiene 4 lados iguales: cuadrado. El espejo tiene 4 lados, dos largos y dos cortos: rectángulo. El reloj es redondo: círculo. La percha tiene 3 lados: triángulo. El juguete tiene 5 lados: pentágono. El mandala tiene 6 lados: hexágono.',
            },
            {
                n: 3, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 5, tipo: 'opcion',
                enunciado: 'Al poner la mesa, Javier coloca 3 platos, 2 vasos y 3 cubiertos por persona. Si hay 4 personas para comer, ¿cuántos objetos coloca en total?',
                figuras: [F('q3')], opciones: ['8', '16', '24', '32'], correcta: 'D',
                explica: 'Primero cuenta los objetos de una persona: 3 + 2 + 3 = 8. Son 4 personas: 8 × 4 = 32 objetos. Ojo: 8 son los de una sola persona.',
            },
            {
                n: 4, sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 6, tipo: 'opcion',
                enunciado: 'La bañera tarda 5 minutos en llenarse. Si en un minuto salen 15 litros de agua, ¿cuántos litros se gastan al llenar la bañera?',
                figuras: [F('q4')], opciones: ['3', '10', '20', '75'], correcta: 'D',
                explica: 'Cada minuto salen 15 litros y está 5 minutos llenándose. Hay que multiplicar: 15 × 5 = 75 litros.',
            },
            {
                n: 5, sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 6, tipo: 'opcion',
                enunciado: 'En una semana, Sara desayuna cereales, fruta, leche y tostadas, como se observa en la imagen. ¿Cuál fue su desayuno más frecuente?',
                figuras: [F('q5')], opciones: ['Tostadas', 'Cereales', 'Leche', 'Fruta'], correcta: 'A',
                explica: 'Cuenta cuántas veces aparece cada desayuno. Tostadas: lunes, miércoles y sábado (3 veces). Fruta: jueves y domingo (2). Cereales: 1. Leche: 1. Lo más frecuente son las tostadas.',
            },
            {
                n: 6, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 6, tipo: 'huecos',
                enunciado: 'Ordena los pasos de la secuencia más indicada para preparar las tostadas. «Coloca el pan en la tostadora» ya está colocado: es el 1.º.',
                campos: [
                    { antes: 'Espera a que el pan se dore →', opciones: PUESTOS, sol: ['2.º'] },
                    { antes: 'Sirve las tostadas en un plato →', opciones: PUESTOS, sol: ['5.º'] },
                    { antes: 'Unta mantequilla u otro ingrediente al gusto →', opciones: PUESTOS, sol: ['4.º'] },
                    { antes: 'Saca el pan tostado con cuidado de no quemarte →', opciones: PUESTOS, sol: ['3.º'] },
                ],
                explica: 'Piensa en lo que haces de verdad en la cocina. 1.º colocas el pan en la tostadora. 2.º esperas a que se dore. 3.º lo sacas con cuidado. 4.º untas la mantequilla. 5.º lo sirves en el plato.',
            },
        ],
    },
    {
        id: 'mascotas', titulo: 'Las mascotas', emoji: '🐶', color: '#dc2626',
        intro: 'A los niños y niñas de cuarto de primaria les gustan mucho los animales. Luis y Zoe han hecho una encuesta para saber qué mascotas tienen los niños de 4.º A y 4.º B.\nTodos los niños y niñas en el aula hablan de los cuidados que necesitan sus mascotas y de las responsabilidades que tienen con ellos.',
        figuras: [F('mascotas')],
        items: [
            {
                n: 7, sentido: 'Numérico', bloque: 'Razonamiento y prueba', pagina: 9, tipo: 'vf',
                enunciado: 'Con los datos de la gráfica, indica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('mascotas')],
                filas: [
                    { texto: 'En 4.º B tienen más perros como mascotas que en 4.º A', sol: false },
                    { texto: 'Los perros son las mascotas más numerosas en los dos grupos', sol: true },
                    { texto: 'Entre los dos grupos tienen un total de 13 gatos de mascotas', sol: false },
                ],
                explica: 'Perros: 4.º A tiene 8 y 4.º B tiene 7, así que 4.º B tiene menos. En los dos grupos la barra de perros es la más alta. Gatos: 7 en 4.º A y 5 en 4.º B, que suman 12, no 13.',
            },
            {
                n: 8, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 9, tipo: 'opcion',
                enunciado: 'Luis quiere llenar su pecera. Actualmente tiene 16 litros de agua y sabe que la pecera llena debe tener 20 litros. ¿Cuál de estas opciones le serviría mejor para rellenar la pecera rellenando el recipiente el menor número de veces posible sin desperdicio de agua?',
                figuras: [F('q8')], opciones: ['Vaso de medio litro', 'Jarra de 1 litro', 'Botella de 2 litros', 'Cubo de 10 litros'], correcta: 'C',
                explica: 'Le faltan 20 − 16 = 4 litros. Con el cubo de 10 litros sobrarían 6: se desperdicia agua. Con la botella de 2 litros: 2 + 2 = 4, solo 2 veces. Con la jarra serían 4 veces y con el vaso 8 veces. Lo mejor es la botella.',
            },
            {
                n: 9, sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 10, tipo: 'vf',
                enunciado: 'Con los datos de la gráfica, si preguntamos sobre sus mascotas a una niña de 4.º A y a un niño de 4.º B elegidos al azar, marca si las siguientes afirmaciones son verdaderas o falsas:',
                figuras: [F('mascotas')],
                filas: [
                    { texto: 'Es imposible que la niña de 4.º A tenga gato', sol: false },
                    { texto: 'Es posible que el niño de 4.º B tenga perro', sol: true },
                    { texto: 'Es imposible que el niño de 4.º B tenga hámster', sol: true },
                ],
                explica: 'En 4.º A hay 7 gatos, así que es posible que la niña tenga gato. En 4.º B hay 7 perros: es posible. En 4.º B no hay ningún hámster (no hay barra), así que es imposible.',
            },
            {
                n: 10, sentido: 'De la medida', bloque: 'Conexiones', pagina: 10, tipo: 'opcion',
                enunciado: 'Zoe tiene un pez. En su pecera tiene indicado el nivel del agua y colocada una regla de medidas. Observa que el agua llega entre la marca B y la marca C, más cerca de la B. (A = 8 litros, B = 14 litros, C = 20 litros)\n¿Cuál sería la mejor estimación de cuántos litros de agua tiene la pecera?',
                figuras: [F('q10')], opciones: ['16', '17', '18', '19'], correcta: 'A',
                explica: 'Entre B (14 litros) y C (20 litros), justo en medio, habría 17 litros. Como el agua está más cerca de la B, tiene menos de 17. La mejor estimación es 16 litros.',
            },
            {
                n: 11, sentido: 'De la medida', bloque: 'Resolución de problemas', pagina: 10, tipo: 'opcion',
                enunciado: 'Daniel tiene un gato y limpia el borde de su arenero, que tiene forma de rectángulo de 50 cm de largo y 35 cm de ancho. Él le da una vuelta completa con un trapo.\n¿Cuántos centímetros recorre Daniel con el trapo alrededor del borde de su arenero?',
                figuras: [F('q11')], opciones: ['85', '100', '170', '200'], correcta: 'C',
                explica: 'Una vuelta completa son los 4 lados del rectángulo (el perímetro): 50 + 35 + 50 + 35 = 170 cm. Ojo: 85 es solo media vuelta.',
            },
            {
                n: 12, sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 11, tipo: 'elegir',
                enunciado: 'Sadia tiene que tomar muchas decisiones para el cuidado de su mascota. En algunas influye el azar y en otras no. Diferencia cada una de ellas:',
                frases: [
                    { texto: 'Le doy los juguetes sin ningún orden. Meto la mano en la cesta y cojo uno cualquiera.', opciones: ['Azar', 'No azar'], correcta: 0 },
                    { texto: 'Le doy de comer dos veces al día: una por la mañana y otra por la tarde.', opciones: ['Azar', 'No azar'], correcta: 1 },
                    { texto: 'El hámster está fuera de su jaula 20 minutos todos los días.', opciones: ['Azar', 'No azar'], correcta: 1 },
                ],
                explica: 'Hay azar cuando no sabes qué va a salir. Al meter la mano en la cesta sin mirar, no sabes qué juguete cogerás: azar. Comer dos veces al día o salir 20 minutos son cosas fijas, que se deciden antes: no azar.',
            },
            {
                n: 13, sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 11, tipo: 'opcion',
                enunciado: 'A Sadia le acaban de regalar un hámster nuevo y ahora tiene dos. Quiere dividir la jaula en dos partes de igual tamaño para que los dos puedan tener espacio suficiente. ¿Cuál de estas opciones es la adecuada?',
                opciones: [{ img: F('q13A') }, { img: F('q13B') }, { img: F('q13C') }, { img: F('q13D') }], correcta: 'B',
                explica: 'La jaula tiene 6 × 4 = 24 cuadritos, así que cada parte debe tener 12. En B la línea es simétrica: si giras la jaula media vuelta, una parte coincide con la otra, por eso son iguales (12 y 12). En A, C y D una de las partes es mucho más grande que la otra.',
            },
            {
                n: 14, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 12, tipo: 'vf',
                enunciado: 'Alina pasea al perro en un parque todos los días. Es un parque muy especial porque tiene muchos caminos. Indica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q14')],
                filas: [
                    { texto: 'La Calle Tintín es perpendicular a la Avenida de Hulk', sol: false },
                    { texto: 'La Avenida de Peter Pan es paralela a la Avenida de la Bella y la Bestia', sol: true },
                ],
                explica: 'Perpendicular significa que se cruzan formando una esquina recta (como una L). La Calle Tintín va inclinada, así que no es perpendicular a Hulk. Paralelas son las que van en la misma dirección y nunca se juntan: Peter Pan y la Bella y la Bestia van las dos en horizontal.',
            },
        ],
    },
    {
        id: 'tiendas', titulo: 'Las tiendas de mi barrio', emoji: '🏪', color: '#65a30d',
        intro: 'En nuestro barrio hay diferentes tiendas: ferretería, panadería, papelería, juguetería y tienda de ropa. Cada una tiene horarios distintos, precios variados y productos especiales. Esta semana, el alumnado de cuarto acompañó a sus padres a hacer compras en distintas tiendas.',
        figuras: [F('barrio')],
        items: [
            {
                n: 15, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 15, tipo: 'opcion',
                enunciado: 'Al salir del colegio, Jorge va por la calle y tuerce a la derecha, dejando el campo de fútbol a su derecha. Luego tuerce la segunda calle a la izquierda y entra en la tienda que hay a la derecha. Observa el plano y responde, ¿a qué tienda ha llegado?',
                figuras: [F('barrio')], opciones: ['Ferretería', 'Panadería', 'Papelería', 'Juguetería'], correcta: 'B',
                explica: 'Pon el dedo en la puerta del colegio y ve moviéndolo. Sale, tuerce a la derecha y sube por la calle que pasa junto al campo de fútbol. Pasa la primera calle y en la segunda tuerce a la izquierda: va por la calle de arriba. La tienda que queda a su derecha es la panadería.',
            },
            {
                n: 16, sentido: 'De la medida', bloque: 'Resolución de problemas', pagina: 15, tipo: 'opcion',
                enunciado: 'El tendero de la ferretería está preparando material para unos niños que van a hacer un taller de manualidades. Para ello necesita cortar una cuerda de 5 metros en trozos de 80 cm.\n¿Cuántos trozos completos puede cortar aprovechando al máximo la cuerda?',
                figuras: [F('q16')], opciones: ['5', '6', '16', '40'], correcta: 'B',
                explica: 'Primero pasa todo a centímetros: 5 metros = 500 cm. Ves quitando trozos de 80: 6 trozos son 6 × 80 = 480 cm. Un séptimo trozo necesitaría 560 cm y no hay. Puede cortar 6 trozos completos (sobran 20 cm).',
            },
            {
                n: 17, sentido: 'Numérico', bloque: 'Razonamiento y prueba', pagina: 15, tipo: 'opcion',
                enunciado: 'En la panadería del barrio, cada barra de pan cuesta 0,85 €. La familia de Salma compra 2 barras cada día durante una semana. Para saber cuánto gastan en total de lunes a viernes en pan tengo que:',
                figuras: [F('q17')], opciones: ['Sumar 0,85 dos veces', 'Multiplicar 0,85 por 5', 'Multiplicar 0,85 por 2 y por 5', 'Sumar 0,85 por 2 más 0,85 por 5'], correcta: 'C',
                explica: 'Cada día compran 2 barras: 0,85 × 2. Y eso lo hacen 5 días (de lunes a viernes): × 5. Hay que multiplicar 0,85 por 2 y por 5.',
            },
            {
                n: 18, sentido: 'De la medida', bloque: 'Conexiones', pagina: 16, tipo: 'opcion',
                enunciado: 'Jorge va a la tienda de ropa, que abre de 10:30 a 13:30. Llega a la hora que marca el reloj, ¿cuánto tiempo tiene para comprar antes de que cierren?',
                figuras: [F('q18')], opciones: ['20 minutos', '1 hora', '1 hora y 10 minutos', '1 hora y 20 minutos'], correcta: 'D',
                explica: 'La aguja corta (de las horas) está en el 12 y la larga (de los minutos) en el 2, que son 10 minutos: son las 12:10. De 12:10 a 13:10 pasa 1 hora. De 13:10 a 13:30 pasan 20 minutos más. En total, 1 hora y 20 minutos.',
            },
            {
                n: 19, sentido: 'Estocástico', bloque: 'Resolución de problemas', pagina: 16, tipo: 'huecos',
                enunciado: 'El resumen de venta de esta semana en la papelería es el siguiente. Completa las siguientes afirmaciones:',
                figuras: [F('q19')],
                campos: [
                    { antes: 'El día que más gomas se vendieron fue el', opciones: DIAS, sol: ['viernes'] },
                    { antes: 'El lunes se vendieron', despues: 'bolígrafos más que sacapuntas', sol: [19] },
                ],
                explica: 'Las gomas son las barras moradas: 10, 12, 11, 10 y 13. La más alta es la del viernes (13). El lunes se vendieron 25 bolígrafos y 6 sacapuntas: 25 − 6 = 19 bolígrafos más.',
            },
            {
                n: 20, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 17, tipo: 'opcion',
                enunciado: 'Jorge quiere comprarse una cometa en la juguetería. Tiene un billete de 20 € ahorrado. La cometa cuesta 11,25 €. ¿Cuál será la vuelta que le dará el tendero?',
                opciones: [{ img: F('q20A') }, { img: F('q20B') }, { img: F('q20C') }, { img: F('q20D') }], correcta: 'B',
                explica: 'La vuelta es 20 − 11,25 = 8,75 €. Cuenta el dinero de cada opción. B: 5 + 2 + 1 + 0,50 + 0,20 + 0,05 = 8,75 € ✔. A son 8 €, C son 9 € y D son 9,75 €.',
            },
            {
                n: 21, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 17, tipo: 'opcion',
                enunciado: 'En la panadería venden cada día 4 chocolatinas más que el día anterior. El lunes se vendieron 24. ¿Cuántas chocolatinas se vendieron el jueves anterior? (Observa el esquema para que te ayude a dar la respuesta.)',
                figuras: [F('q21')], opciones: ['8', '12', '16', '20'], correcta: 'A',
                explica: 'Vamos hacia atrás quitando 4 cada día. Domingo: 24 − 4 = 20. Sábado: 20 − 4 = 16. Viernes: 16 − 4 = 12. Jueves: 12 − 4 = 8.',
            },
            {
                n: 22, sentido: 'Estocástico', bloque: 'Razonamiento y prueba', pagina: 18, tipo: 'vf',
                enunciado: 'En la frutería hay 5 cajas de frutas: 2 de manzanas, 2 de naranjas y 1 de peras.\nSi eliges una caja sin mirar y coges una fruta:',
                figuras: [F('q22')],
                filas: [
                    { texto: 'Seguro que será una naranja', sol: false },
                    { texto: 'Es posible que sea una pera', sol: true },
                ],
                explica: 'Como eliges sin mirar, puede salir cualquier caja: no es seguro que sea naranja (también hay manzanas y peras). Hay una caja de peras, así que es posible que salga una pera.',
            },
        ],
    },
    {
        id: 'biblioteca', titulo: 'La biblioteca', emoji: '📚', color: '#ea580c',
        intro: 'Iker es un niño de 9 años que vive en un barrio tranquilo con su familia. Le encanta leer cuentos, cómics, libros de aventuras… Todos los lunes va a la biblioteca del colegio y cada tarde dedica un rato a la lectura en su rincón favorito de casa. Ha decidido anotar cuántos libros lee al mes. También quiere organizar sus propios libros y cómics.',
        figuras: [F('biblioteca')],
        items: [
            {
                n: 23, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 21, tipo: 'opcion',
                enunciado: 'Iker tiene un libro de retos. Le plantean el siguiente: piensa un número, multiplícalo por 4 y súmale 3. Ha obtenido el número 19. ¿Qué número pensó?',
                figuras: [F('q23')], opciones: ['3', '4', '5', '6'], correcta: 'B',
                explica: 'Vamos hacia atrás haciendo lo contrario. Antes de sumar 3 tenía 19 − 3 = 16. Antes de multiplicar por 4 tenía 16 : 4 = 4. Comprobación: 4 × 4 + 3 = 19 ✔.',
            },
            {
                n: 24, sentido: 'Numérico', bloque: 'Comunicación y representación', pagina: 21, tipo: 'opcion',
                enunciado: 'En la biblioteca del aula hay 45 libros. 15 son de aventuras, 12 de misterio, 10 de cómics y el resto son de ciencia. ¿Qué fracción del total representan los libros de aventuras?',
                figuras: [F('q24')], opciones: [{ frac: ['1', '2'] }, { frac: ['1', '3'] }, { frac: ['1', '4'] }, { frac: ['1', '5'] }], correcta: 'B',
                explica: 'Son 15 libros de aventuras de 45: la fracción es 15/45. 15 cabe 3 veces en 45 (15 + 15 + 15 = 45), así que es 1 de cada 3: 1/3. En el gráfico, aventuras ocupa la tercera parte del círculo.',
            },
            {
                n: 25, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 22, tipo: 'opcion',
                enunciado: 'A Iker le gusta ir a la biblioteca. Y se ha fijado en el edificio. Está intentando representarlo con figuras recortables. Debe usar las piezas seleccionadas. ¿Cuál es el edificio que puede representar con las piezas que tiene?',
                figuras: [F('q25')], opciones: [{ img: F('q25A') }, { img: F('q25B') }, { img: F('q25C') }, { img: F('q25D') }], correcta: 'C',
                explica: 'Fíjate en el color y la forma de cada pieza suelta: un rectángulo verde, un triángulo verde pequeño, un triángulo naranja, una pieza morada, dos piezas azules y la pieza roja grande. Ahora busca cada una en los edificios: si un edificio tiene una pieza que no está en la lista, o le falta alguna, se descarta. Solo el C usa exactamente las piezas seleccionadas.',
            },
            {
                n: 26, sentido: 'De la medida', bloque: 'Resolución de problemas', pagina: 22, tipo: 'opcion',
                enunciado: 'Iker quiere hacer marcapáginas rectangulares para regalarlos a sus amigos. Cada marcapáginas mide 15 cm de largo y 5 cm de ancho. Tiene una cartulina que mide 30 cm de largo y 20 cm de ancho. Quiere recortarla sin dejar espacios entre ellos. ¿Cuántos marcapáginas rectangulares puede recortar como máximo de una cartulina?',
                figuras: [F('q26')], opciones: ['4', '6', '8', '10'], correcta: 'C',
                explica: 'A lo ancho (20 cm) caben 20 : 5 = 4 marcapáginas. A lo largo (30 cm) caben 30 : 15 = 2 filas. En total, 4 × 2 = 8 marcapáginas.',
            },
            {
                n: 27, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 23, tipo: 'opcion',
                enunciado: 'Iker está buscando un libro en la biblioteca y para encontrarlo debe seguir las instrucciones que le ha dado la bibliotecaria. Los dos primeros movimientos (1 ↑ y 3 →) ya están marcados en el plano.\nSigue las instrucciones para encontrar el libro: 2 ↑, 2 →, 2 ↑, 4 ←, 1 ↓.\n¿Qué tipo de libro está buscando Iker?',
                figuras: [F('q27')], opciones: ['Cómic (estantería verde)', 'Ciencia (estantería roja)', 'Misterio (estantería morada)', 'Aventuras (estantería azul)'], correcta: 'D',
                explica: 'Sigue las flechas con el dedo desde donde acaban las marcadas, una casilla cada vez. Sube 2, va 2 a la derecha, sube 2, va 4 a la izquierda y baja 1. Termina en la estantería azul: aventuras.',
            },
            {
                n: 28, sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 24, tipo: 'opcion',
                enunciado: 'Los datos que refleja la tabla indican los libros que se ha leído Iker en el primer trimestre. ¿Cuál es el gráfico que los representa?',
                figuras: [F('q28t')], opciones: [{ img: F('q28A') }, { img: F('q28B') }, { img: F('q28C') }, { img: F('q28D') }], correcta: 'C',
                explica: 'Comprueba mes a mes. Enero: 1, 1, 4. Febrero: 2, 2, 2. Marzo: 2, 1, 3. En el C todas las barras coinciden. En A marzo está mal (3, 2, 1), en B el cómic de febrero vale 1 y en D casi todo es distinto.',
            },
            {
                n: 29, sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 25, tipo: 'opcion',
                enunciado: 'Iker quiere guardar todos sus cómics en una caja con forma de cubo cerrada. Quiere construirla él, pero no tiene claro cómo hacerlo. Indica cuál es el desarrollo que tiene que realizar:',
                opciones: [{ img: F('q29A') }, { img: F('q29B') }, { img: F('q29C') }, { img: F('q29D') }], correcta: 'C',
                explica: 'Un cubo cerrado tiene 6 caras, así que el desarrollo necesita 6 cuadrados. A y B solo tienen 5 (la caja quedaría abierta) y D tiene 7. El C tiene 6 y, al doblarlo, cada cuadrado tapa una cara distinta.',
            },
            {
                n: 30, sentido: 'Algebraico', bloque: 'Resolución de problemas', pagina: 25, tipo: 'opcion',
                enunciado: 'En la biblioteca, los libros están ordenados con etiquetas numéricas siguiendo esta serie: 5, 10, 20, 40 … ¿Qué pondrá en la etiqueta del 5.º libro de la serie?',
                figuras: [F('q30')], opciones: ['60', '80', '160', '180'], correcta: 'B',
                explica: 'Mira cómo cambia: 5 → 10 → 20 → 40. Cada número es el doble del anterior (× 2). El siguiente es 40 × 2 = 80. Ojo: no se suma siempre lo mismo, por eso no es 60.',
            },
        ],
    },
];

export const DIAG_4EP_2526 = {
    id: '4ep_2526',
    materia: 'mates',
    curso: '4.º Primaria',
    titulo: 'Evaluación de diagnóstico 4.º Primaria',
    edicion: 'Curso 2025-2026',
    subtitulo: 'Prueba de Competencia Específica de Matemáticas',
    pdf: '/diagnostico/4ep-2526/prueba.pdf',
    guia: '/diagnostico/4ep-2526/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 4.º de Educación Primaria 2025-2026 (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes; contenido adaptado por el CEFyCA de Aragón). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};
