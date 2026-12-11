// Temas de «Misterios y pasatiempos»: dibujos, palabras, frases y escenarios
// de los casos. Las palabras van en mayúsculas y sin tildes (sopa, mensaje).

export const TEMAS = {
    navidad: {
        nom: '🎄 Navidad',
        dibujos: ['estrella', 'arbol', 'regalo', 'campana', 'bola', 'calcetin', 'vela', 'gorro', 'baston', 'galleta', 'muneco', 'copo'],
        palabras: ['ESTRELLA', 'REGALO', 'CAMPANA', 'TURRON', 'BELEN', 'VELA', 'NIEVE', 'ARBOL', 'BOLA', 'RENO', 'GALLETA', 'ADORNO',
            'FAMILIA', 'ABRAZO', 'LUCES', 'VILLANCICO', 'POLVORON', 'MAZAPAN', 'CALCETIN', 'TRINEO', 'CORONA', 'BUFANDA', 'CARTA', 'PASTOR'],
        frases: [['PAZ', 'LUZ', 'BOLA', 'VELA', 'RENO', 'BELEN', 'NIEVE'],
            ['FELIZ NAVIDAD', 'UN REGALO PARA TI', 'LA ESTRELLA BRILLA', 'CANTA UN VILLANCICO'],
            ['EL MEJOR REGALO ES UN ABRAZO', 'LA NIEVE CUBRE EL PUEBLO', 'COMPARTIR ES LA MEJOR TRADICION', 'ESCRIBE TU CARTA CON CARIÑO']],
        laberinto: { de: 'regalo', a: 'arbol', texto: 'Lleva el regalo hasta el árbol sin atravesar las paredes.' },
        orden: { lugar: 'ESCAPARATE DE LA TIENDA', titulo: 'Los adornos revueltos', texto: 'Alguien ha movido los adornos del escaparate. Las pistas dicen cómo estaban colocados de izquierda a derecha.' },
        relaciona: { lugar: 'FIESTA DE CLASE', titulo: 'El amigo invisible', texto: 'Cada niño ha elegido un regalo distinto para el amigo invisible.', verbo: 'ha elegido' },
        casos: [
            { lugar: 'TALLER DE REGALOS', titulo: 'El paquete sin etiqueta', texto: 'Hay un paquete sin nombre en el taller. La lista de cajas te ayudará a encontrarlo.', fila: 'Caja', obj: 'Regalo', trama: 'Papel', color: 'Lazo' },
            { lugar: 'NOCHEBUENA EN CASA', titulo: 'El adorno de la abuela', texto: 'La abuela busca su adorno favorito entre varias cajas del trastero.', fila: 'Caja', obj: 'Adorno', trama: 'Dibujo', color: 'Cinta' },
        ],
    },
    invierno: {
        nom: '❄️ Invierno',
        dibujos: ['copo', 'muneco', 'manopla', 'gorroLana', 'taza', 'pino', 'nube', 'bota', 'bufanda', 'paraguas'],
        palabras: ['NIEVE', 'FRIO', 'BUFANDA', 'GUANTE', 'GORRO', 'ABRIGO', 'BOTA', 'NUBE', 'LLUVIA', 'HIELO', 'TRINEO', 'CHOCOLATE',
            'MANTA', 'ESQUI', 'PINO', 'VIENTO', 'CHIMENEA', 'ESCARCHA', 'PARAGUAS', 'INVIERNO', 'COPO', 'TAZA'],
        frases: [['FRIO', 'NUBE', 'PINO', 'BOTA', 'COPO', 'MANTA'],
            ['HACE MUCHO FRIO', 'PONTE LA BUFANDA', 'CAE LA NIEVE', 'UNA TAZA CALIENTE'],
            ['EL MUÑECO DE NIEVE TIENE FRIO', 'ABRIGATE ANTES DE SALIR AL PATIO', 'LAS NUBES TRAEN LLUVIA Y NIEVE']],
        laberinto: { de: 'muneco', a: 'gorroLana', texto: 'Ayuda al muñeco de nieve a encontrar su gorro sin atravesar las paredes.' },
        orden: { lugar: 'EL TENDEDERO', titulo: 'La ropa de abrigo', texto: 'El viento ha descolgado la ropa. Las pistas dicen cómo estaba tendida de izquierda a derecha.' },
        relaciona: { lugar: 'EXCURSIÓN A LA NIEVE', titulo: 'Las mochilas mezcladas', texto: 'Cada niño lleva una prenda distinta en su mochila.', verbo: 'lleva' },
        casos: [
            { lugar: 'REFUGIO DE MONTAÑA', titulo: 'La prenda olvidada', texto: 'Al volver de la excursión, alguien se ha dejado una prenda. El inventario del refugio dará con ella.', fila: 'Percha', obj: 'Prenda', trama: 'Dibujo', color: 'Color' },
            { lugar: 'BOSQUE NEVADO', titulo: 'El objeto del camino', texto: 'El grupo encuentra algo en el sendero. Usa la lista de objetos perdidos para saber qué es.', fila: 'Ficha', obj: 'Objeto', trama: 'Dibujo', color: 'Color' },
        ],
    },
    animales: {
        nom: '🐾 Animales',
        dibujos: ['gato', 'pez', 'pajaro', 'caracol', 'mariposa', 'tortuga', 'buho', 'conejo', 'abeja'],
        palabras: ['GATO', 'PERRO', 'PEZ', 'PAJARO', 'CARACOL', 'MARIPOSA', 'TORTUGA', 'BUHO', 'CONEJO', 'ABEJA', 'LEON', 'OVEJA',
            'CABALLO', 'VACA', 'RANA', 'PATO', 'ARDILLA', 'JIRAFA', 'DELFIN', 'HORMIGA', 'LOBO', 'ZORRO'],
        frases: [['GATO', 'PATO', 'RANA', 'LOBO', 'VACA', 'PEZ'],
            ['EL GATO DUERME', 'LA ABEJA VUELA', 'MI CONEJO SALTA', 'EL PEZ NADA'],
            ['LA TORTUGA GANA SIN CORRER', 'EL BUHO VIGILA EL BOSQUE DE NOCHE', 'LAS ABEJAS HACEN MIEL EN EQUIPO']],
        laberinto: { de: 'conejo', a: 'caracol', texto: 'Ayuda al conejo a llegar hasta su amigo el caracol sin atravesar las paredes.' },
        orden: { lugar: 'LA GRAN CARRERA', titulo: 'La meta del bosque', texto: 'Los animales han terminado la carrera, pero el marcador se ha borrado. Las pistas dicen en qué puesto llegó cada uno.' },
        relaciona: { lugar: 'LA GRANJA ESCUELA', titulo: 'Cada uno con su animal', texto: 'Cada niño cuida de un animal distinto en la granja escuela.', verbo: 'cuida a' },
        casos: [
            { lugar: 'REFUGIO DE ANIMALES', titulo: 'El animal escapista', texto: 'Un animal se ha escapado de su caseta. El registro del refugio tiene la clave.', fila: 'Caseta', obj: 'Animal', trama: 'Manta', color: 'Collar' },
            { lugar: 'TIENDA DE MASCOTAS', titulo: 'La mascota sin ficha', texto: 'Ha llegado una mascota y nadie sabe cuál es su ficha. Revisa la lista con cuidado.', fila: 'Ficha', obj: 'Animal', trama: 'Cojín', color: 'Lazo' },
        ],
    },
    cole: {
        nom: '🏫 El cole',
        dibujos: ['lapiz', 'libro', 'mochila', 'manzana', 'reloj', 'goma', 'regla', 'balon', 'globo'],
        palabras: ['LAPIZ', 'LIBRO', 'MOCHILA', 'GOMA', 'REGLA', 'PATIO', 'RECREO', 'PIZARRA', 'TIZA', 'MESA', 'SILLA', 'CUADERNO',
            'ESTUCHE', 'TIJERAS', 'MAPA', 'RELOJ', 'BALON', 'CLASE', 'AMIGOS', 'LEER', 'MAESTRA', 'PINCEL'],
        frases: [['LIBRO', 'MESA', 'TIZA', 'GOMA', 'MAPA', 'LEER'],
            ['VAMOS AL RECREO', 'ME GUSTA LEER', 'SACA EL ESTUCHE', 'HOY HAY EXCURSION'],
            ['LEER TE LLEVA A MIL LUGARES', 'EN EQUIPO TODO SALE MEJOR', 'EL ERROR TAMBIEN ENSEÑA']],
        laberinto: { de: 'lapiz', a: 'libro', texto: 'Lleva el lápiz hasta el libro sin atravesar las paredes.' },
        orden: { lugar: 'LA ESTANTERÍA DE CLASE', titulo: 'La estantería desordenada', texto: 'Alguien ha cambiado de sitio los objetos de la estantería. Las pistas dicen cómo estaban de izquierda a derecha.' },
        relaciona: { lugar: 'LA CLASE', titulo: 'Los encargados', texto: 'Cada niño se encarga de traer un objeto distinto para la clase.', verbo: 'trae' },
        casos: [
            { lugar: 'OBJETOS PERDIDOS', titulo: 'La caja de objetos perdidos', texto: 'En conserjería hay muchas cosas olvidadas. Una es la que busca tu compañero.', fila: 'Bolsa', obj: 'Objeto', trama: 'Forro', color: 'Etiqueta' },
            { lugar: 'LA BIBLIOTECA', titulo: 'El préstamo misterioso', texto: 'Falta algo en la biblioteca. La lista de préstamos te dirá qué es.', fila: 'Ficha', obj: 'Objeto', trama: 'Dibujo', color: 'Color' },
        ],
    },
};

export const TEMAS_LISTA = Object.entries(TEMAS).map(([k, v]) => [k, v.nom]);

export const NOMBRES = ['Lola', 'Teo', 'Marta', 'Bruno', 'Noa', 'Dani', 'Irene', 'Pau', 'Sofía', 'Gael', 'Alba', 'Rubén', 'Vera', 'Iván', 'Carla', 'Joel'];

export const COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'naranja', 'morado'];

// Intruso de 5.º-6.º: categorías de palabras
export const CATEGORIAS_PALABRAS = [
    { nom: 'frutas', p: ['manzana', 'pera', 'plátano', 'uva', 'fresa', 'naranja', 'melón', 'kiwi'] },
    { nom: 'animales', p: ['gato', 'perro', 'caballo', 'oveja', 'conejo', 'pato', 'lobo', 'zorro'] },
    { nom: 'prendas de ropa', p: ['bufanda', 'guante', 'abrigo', 'gorro', 'calcetín', 'jersey', 'falda', 'camisa'] },
    { nom: 'instrumentos musicales', p: ['tambor', 'flauta', 'guitarra', 'piano', 'violín', 'pandereta', 'trompeta', 'arpa'] },
    { nom: 'dulces', p: ['turrón', 'mazapán', 'polvorón', 'bombón', 'galleta', 'roscón', 'churro', 'flan'] },
    { nom: 'medios de transporte', p: ['tren', 'barco', 'avión', 'coche', 'bicicleta', 'autobús', 'moto', 'metro'] },
    { nom: 'planetas', p: ['Mercurio', 'Venus', 'Tierra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'] },
    { nom: 'colores', p: ['rojo', 'azul', 'verde', 'amarillo', 'naranja', 'morado', 'rosa', 'gris'] },
];
