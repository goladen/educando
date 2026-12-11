// Evaluación de diagnóstico 4.º Primaria · Curso 2024-2025 · Competencias específicas de Matemáticas
// (INEE, contenido adaptado por el CEFyCA de Aragón). Soluciones de la Guía de codificación oficial (v1, 30-04-2025).
// La pregunta 1 de la prueba («¿en qué equipo haces la prueba?») no puntúa y no se incluye. Explicaciones de Pikt.

const F = n => `/diagnostico/4ep-2425/${n}.webp`;

const PARTES = [
    {
        id: 'bici', titulo: 'En bici al cole', emoji: '🚲', color: '#dc2626',
        intro: 'Pilar y muchos de sus amigos y amigas participan en el proyecto «En bici al cole». Un día a la semana van en bici al colegio. En el trayecto, como Pilar es muy curiosa, va descubriendo cosas y haciendo muchos juegos con lo que ve a su alrededor.',
        figuras: [F('bici')],
        items: [
            {
                n: 2, codigo: 'D4PM240101', sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 7, tipo: 'opcion',
                enunciado: 'Los ciclistas hacen una parada y Pilar se fija en el suelo de la acera y ve esta figura que forma un mosaico. Quiere saber a cuántos cuadrados como este □ equivale la superficie en blanco.\n¿Cuántos □ hay en el mosaico?',
                figuras: [F('q2'), F('q2b')], opciones: ['24', '28', '32', '36'], correcta: 'D',
                explica: 'El cuadrado grande tiene 8 × 8 = 64 cuadraditos. El rombo de colores une los puntos medios de los lados, así que ocupa justo la mitad: 32. Fuera del rombo quedan 64 − 32 = 32 cuadraditos blancos. Dentro, en el centro, hay otro cuadrado blanco de 2 × 2 = 4. En total: 32 + 4 = 36.',
            },
            {
                n: 3, codigo: 'D4PM240102', sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 8, tipo: 'opcion',
                enunciado: 'Camino al colegio hay una cafetería. Pilar y Luis observan la carta e imaginan qué podrían desayunar todos los ciclistas.\n– Para el desayuno: son 28 niños y niñas y les gustaría desayunar zumo de naranja y ensaimada.\n¿Cuál es la operación que hay que hacer para calcular lo que tendrían que pagar en total?',
                figuras: [F('q3')],
                opciones: ['Sumar 28 más 3 más 2', 'Multiplicar 3 por 2 por 28', 'Sumar 3 y 2 y multiplicar el resultado por 28', 'Multiplicar 28 por 3 y al resultado sumarle 2'], correcta: 'C',
                explica: 'Un desayuno es zumo (3 €) más ensaimada (2 €): 3 + 2 = 5 €. Son 28 desayunos: (3 + 2) × 28 = 140 €. Hay que sumar primero y después multiplicar.',
            },
            {
                n: 4, codigo: 'D4PM240103', sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 9, tipo: 'huecos',
                enunciado: 'Los ciclistas se organizan por grupos con el mismo número de niños y niñas. Con cada grupo va un adulto de referencia. Por ejemplo, si son 30 niños y niñas y 2 personas adultas, se hacen dos grupos de 15, cada uno con una persona mayor.\nCompleta la tabla de organización de grupos:\n\n30 escolares · 2 adultos → 15 por grupo\n40 escolares · 4 adultos → 10 por grupo',
                campos: [{ antes: '36 escolares · 2 adultos →', despues: 'por grupo', sol: [18] }, { antes: '45 escolares · 3 adultos →', despues: 'por grupo', sol: [15] }],
                explica: 'Hay tantos grupos como adultos. Se reparten los escolares entre los grupos: 36 : 2 = 18 y 45 : 3 = 15.',
            },
            {
                n: 5, codigo: 'D4PM240104', sentido: 'Espacial', bloque: 'Conexiones', pagina: 9, tipo: 'opcion',
                enunciado: 'El camino al colegio es bastante recto. Sin embargo, encuentran una glorieta en la que tienen que salir por la calle que forma 180º con la calle por la que llegan. ¿Qué camino hay que coger si llegan por el camino que indica la flecha roja?',
                figuras: [F('q5')], opciones: ['2', '3', '4', '5'], correcta: 'B',
                explica: 'Un ángulo de 180° es media vuelta: una línea recta. Salir a 180° es seguir de frente, a la calle de enfrente. Llegan por la derecha, así que salen por la izquierda: la calle 3.',
            },
            {
                n: 6, codigo: 'D4PM240105', sentido: 'De la medida', bloque: 'Resolución de problemas', pagina: 10, tipo: 'opcion',
                enunciado: 'A Pilar le gusta ir al colegio de la manera más ecológica: andando. Pero no sabe si es la manera más rápida. Consulta internet y encuentra lo siguiente:\n¿Cuánto tiempo se ahorra cuando va en bici?',
                figuras: [F('q6')], opciones: ['5 min', '9 min', '10 min', '15 min'], correcta: 'C',
                explica: 'Andando tarda 15 minutos y en bici 5. Se ahorra la diferencia: 15 − 5 = 10 minutos.',
            },
            {
                n: 7, codigo: 'D4PM240106', sentido: 'Espacial', bloque: 'Conexiones', pagina: 11, tipo: 'vf',
                enunciado: 'De camino al colegio Luis ve algunas señales de tráfico y se ha fijado en que la forma tiene relación con su significado. Indica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q7')],
                filas: [
                    { texto: 'Todas las señales circulares indican obligación', sol: false },
                    { texto: 'Las señales rectangulares son informativas', sol: true },
                    { texto: 'Las señales triangulares indican prohibición', sol: false },
                ],
                explica: 'Hay señales circulares de obligación (azules) pero también de prohibición (borde rojo, como «Prohibido adelantar»): no todas son de obligación. Las rectangulares (parking, gasolinera, fin de autovía) informan. Las triangulares avisan de un peligro, no prohíben.',
            },
            {
                n: 8, codigo: 'D4PM240107', sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 12, tipo: 'opcion',
                enunciado: 'Luis y Pilar otros días juegan con las matrículas. El juego consiste en elegir una matrícula y conseguir el número más alto multiplicando sus cifras. Luis ha elegido esta matrícula. ¿Qué número obtiene Luis?',
                figuras: [F('q8')], opciones: ['5184', '4371', '2636', '1080'], correcta: 'D',
                explica: 'Se multiplican las cifras: 9 × 5 = 45; 45 × 4 = 180; 180 × 6 = 1080.',
            },
            {
                n: 9, codigo: 'D4PM240108', sentido: 'Estocástico', bloque: 'Conexiones', pagina: 13, tipo: 'vf',
                enunciado: 'Todos los niños y niñas van bien señalizados con un peto. Al llegar al colegio, dejan todos los petos en el cesto de su curso. Cuando los necesitan, van al cesto de su curso y cogen uno al azar.\nSeñala si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q9')],
                filas: [
                    { texto: 'Del cesto de tercero es posible sacar un peto verde.', sol: true },
                    { texto: 'Del cesto de cuarto es posible sacar un peto azul.', sol: false },
                    { texto: 'Es imposible sacar un peto naranja del cesto de 4.º de primaria.', sol: false },
                ],
                explica: 'En el cesto de 3.º hay 35 petos verdes: es posible. En el de 4.º no hay ningún peto azul: es imposible. En el de 4.º hay 35 naranjas: sí es posible sacarlo.',
            },
            {
                n: 10, codigo: 'D4PM240109', sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 14, tipo: 'opcion',
                enunciado: 'En el colegio hay una zona techada para dejar las bicis. En la zona techada hay 32 soportes con capacidad para 4 bicis cada uno y en la zona no techada hay 18 soportes de 5. ¿Cuántas bicis caben en total?',
                figuras: [F('q10')], opciones: ['59', '218', '250', '450'], correcta: 'B',
                explica: 'Zona techada: 32 × 4 = 128 bicis. Zona sin techar: 18 × 5 = 90 bicis. Total: 128 + 90 = 218.',
            },
            {
                n: 11, codigo: 'D4PM240110', sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 15, tipo: 'vf',
                enunciado: 'El responsable apunta diariamente cuántos niños y niñas van en bici de cada clase. Tras analizar el gráfico, indica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q11')],
                filas: [
                    { texto: 'Los participantes de los cursos pares superan a los participantes de los cursos impares', sol: false },
                    { texto: 'Entre primero y segundo suman más participantes que en quinto', sol: true },
                    { texto: 'Participan más alumnos de tercer ciclo que de primer ciclo', sol: true },
                ],
                explica: 'Pares (2.º, 4.º, 6.º): 12 + 21 + 21 = 54. Impares (1.º, 3.º, 5.º): 15 + 18 + 24 = 57. Los impares son más. 1.º + 2.º = 15 + 12 = 27, más que los 24 de 5.º. Tercer ciclo (5.º y 6.º): 24 + 21 = 45; primer ciclo: 27.',
            },
        ],
    },
    {
        id: 'mercadillo', titulo: 'Mercadillo solidario', emoji: '🛍️', color: '#65a30d',
        intro: 'En el colegio de Jorge, todos los años hacen un día de mercadillo solidario. Participan todos los niños y las niñas del colegio, de 1.º a 6.º de primaria. A principio de curso todos saben qué día va a ser: este año será el 16 de mayo, y están preparando su puesto en el mercadillo. Todo lo que se venda será realizado con material reciclado.',
        figuras: [F('mercadillo')],
        items: [
            {
                n: 12, codigo: 'D4PM240201', sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 17, tipo: 'opcion',
                enunciado: 'Las clases de cuarto han decidido hacer un puesto de collares, pendientes y pulseras. Dedicarán para ello una sesión todos los miércoles, desde la primera semana de octubre, sin incluir los días festivos o de vacaciones, hasta la celebración del mercadillo, el 16 de mayo. ¿Qué operación sería la correcta para calcular los días disponibles para hacer el taller?',
                figuras: [F('q12')],
                opciones: ['4 × 7 y 1, sumar los resultados', '5 + 4 + 3 + 4 + 4 + 4 + 5', '5 × 2 y 4 × 4, sumar los resultados + 3 + 2', '5 × 2, 4 × 3 y 3 × 2, sumar los resultados'], correcta: 'C',
                explica: 'Cuenta los miércoles azules de cada mes: octubre 5, noviembre 4, diciembre 3, enero 4, febrero 4, marzo 4, abril 5 y mayo 2. Hay dos meses con 5 (5 × 2), cuatro meses con 4 (4 × 4), uno con 3 y uno con 2: 10 + 16 + 3 + 2 = 31 sesiones. La B se olvida de mayo.',
            },
            {
                n: 13, codigo: 'D4PM240202', sentido: 'Numérico', bloque: 'Comunicación y representación', pagina: 18, tipo: 'opcion',
                enunciado: 'Al elaborar los productos para vender, se organizan de la siguiente manera: la mitad de la clase hará pendientes y, de los que quedan, la mitad pulseras y la otra mitad collares.\nElige la opción que representa la organización de estas tareas:',
                figuras: [F('q13')],
                opciones: ['½ pendientes · ½ pulseras · ½ collares', '½ pendientes · ¼ pulseras · ¼ collares', '½ pendientes · ⅓ pulseras · ⅓ collares', '½ pendientes · ⅓ pulseras · ¼ collares'], correcta: 'B',
                explica: 'La mitad hace pendientes: ½. Queda la otra mitad, que se reparte en dos: la mitad de ½ es ¼ para pulseras y ¼ para collares. Comprobación: ½ + ¼ + ¼ = 1 (toda la clase). En el dibujo, pendientes es media mesa y cada otro grupo, un cuarto.',
            },
            {
                n: 14, codigo: 'D4PM240203', sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 19, tipo: 'vf',
                enunciado: 'En la elaboración de los collares se va a tener en cuenta:\n– que se van a realizar utilizando como mínimo 10 chapas de refresco para cada collar\n– que han conseguido 216 chapas y las utilizarán todas\n– que cada equipo va a hacer 12 collares\nIndica si son verdaderas o falsas las siguientes afirmaciones para cada equipo. Fíjate en que se deben usar TODAS las chapas:',
                filas: [
                    { texto: 'Podrán fabricar 8 collares de veinte chapas, 2 collares de dieciséis chapas y 2 collares de doce chapas', sol: true },
                    { texto: 'Podrán fabricar solo 12 collares de dieciséis chapas cada uno', sol: false },
                    { texto: 'Podrán fabricar 10 collares de ocho chapas y 1 collar de catorce chapas', sol: false },
                ],
                explica: 'Primera: son 8 + 2 + 2 = 12 collares y 8 × 20 + 2 × 16 + 2 × 12 = 160 + 32 + 24 = 216 chapas ✔. Segunda: 12 × 16 = 192, sobran chapas. Tercera: un collar de 8 chapas no llega al mínimo de 10 (y solo serían 11 collares).',
            },
            {
                n: 15, codigo: 'D4PM240204', sentido: 'Numérico', bloque: 'Conexiones', pagina: 19, tipo: 'opcion',
                enunciado: 'El equipo de los collares necesita 120 metros de cinta para unir las chapas.\nLos precios son los siguientes:\n1 rollo de 20 metros: 31 euros\n1 rollo de 40 metros: 59 euros\n1 rollo de 80 metros: 75 euros\n¿Qué rollos deben comprar si eligen la opción más económica?',
                figuras: [F('q15')],
                opciones: ['3 rollos de 40 metros', '6 rollos de 20 metros', '1 rollo de 80 metros y 1 rollo de 40', '1 rollo de 80 metros y 2 rollos de 20'], correcta: 'C',
                explica: 'Calcula cuánto cuesta cada opción (todas suman 120 m). A: 3 × 59 = 177 €. B: 6 × 31 = 186 €. C: 75 + 59 = 134 €. D: 75 + 2 × 31 = 137 €. La más barata es la C.',
            },
            {
                n: 16, codigo: 'D4PM240205', sentido: 'De la medida', bloque: 'Comunicación y representación', pagina: 20, tipo: 'opcion',
                enunciado: 'El equipo de los collares necesita saber cuántos van a hacer de cada tamaño (grande y pequeño) y de cada color (verde y amarillo). Calculan que van a hacer 60 collares en total, repartidos a partes iguales por tamaño y color.\nPara los collares grandes necesitan 50 cm de cinta y para los pequeños 25 cm. ¿Podemos calcular los metros de cinta verde que se necesitan?\nSeñala cuál de los siguientes razonamientos es el correcto.',
                opciones: ['No, porque no sabemos el total de metros', 'Sí, porque solo hay que dividir 60 entre dos colores', 'No, porque no sabemos el número de collares de adulto', 'Sí, porque se pueden calcular los collares de cada tipo y color'], correcta: 'D',
                explica: 'Hay 4 tipos (grande verde, grande amarillo, pequeño verde, pequeño amarillo) a partes iguales: 60 : 4 = 15 de cada. Cinta verde: 15 × 50 + 15 × 25 = 750 + 375 = 1125 cm. Sí se puede calcular.',
            },
            {
                n: 17, codigo: 'D4PM240206', sentido: 'Estocástico', bloque: 'Razonamiento y prueba', pagina: 20, tipo: 'vf',
                enunciado: 'Los equipos que van a hacer pendientes han decidido hacerlos con cápsulas de café. En el equipo de Lucía han traído las siguientes cápsulas. Al llegar al colegio juntan todas las cápsulas del equipo en un saco y van eligiéndolas para formar los pendientes al azar.\nSeñala si las siguientes afirmaciones son verdaderas o falsas:',
                figuras: [F('q17')],
                filas: [
                    { texto: 'Es posible que la cápsula extraída sea amarilla', sol: true },
                    { texto: 'Es seguro que la primera cápsula que elijan sea azul', sol: false },
                    { texto: 'Lo más probable es que la cápsula extraída sea morada', sol: false },
                ],
                explica: 'Hay 2 amarillas, así que es posible. No es seguro que salga azul porque hay cápsulas de otros colores. Lo más probable es azul (10 de 21), no morada (5).',
            },
            {
                n: 18, codigo: 'D4PM240207', sentido: 'Estocástico', bloque: 'Resolución de problemas', pagina: 21, tipo: 'opcion',
                enunciado: 'Las cápsulas que han recogido son de distintos colores. Hay 325 verdes, 436 moradas y 783 amarillas. ¿Cuántas parejas de pendientes pueden hacer de manera que las dos piezas sean del mismo color, utilizando una cápsula para cada pendiente?',
                figuras: [F('q18')], opciones: ['771', '772', '1544', '3088'], correcta: 'A',
                explica: 'Cada pareja usa 2 cápsulas del mismo color. Verdes: 325 : 2 = 162 parejas (sobra 1). Moradas: 436 : 2 = 218. Amarillas: 783 : 2 = 391 (sobra 1). Total: 162 + 218 + 391 = 771. Ojo: no vale dividir el total (1544 : 2 = 772) porque las dos cápsulas sueltas son de colores distintos.',
            },
            {
                n: 19, codigo: 'D4PM240208', sentido: 'Estocástico', bloque: 'Resolución de problemas', pagina: 22, tipo: 'vf',
                enunciado: 'Al mismo equipo se le ha ocurrido que con las cápsulas también pueden hacer collares. Utilizando tres cápsulas, una de cada color, quedarían muy bonitos. El resultado de la recogida aparece reflejado en la gráfica.\nIndica si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q19')],
                filas: [
                    { texto: 'Se podrán hacer 14 collares como máximo porque hay 14 cápsulas azules', sol: false },
                    { texto: 'El número de cápsulas azules es el doble que el de cápsulas negras', sol: false },
                    { texto: 'Sobrarán cápsulas de color naranja y azul', sol: true },
                ],
                explica: 'Hay 12 naranjas, 14 azules y 10 negras. Cada collar necesita una de cada color, así que se acaban antes las negras: solo 10 collares. 14 no es el doble de 10. Sobran 2 naranjas y 4 azules.',
            },
            {
                n: 20, codigo: 'D4PM240209', sentido: 'Algebraico', bloque: 'Conexiones', pagina: 23, tipo: 'opcion',
                enunciado: 'Por fin ha llegado el día del mercadillo. Fabricar 60 collares les costó 120 euros. Los han vendido todos y han recaudado 720. ¿Cuánto han ganado por cada collar, descontando lo que se han gastado?',
                figuras: [F('q20')], opciones: ['9', '10', '12', '14'], correcta: 'B',
                explica: 'Ganancia: 720 − 120 = 600 €. Por cada collar: 600 : 60 = 10 €. (12 € es el precio de venta, sin descontar el gasto.)',
            },
            {
                n: 21, codigo: 'D4PM240210', sentido: 'Algebraico', bloque: 'Resolución de problemas', pagina: 23, tipo: 'opcion',
                enunciado: 'En total han recaudado 1800 euros y quieren colaborar con ello en la compra de libros y material escolar. Han encontrado unos cuentos que cuestan 6 euros y unos lápices que cuestan 3 euros. Van a hacer packs con un cuento y un lápiz. Para saber cuántos packs pueden hacer, ¿qué operaciones hay que hacer?',
                figuras: [F('q21')],
                opciones: ['Dividir 1800 entre dos y el resultado entre 6 y entre 3', 'Dividir 1800 entre la suma del precio del libro y del lápiz', 'Dividir 1800 entre 6 y sumarle el mismo número de lápices', 'Dividir 1800 entre 3 y sumarle el mismo número de lápices'], correcta: 'B',
                explica: 'Un pack cuesta 6 + 3 = 9 €. Packs: 1800 : 9 = 200.',
            },
        ],
    },
    {
        id: 'liga', titulo: 'La liga femenina', emoji: '⚽', color: '#0ea5e9',
        intro: 'En la clase de los niños y niñas de 4.º de primaria, están haciendo la colección de los cromos de liga femenina de fútbol española.\nLes encanta cambiar cromos, rellenar el álbum y recordar el partido de fútbol del mundial. Lo vivieron en familia y fue inolvidable.\nLos sobres se compran en el quiosco. Cada sobre cuesta un euro y vienen 8 cromos.',
        figuras: [F('liga')],
        items: [
            {
                n: 22, codigo: 'D4PM240301', sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 25, tipo: 'opcion',
                enunciado: 'A Javier le dan sus padres 12 euros al mes para que organice sus gastos. Un tercio del dinero lo ahorra, otro tercio se lo gasta en dulces y otro tercio lo utiliza para cromos. ¿Cuántos sobres se compra al mes?',
                figuras: [F('q22')], opciones: ['2', '3', '4', '5'], correcta: 'C',
                explica: 'Un tercio de 12 es 12 : 3 = 4 €. Cada sobre cuesta 1 €, así que compra 4 sobres.',
            },
            {
                n: 23, codigo: 'D4PM240302', sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 25, tipo: 'opcion',
                enunciado: 'Nayla tiene muchos cromos repetidos. Siempre cambia 5 de sus cromos repetidos especiales por 8 normales. Esta semana se ha llevado al colegio 65 cromos especiales repetidos para cambiar y ha conseguido cambiar 15. ¿Cuántos cromos normales ha conseguido?',
                figuras: [F('q23')], opciones: ['16', '24', '32', '40'], correcta: 'B',
                explica: 'Solo importan los 15 que ha cambiado (los 65 son un dato que despista). 15 especiales son 15 : 5 = 3 cambios. Cada cambio da 8 normales: 3 × 8 = 24.',
            },
            {
                n: 24, codigo: 'D4PM240303', sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 26, tipo: 'opcion',
                enunciado: 'Daniela es la que lleva la colección más avanzada. Solo le faltan 30 cromos para terminarla, los más difíciles. Imagina que todos los cromos que le entren en los siguientes sobres que compre son de los que le faltan. ¿Cuántos sobres tendría que comprar?',
                figuras: [F('q24')], opciones: ['2', '3', '4', '5'], correcta: 'C',
                explica: 'Cada sobre trae 8 cromos. Con 3 sobres tendría 24, no llega a 30. Con 4 sobres tendría 32: ya completa la colección. Necesita 4 sobres.',
            },
            {
                n: 25, codigo: 'D4PM240304', sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 26, tipo: 'opcion',
                enunciado: 'Javier tiene muchos cromos repetidos y ha decidido utilizarlos para decorar un cuaderno. Quiere pegar los cromos haciendo un marco. Ha realizado varios ejemplos, el primero con 4 cromos en cada lado, el segundo con 5 cromos en cada lado.\n¿Cuántos cromos necesitará si utiliza 6 cromos en cada lado?',
                figuras: [F('q25')], opciones: ['20', '24', '30', '36'], correcta: 'A',
                explica: 'Con 4 por lado usa 12 y con 5 por lado usa 16: las esquinas se comparten entre dos lados. Con 6 por lado: 4 × 6 = 24, menos las 4 esquinas que se cuentan dos veces: 24 − 4 = 20.',
            },
            {
                n: 26, codigo: 'D4PM240305', sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 27, tipo: 'vf',
                enunciado: 'Nayla ya tiene cuatro hojas del álbum completas y 20 cromos más que no ha pegado y que no están repetidos. ¿Cuántos cromos le faltan para completar el álbum?\nPara resolver este problema, indica qué datos son necesarios y cuáles no señalando verdadero o falso:',
                filas: [
                    { texto: 'Saber el total de cromos de la colección', sol: true },
                    { texto: 'Conocer cuántos cromos hay en una hoja', sol: true },
                    { texto: 'Conocer el número de cromos repetidos', sol: false },
                ],
                explica: 'Para saber cuántos tiene necesita los cromos por hoja (4 hojas × cromos por hoja + 20). Para saber cuántos le faltan necesita el total de la colección. Los repetidos no cuentan.',
            },
            {
                n: 27, codigo: 'D4PM240306', sentido: 'De la medida', bloque: 'Resolución de problemas', pagina: 27, tipo: 'opcion',
                enunciado: 'Luis y Marta son mellizos y están haciendo la colección juntos. Luis invierte en cromos casi todo el dinero que les dan sus padres al mes, 12 euros. Marta gasta aproximadamente en cromos 8 euros al mes.\nEstima cuántos cromos pueden conseguir después de dos meses.',
                figuras: [F('q27')], opciones: ['Entre 50 y 140 cromos', 'Entre 150 y 235 cromos', 'Entre 245 y 340 cromos', 'Entre 350 y 425 cromos'], correcta: 'C',
                explica: 'Entre los dos gastan unos 12 + 8 = 20 € al mes; en dos meses, unos 40 €, es decir, unos 40 sobres. 40 × 8 = 320 cromos. Como es aproximado («casi todo»), la respuesta es entre 245 y 340.',
            },
            {
                n: 28, codigo: 'D4PM240307', sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 28, tipo: 'opcion',
                enunciado: 'Marta quiere plastificar un póster solo por delante. El póster tiene las medidas que se indican. ¿Qué superficie tiene que plastificar?',
                figuras: [F('q28')], opciones: ['51 cm²', '102 cm²', '630 cm²', '1260 cm²'], correcta: 'C',
                explica: 'La superficie de un rectángulo es base × altura: 21 × 30 = 630 cm². (102 cm es el perímetro y 1260 cm² sería plastificarlo por las dos caras.)',
            },
            {
                n: 29, codigo: 'D4PM240308', sentido: 'Numérico', bloque: 'Razonamiento y prueba', pagina: 28, tipo: 'opcion',
                enunciado: 'Nayla acaba de empezar la colección. Ha hecho su plantilla con todos los números y se ha fijado que los del primer sobre siguen un patrón.\nSi el segundo sobre continúa con el mismo patrón a partir del 320, ¿qué números le saldrían?',
                figuras: [F('q29')],
                opciones: ['322-325-328-331-334-337-340-343', '323-326-329-332-335-338-341-344', '323-326-329-333-336-339-342-345', '324-327-330-333-336-339-342-345'], correcta: 'B',
                explica: 'Los números marcados son 299, 302, 305, 308, 311, 314, 317, 320: van de 3 en 3. Siguiendo desde 320: 323, 326, 329, 332, 335, 338, 341, 344. (La C se salta un número: de 329 pasa a 333.)',
            },
            {
                n: 30, codigo: 'D4PM240309', sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 29, tipo: 'opcion',
                enunciado: 'En una de las páginas del álbum, se recogen los gráficos de algunas estadísticas del mundial. Esta gráfica representa los cinco países que han hecho más faltas en el mundial. ¿Qué datos representa este gráfico?',
                figuras: [F('q30')],
                opciones: ['País 1: 45 · País 2: 120 · País 3: 75 · País 4: 75 · País 5: 21', 'País 1: 75 · País 2: 120 · País 3: 75 · País 4: 45 · País 5: 21', 'País 1: 21 · País 2: 120 · País 3: 75 · País 4: 75 · País 5: 45', 'País 1: 21 · País 2: 75 · País 3: 45 · País 4: 120 · País 5: 75'], correcta: 'C',
                explica: 'El sector más pequeño es el país 1 (21 faltas) y el más grande el país 2 (120). Los países 3 y 4 son iguales (75 y 75) y el país 5 es mediano (45). Eso es la opción C.',
            },
            {
                n: 31, codigo: 'D4PM240310', sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 30, tipo: 'rejilla',
                enunciado: 'Escribe X en los cuadrados de la parte derecha que sean necesarios para indicar la formación del equipo contrario, cuya formación es simétrica a la del equipo de la izquierda.\n(Toca las casillas del campo derecho para poner o quitar una X. La línea gruesa es el centro del campo.)',
                filas: 8, cols: 10, eje: 5,
                fijas: [[0, 2], [1, 3], [2, 2], [2, 4], [3, 3], [4, 2], [5, 3], [5, 4], [6, 2], [7, 3]],
                sol: [[0, 7], [1, 6], [2, 7], [2, 5], [3, 6], [4, 7], [5, 6], [5, 5], [6, 7], [7, 6]],
                explica: 'La línea del centro del campo es el eje de simetría: funciona como un espejo. Cada X se refleja en la misma fila y a la misma distancia del centro. Una X que está pegada a la línea por la izquierda queda pegada a la línea por la derecha; una que está a 3 casillas, también a 3 casillas al otro lado.',
            },
        ],
    },
];

export const DIAG_4EP_2425 = {
    id: '4ep_2425',
    materia: 'mates',
    curso: '4.º Primaria',
    titulo: 'Evaluación de diagnóstico 4.º Primaria',
    edicion: 'Curso 2024-2025',
    subtitulo: 'Prueba de Competencias Específicas de Matemáticas',
    pdf: '/diagnostico/4ep-2425/prueba.pdf',
    guia: '/diagnostico/4ep-2425/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 4.º de Educación Primaria 2024-2025 (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes; contenido adaptado por el CEFyCA de Aragón). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};
