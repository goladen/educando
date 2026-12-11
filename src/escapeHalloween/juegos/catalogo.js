// ═══════════════════════════════════════════════════════════════════
//  SALAS DE JUEGO del escape room (prueba tipo 'JUEGO')
//  En vez de preguntas + candado, la puerta se abre al resolver un juego de la web en la pizarra digital:
//  unir puntos (Retos), relojes de arena y jarras (Pizarras verticales), MathLe, letras revueltas (estilo VaniLa),
//  Enigmic y acertijos. Se juegan en el modo pizarra (toda la clase delante del monitor), no con móviles.
//  Prueba: { id, tipo: 'JUEGO', juego: 'CONECTA' | …, cfg: { … }, nombre }
// ═══════════════════════════════════════════════════════════════════
import { tr } from '../i18n';
import { acertijosDelTema, acertijoPorId } from './acertijos';
import { temaEscape } from '../tema';
import { idiomaEscape } from '../i18n';

export const RETOS_RELOJES = { A: { a: 4, b: 7, objetivo: 9 }, B: { a: 5, b: 3, objetivo: 7 }, C: { a: 7, b: 11, objetivo: 15 } };
export const RETOS_JARRAS = { A: { a: 5, b: 3, objetivo: 4 }, B: { a: 7, b: 3, objetivo: 5 }, C: { a: 9, b: 4, objetivo: 6 } };

const op = (o) => ({ SUMA: '+', RESTA: '−', MULTI: '×' }[o] || '+');

export const JUEGOS_ESCAPE = {
    CONECTA: {
        id: 'CONECTA', emoji: '🔌', color: '#f59e0b',
        get nombre() { return tr('Une los puntos'); },
        get sala() { return tr('La sala de los cables de colores'); },
        historia: () => tr('Los cables de colores se han desenchufado. Unid cada pareja de puntos de su color, sin cruzar caminos y llenando todo el tablero, para encender la puerta.'),
        opciones: [{ clave: 'nivel', get l() { return tr('Tablero'); }, valores: [{ v: 1, get l() { return tr('🟢 Fácil (5×5)'); } }, { v: 2, get l() { return tr('⭕ Círculo libre'); } }, { v: 3, get l() { return tr('🔴 Difícil (10×10)'); } }] }],
        porDefecto: { nivel: 1 },
    },
    RELOJES: {
        id: 'RELOJES', emoji: '⏳', color: '#a78bfa',
        get nombre() { return tr('Relojes de arena'); },
        get sala() { return tr('El horno de los relojes de arena'); },
        historia: (cfg) => { const r = RETOS_RELOJES[cfg?.reto] || RETOS_RELOJES.A; return tr('Para que la receta salga perfecta hay que medir exactamente {0} minutos… pero solo tenéis dos relojes de arena: uno de {1} y otro de {2} minutos. Dadles la vuelta, pulsad «Empiezo a medir» y «Fin» en el momento justo.', [r.objetivo, r.a, r.b]); },
        opciones: [{ clave: 'reto', get l() { return tr('Reto'); }, valores: Object.entries(RETOS_RELOJES).map(([v, r]) => ({ v, get l() { return tr('{0} y {1} min → medir {2}', [r.a, r.b, r.objetivo]); } })) }],
        porDefecto: { reto: 'A' },
    },
    JARRAS: {
        id: 'JARRAS', emoji: '🍫', color: '#b45309',
        get nombre() { return tr('Las dos jarras'); },
        get sala() { return tr('La fuente del chocolate'); },
        historia: (cfg) => { const r = RETOS_JARRAS[cfg?.reto] || RETOS_JARRAS.A; return tr('Hacen falta exactamente {0} litros, pero solo hay dos jarras sin marcas, de {1} y de {2} litros, y un grifo. Llenad, vaciad y pasad de una a otra hasta conseguirlo.', [r.objetivo, r.a, r.b]); },
        opciones: [{ clave: 'reto', get l() { return tr('Reto'); }, valores: Object.entries(RETOS_JARRAS).map(([v, r]) => ({ v, get l() { return tr('{0} y {1} L → conseguir {2}', [r.a, r.b, r.objetivo]); } })) }],
        porDefecto: { reto: 'A' },
    },
    MATHLE: {
        id: 'MATHLE', emoji: '🔢', color: '#3b82f6',
        get nombre() { return 'MathLe'; },
        get sala() { return tr('La caja fuerte de los números'); },
        historia: (cfg) => tr('La caja fuerte se abre con una operación secreta ({0}). Probad operaciones que den el resultado: 🟩 cifra en su sitio, 🟨 la cifra está pero en otro sitio, ⬛ no está. Tenéis 6 intentos.', [op(cfg?.operacion)]),
        opciones: [
            { clave: 'operacion', get l() { return tr('Operación'); }, valores: [{ v: 'SUMA', get l() { return tr('➕ Suma'); } }, { v: 'RESTA', get l() { return tr('➖ Resta'); } }, { v: 'MULTI', get l() { return tr('✖️ Multiplicación'); } }] },
            { clave: 'cifras', get l() { return tr('Números de'); }, valores: [{ v: 1, get l() { return tr('1 cifra'); } }, { v: 2, get l() { return tr('2 cifras'); } }] },
        ],
        porDefecto: { operacion: 'SUMA', cifras: 2 },
    },
    VANILA: {
        id: 'VANILA', emoji: '🔤', color: '#06b6d4',
        get nombre() { return tr('Letras revueltas'); },
        get sala() { return tr('El cartel de las letras revueltas'); },
        historia: () => tr('Alguien ha revuelto las letras del cartel de la puerta. Tocad las letras en orden para formar la palabra secreta.'),
        opciones: [{ clave: 'largo', get l() { return tr('Palabra'); }, valores: [{ v: 'CORTA', get l() { return tr('Corta (hasta 6 letras)'); } }, { v: 'LARGA', get l() { return tr('Larga (7 o más)'); } }] }],
        porDefecto: { largo: 'CORTA' },
    },
    ENIGMIC: {
        id: 'ENIGMIC', emoji: '🧩', color: '#22c55e',
        get nombre() { return 'Enigmic'; },
        get sala() { return tr('El enigma de las casillas'); },
        historia: () => tr('Leed las pistas y colocad cada cosa en su casilla: solo hay una solución. Cuando lo tengáis, pulsad «Comprobar».'),
        opciones: [
            { clave: 'N', get l() { return tr('Casillas'); }, valores: [{ v: 3, l: '3' }, { v: 4, l: '4' }] },
            { clave: 'nivel', get l() { return tr('Nivel'); }, valores: [{ v: 'FACIL', get l() { return tr('Fácil'); } }, { v: 'MEDIO', get l() { return tr('Medio'); } }] },
        ],
        porDefecto: { N: 3, nivel: 'FACIL' },
    },
    ACERTIJO: {
        id: 'ACERTIJO', emoji: '🤔', color: '#ec4899',
        get nombre() { return tr('Acertijo o problema de ingenio'); },
        get sala() { return tr('El acertijo de la puerta'); },
        historia: () => tr('La puerta solo se abre con la respuesta del acertijo. Pensad juntos… y escribidla.'),
        opciones: [{ clave: 'id', get l() { return tr('Acertijo'); }, get valores() { return [{ v: 'AZAR', get l() { return tr('🎲 Al azar'); } }, ...acertijosDelTema(temaEscape()).map(a => ({ v: a.id, l: (a[idiomaEscape()] || a.es).titulo }))]; } }],
        porDefecto: { id: 'AZAR' },
    },
};
export const ORDEN_JUEGOS = ['CONECTA', 'RELOJES', 'JARRAS', 'MATHLE', 'VANILA', 'ENIGMIC', 'ACERTIJO'];

export const juegoDe = (p) => JUEGOS_ESCAPE[p?.juego] || JUEGOS_ESCAPE.CONECTA;
export const cfgJuego = (p) => ({ ...juegoDe(p).porDefecto, ...(p?.cfg || {}) });
export const pruebaJuego = (juego, id) => ({ id, tipo: 'JUEGO', juego, cfg: { ...JUEGOS_ESCAPE[juego].porDefecto }, nombre: '' });

/** Acertijo concreto de una sala (el elegido o uno al azar del tema, fijado con la semilla de la sala). */
export function acertijoDeSala(p, semilla = 0) {
    const cfg = cfgJuego(p);
    if (cfg.id && cfg.id !== 'AZAR') return acertijoPorId(cfg.id) || acertijosDelTema(temaEscape())[0];
    const lista = acertijosDelTema(temaEscape());
    let h = semilla; for (const c of String(p?.id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return lista[h % lista.length];
}
