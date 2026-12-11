// ═══════════════════════════════════════════════════════════════════
//  NARRADOR DEL ESCAPE ROOM
//  Frases fijas grabadas con antelación (scripts/generar-voces-escape.mjs → public/audio/escape/<id>.mp3)
//  y procesadas en el navegador para que suenen tenebrosas (comunes.jsx → audio.narrar).
//  Si se cambia un texto, hay que volver a grabar:  node scripts/generar-voces-escape.mjs --force
//  En inglés (NARRACION_EN → public/audio/escape/en/):  node scripts/generar-voces-escape.mjs --idioma=en --force
//  🎄 Navidad (Papá Noel, public/audio/escape/navidad[/en]/):  node scripts/generar-voces-escape.mjs --tema=navidad [--idioma=en]
//  Los textos sirven también de subtítulos en la pantalla proyectada.
// ═══════════════════════════════════════════════════════════════════


import { esIngles } from './i18n.js';
import { esNavidad } from './tema.js';

export const NARRACION = {
    bienvenida: 'Entrad… si os atrevéis. La mansión os está esperando.',
    intro: 'Bienvenidos a la mansión del zombi… ¡La puerta se ha cerrado a vuestra espalda! En el sótano… algo está despertando. Recorred las salas, resolved los retos y abrid cada candado. Cada puerta os dará un amuleto. Daos prisa… porque cuando se acabe el tiempo… él vendrá a por vosotros.',
    sala_1: 'La primera puerta cruje en la oscuridad… Responded bien a las preguntas para cargar su energía. Cada fallo… alimenta a los fantasmas.',
    sala_2: 'Otra sala os espera… El aire está helado y algo os observa desde las sombras. Concentraos… y no miréis atrás.',
    sala_3: 'Seguid avanzando… Las velas tiemblan. Cuanto más os acercáis al sótano… más fuerte se oyen sus pasos.',
    ultima_sala: 'Esta es la última sala… Debajo de vuestros pies, el zombi ya se está levantando. ¡No tenéis tiempo que perder!',
    candado: 'La puerta está cerrada con un viejo candado… Juntad las pistas y descubrid el código. Pero cuidado… cada error os roba tiempo.',
    candado_error: 'Código incorrecto… El reloj corre más deprisa.',
    abierta: 'La puerta se abre lentamente… Habéis conseguido un amuleto. Guardadlo bien… lo vais a necesitar.',
    batalla: '¡El zombi ha despertado! ¡Todos juntos… atacad! Cada respuesta correcta es un golpe. Si fallamos… nos morderá.',
    agotado: 'Se acabó el tiempo… El zombi ha despertado antes de lo previsto… y está muy… muy hambriento.',
    golpe_final: '¡Está a punto de caer! ¡Un último golpe!',
    victoria: 'El zombi ha caído… La puerta de la mansión se abre por fin. Habéis sobrevivido… por esta noche. ¡Feliz Halloween!',
    derrota: 'Demasiado tarde… El zombi os ha atrapado. Pero todavía está herido… ¿Os atrevéis a intentarlo otra vez?',
};

export const NARRACION_EN = {
    bienvenida: 'Come in… if you dare. The mansion is waiting for you.',
    intro: 'Welcome to the zombie’s mansion… The door has slammed shut behind you! Down in the cellar… something is waking up. Go through the rooms, solve the challenges and open every lock. Each door will give you an amulet. Hurry… because when time runs out… he will come for you.',
    sala_1: 'The first door creaks in the darkness… Answer the questions correctly to charge its energy. Every mistake… feeds the ghosts.',
    sala_2: 'Another room awaits… The air is freezing, and something is watching you from the shadows. Concentrate… and don’t look back.',
    sala_3: 'Keep going… The candles are trembling. The closer you get to the cellar… the louder his footsteps sound.',
    ultima_sala: 'This is the last room… Beneath your feet, the zombie is already rising. There is no time to lose!',
    candado: 'The door is locked with an old padlock… Put the clues together and find the code. But be careful… every mistake steals your time.',
    candado_error: 'Wrong code… The clock is ticking faster.',
    abierta: 'The door slowly opens… You have won an amulet. Keep it safe… you are going to need it.',
    batalla: 'The zombie has woken up! All together… attack! Every right answer is a blow. If we fail… he will bite us.',
    agotado: 'Time is up… The zombie has woken up earlier than expected… and he is very… very hungry.',
    golpe_final: 'He is about to fall! One last blow!',
    victoria: 'The zombie has fallen… The mansion door finally opens. You have survived… for tonight. Happy Halloween!',
    derrota: 'Too late… The zombie has caught you. But he is still wounded… Do you dare to try again?',
};

// 🎄 Navidad: narra Papá Noel (el Grinch ha robado los regalos)
export const NARRACION_NAVIDAD = {
    bienvenida: 'Bienvenidos a mi cabaña del Polo Norte… Pasad, pasad, que fuera hace mucho frío.',
    intro: '¡Ay, qué desastre! El Grinch se ha colado en la cabaña, ha robado los regalos y os ha dejado encerrados. Recorred las salas, resolved los retos y abrid cada puerta: en cada una recuperaréis un regalo. ¡Daos prisa, que si se acaba el tiempo… el Grinch escapará con el saco!',
    sala_1: 'Primera sala… Resolved bien los retos y la puerta se abrirá. ¡Los elfos confían en vosotros!',
    sala_2: 'Otra sala… Huele a galletas de jengibre, pero ojo: el Grinch ha dejado trampas por todas partes.',
    sala_3: '¡Seguid así! Se oyen cascabeles a lo lejos… ¿Será el Grinch intentando escapar con el saco?',
    ultima_sala: 'Esta es la última sala… El Grinch está en el almacén preparando su huida. ¡No hay tiempo que perder!',
    candado: 'Esta puerta tiene un candado… Juntad las pistas y descubrid el código. Pero cuidado: cada error os roba tiempo.',
    candado_error: 'Código incorrecto… ¡Se oye al Grinch riéndose!',
    abierta: '¡La puerta se abre! Habéis recuperado un regalo. Guardadlo bien: os dará una vida en la batalla final.',
    batalla: '¡Ahí está el Grinch, con el saco de los regalos! ¡Todos juntos, a por él! Cada respuesta correcta es una bola de nieve. Si fallamos… nos robará una vida.',
    agotado: '¡Se acabó el tiempo! El Grinch ya tiene el saco preparado… y está más gruñón que nunca.',
    golpe_final: '¡Está a punto de rendirse! ¡Una última bola de nieve!',
    victoria: '¡Lo habéis conseguido! El Grinch devuelve los regalos y la Navidad está salvada. ¡Feliz Navidad!',
    derrota: '¡Oh, no! El Grinch se ha escapado con los regalos… Pero todavía se le puede alcanzar. ¿Lo intentamos otra vez?',
};
export const NARRACION_NAVIDAD_EN = {
    bienvenida: 'Welcome to my North Pole cabin… Come in, come in, it is very cold outside.',
    intro: 'Oh, what a disaster! The Grinch sneaked into the cabin, stole the presents and locked you in. Go through the rooms, solve the challenges and open every door: in each one you will get a present back. Hurry, because if time runs out… the Grinch will escape with the sack!',
    sala_1: 'The first room… Solve the challenges well and the door will open. The elves are counting on you!',
    sala_2: 'Another room… It smells of gingerbread, but be careful: the Grinch has left traps everywhere.',
    sala_3: 'Keep going! You can hear sleigh bells in the distance… Could it be the Grinch trying to escape with the sack?',
    ultima_sala: 'This is the last room… The Grinch is in the storeroom getting ready to run away. There is no time to lose!',
    candado: 'This door has a lock… Put the clues together and find the code. But be careful: every mistake steals your time.',
    candado_error: 'Wrong code… You can hear the Grinch laughing!',
    abierta: 'The door opens! You got a present back. Keep it safe: it will give you a life in the final battle.',
    batalla: 'There is the Grinch, with the sack of presents! All together, get him! Every right answer is a snowball. If we fail… he will steal a life.',
    agotado: 'Time is up! The Grinch has his sack ready… and he is grumpier than ever.',
    golpe_final: 'He is about to give up! One last snowball!',
    victoria: 'You did it! The Grinch gives back the presents and Christmas is saved. Merry Christmas!',
    derrota: 'Oh, no! The Grinch got away with the presents… But we can still catch him. Shall we try again?',
};

// La risa de Papá Noel se graba aparte (scripts/generar-risa-escape.mjs) y suena justo antes de estas frases.
// RISA_ELEGIDA: 'a' «Jo jo jo.», 'b' «Jo, jo, jo, jo.», 'c' «¡Jojojo!», 'd' tres «jo» sueltos, cada uno más grave (los encadena el navegador).
export const RISA_ELEGIDA = 'd';
export const CON_RISA = ['bienvenida', 'victoria'];
export const textoRisa = () => (esIngles() ? 'Ho, ho, ho!' : '¡Jo, jo, jo!');
export const urlsRisa = () => {
    const base = `/audio/escape/navidad/${esIngles() ? 'en/' : ''}risa_${RISA_ELEGIDA}`;
    return RISA_ELEGIDA === 'd' ? [1, 2, 3].map(k => `${base}${k}.mp3`) : [`${base}.mp3`];
};

/** Texto (subtítulo) y audio de una frase en el idioma y el tema del escape room. */
export const textoNarracion = (id) => (esNavidad() ? (esIngles() ? NARRACION_NAVIDAD_EN : NARRACION_NAVIDAD) : (esIngles() ? NARRACION_EN : NARRACION))[id];
export const urlNarracion = (id) => `/audio/escape/${esNavidad() ? 'navidad/' : ''}${esIngles() ? 'en/' : ''}${id}.mp3`;

/** Frase de entrada a una sala según su posición. */
export const narracionSala = (idx, total) => (idx === 0 ? 'sala_1' : idx >= total - 1 ? 'ultima_sala' : idx % 2 ? 'sala_2' : 'sala_3');
