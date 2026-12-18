// Estímulos PISA de Matemáticas liberados (OCDE / INEE, «Aplicación como recurso didáctico en la ESO», 2013)
// + «Ítems liberados PISA. Ejemplos por niveles» (Puerta giratoria, Frecuencia de goteo).
// Solo se incluyen las preguntas que se pueden corregir solas. Las de respuesta abierta se han adaptado a elección
// múltiple o a huecos (lo indica el código «adaptada») o se han dejado fuera. Explicaciones de Pikt.

const F = n => `/diagnostico/pisa/${n}.webp`;
const PDF_MATES = '/diagnostico/pisa/estimulos-pisa-matematicas.pdf';
const PDF_NIVELES = '/diagnostico/pisa/items-liberados-pisa.pdf';
const CREDITO = 'Estímulos e ítems PISA liberados (© OCDE; edición en español del Instituto Nacional de Evaluación Educativa, Ministerio de Educación). Se usan con fines educativos citando la fuente, como permite el INEE. Soluciones de los criterios de corrección oficiales; algunas preguntas abiertas se han adaptado. Las explicaciones son de Pikt.';
const SUBTITULO = 'Preguntas liberadas de PISA (OCDE), la evaluación internacional de alumnos de 15 años (4.º ESO)';
const SI_NO = ['Sí', 'No'];

// Numera las preguntas 1, 2, 3… en toda la prueba y pone la idea PISA de la parte como etiqueta
const numerar = partes => {
    let n = 0;
    return partes.map(({ idea, ...p }) => ({ ...p, items: p.items.map(q => ({ bloque: idea, ...q, n: ++n })) }));
};

const TABLA_TARIFAS = {
    cabecera: ['Peso (redondeado a gramos)', 'Tarifa'],
    filas: [['Hasta 20 g', '0,46 zeds'], ['21 g – 50 g', '0,69 zeds'], ['51 g – 100 g', '1,02 zeds'], ['101 g – 200 g', '1,75 zeds'], ['201 g – 350 g', '2,13 zeds'], ['351 g – 500 g', '2,44 zeds'], ['501 g – 1000 g', '3,20 zeds'], ['1001 g – 2000 g', '4,27 zeds'], ['2001 g – 3000 g', '5,03 zeds']],
};
const TABLA_CARRERA = {
    cabecera: ['Calle', 'Tiempo de reacción (s)', 'Tiempo final (s)'],
    filas: [['1', '0,147', '10,09'], ['2', '0,136', '9,99'], ['3', '0,197', '9,87'], ['4', '0,180', 'No acabó'], ['5', '0,210', '10,17'], ['6', '0,216', '10,04'], ['7', '0,174', '10,08'], ['8', '0,193', '10,13']],
};
const TABLA_COCHES = {
    cabecera: ['Coche', 'Seguridad (S)', 'Ahorro de combustible (C)', 'Diseño exterior (D)', 'Habitáculo interior (H)'],
    filas: [['Ca', '3', '1', '2', '3'], ['M2', '2', '2', '2', '2'], ['Sp', '3', '1', '3', '2'], ['N1', '1', '3', '3', '3'], ['XK', '3', '2', '3', '2']],
};
const TABLA_BASURA = {
    cabecera: ['Tipo de basura', 'Tiempo de descomposición'],
    filas: [['Piel de plátano', '1-3 años'], ['Piel de naranja', '1-3 años'], ['Cajas de cartón', '0,5 años'], ['Chicles', '20-25 años'], ['Periódicos', 'Unos pocos días'], ['Vasos de plástico', 'Más de 100 años']],
};
const TABLA_TV = {
    cabecera: ['País', 'Hogares con TV', '% de hogares con TV (sobre todos los hogares)', '% abonados al cable (sobre los hogares con TV)'],
    filas: [['Japón', '48,0 millones', '99,8 %', '51,4 %'], ['Francia', '24,5 millones', '97,0 %', '15,4 %'], ['Bélgica', '4,4 millones', '99,0 %', '91,7 %'], ['Suiza', '2,8 millones', '85,8 %', '98,0 %'], ['Noruega', '2,0 millones', '97,2 %', '42,7 %']],
};

// ═══════════════════════ ARITMÉTICA Y ÁLGEBRA ═══════════════════════
const ARITMETICA = [
    {
        id: 'chatear', titulo: 'Chatear', emoji: '💬', color: '#2563eb', idea: 'Cambio y relaciones',
        intro: 'Mark (de Sídney, Australia) y Hans (de Berlín, Alemania) se comunican a menudo por chat. Los dos tienen que estar conectados a la vez para poder chatear.\nPara encontrar una hora adecuada, Mark buscó un mapa horario mundial y encontró esto:',
        figuras: [F('chatear')],
        items: [
            {
                codigo: 'Chatear P1', pagina: 15, tipo: 'huecos',
                enunciado: 'Cuando son las 7:00 de la tarde en Sídney, ¿qué hora es en Berlín?',
                campos: [{ antes: 'En Berlín son las', despues: 'de la mañana', texto: true, sol: ['10:00', '10', '10.00', '10h', '10:00h'] }],
                explica: 'En los relojes: cuando en Berlín es la 1:00 de la noche, en Sídney son las 10:00 de la mañana. Sídney va 9 horas por delante de Berlín. 7:00 de la tarde son las 19:00, y 19 − 9 = 10. En Berlín son las 10:00 de la mañana.',
            },
            {
                codigo: 'Chatear P2 (adaptada)', pagina: 15, tipo: 'opcion',
                enunciado: 'Mark y Hans no pueden chatear entre las 9:00 de la mañana y las 4:30 de la tarde (hora local de cada uno) porque están en clase. Tampoco desde las 11:00 de la noche hasta las 7:00 de la mañana, porque duermen.\n¿Cuál de estas parejas de horas les sirve para chatear?',
                opciones: ['Sídney 8:00 de la mañana · Berlín 11:00 de la noche', 'Sídney 5:00 de la tarde · Berlín 8:00 de la mañana', 'Sídney 7:00 de la tarde · Berlín 10:00 de la mañana', 'Sídney 10:00 de la noche · Berlín 1:00 de la tarde'],
                correcta: 'B',
                explica: 'Las dos horas tienen que estar separadas 9 horas y ninguno puede estar en clase ni durmiendo. A: en Berlín son las 11 de la noche y Hans ya duerme. C y D: en Berlín es por la mañana o a mediodía y Hans está en clase. B: Mark ya ha salido de clase (5:00 de la tarde) y Hans aún no ha entrado (8:00 de la mañana). En PISA esta pregunta era abierta: valían todas las horas entre las 4:30 y las 6:00 de la tarde de Sídney (7:30-9:00 en Berlín) o entre las 7:00 y las 8:00 de la mañana de Sídney (10:00-11:00 de la noche en Berlín).',
            },
        ],
    },
    {
        id: 'concierto', titulo: 'El concierto de rock', emoji: '🎸', color: '#7c3aed', idea: 'Cantidad',
        intro: 'En un concierto de rock se reservó para el público un terreno rectangular de 100 m por 50 m. Se vendieron todas las entradas y el terreno se llenó de aficionados, todos de pie.',
        items: [
            {
                codigo: 'Concierto de rock P1', pagina: 19, tipo: 'opcion',
                enunciado: '¿Cuál de las siguientes es la mejor estimación del número total de asistentes al concierto?',
                opciones: ['2.000', '5.000', '20.000', '50.000', '100.000'], correcta: 'C',
                explica: 'Superficie del terreno: 100 × 50 = 5.000 m². En un concierto lleno caben unas 4 personas de pie por metro cuadrado. 5.000 × 4 = 20.000 personas. 2.000 o 5.000 serían muy pocas (como mucho 1 persona por m²) y 50.000 o 100.000, imposibles (10 o 20 personas por m²).',
            },
        ],
    },
    {
        id: 'cubos', titulo: 'Cubos', emoji: '🎲', color: '#0891b2', idea: 'Espacio y forma',
        intro: 'En esta fotografía hay seis dados, etiquetados de (a) a (f). En todos los dados se cumple esta regla: la suma de los puntos de cada dos caras opuestas es siete.',
        figuras: [F('cubos')],
        items: [
            {
                codigo: 'Cubos P1', pagina: 21, tipo: 'huecos',
                enunciado: 'Escribe el número de puntos de la cara de abajo de cada dado de la foto.',
                figuras: [F('cubos-tabla')],
                campos: [{ antes: '(a)', sol: [1] }, { antes: '(b)', sol: [5] }, { antes: '(c)', sol: [4] }, { antes: '(d)', sol: [2] }, { antes: '(e)', sol: [6] }, { antes: '(f)', sol: [5] }],
                explica: 'La cara de abajo es la opuesta a la de arriba, así que suma 7 con ella: abajo = 7 − arriba. (a) arriba 6 → abajo 1. (b) arriba 2 → abajo 5. (c) arriba 3 → abajo 4. (d) arriba 5 → abajo 2. (e) arriba 1 → abajo 6. (f) arriba 2 → abajo 5.',
            },
        ],
    },
    {
        id: 'cambio', titulo: 'El tipo de cambio', emoji: '💱', color: '#16a34a', idea: 'Cantidad',
        intro: 'Mei-Ling, de Singapur, iba a ir 3 meses a Sudáfrica como estudiante de intercambio. Necesitaba cambiar dólares de Singapur (SGD) por rands sudafricanos (ZAR).',
        items: [
            {
                codigo: 'Tipo de cambio P1', pagina: 24, tipo: 'huecos',
                enunciado: 'El tipo de cambio era 1 SGD = 4,2 ZAR. Mei-Ling cambió 3.000 dólares de Singapur a rands con este tipo de cambio.\n¿Cuánto dinero recibió en rands?',
                campos: [{ antes: 'Recibió', despues: 'ZAR', sol: [12600] }],
                explica: 'Cada dólar vale 4,2 rands. 3.000 × 4,2 = 12.600 ZAR.',
            },
            {
                codigo: 'Tipo de cambio P2', pagina: 24, tipo: 'huecos',
                enunciado: 'Al volver, tres meses después, le quedaban 3.900 ZAR. Los cambió a dólares de Singapur, pero el tipo de cambio era ahora 1 SGD = 4,0 ZAR.\n¿Cuántos dólares de Singapur recibió?',
                campos: [{ antes: 'Recibió', despues: 'SGD', sol: [975] }],
                explica: 'Ahora hay que pasar de rands a dólares: se divide. Cada 4,0 rands son 1 dólar. 3.900 : 4,0 = 975 SGD.',
            },
            {
                codigo: 'Tipo de cambio P3 (adaptada)', pagina: 25, tipo: 'opcion',
                enunciado: 'Al cabo de los 3 meses el tipo de cambio pasó de 4,2 a 4,0 ZAR por cada SGD. ¿Le favoreció este cambio a Mei-Ling cuando cambió los rands que le quedaban?',
                opciones: ['Sí: con 4,0 ZAR por dólar sus rands valen más dólares que con 4,2', 'No: recibió menos dólares porque 4,0 es menor que 4,2', 'Da igual: el tipo de cambio no afecta a lo que recibe', 'No se puede saber sin conocer cuántos rands tenía'],
                correcta: 'A',
                explica: 'Con 4,0 necesita menos rands para conseguir cada dólar. Con el tipo antiguo habría recibido 3.900 : 4,2 ≈ 928,57 SGD. Con el nuevo recibe 3.900 : 4,0 = 975 SGD. Recibe más dólares, así que le favoreció.',
            },
        ],
    },
    {
        id: 'estanterias', titulo: 'Estanterías', emoji: '🪚', color: '#b45309', idea: 'Cantidad',
        intro: 'Para construir una estantería, un carpintero necesita: 4 tablas largas de madera, 6 tablas cortas, 12 ganchos pequeños, 2 ganchos grandes y 14 tornillos.',
        items: [
            {
                codigo: 'Estanterías P1', pagina: 30, tipo: 'huecos',
                enunciado: 'El carpintero tiene en el almacén 26 tablas largas, 33 tablas cortas, 200 ganchos pequeños, 20 ganchos grandes y 510 tornillos.\n¿Cuántas estanterías completas puede construir?',
                campos: [{ antes: 'Puede construir', despues: 'estanterías', sol: [5] }],
                explica: 'Se mira para cuántas estanterías llega cada pieza. Tablas largas: 26 : 4 = 6 (sobran 2). Tablas cortas: 33 : 6 = 5 (sobran 3). Ganchos pequeños: 200 : 12 = 16. Ganchos grandes: 20 : 2 = 10. Tornillos: 510 : 14 = 36. La pieza que se acaba antes son las tablas cortas: solo puede hacer 5 estanterías completas.',
            },
        ],
    },
    {
        id: 'tarifas', titulo: 'Tarifas postales', emoji: '📦', color: '#dc2626', idea: 'Cambio y relaciones',
        intro: 'Las tarifas postales de Zedlandia dependen del peso de los paquetes (redondeado a gramos), como se ve en la tabla.',
        items: [
            {
                codigo: 'Tarifas postales P1', pagina: 32, tipo: 'opcion', tabla: TABLA_TARIFAS,
                enunciado: '¿Cuál de estos gráficos representa mejor las tarifas postales de Zedlandia? (Eje horizontal: peso en gramos. Eje vertical: precio en zeds.)',
                figuras: [F('tarifas-graficos')],
                opciones: ['Gráfico A', 'Gráfico B', 'Gráfico C', 'Gráfico D'], correcta: 'C',
                explica: 'El precio es el mismo para todos los pesos de un tramo y sube de golpe al pasar al tramo siguiente. Eso se dibuja con escalones: tramos horizontales. A y B solo unen o marcan puntos sueltos, como si el precio cambiara poco a poco. D tiene el eje horizontal mal: las distancias entre 20, 50, 100… no son proporcionales. El gráfico correcto es el C.',
            },
            {
                codigo: 'Tarifas postales P2 (adaptada)', pagina: 33, tipo: 'huecos', tabla: TABLA_TARIFAS,
                enunciado: 'Juan quiere enviar a un amigo dos objetos que pesan 40 g y 80 g. ¿Es más barato enviarlos juntos en un paquete o en dos paquetes separados?',
                campos: [
                    { antes: 'Un único paquete (120 g) cuesta', despues: 'zeds', sol: [1.75] },
                    { antes: 'Dos paquetes (40 g y 80 g) cuestan', despues: 'zeds', sol: [1.71] },
                    { antes: 'Es más barato enviarlos en', opciones: ['un único paquete', 'dos paquetes'], sol: ['dos paquetes'] },
                ],
                explica: 'Juntos pesan 40 + 80 = 120 g: tramo de 101 g a 200 g, 1,75 zeds. Por separado: 40 g cuesta 0,69 zeds y 80 g cuesta 1,02 zeds. 0,69 + 1,02 = 1,71 zeds. 1,71 < 1,75: es más barato enviarlos en dos paquetes.',
            },
        ],
    },
    {
        id: 'reaccion', titulo: 'Tiempo de reacción', emoji: '🏃', color: '#ea580c', idea: 'Cantidad',
        intro: 'En una carrera de velocidad, el «tiempo de reacción» es el tiempo entre el disparo de salida y el momento en que el atleta deja el taco de salida. El «tiempo final» incluye el tiempo de reacción y el tiempo de carrera.\nLa tabla muestra los tiempos de 8 corredores en una carrera de 100 metros.',
        items: [
            {
                codigo: 'Tiempo de reacción P1', pagina: 36, tipo: 'huecos', tabla: TABLA_CARRERA,
                enunciado: '¿Qué corredores ganaron las medallas de oro, plata y bronce? Escribe su número de calle.',
                campos: [{ antes: '🥇 Oro: calle', sol: [3] }, { antes: '🥈 Plata: calle', sol: [2] }, { antes: '🥉 Bronce: calle', sol: [6] }],
                explica: 'Gana quien tiene el menor tiempo final (el de reacción ya va incluido). Ordenados: 9,87 (calle 3), 9,99 (calle 2), 10,04 (calle 6), 10,08 (calle 7)… La calle 4 no acabó la carrera.',
            },
            {
                codigo: 'Tiempo de reacción P2 (adaptada)', pagina: 37, tipo: 'opcion', tabla: TABLA_CARRERA,
                enunciado: 'Nadie ha conseguido reaccionar al disparo en menos de 0,110 segundos: si el tiempo es menor, se considera salida falsa.\nSi el corredor que ganó el bronce hubiera tenido un tiempo de reacción menor, ¿podría haber ganado la plata?',
                opciones: ['Sí: podría bajar su tiempo final hasta unos 9,93 s, menos que los 9,99 s de la plata', 'No: aunque reaccionara en 0,110 s su tiempo seguiría siendo mayor que 9,99 s', 'No: el tiempo de reacción no cuenta en el tiempo final', 'Sí, pero solo con un tiempo de reacción menor que 0,110 s'],
                correcta: 'A',
                explica: 'El bronce (calle 6) tardó 0,216 s en reaccionar. Como mucho podía bajar a 0,110 s: ganaría 0,216 − 0,110 = 0,106 s. Su tiempo final sería 10,04 − 0,106 = 9,934 s. 9,934 < 9,99, así que podría haber ganado la plata.',
            },
        ],
    },
    {
        id: 'zapatos', titulo: 'Zapatos para niños', emoji: '👟', color: '#0f766e', idea: 'Cantidad',
        intro: 'La tabla muestra las tallas de zapato recomendadas en Zedlandia según la longitud del pie (en milímetros).',
        figuras: [F('zapatos')],
        items: [
            {
                codigo: 'Zapatos P1', pagina: 40, tipo: 'huecos',
                enunciado: 'El pie de Marina mide 163 mm. ¿Qué talla de zapatos de Zedlandia debería probarse?',
                campos: [{ antes: 'Talla', sol: [26] }],
                explica: 'Se busca la fila en la que está 163 mm: «desde 160 hasta 166». Esa fila corresponde a la talla 26.',
            },
        ],
    },
    {
        id: 'caminar', titulo: 'Caminar', emoji: '👣', color: '#4f46e5', idea: 'Cambio y relaciones',
        intro: 'La foto muestra las huellas de un hombre caminando. La longitud del paso P es la distancia entre los talones de dos huellas consecutivas.\nPara los hombres, la fórmula n / P = 140 da una relación aproximada, donde:\nn = número de pasos por minuto\nP = longitud del paso en metros.',
        figuras: [F('caminar')],
        items: [
            {
                codigo: 'Caminar P1', pagina: 42, tipo: 'huecos',
                enunciado: 'Enrique da 70 pasos por minuto. Según la fórmula, ¿cuál es la longitud de su paso?',
                campos: [{ antes: 'P =', despues: 'metros', sol: [0.5] }],
                explica: 'Se sustituye n = 70: 70 / P = 140. P = 70 / 140 = 0,5 m.',
            },
            {
                codigo: 'Caminar P2', pagina: 42, tipo: 'huecos',
                enunciado: 'Los pasos de Bernardo miden 0,80 metros y su forma de andar cumple la fórmula. ¿A qué velocidad anda, en metros por minuto y en kilómetros por hora?',
                campos: [{ antes: 'Velocidad:', despues: 'm/min', sol: [89.6, 90] }, { antes: 'Velocidad:', despues: 'km/h', sol: [5.38, 5.376, 5.4] }],
                explica: 'Pasos por minuto: n = 140 × 0,80 = 112. En un minuto recorre 112 × 0,80 = 89,6 m: 89,6 m/min. En una hora: 89,6 × 60 = 5.376 m = 5,376 km. Unos 5,38 km/h.',
            },
        ],
    },
    {
        id: 'liquenes', titulo: 'Los líquenes', emoji: '🪨', color: '#65a30d', idea: 'Cambio y relaciones',
        intro: 'Por el calentamiento global, el hielo de algunos glaciares se derrite. Doce años después de que el hielo desaparezca empiezan a crecer en las rocas unas plantas diminutas, los líquenes, con forma aproximada de círculo.\nLa relación entre el diámetro del círculo y la edad del liquen es aproximadamente:\nd = 7 × √(t − 12)   para t ≥ 12\nd = diámetro del liquen en milímetros · t = años desde que desapareció el hielo.',
        items: [
            {
                codigo: 'Líquenes P1', pagina: 46, tipo: 'huecos',
                enunciado: 'Con la fórmula, calcula el diámetro de un liquen 16 años después de que el hielo haya desaparecido.',
                campos: [{ antes: 'd =', despues: 'mm', sol: [14] }],
                explica: 'Se sustituye t = 16: d = 7 × √(16 − 12) = 7 × √4. √4 = 2. d = 7 × 2 = 14 mm.',
            },
            {
                codigo: 'Líquenes P2', pagina: 47, tipo: 'huecos',
                enunciado: 'Ana midió un liquen y su diámetro era de 35 mm. ¿Cuántos años han pasado desde que desapareció el hielo de ese lugar?',
                campos: [{ antes: 't =', despues: 'años', sol: [37] }],
                explica: 'Se plantea la ecuación 35 = 7 × √(t − 12). Dividiendo entre 7: √(t − 12) = 5. Elevando al cuadrado: t − 12 = 25. t = 37 años.',
            },
        ],
    },
    {
        id: 'farmaco', titulo: 'Concentración de un fármaco', emoji: '💉', color: '#db2777', idea: 'Cambio y relaciones',
        intro: 'A una mujer ingresada en un hospital le ponen una inyección de 300 mg de penicilina a las 8 de la mañana. Al final de cada hora solo sigue activo el 60 % de la penicilina que había al final de la hora anterior.',
        items: [
            {
                codigo: 'Fármaco P1', pagina: 51, tipo: 'huecos',
                enunciado: 'Completa la cantidad de penicilina activa en la sangre de la mujer cada hora (a las 08:00 hay 300 mg).',
                campos: [{ antes: '09:00 →', despues: 'mg', sol: [180] }, { antes: '10:00 →', despues: 'mg', sol: [108] }, { antes: '11:00 →', despues: 'mg', sol: [64.8, 65] }],
                explica: 'Cada hora queda el 60 %: se multiplica por 0,6. 300 × 0,6 = 180 mg. 180 × 0,6 = 108 mg. 108 × 0,6 = 64,8 mg.',
            },
            {
                codigo: 'Fármaco P2', pagina: 52, tipo: 'opcion',
                enunciado: 'Pedro tiene que tomar 80 mg de un fármaco para la tensión. El gráfico muestra la cantidad inicial y la cantidad que sigue activa en su sangre después de 1, 2, 3 y 4 días.\n¿Qué cantidad de fármaco sigue activa al final del primer día?',
                figuras: [F('farmaco')],
                opciones: ['6 mg', '12 mg', '26 mg', '32 mg'], correcta: 'D',
                explica: 'Se busca en el eje horizontal el día 1 y se sube hasta el punto. Está a la altura de 32 mg (un poco por debajo de 40).',
            },
            {
                codigo: 'Fármaco P3', pagina: 52, tipo: 'opcion',
                enunciado: 'En el gráfico se ve que cada día queda activa más o menos la misma proporción del fármaco del día anterior. ¿Qué porcentaje aproximado del día anterior sigue activo al final de cada día?',
                figuras: [F('farmaco')],
                opciones: ['20 %', '30 %', '40 %', '80 %'], correcta: 'C',
                explica: 'Del día 0 al día 1 pasa de 80 mg a 32 mg. 32 / 80 = 0,4, es decir, el 40 %. Se comprueba con el día 2: 40 % de 32 ≈ 12,8 mg, como en el gráfico.',
            },
        ],
    },
    {
        id: 'co2', titulo: 'Los niveles de CO₂', emoji: '🏭', color: '#475569', idea: 'Cambio y relaciones',
        intro: 'Muchos científicos temen que el aumento del CO₂ en la atmósfera esté causando un cambio climático.\nEl diagrama muestra las emisiones de CO₂ en 1990 (barras claras) y en 1998 (barras oscuras) de varios países o regiones, en millones de toneladas, y el porcentaje de cambio entre 1990 y 1998 (flechas).',
        figuras: [F('co2')],
        items: [
            {
                codigo: 'CO₂ P1 (adaptada)', pagina: 58, tipo: 'huecos',
                enunciado: 'Según el diagrama, las emisiones de Estados Unidos aumentaron un 11 % de 1990 a 1998. Completa los cálculos que lo demuestran.',
                campos: [{ antes: 'Aumento: 6.727 − 6.049 =', despues: 'millones de t', sol: [678] }, { antes: 'Porcentaje: 678 : 6.049 × 100 ≈', despues: '%', sol: [11, 11.2, 11.21] }],
                explica: 'El aumento es la diferencia: 6.727 − 6.049 = 678 millones de toneladas. Para el porcentaje se divide entre el valor de partida (1990): 678 : 6.049 ≈ 0,112. Por 100: un 11,2 %, que redondeado es el 11 %.',
            },
            {
                codigo: 'CO₂ P2 (adaptada)', pagina: 58, tipo: 'opcion',
                enunciado: 'Luisa dice: «El descenso de Alemania (16 %) es mayor que el de toda la Unión Europea (4 %). Esto no es posible, porque Alemania forma parte de la UE». ¿Tiene razón?',
                opciones: ['Sí: si Alemania baja un 16 %, la UE tiene que bajar al menos un 16 %', 'No: otros países de la UE pueden haber aumentado sus emisiones, así que el total puede bajar menos', 'No: Alemania no forma parte de la Unión Europea', 'Sí: el porcentaje de una parte y el del total siempre coinciden'],
                correcta: 'B',
                explica: 'El total de la UE mezcla países que bajan y países que suben. En el diagrama, los Países Bajos aumentaron un 8 %. Si unos suben y otros bajan, el total baja menos que el país que más baja. Luisa no tiene razón.',
            },
            {
                codigo: 'CO₂ P3 (adaptada)', pagina: 58, tipo: 'huecos',
                enunciado: 'Luisa y Antonio discuten qué país tuvo el mayor aumento de emisiones. Los dos tienen razón según cómo lo midan. Elige el país en cada caso.',
                campos: [
                    { antes: 'Mayor aumento en millones de toneladas:', opciones: ['Estados Unidos', 'Japón', 'Canadá', 'Australia', 'Países Bajos'], sol: ['Estados Unidos'] },
                    { antes: 'Mayor aumento en porcentaje:', opciones: ['Estados Unidos', 'Japón', 'Canadá', 'Australia', 'Países Bajos'], sol: ['Australia'] },
                ],
                explica: 'En toneladas se restan las barras: Estados Unidos sube 6.727 − 6.049 = 678 millones, mucho más que los demás (Japón 118, Canadá 80…). En porcentaje se miran las flechas: Australia +15 %, la mayor. Un aumento absoluto y uno relativo pueden dar ganadores distintos.',
            },
        ],
    },
    {
        id: 'monedas', titulo: 'Las monedas', emoji: '🪙', color: '#ca8a04', idea: 'Cantidad',
        intro: 'Te piden diseñar un nuevo conjunto de monedas circulares. Un buen sistema de monedas debe cumplir:\n• Los diámetros no pueden ser menores de 15 mm ni mayores de 45 mm.\n• El diámetro de cada moneda debe ser al menos un 30 % mayor que el de la anterior.\n• La máquina solo hace diámetros con un número entero de milímetros (17 mm vale, 17,3 mm no).',
        items: [
            {
                codigo: 'Monedas P1', pagina: 62, tipo: 'huecos',
                enunciado: 'Diseña el conjunto con el mayor número posible de monedas, empezando por una de 15 mm. Escribe los diámetros de las demás.',
                campos: [{ antes: '1.ª: 15 mm · 2.ª:', despues: 'mm', sol: [20] }, { antes: '3.ª:', despues: 'mm', sol: [26] }, { antes: '4.ª:', despues: 'mm', sol: [34] }, { antes: '5.ª:', despues: 'mm', sol: [45] }],
                explica: 'Para tener el mayor número de monedas, cada una debe ser la más pequeña posible. Un 30 % más es multiplicar por 1,3 y redondear hacia arriba. 15 × 1,3 = 19,5 → 20 mm. 20 × 1,3 = 26 mm. 26 × 1,3 = 33,8 → 34 mm. 34 × 1,3 = 44,2 → 45 mm. 45 × 1,3 = 58,5, que pasa de 45 mm: ya no caben más. Son 5 monedas: 15, 20, 26, 34 y 45 mm.',
            },
        ],
    },
    {
        id: 'superficie', titulo: 'Pago por superficie', emoji: '🏢', color: '#0369a1', idea: 'Cantidad',
        intro: 'Los vecinos de un edificio deciden comprarlo. Cada uno pagará una cantidad proporcional al tamaño de su piso. Por ejemplo, quien viva en un piso que mide la quinta parte de la superficie total de los pisos pagará la quinta parte del precio del edificio.',
        items: [
            {
                codigo: 'Pago por superficie P1', pagina: 65, tipo: 'vf', etiquetas: ['Correcto', 'Incorrecto'],
                enunciado: 'Indica si cada afirmación es correcta o incorrecta.',
                filas: [
                    { texto: 'Quien vive en el piso más grande pagará más dinero por cada metro cuadrado que quien vive en el más pequeño.', sol: false },
                    { texto: 'Si se conocen las superficies de dos pisos y el precio de uno de ellos, se puede calcular el precio del otro.', sol: true },
                    { texto: 'Si se conoce el precio del edificio y cuánto pagará cada propietario, se puede calcular la superficie total de los pisos.', sol: false },
                    { texto: 'Si el precio total del edificio bajara un 10 %, cada propietario pagaría un 10 % menos.', sol: true },
                ],
                explica: 'Al ser proporcional, todos pagan lo mismo por cada m²: la 1.ª es incorrecta. Con dos superficies y un precio se saca el precio por m² y con él el otro precio: la 2.ª es correcta. Saber cuánto paga cada uno no dice cuántos m² tiene ningún piso, solo la proporción: la 3.ª es incorrecta. Si el total baja un 10 %, cada parte proporcional también baja un 10 %: la 4.ª es correcta.',
            },
            {
                codigo: 'Pago por superficie P2', pagina: 66, tipo: 'huecos',
                enunciado: 'Hay tres pisos: el piso 1 mide 95 m², el piso 2 mide 85 m² y el piso 3 mide 70 m². El edificio cuesta 300.000 zeds.\n¿Cuánto debe pagar el propietario del piso 2?',
                campos: [{ antes: 'Paga', despues: 'zeds', sol: [102000] }],
                explica: 'Superficie total: 95 + 85 + 70 = 250 m². Precio por m²: 300.000 : 250 = 1.200 zeds. Piso 2: 85 × 1.200 = 102.000 zeds.',
            },
        ],
    },
    {
        id: 'escalera-esquema', titulo: 'Esquema de escalera', emoji: '🧱', color: '#9333ea', idea: 'Cambio y relaciones',
        intro: 'Roberto construye el esquema de una escalera con cuadrados. Usa 1 cuadrado para el nivel 1, 3 cuadrados para el nivel 2 y 6 para el nivel 3.',
        figuras: [F('escalera-esquema')],
        items: [
            {
                codigo: 'Esquema de escalera P1', pagina: 70, tipo: 'huecos',
                enunciado: '¿Cuántos cuadrados en total necesitará para construir el nivel 4?',
                campos: [{ antes: 'Nivel 4:', despues: 'cuadrados', sol: [10] }],
                explica: 'Cada nivel añade una columna más: el nivel 2 suma 2 cuadrados, el nivel 3 suma 3, el nivel 4 sumará 4. 6 + 4 = 10 cuadrados (1 + 2 + 3 + 4).',
            },
        ],
    },
    {
        id: 'manzanos', titulo: 'Manzanos', emoji: '🍎', color: '#15803d', idea: 'Cambio y relaciones',
        intro: 'Un agricultor planta manzanos en un terreno cuadrado. Para protegerlos del viento planta coníferas alrededor de todo el huerto.\nEl esquema muestra cómo coloca los manzanos (●) y las coníferas (X) para distintos números n de filas de manzanos.',
        figuras: [F('manzanos')],
        items: [
            {
                codigo: 'Manzanos P1', pagina: 72, tipo: 'huecos',
                enunciado: 'Completa la tabla (para n = 1 hay 1 manzano y 8 coníferas; para n = 2 hay 4 manzanos).',
                campos: [
                    { antes: 'n = 2 → coníferas:', sol: [16] },
                    { antes: 'n = 3 → manzanos:', sol: [9] }, { antes: 'n = 3 → coníferas:', sol: [24] },
                    { antes: 'n = 4 → manzanos:', sol: [16] }, { antes: 'n = 4 → coníferas:', sol: [32] },
                    { antes: 'n = 5 → manzanos:', sol: [25] }, { antes: 'n = 5 → coníferas:', sol: [40] },
                ],
                explica: 'Los manzanos forman un cuadrado de n × n: 4, 9, 16, 25. Las coníferas aumentan 8 cada vez que se añade una fila: 8, 16, 24, 32, 40 (8 × n).',
            },
            {
                codigo: 'Manzanos P2', pagina: 73, tipo: 'huecos',
                enunciado: 'El número de manzanos es n² y el de coníferas es 8n. Hay un valor de n para el que hay tantos manzanos como coníferas. ¿Cuál es?',
                campos: [{ antes: 'n =', sol: [8] }],
                explica: 'Se iguala: n² = 8n. Como n no es 0, se divide entre n: n = 8. Comprobación: 8² = 64 manzanos y 8 × 8 = 64 coníferas.',
            },
            {
                codigo: 'Manzanos P3 (adaptada)', pagina: 73, tipo: 'opcion',
                enunciado: 'El agricultor quiere un huerto mucho mayor, con muchas filas. Al aumentar el tamaño del huerto, ¿qué crece más deprisa?',
                opciones: ['El número de manzanos', 'El número de coníferas', 'Los dos crecen igual de deprisa', 'Depende de la forma del terreno'],
                correcta: 'A',
                explica: 'Manzanos: n² (cuadrático). Coníferas: 8n (lineal). Hasta n = 8 hay más coníferas, pero a partir de ahí n² supera a 8n y la diferencia crece cada vez más. Por ejemplo, con n = 20 hay 400 manzanos y solo 160 coníferas.',
            },
        ],
    },
    {
        id: 'goteo', titulo: 'Frecuencia de goteo', emoji: '🩺', color: '#0e7490', idea: 'Cambio y relaciones', pdf: PDF_NIVELES,
        intro: 'Las infusiones intravenosas (goteo) sirven para administrar líquidos y fármacos a los pacientes. Las enfermeras calculan la frecuencia de goteo G, en gotas por minuto, con la fórmula:\nG = (g × v) / (60 × n)\ng = factor de goteo (gotas por mililitro) · v = volumen de la infusión (ml) · n = número de horas que dura.',
        items: [
            {
                codigo: 'Frecuencia de goteo P2', pagina: 10, tipo: 'huecos',
                enunciado: 'Una infusión con una frecuencia de goteo de 50 gotas por minuto tiene que durar 3 horas. Su factor de goteo es de 25 gotas por mililitro.\n¿Cuál es el volumen de la infusión en ml?',
                campos: [{ antes: 'v =', despues: 'ml', sol: [360] }],
                explica: 'Se despeja v de la fórmula: v = (G × 60 × n) / g. Se sustituye: v = (50 × 60 × 3) / 25. 50 × 60 × 3 = 9.000. 9.000 : 25 = 360 ml.',
            },
        ],
    },
    {
        id: 'mp3', titulo: 'Reproductores de MP3', emoji: '🎧', color: '#be185d', idea: 'Cantidad',
        intro: 'Precios en la tienda Music City (especialistas en MP3):\nReproductor de MP3: 155 zeds · Auriculares: 86 zeds · Altavoces: 79 zeds.',
        items: [
            {
                codigo: 'PM904Q02', pagina: 91, tipo: 'opcion',
                enunciado: 'Olivia sumó en la calculadora los precios del reproductor, los auriculares y los altavoces, y obtuvo 248. El resultado es incorrecto. ¿Qué error cometió?',
                opciones: ['Sumó uno de los precios dos veces', 'Olvidó incluir uno de los tres precios', 'Dejó sin introducir la última cifra de uno de los precios', 'Restó uno de los precios en lugar de sumarlo'],
                correcta: 'C',
                explica: 'El total correcto es 155 + 86 + 79 = 320. Si se olvida la última cifra de 79 queda 7: 155 + 86 + 7 = 248. Las otras opciones no dan 248 (por ejemplo, sin los altavoces sale 241).',
            },
            {
                codigo: 'PM904Q03', pagina: 92, tipo: 'vf', etiquetas: SI_NO,
                enunciado: 'Music City está de rebajas: si compras dos o más artículos, te hacen un 20 % de descuento sobre el precio normal. Julio tiene 200 zeds. ¿Puede comprar…?',
                filas: [
                    { texto: 'El reproductor de MP3 y los auriculares', sol: true },
                    { texto: 'El reproductor de MP3 y los altavoces', sol: true },
                    { texto: 'Los 3 artículos', sol: false },
                ],
                explica: 'Con un 20 % de descuento se paga el 80 %: se multiplica por 0,8. MP3 + auriculares: 241 × 0,8 = 192,80 zeds (sí). MP3 + altavoces: 234 × 0,8 = 187,20 zeds (sí). Los tres: 320 × 0,8 = 256 zeds (no).',
            },
            {
                codigo: 'PM904Q04', pagina: 92, tipo: 'vf', etiquetas: SI_NO,
                enunciado: 'El precio normal (v) incluye un beneficio del 37,5 % sobre el precio al por mayor (m). ¿Es correcta cada fórmula?',
                filas: [
                    { texto: 'v = m + 0,375', sol: false },
                    { texto: 'm = v − 0,375v', sol: false },
                    { texto: 'v = 1,375m', sol: true },
                    { texto: 'm = 0,625v', sol: false },
                ],
                explica: 'El beneficio es el 37,5 % de m: v = m + 0,375m = 1,375m. La 1.ª suma 0,375 zeds, no el 37,5 %. La 2.ª y la 4.ª calculan el 37,5 % sobre v, que no es lo mismo: m = v : 1,375 ≈ 0,727v.',
            },
        ],
    },
    {
        id: 'viento', titulo: 'El poder del viento', emoji: '🌬️', color: '#0284c7', idea: 'Cambio y relaciones',
        intro: 'Villazed estudia construir centrales eólicas. Datos del modelo E-82:\n• Altura de la torre: 138 m · Número de palas: 3 · Longitud de una pala: 40 m\n• Velocidad máxima de rotación: 20 vueltas por minuto\n• Precio de construcción: 3.200.000 zeds\n• Facturación: 0,10 zeds por kWh generado · Mantenimiento: 0,01 zeds por kWh generado\n• Rendimiento: operativa el 97 % del año',
        items: [
            {
                codigo: 'PM922Q01', pagina: 97, tipo: 'vf', etiquetas: SI_NO,
                enunciado: '¿Se puede deducir cada enunciado de la información?',
                filas: [
                    { texto: 'Construir tres centrales costará más de 8.000.000 de zeds en total.', sol: true },
                    { texto: 'El mantenimiento cuesta aproximadamente el 5 % de la facturación.', sol: false },
                    { texto: 'El coste de mantenimiento depende de los kWh generados.', sol: true },
                    { texto: 'Exactamente durante 97 días al año la central no está operativa.', sol: false },
                ],
                explica: 'Tres centrales: 3 × 3.200.000 = 9.600.000 zeds, más de 8 millones (sí). Mantenimiento: 0,01 de cada 0,10 zeds facturados es el 10 %, no el 5 % (no). Se paga por kWh generado, así que depende de los kWh (sí). Funciona el 97 % del año: está parada el 3 %, unos 11 días, no 97 (no).',
            },
            {
                codigo: 'PM922Q02', pagina: 98, tipo: 'opcion',
                enunciado: 'El alcalde propone esta fórmula para el beneficio E (en zeds) tras a años:\nE = 400.000 a − 3.200.000\n(400.000 a = beneficio de la electricidad producida; 3.200.000 = coste de construcción).\n¿Cuántos años como mínimo hacen falta para cubrir los costes de construcción?',
                opciones: ['6 años', '8 años', '10 años', '12 años'], correcta: 'B',
                explica: 'Los costes quedan cubiertos cuando E ≥ 0. 400.000 a − 3.200.000 = 0. a = 3.200.000 : 400.000 = 8 años.',
            },
            {
                codigo: 'PM922Q03 (adaptada)', pagina: 98, tipo: 'huecos',
                enunciado: 'Villazed quiere colocar varias centrales en un terreno cuadrado de 500 m × 500 m. La norma dice que la distancia mínima entre dos torres es 5 veces la longitud de una pala. El dibujo muestra la propuesta del alcalde (no está a escala).\n¿Por qué no cumple la norma?',
                figuras: [F('viento-terreno')],
                campos: [{ antes: 'Distancia mínima según la norma:', despues: 'm', sol: [200] }, { antes: 'Distancia entre una torre de la esquina y la torre interior más cercana: unos', despues: 'm', sol: [177, 176.8, 176.78] }],
                explica: 'Distancia mínima: 5 × 40 = 200 m. Las torres interiores están a 125 m en horizontal y 125 m en vertical de la esquina. Por Pitágoras: √(125² + 125²) = √31.250 ≈ 177 m. 177 m < 200 m: esas torres están demasiado cerca.',
            },
            {
                codigo: 'PM922Q04', pagina: 100, tipo: 'huecos',
                enunciado: '¿Cuál es la velocidad máxima a la que se mueven los extremos de las palas? Exprésala en km/h.',
                campos: [{ antes: 'Velocidad máxima: unos', despues: 'km/h', sol: [300, 301, 301.6, 301.59, 302] }],
                explica: 'El extremo de la pala describe una circunferencia de radio 40 m: 2 × π × 40 ≈ 251,3 m por vuelta. A 20 vueltas por minuto: 251,3 × 20 ≈ 5.026 m por minuto. En una hora: 5.026 × 60 ≈ 301.600 m, unos 301,6 km/h (unos 300 km/h).',
            },
        ],
    },
    {
        id: 'pinguinos', titulo: 'Pingüinos', emoji: '🐧', color: '#1e3a8a', idea: 'Cantidad',
        intro: 'El fotógrafo Jean Baptiste pasó un año sacando fotos de pingüinos y se interesó por cómo crecen sus colonias.',
        items: [
            {
                codigo: 'PM921Q01', pagina: 106, tipo: 'opcion',
                enunciado: 'Una pareja de pingüinos suele poner dos huevos al año. En los pingüinos de penacho amarillo, el primer huevo pesa unos 78 g y el segundo unos 110 g.\n¿En qué porcentaje, aproximadamente, es más pesado el segundo huevo que el primero?',
                opciones: ['29 %', '32 %', '41 %', '71 %'], correcta: 'C',
                explica: 'Diferencia: 110 − 78 = 32 g. Se compara con el primer huevo: 32 : 78 ≈ 0,41. Es un 41 % más pesado. (29 % sería comparar con 110 y 71 % sería 78 : 110.)',
            },
            {
                codigo: 'PM921Q02', pagina: 107, tipo: 'huecos',
                enunciado: 'Jean hace estas hipótesis sobre una colonia:\n• A comienzos de año hay 10.000 pingüinos (5.000 parejas).\n• Cada pareja cría un polluelo cada primavera.\n• A finales de año muere el 20 % de los pingüinos (adultos y polluelos).\n¿Cuántos pingüinos hay al final del primer año?',
                campos: [{ antes: 'Número de pingüinos:', sol: [12000] }],
                explica: 'Nacen 5.000 polluelos (uno por pareja): 10.000 + 5.000 = 15.000. Muere el 20 %: queda el 80 %. 15.000 × 0,8 = 12.000 pingüinos.',
            },
            {
                codigo: 'PM921Q03', pagina: 107, tipo: 'opcion',
                enunciado: 'Jean supone que la colonia sigue creciendo así cada año: todos forman parejas, cada pareja cría un polluelo, al final del año muere el 20 % y los pingüinos de un año también crían.\n¿Qué fórmula da el número total de pingüinos P después de 7 años?',
                opciones: ['P = 10.000 × (1,5 × 0,2)⁷', 'P = 10.000 × (1,5 × 0,8)⁷', 'P = 10.000 × (1,2 × 0,2)⁷', 'P = 10.000 × (1,2 × 0,8)⁷'], correcta: 'B',
                explica: 'Con un polluelo por pareja, la población se multiplica por 1,5 (por cada 2 pingüinos hay 1 más). Después sobrevive el 80 %: se multiplica por 0,8. Cada año se multiplica por 1,5 × 0,8 = 1,2. En 7 años: 10.000 × (1,5 × 0,8)⁷.',
            },
            {
                codigo: 'PM921Q04', pagina: 108, tipo: 'vf',
                enunciado: 'Jean encuentra en Internet este gráfico del número medio de polluelos criados por pareja en tres especies. ¿Son verdaderos o falsos estos enunciados?',
                figuras: [F('pinguinos')],
                filas: [
                    { texto: 'En 2000, el número medio de polluelos por pareja era superior a 0,6.', sol: true },
                    { texto: 'En 2006, como media, menos del 80 % de las parejas criaron un polluelo.', sol: true },
                    { texto: 'Hacia 2015 estas tres especies de pingüinos se habrán extinguido.', sol: false },
                    { texto: 'El número medio de polluelos de pingüino de Magallanes por pareja disminuyó entre 2001 y 2004.', sol: true },
                ],
                explica: 'En 2000 las tres barras pasan de 0,6 (verdadero). En 2006 las tres barras están por debajo de 0,8, es decir, menos del 80 % de las parejas (verdadero). Que bajen las crías no significa que se extingan en 2015: el gráfico no permite afirmarlo (falso). Las barras negras de Magallanes bajan de 1,0 en 2001 a 0,5 en 2004 (verdadero).',
            },
        ],
    },
    {
        id: 'salsas', titulo: 'Salsas', emoji: '🥗', color: '#84cc16', idea: 'Cantidad',
        intro: 'Estás preparando tu propio aliño para la ensalada. Receta para 100 ml de aliño:\nAceite: 60 ml · Vinagre: 30 ml · Salsa de soja: 10 ml',
        items: [
            {
                codigo: 'PM924Q02', pagina: 115, tipo: 'huecos',
                enunciado: '¿Cuántos mililitros de aceite necesitas para preparar 150 ml de este aliño?',
                campos: [{ antes: 'Aceite:', despues: 'ml', sol: [90] }],
                explica: '150 ml es 1,5 veces la receta de 100 ml. 60 × 1,5 = 90 ml de aceite. (También: el aceite es el 60 % del aliño, y el 60 % de 150 es 90.)',
            },
        ],
    },
    {
        id: 'apartamento', titulo: 'Apartamento turístico', emoji: '🏖️', color: '#f59e0b', idea: 'Cantidad',
        intro: 'Cristina ha visto en Internet un apartamento turístico a la venta para alquilarlo a turistas:\n• Salón comedor, 1 dormitorio y 1 baño · Superficie: 60 m² · Plaza de garaje: sí\n• Tiempo hasta el centro de la ciudad: 10 minutos · Distancia a la playa: 350 m en línea recta\n• Ocupación media por turistas en los últimos 10 años: 315 días al año\n• Precio: 200.000 zeds',
        items: [
            {
                codigo: 'PM962Q01', pagina: 122, tipo: 'huecos',
                enunciado: 'Un experto tasa el apartamento así:\n• Precio base: 2.500 zeds por m²\n• Tiempo al centro: más de 15 min +0 · de 5 a 15 min +10.000 · menos de 5 min +20.000 zeds\n• Distancia a la playa: más de 2 km +0 · de 1 a 2 km +5.000 · de 0,5 a 1 km +10.000 · menos de 0,5 km +15.000 zeds\n• Plaza de garaje: no +0 · sí +35.000 zeds\nSi el valor del experto es mayor que el precio de venta, el precio es «muy bueno». ¿Cuánto vale según el experto?',
                campos: [{ antes: 'Valor según el experto:', despues: 'zeds', sol: [210000] }],
                explica: 'Base: 60 × 2.500 = 150.000 zeds. 10 minutos al centro: +10.000. 350 m = 0,35 km a la playa (menos de 0,5 km): +15.000. Garaje: +35.000. Total: 150.000 + 10.000 + 15.000 + 35.000 = 210.000 zeds, más que los 200.000 del precio: es «muy bueno».',
            },
            {
                codigo: 'PM962Q02', pagina: 123, tipo: 'vf', etiquetas: SI_NO,
                enunciado: 'La ocupación media en los últimos 10 años ha sido de 315 días al año (un año tiene 365 días). ¿Se puede deducir cada enunciado?',
                filas: [
                    { texto: 'Seguro que al menos un año los turistas ocuparon el apartamento exactamente 315 días.', sol: false },
                    { texto: 'Es posible que todos los años lo ocuparan más de 315 días.', sol: false },
                    { texto: 'Es posible que algún año ningún turista lo ocupara.', sol: true },
                ],
                explica: 'Una media de 315 no obliga a que algún año sea exactamente 315 (no). Si todos los años superaran 315, la media también lo haría (no). En 10 años suman 3.150 días: si un año fuera 0, los otros 9 necesitarían 350 días cada uno, y eso es posible (sí).',
            },
        ],
    },
    {
        id: 'dvd', titulo: 'Alquiler de DVD', emoji: '📀', color: '#6d28d9', idea: 'Cantidad',
        intro: 'Jimena trabaja en una tienda que alquila DVD. La cuota anual de socio es de 10 zeds. Alquilar un DVD cuesta 3,20 zeds a los no socios y 2,50 zeds a los socios.',
        items: [
            {
                codigo: 'PM977Q01', pagina: 127, tipo: 'huecos',
                enunciado: 'El año pasado Tomás era socio y gastó 52,50 zeds en total, incluida la cuota. ¿Cuánto habría gastado sin ser socio, alquilando los mismos DVD?',
                campos: [{ antes: 'Habría gastado', despues: 'zeds', sol: [54.4] }],
                explica: 'Sin la cuota gastó 52,50 − 10 = 42,50 zeds en alquileres. DVD alquilados: 42,50 : 2,50 = 17. Sin ser socio: 17 × 3,20 = 54,40 zeds.',
            },
            {
                codigo: 'PM977Q02', pagina: 127, tipo: 'huecos',
                enunciado: '¿Cuántos DVD tiene que alquilar como mínimo un socio para que le compense la cuota?',
                campos: [{ antes: 'Como mínimo', despues: 'DVD', sol: [15] }],
                explica: 'Un socio ahorra 3,20 − 2,50 = 0,70 zeds por DVD. Para recuperar los 10 zeds: 10 : 0,70 ≈ 14,3 DVD. Con 14 aún no le compensa (ahorra 9,80), así que hacen falta 15 DVD.',
            },
        ],
    },
    {
        id: 'periodicos', titulo: 'Vender periódicos', emoji: '🗞️', color: '#334155', idea: 'Cambio y relaciones',
        intro: 'En Zedlandia dos periódicos buscan vendedores:\n• La Estrella de Zedland paga 0,20 zeds por periódico por los primeros 240 ejemplares vendidos en una semana, y 0,40 zeds por cada periódico más.\n• El Diario de Zedland paga 60 zeds a la semana más 0,05 zeds por periódico vendido.',
        items: [
            {
                codigo: 'PM994Q01', pagina: 131, tipo: 'huecos',
                enunciado: 'Federico vende de media 350 ejemplares de La Estrella de Zedland cada semana. ¿Cuánto gana a la semana?',
                campos: [{ antes: 'Gana', despues: 'zeds', sol: [92] }],
                explica: 'Los primeros 240: 240 × 0,20 = 48 zeds. Los otros 350 − 240 = 110: 110 × 0,40 = 44 zeds. Total: 48 + 44 = 92 zeds.',
            },
            {
                codigo: 'PM994Q02', pagina: 131, tipo: 'huecos',
                enunciado: 'Cristina vende El Diario de Zedland. Una semana ganó 74 zeds. ¿Cuántos periódicos vendió?',
                campos: [{ antes: 'Vendió', despues: 'periódicos', sol: [280] }],
                explica: '74 = 60 + 0,05 × n. 0,05 × n = 14. n = 14 : 0,05 = 280 periódicos.',
            },
            {
                codigo: 'PM994Q03', pagina: 132, tipo: 'opcion',
                enunciado: '¿Qué gráfico representa bien cómo pagan los dos periódicos?',
                figuras: [F('periodicos')],
                opciones: ['Gráfico A', 'Gráfico B', 'Gráfico C', 'Gráfico D'], correcta: 'C',
                explica: 'El Diario empieza en 60 zeds (aunque no venda nada) y sube siempre igual: una recta que no pasa por 0. La Estrella empieza en 0 y, a partir de 240 periódicos, paga el doble por cada uno: la línea se hace más empinada. Eso es el gráfico C. En A y B la Estrella no cambia de pendiente; en B y D el Diario no es una recta.',
            },
        ],
    },
    {
        id: 'fuji', titulo: 'Subida al Monte Fuji', emoji: '🗻', color: '#e11d48', idea: 'Cantidad',
        intro: 'El Monte Fuji es un famoso volcán inactivo de Japón.',
        items: [
            {
                codigo: 'PM942Q01', pagina: 137, tipo: 'opcion',
                enunciado: 'La subida al Monte Fuji solo está abierta del 1 de julio al 27 de agosto. En ese periodo suben unas 200.000 personas. ¿Alrededor de cuántas personas suben cada día, de media?',
                opciones: ['340', '710', '3.400', '7.100', '7.400'], correcta: 'C',
                explica: 'Días abiertos: 31 de julio + 27 de agosto = 58 días. 200.000 : 58 ≈ 3.448 personas al día. La más cercana es 3.400.',
            },
            {
                codigo: 'PM942Q02', pagina: 137, tipo: 'huecos',
                enunciado: 'La ruta Gotemba mide unos 9 km hasta la cima. Los senderistas tienen que estar de vuelta de la caminata de 18 km a las 20:00. Toshi calcula que sube a 1,5 km/h de media y baja al doble de velocidad (incluidas las paradas).\n¿A qué hora, como muy tarde, puede empezar?',
                campos: [{ antes: 'A las', texto: true, sol: ['11:00', '11', '11.00', '11h', '11:00h'] }],
                explica: 'Subida: 9 : 1,5 = 6 horas. Bajada a 3 km/h: 9 : 3 = 3 horas. En total 9 horas. 20:00 − 9 h = 11:00.',
            },
            {
                codigo: 'PM942Q03', pagina: 138, tipo: 'huecos',
                enunciado: 'El podómetro de Toshi contó 22.500 pasos en la subida de 9 km. ¿Cuál es la longitud media de su paso, en centímetros?',
                campos: [{ antes: 'Paso medio:', despues: 'cm', sol: [40] }],
                explica: '9 km = 900.000 cm. 900.000 : 22.500 = 40 cm por paso.',
            },
        ],
    },
];

// ═══════════════════════ GEOMETRÍA ═══════════════════════
const GEOMETRIA = [
    {
        id: 'bloques', titulo: 'Construyendo bloques', emoji: '🧊', color: '#2563eb', idea: 'Espacio y forma',
        intro: 'A Susana le gusta construir bloques pegando cubos pequeños. Primero pega ocho cubos y hace el bloque del gráfico A. Luego hace los bloques macizos de los gráficos B y C.',
        figuras: [F('bloques-cubo'), F('bloques-a'), F('bloques-bc')],
        items: [
            {
                codigo: 'Bloques P1', pagina: 143, tipo: 'huecos',
                enunciado: '¿Cuántos cubos pequeños necesita para el bloque del gráfico B?',
                campos: [{ despues: 'cubos', sol: [12] }],
                explica: 'El bloque B tiene 3 cubos de largo, 2 de ancho y 2 de alto. 3 × 2 × 2 = 12 cubos.',
            },
            {
                codigo: 'Bloques P2', pagina: 143, tipo: 'huecos',
                enunciado: '¿Cuántos cubos pequeños necesita para el bloque macizo del gráfico C?',
                campos: [{ despues: 'cubos', sol: [27] }],
                explica: 'El bloque C es un cubo de 3 × 3 × 3. 3 × 3 × 3 = 27 cubos.',
            },
            {
                codigo: 'Bloques P3', pagina: 143, tipo: 'huecos',
                enunciado: 'Susana se da cuenta de que podría haber hecho un bloque como el C dejándolo hueco por dentro. ¿Cuál es el mínimo número de cubos que necesita?',
                campos: [{ despues: 'cubos', sol: [26] }],
                explica: 'En un cubo de 3 × 3 × 3 solo hay un cubo que no se ve desde fuera: el del centro (1 × 1 × 1). 27 − 1 = 26 cubos.',
            },
            {
                codigo: 'Bloques P4', pagina: 143, tipo: 'huecos',
                enunciado: 'Ahora quiere un bloque que parezca macizo, de 6 cubos de largo, 5 de ancho y 4 de alto, con el mayor hueco posible dentro. ¿Cuántos cubos necesita como mínimo?',
                campos: [{ despues: 'cubos', sol: [96] }],
                explica: 'Bloque completo: 6 × 5 × 4 = 120 cubos. El hueco interior pierde una capa por cada lado: (6 − 2) × (5 − 2) × (4 − 2) = 4 × 3 × 2 = 24 cubos. 120 − 24 = 96 cubos.',
            },
        ],
    },
    {
        id: 'dados', titulo: 'Dados', emoji: '🎲', color: '#dc2626', idea: 'Espacio y forma',
        intro: 'Los dados son cubos con una regla especial: el número total de puntos de dos caras opuestas es siempre siete.',
        items: [
            {
                codigo: 'Dados P1', pagina: 148, tipo: 'huecos',
                enunciado: 'Hay tres dados uno encima de otro. El dado 1 tiene cuatro puntos en la cara de arriba. ¿Cuántos puntos hay en total en las cinco caras horizontales que no se ven (abajo del dado 1, arriba y abajo de los dados 2 y 3)?',
                figuras: [F('dados-torre')],
                campos: [{ antes: 'Total:', despues: 'puntos', sol: [17] }],
                explica: 'Abajo del dado 1: 7 − 4 = 3. Las caras de arriba y abajo de un dado son opuestas y suman 7: dado 2 → 7, dado 3 → 7. Total: 3 + 7 + 7 = 17 puntos.',
            },
            {
                codigo: 'Dados P2', pagina: 149, tipo: 'vf', etiquetas: SI_NO,
                enunciado: 'Se puede hacer un dado recortando, doblando y pegando cartón. ¿Cuáles de estos recortes forman un dado en el que las caras opuestas sumen 7?',
                figuras: [F('dados-recortes')],
                filas: [{ texto: 'Forma I', sol: false }, { texto: 'Forma II', sol: true }, { texto: 'Forma III', sol: true }, { texto: 'Forma IV', sol: false }],
                explica: 'Al doblar, en la fila de cuatro caras quedan opuestas la 1.ª con la 3.ª y la 2.ª con la 4.ª; las dos caras sueltas (arriba y abajo de la fila) también son opuestas. Se comprueba en cada forma si esas parejas suman 7. En II y III todas las parejas suman 7. En I y IV alguna pareja no suma 7.',
            },
        ],
    },
    {
        id: 'edificio', titulo: 'El edificio retorcido', emoji: '🏙️', color: '#7c3aed', idea: 'Espacio y forma',
        intro: 'En la arquitectura moderna los edificios a veces tienen formas inusuales. Aquí ves un modelo por ordenador de un «edificio retorcido» y el plano de su planta baja, con los puntos cardinales.\nSobre la planta baja hay 20 plantas de viviendas. Cada planta es igual que la de abajo, pero algo girada. En el cilindro están el ascensor y un rellano por planta.',
        figuras: [F('edificio')],
        items: [
            {
                codigo: 'Edificio retorcido P2', pagina: 154, tipo: 'opcion',
                enunciado: 'Estas son dos vistas laterales del edificio. ¿Desde qué dirección se ha obtenido la vista lateral 1?',
                figuras: [F('edificio-vistas')],
                opciones: ['Desde el norte', 'Desde el oeste', 'Desde el este', 'Desde el sur'], correcta: 'C',
                explica: 'En el plano, la planta baja es un rectángulo alargado de oeste a este: desde el este o el oeste se ve su lado corto. Por eso la vista 1 es estrecha abajo y se ensancha arriba, donde las plantas ya han girado hasta 90°. Las vistas desde el este y desde el oeste serían simétricas entre sí; por el sentido en que se retuerce el modelo 3D, la vista 1 es la del este.',
            },
            {
                codigo: 'Edificio retorcido P3', pagina: 154, tipo: 'opcion',
                enunciado: '¿Desde dónde se ha obtenido la vista lateral 2?',
                figuras: [F('edificio-vistas')],
                opciones: ['Desde el noroeste', 'Desde el nordeste', 'Desde el suroeste', 'Desde el sureste'], correcta: 'D',
                explica: 'La vista 2 no muestra solo el lado corto ni solo el largo: se mira en diagonal, desde una dirección intermedia. Comparando con el modelo 3D y su rosa de los vientos, la silueta coincide con la del edificio visto desde el sureste.',
            },
        ],
    },
    {
        id: 'escalera', titulo: 'Escalera', emoji: '🪜', color: '#0f766e', idea: 'Espacio y forma',
        intro: 'El esquema muestra una escalera de 14 peldaños, con una altura total de 252 cm y una profundidad total de 400 cm.',
        figuras: [F('escalera')],
        items: [
            {
                codigo: 'Escalera P1', pagina: 161, tipo: 'huecos',
                enunciado: '¿Cuál es la altura de cada uno de los 14 peldaños?',
                campos: [{ antes: 'Altura:', despues: 'cm', sol: [18] }],
                explica: 'La altura total se reparte entre los 14 peldaños: 252 : 14 = 18 cm. La profundidad de 400 cm no hace falta.',
            },
        ],
    },
    {
        id: 'granjas', titulo: 'Granjas', emoji: '🏚️', color: '#a16207', idea: 'Espacio y forma',
        intro: 'Una casa de campo tiene el tejado en forma de pirámide. En el modelo matemático, la planta del ático ABCD es un cuadrado y todas las aristas de la pirámide miden 12 m.\nLas vigas que sostienen el tejado son las aristas de un prisma EFGHKLMN. E, F, G y H son los puntos medios de AT, BT, CT y DT.',
        figuras: [F('granjas')],
        items: [
            {
                codigo: 'Granjas P1', pagina: 169, tipo: 'huecos',
                enunciado: 'Calcula el área del suelo del ático ABCD.',
                campos: [{ antes: 'Área =', despues: 'm²', sol: [144] }],
                explica: 'ABCD es un cuadrado de lado 12 m. 12 × 12 = 144 m².',
            },
            {
                codigo: 'Granjas P2', pagina: 169, tipo: 'huecos',
                enunciado: 'Calcula la longitud de EF, una de las aristas horizontales del prisma.',
                campos: [{ antes: 'EF =', despues: 'm', sol: [6] }],
                explica: 'En el triángulo ABT, E y F son los puntos medios de AT y BT. El segmento que une los puntos medios de dos lados mide la mitad del tercer lado (AB). EF = 12 : 2 = 6 m.',
            },
        ],
    },
    {
        id: 'patio', titulo: 'El patio', emoji: '🧱', color: '#b91c1c', idea: 'Espacio y forma',
        intro: 'Nicolás quiere pavimentar el patio rectangular de su casa. Mide 5,25 m de largo y 3,00 m de ancho. Necesita 81 ladrillos por metro cuadrado.',
        items: [
            {
                codigo: 'Patio P1', pagina: 172, tipo: 'huecos',
                enunciado: '¿Cuántos ladrillos necesita para pavimentar todo el patio?',
                campos: [{ despues: 'ladrillos', sol: [1276, 1275, 1275.75] }],
                explica: 'Área: 5,25 × 3 = 15,75 m². Ladrillos: 15,75 × 81 = 1.275,75. Como no se compran trozos de ladrillo, hacen falta 1.276.',
            },
        ],
    },
    {
        id: 'pizzas', titulo: 'Pizzas', emoji: '🍕', color: '#ea580c', idea: 'Espacio y forma',
        intro: 'Una pizzería sirve dos pizzas redondas del mismo grosor. La pequeña mide 30 cm de diámetro y cuesta 30 zeds. La grande mide 40 cm de diámetro y cuesta 40 zeds.',
        items: [
            {
                codigo: 'Pizzas P1 (adaptada)', pagina: 175, tipo: 'opcion',
                enunciado: '¿Qué pizza tiene mejor precio (más pizza por cada zed)?',
                opciones: ['La pequeña', 'La grande', 'Las dos igual: el precio es proporcional al diámetro', 'No se puede saber sin el peso'],
                correcta: 'B',
                explica: 'Lo que se come es la superficie, no el diámetro. Pequeña: π × 15² ≈ 707 cm², unos 23,6 cm² por zed. Grande: π × 20² ≈ 1.257 cm², unos 31,4 cm² por zed. La grande da más pizza por zed: el área crece con el cuadrado del radio y el precio solo con el diámetro.',
            },
        ],
    },
    {
        id: 'triangulos', titulo: 'Triángulos', emoji: '📐', color: '#4f46e5', idea: 'Espacio y forma',
        intro: 'Lee la descripción con atención y comprueba cada condición en las figuras.',
        items: [
            {
                codigo: 'Triángulos P1', pagina: 181, tipo: 'opcion',
                enunciado: '¿Qué figura se ajusta a esta descripción?\nEl triángulo PQR es rectángulo, con el ángulo recto en R. El lado RQ es menor que el lado PR. M es el punto medio de PQ y N es el punto medio de QR. S es un punto del interior del triángulo. El segmento MN es mayor que el segmento MS.',
                figuras: [F('triangulos')],
                opciones: ['Figura A', 'Figura B', 'Figura C', 'Figura D', 'Figura E'], correcta: 'D',
                explica: 'Hay que comprobar cada condición en cada figura: ángulo recto en R; RQ más corto que PR; M en el punto medio de PQ y N en el de QR; S dentro del triángulo; MN más largo que MS. Por ejemplo, la figura E no tiene ningún ángulo recto. Solo la figura D cumple todas las condiciones.',
            },
        ],
    },
    {
        id: 'heladeria', titulo: 'Heladería', emoji: '🍦', color: '#db2777', idea: 'Espacio y forma',
        intro: 'Este es el plano de la heladería de María, que está renovando la tienda. El área de servicio está rodeada por el mostrador.\nCada cuadrado de la cuadrícula representa 0,5 m × 0,5 m.',
        figuras: [F('heladeria')],
        items: [
            {
                codigo: 'PM00LQ01', pagina: 194, tipo: 'huecos',
                enunciado: 'María quiere poner un borde nuevo a lo largo de la parte exterior del mostrador. ¿Qué longitud total de borde necesita?',
                campos: [{ despues: 'metros', sol: [4.5, 4.52, 4.53, 4.54, 4.55] }],
                explica: 'El borde exterior tiene tres tramos. Tramo horizontal de arriba: 2 cuadrados = 1 m. Tramo diagonal: avanza 4 cuadrados en horizontal y 3 en vertical, así que mide 5 cuadrados (triángulo 3-4-5) = 2,5 m. Tramo vertical de abajo: 2 cuadrados = 1 m. Total: 1 + 2,5 + 1 = 4,5 m.',
            },
            {
                codigo: 'PM00LQ02', pagina: 195, tipo: 'huecos',
                enunciado: 'María también va a cambiar el suelo de la tienda. ¿Cuál es la superficie total del suelo, sin contar el área de servicio ni el mostrador?',
                campos: [{ despues: 'm²', sol: [31.5] }],
                explica: 'La tienda mide 15 × 10 cuadrados = 7,5 m × 5 m = 37,5 m². El área de servicio con el mostrador ocupa un rectángulo de 6 × 5 cuadrados (30) menos un triángulo de 4 × 3 : 2 = 6 cuadrados: 24 cuadrados. Cada cuadrado es 0,25 m²: 24 × 0,25 = 6 m². 37,5 − 6 = 31,5 m².',
            },
            {
                codigo: 'PM00LQ03', pagina: 195, tipo: 'huecos',
                enunciado: 'María quiere poner conjuntos de una mesa y cuatro sillas. Cada conjunto ocupa un círculo de 1,5 m de diámetro y debe estar al menos a 0,5 m de las paredes y a 0,5 m de los otros conjuntos.\n¿Cuántos conjuntos caben como máximo en la zona de mesas (sombreada)?',
                figuras: [F('heladeria-mesa')],
                campos: [{ despues: 'conjuntos', sol: [4] }],
                explica: 'La zona de mesas mide 8 × 10 cuadrados = 4 m × 5 m. Arriba, abajo y a la derecha hay pared (hay que dejar 0,5 m); a la izquierda da a la entrada, que no es pared. Dos conjuntos seguidos necesitan 1,5 + 0,5 + 1,5 = 3,5 m. A lo ancho quedan 4 − 0,5 = 3,5 m: caben 2. A lo largo quedan 5 − 0,5 − 0,5 = 4 m: caben 2. En total, 2 × 2 = 4 conjuntos.',
            },
        ],
    },
    {
        id: 'construccion-dados', titulo: 'Una construcción con dados', emoji: '🎲', color: '#0891b2', idea: 'Espacio y forma',
        intro: 'La fotografía muestra una construcción hecha con siete dados idénticos, con caras numeradas del 1 al 6. Vista desde arriba solo se ven 5 dados.',
        figuras: [F('construccion-dados')],
        items: [
            {
                codigo: 'PM937Q01', pagina: 211, tipo: 'huecos',
                enunciado: '¿Cuántos puntos se ven en total mirando la construcción desde arriba?',
                campos: [{ despues: 'puntos', sol: [17] }],
                explica: 'Desde arriba se ven las caras de arriba de 5 dados: el de la torre y los cuatro de abajo que no tienen nada encima. Se deducen sus puntos con las caras que se ven en la foto y la regla de que las caras opuestas suman 7. Sumándolos salen 17 puntos.',
            },
        ],
    },
    {
        id: 'puerta', titulo: 'Puerta giratoria', emoji: '🚪', color: '#9333ea', idea: 'Espacio y forma', pdf: PDF_NIVELES,
        intro: 'Una puerta giratoria tiene tres hojas que giran dentro de un espacio circular de 2 m (200 cm) de diámetro interior. Las tres hojas dividen el espacio en tres sectores iguales. El plano muestra las hojas en tres posiciones, vistas desde arriba.',
        figuras: [F('puerta')],
        items: [
            {
                codigo: 'PM995Q01', pagina: 11, tipo: 'huecos',
                enunciado: '¿Cuántos grados mide el ángulo formado por dos hojas de la puerta?',
                campos: [{ despues: '°', sol: [120] }],
                explica: 'Las tres hojas dividen la vuelta completa (360°) en tres partes iguales. 360 : 3 = 120°.',
            },
            {
                codigo: 'PM995Q02', pagina: 12, tipo: 'huecos',
                enunciado: 'Las dos aberturas de la puerta (la parte punteada) son del mismo tamaño. Si fueran demasiado anchas, el aire podría pasar libremente entre la entrada y la salida, como en el dibujo.\n¿Cuál es la longitud máxima del arco, en cm, que puede tener cada abertura para que el aire no pase nunca libremente?',
                figuras: [F('puerta-aire')],
                campos: [{ despues: 'cm', sol: [104.7, 104, 105, 104.72] }],
                explica: 'Longitud de la circunferencia: π × 200 ≈ 628,3 cm. Cada sector entre dos hojas ocupa un tercio: 209,4 cm. Para que una hoja tape siempre cada lado, cada abertura no puede superar la mitad de un sector, es decir, 1/6 de la circunferencia. 628,3 : 6 ≈ 104,7 cm. Es una de las preguntas más difíciles de PISA (nivel 6).',
            },
            {
                codigo: 'PM995Q03', pagina: 12, tipo: 'opcion',
                enunciado: 'La puerta da 4 vueltas completas por minuto. En cada uno de los tres sectores caben dos personas. ¿Cuántas personas como máximo pueden entrar en 30 minutos?',
                opciones: ['60', '180', '240', '720'], correcta: 'D',
                explica: 'En cada vuelta entran 3 sectores × 2 personas = 6 personas. En un minuto: 4 × 6 = 24. En 30 minutos: 30 × 24 = 720 personas.',
            },
        ],
    },
];

// ═══════════════════════ FUNCIONES Y GRÁFICAS ═══════════════════════
const FUNCIONES = [
    {
        id: 'carpintero', titulo: 'Carpintero', emoji: '🪵', color: '#a16207', idea: 'Espacio y forma',
        intro: 'Un carpintero tiene 32 metros de madera y quiere hacer una valla alrededor de un parterre. Está pensando en estos diseños.',
        figuras: [F('carpintero')],
        items: [
            {
                codigo: 'Carpintero P1', pagina: 223, tipo: 'vf', etiquetas: SI_NO,
                enunciado: '¿Se puede construir cada parterre con los 32 metros de madera?',
                filas: [{ texto: 'Diseño A', sol: true }, { texto: 'Diseño B', sol: false }, { texto: 'Diseño C', sol: true }, { texto: 'Diseño D', sol: true }],
                explica: 'D es un rectángulo de 10 × 6: perímetro 2 × 10 + 2 × 6 = 32 m. En A y C los escalones se pueden «enderezar»: los tramos horizontales suman 10 + 10 y los verticales 6 + 6, otra vez 32 m. B es un romboide: sus lados inclinados miden más de 6 m, así que necesita más de 32 m.',
            },
        ],
    },
    {
        id: 'crecer', titulo: 'Crecer', emoji: '📏', color: '#2563eb', idea: 'Cambio y relaciones',
        intro: 'La juventud se hace más alta. El gráfico muestra la estatura media de los chicos y las chicas de Holanda en 1998, según la edad.',
        figuras: [F('crecer')],
        items: [
            {
                codigo: 'Crecer P1', pagina: 226, tipo: 'huecos',
                enunciado: 'Desde 1980, la estatura media de las chicas de 20 años ha aumentado 2,3 cm, hasta 170,6 cm. ¿Cuál era la estatura media de las chicas de 20 años en 1980?',
                campos: [{ despues: 'cm', sol: [168.3] }],
                explica: 'Si ha aumentado 2,3 cm hasta 170,6 cm, antes medía 2,3 cm menos: 170,6 − 2,3 = 168,3 cm.',
            },
            {
                codigo: 'Crecer P3 (adaptada)', pagina: 227, tipo: 'huecos',
                enunciado: 'Según el gráfico, ¿en qué periodo de edad las chicas son, de media, más altas que los chicos de su misma edad?',
                campos: [{ antes: 'Desde los', despues: 'años', sol: [11] }, { antes: 'hasta los', despues: 'años', sol: [13] }],
                explica: 'Las chicas son más altas donde la línea de puntos (chicas) está por encima de la continua (chicos). Las líneas se cruzan cerca de los 11 años y otra vez cerca de los 13. Entre los 11 y los 13 años las chicas son más altas.',
            },
        ],
    },
    {
        id: 'columpio', titulo: 'El columpio', emoji: '🛝', color: '#16a34a', idea: 'Cambio y relaciones',
        intro: 'Mohammed está sentado en un columpio. Empieza a columpiarse e intenta llegar lo más alto posible.',
        items: [
            {
                codigo: 'Columpio P1', pagina: 233, tipo: 'opcion',
                enunciado: '¿Qué gráfico representa mejor la altura de sus pies sobre el suelo mientras se columpia?',
                opciones: [{ img: F('columpio-a') }, { img: F('columpio-b') }, { img: F('columpio-c') }, { img: F('columpio-d') }],
                correcta: 'A',
                explica: 'Al columpiarse, los pies suben y bajan una y otra vez: la gráfica tiene que ondular (C y D no lo hacen). Además, sus pies no parten de lo más alto, sino de la posición de reposo, y cada vez llega más alto. Por eso las ondas van creciendo, como en A. B tiene todas las ondas iguales desde el principio.',
            },
        ],
    },
    {
        id: 'deposito', titulo: 'El depósito de agua', emoji: '🚰', color: '#0284c7', idea: 'Cambio y relaciones',
        intro: 'Un depósito de agua tiene la forma y medidas del dibujo: un cono de 1,5 m de alto con un cilindro de 1,5 m encima (1 m de diámetro). Está vacío y se llena a razón de un litro por segundo.',
        figuras: [F('deposito')],
        items: [
            {
                codigo: 'Depósito P1', pagina: 236, tipo: 'opcion',
                enunciado: '¿Qué gráfico muestra la altura del agua en función del tiempo?',
                figuras: [F('deposito-graficos')],
                opciones: ['Gráfico A', 'Gráfico B', 'Gráfico C', 'Gráfico D', 'Gráfico E'], correcta: 'B',
                explica: 'Abajo el cono es estrecho: con poca agua la altura sube muy deprisa, y cada vez más despacio al ensancharse (curva que se va aplanando). En el cilindro el ancho es siempre el mismo: la altura sube a ritmo constante (tramo recto). Primero curva y luego recta: gráfico B.',
            },
        ],
    },
    {
        id: 'faro', titulo: 'El faro', emoji: '🗼', color: '#ca8a04', idea: 'Cambio y relaciones',
        intro: 'Los faros emiten destellos de luz siguiendo una secuencia regular, distinta para cada faro. El diagrama muestra la secuencia de un faro: los destellos de luz alternan con periodos de oscuridad.\nEl periodo es el tiempo que dura un ciclo completo antes de repetirse.',
        figuras: [F('faro')],
        items: [
            {
                codigo: 'Faro P1', pagina: 239, tipo: 'opcion',
                enunciado: '¿Cuánto dura el periodo de la secuencia de este faro?',
                opciones: ['2 segundos', '3 segundos', '5 segundos', '12 segundos'], correcta: 'C',
                explica: 'Se busca cuándo se repite el dibujo. De 0 a 5 s: oscuridad 2 s, luz 1 s, oscuridad 1 s, luz 1 s. De 5 a 10 s se repite exactamente igual. El periodo es de 5 segundos.',
            },
            {
                codigo: 'Faro P2', pagina: 240, tipo: 'opcion',
                enunciado: '¿Durante cuántos segundos emite luz este faro a lo largo de 1 minuto?',
                opciones: ['4', '12', '20', '24'], correcta: 'D',
                explica: 'En cada periodo de 5 s hay 2 s de luz. En 60 s caben 60 : 5 = 12 periodos. 12 × 2 = 24 segundos de luz.',
            },
        ],
    },
    {
        id: 'mejor-coche', titulo: 'El mejor coche', emoji: '🚗', color: '#dc2626', idea: 'Cambio y relaciones',
        intro: 'Una revista de coches puntúa cinco coches nuevos (3 = excelente, 2 = bueno, 1 = aceptable) y da el premio «Coche del Año» al de mayor puntuación total.',
        items: [
            {
                codigo: 'Mejor coche P1', pagina: 245, tipo: 'huecos', tabla: TABLA_COCHES,
                enunciado: 'La revista calcula la puntuación total con esta regla:\nPuntuación total = 3 × S + C + D + H\nCalcula la puntuación total del coche Ca.',
                campos: [{ antes: 'Puntuación de Ca:', sol: [15] }],
                explica: 'Ca tiene S = 3, C = 1, D = 2, H = 3. 3 × 3 + 1 + 2 + 3 = 9 + 6 = 15.',
            },
            {
                codigo: 'Mejor coche P2 (adaptada)', pagina: 245, tipo: 'opcion', tabla: TABLA_COCHES,
                enunciado: 'El fabricante de Ca cree que la regla no es justa. ¿Con cuál de estas reglas ganaría el coche Ca?',
                opciones: ['1 × S + 1 × C + 1 × D + 1 × H', '3 × S + 1 × C + 1 × D + 3 × H', '3 × S + 1 × C + 1 × D + 1 × H', '1 × S + 3 × C + 1 × D + 1 × H'],
                correcta: 'B',
                explica: 'Ca destaca en seguridad (S) y habitáculo (H): hay que darles más peso. Con la regla B: Ca = 9 + 1 + 2 + 9 = 21; M2 = 16; Sp = 19; N1 = 18; XK = 20. Gana Ca. Con A gana N1 o XK (10), con C gana XK (16) y con D gana N1 (16).',
            },
        ],
    },
    {
        id: 'focas', titulo: 'El sueño de las focas', emoji: '🦭', color: '#475569', idea: 'Cambio y relaciones',
        intro: 'Una foca tiene que respirar aunque duerma dentro del agua. Martín la observó durante una hora. Al principio estaba en la superficie tomando aire. Se sumergió hasta el fondo y empezó a dormir. Desde el fondo tardó 8 minutos en subir lentamente a la superficie, donde tomó aire otra vez. Tres minutos después estaba de nuevo en el fondo. El proceso era muy regular.',
        items: [
            {
                codigo: 'Focas P1', pagina: 248, tipo: 'opcion',
                enunciado: 'Al cabo de una hora, la foca estaba…',
                opciones: ['en el fondo', 'subiendo', 'tomando aire', 'bajando'], correcta: 'B',
                explica: 'Cada ciclo dura 3 min (respirar y bajar) + 8 min (subir) = 11 min. 60 = 5 × 11 + 5: después de 5 ciclos completos han pasado 55 min y vuelve a estar en la superficie. 5 minutos más tarde: 3 minutos para bajar y 2 minutos subiendo. Está subiendo.',
            },
        ],
    },
    {
        id: 'frenado', titulo: 'Frenado', emoji: '🛑', color: '#b91c1c', idea: 'Cambio y relaciones',
        intro: 'La distancia para detener un vehículo es la suma de la distancia recorrida durante el tiempo de reacción del conductor (hasta que empieza a frenar) y la distancia recorrida mientras frena.\nEl diagrama de caracol da la distancia teórica de parada en buenas condiciones según la velocidad (fuente: La Prévention Routière, Francia).',
        figuras: [F('frenado')],
        items: [
            {
                codigo: 'Frenado P1', pagina: 251, tipo: 'huecos',
                enunciado: 'A 110 km/h, ¿qué distancia recorre el vehículo durante el tiempo de reacción del conductor?',
                campos: [{ despues: 'm', sol: [22.9] }],
                explica: 'Se busca 110 en el círculo pequeño de velocidades. El círculo interior (distancia de reacción) marca 22,9 m.',
            },
            {
                codigo: 'Frenado P2', pagina: 251, tipo: 'huecos',
                enunciado: 'A 110 km/h, ¿qué distancia total recorre antes de detenerse?',
                campos: [{ despues: 'm', sol: [101] }],
                explica: 'En la línea de 110 km/h, el punto del círculo exterior (distancia total) marca 101 m.',
            },
            {
                codigo: 'Frenado P3', pagina: 251, tipo: 'huecos',
                enunciado: 'A 110 km/h, ¿cuánto tiempo hace falta para detenerlo del todo?',
                campos: [{ despues: 's', sol: [5.84] }],
                explica: 'Junto a la distancia total aparece en cursiva el tiempo total: 5,84 s.',
            },
            {
                codigo: 'Frenado P4', pagina: 251, tipo: 'huecos',
                enunciado: 'A 110 km/h, ¿qué distancia recorre mientras está frenando?',
                campos: [{ despues: 'm', sol: [78.1] }],
                explica: 'Distancia de frenado = distancia total − distancia de reacción. 101 − 22,9 = 78,1 m.',
            },
            {
                codigo: 'Frenado P5', pagina: 251, tipo: 'huecos',
                enunciado: 'Otro conductor, en buenas condiciones, recorre 70,7 m en total hasta detenerse. ¿A qué velocidad iba antes de empezar a frenar?',
                campos: [{ despues: 'km/h', sol: [90] }],
                explica: 'Se busca 70,7 m en el círculo exterior (distancia total) y se sigue la línea hasta el centro: corresponde a 90 km/h.',
            },
        ],
    },
    {
        id: 'latidos', titulo: 'Latidos del corazón', emoji: '❤️', color: '#e11d48', idea: 'Cambio y relaciones',
        intro: 'Por salud, al hacer deporte no conviene superar una determinada frecuencia cardiaca. Durante años se usó esta fórmula:\nFrecuencia máxima recomendada = 220 − edad\nInvestigaciones recientes la han cambiado por esta otra:\nFrecuencia máxima recomendada = 208 − (0,7 × edad)',
        items: [
            {
                codigo: 'Latidos P1', pagina: 257, tipo: 'huecos',
                enunciado: 'Un periódico dice que con la nueva fórmula la frecuencia máxima baja un poco para los jóvenes y sube un poco para los mayores. ¿A partir de qué edad la nueva fórmula da una frecuencia mayor?',
                campos: [{ antes: 'A partir de los', despues: 'años', sol: [40, 41] }],
                explica: 'Se igualan las dos fórmulas: 220 − e = 208 − 0,7e. 220 − 208 = e − 0,7e. 12 = 0,3e. e = 40. A los 40 años dan lo mismo; a partir de ahí la nueva da más.',
            },
            {
                codigo: 'Latidos P2 (adaptada)', pagina: 257, tipo: 'opcion',
                enunciado: 'El ejercicio es más eficaz cuando la frecuencia cardiaca llega al 80 % de la máxima recomendada (208 − 0,7 × edad). ¿Qué fórmula da esa frecuencia según la edad?',
                opciones: ['F = 0,8 × (220 − edad)', 'F = 208 − 0,8 × 0,7 × edad', 'F = 0,8 × (208 − 0,7 × edad)', 'F = 208 − 0,7 × (0,8 × edad)'],
                correcta: 'C',
                explica: 'El 80 % de algo es multiplicarlo todo por 0,8. Hay que multiplicar la frecuencia máxima completa: F = 0,8 × (208 − 0,7 × edad) = 166,4 − 0,56 × edad. B y D solo aplican el 0,8 a una parte. A usa la fórmula antigua.',
            },
        ],
    },
    {
        id: 'robos', titulo: 'Robos', emoji: '📺', color: '#334155', idea: 'Incertidumbre',
        intro: 'Un presentador de televisión mostró este gráfico y dijo: «El gráfico muestra que hay un enorme aumento del número de robos comparando 1998 con 1999».',
        figuras: [F('robos')],
        items: [
            {
                codigo: 'Robos P1 (adaptada)', pagina: 263, tipo: 'opcion',
                enunciado: '¿Es razonable lo que dice el presentador?',
                opciones: ['Sí: la barra de 1999 es más del doble de alta que la de 1998', 'No: solo hay unos 8 robos más sobre unos 508 (≈ 1,5 %), y el eje vertical no empieza en 0', 'Sí: cualquier aumento de robos es enorme', 'No: en 1999 hubo menos robos que en 1998'],
                correcta: 'B',
                explica: 'El eje vertical empieza en unos 500, no en 0: por eso la diferencia parece enorme. 1998 tiene unos 507-508 robos y 1999 unos 515-516: unos 8 robos más. 8 : 508 ≈ 0,016, un 1,6 % de aumento. No es un aumento enorme: el gráfico engaña.',
            },
        ],
    },
    {
        id: 'velocidad', titulo: 'Velocidad de un coche de carreras', emoji: '🏎️', color: '#ea580c', idea: 'Cambio y relaciones',
        intro: 'El gráfico muestra cómo varía la velocidad de un coche de carreras a lo largo de una pista llana de 3 km durante su segunda vuelta.',
        figuras: [F('coche-grafico')],
        items: [
            {
                codigo: 'Coche de carreras P1', pagina: 267, tipo: 'opcion',
                enunciado: '¿A qué distancia aproximada de la salida empieza el tramo recto más largo de la pista?',
                opciones: ['0,5 km', '1,5 km', '2,3 km', '2,6 km'], correcta: 'B',
                explica: 'En las rectas el coche va a la velocidad máxima: la gráfica es horizontal y alta. El tramo horizontal más largo empieza hacia el km 1,5 y llega casi al 2,4.',
            },
            {
                codigo: 'Coche de carreras P2', pagina: 267, tipo: 'opcion',
                enunciado: '¿Dónde alcanzó el coche la velocidad más baja en la segunda vuelta?',
                opciones: ['En la línea de salida', 'Hacia el km 0,8', 'Hacia el km 1,3', 'En el punto medio de la pista'], correcta: 'C',
                explica: 'El punto más bajo de la gráfica (unos 70 km/h) está hacia el km 1,3.',
            },
            {
                codigo: 'Coche de carreras P3', pagina: 268, tipo: 'opcion',
                enunciado: '¿Qué se puede decir de la velocidad del coche entre el km 2,6 y el 2,8?',
                opciones: ['Permanece constante', 'Aumenta', 'Disminuye', 'No se puede saber con este gráfico'], correcta: 'B',
                explica: 'Entre 2,6 y 2,8 km la gráfica sube después del último valle (curva): el coche acelera.',
            },
            {
                codigo: 'Coche de carreras P4', pagina: 268, tipo: 'opcion',
                enunciado: '¿En cuál de estas pistas (S = línea de salida) se condujo el coche para producir el gráfico de velocidad?',
                figuras: [F('coche-pistas')],
                opciones: ['Pista A', 'Pista B', 'Pista C', 'Pista D', 'Pista E'], correcta: 'B',
                explica: 'En el gráfico hay tres bajadas de velocidad: la pista tiene que tener tres curvas (A y E tienen más). El coche empieza a toda velocidad, así que la salida S tiene que estar en una recta. Además, la segunda curva es la más cerrada (el valle más profundo) y después viene la recta más larga. Todo eso solo se cumple en la pista B.',
            },
        ],
    },
];

// ═══════════════════════ ESTADÍSTICA Y PROBABILIDAD ═══════════════════════
const ESTADISTICA = [
    {
        id: 'basura', titulo: 'Basura', emoji: '🗑️', color: '#65a30d', idea: 'Incertidumbre',
        intro: 'Para un trabajo sobre el medio ambiente, unos estudiantes han buscado cuánto tarda en descomponerse la basura que tiramos.',
        items: [
            {
                codigo: 'Basura P1 (adaptada)', pagina: 277, tipo: 'opcion', tabla: TABLA_BASURA,
                enunciado: 'Un estudiante quiere representar los datos en un diagrama de barras. ¿Por qué no es adecuado?',
                opciones: ['Porque los tiempos son muy distintos (de días a más de 100 años) y varios son intervalos o datos imprecisos', 'Porque hay más de cinco tipos de basura', 'Porque los diagramas de barras solo sirven para porcentajes', 'Porque los datos no están ordenados de menor a mayor'],
                correcta: 'A',
                explica: 'Las barras necesitan un valor concreto y una escala común. Aquí unos datos son intervalos (1-3 años), otros imprecisos («unos pocos días», «más de 100 años») y van de días a siglos: las barras pequeñas no se verían. El número de categorías o el orden no son el problema.',
            },
        ],
    },
    {
        id: 'estatura', titulo: 'Estatura de los alumnos', emoji: '📏', color: '#2563eb', idea: 'Incertidumbre',
        intro: 'Un día se mide la estatura de todos los alumnos de una clase. La media de los chicos es 160 cm y la de las chicas, 150 cm. Elena es la más alta (180 cm) y Pedro el más bajo (130 cm).\nDos estudiantes faltaron ese día. Al día siguiente se les midió y se volvieron a calcular las medias: sorprendentemente, la media de las chicas y la de los chicos no cambiaron.',
        items: [
            {
                codigo: 'Estatura P1', pagina: 280, tipo: 'vf', etiquetas: SI_NO,
                enunciado: '¿Se puede deducir cada conclusión?',
                filas: [
                    { texto: 'Los dos estudiantes son chicas.', sol: false },
                    { texto: 'Uno es chico y la otra es chica.', sol: false },
                    { texto: 'Los dos estudiantes tienen la misma estatura.', sol: false },
                    { texto: 'La estatura media de todos los estudiantes no cambió.', sol: false },
                    { texto: 'Pedro sigue siendo el más bajo.', sol: false },
                ],
                explica: 'Que no cambien las medias solo indica que, si hay chicas nuevas, su media es 150 cm, y si hay chicos nuevos, su media es 160 cm. Pueden ser dos chicas, dos chicos o una chica y un chico: no se puede saber (1.ª y 2.ª: no). Dos chicas de 140 y 160 cm mantienen la media de 150: no tienen por qué medir lo mismo (3.ª: no). Al añadir más chicas que chicos (o al revés) la media de toda la clase cambia (4.ª: no). Dos chicas de 125 y 175 cm mantienen la media, y entonces Pedro (130 cm) ya no es el más bajo (5.ª: no).',
            },
        ],
    },
    {
        id: 'examen', titulo: 'Examen de Ciencias', emoji: '🧪', color: '#7c3aed', idea: 'Incertidumbre',
        intro: 'La profesora de Ciencias de Irene pone exámenes que se puntúan de 0 a 100. Irene tiene una media de 60 puntos en los cuatro primeros exámenes. En el quinto ha sacado 80.',
        items: [
            {
                codigo: 'Examen de Ciencias P1', pagina: 282, tipo: 'huecos',
                enunciado: '¿Cuál es la media de Irene después de los cinco exámenes?',
                campos: [{ antes: 'Media:', sol: [64] }],
                explica: 'Una media de 60 en 4 exámenes son 4 × 60 = 240 puntos en total. Con el quinto: 240 + 80 = 320 puntos. Media: 320 : 5 = 64. (No es (60 + 80) : 2 = 70: el 60 «pesa» por cuatro exámenes.)',
            },
        ],
    },
    {
        id: 'exportaciones', titulo: 'Exportaciones', emoji: '🚢', color: '#0369a1', idea: 'Incertidumbre',
        intro: 'Los diagramas muestran las exportaciones de Zedlandia, un país cuya moneda es el zed: el total anual de 1996 a 2000 (en millones de zeds) y cómo se repartieron en el año 2000.',
        figuras: [F('exportaciones')],
        items: [
            {
                codigo: 'Exportaciones P1', pagina: 284, tipo: 'huecos',
                enunciado: '¿Cuál fue el valor total de las exportaciones de Zedlandia en 1998, en millones de zeds?',
                campos: [{ despues: 'millones de zeds', sol: [27.1] }],
                explica: 'En el diagrama de barras, la barra de 1998 marca 27,1.',
            },
            {
                codigo: 'Exportaciones P2', pagina: 284, tipo: 'opcion',
                enunciado: '¿Cuál fue el valor de las exportaciones de zumo de fruta en el año 2000?',
                opciones: ['1,8 millones de zeds', '2,3 millones de zeds', '2,4 millones de zeds', '3,4 millones de zeds', '3,8 millones de zeds'], correcta: 'E',
                explica: 'Hay que combinar los dos diagramas. Total de 2000: 42,6 millones. El zumo de fruta es el 9 % del sector circular. 9 % de 42,6 = 0,09 × 42,6 ≈ 3,8 millones de zeds.',
            },
        ],
    },
    {
        id: 'caramelos', titulo: 'Caramelos de colores', emoji: '🍬', color: '#db2777', idea: 'Incertidumbre',
        intro: 'La madre de Roberto le deja coger un caramelo de una bolsa sin mirar. El gráfico muestra cuántos caramelos de cada color hay en la bolsa.',
        figuras: [F('caramelos')],
        items: [
            {
                codigo: 'Caramelos P1', pagina: 297, tipo: 'opcion',
                enunciado: '¿Cuál es la probabilidad de que Roberto saque un caramelo rojo?',
                opciones: ['10 %', '20 %', '25 %', '50 %'], correcta: 'B',
                explica: 'Total de caramelos: 6 + 5 + 3 + 3 + 2 + 4 + 2 + 5 = 30. Rojos: 6. Probabilidad: 6 / 30 = 1 / 5 = 0,2, es decir, el 20 %.',
            },
        ],
    },
    {
        id: 'feria', titulo: 'Feria', emoji: '🎡', color: '#ea580c', idea: 'Incertidumbre',
        intro: 'En un juego de feria primero se gira una ruleta. Si se para en un número par, el jugador puede sacar una canica de una bolsa. Los dibujos muestran la ruleta y las canicas de la bolsa.',
        figuras: [F('feria')],
        items: [
            {
                codigo: 'Feria P1', pagina: 299, tipo: 'opcion',
                enunciado: 'Si se saca una canica negra se gana un premio. Daniela juega una vez. ¿Cómo de probable es que gane un premio?',
                opciones: ['Es imposible', 'No es muy probable', 'Tiene aproximadamente un 50 % de probabilidad', 'Es muy probable', 'Es seguro'], correcta: 'B',
                explica: 'Ruleta: 5 de los 6 sectores son pares (2, 4, 6, 8, 10): es muy probable poder sacar canica. Pero en la bolsa solo hay 4 canicas negras de unas 16: 1 de cada 4. Probabilidad total ≈ 5/6 × 1/4 ≈ 0,21. Unas 2 de cada 10 veces: no es muy probable.',
            },
        ],
    },
    {
        id: 'monopatin', titulo: 'Monopatín', emoji: '🛹', color: '#0f766e', idea: 'Incertidumbre',
        intro: 'Marcos entra en la tienda PATINADORES. Puede comprar un monopatín completo o montarlo él comprando una tabla, un juego de 4 ruedas, un juego de 2 ejes y un juego de piezas de montaje. Precios (en zeds):\n• Monopatín completo: 82 o 84\n• Tabla: 40, 60 o 65\n• Juego de 4 ruedas: 14 o 36\n• Juego de 2 ejes: 16\n• Piezas de montaje (cojinetes, gomas, tornillos y tuercas): 10 o 20',
        items: [
            {
                codigo: 'Monopatín P1', pagina: 301, tipo: 'huecos',
                enunciado: 'Marcos quiere montar su propio monopatín. ¿Cuál es el precio máximo y el precio mínimo de un monopatín montado por uno mismo en esta tienda?',
                campos: [{ antes: 'Precio máximo:', despues: 'zeds', sol: [137] }, { antes: 'Precio mínimo:', despues: 'zeds', sol: [80] }],
                explica: 'Máximo: lo más caro de cada componente: 65 + 36 + 16 + 20 = 137 zeds. Mínimo: lo más barato: 40 + 14 + 16 + 10 = 80 zeds.',
            },
            {
                codigo: 'Monopatín P2', pagina: 302, tipo: 'opcion',
                enunciado: 'Hay tres tablas, dos juegos de ruedas, un solo juego de ejes y dos juegos de piezas de montaje. ¿Cuántos monopatines distintos puede montar Marcos?',
                opciones: ['6', '8', '10', '12'], correcta: 'D',
                explica: 'Por el principio de multiplicación: 3 tablas × 2 ruedas × 1 ejes × 2 piezas = 12 monopatines distintos.',
            },
            {
                codigo: 'Monopatín P3', pagina: 302, tipo: 'huecos',
                enunciado: 'Marcos tiene 120 zeds y quiere el monopatín más caro que pueda pagar. ¿Cuánto gastará en cada componente?',
                campos: [{ antes: 'Tabla:', despues: 'zeds', sol: [65] }, { antes: 'Ruedas:', despues: 'zeds', sol: [14] }, { antes: 'Ejes:', despues: 'zeds', sol: [16] }, { antes: 'Piezas de montaje:', despues: 'zeds', sol: [20] }],
                explica: 'Lo más caro (137) se pasa de 120. Con las ruedas caras (36) y los ejes (16) ya van 52: la tabla y las piezas tendrían que costar 68 como mucho (60 + 10 = 70 no cabe; 40 + 20 = 60 da 112). Con las ruedas baratas (14) y los ejes (16) van 30: caben la tabla de 65 y las piezas de 20, total 115. 115 es lo más caro posible sin pasar de 120: 65, 14, 16 y 20.',
            },
        ],
    },
    {
        id: 'respaldo', titulo: 'Respaldo al presidente', emoji: '🗳️', color: '#1e3a8a', idea: 'Incertidumbre',
        intro: 'En Zedlandia, cuatro periódicos hicieron sondeos para saber el apoyo al presidente en las próximas elecciones:\n• Periódico 1: 36,5 % (6 de enero, 500 votantes elegidos al azar)\n• Periódico 2: 41,0 % (20 de enero, 500 votantes elegidos al azar)\n• Periódico 3: 39,0 % (20 de enero, 1.000 votantes elegidos al azar)\n• Periódico 4: 44,5 % (20 de enero, 1.000 lectores que llamaron por teléfono para votar)',
        items: [
            {
                codigo: 'Respaldo al presidente P1 (adaptada)', pagina: 307, tipo: 'opcion',
                enunciado: 'Si las elecciones fueran el 25 de enero, ¿qué sondeo daría la mejor predicción?',
                opciones: ['El del periódico 1', 'El del periódico 2', 'El del periódico 3', 'El del periódico 4'], correcta: 'C',
                explica: 'Se buscan tres cosas: que sea reciente, que la muestra sea grande y que se elija al azar. El 1 es antiguo (6 de enero). El 2 es reciente pero con menos personas. El 4 no es al azar: solo vota quien llama, que no representa a todos. El 3 cumple las tres condiciones.',
            },
        ],
    },
    {
        id: 'seleccion', titulo: 'Selección', emoji: '🍕', color: '#b45309', idea: 'Incertidumbre',
        intro: 'En una pizzería, la pizza básica lleva queso y tomate. Puedes añadir ingredientes extra eligiendo entre cuatro: aceitunas, jamón, champiñones y salami.',
        items: [
            {
                codigo: 'Selección P1', pagina: 310, tipo: 'huecos',
                enunciado: 'Jaime quiere una pizza con dos ingredientes extra diferentes. ¿Cuántas combinaciones distintas puede elegir?',
                campos: [{ despues: 'combinaciones', sol: [6] }],
                explica: 'Se escriben todas sin repetir (el orden no importa): aceitunas-jamón, aceitunas-champiñones, aceitunas-salami, jamón-champiñones, jamón-salami, champiñones-salami. Son 6 (4 × 3 : 2 = 6).',
            },
        ],
    },
    {
        id: 'terremoto', titulo: 'Terremoto', emoji: '🌋', color: '#78350f', idea: 'Incertidumbre',
        intro: 'En un documental sobre terremotos, un geólogo afirmó: «En los próximos veinte años, la posibilidad de que haya un terremoto en la ciudad de Zed es de dos sobre tres».',
        items: [
            {
                codigo: 'Terremoto P1', pagina: 312, tipo: 'opcion',
                enunciado: '¿Qué opción refleja mejor lo que quiere decir el geólogo?',
                opciones: ['2/3 × 20 = 13,3, así que habrá un terremoto dentro de 13 o 14 años', '2/3 es más que 1/2, así que seguro que habrá un terremoto en los próximos 20 años', 'La probabilidad de que haya un terremoto en los próximos 20 años es mayor que la de que no lo haya', 'No se puede decir nada, porque nadie puede saber cuándo habrá un terremoto'],
                correcta: 'C',
                explica: 'Una probabilidad de 2/3 no da una fecha (A) ni da seguridad (B): solo dice cómo de probable es. La probabilidad de que no haya terremoto es 1 − 2/3 = 1/3, menor que 2/3. Por eso es más probable que haya terremoto que que no lo haya.',
            },
        ],
    },
    {
        id: 'defectuosos', titulo: 'Reproductores defectuosos', emoji: '📼', color: '#475569', idea: 'Incertidumbre',
        intro: 'La empresa Electrix fabrica reproductores de vídeo y de audio. Al final de cada día se prueban y los defectuosos se envían a reparar.\n• Vídeo: se fabrican de media 2.000 al día; el 5 % son defectuosos.\n• Audio: se fabrican de media 6.000 al día; el 3 % son defectuosos.',
        items: [
            {
                codigo: 'PM00EQ01', pagina: 319, tipo: 'vf', etiquetas: SI_NO,
                enunciado: '¿Es correcta cada afirmación sobre la producción diaria de Electrix?',
                filas: [
                    { texto: 'Un tercio de los reproductores fabricados al día son de vídeo.', sol: false },
                    { texto: 'En cada lote de 100 reproductores de vídeo habrá exactamente 5 defectuosos.', sol: false },
                    { texto: 'Si se elige al azar un reproductor de audio, la probabilidad de que haya que repararlo es 0,03.', sol: true },
                ],
                explica: 'Se fabrican 2.000 + 6.000 = 8.000: los de vídeo son 2.000/8.000 = 1/4, no 1/3 (no). El 5 % es una media: un lote concreto puede tener más o menos (no). El 3 % de los de audio son defectuosos: probabilidad 3/100 = 0,03 (sí).',
            },
            {
                codigo: 'PM00EQ02 (adaptada)', pagina: 320, tipo: 'huecos',
                enunciado: 'Alguien afirma: «De media, se envían a reparar más reproductores de vídeo al día que de audio». Compruébalo.',
                campos: [
                    { antes: 'Vídeos defectuosos al día:', sol: [100] },
                    { antes: 'Audios defectuosos al día:', sol: [180] },
                    { antes: '¿Es correcta la afirmación?', opciones: SI_NO, sol: ['No'] },
                ],
                explica: 'Vídeo: 5 % de 2.000 = 0,05 × 2.000 = 100. Audio: 3 % de 6.000 = 0,03 × 6.000 = 180. Se reparan más de audio: la afirmación es falsa. El porcentaje de vídeo es mayor, pero se fabrican muchos menos.',
            },
            {
                codigo: 'PM00EQ03 (adaptada)', pagina: 320, tipo: 'huecos',
                enunciado: 'La empresa Tronics fabrica al día 7.000 reproductores de vídeo (4 % defectuosos) y 1.000 de audio (2 % defectuosos). ¿Qué empresa tiene el porcentaje total de defectuosos más bajo?',
                campos: [
                    { antes: 'Electrix: porcentaje total de defectuosos', despues: '%', sol: [3.5] },
                    { antes: 'Tronics: porcentaje total de defectuosos', despues: '%', sol: [3.75] },
                    { antes: 'El más bajo es', opciones: ['Electrix', 'Tronics'], sol: ['Electrix'] },
                ],
                explica: 'Electrix: 100 + 180 = 280 defectuosos de 8.000. 280 : 8.000 = 0,035, un 3,5 %. Tronics: 4 % de 7.000 = 280 y 2 % de 1.000 = 20, en total 300 de 8.000. 300 : 8.000 = 0,0375, un 3,75 %. Electrix tiene el porcentaje más bajo, aunque Tronics tenga porcentajes menores en cada tipo.',
            },
        ],
    },
    {
        id: 'exitos', titulo: 'Lista de éxitos', emoji: '💿', color: '#9333ea', idea: 'Incertidumbre',
        intro: 'Los CD de los grupos BTA Bailar y Caballos Desbocaos salieron a la venta en enero. En febrero salieron los de Amor de Nadie y Los Metalgaites. El gráfico muestra las ventas de CD de estos grupos de enero a junio.',
        figuras: [F('exitos')],
        items: [
            {
                codigo: 'PM918Q01', pagina: 326, tipo: 'opcion',
                enunciado: '¿Cuántos CD vendió el grupo Los Metalgaites en abril?',
                opciones: ['250', '500', '1.000', '1.270'], correcta: 'B',
                explica: 'Se busca la barra de Los Metalgaites (gris claro) en el grupo de abril y se lee su altura en el eje vertical: llega a la línea de 500.',
            },
            {
                codigo: 'PM918Q02', pagina: 327, tipo: 'opcion',
                enunciado: '¿En qué mes vendió por primera vez el grupo Amor de Nadie más CD que el grupo Caballos Desbocaos?',
                opciones: ['En ningún mes', 'En marzo', 'En abril', 'En mayo'], correcta: 'C',
                explica: 'Se compara mes a mes la barra negra (Amor de Nadie) con la gris oscura (Caballos Desbocaos). En febrero y marzo la gris oscura es más alta. En abril la negra la supera por primera vez.',
            },
            {
                codigo: 'PM918Q05', pagina: 327, tipo: 'opcion',
                enunciado: 'Las ventas de Caballos Desbocaos bajaron de febrero a junio. Si sigue la misma tendencia, ¿cuántos CD venderán en julio?',
                opciones: ['70 CD', '370 CD', '670 CD', '1.340 CD'], correcta: 'B',
                explica: 'Las barras de Caballos Desbocaos (gris oscuro) bajan cada mes unos 300 CD: unos 1.900 en febrero, 1.550 en marzo, 1.250 en abril, 950 en mayo y 650 en junio. Si en julio bajan otros 300: 650 − 300 ≈ 350. La opción más cercana es 370 CD.',
            },
        ],
    },
    {
        id: 'tv', titulo: 'Televisión por cable', emoji: '📡', color: '#0891b2', idea: 'Incertidumbre',
        intro: 'La tabla muestra los hogares con televisión en cinco países, el porcentaje que suponen sobre todos los hogares y el porcentaje de hogares con TV abonados al cable (fuente: UIT, 2004-2006).',
        items: [
            {
                codigo: 'PM978Q01', pagina: 331, tipo: 'opcion', tabla: TABLA_TV,
                enunciado: 'En Suiza el 85,8 % de todos los hogares tiene televisión. ¿Cuál es el cálculo más aproximado del número total de hogares de Suiza?',
                opciones: ['2,4 millones', '2,9 millones', '3,3 millones', '3,8 millones'], correcta: 'C',
                explica: 'Los 2,8 millones de hogares con TV son el 85,8 % del total. Total = 2,8 : 0,858 ≈ 3,26 millones, unos 3,3 millones. (2,4 sería calcular el 85,8 % de 2,8, al revés.)',
            },
        ],
    },
];

const base = (id, edicion, partes) => ({
    id, materia: 'mates', curso: '4.º ESO · PISA', titulo: 'Estímulos PISA liberados', edicion,
    subtitulo: SUBTITULO, pdf: PDF_MATES, credito: CREDITO, partes: numerar(partes),
});

export const DIAG_PISA_ARITMETICA = base('pisa_aritmetica', 'Aritmética y álgebra', ARITMETICA);
export const DIAG_PISA_GEOMETRIA = base('pisa_geometria', 'Geometría', GEOMETRIA);
export const DIAG_PISA_FUNCIONES = base('pisa_funciones', 'Funciones y gráficas', FUNCIONES);
export const DIAG_PISA_ESTADISTICA = base('pisa_estadistica', 'Estadística y probabilidad', ESTADISTICA);
