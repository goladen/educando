// Moverse por voz en Mi cole 3D: interpreta órdenes de dirección en inglés y francés.
// Puro (sin three ni DOM): se puede probar con Node.
//   interpretar('turn left and go forward three steps', 'en')
//     → [{ tipo: 'girar', g: 90 }, { tipo: 'andar', m: 2.1 }]
// Órdenes: andar (m metros; Infinity = hasta chocar o decir stop; negativo = atrás),
// girar (g grados, positivo = izquierda), parar, puerta (abrir true/false).

export const IDIOMAS_DIR = {
    en: { nombre: 'Inglés', bandera: '🇬🇧', voz: 'en-GB' },
    fr: { nombre: 'Francés', bandera: '🇫🇷', voz: 'fr-FR' },
};

const PASO = 0.7; // metros por paso

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’'`´-]/g, ' ').replace(/[^a-z0-9.,\s]/g, ' ').replace(/\s+/g, ' ').trim();

const NUM = {
    en: { one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, few: 3, couple: 2 },
    fr: { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, quelques: 3 },
};
const UNIDAD = {
    en: /\b(steps?|paces?|metres?|meters?|m)\b/,
    fr: /\b(pas|metres?|m)\b/,
};

// Número + unidad («three steps», «2 metres», «cinq pas») → metros, o null si no se dice.
function distancia(t, id) {
    const u = t.match(UNIDAD[id]);
    if (!u) return null;
    const antes = t.slice(0, u.index).trim().split(' ');
    const w = antes[antes.length - 1];
    let n = /^\d+([.,]\d+)?$/.test(w) ? parseFloat(w.replace(',', '.')) : NUM[id][w];
    if (n == null) return null;
    const pasos = /^(step|pace|pas)/.test(u[1]);
    return n * (pasos ? PASO : 1);
}

const REGLAS = {
    en: {
        parar: /\b(stop|halt|wait|freeze|stay)\b/,
        abrir: /\bopen\b/, cerrar: /\b(close|shut)\b/,
        vuelta: /\b(turn (a)?round|u ?turn|turn back|about turn)\b/,
        izq: /\bleft\b/, der: /\bright\b/, poco: /\b(slightly|a (little|bit)|half)\b/,
        soloGirar: /\b(turn|face|look)\b/,
        atras: /\b(back|backwards|backward|reverse)\b/,
        adelante: /\b(forward|forwards|straight|ahead|on|along|go|walk|move|keep|continue|cross|up|down|upstairs|downstairs|past|through)\b/,
        unir: /\b(and then|and|then|after that)\b|,/,
    },
    fr: {
        parar: /\b(arrete|arretez|arrete toi|stop|stoppe|halte|attends|attendez|reste)\b/,
        abrir: /\b(ouvre|ouvrez|ouvrir)\b/, cerrar: /\b(ferme|fermez|fermer)\b/,
        vuelta: /\b(demi tour|fais le tour)\b/,
        izq: /\bgauche\b/, der: /\bdroite\b/, poco: /\b(un peu|legerement)\b/,
        soloGirar: /\b(tourne|tournez|tourner|regarde|regardez)\b/,
        atras: /\b(recule|reculez|reculer|arriere)\b/,
        adelante: /\b(avance|avancez|avancer|tout droit|va|vas|allez|aller|continue|continuez|marche|marchez|traverse|traversez|monte|montez|descends|descendez|passe|passez)\b/,
        unir: /\b(et puis|puis|ensuite|apres|et)\b|,/,
    },
};

/** Lista de órdenes que hay en lo dicho (vacía si no se entiende nada). */
export function interpretar(texto, id = 'en') {
    const R = REGLAS[id] || REGLAS.en;
    const t = norm(texto);
    if (!t) return [];
    if (R.parar.test(t) && t.split(' ').length <= 3) return [{ tipo: 'parar' }];
    const ordenes = [];
    for (const trozo of t.split(R.unir).filter(x => x && x.trim() && !R.unir.test(x.trim()))) {
        const s = trozo.trim();
        const d = distancia(s, id);
        if (R.parar.test(s)) { ordenes.push({ tipo: 'parar' }); continue; }
        if (R.abrir.test(s)) { ordenes.push({ tipo: 'puerta', abrir: true }); continue; }
        if (R.cerrar.test(s)) { ordenes.push({ tipo: 'puerta', abrir: false }); continue; }
        if (R.vuelta.test(s)) { ordenes.push({ tipo: 'girar', g: 180 }); continue; }
        const izq = R.izq.test(s), der = R.der.test(s);
        if (izq || der) {
            ordenes.push({ tipo: 'girar', g: (R.poco.test(s) ? 45 : 90) * (izq ? 1 : -1) });
            // «go left», «take the first left», «prends à gauche»: girar y seguir andando
            if (!R.soloGirar.test(s) && (R.adelante.test(s) || d != null || /\b(take|prends|prenez)\b/.test(s))) ordenes.push({ tipo: 'andar', m: d ?? Infinity });
            continue;
        }
        if (R.atras.test(s)) { ordenes.push({ tipo: 'andar', m: -(d ?? 2) }); continue; }
        if (R.adelante.test(s) || d != null) { ordenes.push({ tipo: 'andar', m: d ?? Infinity }); continue; }
    }
    return ordenes;
}

/** Texto en español de una orden (para que se vea qué ha entendido). */
export function describir(o) {
    if (o.tipo === 'parar') return '⏹ Parar';
    if (o.tipo === 'puerta') return o.abrir ? '🚪 Abrir la puerta' : '🚪 Cerrar la puerta';
    if (o.tipo === 'girar') return o.g === 180 ? '↩️ Media vuelta' : `${o.g > 0 ? '↰' : '↱'} Girar ${Math.abs(o.g) === 45 ? 'un poco ' : ''}a la ${o.g > 0 ? 'izquierda' : 'derecha'}`;
    if (o.tipo === 'andar') {
        if (!Number.isFinite(o.m)) return '⬆️ Seguir recto';
        const m = Math.abs(o.m), txt = Math.abs(m / PASO - Math.round(m / PASO)) < 0.01 && m % 1 ? `${Math.round(m / PASO)} pasos` : `${Math.round(m * 10) / 10} m`;
        return o.m < 0 ? `⬇️ Atrás ${txt}` : `⬆️ Avanzar ${txt}`;
    }
    return '';
}

/** Chuleta de órdenes que se enseña en el panel. */
export const CHULETA = {
    en: [
        ['Go straight on / Go forward', 'Seguir recto'], ['Go forward three steps / two metres', 'Avanzar 3 pasos / 2 m'],
        ['Turn left / Turn right', 'Girar'], ['Turn slightly left', 'Girar un poco'], ['Take the first left / Go right', 'Girar y seguir'],
        ['Turn around', 'Media vuelta'], ['Go back / Step back', 'Atrás'], ['Stop!', 'Parar'], ['Open / Close the door', 'Puerta'],
    ],
    fr: [
        ['Va tout droit / Avance', 'Seguir recto'], ['Avance de trois pas / deux mètres', 'Avanzar 3 pasos / 2 m'],
        ['Tourne à gauche / à droite', 'Girar'], ['Tourne un peu à gauche', 'Girar un poco'], ['Prends à gauche / Va à droite', 'Girar y seguir'],
        ['Fais demi-tour', 'Media vuelta'], ['Recule', 'Atrás'], ['Arrête !', 'Parar'], ['Ouvre / Ferme la porte', 'Puerta'],
    ],
};

// ── Retos «Llega a…»: nombre de las salas en inglés y francés ──
const SALAS_DIR = [
    [/^biblioteca/i, 'the library', 'à la bibliothèque'],
    [/^m[uú]sica/i, 'the music room', 'à la salle de musique'],
    [/^pl[aá]stica/i, 'the art room', "à la salle d'arts plastiques"],
    [/^inform[aá]tica/i, 'the computer room', "à la salle d'informatique"],
    [/^laboratorio/i, 'the science lab', 'au laboratoire'],
    [/^taller/i, 'the technology workshop', "à l'atelier de technologie"],
    [/^aseos de chicas/i, "the girls' toilets", 'aux toilettes des filles'],
    [/^aseos de chicos/i, "the boys' toilets", 'aux toilettes des garçons'],
    [/^direcci[oó]n/i, "the head teacher's office", 'au bureau du directeur'],
    [/^secretar[ií]a/i, 'the school office', 'au secrétariat'],
    [/^conserjer[ií]a/i, 'reception', "à l'accueil"],
    [/^sala del profesorado/i, 'the staff room', 'à la salle des professeurs'],
    [/^vest[ií]bulo$/i, 'the hall', 'au hall'],
    [/^patio/i, 'the playground', 'à la cour'],
    [/^entrada/i, 'the entrance', "à l'entrée"],
    [/^porche/i, 'the porch', 'au préau'],
];

/** Destino de un reto para una sala, o null si no tiene nombre conocido. */
export function destinoSala(s) {
    if (!s || s.oculta || !s.nombre) return null;
    const aula = s.nombre.match(/^(?:aula )?(\d)\s*º\s*(\S+)$/i);
    if (aula) {
        const c = `${aula[1]}${aula[2].toUpperCase()}`;
        return { id: s.id, es: s.nombre, en: `Go to classroom ${c}.`, fr: `Va dans la classe de ${c}.` };
    }
    const k = SALAS_DIR.find(([re]) => re.test(s.nombre));
    return k ? { id: s.id, es: s.nombre, en: `Go to ${k[1]}.`, fr: `Va ${k[2]}.` } : null;
}
