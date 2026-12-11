// ─────────────────────────────────────────────────────────────────────────────
//  Fuentes de HISTORIA para las fichas (materia «historia» de motorMaterias.jsx):
//    · IMPERIOS: los 20 imperios del juego Imperios (components/imperios_historicos-v3.json):
//      preguntas (fechas, religión, características, crecimiento, caída), países
//      actuales y ordenar en el tiempo.
//    · PERSONAJES: los personajes de ¿Quién es quién? histórico (personajesHistoricos.js):
//      ¿quién soy? con pistas, línea del tiempo, ¿a qué se dedicaba?, siglos.
// ─────────────────────────────────────────────────────────────────────────────
import IMPERIOS_DATOS from '../../components/imperios_historicos-v3.json';
import { PERSONAJES_HISTORICOS, anioTexto } from '../../personajesHistoricos';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const muestra = (arr, k) => barajar(arr).slice(0, k);
const LETRAS = 'abcdefgh';
const lineasOpciones = (ops) => ops.map((o, i) => `${LETRAS[i]}) ${o}`).join(ops.some((o) => o.length > 22) ? '\n' : '     ');

// Siglo de un año en números romanos (negativo = a.C.)
const ROMANOS = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const romano = (n) => { let s = ''; let x = n; for (const [v, r] of [[40, 'XL'], ...ROMANOS]) while (x >= v) { s += r; x -= v; } return s; };
export const siglo = (anio) => {
    const n = Math.floor((Math.abs(anio) - 1) / 100) + 1;
    return { n, txt: `${romano(n)}${anio < 0 ? ' a.C.' : ''}` };
};

/* ═══ IMPERIOS ════════════════════════════════════════════════════════════ */

// Año de inicio para ordenar en el tiempo (los textos de fechas del juego no son uniformes)
const INICIO = {
    'Antiguo Egipto': -3100, 'Imperio Babilonio': -1792, 'Antigua Grecia': -1200, 'Imperio Persa (Aqueménida)': -550,
    'Dinastía Han (China)': -202, 'Imperio Romano': -27, 'Civilización Maya': 250, 'Imperio Gupta': 319,
    'Imperio Bizantino (Romano de Oriente)': 395, 'Califato Abasí': 750, 'Imperio Carolingio': 768, 'Imperio Jemer': 802,
    'Imperio Mongol': 1206, 'Imperio Otomano': 1299, 'Imperio Azteca (Mexica)': 1325, 'Imperio Inca': 1438,
    'Imperio Español': 1492, 'Shogunato Tokugawa (Periodo Edo)': 1603,
};
const ASPECTOS = { fechas: '📅 Fechas', religion: '🛕 Religión', caracteristicas: '🏛️ Características', crecimiento: '📈 Crecimiento', caida: '📉 Caída' };
const CATS_IMPERIOS = [['todos', '🌍 Todos los imperios'], ...Object.entries(ASPECTOS)];
const corta = (n) => n.replace(/\s*\(.*\)$/, '');
// Nivel 1 (Primaria): las civilizaciones más conocidas
const CONOCIDOS = ['Antiguo Egipto', 'Imperio Romano', 'Antigua Grecia', 'Imperio Inca', 'Imperio Azteca (Mexica)', 'Civilización Maya', 'Imperio Español', 'Imperio Mongol'];
const imperiosNivel = (nv) => IMPERIOS_DATOS.filter((i) => nv > 1 || CONOCIDOS.includes(i.nombre));

export const IMPERIOS = {
    id: 'imperios', nombre: 'Imperios y civilizaciones', emoji: '🏛️', color: '#92400e', etapas: ['primaria', 'eso', 'bach'],
    desc: `Los ${IMPERIOS_DATOS.length} imperios del juego Imperios: fechas, religión, características, auge, caída y países actuales`,
    tipos: {
        test: {
            label: '🔘 Preguntas', titulo: 'Elige la respuesta correcta.', cols: 1, alto: 20, max: 15, categorias: CATS_IMPERIOS,
            gen: (nv, cat) => {
                const imp = pick(imperiosNivel(nv));
                const aspecto = cat && cat !== 'todos' ? cat : pick(Object.keys(ASPECTOS));
                const q = imp[aspecto];
                if (!q?.opciones) return null;
                const ops = barajar(q.opciones.map((o) => o.texto));
                const ok = q.opciones.find((o) => o.correcta).texto;
                // Si la pregunta no nombra el imperio («…la metrópoli del imperio»), va delante
                const nombrado = q.pregunta.toLowerCase().includes(corta(imp.nombre).toLowerCase().replace(/^(imperio|antiguo|antigua|civilización) /, ''));
                return { largo: true, e: `${nombrado ? '' : `${imp.nombre}. `}${q.pregunta}\n${lineasOpciones(ops)}`, s: ok, r: [{ tipo: 'opcion', v: ok, opciones: ops }], pasos: [`${imp.nombre} · ${ASPECTOS[aspecto]}`] };
            },
        },
        paises: {
            label: '🗺️ Países actuales', titulo: '¿Qué país actual formó parte de cada imperio o civilización?', cols: 1, alto: 20,
            gen: (nv) => {
                const imp = pick(imperiosNivel(nv));
                const ok = pick(imp.paisesActuales);
                const otros = [...new Set(IMPERIOS_DATOS.filter((i) => i !== imp).flatMap((i) => i.paisesActuales))].filter((p) => !imp.paisesActuales.includes(p));
                const ops = barajar([ok, ...muestra(otros, 3)]);
                return { largo: true, e: `${imp.nombre}\n${lineasOpciones(ops)}`, s: ok, r: [{ tipo: 'opcion', v: ok, opciones: ops }], pasos: [`Países actuales: ${imp.paisesActuales.join(', ')}`] };
            },
        },
        cronologia: {
            label: '⏳ Ordenar en el tiempo', titulo: 'Ordena del más antiguo al más moderno (escribe las letras).', cols: 1, alto: 35, max: 6,
            gen: (nv) => {
                const k = [3, 4, 5][nv - 1];
                const lista = muestra(Object.keys(INICIO).filter((n) => nv > 1 || CONOCIDOS.includes(n)), k);
                const orden = [...lista].sort((a, b) => INICIO[a] - INICIO[b]);
                const letras = orden.map((n) => LETRAS[lista.indexOf(n)]);
                return {
                    largo: true, e: lista.map((n, i) => `${LETRAS[i]}) ${corta(n)}`).join('     '),
                    s: letras.join(' → '),
                    r: [{ tipo: 'texto', v: [letras.join(''), letras.join(','), letras.join(', '), letras.join('-'), letras.join(' ')], placeholder: 'a, b, c…' }],
                    pasos: [orden.map((n) => `${corta(n)} (${anioTexto(INICIO[n])})`).join(' → ')],
                };
            },
        },
        cualPrimero: {
            label: '⚖️ ¿Cuál empezó antes?', titulo: '¿Cuál de los dos empezó antes?', cols: 2, alto: 25,
            gen: (nv) => {
                const [a, b] = muestra(Object.keys(INICIO).filter((n) => nv > 1 || CONOCIDOS.includes(n)), 2);
                const ok = INICIO[a] < INICIO[b] ? corta(a) : corta(b);
                const ops = [corta(a), corta(b)];
                return { largo: true, e: `${LETRAS[0]}) ${ops[0]}\n${LETRAS[1]}) ${ops[1]}`, s: ok, r: [{ tipo: 'opcion', v: ok, opciones: ops }], pasos: [`${corta(a)}: ${anioTexto(INICIO[a])} · ${corta(b)}: ${anioTexto(INICIO[b])}`] };
            },
        },
    },
};

/* ═══ PERSONAJES ══════════════════════════════════════════════════════════ */

const CATS_PERS = [['todos', '👥 Todos'], ['mandatario', '👑 Mandatarios y líderes'], ['artista', '🎨 Artistas'], ['cientifico', '🔬 Científicos']];
const personajesDe = (cat) => (cat && cat !== 'todos' ? PERSONAJES_HISTORICOS.filter((p) => p.categoria === cat) : PERSONAJES_HISTORICOS);
// Nombres válidos: completo o cualquiera de sus palabras importantes (Napoleón, Bonaparte…)
const NO_NOMBRE = /^(de|del|da|van|von|la|el|y|i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiv|xvi|magno|grande)$/i;
const nombresValidos = (p) => [p.nombre, ...p.nombre.split(/\s+/).filter((w) => w.length > 2 && !NO_NOMBRE.test(w))];
const vida = (p) => `${anioTexto(p.nac)}${p.fall != null ? ` – ${anioTexto(p.fall)}` : ''}`;

export const PERSONAJES = {
    id: 'personajes', nombre: 'Personajes históricos', emoji: '👑', color: '#0f766e', etapas: ['primaria', 'eso', 'bach'],
    desc: `Los ${PERSONAJES_HISTORICOS.length} personajes de ¿Quién es quién? histórico: mandatarios, artistas y científicos`,
    tipos: {
        quien: {
            label: '🕵️ ¿Quién soy?', titulo: '¿Quién soy? Lee las pistas y escribe el nombre.', cols: 1, alto: 25, categorias: CATS_PERS,
            gen: (nv, cat) => {
                const p = pick(personajesDe(cat));
                const pistas = [`${p.campo}`, `${p.pais}`, ...(nv < 3 ? [`${p.epoca}`] : []), ...muestra(p.datos, [3, 2, 1][nv - 1])];
                const nombres = nv === 1 ? barajar([p.nombre, ...muestra(personajesDe(cat).filter((x) => x !== p), 3).map((x) => x.nombre)]) : null;
                return {
                    largo: true,
                    e: `${pistas.map((x) => `• ${x}`).join('\n')}${nombres ? `\n${lineasOpciones(nombres)}` : ''}`,
                    s: p.nombre,
                    r: [nombres ? { tipo: 'opcion', v: p.nombre, opciones: nombres } : { tipo: 'texto', v: nombresValidos(p), placeholder: 'nombre' }],
                    pasos: [vida(p)],
                };
            },
        },
        linea: {
            label: '📏 Línea del tiempo', titulo: 'Ordena a estos personajes por la fecha en que nacieron (escribe las letras).', cols: 1, alto: 35, max: 6, categorias: CATS_PERS,
            gen: (nv, cat) => {
                const k = [3, 4, 5][nv - 1];
                const lista = muestra(personajesDe(cat), k);
                if (new Set(lista.map((p) => p.nac)).size < k) return null;
                const orden = [...lista].sort((a, b) => a.nac - b.nac);
                const letras = orden.map((p) => LETRAS[lista.indexOf(p)]);
                return {
                    largo: true, e: lista.map((p, i) => `${LETRAS[i]}) ${p.nombre}`).join('     '),
                    s: letras.join(' → '),
                    r: [{ tipo: 'texto', v: [letras.join(''), letras.join(','), letras.join(', '), letras.join('-'), letras.join(' ')], placeholder: 'a, b, c…' }],
                    pasos: [orden.map((p) => `${p.nombre} (${anioTexto(p.nac)})`).join(' → ')],
                };
            },
        },
        oficio: {
            label: '🎓 ¿A qué se dedicaba?', titulo: '¿A qué se dedicaba cada personaje?', cols: 2, alto: 25, categorias: CATS_PERS,
            gen: (nv, cat) => {
                const p = pick(personajesDe(cat));
                // Distractores de otra categoría (un pintor no compite con «Pintora» ni un rey con «Emperador»)
                const otros = [...new Set(PERSONAJES_HISTORICOS.filter((x) => x.categoria !== p.categoria).map((x) => x.campo))];
                const ops = barajar([p.campo, ...muestra(otros, 3)]);
                return { largo: true, e: `${p.nombre}\n${lineasOpciones(ops)}`, s: p.campo, r: [{ tipo: 'opcion', v: p.campo, opciones: ops }], pasos: [pick(p.datos)] };
            },
        },
        siglo: {
            label: '🔢 ¿En qué siglo?', titulo: '¿En qué siglo nació? Escríbelo en números romanos.', cols: 2, alto: 25, categorias: CATS_PERS,
            gen: (nv, cat) => {
                const p = pick(personajesDe(cat).filter((x) => nv > 1 || x.nac > 0));
                const sg = siglo(p.nac);
                return {
                    e: `${p.nombre} (${anioTexto(p.nac)})`, s: `siglo ${sg.txt}`,
                    r: [{ tipo: 'texto', v: [sg.txt, `siglo ${sg.txt}`, String(sg.n) + (p.nac < 0 ? ' a.C.' : '')], placeholder: 'XVIII' }],
                    pasos: [`Del año ${anioTexto(p.nac)}: siglo ${sg.txt}`],
                };
            },
        },
        datos: {
            label: '💡 ¿De quién es el dato?', titulo: '¿A quién corresponde cada dato?', cols: 1, alto: 20, categorias: CATS_PERS,
            gen: (nv, cat) => {
                const lista = personajesDe(cat);
                const p = pick(lista);
                const ops = barajar([p.nombre, ...muestra(lista.filter((x) => x !== p && x.categoria === p.categoria), 3).map((x) => x.nombre)]);
                return { largo: true, e: `«${pick(p.datos)}»\n${lineasOpciones(ops)}`, s: p.nombre, r: [{ tipo: 'opcion', v: p.nombre, opciones: ops }], pasos: [`${p.campo} · ${p.pais} · ${vida(p)}`] };
            },
        },
    },
};
