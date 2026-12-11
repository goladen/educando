// ═══════════════════════════════════════════════════════════════════
//  TEMA DEL ESCAPE ROOM: 🎃 Halloween (el original) o 🎄 Navidad
//  Igual que el idioma (i18n.js), es un módulo y no un contexto: lo usan los textos (tr), los generadores,
//  el PDF, el narrador, el sonido y la escena 3D. El componente raíz lo fija en cada render (fijarTemaEscape).
//  Historia de Navidad: el Grinch ha robado los regalos y ha encerrado a la clase en la cabaña de Papá Noel.
//  Cada sala abierta recupera un regalo (= una vida) y en la batalla final hay que atrapar al Grinch.
//
//  Los textos se escriben una sola vez (en clave de Halloween) y aquí se «navideñizan»:
//   · NAVIDAD_EXACTO[idioma][texto original en español] → frase reescrita entera;
//   · si no hay frase exacta, se cambian palabras (zombi → Grinch, mansión → cabaña…) y emojis.
// ═══════════════════════════════════════════════════════════════════

export const TEMAS_ESCAPE = {
    HALLOWEEN: { id: 'HALLOWEEN', emoji: '🎃', villano: '🧟', casa: '🏚️', nombre: { es: 'Halloween', en: 'Halloween' } },
    NAVIDAD: { id: 'NAVIDAD', emoji: '🎄', villano: '🦹', casa: '🏡', nombre: { es: 'Navidad', en: 'Christmas' } },
};

let tema = 'HALLOWEEN';
export const temaEscape = () => tema;
export const esNavidad = () => tema === 'NAVIDAD';
export const temaValido = (t) => (t === 'NAVIDAD' ? 'NAVIDAD' : 'HALLOWEEN');
export function fijarTemaEscape(t) { tema = temaValido(t); }
export const infoTema = () => TEMAS_ESCAPE[tema];

/** Tema propuesto al entrar: ?tema=navidad, el último elegido o, si no, según la fecha (diciembre y enero → Navidad). */
export function temaInicial() {
    try {
        const q = new URLSearchParams(window.location.search).get('tema');
        if (q) return /^nav|^chr|^xmas/i.test(q) ? 'NAVIDAD' : 'HALLOWEEN';
        if (/navidad|christmas/i.test(window.location.pathname)) return 'NAVIDAD';
    } catch { /* sin window */ }
    const mes = new Date().getMonth();
    if (mes === 11 || mes === 0) return 'NAVIDAD';
    if (mes === 9 || mes === 10) return 'HALLOWEEN';
    try { return temaValido(localStorage.getItem('pikt_escape_tema')); } catch { return 'HALLOWEEN'; }
}
export function recordarTema(t) { try { localStorage.setItem('pikt_escape_tema', temaValido(t)); } catch { /* */ } }

// ── Emojis ───────────────────────────────────────────────────────────
const EMOJIS_NAVIDAD = {
    '🧟‍♂️': '🦹', '🧟': '🦹', '🎃': '🎄', '🏚️': '🏡', '🦇': '❄️', '👻': '🧝', '🕸️': '🔔', '⚰️': '🎁',
    // salas de materia y amuletos
    '🧪': '🧸', '🗺️': '✉️', '🦴': '🦌', '📜': '📖', '⚗️': '❄️', '💀': '🧲', '🪶': '✒️', '🧹': '🔔',
    '🪄': '🍭', '📿': '✨', '🧄': '🌰', '🗡️': '🔔', '🍬': '🍪', '🧿': '⭐',
};
/** Emoji del tema: en Navidad, los de Halloween se cambian por uno navideño. */
export const emojiTema = (e) => (tema === 'NAVIDAD' && EMOJIS_NAVIDAD[e]) || e;

// ── Frases navideñas completas (clave = texto original en español, tal cual llega a tr) ──
const NAVIDAD_EXACTO = {
    es: {
        'La mansión del zombi': 'La cabaña de Papá Noel',
        'Es la noche de Halloween…': 'Es Nochebuena…',
        'Es la noche de Halloween y habéis entrado en la vieja mansión…': 'Es Nochebuena y estáis en la cabaña de Papá Noel…',
        '¡CLAC!': '¡CLONC!',
        'La puerta se ha cerrado a vuestra espalda y en el sótano un': 'El Grinch ha robado los regalos y os ha encerrado. En el almacén, el',
        'La puerta se ha cerrado a vuestra espalda. En el sótano, un': 'El Grinch ha robado los regalos y os ha encerrado. En el almacén, el',
        'En el sótano, un': 'En el almacén, el',
        'está a punto de despertar.': 'está a punto de escapar con el saco.',
        '… si se acaba el tiempo, el zombi despertará antes y más fuerte.': '… si se acaba el tiempo, el Grinch estará preparado y será más difícil atraparlo.',
        '¡Habéis escapado!': '¡Habéis salvado la Navidad!',
        '¡El zombi os ha atrapado!': '¡El Grinch se ha escapado con los regalos!',
        'El zombi ha caído. ¡Feliz Halloween! 🎃': '¡El Grinch se rinde y devuelve los regalos! ¡Feliz Navidad! 🎄',
        'El zombi ha caído y la puerta de la mansión se abre. ¡Feliz Halloween! 🎃': '¡El Grinch se rinde y devuelve los regalos! ¡Feliz Navidad! 🎄',
        'El zombi ha caído y la puerta se abre. ¡Feliz Halloween! 🎃': '¡El Grinch se rinde y devuelve los regalos! ¡Feliz Navidad! 🎄',
        '⏰ Se acabó el tiempo: el zombi tiene un 50 % más de vida.': '⏰ Se acabó el tiempo: el Grinch está preparado y tiene un 50 % más de vida.',
        '⏰ Se acabó el tiempo: el zombi ha despertado con un 50 % más de vida.': '⏰ Se acabó el tiempo: el Grinch se ha preparado y tiene un 50 % más de vida.',
        'Pero está herido… ¡le quedan': 'Pero está agotado… ¡le quedan',
        'Pero el zombi está herido… ¡le quedan': 'Pero el Grinch está agotado… ¡le quedan',
        '🔁 ¡Revancha! (el zombi conserva sus heridas)': '🔁 ¡Otra vez! (el Grinch sigue agotado)',
        '👻 ¡Buuu! El fantasma te ha asustado…': '❄️ ¡Brrr! El Grinch te ha lanzado una bola de nieve…',
        '💀 Rey zombi': '😈 Súper Grinch',
        'la puerta de la mansión se ha cerrado y en el sótano despierta un zombi. En cada sala, contesta las preguntas que salen en la pizarra (marca la letra). Después resolved el':
            'el Grinch ha robado los regalos y os ha encerrado en la cabaña de Papá Noel. En cada sala, contesta las preguntas que salen en la pizarra (marca la letra). Después resolved el',
        'Cada acierto es un golpe al zombi. ¡Cada fallo, un mordisco! Tenéis 3 vidas + una por cada amuleto.': 'Cada acierto es una bola de nieve al Grinch. ¡Cada fallo os roba una vida! Tenéis 3 vidas + una por cada regalo.',
        'Escanead el QR o entrad en': 'Escanead el QR o entrad en',
        // salas de materia
        'El laboratorio del Dr. Calavera': 'La fábrica de juguetes',
        'Las pociones del doctor burbujean en sus frascos. Solo los cálculos exactos las mantienen estables… y la puerta tiene un candado numérico.': 'Las máquinas de la fábrica se han atascado. Solo los cálculos exactos las vuelven a poner en marcha… y la puerta tiene un candado numérico.',
        'Poción de luz': 'Bola de nieve mágica',
        'La biblioteca de los mapas malditos': 'La oficina de las cartas',
        'Cientos de mapas viejos flotan entre las estanterías. El fantasma bibliotecario solo os dejará pasar si demostráis que conocéis el mundo.': 'Llegan cartas de niños de todo el mundo. El elfo cartero solo os dejará pasar si demostráis que conocéis el mundo.',
        'Brújula espectral': 'Brújula del Polo Norte',
        'La sala de los huesos': 'La enfermería de los renos',
        'Un esqueleto gigante custodia la sala. Le faltan piezas y solo quien sepa de anatomía podrá devolvérselas.': 'Un reno se ha hecho daño antes del gran viaje. Solo quien sepa de anatomía podrá curarlo.',
        'Cráneo de cristal': 'Herradura de oro',
        'La galería de retratos embrujados': 'La galería de las Navidades pasadas',
        'Los ojos de los retratos os siguen al pasar. Cada personaje histórico guarda un secreto… y uno de ellos tiene la llave.': 'Junto a la chimenea cuelgan retratos de personajes de otras épocas. Cada uno guarda un secreto… y uno de ellos tiene la llave.',
        'Llave del tiempo': 'Llave del trineo',
        'La cripta de los pergaminos': 'La biblioteca de los cuentos de invierno',
        'Los pergaminos están llenos de faltas de ortografía y las palabras se han desordenado. Arreglad el texto para romper el hechizo.': 'El Grinch ha llenado los cuentos de faltas de ortografía y ha desordenado las palabras. Arreglad el texto para deshacer su travesura.',
        'Pluma encantada': 'Pluma de escribir cartas',
        'El desván de la bruja inglesa': 'El salón de los villancicos ingleses',
        'Una bruja llegada de Londres ha encantado el desván. Sus conjuros solo funcionan en inglés… ¡y los verbos irregulares son su punto débil!': 'Un coro de duendes llegado de Londres solo canta en inglés… ¡y los verbos irregulares son su punto débil!',
        'Escoba voladora': 'Campana de plata',
        'La cocina de la bruja calculadora': 'La cocina de las galletas de jengibre',
        'El reloj de la torre maldita': 'El reloj de la cuenta atrás',
        'La bodega de los números perdidos': 'El almacén de los números perdidos',
        'El mirador de los mares oscuros': 'El mirador de la aurora boreal',
        'La sala de los exploradores fantasma': 'La sala de los exploradores polares',
        'El laboratorio de Frankenstein': 'El taller de inventos de los elfos',
        'El invernadero carnívoro': 'El invernadero de los abetos',
        'La enfermería abandonada': 'La enfermería del Polo Norte',
        'El salón del baile de los siglos': 'El salón del baile de Nochevieja',
        'La armería del caballero sin cabeza': 'El cuarto de los soldaditos de plomo',
        'La biblioteca de las crónicas': 'La biblioteca de las crónicas navideñas',
        'La sala de los espejos de palabras': 'La sala de los espejos helados',
        'El confesionario de las letras': 'El buzón de las letras',
        'El estudio del poeta fantasma': 'El estudio del poeta de los villancicos',
        'La cocina encantada': 'La cocina del turrón',
        'El baño tenebroso': 'El baño de burbujas heladas',
        'El dormitorio del vampiro': 'El dormitorio de los duendes',
        'Bola de cristal': 'Bola de nieve',
        'Vela eterna': 'Vela de Adviento',
        'Varita mágica': 'Bastón de caramelo',
        'Collar protector': 'Guirnalda brillante',
        'Ristra de ajos': 'Bolsa de castañas',
        'Daga de plata': 'Campanita de plata',
        'Caramelo mágico': 'Galleta de jengibre',
        'Ojo protector': 'Estrella de Belén',
        'La habitación secreta': 'El cuarto secreto de los elfos',
        'La biblioteca prohibida': 'La biblioteca del Polo Norte',
    },
    en: {
        'La mansión del zombi': 'Santa’s cabin',
        'Es la noche de Halloween…': 'It’s Christmas Eve…',
        'Es la noche de Halloween y habéis entrado en la vieja mansión…': 'It’s Christmas Eve and you are in Santa’s cabin…',
        '¡CLAC!': 'CLUNK!',
        'La puerta se ha cerrado a vuestra espalda y en el sótano un': 'The Grinch has stolen the presents and locked you in. In the storeroom, the',
        'La puerta se ha cerrado a vuestra espalda. En el sótano, un': 'The Grinch has stolen the presents and locked you in. In the storeroom, the',
        'En el sótano, un': 'In the storeroom, the',
        'está a punto de despertar.': 'is about to run off with the sack.',
        '… si se acaba el tiempo, el zombi despertará antes y más fuerte.': '… if time runs out, the Grinch will be ready and harder to catch.',
        '¡Habéis escapado!': 'You saved Christmas!',
        '¡El zombi os ha atrapado!': 'The Grinch got away with the presents!',
        'El zombi ha caído. ¡Feliz Halloween! 🎃': 'The Grinch gives up and returns the presents! Merry Christmas! 🎄',
        'El zombi ha caído y la puerta de la mansión se abre. ¡Feliz Halloween! 🎃': 'The Grinch gives up and returns the presents! Merry Christmas! 🎄',
        'El zombi ha caído y la puerta se abre. ¡Feliz Halloween! 🎃': 'The Grinch gives up and returns the presents! Merry Christmas! 🎄',
        '⏰ Se acabó el tiempo: el zombi tiene un 50 % más de vida.': '⏰ Time is up: the Grinch is ready and has 50 % more health.',
        '⏰ Se acabó el tiempo: el zombi ha despertado con un 50 % más de vida.': '⏰ Time is up: the Grinch got ready and has 50 % more health.',
        'Pero está herido… ¡le quedan': 'But he is exhausted… he only has',
        'Pero el zombi está herido… ¡le quedan': 'But the Grinch is exhausted… he only has',
        '🔁 ¡Revancha! (el zombi conserva sus heridas)': '🔁 Again! (the Grinch is still exhausted)',
        '👻 ¡Buuu! El fantasma te ha asustado…': '❄️ Brrr! The Grinch threw a snowball at you…',
        '💀 Rey zombi': '😈 Super Grinch',
        'la puerta de la mansión se ha cerrado y en el sótano despierta un zombi. En cada sala, contesta las preguntas que salen en la pizarra (marca la letra). Después resolved el':
            'the Grinch has stolen the presents and locked you in Santa’s cabin. In each room, answer the questions shown on the board (circle the letter). Then solve the',
        'Cada acierto es un golpe al zombi. ¡Cada fallo, un mordisco! Tenéis 3 vidas + una por cada amuleto.': 'Every right answer is a snowball at the Grinch. Every mistake steals a life! You have 3 lives + one for each present.',
        'El laboratorio del Dr. Calavera': 'The toy factory',
        'Las pociones del doctor burbujean en sus frascos. Solo los cálculos exactos las mantienen estables… y la puerta tiene un candado numérico.': 'The factory machines have jammed. Only exact calculations can get them going again… and the door has a number lock.',
        'Poción de luz': 'Magic snow globe',
        'La biblioteca de los mapas malditos': 'The letter office',
        'Cientos de mapas viejos flotan entre las estanterías. El fantasma bibliotecario solo os dejará pasar si demostráis que conocéis el mundo.': 'Letters arrive from children all over the world. The postman elf will only let you through if you prove you know the world.',
        'Brújula espectral': 'North Pole compass',
        'La sala de los huesos': 'The reindeer infirmary',
        'Un esqueleto gigante custodia la sala. Le faltan piezas y solo quien sepa de anatomía podrá devolvérselas.': 'A reindeer got hurt before the big journey. Only someone who knows anatomy can heal it.',
        'Cráneo de cristal': 'Golden horseshoe',
        'La galería de retratos embrujados': 'The gallery of Christmases past',
        'Los ojos de los retratos os siguen al pasar. Cada personaje histórico guarda un secreto… y uno de ellos tiene la llave.': 'Portraits of people from other times hang by the fireplace. Each one keeps a secret… and one of them has the key.',
        'Llave del tiempo': 'Sleigh key',
        'La cripta de los pergaminos': 'The library of winter tales',
        'Los pergaminos están llenos de faltas de ortografía y las palabras se han desordenado. Arreglad el texto para romper el hechizo.': 'The Grinch has filled the tales with spelling mistakes and jumbled the words. Fix the text to undo his mischief.',
        'Pluma encantada': 'Letter-writing quill',
        'El desván de la bruja inglesa': 'The English carol room',
        'Una bruja llegada de Londres ha encantado el desván. Sus conjuros solo funcionan en inglés… ¡y los verbos irregulares son su punto débil!': 'A choir of elves from London only sings in English… and irregular verbs are their weak spot!',
        'Escoba voladora': 'Silver bell',
        'La cocina de la bruja calculadora': 'The gingerbread kitchen',
        'El reloj de la torre maldita': 'The countdown clock',
        'La bodega de los números perdidos': 'The storeroom of lost numbers',
        'El salón del globo terráqueo': 'The globe room',
        'El mirador de los mares oscuros': 'The northern lights lookout',
        'La sala de los exploradores fantasma': 'The room of polar explorers',
        'El laboratorio de Frankenstein': 'The elves’ invention workshop',
        'El invernadero carnívoro': 'The fir tree greenhouse',
        'La enfermería abandonada': 'The North Pole infirmary',
        'El salón del baile de los siglos': 'The New Year’s Eve ballroom',
        'La armería del caballero sin cabeza': 'The tin soldiers’ room',
        'La biblioteca de las crónicas': 'The library of Christmas chronicles',
        'La sala de los espejos de palabras': 'The hall of frozen mirrors',
        'El confesionario de las letras': 'The letter box',
        'El estudio del poeta fantasma': 'The carol poet’s study',
        'La cocina encantada': 'The nougat kitchen',
        'El baño tenebroso': 'The icy bubble bath',
        'El dormitorio del vampiro': 'The elves’ bedroom',
        'Bola de cristal': 'Snow globe',
        'Vela eterna': 'Advent candle',
        'Varita mágica': 'Candy cane',
        'Collar protector': 'Shiny garland',
        'Ristra de ajos': 'Bag of chestnuts',
        'Daga de plata': 'Little silver bell',
        'Caramelo mágico': 'Gingerbread biscuit',
        'Ojo protector': 'Star of Bethlehem',
        'La habitación secreta': 'The elves’ secret room',
        'La biblioteca prohibida': 'The North Pole library',
    },
};

// ── Cambios de palabras (cuando no hay frase exacta) ──
const PALABRAS = {
    es: [
        [/\bzombis\b/g, 'Grinch'], [/\bZombis\b/g, 'Grinch'], [/\bzombi\b/g, 'Grinch'], [/\bZombi\b/g, 'Grinch'],
        [/\bmansión\b/g, 'cabaña'], [/\bMansión\b/g, 'Cabaña'],
        [/\bHalloween\b/g, 'Navidad'],
        [/\bsótano\b/g, 'almacén'], [/\bSótano\b/g, 'Almacén'],
        [/\bamuletos\b/g, 'regalos'], [/\bamuleto\b/g, 'regalo'], [/\bAmuleto\b/g, 'Regalo'],
        [/¡muerde!/g, '¡roba!'], [/\bmordisco\b/g, 'robo'],
    ],
    en: [
        [/\bzombies\b/g, 'Grinch'], [/\bZombies\b/g, 'Grinch'], [/\bzombie\b/g, 'Grinch'], [/\bZombie\b/g, 'Grinch'],
        [/\bmansion\b/g, 'cabin'], [/\bMansion\b/g, 'Cabin'],
        [/\bHalloween\b/g, 'Christmas'],
        [/\bcellar\b/g, 'storeroom'], [/\bCellar\b/g, 'Storeroom'],
        [/\ban amulet\b/g, 'a present'], [/\bamulets\b/g, 'presents'], [/\bamulet\b/g, 'present'], [/\bAmulet\b/g, 'Present'],
        [/\bit bites!/g, 'he steals!'], [/\bbites!/g, 'steals!'], [/\ba bite\b/g, 'a theft'],
    ],
};
const RE_EMOJIS = new RegExp(Object.keys(EMOJIS_NAVIDAD).sort((a, b) => b.length - a.length).map(e => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');

/** Texto en el tema activo. original = clave en español; traducido = texto ya en el idioma de la partida. */
export function textoTema(original, traducido, idioma = 'es') {
    if (tema !== 'NAVIDAD') return traducido;
    const exacto = NAVIDAD_EXACTO[idioma === 'en' ? 'en' : 'es'][original];
    if (exacto !== undefined) return exacto;
    let s = traducido;
    for (const [re, por] of PALABRAS[idioma === 'en' ? 'en' : 'es']) s = s.replace(re, por);
    return s.replace(RE_EMOJIS, (m) => EMOJIS_NAVIDAD[m] || m);
}
