// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · LENGUA EXTRANJERA II: INGLÉS y FRANCÉS · Ordinaria 2026 y
//  Modelo orientativo 2027 (Universidad de Zaragoza).
//  Las preguntas y los criterios son los oficiales. Respuestas: las del
//  documento de criterios en Inglés 2026; en el resto (Francés 2026 solo publica
//  criterios generales y los modelos no traen solucionario) son de Pikt.
//  Los textos de prensa con derechos de autor (Atmos, The Guardian…) no se
//  copian: se resumen y se enlaza el examen oficial. El de vie-publique.fr
//  tiene licencia abierta (Licence Ouverte de l’État francés) y va completo.
//  Las dos lenguas comparten estructura: se montan con examenIdioma().
// ─────────────────────────────────────────────────────────────────────────────
const URL_OFICIAL = 'https://academico.unizar.es/acceso-admision-grado/pau/exame';

const INSTR = {
    ing: 'Seis ejercicios en tres partes, todos en inglés. 1.1, 1.2 y 2.1 se basan en el texto. En 1.2 se eligen 3 de 4 preguntas, en 2.2 y 2.3 dos de tres, y en la redacción una de dos tareas (120-160 palabras). El borrador se tacha y se marca con la palabra «DRAFT».',
    fra: 'Seis ejercicios en tres partes, todos en francés. 1.1, 1.2 y 2.1 se basan en el texto. En 1.2 se eligen 3 de 4 preguntas, en 2.2 y 2.3 dos de tres, y en la redacción una de dos opciones (120-160 palabras). Solo se responde en el tríptico del examen.',
};

const CONSIGNAS = {
    ing: {
        vf: 'Add True or False, quoting the relevant information from the text to justify your answer.',
        preg: 'Choose THREE of the following questions and answer them according to the information given in the text. Use your own words.',
        lex: 'Find words or phrases in the text which mean the same as the ones below.',
        gram: 'Fill in the gap in TWO of the following sentences using ONE of the four options (a, b, c, d) given in each.',
        trans: 'Rewrite TWO of the following sentences using the word or phrase given below each of them.',
        red: 'Choose ONE of the following tasks and write between 120 and 160 words.',
        vfEt: 'True or False?', vfOp: ['True', 'False'],
    },
    fra: {
        vf: 'Dites si les trois affirmations suivantes sont vraies ou fausses, d’après le texte. Justifiez votre réponse en citant un passage du texte.',
        preg: 'Répondez seulement à TROIS des questions suivantes avec des informations du texte, en utilisant vos propres mots.',
        lex: 'Cherchez dans le texte le mot ou l’expression qui correspond aux définitions suivantes.',
        gram: 'Choisissez l’option convenable pour compléter seulement DEUX des phrases suivantes.',
        trans: 'Récrivez seulement DEUX de ces phrases du texte, en suivant les consignes données.',
        red: 'Choisissez l’une des deux options de rédaction proposées ci-dessous (120-160 mots).',
        vfEt: 'Vrai ou faux ?', vfOp: ['Vrai', 'Faux'],
    },
};

// d: { id, asig, anio, conv, oficial (respuestas oficiales), texto, temaTexto, vf[{af, ok, cita}],
//      preg[{q, a}], lex[{pista, resp[]}], gram[{q, op[4], ok, expl}], trans[{q, a, expl}],
//      red[{t, tipo, modelo, esquema}] }
function examenIdioma(d) {
    const C = CONSIGNAS[d.asig];
    const ing = d.asig === 'ing';
    const quien = d.oficial ? 'Respuesta del documento oficial de criterios' : 'Respuesta modelo de Pikt';
    const nota = d.oficial ? undefined : 'Respuestas de Pikt: la universidad solo publica los criterios generales de corrección de este examen.';
    const P = `${d.id}-`;
    const letras = ['a', 'b', 'c', 'd'];
    return {
        id: d.id, asig: d.asig, anio: d.anio, conv: d.conv, instr: INSTR[d.asig],
        grupos: [['1.1'], ['1.2'], ['2.1'], ['2.2'], ['2.3'], ['3']],
        lectura: 15, repaso: 5,
        texto: d.texto,
        ejercicios: [
            {
                id: `${P}1.1`, n: '1.1', pts: 1.5, min: 10, nivel: 1, bloque: 'idi_vf', conTexto: true, nota,
                tema: `Verdadero o falso · ${d.temaTexto}`, titulo: ing ? 'True or False' : 'Vrai ou faux',
                previos: ['Localizar en el texto el párrafo de cada afirmación', 'Fijarse en los matices (todos/algunos, siempre, solo, no)', 'Copiar la cita literal, recortando con (…) lo que no hace falta'],
                enun: C.vf,
                aps: d.vf.map((v, i) => ({
                    l: `1.1.${i + 1}`, pts: 0.5, t: v.af,
                    res: [{ et: C.vfEt, opciones: C.vfOp, ok: v.ok ? 0 : 1 }],
                    sol: [`${C.vfOp[v.ok ? 0 : 1]}: «${v.cita}»`, ...(v.expl ? [v.expl] : [])],
                    crit: [['Verdadero/falso correcto con la cita literal que lo justifica', 0.25], ['Cita bien recortada: ni parcial ni demasiado corta o larga', 0.25]],
                })),
                clave: 'Busca la palabra clave de cada afirmación en el texto y compara con lupa: casi siempre la trampa está en un matiz. Sin cita, la respuesta vale 0.',
                trampas: ['Responder sin cita o justificar con tus palabras o con el número de línea.', ing ? 'Escribir «Verdadero» o «V»: solo valen T/F o True/False.' : 'Citar un fragmento que no demuestra lo que dice la afirmación.', 'Cita demasiado larga (copiar el párrafo entero) o demasiado corta: restan hasta 0,25.'],
            },
            {
                id: `${P}1.2`, n: '1.2', pts: 2.4, min: 18, nivel: 2, bloque: 'idi_preguntas', conTexto: true, elegirAps: 3, nota,
                tema: `Preguntas abiertas · ${d.temaTexto}`, titulo: ing ? 'Answer in your own words' : 'Répondez avec vos propres mots',
                previos: ['Parafrasear: sinónimos, cambiar el orden y la estructura', 'Responder solo con información del texto', 'Frases completas y bien puntuadas'],
                enun: C.preg,
                aps: d.preg.map((p, i) => ({
                    l: `1.2.${i + 1}`, pts: 0.8, t: p.q,
                    sol: [`${quien}: ${p.a}`, 'Compara la tuya: ¿dice lo mismo con otras palabras? ¿Te falta alguna parte de la respuesta o añades algo que no está en el texto?'],
                    crit: [['Comprensión: información completa y correcta, sin añadir nada que no esté en el texto', 0.5], ['Corrección lingüística, con tus propias palabras (sin copiar frases del texto)', 0.3]],
                })),
                clave: 'Elige las tres preguntas cuya respuesta encuentres antes en el texto. Localiza la información, cierra el texto y explícala con tus palabras en dos o tres frases.',
                trampas: ['Copiar frases literales del texto.', 'Responder las cuatro: solo corrigen las tres primeras.', 'Dejar a medias una pregunta doble (qué… y por qué…).'],
            },
            {
                id: `${P}2.1`, n: '2.1', pts: 1, min: 6, nivel: 1, bloque: 'idi_lexico', conTexto: true, nota,
                tema: 'Vocabulario del texto', titulo: ing ? 'Find the words in the text' : 'Cherchez dans le texte',
                previos: ['Categoría gramatical de la pista (verbo, nombre, adjetivo…)', 'La respuesta se copia con la misma forma que en el texto'],
                enun: C.lex,
                aps: [{
                    l: '', pts: 1, t: 'Escribe la palabra del texto para cada pista (0,25 cada una).',
                    res: d.lex.map((x, i) => ({ et: `2.1.${i + 1}. ${x.pista}`, texto: x.resp })),
                    sol: d.lex.map((x, i) => `2.1.${i + 1}. ${x.pista} → ${x.resp[0]}${x.expl ? ` (${x.expl})` : ''}`),
                    crit: d.lex.map((x, i) => [`2.1.${i + 1}: ${x.resp[0]}`, 0.25]),
                }],
                clave: 'Fíjate en la forma de la pista: si es un participio o un -ing, la palabra del texto también lo será. Sustitúyela en la frase del texto para comprobarlo.',
                trampas: ['Dar otra forma de la palabra (otro tiempo, singular/plural…).', 'Dar una palabra más general (hiperónimo).'],
            },
            {
                id: `${P}2.2`, n: '2.2', pts: 0.5, min: 3, nivel: 1, bloque: 'idi_gramatica', elegirAps: 2, nota,
                tema: 'Gramática · elección múltiple', titulo: ing ? 'Fill in the gap' : 'Choisissez l’option',
                previos: d.previosGram,
                enun: C.gram,
                aps: d.gram.map((g, i) => ({
                    l: `2.2.${i + 1}`, pts: 0.25, t: g.q,
                    res: [{ et: 'Opción', opciones: g.op.map((o, k) => `${letras[k]}) ${o}`), ok: g.ok }],
                    sol: [`${letras[g.ok]}) ${g.op[g.ok]}. ${g.expl}`],
                    crit: [['Opción correcta', 0.25]],
                })),
                clave: 'Descarta primero las opciones con errores de forma; después comprueba la que queda con el resto de la frase.',
                trampas: ['Responder las tres: solo cuentan las dos primeras.'],
            },
            {
                id: `${P}2.3`, n: '2.3', pts: 0.6, min: 4, nivel: 2, bloque: 'idi_transformacion', elegirAps: 2, nota,
                tema: 'Transformación gramatical', titulo: ing ? 'Rewrite the sentences' : 'Récrivez les phrases',
                previos: d.previosTrans,
                enun: C.trans,
                aps: d.trans.map((x, i) => ({
                    l: `2.3.${i + 1}`, pts: 0.3, t: x.q,
                    sol: [`${quien}: ${x.a}`, x.expl],
                    crit: [['Estructura pedida bien aplicada', 0.2], ['El resto de la frase es correcto y no cambia el significado', 0.1]],
                })),
                clave: 'Identifica qué estructura te piden por la consigna o por el comienzo dado, y cambia todo lo que arrastra (tiempos, pronombres, concordancias).',
                trampas: ['Cambiar el significado de la frase.', 'Olvidar algún cambio que arrastra la transformación (pronombres, concordancias, tiempos).'],
            },
            {
                id: `${P}3`, n: '3', pts: 4, min: 29, nivel: 2, bloque: 'idi_redaccion', elegirAps: 1, nota: 'Redacción modelo de Pikt (o de la universidad si así se indica). Hay muchas respuestas válidas.',
                tema: 'Producción escrita (120-160 palabras)', titulo: ing ? 'Written production' : 'Production écrite',
                previos: ['Estructura del tipo de texto (e-mail formal/informal, texto de opinión)', 'Conectores de adición, contraste y conclusión', 'Registro adecuado al destinatario'],
                enun: C.red,
                aps: d.red.map((x, i) => ({
                    l: `3.${i + 1}`, pts: 4, t: x.t,
                    sol: [`Plan: ${x.esquema}`, `${x.oficial ? 'Modelo de la universidad' : 'Modelo de Pikt'} (${x.tipo}):\n${x.modelo}`],
                    crit: [['Adecuación: tipo de texto, tema y propósito (si no se ajusta, el ejercicio vale 0)', 1], ['Organización: coherencia, cohesión y presentación', 1.5], ['Corrección y variedad: gramática, vocabulario y ortografía', 1.5]],
                })),
                clave: 'Dedica 2 minutos al esquema (introducción, dos ideas, cierre), escribe el borrador y deja 5 minutos para pasarlo a limpio contando palabras.',
                trampas: ['No hacer el tipo de texto pedido o salirse del tema: 0 puntos.', 'Copiar frases del texto del examen.', 'Pasarse de 160 palabras o quedarse muy por debajo de 120.'],
            },
        ],
    };
}

export const EXAMENES_IDIOMAS = [
    // ═══════════════════════════ INGLÉS · 2026 ORDINARIA ═══════════════════════════
    examenIdioma({
        id: 'ing-2026-ord', asig: 'ing', anio: 2026, conv: 'Ordinaria', oficial: true, temaTexto: 'videojuegos y medio ambiente',
        texto: {
            titulo: 'How video games can inspire a green new world',
            fuente: 'Adaptado de «From pixels to politics», Atmos. Resumen de Pikt.',
            url: URL_OFICIAL,
            resumen: 'El texto explica cómo los videojuegos pueden despertar conciencia ecológica. Uno de los organizadores de una gran marcha por el clima en Nueva York (2014) cofundó una iniciativa con la industria del videojuego que organiza talleres en línea («green game jams») en los que las empresas diseñan juegos con temas sostenibles, con la idea de formar una generación de ciudadanos más ecologistas.\n\nAdemás, los propios jugadores juegan de forma «sostenible» en los juegos de mundo abierto, que dejan mucha libertad: una investigadora de Cambridge jugó a un Zelda sin usar productos animales (como vegana) y lo comentó en Reddit, y un aficionado a las aves se dedicó a observar pájaros con unos prismáticos virtuales en Red Dead Redemption 2, un juego con tanta fauna que, según algunos investigadores, mejora el conocimiento de la naturaleza.\n\nLa conclusión es que los videojuegos son espacios para experimentar y despiertan el sentido de la aventura, algo necesario para imaginar un mundo más verde.',
        },
        vf: [
            { af: 'Open-world games aim to limit players’ freedom to make the experience more challenging.', ok: false, cita: '… open-world games based on free exploration. The genre often employs natural landscapes which facilitate extensive player choice.' },
            { af: 'The hero of the Zelda games is a vegan character.', ok: false, cita: 'Michelle Westerlaken, a researcher at the University of Cambridge, decided to play The Legend of Zelda: Breath of the Wild as a vegan.', expl: 'Quien juega como vegana es la investigadora, no el protagonista del juego.' },
            { af: 'Researchers suggest that some video games can increase knowledge about nature.', ok: true, cita: 'This [Red Dead Redemption 2] was the perfect game to do so, overflowing with so much wildlife that researchers say it improves knowledge of natural phenomena.' },
        ],
        preg: [
            { q: 'What is the purpose of a “green game jam”?', a: 'In a “green game jam”, companies try to find new ways to devise products where sustainability is important, regarding both the narrative of the game and the way it is played.' },
            { q: 'What does Michelle Westerlaken’s experience suggest about video games as spaces for experimentation?', a: 'That video games may provide players with more chances than real-world societies to experiment with practices such as veganism.' },
            { q: 'How did Red Dead Redemption 2 allow Nicholas Lund to express his interest in nature?', a: 'RDR 2 gave Lund the opportunity to explore the rich birdlife offered by the world of the game.' },
            { q: 'Why are video games important when thinking about environmental change?', a: 'Because they help us experiment with more sustainable ways of life and appreciate the natural world as part of an engrossing adventure.' },
        ],
        lex: [
            { pista: 'chose, resolved', resp: ['decided'] },
            { pista: 'obey, stick to', resp: ['follow'] },
            { pista: 'taken, delivered', resp: ['transported'] },
            { pista: 'promoting, fostering', resp: ['encouraging'] },
        ],
        previosGram: ['Despite / In spite of + -ing; although + oración', 'Phrasal verbs (throw away)', 'Present perfect continuous: have/has been + -ing'],
        gram: [
            { q: '_______ generating billions of dollars annually, the gaming industry is less prestigious than the film industry.', op: ['Despite of', 'Despite', 'In spite of the fact that', 'Although'], ok: 1, expl: '«Despite» va seguido de -ing (generating). «Despite of» no existe; «in spite of the fact that» y «although» necesitan sujeto y verbo conjugado.' },
            { q: 'I sold all my games after my grandma threw ____________ my Nintendo Switch.', op: ['away', 'up', 'down', 'under'], ok: 0, expl: '«Throw away» = tirar a la basura.' },
            { q: 'How long ___________ video games?', op: ['since you play', 'have you being playing', 'did you used to play', 'have you been playing'], ok: 3, expl: '«How long» + present perfect continuous: have you been playing. «Being» y «did you used» son errores de forma.' },
        ],
        previosTrans: ['Consejo con condicional: If I were you, I would(n’t)…', 'Estilo indirecto de preguntas: asked + if + orden afirmativo, tiempos hacia atrás', 'Pasiva en presente continuo: am/is/are being + participio'],
        trans: [
            { q: 'You shouldn’t play games on school nights.\nIf I …', a: 'If I were you, I wouldn’t play games on school nights.', expl: 'Un consejo (should) se transforma en «If I were you, I would/wouldn’t…».' },
            { q: 'My brother asked me, “Can you help me beat this game?”\nMy brother asked …', a: 'My brother asked me if I could help him beat that game.', expl: 'Pregunta sí/no → if/whether; can → could; you → I; me → him; this → that; orden afirmativo.' },
            { q: 'The invention of virtual reality is transforming video game companies.\nVideo game companies …', a: 'Video game companies are being transformed by the invention of virtual reality.', expl: 'Pasiva del presente continuo: are being + transformed; el sujeto activo pasa a complemento con «by».' },
        ],
        red: [
            {
                t: 'Your name is Susan, and playing video games is an important part of your life. Write an email to your favourite video game company. Suggest one or two ways they could make their games more environmentally friendly or educational.',
                tipo: 'e-mail formal', oficial: true,
                esquema: 'saludo formal → quién eres y por qué escribes → sugerencia 1 → sugerencia 2 → cierre agradeciendo → despedida formal.',
                modelo: 'Dear Sir or Madam,\nMy name is Susan and I have been playing video games for most of my life. I wish to thank you for designing some of my favourite games of all time. Your work is so important to me that I wanted to share a couple of ideas to make your games even more meaningful, especially for younger gamers.\nFirstly, there are not many games out there that raise awareness of sustainability issues. If games introduced missions related to recycling or building sustainable cities, players would reflect on the consequences of their choices in an interactive way.\nSecondly, games can be fun and educational at the same time. Learning can be integrated through puzzles and challenges based on history, science, or mathematics.\nI truly believe that video games can inspire positive change, and your company has the experience, talent, and means to make this possible.\nThank you for considering my ideas.\nKind regards,\nSusan',
            },
            {
                t: 'Write an opinion essay on the following statement: “Video games have the power to change the way people think about the real world”.',
                tipo: 'opinion essay', oficial: true,
                esquema: 'introducción con tu postura → argumento 1 (decisiones y habilidades) → argumento 2 (empatía) → conclusión que retoma la postura.',
                modelo: 'For decades, video games have been seen by many as a worthless form of entertainment with no connection to reality. Nevertheless, I wish to argue that video games can also inspire positive change in the real world.\nTo begin with, the decisions we make in a game have consequences. Therefore, players learn about critical thinking, co-operation, and problem-solving, all of which are fundamental skills in professional and educational settings.\nFurthermore, newer video games tend to emphasise narrative and character development. If gamers identify with characters and experience their struggles, they will develop greater empathy and understanding. This can only lead to better social relations beyond the screen.\nIn conclusion, it is very simplistic to see video games as no more than leisure activities. When companies challenge assumptions and employ thoughtful artists to design their projects, they ultimately encourage players to face real-world problems.',
            },
        ],
    }),

    // ═══════════════════════ INGLÉS · MODELO ORIENTATIVO 2027 ═══════════════════════
    examenIdioma({
        id: 'ing-2027-mod', asig: 'ing', anio: 2027, conv: 'Modelo orientativo', oficial: false, temaTexto: 'Rosalía y la ópera',
        texto: {
            titulo: 'Rosalía’s “Berghain” is a thunderous hit – but is it opera?',
            fuente: 'Adaptado de un artículo de The Guardian. Resumen de Pikt.',
            url: URL_OFICIAL,
            resumen: 'El texto analiza «Berghain», el primer single de Lux, el cuarto disco de Rosalía. En una lista de éxitos llena de pop convencional, la canción llama la atención por ser oscura y dramática, con orquesta, canto operístico y letra en alemán y en español.\n\nRecuerda que la artista siempre ha mezclado estilos (pop con flamenco, después ritmos caribeños y latinos) y que estudió música clásica; en el disco participan la Orquesta Sinfónica de Londres, un coro catalán y cantantes de fado y flamenco. Björk, que colabora en la canción, elogia su valentía. Los aficionados a la música clásica están divididos: unos valoran que acerque la clásica a un público joven y otros dicen que no es ópera, porque usa amplificación y efectos de sonido modernos.\n\nUna cantante de ópera, Sarah Khan, se hizo viral en TikTok cantándola en estilo operístico y elogió la técnica y el alemán de Rosalía. Muchos comentaristas destacan su mirada femenina, frente al punto de vista masculino de la mayoría de las óperas. Conclusión: Rosalía cruza estilos sin miedo y acerca tradiciones antiguas a públicos nuevos.',
        },
        vf: [
            { af: 'Rosalía is trained in flamenco but not in classical music.', ok: false, cita: 'Her new record focuses more on classical music, which she studied at music school.' },
            { af: 'People who love classical music all admire “Berghain”.', ok: false, cita: 'Classical music fans are also keen on the single yet seem more divided (…)', expl: '«Divided»: no todos la admiran; unos la defienden y otros dicen que no es ópera.' },
            { af: '“Berghain” mirrors most operas in terms of story and point of view.', ok: false, cita: '(…) the distinctly feminine perspective of the song in comparison with the male point of view of most operas.' },
        ],
        preg: [
            { q: 'Why is it difficult to define the type of music that Rosalía makes?', a: 'Because she keeps combining genres: she started with pop influenced by flamenco, then explored Caribbean and Latin rhythms, and now she mixes classical music with fado and flamenco.' },
            { q: 'Why has “Berghain” been described by some as a piece of classical music?', a: 'Because it features a symphony orchestra, a choir and operatic singing, and Rosalía has a classical music education, so many listeners recognise opera in it.' },
            { q: 'Why do some people believe “Berghain” is not a good example of classical music?', a: 'Some critics argue that real opera is never amplified and does not use modern sound effects, which are an essential part of the song.' },
            { q: 'What content created by a professional opera performer has spread rapidly and widely, and what is it about?', a: 'A TikTok video by the opera singer Sarah Khan, in which she performs “Berghain” in a traditional operatic style and praises Rosalía’s vocal training and her German.' },
        ],
        lex: [
            { pista: 'ordinary, monotonous', resp: ['dull'], expl: '«a dull hero story»' },
            { pista: 'defenders, promoters', resp: ['supporters'] },
            { pista: 'difficult, demanding', resp: ['challenging'] },
            { pista: 'managing, handling', resp: ['dealing', 'dealing with'], expl: '«dealing with the fear and anger»' },
        ],
        previosGram: ['Comparativos: more + adjetivo + than; as + adjetivo + as', 'Phrasal verbs: get along (with)', 'There used to be (existencia en el pasado)'],
        gram: [
            { q: 'Singing in a foreign language is ___________ it seems.', op: ['as difficult than', 'as easier as', 'more difficult than', 'less easily as'], ok: 2, expl: 'Comparativo de superioridad: more + adjetivo largo + than. Las otras mezclan estructuras (as… than, as easier as, less easily as).' },
            { q: 'Rosalía and Björk get ____________ since they recorded together.', op: ['up', 'off', 'upon', 'along'], ok: 3, expl: '«Get along» = llevarse bien.' },
            { q: 'In the past, ___________ to be more listeners of classical music.', op: ['there used', 'it used', 'there were', 'there weren’t'], ok: 0, expl: '«There used to be» expresa que algo existía antes. «There were to be» o «it used to be more listeners» no tienen sentido.' },
        ],
        previosTrans: ['Despite + -ing / Despite the fact that + oración', 'Preguntas indirectas: wanted to know + partícula + orden afirmativo', 'Unless = if … not'],
        trans: [
            { q: 'Although she has many critics, Rosalía has sold millions of albums.\nDespite …', a: 'Despite having many critics, Rosalía has sold millions of albums. (También: Despite the fact that she has many critics, …)', expl: '«Despite» va seguido de -ing o de un nombre, nunca de una oración con sujeto (salvo «despite the fact that»).' },
            { q: '“How long have you been singing in German?”, the reporter asked Rosalía.\nThe reporter wanted to know …', a: 'The reporter wanted to know how long Rosalía had been singing in German.', expl: 'Present perfect continuous → past perfect continuous; you → she/Rosalía; orden afirmativo y sin signo de interrogación.' },
            { q: 'If you don’t practice every day, you will never become a good piano player.\nUnless …', a: 'Unless you practise every day, you will never become a good piano player.', expl: '«Unless» ya es negativo (= if … not): el verbo va en afirmativa.' },
        ],
        red: [
            {
                t: 'Your name is Robert and music is your passion. You and your best friend have tickets for the next Coachella Music Festival in California. However, the festival has been cancelled and Ticketmaster refuses to give you a full refund. Write a complaint email to Ticketmaster.',
                tipo: 'e-mail formal de queja',
                esquema: 'Dear Sir or Madam → motivo de la queja → qué ha pasado con el reembolso → por qué es injusto → qué pides y en qué plazo → Yours faithfully.',
                modelo: 'Dear Sir or Madam,\nI am writing to complain about the way your company has dealt with the cancellation of the Coachella Music Festival. My best friend and I bought two tickets in January, and we were extremely disappointed when we heard that the festival would not take place.\nHowever, what upset me most was your reply. When I asked for my money back, I was told that only part of the price would be refunded because of booking and service fees. In my opinion, this is unacceptable: we did not cancel the event, so we should not have to pay for it.\nTherefore, I would like to request a full refund for both tickets, including all fees, within the next fourteen days. Otherwise, I will have no choice but to contact a consumer protection organisation.\nI look forward to hearing from you.\nYours faithfully,\nRobert',
            },
            {
                t: 'Your name is Robert and music is your passion. Your favourite artists are playing this August at the Coachella Music Festival in California, but your best friend, Susan, prefers to spend the summer travelling around Europe. Send her an email to convince her to go to Coachella with you.',
                tipo: 'e-mail informal para convencer',
                esquema: 'Hi Susan → la noticia → razones para ir (música, experiencia, plan compartido) → responder a su objeción (Europa, dinero) → pedir respuesta → despedida cariñosa.',
                modelo: 'Hi Susan,\nHow are you? I’ve got some amazing news: my favourite artists are playing at Coachella this August, and I really want you to come with me!\nI know you were planning to travel around Europe, but just think about it. Coachella is a once-in-a-lifetime experience. We could listen to incredible live music, dance under the desert sky and meet people from all over the world. Besides, we have been talking about a trip to California since we were at school!\nIf money is a problem, don’t worry. I’ve found a cheap campsite near the festival, and we could share the costs. Europe will still be there next summer, but this line-up won’t happen again.\nSo, what do you say? Please think about it and let me know before Friday, because tickets are selling out fast.\nLots of love,\nRobert',
            },
        ],
    }),

    // ═══════════════════════════ FRANCÉS · 2026 ORDINARIA ═══════════════════════════
    examenIdioma({
        id: 'fra-2026-ord', asig: 'fra', anio: 2026, conv: 'Ordinaria', oficial: false, temaTexto: 'los ritmos escolares',
        texto: {
            titulo: 'Rythmes scolaires : que propose la Convention citoyenne sur les temps de l’enfant ?',
            fuente: 'D’après vie-publique.fr, 27/11/2025 (Licence Ouverte / Open Licence).',
            url: URL_OFICIAL,
            cuerpo: `« Comment mieux structurer les différents temps de la vie quotidienne des enfants afin qu’ils soient plus favorables à leurs apprentissages, à leur développement et à leur santé ? » C’est dans le cadre de la Convention citoyenne sur les temps de l’enfant que 130 citoyens tirés au sort ont répondu à cette question.

Semaine de cinq jours du lundi au vendredi, début des journées de cours à 9 heures au collège et au lycée, durée des cours de 45 minutes dans le secondaire... Le rapport de la Convention citoyenne sur les temps de l’enfant qui a été publié le 23 novembre 2025 par le Conseil économique, social et environnemental (CESE) propose de réformer les temps scolaires et extrascolaires des enfants et des adolescents.

Le temps scolaire remis en cause
Les citoyens ont principalement exprimé leurs préoccupations sur le quotidien des enfants à l’école, en particulier sur l’organisation du temps scolaire.
• Des journées d’enfants dictées par les adultes. Le rapport souligne que les horaires scolaires sont largement déterminés par les impératifs logistiques, institutionnels et économiques pour correspondre au quotidien des adultes. Résultat : les journées sont jugées denses, et entre 20 % et 30 % des enfants souffrent d’un déficit chronique de sommeil.
• Un rythme scolaire mal adapté aux besoins biologiques des enfants. Le rapport rappelle que le pic d’efficacité des enfants se situe vers 9h30, alors que les cours débutent souvent dès 8h. Ils proposent un meilleur équilibre entre tous les temps de vie de l’enfant, afin de favoriser un sommeil suffisant.
• Une pression scolaire omniprésente. Les notes, les classements et la culture de la performance créeraient une pression importante sur les élèves. Les citoyens décrivent des enfants stressés, en comparaison permanente, sous le poids d’exigences scolaires et parentales parfois très fortes.
• Des acteurs éducatifs mal dotés. Le rapport alerte également sur le manque de moyens humains et financiers dans tout le système éducatif : enseignants, animateurs, éducateurs… Une pénurie qui empêche la prise en charge globale des temps de l’enfant.

Après plusieurs mois d’ateliers, de débats et d’auditions, les citoyens ont formulé 20 propositions. Elles visent globalement à redéfinir la journée scolaire et l’organisation des temps de vie de l’enfant, par exemple en proposant de respecter une alternance de sept semaines de cours et de deux semaines de vacances.

D’autres propositions portent encore sur la réduction des temps de transport qui pèsent sur le quotidien des élèves.`,
        },
        vf: [
            { af: 'Les personnes qui ont répondu à la question de la Convention citoyenne ont été choisies au hasard.', ok: true, cita: '130 citoyens tirés au sort ont répondu à cette question' },
            { af: 'Le rapport de la Convention citoyenne conseille de ne pas modifier l’horaire des activités réalisées en dehors de l’école.', ok: false, cita: 'Le rapport (…) propose de réformer les temps scolaires et extrascolaires des enfants et des adolescents.' },
            { af: 'C’est vers 9h30 que les étudiants apprennent le mieux.', ok: true, cita: 'Le rapport rappelle que le pic d’efficacité des enfants se situe vers 9h30' },
        ],
        preg: [
            { q: 'Si le quotidien des enfants à l’école est dicté par l’adulte, que se passe-t-il ?', a: 'Comme les horaires sont organisés selon les besoins des adultes, les journées des enfants sont trop chargées et beaucoup d’entre eux (entre 20 et 30 %) ne dorment pas assez.' },
            { q: 'Quelle est la conséquence de la pression scolaire sur les enfants ?', a: 'Les élèves vivent stressés et se comparent sans cesse aux autres, à cause des notes, des classements et des exigences très fortes de l’école et de leurs parents.' },
            { q: 'Pourquoi les acteurs éducatifs sont-ils mal dotés ?', a: 'Parce qu’il manque du personnel et de l’argent dans tout le système éducatif ; ce manque empêche de s’occuper de l’enfant de manière globale.' },
            { q: 'Que propose la Convention citoyenne sur le transport des élèves ?', a: 'Elle propose de diminuer la durée des trajets, car ils alourdissent la journée des élèves.' },
        ],
        lex: [
            { pista: 'Propices, bénéfiques.', resp: ['favorables'] },
            { pista: 'Établissement de l’enseignement secondaire qui accueille des élèves âgés de 15 à 18 ans.', resp: ['lycée', 'le lycée'] },
            { pista: 'Discussions, organisées et dirigées, autour d’un thème.', resp: ['débats'] },
            { pista: 'Périodes d’arrêt légal de travail dans les établissements scolaires fixées selon un calendrier.', resp: ['vacances'] },
        ],
        previosGram: ['Pronoms y / en / le / lui: répondre à quelque chose → y', 'Imparfait: radical du « nous » du présent + -ais, -ait, -aient', 'Pronoms toniques après préposition: moi, toi, lui, elle, nous, vous, eux, elles'],
        gram: [
            { q: 'Remplacez les éléments soulignés (à cette question) par un pronom : 130 citoyens tirés au sort ……… ont répondu.', op: ['en', 'y', 'l’', 'lui'], ok: 1, expl: '« Répondre à quelque chose » → y (lui sería para una persona: répondre à quelqu’un).' },
            { q: 'Imparfait de l’indicatif : Les cours ……… souvent dès 8h.', op: ['débuteront', 'débuteraient', 'débutaient', 'ont débuté'], ok: 2, expl: 'Imparfait: début- + -aient. Las otras son futur, conditionnel y passé composé.' },
            { q: 'Remplacez les éléments soulignés (les adultes) par un pronom : Des journées d’enfants dictées par ………', op: ['ils', 'eux', 'les', 'soi'], ok: 1, expl: 'Tras una preposición (par) va el pronom tonique: eux.' },
        ],
        previosTrans: ['Singular: le/la, son/sa/ses, concordancia del verbo', 'Preguntas con inversión: Qui… -ils ? / Que… ?', 'Futur simple: infinitif + -ai, -as, -a, -ons, -ez, -ont'],
        trans: [
            { q: 'Mettez toute la phrase au singulier : Les citoyens ont principalement exprimé leurs préoccupations sur le quotidien des enfants à l’école.', a: 'Le citoyen a principalement exprimé sa préoccupation (ses préoccupations) sur le quotidien de l’enfant à l’école.', expl: 'Hay que pasar al singular todo lo que pueda: le citoyen, a exprimé, sa préoccupation, de l’enfant.' },
            { q: 'Posez la question sur les éléments soulignés (des enfants stressés) : Les citoyens décrivent des enfants stressés.', a: 'Qui les citoyens décrivent-ils ? (También: Que décrivent les citoyens ?)', expl: 'Se pregunta por el complemento directo; con sujeto nominal, inversión compleja: les citoyens décrivent-ils.' },
            { q: 'Mettez la phrase suivante au futur simple : D’autres propositions portent encore sur la réduction des temps de transport qui pèsent sur le quotidien des élèves.', a: 'D’autres propositions porteront encore sur la réduction des temps de transport qui pèseront sur le quotidien des élèves.', expl: 'Los dos verbos cambian: porter → porteront; peser → pèseront (con è).' },
        ],
        red: [
            {
                t: 'Rédigez un texte d’opinion sur les activités extrascolaires des adolescents.',
                tipo: 'texte d’opinion',
                esquema: 'introducción con la pregunta y tu postura → ventajas (D’abord, De plus) → inconvenientes (Cependant) → conclusión (En conclusion).',
                modelo: 'Aujourd’hui, beaucoup d’adolescents passent leurs après-midi entre le cours de musique, l’entraînement de football et les cours d’anglais. Ces activités extrascolaires sont-elles vraiment positives ? À mon avis, oui, à condition de ne pas en abuser.\nD’abord, elles permettent de découvrir de nouvelles passions et de développer des qualités comme l’effort, la patience ou le travail en équipe. De plus, elles sont l’occasion de se faire des amis en dehors du lycée.\nCependant, quand l’emploi du temps est trop chargé, les jeunes n’ont plus le temps de se reposer ni de faire leurs devoirs. Ils finissent la semaine fatigués et stressés.\nEn conclusion, je pense que les activités extrascolaires sont très enrichissantes, mais il faut les choisir avec soin et garder du temps libre pour ne rien faire.',
            },
            {
                t: 'Écrivez un e-mail pour proposer à votre meilleur(e) ami(e) de pratiquer une activité sportive ou culturelle ensemble.',
                tipo: 'e-mail informel',
                esquema: 'Salut… → la propuesta → detalles prácticos (dónde, cuándo, precio) → por qué os conviene → proponer una fecha → despedida (Grosses bises).',
                modelo: 'Salut Léa,\nComment ça va ? Je t’écris parce que j’ai une idée géniale : et si on s’inscrivait ensemble au club d’escalade de notre quartier ?\nJ’y suis allée samedi dernier pour une séance d’essai et j’ai adoré. Les moniteurs sont très sympas et il y a des cours pour les débutants le mardi et le jeudi de 18 h à 19 h 30. En plus, ce n’est pas cher : 25 euros par mois pour les étudiants.\nJe pense que ce serait parfait pour nous : on pourrait faire du sport, se détendre après les cours et passer plus de temps ensemble. Tu dis toujours que tu veux bouger un peu plus, non ?\nSi ça te tente, on peut y aller ensemble samedi prochain pour essayer. Réponds-moi vite !\nGrosses bises,\nMarta',
            },
        ],
    }),

    // ═══════════════════════ FRANCÉS · MODELO ORIENTATIVO 2027 ═══════════════════════
    examenIdioma({
        id: 'fra-2027-mod', asig: 'fra', anio: 2027, conv: 'Modelo orientativo', oficial: false, temaTexto: 'la economía circular',
        texto: {
            titulo: 'Les jeunes sont plus sensibles à l’économie circulaire',
            fuente: 'Texto del modelo orientativo (sin fuente indicada). Resumen de Pikt.',
            url: URL_OFICIAL,
            resumen: 'El texto explica la economía circular, que se opone al modelo lineal tradicional (extraer materias primas, producir, consumir y destruir el residuo): busca mejorar cada etapa, por ejemplo con el ecodiseño y devolviendo el producto desechado al proceso de producción. Su objetivo final es pasar de vender «bienes» a ofrecer un «uso»: una empresa belga, Tale Me, alquila ropa infantil, lo que alarga la vida de prendas que se usan muy poco y además crea lazos sociales entre los usuarios.\n\nEste modelo responde a un consumo mundial que se duplicará y interesa a las empresas que usan materias primas escasas, pero el reciclaje no es suficientemente rentable, así que los poderes públicos deben impulsarlo. Hace falta cambiar nuestra forma de consumir: los jóvenes, acostumbrados al mundo digital y a los servicios, lo aceptan mejor que el resto de la población, más difícil de convencer; esa tarea corresponde a los poderes públicos y a las empresas.\n\nAun así, los consumidores están cada vez más sensibilizados. Grandes grupos como Michelin renuevan automáticamente los neumáticos de los camiones de las empresas de transporte, lo que les anima a fabricar neumáticos más duraderos. El modelo es más fácil en los servicios, pero se extenderá a otros sectores a medida que suba el precio de las materias primas.',
        },
        vf: [
            { af: 'L’économie circulaire ressemble beaucoup au mode de production classique.', ok: false, cita: 'L’économie circulaire va à l’encontre du cycle de production linéaire traditionnel' },
            { af: 'L’activité de Tale Me favorise le contact entre les consommateurs.', ok: true, cita: 'l’échange permet de créer du lien social entre les usagers' },
            { af: 'Les personnes âgées acceptent très bien l’économie circulaire.', ok: false, cita: 'Les jeunes (…) sont plus habitués à une logique de services, mais le reste de la population est plus difficile à convaincre.' },
        ],
        preg: [
            { q: 'Pourquoi l’économie circulaire est-elle plus écologique que l’économie traditionnelle ?', a: 'Parce qu’au lieu de jeter les produits à la fin de leur vie, elle les réutilise dans la production et cherche à améliorer chaque étape, par exemple grâce à l’écoconception, ce qui économise des matières premières.' },
            { q: 'Que faut-il pour que l’économie circulaire s’impose ?', a: 'Il faut changer profondément notre manière de consommer, et que l’État adopte des mesures pour encourager ce modèle, car le recyclage seul n’est pas assez rentable.' },
            { q: 'Qui a la fonction de persuader la population des avantages de l’économie circulaire ?', a: 'Les pouvoirs publics, mais aussi les entreprises, qui savent que les matières premières risquent de disparaître.' },
            { q: 'Pourquoi l’économie circulaire pourrait-elle se généraliser dans d’autres secteurs dans le futur ?', a: 'Parce que les matières premières seront de plus en plus chères, ce qui rendra ce modèle intéressant aussi en dehors des services.' },
        ],
        lex: [
            { pista: 'Produit rejeté, qui n’est plus utile ; résidu.', resp: ['déchet', 'le déchet'] },
            { pista: 'Dernier, final.', resp: ['ultime'] },
            { pista: 'Amener quelqu’un, par le raisonnement ou par des preuves tirées de l’expérience, à adopter une attitude, à faire un choix.', resp: ['convaincre'] },
            { pista: 'Véhicules poids lourds.', resp: ['camions', 'gros camions'] },
        ],
        previosGram: ['Passé composé con avoir: le participe ne s’accorde pas avec le sujet', 'Pronom COD: le, la, les delante del infinitivo', 'Imparfait des verbes pronominaux: se sentaient'],
        gram: [
            { q: 'Passé composé : Cette activité ……… un double intérêt.', op: ['ai présenté', 'a présentée', 'a présenté', 'présentait'], ok: 2, expl: 'Con «avoir», el participio no concuerda con el sujeto: a présenté. «Ai» es de je; «présentait» es imparfait.' },
            { q: 'Remplacez les éléments soulignés (ce modèle) par un pronom : … des mesures visant à ……… promouvoir.', op: ['le', 'lui', 'en', 'se'], ok: 0, expl: '«Promouvoir quelque chose» lleva complemento directo masculino singular → le, delante del infinitivo.' },
            { q: 'Imparfait : Les grands groupes se ……… concernés par ce nouveau mode de développement.', op: ['sont sentis', 'sentiraient', 'sentiront', 'sentaient'], ok: 3, expl: 'Imparfait de se sentir: ils se sentaient. Las otras son passé composé, conditionnel y futur.' },
        ],
        previosTrans: ['Conditionnel présent: radical del futur + -ais, -ait, -aient', 'Singular: le consommateur est sensibilisé, cette question', 'Pronombres COD (la) delante del infinitivo'],
        trans: [
            { q: 'Mettez au conditionnel présent : L’entreprise ne vend plus ce qu’elle produit, mais prend en charge les besoins de son client.', a: 'L’entreprise ne vendrait plus ce qu’elle produit (produirait), mais prendrait en charge les besoins de son client.', expl: 'vendre → vendrait; prendre → prendrait (radical del futur + terminaciones del imparfait).' },
            { q: 'Mettez au singulier toute la phrase : Malgré tout, les consommateurs sont de plus en plus sensibilisés à ces questions.', a: 'Malgré tout, le consommateur est de plus en plus sensibilisé à cette question.', expl: 'Cambian el sujeto, el verbo, la concordancia del participio y el demostrativo (ces → cette).' },
            { q: 'Remplacez les éléments soulignés (l’économie circulaire) par un pronom : Malgré tout, les populations ont de plus en plus tendance à privilégier l’économie circulaire.', a: 'Malgré tout, les populations ont de plus en plus tendance à la privilégier.', expl: '«Privilégier quelque chose» → COD femenino singular → la, delante del infinitivo del que depende.' },
        ],
        red: [
            {
                t: 'Rédigez un texte d’opinion sur les conséquences de la consommation excessive.',
                tipo: 'texte d’opinion',
                esquema: 'introducción y postura → consecuencia 1 (planeta) → consecuencia 2 (personas) → soluciones (Pourtant) → conclusión.',
                modelo: 'Nous vivons dans une société où l’on achète sans cesse : des vêtements, des téléphones, des objets dont nous n’avons pas vraiment besoin. À mon avis, cette consommation excessive a des conséquences graves.\nTout d’abord, elle épuise les ressources de la planète. Pour fabriquer tous ces produits, il faut extraire des matières premières qui ne sont pas infinies, et ensuite les déchets s’accumulent.\nEnsuite, elle a un impact sur notre bien-être. Beaucoup de gens travaillent davantage pour acheter plus, mais ils ne sont pas plus heureux pour autant.\nPourtant, il existe des solutions : on peut louer, réparer, acheter d’occasion ou recycler.\nEn conclusion, je crois qu’il est urgent de changer nos habitudes. Consommer moins, mais mieux, est la meilleure façon de protéger la planète et les générations futures.',
            },
            {
                t: 'Écrivez un e-mail pour sensibiliser votre meilleur(e) ami(e) à l’économie circulaire et au recyclage.',
                tipo: 'e-mail informel',
                esquema: 'Coucou… → por qué escribes → qué es y gestos concretos → ventajas (planeta y dinero) → propuesta para hacer juntos → despedida.',
                modelo: 'Coucou Hugo,\nJ’espère que tu vas bien. Hier, en cours d’économie, on a parlé de l’économie circulaire et ça m’a fait penser à toi… et à ton armoire pleine de vêtements que tu ne mets jamais !\nL’idée est simple : au lieu de jeter, on réutilise. On peut réparer son vélo au lieu d’en acheter un nouveau, louer des objets qu’on utilise peu ou donner une seconde vie aux vêtements en les vendant d’occasion. Et bien sûr, il faut trier nos déchets pour qu’ils soient recyclés.\nCe n’est pas seulement bon pour la planète : c’est aussi plus économique ! Avec l’argent économisé, on pourrait se payer un concert cet été.\nÇa te dit de commencer ce week-end ? On pourrait aller ensemble au marché aux puces pour vendre ce que tu ne portes plus.\nÀ bientôt,\nClara',
            },
        ],
    }),
];
