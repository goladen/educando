// ─────────────────────────────────────────────────────────────────────────────
//  Fuentes de FRANCÉS para las fichas (materia «frances» de motorMaterias.jsx):
//    · CONJUGAISON: conjugador propio (présent, passé composé, imparfait,
//      futur simple, futur proche) con elisión (j'aime, n'a pas), concordancia
//      con être (elle est allée) y negación (un → de).
//    · VOCABULAIRE_FR: las 90 palabras del Bingo (bingo/vocabularioBingo.js, con su
//      dibujo emoji) + los números en letras (0-100).
//    · SYNTAXE_FR: frases analizadas de BibliotecaFrances.js (sujet, verbe, COD…).
//    · FRANCES_BANCO: preguntas del banco de Primaria y ESO (bancoPreguntas/datos/frances.js).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { TEMAS_VOCAB } from '../../bingo/vocabularioBingo';
import { FRASES_FR } from '../../BibliotecaFrances';
import { FRANCES } from '../../bancoPreguntas/datos/frances';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETRAS = 'abcdefgh';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const VOCAL = /^[aeiouyhéèêâîôûœ]/i;

/* ═══ Conjugador ══════════════════════════════════════════════════════════ */

// Sujeto → persona (0 je … 5 ils) · femenino · plural
const SUJETOS = {
    je: [0], tu: [1], il: [2], elle: [2, 'f'], on: [2], nous: [3, 'p'], vous: [4, 'p'], ils: [5, 'p'], elles: [5, 'fp'],
    Paul: [2], Marie: [2, 'f'], 'mes amis': [5, 'p'], 'les filles': [5, 'fp'],
};
const LISTA_SUJ = Object.keys(SUJETOS);
const persona = (s) => SUJETOS[s][0];

const PRESENTE_IRR = {
    être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
    avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
    aller: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
    faire: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
    venir: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
    prendre: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
    pouvoir: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
    vouloir: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
};
const PARTICIPE_IRR = { être: 'été', avoir: 'eu', aller: 'allé', faire: 'fait', venir: 'venu', prendre: 'pris', pouvoir: 'pu', vouloir: 'voulu' };
const FUTUR_IRR = { être: 'ser', avoir: 'aur', aller: 'ir', faire: 'fer', venir: 'viendr', prendre: 'prendr', pouvoir: 'pourr', vouloir: 'voudr' };
const IMPARFAIT_IRR = { être: 'ét' };
const AUX_ETRE = ['aller', 'venir', 'arriver', 'rester', 'tomber', 'entrer'];
const SEGUNDO = ['finir', 'choisir']; // verbos en -ir del 2.º grupo

export const present = (v, p) => {
    if (PRESENTE_IRR[v]) return PRESENTE_IRR[v][p];
    if (SEGUNDO.includes(v)) return v.slice(0, -1) + ['s', 's', 't', 'ssons', 'ssez', 'ssent'][p];
    return v.slice(0, -2) + ['e', 'es', 'e', 'ons', 'ez', 'ent'][p];
};
const participe = (v) => PARTICIPE_IRR[v] || (SEGUNDO.includes(v) ? v.slice(0, -1) : v.slice(0, -2) + 'é');
const imparfait = (v, p) => (IMPARFAIT_IRR[v] || present(v, 3).slice(0, -3)) + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p];
const futur = (v, p) => (FUTUR_IRR[v] || v.replace(/e$/, '')) + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][p];

export const TEMPS = {
    PR: { nom: 'présent', es: 'presente', exp: ['tous les jours', 'le samedi', 'chaque matin', 'en ce moment'] },
    PC: { nom: 'passé composé', es: 'pretérito perfecto (pasado)', exp: ['hier', 'la semaine dernière', 'il y a deux jours', 'samedi dernier'] },
    IMP: { nom: 'imparfait', es: 'pretérito imperfecto', exp: ['autrefois', 'chaque été', 'quand il pleuvait', 'avant'] },
    FS: { nom: 'futur simple', es: 'futuro simple', exp: ['demain', "l'année prochaine", 'dans dix ans', 'un jour'] },
    FP: { nom: 'futur proche', es: 'futuro próximo (aller + infinitivo)', exp: ['ce soir', 'demain matin', 'tout à l’heure', 'ce week-end'] },
};
const TEMPS_NIVEL = { 1: ['PR'], 2: ['PR', 'FP', 'PC'], 3: ['PR', 'FP', 'PC', 'IMP', 'FS'] };

// Partes de la forma verbal: { v: verbo conjugado (lleva «ne … pas»), resto, alt (otras válidas del resto) }
export function partes(t, s, v) {
    const p = persona(s);
    if (t === 'PR') return { v: present(v, p), resto: '' };
    if (t === 'IMP') return { v: imparfait(v, p), resto: '' };
    if (t === 'FS') return { v: futur(v, p), resto: '' };
    if (t === 'FP') return { v: PRESENTE_IRR.aller[p], resto: v };
    // Passé composé: con être concuerda con el sujeto
    const etre = AUX_ETRE.includes(v);
    const pp = participe(v);
    if (!etre) return { v: PRESENTE_IRR.avoir[p], resto: pp };
    const [, g = ''] = SUJETOS[s];
    const fem = g.includes('f'), plu = g.includes('p');
    const forma = pp + (fem ? 'e' : '') + (plu ? 's' : '');
    // je / tu / nous / vous / on: el género (y en vous, el número) no se sabe → valen las demás
    const dudosas = { je: ['e'], tu: ['e'], on: ['s', 'es', 'e'], nous: ['es'], vous: ['', 'e', 'es'] }[s] || [];
    return { v: PRESENTE_IRR.être[p], resto: forma, alt: dudosas.map((x) => pp + x) };
}
// Elisión: je → j', ne → n', de → d' ante vocal o h muda
const elidir = (txt) => txt.replace(/\b(je|ne|de) (?=[aeiouyhéèêâîôûœ])/gi, (m, w) => `${w.slice(0, -1)}'`);
const formaVerbo = (pt, neg) => (neg ? `ne ${pt.v} pas${pt.resto ? ' ' + pt.resto : ''}` : `${pt.v}${pt.resto ? ' ' + pt.resto : ''}`);
const phrase = (s, pt, compl, exp, neg) => elidir(`${cap(s)} ${formaVerbo(pt, neg)} ${compl}${exp ? ' ' + exp : ''}.`);
// Todas las formas válidas del hueco (con/sin el sujeto elidido, variantes de concordancia)
const formasHueco = (s, pt, neg) => {
    const restos = [pt.resto, ...(pt.alt || [])];
    const out = new Set();
    restos.forEach((r) => {
        const f = elidir(formaVerbo({ ...pt, resto: r }, neg));
        out.add(f);
        out.add(elidir(`${s} ${f}`));
    });
    return [...out];
};

// [infinitivo, complemento, complemento en negativa (un/du → de)]
const VERBES = [
    ['parler', 'français'], ['regarder', 'la télé'], ['jouer', 'au foot'], ['écouter', 'de la musique', 'de musique'], ['habiter', 'à Paris'],
    ['aimer', 'le chocolat'], ['danser', 'à la fête'], ['chanter', 'une chanson', 'de chanson'], ['travailler', 'à la bibliothèque'],
    ['visiter', 'le musée'], ['arriver', 'à l’école'], ['rester', 'à la maison'], ['entrer', 'dans la classe'], ['tomber', 'dans la rue'],
    ['préparer', 'le dîner'], ['chercher', 'les clés'], ['dessiner', 'un chat', 'de chat'], ['étudier', 'les maths'],
    ['finir', 'les devoirs'], ['choisir', 'un livre', 'de livre'],
    ['être', 'à la maison'], ['avoir', 'faim'], ['aller', 'au cinéma'], ['faire', 'du vélo', 'de vélo'],
    ['venir', 'à la fête'], ['prendre', 'le bus'], ['pouvoir', 'nager'], ['vouloir', 'un gâteau', 'de gâteau'],
];
const BASICOS = ['parler', 'regarder', 'jouer', 'écouter', 'habiter', 'aimer', 'danser', 'chanter', 'être', 'avoir'];
const verbeDe = (nv) => pick(VERBES.filter(([v]) => nv > 1 || BASICOS.includes(v)));
const complDe = (vb, neg) => (neg && vb[2] ? vb[2] : vb[1]);

export const CONJUGAISON = {
    id: 'conjugaison', nombre: 'Conjugaison', emoji: '🇫🇷', color: '#1e3a8a', etapas: ['primaria', 'eso'],
    desc: 'Présent, passé composé, imparfait, futur simple y futur proche: completar, tablas, negación',
    tipos: {
        conjuguer: {
            label: '✍️ Conjugue le verbe', titulo: 'Complète avec le verbe conjugué.', cols: 1, alto: 30,
            gen: (nv) => {
                const t = pick(TEMPS_NIVEL[nv]);
                const s = pick(nv === 1 ? ['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles'] : LISTA_SUJ);
                const vb = verbeDe(nv);
                const neg = nv > 1 && Math.random() < 0.25;
                const pt = partes(t, s, vb[0]);
                const exp = pick(TEMPS[t].exp);
                const f = elidir(formaVerbo(pt, neg));
                return {
                    e: `${cap(s)} ________ (${neg ? 'ne … pas + ' : ''}${vb[0]}) ${complDe(vb, neg)} ${exp}.${nv > 1 ? `   [${TEMPS[t].nom}]` : ''}`,
                    s: f, r: [{ tipo: 'texto', v: formasHueco(s, pt, neg), placeholder: 'verbe' }],
                    pasos: [phrase(s, pt, complDe(vb, neg), exp, neg)],
                };
            },
        },
        tableau: {
            label: '📋 Tableau de conjugaison', titulo: 'Conjugue le verbe à toutes les personnes.', cols: 2, alto: 130, max: 6,
            gen: (nv) => {
                const t = pick(TEMPS_NIVEL[nv]);
                const [v] = verbeDe(nv);
                const pers = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
                const formas = pers.map((s) => elidir(`${s} ${formaVerbo(partes(t, s, v), false)}`));
                return {
                    largo: true,
                    e: `«${v}» · ${TEMPS[t].nom}\n${pers.map((s) => `${s === 'il' ? 'il / elle' : s === 'ils' ? 'ils / elles' : s} ____________`).join('\n')}`,
                    s: formas.join(' · '),
                };
            },
        },
        negation: {
            label: '🚫 Forme négative', titulo: 'Écris les phrases à la forme négative.', cols: 1, alto: 40,
            gen: (nv) => {
                const t = pick(TEMPS_NIVEL[nv]);
                const s = pick(LISTA_SUJ), vb = verbeDe(nv), exp = pick(TEMPS[t].exp);
                const pt = partes(t, s, vb[0]);
                const neg = phrase(s, pt, complDe(vb, true), exp, true);
                return { e: phrase(s, pt, complDe(vb, false), exp, false), s: neg, r: [{ tipo: 'texto', v: neg, placeholder: 'ne … pas' }] };
            },
        },
        temps: {
            label: '🔎 Quel temps ?', titulo: 'À quel temps est le verbe ? Choisis la réponse.', cols: 1, alto: 25,
            gen: (nv) => {
                const ts = TEMPS_NIVEL[Math.max(2, nv)];
                const t = pick(ts);
                const s = pick(LISTA_SUJ), vb = verbeDe(nv), exp = pick(TEMPS[t].exp);
                const ops = barajar(ts.map((x) => TEMPS[x].nom));
                return {
                    largo: true, e: `${phrase(s, partes(t, s, vb[0]), vb[1], exp, false)}\n${ops.map((o, i) => `${LETRAS[i]}) ${o}`).join('     ')}`,
                    s: TEMPS[t].nom, r: [{ tipo: 'opcion', v: TEMPS[t].nom, opciones: ops }], pasos: [TEMPS[t].es],
                };
            },
        },
        participe: {
            label: '✅ Participe passé', titulo: 'Écris le participe passé et l’auxiliaire (avoir ou être).', cols: 3, alto: 30,
            gen: () => {
                const [v] = pick(VERBES);
                const aux = AUX_ETRE.includes(v) ? 'être' : 'avoir';
                return { e: v, s: `${participe(v)} (${aux})`, r: [{ etiqueta: 'Participe', tipo: 'texto', v: participe(v) }, { etiqueta: 'Auxiliaire', tipo: 'opcion', v: aux, opciones: ['avoir', 'être'] }] };
            },
        },
    },
};

/* ═══ Vocabulaire ═════════════════════════════════════════════════════════ */

const PALABRAS = TEMAS_VOCAB.flatMap((t) => t.palabras.map((p) => ({ ...p, tema: t.id })));
const sinArticulo = (fr) => fr.replace(/^(le |la |les |l')/, '');
const CATS_VOCAB = [['todos', '📚 Tous les thèmes'], ...TEMAS_VOCAB.map((t) => [`v${t.id}`, t.nombre])];
const palabrasDe = (cat) => (cat && cat !== 'todos' ? PALABRAS.filter((p) => `v${p.tema}` === cat) : PALABRAS);

// Números en letras (ortografía tradicional; también vale con todos los guiones, la de 1990)
const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const D = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
export const nombreFr = (n) => {
    if (n < 20) return U[n];
    if (n < 70) { const d = Math.floor(n / 10), u = n % 10; return u === 0 ? D[d] : u === 1 ? `${D[d]} et un` : `${D[d]}-${U[u]}`; }
    if (n < 80) return n === 71 ? 'soixante et onze' : `soixante-${U[n - 60]}`;
    if (n < 100) return n === 80 ? 'quatre-vingts' : `quatre-vingt-${U[n - 80]}`;
    return 'cent';
};

// El dibujo de la palabra (emoji grande)
// (archivo .js: sin JSX, con React.createElement)
const Emoji = ({ ap, size }) => React.createElement('span', { style: { fontSize: `calc(${size} * 2.2)`, lineHeight: 1 } }, ap.v.emoji);

export const VOCABULAIRE_FR = {
    id: 'vocabulaireFr', nombre: 'Vocabulaire', emoji: '🗂️', color: '#2563eb', etapas: ['primaria', 'eso'],
    desc: 'Las 90 palabras con dibujo del Bingo (animales, comida, casa, escuela…), le / la y los números en letras',
    Visual: Emoji,
    tipos: {
        mot: {
            label: '🖼️ Qu’est-ce que c’est ?', titulo: 'Écris le mot en français avec son article (le, la, l’).', cols: 3, alto: 30, niveles: false, categorias: CATS_VOCAB,
            gen: (nv, cat) => {
                const p = pick(palabrasDe(cat));
                return { e: '', v: { emoji: p.emoji }, s: p.fr, r: [{ tipo: 'texto', v: [p.fr, sinArticulo(p.fr)], placeholder: 'le / la …' }], pasos: [`English: ${p.en}`] };
            },
        },
        article: {
            label: '♀️♂️ Le ou la ?', titulo: 'Le ou la ? Choisis l’article.', cols: 4, alto: 25, niveles: false, categorias: CATS_VOCAB,
            gen: (nv, cat) => {
                const p = pick(palabrasDe(cat).filter((x) => /^(le|la) /.test(x.fr)));
                if (!p) return null;
                const art = p.fr.split(' ')[0];
                return { e: `____ ${sinArticulo(p.fr)}`, v: { emoji: p.emoji }, s: art, r: [{ tipo: 'opcion', v: art, opciones: ['le', 'la'] }] };
            },
        },
        anglais: {
            label: '🇬🇧 → 🇫🇷 Traduis', titulo: 'Traduis le mot anglais en français.', cols: 3, alto: 25, niveles: false, categorias: CATS_VOCAB,
            gen: (nv, cat) => {
                const p = pick(palabrasDe(cat));
                return { e: p.en, s: p.fr, r: [{ tipo: 'texto', v: [p.fr, sinArticulo(p.fr)] }] };
            },
        },
        nombres: {
            label: '🔢 Les nombres', titulo: 'Écris les nombres en lettres.', cols: 2, alto: 30,
            gen: (nv) => {
                const n = nv === 1 ? Math.floor(Math.random() * 21) : nv === 2 ? 15 + Math.floor(Math.random() * 55) : 60 + Math.floor(Math.random() * 41);
                const t = nombreFr(n);
                return { e: String(n), s: t, r: [{ tipo: 'texto', v: [t, t.replace(/ /g, '-')] }] };
            },
        },
        chiffres: {
            label: '🔢 En chiffres', titulo: 'Écris les nombres en chiffres.', cols: 2, alto: 25,
            gen: (nv) => {
                const n = nv === 1 ? Math.floor(Math.random() * 21) : nv === 2 ? 15 + Math.floor(Math.random() * 55) : 60 + Math.floor(Math.random() * 41);
                return { e: nombreFr(n), s: String(n), r: [{ tipo: 'num', v: n }] };
            },
        },
    },
};

/* ═══ Syntaxe (frases de BibliotecaFrances.js) ═══════════════════════════ */

const NIVEL_SYN = { 1: 'debutant', 2: 'intermediaire', 3: 'avance' };
const FUNCIONES = { Sujet: 'le sujet', Verbe: 'le verbe', COD: 'le COD (complément d’objet direct)', COI: 'le COI (complément d’objet indirect)', Attribut: 'l’attribut du sujet' };
const textoFrase = (f) => f.tokens.map((t) => t.text).join(' ').replace(/ ([.,;:!?])/g, '$1').replace(/' /g, "'");

export const SYNTAXE_FR = {
    id: 'syntaxeFr', nombre: 'Syntaxe', emoji: '🧩', color: '#7c3aed', etapas: ['eso'],
    desc: `Las ${FRASES_FR.length} frases analizadas del juego de sintaxis en francés: sujet, verbe, COD, COI, attribut`,
    tipos: {
        fonction: {
            label: '🧩 Trouve la fonction', titulo: 'Recopie le groupe de mots demandé.', cols: 1, alto: 30,
            gen: (nv) => {
                const f = pick(FRASES_FR.filter((x) => x.nivel === NIVEL_SYN[nv]));
                const hay = Object.keys(FUNCIONES).filter((k) => f.tokens.some((t) => t.funcion.includes(k)));
                const fn = pick(hay.filter((k) => k !== 'Verbe' || Math.random() < 0.5));
                const sol = f.tokens.filter((t) => t.funcion.includes(fn)).map((t) => t.text).join(' ').replace(/' /g, "'");
                return { largo: true, e: `${textoFrase(f)}\n→ ${cap(FUNCIONES[fn])} :`, s: sol, r: [{ tipo: 'texto', v: sol }] };
            },
        },
        analyse: {
            label: '🔬 Analyse la phrase', titulo: 'Analyse la phrase : sujet, verbe et compléments.', cols: 1, alto: 60,
            gen: (nv) => {
                const f = pick(FRASES_FR.filter((x) => x.nivel === NIVEL_SYN[nv]));
                const grupos = [];
                f.tokens.forEach((t) => {
                    const fn = t.funcion[0];
                    if (grupos.length && grupos[grupos.length - 1].fn === fn) grupos[grupos.length - 1].txt += ' ' + t.text;
                    else grupos.push({ fn, txt: t.text });
                });
                return { largo: true, e: textoFrase(f), s: grupos.map((g) => `[${g.txt.replace(/' /g, "'")}] ${g.fn}`).join('  ') };
            },
        },
    },
};

/* ═══ Banco de Primaria y ESO ═════════════════════════════════════════════ */

const CATS_BANCO = [
    ...[3, 4, 5, 6].map((c) => [`p${c}`, `🎒 Tout ${c}.º Primaria`]),
    ...[1, 2, 3, 4].map((c) => [`e${c}`, `📘 Tout ${c}.º ESO`]),
    ...FRANCES.map((t, i) => [`t${i}`, `${t.etapa === 'pri' ? 'Pri' : 'ESO'} ${t.curso}.º · ${t.tema}`]),
];
const preguntasDe = (cat) => {
    let temas = FRANCES;
    if (/^p\d$/.test(cat || '')) temas = FRANCES.filter((t) => t.etapa === 'pri' && t.curso === +cat.slice(1));
    else if (/^e\d$/.test(cat || '')) temas = FRANCES.filter((t) => t.etapa === 'eso' && t.curso === +cat.slice(1));
    else if (/^t\d+$/.test(cat || '')) temas = [FRANCES[+cat.slice(1)]].filter(Boolean);
    return temas.flatMap((t) => t.preguntas.map((p) => [t, p]));
};
const origen = (t) => `${t.etapa === 'pri' ? 'Primaria' : 'ESO'} ${t.curso}.º · ${t.tema}`;
const desordenar = (frase) => {
    const pal = frase.replace(/\s*([.?!])$/, '').split(' ');
    let d = barajar(pal);
    for (let i = 0; i < 5 && d.join(' ') === pal.join(' '); i++) d = barajar(pal);
    return d.join(' / ');
};

export const FRANCES_BANCO = {
    id: 'francesBanco', nombre: 'Banco Primaria y ESO', emoji: '📘', color: '#1d4ed8', etapas: ['primaria', 'eso'],
    desc: 'Preguntas por tema y curso: saludos, colores, familia, verbos, negación, passé composé, futur…',
    tipos: {
        test: {
            label: '🔘 Choisis la réponse', titulo: 'Choisis la bonne réponse.', cols: 1, alto: 20, niveles: false, categorias: CATS_BANCO,
            gen: (nv, cat) => {
                const lista = preguntasDe(cat).filter(([, p]) => p[0] !== 'o');
                if (!lista.length) return null;
                const [t, [, enun, ok, malas]] = pick(lista);
                const ops = barajar([ok, ...malas]);
                return {
                    largo: true, e: `${enun}\n${ops.map((o, i) => `${LETRAS[i]}) ${o}`).join(ops.some((o) => o.length > 22) ? '\n' : '     ')}`,
                    s: ok, r: [{ tipo: 'opcion', v: ok, opciones: ops }], pasos: [origen(t)],
                };
            },
        },
        trou: {
            label: '✍️ Complète', titulo: 'Complète avec le mot qui manque.', cols: 1, alto: 20, niveles: false, categorias: CATS_BANCO,
            gen: (nv, cat) => {
                const lista = preguntasDe(cat).filter(([, p]) => p[0] === 'r');
                if (!lista.length) return FRANCES_BANCO.tipos.test.gen(nv, cat);
                const [t, [, enun, ok]] = pick(lista);
                return { e: enun.replace('___', '________'), s: ok, r: [{ tipo: 'texto', v: ok }], pasos: [origen(t)] };
            },
        },
        ordonner: {
            label: '🔀 Remets dans l’ordre', titulo: 'Remets les mots dans l’ordre.', cols: 1, alto: 30, niveles: false, categorias: CATS_BANCO,
            gen: (nv, cat) => {
                let lista = preguntasDe(cat).filter(([, p]) => p[0] === 'o');
                if (!lista.length) lista = preguntasDe('todos').filter(([, p]) => p[0] === 'o');
                const [t, [, , frase]] = pick(lista);
                return { e: desordenar(frase), s: frase, r: [{ tipo: 'texto', v: frase }], pasos: [origen(t)] };
            },
        },
    },
};
