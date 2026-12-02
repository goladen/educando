// Bingo de vocabulario (inglés y francés): 90 palabras básicas que se pueden
// dibujar, en 9 temas de 10. La palabra n (1-90) es la «bola» n.
// Dibujos: emojis de Unicode 12 o anterior, para que se vean en equipos antiguos.
// OJO: no cambiar el orden: los cartones ya impresos dependen de él.
import { aleatorioConSemilla } from '../utils/semilla.js';

const T = (id, nombre, lista) => ({ id, nombre, palabras: lista.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [emoji, en, fr] = l.split('|'); return { emoji, en, fr }; }) });

export const TEMAS_VOCAB = [
    T(0, '🐶 Animales', `🐶|dog|le chien
        🐱|cat|le chat
        🐦|bird|l'oiseau
        🐟|fish|le poisson
        🐴|horse|le cheval
        🐮|cow|la vache
        🐷|pig|le cochon
        🐰|rabbit|le lapin
        🐭|mouse|la souris
        🦆|duck|le canard`),
    T(1, '🍎 Comida', `🍎|apple|la pomme
        🍌|banana|la banane
        🍓|strawberry|la fraise
        🍞|bread|le pain
        🧀|cheese|le fromage
        🥚|egg|l'œuf
        🥛|milk|le lait
        🍰|cake|le gâteau
        🍚|rice|le riz
        🍅|tomato|la tomate`),
    T(2, '🏠 Casa', `🏠|house|la maison
        🚪|door|la porte
        🛏️|bed|le lit
        🪑|chair|la chaise
        🛁|bath|la baignoire
        🔑|key|la clé
        📱|phone|le téléphone
        📺|television|la télévision
        ⏰|alarm clock|le réveil
        🥄|spoon|la cuillère`),
    T(3, '🎒 Escuela', `🏫|school|l'école
        📖|book|le livre
        ✏️|pencil|le crayon
        🖊️|pen|le stylo
        ✂️|scissors|les ciseaux
        📏|ruler|la règle
        🎒|school bag|le cartable
        💻|computer|l'ordinateur
        🖌️|paintbrush|le pinceau
        📅|calendar|le calendrier`),
    T(4, '👁️ Cuerpo', `👁️|eye|l'œil
        👂|ear|l'oreille
        👃|nose|le nez
        👄|mouth|la bouche
        ✋|hand|la main
        🦶|foot|le pied
        🦵|leg|la jambe
        💪|arm|le bras
        🦷|tooth|la dent
        ❤️|heart|le cœur`),
    T(5, '👕 Ropa', `👕|T-shirt|le t-shirt
        👖|trousers|le pantalon
        👗|dress|la robe
        👞|shoe|la chaussure
        🎩|hat|le chapeau
        🧦|socks|les chaussettes
        👓|glasses|les lunettes
        🧥|coat|le manteau
        🧤|gloves|les gants
        🧣|scarf|l'écharpe`),
    T(6, '☀️ Naturaleza', `☀️|sun|le soleil
        🌙|moon|la lune
        ⭐|star|l'étoile
        ☁️|cloud|le nuage
        🌧️|rain|la pluie
        ❄️|snow|la neige
        🌳|tree|l'arbre
        🌸|flower|la fleur
        🔥|fire|le feu
        ⛰️|mountain|la montagne`),
    T(7, '🚗 Transportes y lugares', `🚗|car|la voiture
        🚌|bus|le bus
        🚆|train|le train
        ✈️|plane|l'avion
        🚲|bike|le vélo
        ⛵|boat|le bateau
        🏍️|motorbike|la moto
        🚚|lorry|le camion
        🏖️|beach|la plage
        🏥|hospital|l'hôpital`),
    T(8, '👧 Personas y juegos', `👦|boy|le garçon
        👧|girl|la fille
        👨|man|l'homme
        👩|woman|la femme
        👶|baby|le bébé
        ⚽|ball|le ballon
        🎸|guitar|la guitare
        🎁|present|le cadeau
        🥁|drum|le tambour
        📷|camera|l'appareil photo`),
];

export const IDIOMAS_VOCAB = ['en', 'fr'];
const PALABRAS = TEMAS_VOCAB.flatMap(t => t.palabras);
export const vocab = (n) => PALABRAS[n - 1];
export const palabra = (n, idioma) => vocab(n)[idioma === 'fr' ? 'fr' : 'en'];
export const MIN_TEMAS = 2;   // 20 palabras para cartones de 12
const CASILLAS = 12, COLUMNAS = 4;

export const bolasDeTemas = (temas) => [...new Set(temas)].sort((a, b) => a - b)
    .flatMap(t => Array.from({ length: 10 }, (_, i) => t * 10 + i + 1));

// La serie lleva dentro los temas (3 cifras hexadecimales al final: K7Q2 + 1FF),
// así al comprobar un cartón salen las mismas palabras que se imprimieron.
export const serieConTemas = (base, temas) => `${base}${temas.reduce((m, t) => m | (1 << t), 0).toString(16).toUpperCase().padStart(3, '0')}`;
export function temasDeSerie(serie) {
    if (!/^[A-Z0-9]{1,5}[01][0-9A-F]{2}$/.test(serie || '')) return null;
    const m = parseInt(serie.slice(-3), 16);
    const temas = TEMAS_VOCAB.map(t => t.id).filter(t => m & (1 << t));
    return temas.length >= MIN_TEMAS ? temas : null;
}

/** Cartón de 3 filas × 4 columnas con nº de palabra (sin huecos), o null si la serie no vale. */
export function generarCartonVocab(serie, num) {
    const temas = temasDeSerie(serie);
    if (!temas) return null;
    let h = 2166136261;
    for (const ch of `VOCAB#${serie}#${num}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const rnd = aleatorioConSemilla((h >>> 0) || 1);
    const b = bolasDeTemas(temas);
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    const c = b.slice(0, CASILLAS);
    return [0, 1, 2].map(f => c.slice(f * COLUMNAS, (f + 1) * COLUMNAS));
}
