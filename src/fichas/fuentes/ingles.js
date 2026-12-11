// ─────────────────────────────────────────────────────────────────────────────
//  Fuentes de INGLÉS para las fichas (materia «ingles» de motorMaterias.jsx):
//    · TIEMPOS: tiempos verbales con un conjugador propio (presente simple y
//      continuo, pasado simple y continuo, present perfect, will, going to):
//      conjugar, tablas, identificar el tiempo, transformar y expresiones de tiempo.
//    · IRREGULARES: verbos irregulares de BibliotecaIrregularVerbs.js (los mismos
//      del juego Irregular Verbs): tabla, traducción, frases en pasado y participio.
//    · INGLES_BANCO: preguntas del banco de ESO (bancoPreguntas/datos/inglesEso.js)
//      por tema o por curso (gramática y vocabulario).
// ─────────────────────────────────────────────────────────────────────────────
import { bibliotecaIrregularVerbs } from '../../BibliotecaIrregularVerbs';
import { INGLES_ESO } from '../../bancoPreguntas/datos/inglesEso';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETRAS = 'abcdefgh';
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const primera = (f) => String(f).split('/')[0].trim();
const variantes = (f) => String(f).split('/').map((x) => x.trim()).filter(Boolean);

/* ═══ Conjugador ══════════════════════════════════════════════════════════ */

const IRREG = Object.fromEntries(bibliotecaIrregularVerbs.map((v) => [v.baseForm, v]));
const DOBLA = ['run', 'swim', 'stop', 'sit', 'get', 'put', 'shop', 'travel', 'begin', 'plan', 'cut', 'win', 'hit', 'drop', 'chat', 'jog'];
const PLURALES = ['I', 'you', 'we', 'they', 'my friends', 'the children'];
const esTercera = (s) => !PLURALES.includes(s);

const s3 = (v) => {
    if (v === 'have') return 'has';
    if (/(s|sh|ch|x|z|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
};
const ing = (v) => {
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(v) && v !== 'be' && v !== 'see') return v.slice(0, -1) + 'ing';
    if (DOBLA.includes(v)) return v + v.slice(-1) + 'ing';
    return v + 'ing';
};
const ed = (v) => {
    if (/e$/.test(v)) return v + 'd';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
    if (DOBLA.includes(v)) return v + v.slice(-1) + 'ed';
    return v + 'ed';
};
const pasado = (v) => (IRREG[v] ? primera(IRREG[v].pastSimple) : ed(v));
const participio = (v) => (IRREG[v] ? primera(IRREG[v].pastParticiple) : ed(v));
const beP = (s) => (s === 'I' ? 'am' : esTercera(s) ? 'is' : 'are');
const beP_neg = (s) => (s === 'I' ? "'m not" : esTercera(s) ? "isn't" : "aren't");
const wasW = (s) => (s === 'I' || esTercera(s) ? 'was' : 'were');

export const TIEMPOS_INFO = {
    PS: { nom: 'present simple', es: 'presente simple', exp: ['every day', 'on Mondays', 'every weekend', 'twice a week', 'in the morning'] },
    PC: { nom: 'present continuous', es: 'presente continuo', exp: ['now', 'at the moment', 'right now', 'today'] },
    PaS: { nom: 'past simple', es: 'pasado simple', exp: ['yesterday', 'last week', 'two days ago', 'last summer', 'in 2020'] },
    PaC: { nom: 'past continuous', es: 'pasado continuo', exp: ['at 8 o’clock yesterday', 'when the phone rang', 'all yesterday afternoon'] },
    PP: { nom: 'present perfect', es: 'pretérito perfecto', exp: ['this week', 'many times', 'before', 'since Monday', 'this year'] },
    FW: { nom: 'future (will)', es: 'futuro con will', exp: ['tomorrow', 'next year', 'in the future', 'one day'] },
    GT: { nom: 'be going to', es: 'futuro con going to', exp: ['next weekend', 'tomorrow evening', 'this summer', 'next month'] },
};
const TIEMPOS_NIVEL = { 1: ['PS', 'PC'], 2: ['PS', 'PC', 'PaS', 'PaC'], 3: ['PS', 'PC', 'PaS', 'PaC', 'PP', 'FW', 'GT'] };

// Formas: devuelve { f: forma principal, alt: [otras formas válidas (sin contraer)] }
// modo: 'a' afirmativa · 'n' negativa · 'q' pregunta (q devuelve la frase entera)
export function conjugar(t, s, v, modo = 'a') {
    const S = s === 'I' ? 'I' : s;
    if (t === 'PS') {
        if (modo === 'a') return { f: esTercera(s) ? s3(v) : v };
        const aux = esTercera(s) ? 'does' : 'do';
        if (modo === 'n') return { f: `${aux === 'does' ? "doesn't" : "don't"} ${v}`, alt: [`${aux} not ${v}`] };
        return { aux: cap(aux), resto: v };
    }
    if (t === 'PC') {
        if (modo === 'a') return { f: `${beP(s)} ${ing(v)}`, alt: [s === 'I' ? `'m ${ing(v)}` : `'${beP(s).slice(1)} ${ing(v)}`] };
        if (modo === 'n') return { f: s === 'I' ? `am not ${ing(v)}` : `${beP_neg(s)} ${ing(v)}`, alt: [`${beP(s)} not ${ing(v)}`, ...(s === 'I' ? [`'m not ${ing(v)}`] : [])] };
        return { aux: cap(beP(s)), resto: ing(v) };
    }
    if (t === 'PaS') {
        if (modo === 'a') return { f: pasado(v), alt: IRREG[v] ? variantes(IRREG[v].pastSimple) : [] };
        if (modo === 'n') return { f: `didn't ${v}`, alt: [`did not ${v}`] };
        return { aux: 'Did', resto: v };
    }
    if (t === 'PaC') {
        if (modo === 'a') return { f: `${wasW(s)} ${ing(v)}` };
        if (modo === 'n') return { f: `${wasW(s)}n't ${ing(v)}`, alt: [`${wasW(s)} not ${ing(v)}`] };
        return { aux: cap(wasW(s)), resto: ing(v) };
    }
    if (t === 'PP') {
        const h = esTercera(s) ? 'has' : 'have';
        const parts = IRREG[v] ? variantes(IRREG[v].pastParticiple) : [ed(v)];
        if (modo === 'a') return { f: `${h} ${parts[0]}`, alt: parts.slice(1).map((p) => `${h} ${p}`) };
        if (modo === 'n') return { f: `${h}n't ${parts[0]}`, alt: [`${h} not ${parts[0]}`] };
        return { aux: cap(h), resto: parts[0] };
    }
    if (t === 'FW') {
        if (modo === 'a') return { f: `will ${v}` };
        if (modo === 'n') return { f: `won't ${v}`, alt: [`will not ${v}`] };
        return { aux: 'Will', resto: v };
    }
    // GT
    if (modo === 'a') return { f: `${beP(s)} going to ${v}` };
    if (modo === 'n') return { f: s === 'I' ? `am not going to ${v}` : `${beP_neg(s)} going to ${v}`, alt: [`${beP(s)} not going to ${v}`] };
    return { aux: cap(beP(s)), resto: `going to ${v}` };
}

// Verbos con un complemento natural (regulares e irregulares)
const VERBOS = [
    ['play', 'football'], ['watch', 'TV'], ['study', 'English'], ['work', 'in a shop'], ['live', 'in Madrid'], ['walk', 'to school'],
    ['cook', 'dinner'], ['clean', 'the kitchen'], ['visit', 'the museum'], ['listen', 'to music'], ['help', 'the teacher'],
    ['travel', 'by train'], ['carry', 'the bags'], ['dance', 'at the party'], ['use', 'the computer'], ['wash', 'the car'], ['tidy', 'the classroom'],
    ['go', 'to the park'], ['eat', 'a sandwich'], ['drink', 'orange juice'], ['write', 'a letter'], ['read', 'a comic'], ['buy', 'bread'],
    ['see', 'a film'], ['make', 'a cake'], ['run', 'in the park'], ['take', 'photos'], ['do', 'the homework'], ['speak', 'English'],
    ['drive', 'a car'], ['draw', 'a picture'], ['swim', 'in the sea'], ['sing', 'a song'], ['ride', 'a bike'], ['meet', 'friends in the park'],
    ['find', 'the keys'], ['build', 'a sandcastle'], ['catch', 'the bus'], ['teach', 'Maths'], ['wear', 'a uniform'], ['sleep', 'at a friend’s house'],
];
const SUJETOS = ['I', 'you', 'he', 'she', 'we', 'they', 'Tom', 'my sister', 'Laura', 'my friends', 'the children', 'Mr Brown'];
// Infantil/Primaria (nivel 1): regulares y los irregulares más sencillos
const verboDe = (nv) => pick(VERBOS.filter(([v]) => nv > 1 || !IRREG[v] || IRREG[v].level === 'sencillo'));
const frase = (s, forma, compl, exp) => `${cap(s)} ${forma} ${compl}${exp ? ' ' + exp : ''}.`;
const alternativas = (c) => [c.f, ...(c.alt || [])];

/* ═══ TIEMPOS ═════════════════════════════════════════════════════════════ */

export const TIEMPOS = {
    id: 'tiempos', nombre: 'Tiempos verbales', emoji: '⏳', color: '#1565C0', etapas: ['primaria', 'eso'],
    desc: 'Presente simple y continuo, pasado simple y continuo, present perfect, will y going to',
    tipos: {
        conjugar: {
            label: '✍️ Complete the sentence', titulo: 'Complete the sentences with the correct form of the verb.', cols: 1, alto: 30,
            gen: (nv) => {
                const t = pick(TIEMPOS_NIVEL[nv]);
                const modo = nv === 1 ? 'a' : pick(['a', 'a', 'n']);
                const s = pick(SUJETOS), [v, compl] = verboDe(nv), exp = pick(TIEMPOS_INFO[t].exp);
                const c = conjugar(t, s, v, modo);
                const pista = `(${modo === 'n' ? 'not ' : ''}${v})`;
                return {
                    e: `${cap(s)} ________ ${pista} ${compl} ${exp}.${nv > 1 ? `   [${TIEMPOS_INFO[t].nom}]` : ''}`,
                    s: c.f, r: [{ tipo: 'texto', v: alternativas(c), placeholder: 'verb' }],
                    pasos: [frase(s, c.f, compl, exp)],
                };
            },
        },
        tabla: {
            label: '📋 Conjugation table', titulo: 'Complete the table.', cols: 2, alto: 120, max: 6,
            gen: (nv) => {
                const t = pick(TIEMPOS_NIVEL[nv]);
                const [v] = verboDe(nv);
                const pers = ['I', 'you', 'he', 'we', 'they'];
                const modo = nv === 3 ? pick(['a', 'n']) : 'a';
                const formas = pers.map((p) => conjugar(t, p, v, modo).f);
                return {
                    largo: true,
                    e: `«${v}» · ${TIEMPOS_INFO[t].nom}${modo === 'n' ? ' (negative)' : ''}\n${pers.map((p) => `${p === 'he' ? 'he / she / it' : p} ____________`).join('\n')}`,
                    s: pers.map((p, i) => `${p === 'he' ? 'he/she/it' : p} ${formas[i]}`).join(' · '),
                };
            },
        },
        pregunta: {
            label: '❓ Make questions', titulo: 'Write questions with these words.', cols: 1, alto: 40,
            gen: (nv) => {
                const t = pick(TIEMPOS_NIVEL[Math.max(2, nv)]);
                const s = pick(SUJETOS.filter((x) => x !== 'I')), [v, compl] = verboDe(nv), exp = pick(TIEMPOS_INFO[t].exp);
                const c = conjugar(t, s, v, 'q');
                const q = `${c.aux} ${s} ${c.resto} ${compl} ${exp}?`;
                return { e: `${s} / ${v} / ${compl} / ${exp}   [${TIEMPOS_INFO[t].nom}]`, s: q, r: [{ tipo: 'texto', v: q, placeholder: 'question' }] };
            },
        },
        negativa: {
            label: '🚫 Make it negative', titulo: 'Rewrite the sentences in the negative.', cols: 1, alto: 40,
            gen: (nv) => {
                const t = pick(TIEMPOS_NIVEL[Math.max(2, nv)]);
                const s = pick(SUJETOS), [v, compl] = verboDe(nv), exp = pick(TIEMPOS_INFO[t].exp);
                const a = conjugar(t, s, v, 'a'), n = conjugar(t, s, v, 'n');
                return {
                    e: frase(s, a.f, compl, exp),
                    s: frase(s, n.f, compl, exp),
                    r: [{ tipo: 'texto', v: alternativas(n).map((f) => frase(s, f, compl, exp)), placeholder: 'negative' }],
                };
            },
        },
        identificar: {
            label: '🔎 Which tense?', titulo: 'Which tense is it? Choose the answer.', cols: 1, alto: 25,
            gen: (nv) => {
                const ts = TIEMPOS_NIVEL[nv];
                const t = pick(ts);
                const s = pick(SUJETOS), [v, compl] = verboDe(nv), exp = pick(TIEMPOS_INFO[t].exp);
                const modo = nv === 1 ? 'a' : pick(['a', 'n']);
                const c = conjugar(t, s, v, modo);
                const ops = barajar([t, ...barajar(TIEMPOS_NIVEL[3].filter((x) => x !== t)).slice(0, nv === 1 ? 1 : 3)]).map((x) => TIEMPOS_INFO[x].nom);
                return {
                    largo: true, e: `${frase(s, c.f, compl, exp)}\n${ops.map((o, i) => `${LETRAS[i]}) ${o}`).join('     ')}`,
                    s: TIEMPOS_INFO[t].nom, r: [{ tipo: 'opcion', v: TIEMPOS_INFO[t].nom, opciones: ops }],
                    pasos: [`${TIEMPOS_INFO[t].nom} = ${TIEMPOS_INFO[t].es}`],
                };
            },
        },
        expresiones: {
            label: '🕒 Time expressions', titulo: 'Which tense goes with each time expression?', cols: 2, alto: 25,
            gen: (nv) => {
                const ts = TIEMPOS_NIVEL[nv].filter((t) => !(nv > 1 && t === 'PS' && Math.random() < 0.3));
                const t = pick(ts);
                const exp = pick(TIEMPOS_INFO[t].exp);
                const ops = barajar([...new Set(ts.map((x) => TIEMPOS_INFO[x].nom))]).slice(0, 4);
                if (!ops.includes(TIEMPOS_INFO[t].nom)) ops[0] = TIEMPOS_INFO[t].nom;
                // «today», «tomorrow»… pueden ir con varios: solo las que no son ambiguas
                if (['today', 'tomorrow', 'this year', 'this week'].includes(exp)) return null;
                return { e: `«${exp}»`, s: TIEMPOS_INFO[t].nom, r: [{ tipo: 'opcion', v: TIEMPOS_INFO[t].nom, opciones: barajar(ops) }], pasos: [TIEMPOS_INFO[t].es] };
            },
        },
        formas: {
            label: '🔤 -s / -ing / -ed', titulo: 'Write the form of the verb.', cols: 3, alto: 25,
            gen: (nv) => {
                const [v] = pick(VERBOS);
                const f = pick(nv === 1 ? ['s', 'ing'] : ['s', 'ing', 'ed']);
                const val = f === 's' ? s3(v) : f === 'ing' ? ing(v) : pasado(v);
                const etiqueta = f === 's' ? 'he/she/it' : f === 'ing' ? '-ing' : 'past simple';
                return { e: `${v} → ${etiqueta}`, s: val, r: [{ tipo: 'texto', v: val }] };
            },
        },
    },
};

/* ═══ IRREGULARES ═════════════════════════════════════════════════════════ */

const verbosNivel = (nv) => bibliotecaIrregularVerbs.filter((v) => (nv === 1 ? v.level === 'sencillo' : nv === 2 ? v.level !== 'dificil' : true));
const COMPL = Object.fromEntries(VERBOS);

export const IRREGULARES = {
    id: 'irregulares', nombre: 'Irregular verbs', emoji: '🔁', color: '#0d47a1', etapas: ['primaria', 'eso'],
    desc: `Los ${bibliotecaIrregularVerbs.length} verbos irregulares del juego Irregular Verbs: tabla, traducción, pasado y participio`,
    tipos: {
        tabla: {
            label: '📋 Complete the table', titulo: 'Complete the table: base form · past simple · past participle · meaning.', cols: 1, alto: 0, max: 20,
            gen: (nv) => {
                const v = pick(verbosNivel(nv));
                const cols = [['Base', v.baseForm], ['Past', v.pastSimple], ['Participle', v.pastParticiple], ['Meaning', v.translation]];
                const dada = nv === 3 ? Math.floor(Math.random() * 4) : Math.random() < 0.7 ? 0 : 3;
                return {
                    e: cols.map(([, x], i) => (i === dada ? x : '__________')).join('   ·   '),
                    s: cols.map(([, x]) => x).join(' · '),
                    r: cols.filter((_, i) => i !== dada).map(([et, x]) => ({ etiqueta: et, tipo: 'texto', v: variantes(x) })),
                };
            },
        },
        traducir: {
            label: '🇪🇸 → 🇬🇧 Translate', titulo: 'Write the verb in English (base form).', cols: 3, alto: 25, max: 18,
            gen: (nv) => {
                const v = pick(verbosNivel(nv));
                const validos = bibliotecaIrregularVerbs.filter((x) => x.translation === v.translation).map((x) => x.baseForm);
                return { e: v.translation, s: validos.join(' / '), r: [{ tipo: 'texto', v: validos }] };
            },
        },
        pasado: {
            label: '⏪ Past simple', titulo: 'Complete with the past simple.', cols: 1, alto: 25,
            gen: (nv) => {
                const v = pick(verbosNivel(nv).filter((x) => COMPL[x.baseForm]));
                if (!v) return null;
                const s = pick(SUJETOS), exp = pick(TIEMPOS_INFO.PaS.exp);
                return { e: `${cap(s)} ________ (${v.baseForm}) ${COMPL[v.baseForm]} ${exp}.`, s: v.pastSimple, r: [{ tipo: 'texto', v: variantes(v.pastSimple) }] };
            },
        },
        participio: {
            label: '✅ Present perfect', titulo: 'Complete with the present perfect (have / has + participle).', cols: 1, alto: 25,
            gen: (nv) => {
                const v = pick(verbosNivel(nv).filter((x) => COMPL[x.baseForm]));
                if (!v) return null;
                const s = pick(SUJETOS), c = conjugar('PP', s, v.baseForm, 'a');
                return { e: `${cap(s)} ________ (${v.baseForm}) ${COMPL[v.baseForm]} ${pick(TIEMPOS_INFO.PP.exp)}.`, s: c.f, r: [{ tipo: 'texto', v: alternativas(c) }] };
            },
        },
        regular: {
            label: '⚖️ Regular or irregular?', titulo: 'Is the verb regular or irregular? Write its past simple.', cols: 2, alto: 30,
            gen: (nv) => {
                const irr = Math.random() < 0.5;
                const v = irr ? pick(verbosNivel(nv)).baseForm : pick(VERBOS.filter(([x]) => !IRREG[x]))[0];
                const p = pasado(v);
                return { e: v, s: `${irr ? 'irregular' : 'regular'} → ${irr ? IRREG[v].pastSimple : p}`, r: [{ etiqueta: 'Type', tipo: 'opcion', v: irr ? 'irregular' : 'regular', opciones: ['regular', 'irregular'] }, { etiqueta: 'Past', tipo: 'texto', v: irr ? variantes(IRREG[v].pastSimple) : p }] };
            },
        },
    },
};

/* ═══ Banco de ESO por temas ══════════════════════════════════════════════ */

const CATS_BANCO = [
    ...[1, 2, 3, 4].map((c) => [`c${c}`, `📘 Todo ${c}.º ESO`]),
    ...INGLES_ESO.map((t, i) => [`t${i}`, `${t.curso}.º · ${t.tema}`]),
];
const preguntasDe = (cat) => {
    if (!cat || cat === 'todos') return INGLES_ESO.flatMap((t) => t.preguntas.map((p) => [t, p]));
    if (cat[0] === 'c') return INGLES_ESO.filter((t) => t.curso === +cat.slice(1)).flatMap((t) => t.preguntas.map((p) => [t, p]));
    const t = INGLES_ESO[+cat.slice(1)];
    return t ? t.preguntas.map((p) => [t, p]) : [];
};

export const INGLES_BANCO = {
    id: 'inglesBanco', nombre: 'Gramática y vocabulario ESO', emoji: '📘', color: '#283593', etapas: ['eso'],
    desc: 'Preguntas por tema y curso: tiempos verbales, modales, condicionales, pasiva, vocabulario…',
    tipos: {
        test: {
            label: '🔘 Elegir la respuesta', titulo: 'Choose the correct answer.', cols: 1, alto: 20, niveles: false, categorias: CATS_BANCO,
            gen: (nv, cat) => {
                const [t, [, enun, ok, malas]] = pick(preguntasDe(cat));
                const ops = barajar([ok, ...malas]);
                return {
                    largo: true, e: `${enun}\n${ops.map((o, i) => `${LETRAS[i]}) ${o}`).join(ops.some((o) => o.length > 22) ? '\n' : '     ')}`,
                    s: ok, r: [{ tipo: 'opcion', v: ok, opciones: ops }], pasos: [`${t.curso}.º ESO · ${t.tema}`],
                };
            },
        },
        rellenar: {
            label: '✍️ Rellenar el hueco', titulo: 'Fill in the gap.', cols: 1, alto: 20, niveles: false, categorias: CATS_BANCO,
            gen: (nv, cat) => {
                const lista = preguntasDe(cat).filter(([, p]) => p[0] === 'r');
                if (!lista.length) return INGLES_BANCO.tipos.test.gen(nv, cat); // tema sin huecos: pregunta de elegir
                const [t, [, enun, ok]] = pick(lista);
                return { e: enun.replace('___', '________'), s: ok, r: [{ tipo: 'texto', v: ok }], pasos: [`${t.curso}.º ESO · ${t.tema}`] };
            },
        },
    },
};
