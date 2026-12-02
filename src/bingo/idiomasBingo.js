// Textos del locutor del Bingo por idioma. Los graba
// scripts/generar-audios-bingo.mjs en public/audio/bingo/<idioma>/:
//   c/<n>       bola cantada, frase entera («El 15… ¡la niña bonita!»)
//   s/<n>       solo el número (si el canto lleva frase)
//   a/<n>       primer operando, con entonación de «sigue» («73,»)
//   b/<op>_<n>  resto de la operación («más 3.»)
//   f/<id>      frases del locutor
//   v/<n>       palabra n del bingo de vocabulario (solo inglés y francés)
// Cada trozo se graba entero: suena más natural que encadenar palabras sueltas.
import { IDIOMAS_VOCAB, palabra } from './vocabularioBingo.js';

const CIFRAS = new Set([14, 19, 23, 27, 34, 36, 39, 41, 45, 47, 52, 55, 56, 58, 63, 66, 67, 69, 72, 74, 78, 81, 83, 85, 89]);
const dos = (n) => String(n).split('');
const artCa = (n) => (n === 1 || n === 11 ? "L'" : 'El ');

export const IDIOMAS_BINGO = {
    es: {
        nombre: 'Español', corto: 'ES', bcp: 'es-ES', voz: 'es-ES-AlvaroNeural', rate: '-4%',
        numero: n => `El ${n}.`, mote: (n, m) => `El ${n}… ¡${m}!`, cifras: n => `El ${n}… ¡${dos(n).join(', ')}!`,
        ops: { mas: 'más', menos: 'menos', por: 'por', entre: 'entre' },
        motes: { 1: 'el primero', 2: 'el patito', 8: 'el muñeco de nieve', 11: 'los dos palillos', 12: 'las doce uvas', 13: 'la mala suerte', 15: 'la niña bonita', 18: 'la mayoría de edad', 22: 'los dos patitos', 24: 'Nochebuena', 25: 'Navidad', 28: 'los Santos Inocentes', 31: 'Nochevieja', 33: 'la edad de Cristo', 44: 'las dos sillitas', 50: 'medio siglo', 60: 'una hora en minutos', 77: 'las dos banderitas', 90: 'el abuelo' },
        frases: {
            inicio: '¡Bienvenidos y bienvenidas al gran bingo de la clase! Preparad vuestros cartones… ¡que empezamos!',
            inicio_op: '¡Bienvenidos al bingo de las operaciones! Escuchad bien y haced la cuenta… Si tenéis el resultado en el cartón, ¡a marcarlo!',
            intro_1: 'Y la siguiente bola es…', intro_2: 'Atención…', intro_3: 'Ojo, que viene…', intro_4: 'Vamos con otra…', intro_5: 'Y ahora…', intro_6: 'Mucho cuidado con esta…',
            resultado: 'Y el resultado es…', repito: 'Repito…',
            linea_cantada: '¡Han cantado línea! Un momento, que lo comprobamos…',
            bingo_cantado: '¡Han cantado bingo! Silencio en la sala… vamos a comprobarlo.',
            linea_ok: '¡Línea correcta! ¡Enhorabuena! Y ahora… ¡a por el bingo!',
            bingo_ok: '¡Bingo correcto! ¡Enhorabuena!',
            no_ok: 'Uy… pues no. Lo siento, todavía no es correcto. ¡Seguimos!',
            emocion_1: '¡Uf, esto se está poniendo emocionante!', emocion_2: '¡Quedan pocas bolas en el bombo!',
            fin: 'Se acabó el bombo. No quedan más bolas.',
        },
    },
    en: {
        nombre: 'English', corto: 'EN', bcp: 'en-GB', voz: 'en-US-AndrewMultilingualNeural', rate: '-8%',
        numero: n => `Number ${n}.`, mote: (n, m) => `${m}… ${n}!`, cifras: n => `${dos(n).join(' and ')}… ${n}!`,
        ops: { mas: 'plus', menos: 'minus', por: 'times', entre: 'divided by' },
        motes: { 1: "Kelly's eye", 2: 'One little duck', 3: 'Cup of tea', 4: 'Knock at the door', 5: 'Man alive', 7: 'Lucky seven', 8: 'Garden gate', 11: 'Legs eleven', 12: 'One dozen', 13: 'Unlucky for some', 21: 'Key of the door', 22: 'Two little ducks', 24: 'Two dozen', 25: 'Duck and dive', 39: 'Steps', 44: 'All the fours', 45: 'Halfway there', 50: 'Half a century', 66: 'Clickety click', 76: 'Trombones', 77: 'Sunset Strip', 90: 'Top of the shop' },
        frases: {
            inicio: "Welcome, everyone, to the big class bingo! Get your cards ready… and let's play!",
            inicio_op: 'Welcome to maths bingo! Listen carefully and work it out… If the answer is on your card, mark it!',
            inicio_vocab: 'Welcome to vocabulary bingo! Listen, look… and find the word on your card!', palabra: 'And the word is…',
            intro_1: 'And the next ball is…', intro_2: 'Listen carefully…', intro_3: 'Eyes down…', intro_4: "Let's have another one…", intro_5: 'And now…', intro_6: 'Watch out for this one…',
            resultado: 'And the answer is…', repito: "I'll say it again…",
            linea_cantada: "We have a line! Just a moment, let's check it…",
            bingo_cantado: "Bingo has been called! Quiet, please… let's check it.",
            linea_ok: 'The line is correct! Congratulations! And now… we play for bingo!',
            bingo_ok: 'Bingo! The card is correct! Congratulations!',
            no_ok: "Oh… I'm afraid not. Sorry, not just yet. Let's carry on!",
            emocion_1: 'Ooh, this is getting exciting!', emocion_2: 'There are only a few balls left!',
            fin: "That's it! There are no more balls.",
        },
    },
    fr: {
        nombre: 'Français', corto: 'FR', bcp: 'fr-FR', voz: 'fr-FR-RemyMultilingualNeural', rate: '-8%',
        numero: n => `Le ${n}.`, mote: (n, m) => `Le ${n}… ${m} !`, cifras: n => `Le ${n}… ${dos(n).join(', ')} !`,
        ops: { mas: 'plus', menos: 'moins', por: 'fois', entre: 'divisé par' },
        motes: { 1: 'le premier', 2: 'le petit canard', 11: 'les deux jambes', 12: 'la douzaine', 13: 'porte-bonheur', 18: 'la majorité', 22: 'les deux canards', 24: 'la veille de Noël', 25: 'Noël', 31: 'la Saint-Sylvestre', 33: 'dites trente-trois', 50: 'le demi-siècle', 60: 'une heure en minutes', 75: 'Paris', 89: 'la Révolution', 90: 'le grand-père' },
        frases: {
            inicio: "Bienvenue à toutes et à tous au grand bingo de la classe ! Préparez vos cartons… c'est parti !",
            inicio_op: 'Bienvenue au bingo des opérations ! Écoutez bien et calculez… Si le résultat est sur votre carton, marquez-le !',
            inicio_vocab: 'Bienvenue au bingo du vocabulaire ! Écoutez, regardez… et trouvez le mot sur votre carton !', palabra: 'Et le mot est…',
            intro_1: 'Et la boule suivante est…', intro_2: 'Attention…', intro_3: 'Écoutez bien…', intro_4: 'Encore une autre…', intro_5: 'Et maintenant…', intro_6: 'Attention à celle-ci…',
            resultado: 'Et le résultat est…', repito: 'Je répète…',
            linea_cantada: 'Nous avons une ligne ! Un instant, nous vérifions…',
            bingo_cantado: 'Nous avons un bingo ! Silence dans la salle… nous allons vérifier.',
            linea_ok: 'La ligne est correcte ! Félicitations ! Et maintenant… on joue pour le bingo !',
            bingo_ok: 'Bingo ! Le carton est correct ! Félicitations !',
            no_ok: "Oh… eh bien non. Désolé, ce n'est pas encore bon. On continue !",
            emocion_1: 'Oh là là, ça devient passionnant !', emocion_2: 'Il ne reste plus que quelques boules !',
            fin: "C'est terminé. Il n'y a plus de boules.",
        },
    },
    ca: {
        nombre: 'Català', corto: 'CA', bcp: 'ca-ES', voz: 'ca-ES-EnricNeural', rate: '-4%',
        numero: n => `${artCa(n)}${n}.`, mote: (n, m) => `${artCa(n)}${n}… ${m}!`, cifras: n => `${artCa(n)}${n}… ${dos(n).join(', ')}!`,
        ops: { mas: 'més', menos: 'menys', por: 'per', entre: 'dividit entre' },
        motes: { 1: 'el primer', 2: "l'aneguet", 11: 'els dos bastons', 12: 'la dotzena', 13: 'la mala sort', 15: 'la nena bonica', 18: "la majoria d'edat", 22: 'els dos aneguets', 23: 'Sant Jordi', 24: 'la nit de Nadal', 25: 'Nadal', 26: 'Sant Esteve', 28: 'els Sants Innocents', 31: "la nit de Cap d'Any", 33: "l'edat de Crist", 50: 'mig segle', 60: 'una hora en minuts', 90: "l'avi" },
        frases: {
            inicio: 'Benvinguts i benvingudes al gran bingo de la classe! Prepareu els cartrons… que comencem!',
            inicio_op: 'Benvinguts al bingo de les operacions! Escolteu bé i feu el càlcul… Si teniu el resultat al cartró, marqueu-lo!',
            intro_1: 'I la bola següent és…', intro_2: 'Atenció…', intro_3: 'Escolteu bé…', intro_4: 'Anem per una altra…', intro_5: 'I ara…', intro_6: 'Molta atenció amb aquesta…',
            resultado: 'I el resultat és…', repito: 'Ho repeteixo…',
            linea_cantada: 'Han cantat línia! Un moment, que ho comprovem…',
            bingo_cantado: 'Han cantat bingo! Silenci a la sala… ho comprovarem.',
            linea_ok: 'Línia correcta! Enhorabona! I ara… anem pel bingo!',
            bingo_ok: 'Bingo correcte! Enhorabona!',
            no_ok: 'Ui… doncs no. Ho sento, encara no és correcte. Continuem!',
            emocion_1: 'Uf, això es posa emocionant!', emocion_2: 'Queden poques boles al bombo!',
            fin: "S'ha acabat el bombo. No queden més boles.",
        },
    },
};

const idioma = (id) => IDIOMAS_BINGO[id] || IDIOMAS_BINGO.es;
export const moteDe = (n, id) => idioma(id).motes[n] || '';
const conFrase = (n, id) => !!moteDe(n, id) || CIFRAS.has(n);

export function textoCanto(n, id) {
    const i = idioma(id);
    if (i.motes[n]) return i.mote(n, i.motes[n]);
    return CIFRAS.has(n) ? i.cifras(n) : i.numero(n);
}

// ── Secuencias para el reproductor (vozBingo.decir) ─────────────────────────
const clip = (id, ruta, texto) => ({ clip: `${id}/${ruta}`, texto, lang: idioma(id).bcp });
export const clipsFrase = (f, id) => [clip(id, `f/${f}`, idioma(id).frases[f])];
export const clipsCanto = (n, frases, id) => (frases || !conFrase(n, id)
    ? [clip(id, `c/${n}`, textoCanto(n, id))]
    : [clip(id, `s/${n}`, idioma(id).numero(n))]);
export const clipsOperacion = (o, id) => [
    clip(id, `a/${o.a}`, `${o.a},`), { pausa: 110 },
    clip(id, `b/${o.op}_${o.b}`, `${idioma(id).ops[o.op]} ${o.b}.`),
];

export const clipsPalabra = (n, id) => [clip(id, `v/${n}`, `${palabra(n, id).replace(/^./, l => l.toUpperCase())}.`)];

/** Todos los audios de un idioma (para grabarlos). */
export function todosLosClips(id) {
    const out = Object.keys(idioma(id).frases).flatMap(f => clipsFrase(f, id));
    for (let n = 1; n <= 90; n++) {
        out.push(...clipsCanto(n, true, id));
        if (conFrase(n, id)) out.push(...clipsCanto(n, false, id));
    }
    if (IDIOMAS_VOCAB.includes(id)) for (let n = 1; n <= 90; n++) out.push(...clipsPalabra(n, id));
    for (let a = 1; a <= 200; a++) out.push(clip(id, `a/${a}`, `${a},`));
    const rango = { mas: [0, 90], menos: [1, 60], por: [2, 10], entre: [2, 9] };
    for (const [op, [x, y]] of Object.entries(rango)) {
        for (let b = x; b <= y; b++) out.push(clipsOperacion({ a: 1, op, b }, id)[2]);
    }
    return out;
}
