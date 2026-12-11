// ═══════════════════════════════════════════════════════════════════
//  ACERTIJOS Y PROBLEMAS DE INGENIO para las salas de juego del escape room
//  Cada uno: { id, tema: 'NAVIDAD' | 'HALLOWEEN' | 'AMBOS', es: {titulo, texto, pista}, en: {…}, respuestas: { es: [..], en: [..] } }
//  Las respuestas se comparan sin mayúsculas, tildes, espacios ni signos (normalizar de bancoEscape).
// ═══════════════════════════════════════════════════════════════════

export const ACERTIJOS = [
    {
        id: 'ELFOS', tema: 'NAVIDAD',
        es: { titulo: 'Los elfos empaquetadores', texto: 'Un elfo envuelve 6 regalos en 3 minutos.\n¿Cuántos regalos envuelven 4 elfos en 9 minutos?', pista: 'Primero calculad cuántos regalos envuelve un elfo en 9 minutos.' },
        en: { titulo: 'The wrapping elves', texto: 'One elf wraps 6 presents in 3 minutes.\nHow many presents do 4 elves wrap in 9 minutes?', pista: 'First work out how many presents one elf wraps in 9 minutes.' },
        respuestas: { es: ['72'], en: ['72'] },
    },
    {
        id: 'LUCES', tema: 'NAVIDAD',
        es: { titulo: 'Las luces del árbol', texto: 'La guirnalda del árbol tiene las bombillas en este orden:\n🔴 🟢 🟢 🔴 🟢 🟢 🔴 🟢 🟢 …\n¿De qué color es la bombilla número 20?', pista: 'El dibujo se repite cada 3 bombillas.' },
        en: { titulo: 'The tree lights', texto: 'The lights on the tree go in this order:\n🔴 🟢 🟢 🔴 🟢 🟢 🔴 🟢 🟢 …\nWhat colour is light number 20?', pista: 'The pattern repeats every 3 lights.' },
        respuestas: { es: ['verde'], en: ['green'] },
    },
    {
        id: 'TRINEO', tema: 'NAVIDAD',
        es: { titulo: 'El viaje del trineo', texto: 'El trineo sale a las 23:45 y tarda 95 minutos en llegar a la primera casa.\n¿A qué hora llega? (escribidla como 00:00)', pista: '95 minutos son 1 hora y 35 minutos.' },
        en: { titulo: 'The sleigh ride', texto: 'The sleigh leaves at 23:45 and takes 95 minutes to reach the first house.\nWhat time does it arrive? (write it as 00:00)', pista: '95 minutes is 1 hour and 35 minutes.' },
        respuestas: { es: ['01:20', '1:20'], en: ['01:20', '1:20'] },
    },
    {
        id: 'BALANZA', tema: 'NAVIDAD',
        es: { titulo: 'La balanza de los regalos', texto: '3 calcetines pesan lo mismo que 1 regalo.\n2 regalos pesan lo mismo que 1 trineo de juguete.\n¿Cuántos calcetines pesan lo mismo que 3 trineos de juguete?', pista: 'Pasad los trineos a regalos y luego los regalos a calcetines.' },
        en: { titulo: 'The present scales', texto: '3 stockings weigh the same as 1 present.\n2 presents weigh the same as 1 toy sleigh.\nHow many stockings weigh the same as 3 toy sleighs?', pista: 'Turn the sleighs into presents, then the presents into stockings.' },
        respuestas: { es: ['18'], en: ['18'] },
    },
    {
        id: 'ADVIENTO', tema: 'NAVIDAD',
        es: { titulo: 'El calendario de Adviento', texto: 'Cada día de diciembre se abre una ventanita, desde el 1 hasta el 24.\nHoy habéis abierto la del 17. ¿Cuántas ventanitas quedan sin abrir?', pista: 'Contad desde el 18 hasta el 24.' },
        en: { titulo: 'The Advent calendar', texto: 'Every day in December you open one window, from the 1st to the 24th.\nToday you opened the 17th. How many windows are still closed?', pista: 'Count from the 18th to the 24th.' },
        respuestas: { es: ['7'], en: ['7'] },
    },
    {
        id: 'ABUELA', tema: 'NAVIDAD',
        es: { titulo: 'La cena de Nochebuena', texto: 'En la cena, la abuela tiene 64 años y su nieta, 8.\n¿Dentro de cuántos años la edad de la abuela será 5 veces la de la nieta?', pista: 'Probad sumando el mismo número de años a las dos edades.' },
        en: { titulo: 'Christmas Eve dinner', texto: 'At dinner, Grandma is 64 and her granddaughter is 8.\nIn how many years will Grandma be 5 times as old as her granddaughter?', pista: 'Try adding the same number of years to both ages.' },
        respuestas: { es: ['6'], en: ['6'] },
    },
    {
        id: 'MUNECO', tema: 'NAVIDAD',
        es: { titulo: 'La adivinanza del jardín', texto: 'Tengo nariz de zanahoria y botones de carbón;\nnací en un día de nieve y me derrito con el sol.\n¿Quién soy?', pista: 'Lo hacen los niños en el jardín cuando nieva.' },
        en: { titulo: 'The garden riddle', texto: 'I have a carrot for a nose and coal for my buttons;\nI was born on a snowy day and I melt in the sun.\nWho am I?', pista: 'Children build it in the garden when it snows.' },
        respuestas: { es: ['muñeco de nieve', 'muñeco'], en: ['snowman', 'a snowman'] },
    },
    {
        id: 'RENOS', tema: 'NAVIDAD',
        es: { titulo: 'Las patas del establo', texto: 'En el establo hay renos y elfos. Se cuentan 10 cabezas y 32 patas.\n¿Cuántos renos hay?', pista: 'Si todos fueran elfos habría 20 patas. ¿Cuántas sobran?' },
        en: { titulo: 'Legs in the stable', texto: 'In the stable there are reindeer and elves. There are 10 heads and 32 legs.\nHow many reindeer are there?', pista: 'If they were all elves there would be 20 legs. How many are left over?' },
        respuestas: { es: ['6'], en: ['6'] },
    },
    {
        id: 'SERIE', tema: 'AMBOS',
        es: { titulo: 'La serie del candado', texto: '¿Qué número sigue?\n1, 2, 4, 7, 11, 16, …', pista: 'Fijaos en cuánto se suma cada vez.' },
        en: { titulo: 'The lock sequence', texto: 'What number comes next?\n1, 2, 4, 7, 11, 16, …', pista: 'Look at how much is added each time.' },
        respuestas: { es: ['22'], en: ['22'] },
    },
    {
        id: 'TOALLA', tema: 'AMBOS',
        es: { titulo: 'La adivinanza mojada', texto: 'Cuanto más me uso para secar, más mojada estoy.\n¿Qué soy?', pista: 'Está en el baño.' },
        en: { titulo: 'The wet riddle', texto: 'The more I dry, the wetter I get.\nWhat am I?', pista: 'You find it in the bathroom.' },
        respuestas: { es: ['toalla', 'la toalla', 'una toalla'], en: ['towel', 'a towel', 'the towel'] },
    },
    {
        id: 'HERMANOS', tema: 'AMBOS',
        es: { titulo: 'La familia', texto: 'Lucía tiene 4 hermanos. Cada uno de sus hermanos tiene 1 hermana.\n¿Cuántos hijos hay en la familia?', pista: '¿Quién es la hermana de los hermanos?' },
        en: { titulo: 'The family', texto: 'Lucy has 4 brothers. Each of her brothers has 1 sister.\nHow many children are there in the family?', pista: 'Who is the brothers’ sister?' },
        respuestas: { es: ['5'], en: ['5'] },
    },
    {
        id: 'CALABAZAS', tema: 'HALLOWEEN',
        es: { titulo: 'El huerto de calabazas', texto: 'Una bruja tiene 17 calabazas. Se le pudren todas menos 9.\n¿Cuántas calabazas le quedan?', pista: 'Leed la frase despacio: «todas menos 9».' },
        en: { titulo: 'The pumpkin patch', texto: 'A witch has 17 pumpkins. All but 9 go rotten.\nHow many pumpkins does she have left?', pista: 'Read it slowly: “all but 9”.' },
        respuestas: { es: ['9'], en: ['9'] },
    },
    {
        id: 'ARANAS', tema: 'HALLOWEEN',
        es: { titulo: 'Las patas del desván', texto: 'En el desván hay arañas y murciélagos. Se cuentan 7 cabezas y 38 patas.\n¿Cuántas arañas hay? (las arañas tienen 8 patas y los murciélagos, 2)', pista: 'Si todos fueran murciélagos habría 14 patas.' },
        en: { titulo: 'Legs in the attic', texto: 'In the attic there are spiders and bats. There are 7 heads and 38 legs.\nHow many spiders are there? (spiders have 8 legs and bats have 2)', pista: 'If they were all bats there would be 14 legs.' },
        respuestas: { es: ['4'], en: ['4'] },
    },
];

export const acertijoPorId = (id) => ACERTIJOS.find(a => a.id === id) || null;
/** Acertijos que encajan con el tema (los «AMBOS» siempre). */
export const acertijosDelTema = (tema) => ACERTIJOS.filter(a => a.tema === 'AMBOS' || a.tema === tema);

// ── Palabras para «Letras revueltas» (estilo VaniLa) ──
export const PALABRAS_REVUELTAS = {
    NAVIDAD: {
        es: [
            ['NAVIDAD', 'Fiesta del 25 de diciembre.'], ['REGALO', 'Lo que se abre la mañana de Navidad.'], ['TRINEO', 'Lo usa Papá Noel para repartir.'],
            ['ESTRELLA', 'Se pone en lo alto del árbol.'], ['CAMPANA', 'Hace «din, don, dan».'], ['TURRÓN', 'Dulce típico de almendra.'],
            ['ABETO', 'Árbol que se decora en Navidad.'], ['NIEVE', 'Cae del cielo blanca y fría.'], ['VILLANCICO', 'Canción navideña.'],
            ['CHIMENEA', 'Por ahí entra Papá Noel.'], ['GUIRNALDA', 'Adorno largo que brilla.'], ['DUENDE', 'Ayudante de Papá Noel.'],
            ['BUFANDA', 'Abriga el cuello en invierno.'], ['INVIERNO', 'Estación del año en la que llega la Navidad.'], ['CALCETÍN', 'Se cuelga en la chimenea.'], ['RENO', 'Tira del trineo.'],
        ],
        en: [
            ['CHRISTMAS', 'The holiday on 25th December.'], ['PRESENT', 'What you open on Christmas morning.'], ['SLEIGH', 'Santa rides it to deliver presents.'],
            ['REINDEER', 'It pulls the sleigh.'], ['SNOWMAN', 'It has a carrot nose.'], ['CANDLE', 'It gives light and has a flame.'],
            ['STOCKING', 'You hang it by the fireplace.'], ['CHIMNEY', 'Santa comes down it.'], ['WREATH', 'A ring of leaves on the door.'],
            ['CAROL', 'A Christmas song.'], ['WINTER', 'The cold season.'], ['STAR', 'It goes on top of the tree.'],
            ['ANGEL', 'It has wings and a halo.'], ['GIFT', 'Another word for present.'], ['MITTENS', 'They keep your hands warm.'], ['BELLS', 'Jingle, jingle!'],
        ],
    },
    HALLOWEEN: {
        es: [
            ['CALABAZA', 'Fruto naranja que se vacía y se ilumina con una vela.'], ['FANTASMA', 'Atraviesa las paredes y hace «buuu».'], ['CALAVERA', 'Huesos de la cabeza.'],
            ['VAMPIRO', 'No se refleja en los espejos.'], ['MURCIÉLAGO', 'Mamífero volador que duerme boca abajo.'], ['CALDERO', 'Donde la bruja prepara sus pociones.'],
            ['HECHIZO', 'Conjuro mágico.'], ['TELARAÑA', 'La teje un animal de ocho patas.'], ['DISFRAZ', 'Ropa para parecer otro ser.'], ['BRUJA', 'Vuela en escoba.'],
        ],
        en: [
            ['GHOST', 'It goes through walls and says “boo”.'], ['WITCH', 'She flies on a broomstick.'], ['PUMPKIN', 'Orange, and you carve a face on it.'],
            ['SPIDER', 'It has eight legs.'], ['SKELETON', 'It is made only of bones.'], ['MONSTER', 'It lives under the bed.'],
            ['VAMPIRE', 'It has no reflection.'], ['CAULDRON', 'Where the witch makes potions.'], ['COSTUME', 'What you wear to look like someone else.'], ['BROOM', 'The witch flies on it.'],
        ],
    },
};
