// Evaluación de diagnóstico 2.º ESO · Curso 2023-2024 · Prueba de Competencias Específicas de Matemáticas (INEE · MEFD).
// Enunciados del cuadernillo oficial y soluciones de la Guía de codificación oficial (códigos de ítem D2SM23xxxx).
// Las explicaciones («explica») son propias de Pikt. Las figuras se recortaron del PDF a public/diagnostico/2eso-2324/.
//
// Tipos de ítem:
//  · opcion  → opciones (texto | { img } | { frac: [num, den] }), correcta: 'A'…'D'
//  · huecos  → campos [{ antes, despues, sol: [números aceptados] }]  (todo correcto = código 1)
//  · dos     → afirmaciones, correctas: [índices]  (hay que marcar exactamente esas)
//  · vf      → filas [{ texto, sol: true|false }]
//  · elegir  → frases [{ texto, opciones, correcta: índice }]  («rodea la opción correcta»)

const F = n => `/diagnostico/2eso-2324/${n}.webp`;

const PARTES = [
    {
        id: 'factura', titulo: 'La factura eléctrica', emoji: '💡', color: '#0284c7',
        intro: 'Para entender la factura de la electricidad que llega a nuestro hogar, hay que tener en cuenta que, fundamentalmente, pagamos por los siguientes conceptos: la potencia contratada (kW), la energía consumida (kWh), el alquiler de equipos de medida y los impuestos.\nAdemás, en otro apartado de la factura podemos consultar la evolución de nuestro consumo de energía en los últimos meses.',
        figuras: [F('factura'), F('consumo')],
        items: [
            {
                n: 1, codigo: 'D2SM230201', bloque: 'Resolución de problemas', sentido: 'Algebraico', grado: 2, pagina: 5, tipo: 'opcion',
                enunciado: 'En la última factura que ha llegado a casa podemos ver que tenemos contratada una potencia de 3,3 kW y que la compañía cobra cada kW contratado a 0,089896 € al día. El problema es que algo se ha debido de caer sobre la factura y no se puede leer el número de días por los que se está facturando.\n\nSabiendo que por la potencia contratada el importe total es 3,56 €, ¿qué operación deberé hacer para calcular esos días?',
                figuras: [F('q1')],
                opciones: [{ frac: ['3,3 · 0,089896', '3,56'] }, { frac: ['3,3 · 3,56', '0,089896'] }, { frac: ['3,56', '3,3 · 0,089896'] }, { frac: ['3,56 · 0,089896', '3,3'] }],
                correcta: 'C',
                explica: 'El importe es 3,3 · días · 0,089896 = 3,56. Para despejar los días se divide el importe entre lo que cuesta un día: 3,56 : (3,3 · 0,089896) ≈ 12 días.',
            },
            {
                n: 2, codigo: 'D2SM230202', bloque: 'Resolución de problemas', sentido: 'Numérico', grado: 1, pagina: 5, tipo: 'huecos',
                enunciado: 'En otro apartado de la factura podemos ver la energía que hemos consumido y el precio del kWh.\n\nEnergía facturada: 97 kWh x 0,1587 €/kWh\n\n¿Cuál será el coste, en euros, por este concepto? Expresa el valor redondeándolo a las décimas.',
                campos: [{ antes: 'Respuesta:', despues: '€', sol: [15.4] }],
                explica: '97 · 0,1587 = 15,3939 €. Redondeado a las décimas: 15,4 €.',
            },
            {
                n: 3, codigo: 'D2Sm230203', bloque: 'Conexiones', sentido: 'Numérico', grado: 2, pagina: 6, tipo: 'huecos',
                enunciado: 'En el apartado de impuestos, nos hemos dado cuenta de que figura el concepto IVA Reducido (5 %).\n\nSabiendo que el importe sobre el que se aplica es de 38 €, completa la siguiente tabla indicando la cuantía del IVA y el total de la factura con IVA:\n\nSin IVA: 38 €',
                campos: [{ antes: 'IVA (5 %):', despues: '€', sol: [1.9] }, { antes: 'TOTAL con IVA:', despues: '€', sol: [39.9] }],
                explica: 'El 5 % de 38 es 38 · 0,05 = 1,90 €. El total con IVA es 38 + 1,90 = 39,90 € (o directamente 38 · 1,05).',
            },
            {
                n: 4, codigo: 'D2SM230204', bloque: 'Resolución de problemas', sentido: 'Estocástico', grado: 2, pagina: 7, tipo: 'opcion',
                enunciado: 'Hemos encontrado una infografía donde figuran los principales orígenes de la electricidad en España:\n\n¿Cuál de los siguientes diagramas de sectores refleja correctamente los datos de la infografía?',
                figuras: [F('q4')],
                opciones: [{ img: F('q4A') }, { img: F('q4B') }, { img: F('q4C') }, { img: F('q4D') }],
                correcta: 'D',
                explica: 'Renovable (48 %) ocupa casi media tarta; nuclear y gas natural (20 %) son iguales, un quinto cada uno; cogeneración (10 %) es la mitad que ellos y carbón (2 %) es una línea fina. Solo en el D la cogeneración es la mitad del gas natural y la nuclear igual que el gas.',
            },
            {
                n: 5, codigo: 'D2SM230205', bloque: 'Resolución de problemas', sentido: 'De la medida', grado: 3, pagina: 8, tipo: 'opcion',
                enunciado: 'Para abaratar la factura de la luz vamos a sustituir las bombillas halógenas de casa por bombillas led de bajo consumo.\nNos han indicado que para una correcta iluminación de la vivienda se debe incluir al menos una bombilla por cada 6 m² de superficie. Para calcular el número de bombillas hemos sacado los planos de la casa.\n\nNota: A, B, C y D vienen expresados en metros.\n\n¿Qué expresión se corresponde con el cálculo del número de bombillas que necesitaremos comprar?',
                figuras: [F('q5')],
                opciones: [{ frac: ['[D · C + D · (B − C)]', '6'] }, { frac: ['[D · C + B · (A − D)]', '6'] }, { frac: ['[D · C + A · B]', '6'] }, { frac: ['[C · (A − D) + B · (A − D)]', '6'] }],
                correcta: 'B',
                explica: 'La casa son dos rectángulos: el pequeño de arriba mide C × D y el grande de abajo mide B de ancho y A − D de alto. Superficie = D · C + B · (A − D); se divide entre 6 m² por bombilla.',
            },
            {
                n: 6, codigo: 'D2SM230206', bloque: 'Conexiones', sentido: 'Estocástico', grado: 2, pagina: 9, tipo: 'dos',
                enunciado: 'Observa el gráfico de EVOLUCIÓN DE CONSUMO (kWh) y señala las DOS afirmaciones que son correctas.',
                figuras: [F('q6')],
                afirmaciones: [
                    'En los tres últimos meses los consumos han sido los más altos de todos los registrados',
                    'En los meses de verano el consumo ha sido mayor que en los meses de invierno',
                    'El consumo en octubre de 2022 fue 100 kWh superior que en octubre de 2021',
                    'En noviembre de 2022 el consumo fue más del doble que la media',
                ],
                correctas: [0, 3],
                explica: 'Oct., nov. y dic. de 2022 son las tres barras más altas. En verano (jn., jl., ag.) el consumo es de los más bajos. Octubre de 2022 (≈ 110) no supera en 100 kWh a octubre de 2021 (≈ 65). Noviembre de 2022 (≈ 170) es más del doble de la media (69 · 2 = 138).',
            },
            {
                n: 7, codigo: 'D2SM230207', bloque: 'Resolución de problemas', sentido: 'Numérico', grado: 2, pagina: 9, tipo: 'opcion',
                enunciado: 'Al sustituir las bombillas halógenas por bombillas led queremos mantener el mismo nivel de luminosidad. Ahora mismo las bombillas halógenas que tenemos tienen una potencia de 75 W y hemos encontrado un fabricante que nos asegura que con sus bombillas led, con un 88 % menos de potencia, tendremos la misma luminosidad. ¿De cuántos vatios (W) de potencia es la bombilla que nos ofrece ese fabricante?',
                figuras: [F('q7')],
                opciones: ['9', '10', '13', '66'],
                correcta: 'A',
                explica: 'Si gasta un 88 % menos, gasta el 12 % de 75 W: 75 · 0,12 = 9 W. (66 W es el 88 %, lo que se ahorra.)',
            },
            {
                n: 8, codigo: 'D2SM230208', bloque: 'Razonamiento y prueba', sentido: 'Algebraico', grado: 3, pagina: 10, tipo: 'opcion',
                enunciado: 'Hemos diseñado un modelo de lámpara con bombillas led utilizando focos en forma de rombo de color negro rodeados de otros focos de rombo de colores.\n\nQueremos descubrir una fórmula para calcular el número de rombos de colores en función del número de rombos negros que hay que utilizar.\nSiendo «c» el número de rombos de colores y «n» el número de rombos negros, ¿cuál es la fórmula correcta?',
                figuras: [F('q8')],
                opciones: ['c = 2 (n − 1)', 'c = 2 n', 'c = 2 n + 2', 'c = 2 n + 1'],
                correcta: 'C',
                explica: 'Con 4 rombos negros hay 5 de colores arriba y 5 abajo: 10 = 2 · 4 + 2. En cada fila hay un rombo de color más que negros: c = 2 (n + 1) = 2n + 2.',
            },
            {
                n: 9, codigo: 'D2Sm230209', bloque: 'Comunicación y representación', sentido: 'Numérico', grado: 2, pagina: 10, tipo: 'elegir',
                enunciado: 'La energía que consume un electrodoméstico se calcula multiplicando su potencia por el número de horas que está funcionando.\nEn la siguiente tabla aparecen los datos de potencia y de tiempo de utilización de la lavadora en este mes, así como la tarifa del kWh:\n\nPotencia: 1500 W = 1,5 kW\nTiempo de utilización: 20 horas\nTarifa: 0,17 €/kWh\n\nElige la opción correcta para completar estas frases:',
                frases: [
                    { texto: 'El consumo de energía de la lavadora este mes es de:', opciones: ['30 kWh', '30 kW', '3 kWh'], correcta: 0 },
                    { texto: 'El coste que supone el consumo de energía de la lavadora es de:', opciones: ['5,01 €', '5,1 €', '51 €'], correcta: 1 },
                ],
                explica: 'Energía = 1,5 kW · 20 h = 30 kWh (la energía se mide en kWh, no en kW). Coste = 30 · 0,17 = 5,1 €.',
            },
            {
                n: 10, codigo: 'D2Sm230210', bloque: 'Comunicación y representación', sentido: 'Espacial', grado: 1, pagina: 11, tipo: 'opcion',
                enunciado: 'Vamos a poner las nuevas bombillas led en una lámpara que tenemos en casa, regalo de mi abuela. Hemos hecho una fotografía desde el suelo y vemos que tiene unas formas geométricas curiosas.\n\nSi unimos cada bombilla con la más cercana mediante una línea recta, la figura geométrica que se forma es un…',
                figuras: [F('q10')],
                opciones: ['Pentágono', 'Rectángulo', 'Triángulo', 'Hexágono'],
                correcta: 'D',
                explica: 'Desde abajo se ven 6 brazos con una bombilla en cada extremo: al unirlas se forma un polígono de 6 lados, un hexágono.',
            },
            {
                n: 11, codigo: 'D2Sm230211', bloque: 'Comunicación y representación', sentido: 'Espacial', grado: 1, pagina: 11, tipo: 'huecos',
                enunciado: 'En esa misma lámpara, ¿cuántos grados mide el ángulo que forman dos brazos consecutivos?',
                figuras: [F('q10')],
                campos: [{ antes: 'El ángulo mide', despues: 'grados', sol: [60] }],
                explica: 'Los 6 brazos reparten la vuelta completa en partes iguales: 360° : 6 = 60°.',
            },
        ],
    },
    {
        id: 'kangaroo', titulo: 'El nuevo instituto «IES Kangaroo»', emoji: '🏫', color: '#dc2626',
        intro: 'Para celebrar el quinto aniversario del último de los institutos abiertos en la ciudad, se han diseñado algunas actividades para el alumnado y profesorado del centro. Estas actividades son muy variadas; van desde estudios estadísticos a juegos programados, y muchas más.\nEn el siguiente plano, dibujado a escala, puedes ver la distribución de los edificios del instituto en el que se van a desarrollar las diferentes actividades.',
        figuras: [F('ies'), F('plano')],
        items: [
            {
                n: 12, codigo: 'D2SM230301', bloque: 'Resolución de problemas', sentido: 'Numérico', grado: 2, pagina: 13, tipo: 'opcion',
                enunciado: 'Para empezar a organizar las actividades, se necesita saber cuántos alumnos hay matriculados en el centro. Al consultar los números, se observa que en Bachillerato hay matriculados 30 estudiantes más que en toda la ESO. Si en total hay 440 alumnos y alumnas matriculados en el centro, ¿cuántos estudiantes hay matriculados en ESO y cuántos en Bachillerato?',
                opciones: ['200 en la ESO y 230 en Bachillerato', '205 en la ESO y 235 en Bachillerato', '210 en la ESO y 230 en Bachillerato', '215 en la ESO y 225 en Bachillerato'],
                correcta: 'B',
                explica: 'Si x son los de ESO: x + (x + 30) = 440 → 2x = 410 → x = 205 en la ESO y 235 en Bachillerato. Las opciones A y C no suman 440 y la D no tiene 30 de diferencia.',
            },
            {
                n: 13, codigo: 'D2SM230302', bloque: 'Comunicación y representación', sentido: 'Algebraico', grado: 2, pagina: 13, tipo: 'opcion',
                enunciado: 'El instituto tiene habilitada una sala de juegos en el polideportivo para los tiempos de recreo en el horario escolar. Posee varios juegos de mesa, y, como juego estrella, está el billar americano.\n\nLa mesa tiene forma rectangular, formada por dos cuadrados unidos. Si el lado mayor de la mesa de billar mide n, el área de la mesa de billar será:',
                figuras: [F('q13')],
                opciones: ['n + 2n', 'n · 2n', 'n + n/2', 'n · n/2'],
                correcta: 'D',
                explica: 'Si dos cuadrados forman el rectángulo, el lado menor es la mitad del mayor: n/2. Área = base · altura = n · n/2.',
            },
            {
                n: 14, codigo: 'D2SM230303', bloque: 'Resolución de problemas', sentido: 'Estocástico', grado: 3, pagina: 14, tipo: 'opcion',
                enunciado: 'El billar americano se juega con 16 bolas, una blanca, llamada bola de tiro, y 15 bolas numeradas de 1 a 15:\n• Las bolas 1 a 8, llamadas lisas, van pintadas de un solo color.\n• Las bolas 9 a 15, llamadas rayadas, presentan solo una franja de color.\nCada jugador elige un tipo de bolas y, por turnos, golpeará la bola blanca con el objetivo de introducir sus bolas en los agujeros. Se debe evitar meter la bola negra con el número 8, ya que el jugador que lo haga perderá la partida.\nDespués de unas cuantas tiradas, Pedro y Juan observan que en la mesa quedan, además de la bola blanca, las siguientes bolas:\n\nPedro lanza y, con una carambola, consigue meter las dos bolas rayadas. El problema es que, del mismo golpe, ha metido también una bola lisa. Sabiendo que todas las bolas lisas tienen la misma probabilidad de entrar en un agujero, ¿qué probabilidad hay de que haya metido la bola negra?',
                figuras: [F('q14')],
                opciones: [{ frac: ['1', '6'] }, { frac: ['1', '4'] }, { frac: ['1', '3'] }, { frac: ['1', '2'] }],
                correcta: 'B',
                explica: 'Quedan 6 bolas: 2 rayadas (13 y 9) y 4 lisas (7, 4, 8 y 1). Sabemos que entró una lisa y las 4 son igual de probables, así que P(la 8) = 1/4. (1/6 sería contar también las rayadas.)',
            },
            {
                n: 15, codigo: 'D2Sm230305', bloque: 'Razonamiento y prueba', sentido: 'Estocástico', grado: 2, pagina: 15, tipo: 'dos',
                enunciado: 'Aprovechando la pista de baloncesto van a hacer un concurso de tiros desde la línea de tiros libres y desde la línea de triples. Para ello, se han formado dos equipos, el A y el B, y, durante 10 minutos, van a hacer lanzamientos y anotar si encestan o no.\n\nTiros libres · Equipo A: 52 lanzamientos, 35 aciertos · Equipo B: 40 lanzamientos, 28 aciertos\nTriples · Equipo A: 23 lanzamientos, 13 aciertos · Equipo B: 28 lanzamientos, 21 aciertos\n\nDe las siguientes conclusiones, señala las DOS que son ciertas:',
                tabla: { cabecera: ['', '', 'EQUIPO A', 'EQUIPO B'], filas: [['Tiros libres', 'Lanzamientos', '52', '40'], ['', 'Aciertos (encestan)', '35', '28'], ['Triples', 'Lanzamientos', '23', '28'], ['', 'Aciertos (encestan)', '13', '21']] },
                afirmaciones: [
                    'El equipo A tiene un porcentaje de acierto mayor en triples que en tiros libres',
                    'El equipo B es más efectivo encestando triples que tiros libres',
                    'El porcentaje de acierto del equipo B en triples es del 75 %',
                    'En total, el equipo A ha realizado 10 lanzamientos más que el B',
                ],
                correctas: [1, 2],
                explica: 'Equipo A: libres 35/52 ≈ 67 %, triples 13/23 ≈ 57 % (falsa la 1.ª). Equipo B: libres 28/40 = 70 %, triples 21/28 = 75 % (ciertas la 2.ª y la 3.ª). Lanzamientos: A 52 + 23 = 75 y B 40 + 28 = 68, son 7 más, no 10.',
            },
            {
                n: 16, codigo: 'D2Sm230306', bloque: 'Conexiones', sentido: 'Espacial', grado: 3, pagina: 16, tipo: 'vf',
                enunciado: 'Mira el plano del instituto y señala si cada afirmación es verdadera o falsa.',
                figuras: [F('plano')],
                filas: [
                    { texto: 'El perímetro del terreno del centro IES Kangaroo es mayor de 300 metros', sol: true },
                    { texto: 'Entre la cafetería y la pista de baloncesto, se podría construir una pista de pádel de 20 metros de largo por 10 metros de ancho', sol: true },
                    { texto: 'La pista de baloncesto ocupa menos superficie que el polideportivo', sol: false },
                ],
                explica: 'El plano está a escala: el terreno mide 100 m de largo y, comparando con las medidas dadas, unos 70 m de ancho, así que el perímetro supera los 300 m. Entre la cafetería y la pista caben de sobra 20 × 10 m. La pista de baloncesto ocupa 20 · 30 = 600 m² y el polideportivo 25 · 20 = 500 m²: la pista ocupa más.',
            },
            {
                n: 17, codigo: 'D2SM230307', bloque: 'Razonamiento y prueba', sentido: 'Espacial', grado: 1, pagina: 17, tipo: 'opcion',
                enunciado: 'Una de las actividades que se proponen es el cálculo de la altura del mástil que sujeta la bandera que está a la entrada del instituto.\nPara ello, cada grupo cuenta con una cinta métrica con la que tendrán que medir, por un lado, la sombra que proyecta el mástil y, por otro, la sombra que proyecta uno de ellos. A continuación, aplicarán el teorema de Tales para conocer la altura del mástil.\nHan decidido que sea Luisa, que mide 1,65 m, la que se preste para medir la longitud de su sombra. En el siguiente esquema están representados los datos que han obtenido con la medición.\n\n¿Cuál será la altura del mástil en metros?',
                figuras: [F('q17')],
                opciones: ['4', '4,15', '4,29', '6,3'],
                correcta: 'C',
                explica: 'Altura y sombra son proporcionales: h / 5,2 = 1,65 / 2 → h = 5,2 · 1,65 : 2 = 4,29 m.',
            },
            {
                n: 18, codigo: 'D2Sm230308', bloque: 'Razonamiento y prueba', sentido: 'Estocástico', grado: 2, pagina: 18, tipo: 'huecos',
                enunciado: 'En la cafetería se ha organizado una actividad en la cual los alumnos y alumnas de 1.º de Bachillerato van a medir a los de 1.º de ESO y van a representar en una gráfica los datos que obtengan.\nLa siguiente gráfica muestra la distribución de las tallas, en cm, de los estudiantes que han pasado por la cafetería a medirse.\n\nCompleta las siguientes frases que hacen referencia a la gráfica:',
                figuras: [F('q18')],
                campos: [
                    { antes: 'El intervalo con mayor número de estudiantes es desde', despues: 'cm', sol: [150] },
                    { antes: 'hasta', despues: 'cm.', sol: [155] },
                    { antes: 'En total, se ha medido a', despues: 'estudiantes.', sol: [60] },
                    { antes: 'Hay', despues: 'estudiantes que miden menos de 150 cm.', sol: [21] },
                ],
                explica: 'La barra más alta es [150-155) con 19 estudiantes. Total: 12 + 9 + 19 + 10 + 7 + 3 = 60. Menos de 150 cm son los dos primeros intervalos: 12 + 9 = 21.',
            },
            {
                n: 19, codigo: 'D2SM230309', bloque: 'Conexiones', sentido: 'De la medida', grado: 2, pagina: 19, tipo: 'opcion',
                enunciado: 'En una de las aulas del edificio principal se ha llevado a cabo un concurso de tartas. Además del sabor y de la originalidad, este año se quiere premiar también a la tarta que ocupe mayor superficie independientemente del grosor que tenga.\nLas cuatro tartas finalistas han sido las que se muestran en la figura. ¿Qué tarta se llevará el premio a la mayor superficie?\n\nDatos: Área del cuadrado = l · l · Área del rectángulo = b · h · Área del círculo = π · r² · Área del triángulo = b · h / 2',
                figuras: [F('q19')],
                opciones: ['Tarta A (rectángulo)', 'Tarta B (corona circular)', 'Tarta C (triángulo)', 'Tarta D (cruz)'],
                correcta: 'A',
                explica: 'A: 55 · 28 = 1540 cm². B: π · 21² − π · 6,5² ≈ 1385 − 133 ≈ 1253 cm². C: 45 · 63 / 2 = 1417,5 cm². D: la cruz es un cuadrado de 44 cm (11 + 22 + 11) al que le faltan 4 esquinas de 11 × 11: 1936 − 4 · 121 = 1452 cm². Gana la A.',
            },
            {
                n: 20, codigo: 'D2SM230310', bloque: 'Comunicación y representación', sentido: 'Estocástico', grado: 3, pagina: 20, tipo: 'opcion',
                enunciado: 'Una vez acabado el día, se ha registrado el número de estudiantes que ha participado en cada actividad:\n\nBillar 128 · Tres en raya 43 · Tiros de baloncesto 85 · Mide el mástil 24 · Estatura en 1.º ESO 60 · Concurso de tartas 15 · TOTAL 355\n\n¿Cuál de las siguientes gráficas representa correctamente la participación del alumnado en las diferentes actividades?',
                opciones: [{ img: F('q20A') }, { img: F('q20B') }, { img: F('q20C') }, { img: F('q20D') }],
                correcta: 'C',
                explica: 'En el diagrama de barras C cada barra coincide con su dato (billar casi 130, tiros 85, estatura 60…). En el A el billar ocupa más de la mitad (128 de 355 es solo un 36 %); en el B los pictogramas no llegan a su valor (billar se corta en 120 y estatura pasa de 80); en el D el billar y los tiros ocupan lo mismo.',
            },
        ],
    },
    {
        id: 'mafiqui', titulo: 'Vamos al museo MaFiQui', emoji: '🔬', color: '#16a34a',
        intro: 'El Museo MaFiQui es uno de los museos de ciencia más importantes de la ciudad. Estudiantes de secundaria de todos los lugares de España lo visitan habitualmente.\nEn la clase de Nair todos los compañeros y compañeras están emocionados porque uno de los días de su viaje de fin de curso visitarán el museo.\nAdemás de las exposiciones habituales sobre la historia de la física, la química y las matemáticas, el museo ofrece actividades en las que los visitantes pueden ponerse en el papel de los científicos y hacer muchos experimentos.\n\nObserva la información sobre los precios que hay en la entrada del museo.',
        figuras: [F('museo'), F('tarifas')],
        items: [
            {
                n: 21, codigo: 'D2SM230501', bloque: 'Razonamiento y prueba', sentido: 'Algebraico', grado: 2, pagina: 22, tipo: 'opcion',
                enunciado: 'Este fin de semana iré con mi familia a visitar el museo. Iremos en coche y lo dejaremos en el aparcamiento. Si m representa los minutos que el coche estará aparcado tras la segunda hora, ¿qué expresión se utilizará para calcular el importe final, en euros, que hay que pagar?',
                figuras: [F('q21')],
                opciones: ['3,50 + 0,01 · m', '250 + 200 + 10 · m', '(2,5 + 2) + m', '4,5 + 0,01 · m'],
                correcta: 'D',
                explica: 'Las dos primeras horas cuestan 2,5 + 2 = 4,5 € y cada minuto después, 1 céntimo = 0,01 €: 4,5 + 0,01 · m. (La B está en céntimos y con 10 céntimos por minuto.)',
            },
            {
                n: 22, codigo: 'D2Sm230502', bloque: 'Razonamiento y prueba', sentido: 'De la medida', grado: 1, pagina: 22, tipo: 'opcion',
                enunciado: 'Este trimestre va a ir un grupo de 100 estudiantes de 2.º de ESO de mi instituto al museo. A la vista de las tarifas, el precio que habrá que pagar por la entrada de esos 100 estudiantes será:',
                opciones: ['550 €', '528,5 €', '522,5 €', '505 €'],
                correcta: 'C',
                explica: 'Por cada 20 entradas una es gratis: en 100 hay 5 gratis, así que se pagan 95 · 5,5 = 522,5 €.',
            },
            {
                n: 23, codigo: 'D2SM230503', bloque: 'Resolución de problemas', sentido: 'Espacial', grado: 1, pagina: 23, tipo: 'opcion',
                enunciado: 'En la sección de química del museo se puede participar en una actividad en la que el alumnado se familiarizará con los elementos de la tabla periódica. Se trata de utilizar unas tarjetas rectangulares de 6 x 10 cm con los símbolos de los elementos para formar palabras.\nOscar, Clara y Ramón deciden buscar las tarjetas que les permitan formar sus nombres. Después de un rato pensando, se dan cuenta de que van a tener que compartir alguna tarjeta y forman la siguiente figura:\n\n¿Cuál es el perímetro de la figura que han formado?',
                figuras: [F('q23')],
                opciones: ['1 m', '1,2 m', '1,36 m', '1,6 m'],
                correcta: 'B',
                explica: 'Recorriendo el borde: arriba 3 anchos (18 cm), abajo 3 anchos (18 cm), en vertical 6 altos (60 cm) y los 4 tramos horizontales de los escalones (24 cm): 18 + 18 + 60 + 24 = 120 cm = 1,2 m.',
            },
            {
                n: 24, codigo: 'D2SM230504', bloque: 'Razonamiento y prueba', sentido: 'De la medida', grado: 1, pagina: 24, tipo: 'opcion',
                enunciado: 'Una parte muy interesante del museo es el planetario. En él podemos simular el cielo nocturno y ver las distintas constelaciones. Esta es la imagen de la Osa Mayor y de la Osa Menor. La Estrella Polar es fácilmente localizable en el cielo nocturno, ya que se encuentra alineada con Merak y Dubhe.\n\nEn el espacio, la unidad para medir las distancias es el año luz y equivale a la distancia que recorre la luz en un año.\nEn este caso, Dubhe y la Estrella Polar están separadas por 80 años luz y entre Dubhe y Merak hay la quinta parte de esa distancia.\n¿Cuál es la distancia, en años luz, entre Dubhe y Merak?',
                figuras: [F('q24')],
                opciones: ['15', '16', '18', '20'],
                correcta: 'B',
                explica: 'La quinta parte de 80 es 80 : 5 = 16 años luz.',
            },
            {
                n: 25, codigo: 'D2SM230505', bloque: 'Resolución de problemas', sentido: 'De la medida', grado: 3, pagina: 25, tipo: 'opcion',
                enunciado: 'En la zona del museo de física se ha simulado un circuito en el que dos vehículos van a iniciar un recorrido, cada uno en un sentido. Se han separado 9 m y se van a mover uno al encuentro del otro, uno a 20 cm por segundo y el otro a 10 cm por segundo. Una vez que le demos al botón de comenzar se pondrán en movimiento.\n¿Cuántos segundos tardarán en encontrarse ambos vehículos?',
                figuras: [F('q25')],
                opciones: ['10', '20', '30', '40'],
                correcta: 'C',
                explica: 'Se acercan a 20 + 10 = 30 cm cada segundo. Para recorrer 9 m = 900 cm entre los dos: 900 : 30 = 30 s.',
            },
            {
                n: 26, codigo: 'D2SM230506', bloque: 'Conexiones', sentido: 'Espacial', grado: 2, pagina: 25, tipo: 'vf',
                enunciado: 'Para acceder a otra sección del museo, necesitamos abrir una trampilla hexagonal de 1 metro de lado que está en el suelo en el centro de una habitación también hexagonal. La trampilla solo se abrirá si contestamos correctamente a las siguientes tres preguntas:',
                figuras: [F('q26')],
                filas: [
                    { texto: 'La trampilla ocupa 1/3 de la superficie de la habitación', sol: false },
                    { texto: 'El perímetro de la habitación es el doble que el perímetro de la trampilla', sol: true },
                    { texto: 'El centro de la trampilla coincide con el centro de la habitación', sol: true },
                ],
                explica: 'En la cuadrícula la trampilla son 6 triángulos y la habitación 24: ocupa 6/24 = 1/4, no 1/3. El lado de la habitación es el doble (2 m), así que su perímetro también es el doble (12 m frente a 6 m). La trampilla está en el centro.',
            },
            {
                n: 27, codigo: 'D2Sm230507', bloque: 'Razonamiento y prueba', sentido: 'Espacial', grado: 3, pagina: 26, tipo: 'huecos',
                enunciado: 'En la sección dedicada a las matemáticas se propone una actividad que consiste en construir un triángulo de Sierpiński con tapones de corcho.\nEsta figura, ideada por el matemático polaco Wacław Franciszek Sierpiński, consiste en la repetición de un mismo patrón (en este caso un triángulo) con diferentes escalas y orientaciones.\nSe empezaría construyendo pequeños triángulos con 9 corchos que luego se irían uniendo para formar triángulos mayores.\n\nCompleta las celdas sombreadas de la tabla con el número de triángulos pequeños (de 9 corchos) que habrá en la base y en el triángulo total que vamos construyendo.',
                figuras: [F('q27a'), F('q27')],
                campos: [
                    { antes: 'Paso 3 · N.º de triángulos en la base:', despues: '', sol: [8] },
                    { antes: 'Paso 2 · N.º de triángulos totales:', despues: '', sol: [9] },
                ],
                explica: 'En cada paso la base se duplica (1, 2, 4, 8) y el total se triplica (1, 3, 9, 27), porque cada triángulo se forma con 3 copias del anterior.',
            },
            {
                n: 28, codigo: 'D2SM230508', bloque: 'Razonamiento y prueba', sentido: 'Algebraico', grado: 3, pagina: 27, tipo: 'opcion',
                enunciado: 'En el museo podemos ver una simulación del crecimiento de una comunidad de bacterias.\n- En el momento inicial tenemos una bacteria;\n- pasa una hora, tendremos 3 bacterias;\n- en la segunda hora tendremos 5 bacterias;\n- en la tercera hora, 7 bacterias,\n- y así sucesivamente.\n\nSi volvemos al museo al día siguiente a la misma hora en que empezó la simulación, ¿cuántas bacterias habrá?',
                figuras: [F('q28')],
                opciones: ['47', '48', '49', '50'],
                correcta: 'C',
                explica: 'Cada hora hay 2 bacterias más: en la hora t hay 2t + 1. Al día siguiente a la misma hora han pasado 24 horas: 2 · 24 + 1 = 49.',
            },
            {
                n: 29, codigo: 'D2SM230509', bloque: 'Resolución de problemas', sentido: 'Algebraico', grado: 1, pagina: 27, tipo: 'opcion',
                enunciado: 'Para ir hasta el museo se ha tenido que contratar un autobús. Después de preguntar en varias compañías, se ha decidido contratar una que ofrece un precio en función de los asientos que se ocupen. La relación entre el precio (P) y los asientos ocupados (n) viene dada por la siguiente fórmula:\n\nP = 250 + 3 · n\n\nSi el precio pagado ha sido 400 €, ¿cuántos asientos se han ocupado para ir al museo?',
                opciones: ['20', '30', '40', '50'],
                correcta: 'D',
                explica: '250 + 3n = 400 → 3n = 150 → n = 50. Comprobación: 250 + 3 · 50 = 400 €.',
            },
            {
                n: 30, codigo: 'D2SM230510', bloque: 'Resolución de problemas', sentido: 'Estocástico', grado: 1, pagina: 28, tipo: 'opcion',
                enunciado: 'Cuando se acaba la visita al museo se plantea una encuesta. Cada visitante debe pulsar uno de los cinco botones según el grado de satisfacción con la visita que acaba de terminar (5 el mayor grado de satisfacción y 1 el menor).\nLa gráfica representa los resultados de la encuesta de los 10 000 visitantes que han respondido en el último mes.\n\nLos índices de calidad del museo indican que las personas que pulsan los botones 1, 2 o 3 no están satisfechas con la visita. ¿Qué porcentaje representan los visitantes satisfechos con la visita?',
                figuras: [F('q30a'), F('q30')],
                opciones: ['30 %', '40 %', '70 %', '80 %'],
                correcta: 'C',
                explica: 'Satisfechos son los que pulsan 5 o 4: 4000 + 3000 = 7000 de 10 000, es decir, el 70 %.',
            },
        ],
    },
];

export const DIAG_2ESO_2324 = {
    id: '2eso_2324',
    curso: '2.º ESO',
    titulo: 'Evaluación de diagnóstico 2.º ESO',
    edicion: 'Curso 2023-2024',
    subtitulo: 'Prueba de Competencias Específicas de Matemáticas',
    pdf: '/diagnostico/2eso-2324/prueba.pdf',
    guia: '/diagnostico/2eso-2324/guia-codificacion.pdf',
    credito: 'Prueba de la Evaluación de diagnóstico de 2.º ESO 2023-2024 (Instituto Nacional de Evaluación Educativa, Ministerio de Educación, Formación Profesional y Deportes). Recurso educativo abierto; se reproduce con fines educativos citando la fuente. Las explicaciones son de Pikt.',
    partes: PARTES,
};

