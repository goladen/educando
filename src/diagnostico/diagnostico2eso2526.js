// Evaluación de diagnóstico 2.º ESO · Curso 2025-2026 · Prueba de Competencia Específica de Matemáticas
// (INEE, contenido adaptado por el CEFyCA de Aragón). Soluciones de la Guía de codificación oficial (v1, 30-04-2026).
// «pasos»: explicación paso a paso de Pikt (el alumno los va destapando al practicar).

const F = n => `/diagnostico/2eso-2526/${n}.webp`;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const PARTES = [
    {
        id: 'ods15', titulo: 'ODS 15: Vida de ecosistemas terrestres', emoji: '🌳', color: '#16a34a',
        intro: 'Manuel, Carmen y Noa han buscado información en Internet sobre los bosques para un proyecto sobre el ODS 15. Han elaborado la siguiente infografía.',
        figuras: [F('inf_bosques'), F('inf_incendios'), F('inf_arboles')],
        items: [
            {
                n: 1, sentido: 'De la medida', bloque: 'Conexiones', pagina: 5, tipo: 'opcion',
                enunciado: 'Según la infografía, aproximadamente, ¿cuál es la superficie total de España en millones de hectáreas?',
                figuras: [F('inf_bosques')],
                opciones: ['15,5', '28', '51', '75'], correcta: 'C',
                pasos: [
                    'La infografía dice que los bosques cubren 11/20 del territorio de España y que eso son 28 millones de hectáreas.',
                    'Si 11 partes de 20 son 28 millones, una parte es 28 : 11 ≈ 2,55 millones.',
                    'El total son 20 partes: 2,55 · 20 ≈ 51 millones de hectáreas.',
                    'Comprobación: 11/20 de 51 = 51 · 11 : 20 ≈ 28 ✔. Ojo: 28 es solo la parte de bosque, no toda España.',
                ],
            },
            {
                n: 2, sentido: 'Algebraico', bloque: 'Comunicación y representación', pagina: 5, tipo: 'huecos',
                enunciado: 'Dice Carmen que la especie autóctona característica en Aragón es la carrasca, el árbol que mejor se adapta al clima aragonés. Noa observa la gráfica con las temperaturas medias de cada mes.\n\nCompleta el siguiente texto:',
                figuras: [F('q2')],
                campos: [
                    { antes: 'La gráfica es creciente desde el mes de', opciones: MESES, sol: ['enero'] },
                    { antes: 'hasta el mes de', opciones: MESES, sol: ['julio', 'agosto'] },
                    { antes: 'En este intervalo de tiempo la temperatura media aumenta', despues: 'ºC.', sol: [11] },
                    { antes: 'La temperatura media mínima se da en el mes de', opciones: MESES, sol: ['enero'] },
                    { antes: 'y es de', despues: 'ºC.', sol: [11] },
                ],
                pasos: [
                    'Una gráfica es creciente cuando, al avanzar hacia la derecha, la línea sube.',
                    'La línea sube desde enero (11 ºC) hasta julio (22 ºC). En agosto se mantiene en 22 ºC, por eso también se acepta agosto.',
                    'Aumento de temperatura: 22 − 11 = 11 ºC.',
                    'El punto más bajo de toda la gráfica está en enero, a 11 ºC: esa es la temperatura media mínima.',
                ],
            },
            {
                n: 3, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 6, tipo: 'opcion',
                enunciado: 'Según la información que encontró Noa, el árbol más voluminoso del mundo es una secuoya roja, cuyo perímetro (longitud de la circunferencia) a 1,5 m de altura es de 18,2 m.\nSabiendo que L = π · d, donde «L» es la longitud de la circunferencia y «d» es el diámetro, ¿cuántos metros mide su radio, a 1,5 m de altura (aproxima a la décima)?',
                figuras: [F('q3')],
                opciones: ['2,9', '5,8', '9,1', '16,7'], correcta: 'A',
                pasos: [
                    'Despejamos el diámetro de L = π · d: d = L : π.',
                    'd = 18,2 : 3,14 ≈ 5,8 m.',
                    'Nos piden el radio, que es la mitad del diámetro: r = 5,8 : 2 ≈ 2,9 m.',
                    'Cuidado: 5,8 es el diámetro (opción trampa) y 9,1 es 18,2 : 2.',
                ],
            },
            {
                n: 4, sentido: 'Numérico', bloque: 'Conexiones', pagina: 6, tipo: 'opcion',
                enunciado: 'En una web sobre los bosques de España han visto que 2/5 de los bosques son de coníferas y 7/10 de los bosques de coníferas son pinares. ¿Qué fracción del total de bosques representan los pinares?',
                opciones: [{ frac: ['4', '7'] }, { frac: ['7', '25'] }, { frac: ['25', '7'] }, { frac: ['7', '4'] }], correcta: 'B',
                pasos: [
                    '«7/10 DE los bosques de coníferas» significa multiplicar: 7/10 de 2/5.',
                    '7/10 · 2/5 = (7 · 2) / (10 · 5) = 14/50.',
                    'Simplificamos dividiendo entre 2: 14/50 = 7/25.',
                    'Tiene sentido: los pinares son una parte de las coníferas, así que la fracción debe ser menor que 2/5 (y que 1). 25/7 y 7/4 son mayores que 1.',
                ],
            },
            {
                n: 5, sentido: 'Estocástico', bloque: 'Comunicación y representación', pagina: 7, tipo: 'opcion',
                enunciado: 'Observa en la infografía los datos sobre las causas por las que se producen los incendios forestales en España. ¿Qué gráfico de los siguientes sería correcto para representar dicha información?',
                figuras: [F('inf_incendios')],
                opciones: [{ img: F('q5A') }, { img: F('q5B') }, { img: F('q5C') }, { img: F('q5D') }], correcta: 'A',
                pasos: [
                    'Calculamos algún porcentaje: intencionados 6380 de 11 810 → 6380 : 11 810 ≈ 0,54 = 54 %.',
                    'Negligencia: 3205 : 11 810 ≈ 27 %. Rayo: 779 : 11 810 ≈ 7 %.',
                    'El gráfico A tiene justo esos porcentajes (54 %, 27 %, 7 %, 10 %, 2 %).',
                    'B tiene porcentajes que no cuadran; en C todos los rectángulos son casi iguales; en D la barra de «Intencionado» llega solo a 5000 cuando son 6380.',
                ],
            },
            {
                n: 6, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 8, tipo: 'opcion',
                enunciado: 'Carmen observa un pino muy alto que hay en el patio del instituto y ha ideado un método para medir su altura. Ha medido la sombra que proyecta el pino y la sombra que proyecta un palo de 1 metro a la misma hora. El palo proyecta una sombra de 3 metros y el pino una sombra de 24 metros.\n¿Cuál es la altura del pino, en metros?',
                figuras: [F('q6')],
                opciones: ['6', '8', '12', '24'], correcta: 'B',
                pasos: [
                    'A la misma hora, la sombra es proporcional a la altura (teorema de Tales).',
                    'El palo: su sombra es 3 veces su altura (1 m → 3 m de sombra).',
                    'El pino también: altura = sombra : 3 = 24 : 3 = 8 m.',
                ],
            },
            {
                n: 7, sentido: 'Estocástico', bloque: 'Resolución de problemas', pagina: 8, tipo: 'opcion',
                enunciado: 'Para saber qué especie de árbol hay que plantar en una zona es necesario conocer la precipitación. En Huesca en un año se obtuvieron los siguientes valores de precipitaciones mensuales (en litros/m²):\n\n¿Cuál fue la precipitación media, en litros/m², en el segundo trimestre ese año?',
                figuras: [F('q7')],
                opciones: ['56,7', '26,8', '20,9', '18,9'], correcta: 'D',
                pasos: [
                    'El segundo trimestre son abril, mayo y junio: 29,5 · 20,9 · 6,3.',
                    'Sumamos: 29,5 + 20,9 + 6,3 = 56,7.',
                    'La media es la suma entre el número de datos: 56,7 : 3 = 18,9 litros/m².',
                    'Ojo: 56,7 es la suma, no la media.',
                ],
            },
            {
                n: 8, sentido: 'Numérico', bloque: 'Conexiones', pagina: 9, tipo: 'opcion',
                enunciado: 'Manuel compara la superficie cubierta por bosques en España con la superficie cubierta por bosques en todo el planeta y escribe una conclusión para completar la infografía. ¿Cuál de las siguientes afirmaciones es correcta?',
                figuras: [F('inf_bosques')],
                opciones: [
                    'En España la superficie cubierta por bosques es del 60 %.',
                    'La superficie total cubierta por bosques en España es mayor que la cubierta por bosques en toda la Tierra.',
                    'En España, el porcentaje de superficie cubierta por bosques es un 24 % mayor que la superficie cubierta por bosques de la Tierra.',
                    'En España, la superficie cubierta por bosques es un 55 %, superior al porcentaje de superficie cubierto por bosques de la Tierra (el 31 %).',
                ],
                correcta: 'D',
                pasos: [
                    'Pasamos 11/20 a porcentaje: 11 : 20 = 0,55 = 55 %.',
                    'En la Tierra los bosques cubren el 31 %. Como 55 % > 31 %, la D es correcta.',
                    'A es falsa (es 55 %, no 60 %). B es falsa: 28 millones de ha es mucho menos que 4000 millones.',
                    'C confunde las cosas: 55 − 31 = 24 puntos de diferencia, no «un 24 % mayor».',
                ],
            },
            {
                n: 9, sentido: 'Estocástico', bloque: 'Conexiones', pagina: 9, tipo: 'opcion',
                enunciado: 'Carmen tiene en una bolsa semillas de distintas especies para plantarlas. Quedan 26 semillas distribuidas de la siguiente forma:\n\nSi planta dos semillas al azar y los dos árboles crecen, ¿cuál de las siguientes afirmaciones es cierta?',
                figuras: [F('q9')],
                opciones: [
                    'Es posible que crezcan dos endrinos.',
                    'La probabilidad de que crezcan un almendro y un pino es la misma que la de que crezcan un pino y un enebro.',
                    'Es seguro que crecerán dos robles.',
                    'La probabilidad de que crezcan un almendro y un pino es la misma que la de que crezcan un enebro y un endrino.',
                ],
                correcta: 'B',
                pasos: [
                    'A: solo hay 1 semilla de endrino, así que es imposible que salgan dos.',
                    'C: no es seguro; puede salir cualquier otra semilla.',
                    'B: almendro y pino tienen 5 semillas cada uno; pino y enebro también 5 y 5. Las dos parejas tienen las mismas posibilidades.',
                    'D: enebro (5) y endrino (1) es mucho menos probable que almendro (5) y pino (5).',
                ],
            },
            {
                n: 10, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 10, tipo: 'opcion',
                enunciado: 'Uno de los proyectos del instituto es la repoblación de árboles en un parque de la ciudad. Van a plantar los árboles de forma que sigan el siguiente patrón:\n\nAl final, la disposición quedará así:\n\nSi «v» representa el total de árboles verdes y «r» el número de árboles rosas, ¿cuál de las siguientes expresiones sirve para calcular el número de árboles rosas en función del número de árboles verdes?',
                figuras: [F('q10a'), F('q10b')],
                opciones: ['r = 2v + 2', 'r = 2v + 4', 'r = 6v', 'r = 4v + 2'], correcta: 'D',
                pasos: [
                    'Con 1 árbol verde hay 6 rosas alrededor.',
                    'En la disposición final hay 4 verdes y 18 rosas, porque los grupos comparten las parejas de rosas de en medio.',
                    'Probamos: r = 4v + 2 → con v = 1: 4 + 2 = 6 ✔; con v = 4: 16 + 2 = 18 ✔.',
                    'Cada verde nuevo añade 4 rosas (2 arriba y 2 abajo) y hay 2 rosas extra en un extremo.',
                ],
            },
        ],
    },
    {
        id: 'instituto', titulo: 'La primera semana en el instituto', emoji: '🎒', color: '#7c3aed',
        intro: 'Pilar es muy organizada y quiere programar muy bien su primera semana en el instituto. Hay muchas cosas en las que pensar y no quiere que se le olvide nada. Por eso ha hecho la siguiente lista de cosas que tiene que analizar para que todo salga perfecto.\nHa buscado además en el móvil la localización del instituto y de su casa para ver las posibles rutas que puede usar para llegar.\nAhora solo le queda sentarse y planificar. ¿Puedes ayudar a Pilar a preparar su primera semana de instituto?',
        figuras: [F('lista'), F('mapa')],
        items: [
            {
                n: 11, sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 13, tipo: 'opcion',
                enunciado: 'Pilar quiere salir de casa a las 8:00 h, pero antes tiene que hacer las siguientes tareas:\n• Ducharse: 15 minutos\n• Desayunar: 20 minutos\n• Vestirse y preparar la mochila: 25 minutos\nAdemás, quiere dormir 8 horas. ¿A qué hora debe acostarse, como muy tarde, para poder levantarse a tiempo y hacer todas sus tareas?',
                opciones: ['A las 22:00 h', 'A las 22:30 h', 'A las 23:00 h', 'A las 23:30 h'], correcta: 'C',
                pasos: [
                    'Tiempo de las tareas: 15 + 20 + 25 = 60 minutos = 1 hora.',
                    'Para salir a las 8:00 debe levantarse a las 7:00.',
                    'Si quiere dormir 8 horas, se acuesta 8 horas antes de las 7:00: a las 23:00.',
                ],
            },
            {
                n: 12, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 13, tipo: 'opcion',
                enunciado: 'Pilar va a calcular cuánto dinero va a gastarse en la cafetería. Para ello ha consultado la página web del instituto y ha encontrado los siguientes precios:\n\nSe va a llevar un billete de 20 € porque piensa tomarse un menú al mediodía y luego, además, un zumo para el camino de vuelta. ¿Qué porcentaje de los 20 € le va a sobrar?',
                figuras: [F('q12')],
                opciones: ['14 %', '30 %', '60 %', '70 %'], correcta: 'D',
                pasos: [
                    'Gasta el menú (4,50 €) y un zumo (1,50 €): 4,50 + 1,50 = 6 €.',
                    'Le sobran 20 − 6 = 14 €.',
                    'Porcentaje que sobra: 14 de 20 → 14 : 20 = 0,7 = 70 %.',
                    'Ojo: 14 % confunde los euros con el porcentaje, y 30 % es lo que gasta.',
                ],
            },
            {
                n: 13, sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 14, tipo: 'opcion',
                enunciado: 'Para el primer día de clase, les han pedido que lleven cartulinas cuadradas pequeñas. Pilar tiene una cartulina grande de 80 cm de largo y 60 cm de ancho y quiere aprovecharla cortando cuadrados todos iguales, para que no sobre nada de cartulina.\n¿Cuál es la mayor medida posible, en cm, que pueden tener los lados de las cartulinas pequeñas?',
                figuras: [F('q13')],
                opciones: ['10', '15', '20', '30'], correcta: 'C',
                pasos: [
                    'Para que no sobre nada, el lado del cuadrado tiene que caber un número exacto de veces en 80 y en 60: debe ser divisor de los dos.',
                    'Queremos el mayor: el máximo común divisor. 80 = 2⁴ · 5 y 60 = 2² · 3 · 5 → m.c.d. = 2² · 5 = 20.',
                    'Comprobación: 80 : 20 = 4 y 60 : 20 = 3 → 12 cuadrados de 20 cm sin que sobre nada.',
                    '30 no sirve: 80 : 30 no es exacto.',
                ],
            },
            {
                n: 14, sentido: 'Algebraico', bloque: 'Comunicación y representación', pagina: 15, tipo: 'opcion',
                enunciado: 'Pilar quiere ver cuál es la mejor manera para llegar al instituto. La aplicación del móvil le propone distintas rutas según el medio de transporte.\n\n¿Qué gráfica representa correctamente el movimiento de los tres medios de transporte?',
                figuras: [F('q14')],
                opciones: [{ img: F('q14A') }, { img: F('q14B') }, { img: F('q14C') }, { img: F('q14D') }], correcta: 'B',
                pasos: [
                    'Cada línea debe terminar en el punto (tiempo, distancia) de su ruta.',
                    'Andando: 20 min y 1,4 km = 1400 m. Coche: 16 min y 1800 m. Bici: 11 min y 2100 m.',
                    'En B: la bici acaba en (11, 2100), el coche en (16, 1800) y andando en (20, 1400) ✔.',
                    'A cambia el coche por la bici; en C andando llega solo a unos 750 m; en D la bici llega en 6 minutos.',
                ],
            },
            {
                n: 15, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 16, tipo: 'opcion',
                enunciado: 'El instituto tiene una escuela de ajedrez y todos los años participan en diferentes torneos. Como los tableros de juego se usan mucho, de vez en cuando hay que pintarlos.\nHace falta pintura de color marrón para poder pintar las casillas oscuras del tablero.\nPilar quiere saber cuánta pintura se necesitará para pintar 10 tableros como los de la figura. La pintura tiene el rendimiento que aparece en la etiqueta (100 ml pintan 1 m²).\n\nLa cantidad de pintura, en ml, que más se aproxima a lo que se necesita para poder pintar los 10 tableros es:',
                figuras: [F('q15')],
                opciones: ['15', '30', '151', '302'], correcta: 'C',
                pasos: [
                    'Área de un tablero: 0,55 · 0,55 = 0,3025 m².',
                    'Solo se pintan las casillas oscuras, que son la mitad: 0,3025 : 2 ≈ 0,151 m² por tablero.',
                    'Diez tableros: 0,151 · 10 = 1,51 m².',
                    'Si 100 ml pintan 1 m², para 1,51 m² hacen falta 151 ml. (302 sería pintando también las casillas claras.)',
                ],
            },
            {
                n: 16, sentido: 'Estocástico', bloque: 'Razonamiento y prueba', pagina: 17, tipo: 'opcion',
                enunciado: 'Pilar ha consultado el horario de su grupo porque la semana que viene tiene que ir al médico y va a tener que faltar un día a primera hora, aunque aún no sabe exactamente qué día le dará cita el médico.\n¿Cuál es la probabilidad de que tenga que faltar a una clase de Lengua o a una clase de Mates?',
                figuras: [F('q16')],
                opciones: [{ frac: ['1', '5'] }, { frac: ['2', '5'] }, { frac: ['3', '5'] }, { frac: ['4', '5'] }], correcta: 'C',
                pasos: [
                    'Solo cuenta la primera hora (08:30-09:25) de los 5 días: 5 casos posibles.',
                    'Primera hora: lunes Lengua, martes Lengua, miércoles Mates, jueves Música, viernes FyQ.',
                    'Casos favorables (Lengua o Mates): lunes, martes y miércoles → 3.',
                    'Probabilidad = favorables / posibles = 3/5.',
                ],
            },
            {
                n: 17, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 18, tipo: 'opcion',
                enunciado: 'Al llegar a su clase, Pilar ha encontrado este reto.\nSe trata de encontrar el cubo que debe colocarse en la parte superior de la pirámide para continuar la serie que forman los cubos ya colocados.\n¿Qué cubo debe escoger Pilar para colocar en lo alto de la pirámide y conseguir así el reto?',
                figuras: [F('q17')],
                opciones: [{ img: F('q17A') }, { img: F('q17B') }, { img: F('q17C') }, { img: F('q17D') }], correcta: 'A',
                pasos: [
                    'Fíjate en cada fila de abajo arriba. Color de la tapa: azul, blanco, azul… → la siguiente es blanca.',
                    'Número de la cara izquierda: 1, 3, 5… (impares, +2) → el siguiente es 7.',
                    'Número de la cara derecha: 2, 4, 8… (se duplica, ×2) → el siguiente es 16.',
                    'El cubo de arriba es blanco con 7 y 16: la opción A.',
                ],
            },
            {
                n: 18, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 19, tipo: 'opcion',
                enunciado: 'El viernes se ha organizado una excursión de comienzo de curso para el alumnado de 2.º de ESO. De los 120 alumnos y alumnas que podían ir, se han apuntado el 95 %. Además, irán 5 profesores para acompañarlos.\nSe han pedido autobuses de 30 plazas.\n¿Cuántos autobuses se van a necesitar para la excursión?',
                opciones: ['2', '3', '4', '5'], correcta: 'C',
                pasos: [
                    'El 95 % de 120: 120 · 0,95 = 114 alumnos.',
                    'Con los 5 profesores: 114 + 5 = 119 personas.',
                    'Autobuses: 119 : 30 = 3,97. Con 3 autobuses (90 plazas) no caben, así que hacen falta 4.',
                ],
            },
            {
                n: 19, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 19, tipo: 'opcion',
                enunciado: 'El centro apuesta por los RECREOS SALUDABLES y va a repartir fruta entre el alumnado en el patio del instituto.\nPara organizarlo se ha pensado que, cada día, dos grupos participen en el reparto de la fruta.\nEmpezarán el próximo lunes y, justo ese día, le ha tocado repartir al grupo de Pilar y al de su primo Luis, que está dos cursos por encima.\n• A la clase de Pilar le toca repartir cada 15 días.\n• A la de su primo Luis cada 18 días.\n¿Cuántos días pasarán hasta que vuelvan a coincidir?',
                opciones: ['15', '30', '45', '90'], correcta: 'D',
                pasos: [
                    'Vuelven a coincidir en un número de días que sea múltiplo de 15 y de 18 a la vez: buscamos el mínimo común múltiplo.',
                    '15 = 3 · 5 y 18 = 2 · 3² → m.c.m. = 2 · 3² · 5 = 90.',
                    'Comprobación: 90 : 15 = 6 y 90 : 18 = 5, exactos. Antes de 90 no coinciden (30 y 45 no son múltiplos de 18).',
                ],
            },
            {
                n: 20, sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 20, tipo: 'opcion',
                enunciado: 'Para el programa de los RECREOS SALUDABLES el centro propone que los envases para contener la fruta tengan esta forma:\n\nSe van a construir en el instituto utilizando cartón.\n¿Qué figura habrá que dibujar sobre el cartón para que, al cortar y doblar, se pueda formar el envase de la figura?',
                figuras: [F('q20')],
                opciones: [{ img: F('q20A') }, { img: F('q20B') }, { img: F('q20C') }, { img: F('q20D') }], correcta: 'B',
                pasos: [
                    'El envase tiene un fondo cuadrado y cuatro paredes con forma de trapecio, todas inclinadas hacia fuera.',
                    'En el desarrollo debe haber 1 cuadrado y 4 trapecios iguales; cada trapecio se apoya en el fondo por su lado corto.',
                    'En B los 4 trapecios forman una tira que, al doblarla, rodea el cuadrado y cierra las cuatro paredes.',
                    'A tiene dos cuadrados; C y D no cierran bien: alguna pared queda mal orientada o se superpone al doblar.',
                ],
            },
        ],
    },
    {
        id: 'cocina', titulo: 'Cocinando en familia', emoji: '🍰', color: '#0ea5e9',
        intro: 'El sábado ha amanecido lluvioso y la familia de Sara ha decidido dedicarlo a cocinar. Para ello han recuperado el viejo libro de recetas de la abuela, aunque también utilizarán TikTok donde Jorge, el hermano de Sara, ha visto varios vídeos con recetas fáciles de hacer.\nAhora hay que ponerse manos a la obra y decidir qué cocinar. Para que los platos que van a preparar salgan perfectos, va a ser necesario que Sara y Jorge utilicen sus conocimientos matemáticos.',
        figuras: [F('recetas'), F('tiktok')],
        items: [
            {
                n: 21, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 23, tipo: 'opcion',
                enunciado: 'Lo primero que quieren cocinar es este bizcocho, pero quieren hacerlo solo para 4 personas y que no sobre nada.\n¿Cuántos gramos de harina deberán utilizar?',
                figuras: [F('q21')],
                opciones: ['100', '133', '200', '450'], correcta: 'C',
                pasos: [
                    'La receta es para 6 personas y lleva 300 g de harina.',
                    'Para 1 persona: 300 : 6 = 50 g.',
                    'Para 4 personas: 50 · 4 = 200 g. (Es proporcionalidad directa: menos personas, menos harina.)',
                ],
            },
            {
                n: 22, sentido: 'Algebraico', bloque: 'Comunicación y representación', pagina: 24, tipo: 'opcion',
                enunciado: '¿Qué gráfico representa el proceso de batir la mezcla?',
                figuras: [F('q22')],
                opciones: [{ img: F('q22A') }, { img: F('q22B') }, { img: F('q22C') }, { img: F('q22D') }], correcta: 'C',
                pasos: [
                    'La receta: 2 minutos a velocidad baja, 1 minuto de reposo (velocidad 0) y 30 segundos a velocidad alta.',
                    'Tramos: de 0 a 2 min velocidad baja; de 2 a 3 min velocidad 0; de 3 a 3,5 min velocidad alta.',
                    'El gráfico C tiene exactamente esos tramos.',
                    'A tiene el reposo de solo medio minuto; B y D no tienen reposo (la batidora nunca se para).',
                ],
            },
            {
                n: 23, sentido: 'Espacial', bloque: 'Resolución de problemas', pagina: 25, tipo: 'opcion',
                enunciado: 'Una vez hecha la mezcla de todos los ingredientes, observan que su volumen es de 750 ml.\nAhora tienen que ponerlo en un molde para poder meterlo al horno. El molde que tienen es rectangular y mide 20 cm de largo y 15 cm de ancho.\n¿Qué altura, en cm, alcanzará la mezcla al ponerla en el molde?\n\nNota: 1 ml = 1 cm³',
                figuras: [F('q23')],
                opciones: ['2', '2,5', '3,75', '5'], correcta: 'B',
                pasos: [
                    'La mezcla ocupa 750 ml = 750 cm³.',
                    'Volumen = largo · ancho · altura → 750 = 20 · 15 · h = 300 · h.',
                    'h = 750 : 300 = 2,5 cm.',
                ],
            },
            {
                n: 24, sentido: 'Estocástico', bloque: 'Resolución de problemas', pagina: 26, tipo: 'opcion',
                enunciado: 'Ahora van a hacer una ensalada de atún que Jorge ha visto en TikTok.\nAntes de empezar, le piden a Jorge que consulte el vídeo, pero ya no puede verlo porque ha superado el límite de tiempo diario de uso de TikTok.\nObserva el siguiente gráfico de uso de TikTok de la última semana, y responde.\n¿Cuál es el tiempo medio diario que ha estado Jorge usando TikTok?',
                figuras: [F('q24')],
                opciones: ['Menos de 15 minutos', 'Entre 15 minutos y 30 minutos', 'Entre 30 minutos y 45 minutos', 'Más de 45 minutos'], correcta: 'B',
                pasos: [
                    'Leemos el gráfico: dom 25, lun 45, mar 60, mié 0, jue 15, vie 0, sáb 50 minutos.',
                    'Suma: 25 + 45 + 60 + 0 + 15 + 0 + 50 = 195 minutos.',
                    'La media diaria se divide entre los 7 días (también los días con 0): 195 : 7 ≈ 27,9 minutos.',
                    'Está entre 15 y 30 minutos. (Si se olvidan los días con 0: 195 : 5 = 39, que es un error.)',
                ],
            },
            {
                n: 25, sentido: 'De la medida', bloque: 'Razonamiento y prueba', pagina: 27, tipo: 'opcion',
                enunciado: 'Ya han sacado el bizcocho del horno y se está enfriando. Sara y Jorge quieren cubrirlo con nata montada, pero saben que tiene mucha grasa y, por tanto, no quieren poner demasiada.\nLa nata que hay en la nevera tiene el 35 % de grasa. Prueban a echar un envase entero, pero les parece que no queda bien cubierto y deciden echar otro envase igual que el primero.\n¿Qué sucederá con la cantidad de grasa que tendrá la cubierta del bizcocho al echar el segundo envase de nata?',
                figuras: [F('q25')],
                opciones: ['Será un 35 % mayor', 'Será la misma', 'Será el doble', 'Será el 70 % de la nata'], correcta: 'C',
                pasos: [
                    'Cada envase tiene la misma cantidad de grasa (el 35 % de lo que pesa).',
                    'Con dos envases hay el doble de nata y, por tanto, el doble de gramos de grasa.',
                    'El porcentaje de grasa de la nata sigue siendo 35 % (no pasa a 70 %), pero la CANTIDAD de grasa es el doble.',
                ],
            },
            {
                n: 26, sentido: 'De la medida', bloque: 'Conexiones', pagina: 27, tipo: 'huecos',
                enunciado: 'Sara ha visto una receta para hacer pescado al horno, pero hay algo diferente. Dice que hay que calentar el horno a 410 Fahrenheit (ºF). En una película vio que los Fahrenheit es la unidad en la que miden la temperatura en otros países.\nEl horno tiene graduada la temperatura en grados Celsius (ºC), así que busca en internet la equivalencia entre ambas unidades y encuentra la siguiente fórmula:\n\nºC = (ºF − 32) · 5 / 9\n\n¿A cuántos ºC deberá calentar el horno Sara?',
                figuras: [F('q26')],
                campos: [{ antes: 'Deberá calentarlo a', despues: 'ºC', sol: [210] }],
                pasos: [
                    'Sustituimos ºF = 410 en la fórmula: (410 − 32) · 5 / 9.',
                    'Primero el paréntesis: 410 − 32 = 378.',
                    'Multiplicamos por 5: 378 · 5 = 1890.',
                    'Dividimos entre 9: 1890 : 9 = 210 ºC.',
                ],
            },
            {
                n: 27, sentido: 'Algebraico', bloque: 'Resolución de problemas', pagina: 28, tipo: 'vf',
                enunciado: 'El padre de Sara y Jorge propone a sus hijos un reto. Coloca en una balanza unos tomates iguales y unos pimientos iguales y anota el resultado de su peso.\n\nMarca si son verdaderas o falsas las siguientes afirmaciones:',
                figuras: [F('q27')],
                filas: [
                    { texto: 'Cada tomate pesa más de 100 gramos.', sol: true },
                    { texto: 'Un pimiento pesa más que un tomate.', sol: false },
                    { texto: 'Si pesamos tres pimientos la balanza marcaría 0,270 kg.', sol: true },
                ],
                pasos: [
                    'Tres tomates pesan 0,450 kg = 450 g → un tomate pesa 450 : 3 = 150 g. Más de 100 g: verdadero.',
                    'Un tomate y dos pimientos pesan 330 g → dos pimientos pesan 330 − 150 = 180 g → un pimiento pesa 90 g.',
                    'Un pimiento (90 g) pesa menos que un tomate (150 g): falso.',
                    'Tres pimientos: 3 · 90 = 270 g = 0,270 kg: verdadero.',
                ],
            },
            {
                n: 28, sentido: 'Algebraico', bloque: 'Razonamiento y prueba', pagina: 28, tipo: 'opcion',
                enunciado: 'Para hacerlo un poco más difícil, les dice que va a llamar x al peso de un tomate e y al peso de un pimiento.\n¿Cuál será el sistema de ecuaciones que hay que plantear para calcular el peso de un tomate y el peso de un pimiento?',
                figuras: [F('q27')],
                opciones: ['3x = 0,450 ;  3x + y = 0,330', '3x = 0,450 ;  x + 2y = 0,330', '3x = 0,450 ;  2x + y = 0,330', '3x = 0,450 ;  x + y = 0,330'], correcta: 'B',
                pasos: [
                    'Primera balanza: 3 tomates → 3x = 0,450.',
                    'Segunda balanza: 1 tomate y 2 pimientos → x + 2y = 0,330.',
                    'El sistema es el B. Fíjate en contar bien cuántos hay de cada uno en cada balanza.',
                ],
            },
            {
                n: 29, sentido: 'Espacial', bloque: 'Razonamiento y prueba', pagina: 29, tipo: 'opcion',
                enunciado: 'El bizcocho de limón recubierto con nata ya está listo para poder comerlo, pero Sara quiere decorarlo antes con pastillas de chocolate de diferentes colores.\nHa empezado formando figuras con cinco pastillas de diferentes colores. La posición de las pastillas sigue un patrón.\n¿Cuál sería la forma de colocar las pastillas a continuación para seguir el patrón?',
                figuras: [F('q29')],
                opciones: [{ img: F('q29A') }, { img: F('q29B') }, { img: F('q29C') }, { img: F('q29D') }], correcta: 'C',
                pasos: [
                    'Mira cómo se mueve cada color de una figura a la siguiente: las 5 posiciones son arriba-izquierda, arriba-derecha, centro, abajo-izquierda y abajo-derecha.',
                    'Por ejemplo, la M (marrón) va: arriba-izquierda → arriba-derecha → abajo-derecha → abajo-izquierda… y la siguiente posición del ciclo es el centro.',
                    'Siguiendo el mismo movimiento con cada color, en la 5.ª figura quedan V y C arriba, M en el centro, A abajo a la izquierda y R abajo a la derecha.',
                    'Esa es la opción C.',
                ],
            },
            {
                n: 30, sentido: 'Numérico', bloque: 'Resolución de problemas', pagina: 30, tipo: 'opcion',
                enunciado: 'Hay que partir el bizcocho en cuatro trozos que tienen que cumplir unas condiciones:\n• La madre de Sara se va a comer un tercio del bizcocho.\n• El padre de Sara se comerá la mitad de lo que ha dejado la madre.\n• El resto lo van a repartir Sara y Jorge en dos porciones iguales.\n¿Qué fracción del total representa el trozo de bizcocho que se comerá Sara?',
                figuras: [F('q30')],
                opciones: [{ frac: ['1', '3'] }, { frac: ['1', '4'] }, { frac: ['2', '5'] }, { frac: ['1', '6'] }], correcta: 'D',
                pasos: [
                    'La madre se come 1/3, así que deja 1 − 1/3 = 2/3.',
                    'El padre come la mitad de 2/3: 2/3 : 2 = 1/3. Quedan 2/3 − 1/3 = 1/3.',
                    'Sara y Jorge se reparten ese 1/3 en dos partes iguales: 1/3 : 2 = 1/6 cada uno.',
                    'Comprobación: 1/3 + 1/3 + 1/6 + 1/6 = 1 ✔.',
                ],
            },
        ],
    },
];

export const DIAG_2ESO_2526 = {
    id: '2eso_2526',
    curso: '2.º ESO',
    titulo: 'Evaluación de diagnóstico 2.º ESO',
    edicion: 'Curso 2025-2026',
    subtitulo: 'Prueba de Competencia Específica de Matemáticas',
    pdf: '/diagnostico/2eso-2526/prueba.pdf',
    guia: '/diagnostico/2eso-2526/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 2.º ESO 2025-2026 (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes; contenido adaptado por el Centro de Evaluación, Formación y Calidad de Aragón, CEFyCA). Soluciones de la guía de codificación oficial. Se reproduce con fines educativos citando la fuente. Las explicaciones paso a paso son de Pikt.',
    partes: PARTES,
};
