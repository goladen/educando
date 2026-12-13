// ─── Motor de preguntas del Slalom 3D (desacoplado del juego) ────────────────
// Formato JSON público (para cuestionarios propios, importables desde un archivo):
//
// { "titulo": "Mi cuestionario", "preguntas": [
//   { "tipo": "opciones", "enunciado": "Capital de Italia", "opciones": ["Roma", "Milán", "Nápoles"], "correcta": 0 },
//   { "tipo": "vf", "enunciado": "El Sol es una estrella", "correcta": true },
//   { "tipo": "corta", "enunciado": "Capital de Francia", "respuestas": ["París", "Paris"] },
//   { "tipo": "numero", "enunciado": "7 × 8", "correcta": 56, "tolerancia": 0 },
//   { "tipo": "opciones", "enunciado": "¿Qué bandera es?", "imagen": "https://…/bandera.png",
//     "audio": "https://…/sonido.mp3", "opciones": ["Japón", "China"], "correcta": 0,
//     "categoria": "geografia", "dificultad": 1, "explicacion": "Sol rojo sobre fondo blanco" }
// ]}
//
// · opciones: 2, 3 o 4 respuestas; "correcta" es el índice (o el texto de la opción).
// · corta: se acepta cualquiera de "respuestas" (sin tildes, mayúsculas ni signos).
// · numero: admite coma o punto decimal y una "tolerancia" (± valor).
// · imagen / audio / explicacion / categoria / dificultad (1 fácil · 2 media · 3 difícil) son opcionales.
//
// Formato interno (lo que usa el juego):
// { id, tipo: 'MULTIPLE'|'VF'|'CORTA'|'NUMERO', enunciado, opciones?, correcta (texto), aceptadas?,
//   valor?, tolerancia?, imagen?, audio?, explicacion?, categoria, dificultad }
import { limpiar, barajar, normalizarPregunta, distractoresSinAzar } from '../utils/normalizarPreguntas';

export const CATEGORIAS = {
    cultura:     { nombre: 'Cultura general', emoji: '🎭', color: '#ab47bc' },
    matematicas: { nombre: 'Matemáticas',     emoji: '🔢', color: '#1e88e5' },
    calculo:     { nombre: 'Cálculo mental',  emoji: '🧮', color: '#00897b' },
    ciencias:    { nombre: 'Ciencias',        emoji: '🔬', color: '#43a047' },
    historia:    { nombre: 'Historia',        emoji: '🏛️', color: '#8d6e63' },
    geografia:   { nombre: 'Geografía',       emoji: '🌍', color: '#f4511e' },
};
export const DIFICULTADES = { 1: 'Fácil', 2: 'Media', 3: 'Difícil' };

// ─── Imágenes SVG generadas (sin archivos ni red) ───────────────────────────
const svg = (cuerpo, w = 300, h = 200) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${cuerpo}</svg>`)}`;
const franjasV = (cs) => svg(cs.map((c, i) => `<rect x="${i * 300 / cs.length}" y="0" width="${300 / cs.length + 1}" height="200" fill="${c}"/>`).join('') + '<rect width="300" height="200" fill="none" stroke="#999" stroke-width="2"/>');
const franjasH = (cs) => svg(cs.map((c, i) => `<rect x="0" y="${i * 200 / cs.length}" width="300" height="${200 / cs.length + 1}" fill="${c}"/>`).join('') + '<rect width="300" height="200" fill="none" stroke="#999" stroke-width="2"/>');
const BANDERAS = {
    japon: svg('<rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="58" fill="#bc002d"/><rect width="300" height="200" fill="none" stroke="#999" stroke-width="2"/>'),
    francia: franjasV(['#0055a4', '#fff', '#ef4135']),
    italia: franjasV(['#009246', '#fff', '#ce2b37']),
    alemania: franjasH(['#000', '#dd0000', '#ffce00']),
    suecia: svg('<rect width="300" height="200" fill="#006aa7"/><rect x="90" width="36" height="200" fill="#fecc00"/><rect y="82" width="300" height="36" fill="#fecc00"/>'),
    paisesbajos: franjasH(['#ae1c28', '#fff', '#21468b']),
    irlanda: franjasV(['#169b62', '#fff', '#ff883e']),
    austria: franjasH(['#ed2939', '#fff', '#ed2939']),
};
const poligono = (n, color = '#1e88e5') => {
    const pts = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return `${150 + 80 * Math.cos(a)},${100 + 80 * Math.sin(a)}`; }).join(' ');
    return svg(`<rect width="300" height="200" fill="#f5f9ff"/><polygon points="${pts}" fill="${color}" fill-opacity="0.85" stroke="#0d47a1" stroke-width="4"/>`);
};
const tarta = (num, den) => {
    const sectores = Array.from({ length: den }, (_, i) => {
        const a0 = -Math.PI / 2 + i * 2 * Math.PI / den, a1 = a0 + 2 * Math.PI / den;
        const p = (a) => `${150 + 80 * Math.cos(a)},${100 + 80 * Math.sin(a)}`;
        return `<path d="M150,100 L${p(a0)} A80,80 0 0,1 ${p(a1)} Z" fill="${i < num ? '#ff7043' : '#fff'}" stroke="#37474f" stroke-width="3"/>`;
    }).join('');
    return svg(`<rect width="300" height="200" fill="#fffaf5"/>${sectores}`);
};
const reloj = (h, m) => {
    const marcas = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${150 + 70 * Math.sin(a)}" y1="${100 - 70 * Math.cos(a)}" x2="${150 + 80 * Math.sin(a)}" y2="${100 - 80 * Math.cos(a)}" stroke="#263238" stroke-width="4"/>`; }).join('');
    const am = m / 60 * 2 * Math.PI, ah = ((h % 12) + m / 60) / 12 * 2 * Math.PI;
    return svg(`<rect width="300" height="200" fill="#eef5fb"/><circle cx="150" cy="100" r="88" fill="#fff" stroke="#263238" stroke-width="5"/>${marcas}<line x1="150" y1="100" x2="${150 + 45 * Math.sin(ah)}" y2="${100 - 45 * Math.cos(ah)}" stroke="#263238" stroke-width="8" stroke-linecap="round"/><line x1="150" y1="100" x2="${150 + 70 * Math.sin(am)}" y2="${100 - 70 * Math.cos(am)}" stroke="#e53935" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="100" r="6" fill="#263238"/>`);
};

// ─── Banco inicial (formato JSON público) ───────────────────────────────────
// [categoria, dificultad, pregunta en formato público]
const O = (enunciado, opciones, correcta = 0, extra = {}) => ({ tipo: 'opciones', enunciado, opciones, correcta, ...extra });
const VF = (enunciado, correcta, extra = {}) => ({ tipo: 'vf', enunciado, correcta, ...extra });
const C = (enunciado, respuestas, extra = {}) => ({ tipo: 'corta', enunciado, respuestas: [].concat(respuestas), ...extra });
const N = (enunciado, correcta, tolerancia = 0, extra = {}) => ({ tipo: 'numero', enunciado, correcta, tolerancia, ...extra });

const BANCO = {
    cultura: [
        [1, O('¿Cuántos jugadores tiene un equipo de fútbol en el campo?', ['11', '10', '9', '12'])],
        [1, O('¿De qué color es la mezcla de azul y amarillo?', ['Verde', 'Morado', 'Naranja', 'Marrón'])],
        [1, VF('El ajedrez se juega en un tablero de 64 casillas.', true)],
        [1, O('¿Qué instrumento tiene teclas blancas y negras?', ['Piano', 'Violín', 'Flauta', 'Tambor'])],
        [1, O('¿Cuántos días tiene una semana?', ['7', '5', '6', '8'])],
        [2, O('¿Quién escribió «Don Quijote de la Mancha»?', ['Miguel de Cervantes', 'Lope de Vega', 'Federico García Lorca', 'Quevedo'])],
        [2, O('¿Quién pintó «Las Meninas»?', ['Velázquez', 'Goya', 'Picasso', 'El Greco'])],
        [2, VF('Los Juegos Olímpicos se celebran cada 4 años.', true)],
        [2, O('¿Cuántos anillos tiene la bandera olímpica?', ['5', '4', '6', '7'])],
        [2, O('¿En qué deporte se usa la expresión «slalom gigante»?', ['Esquí alpino', 'Natación', 'Atletismo', 'Ciclismo'])],
        [2, C('¿Cómo se llama el tablero de 64 casillas blancas y negras?', ['tablero de ajedrez', 'ajedrez'])],
        [3, O('¿Quién compuso «Las cuatro estaciones»?', ['Vivaldi', 'Mozart', 'Beethoven', 'Bach'])],
        [3, O('¿Qué pintor cortó parte de su oreja?', ['Van Gogh', 'Monet', 'Dalí', 'Rembrandt'])],
        [3, VF('«Guernica» lo pintó Salvador Dalí.', false, { explicacion: 'Lo pintó Pablo Picasso en 1937.' })],
        [3, O('¿En qué ciudad está el museo del Louvre?', ['París', 'Londres', 'Roma', 'Madrid'])],
    ],
    matematicas: [
        [1, O('¿Qué figura es?', ['Hexágono', 'Pentágono', 'Octógono', 'Cuadrado'], 0, { imagen: poligono(6) })],
        [1, O('¿Qué figura es?', ['Pentágono', 'Hexágono', 'Triángulo', 'Heptágono'], 0, { imagen: poligono(5, '#43a047') })],
        [1, O('¿Qué fracción está coloreada?', ['1/4', '1/2', '3/4', '1/3'], 0, { imagen: tarta(1, 4) })],
        [1, O('¿Qué hora marca el reloj?', ['Las 3:00', 'Las 12:15', 'Las 9:00', 'Las 3:30'], 0, { imagen: reloj(3, 0) })],
        [1, VF('Un triángulo tiene 3 lados.', true)],
        [1, N('¿Cuántos lados tiene un octógono?', 8)],
        [2, O('¿Qué fracción está coloreada?', ['3/8', '3/5', '5/8', '1/3'], 0, { imagen: tarta(3, 8) })],
        [2, O('¿Qué hora marca el reloj?', ['Las 7:30', 'Las 6:30', 'Las 7:00', 'Las 6:35'], 0, { imagen: reloj(7, 30) })],
        [2, N('¿Cuánto suman los ángulos de un triángulo (en grados)?', 180)],
        [2, VF('El número 1 es un número primo.', false, { explicacion: 'Un primo tiene exactamente dos divisores; el 1 solo tiene uno.' })],
        [2, O('¿Cuál es el área de un cuadrado de 5 cm de lado?', ['25 cm²', '20 cm²', '10 cm²', '15 cm²'])],
        [2, N('El 25 % de 80 es…', 20)],
        [3, N('π con dos decimales', 3.14, 0.005)],
        [3, O('¿Cuál es la raíz cuadrada de 169?', ['13', '12', '14', '17'])],
        [3, VF('La suma de los ángulos interiores de un hexágono es 720°.', true)],
        [3, O('Si x + 7 = 3x − 5, ¿cuánto vale x?', ['6', '−6', '1', '4'])],
        [3, N('¿Cuántas diagonales tiene un pentágono?', 5)],
    ],
    ciencias: [
        [1, O('¿Qué planeta es el más cercano al Sol?', ['Mercurio', 'Venus', 'Tierra', 'Marte'])],
        [1, VF('El agua hierve a 100 °C a nivel del mar.', true)],
        [1, O('¿Qué necesitan las plantas para hacer la fotosíntesis?', ['Luz', 'Oscuridad', 'Sal', 'Arena'])],
        [1, O('¿Cuántas patas tiene un insecto?', ['6', '8', '4', '10'])],
        [1, VF('La ballena es un pez.', false, { explicacion: 'Es un mamífero: respira aire y amamanta a sus crías.' })],
        [2, O('¿Cuál es el símbolo químico del oxígeno?', ['O', 'Ox', 'Og', 'H'])],
        [2, O('¿Cuál es el órgano más grande del cuerpo humano?', ['La piel', 'El hígado', 'El corazón', 'El cerebro'])],
        [2, N('¿A qué temperatura (°C) se congela el agua?', 0)],
        [2, C('¿Qué gas expulsamos al respirar? (fórmula)', ['CO2', 'dióxido de carbono'])],
        [2, VF('La nieve es agua en estado sólido.', true)],
        [3, O('¿Cuál es la unidad de fuerza en el Sistema Internacional?', ['Newton', 'Julio', 'Vatio', 'Pascal'])],
        [3, O('¿Qué orgánulo produce energía en la célula?', ['Mitocondria', 'Ribosoma', 'Núcleo', 'Vacuola'])],
        [3, N('¿Cuántos huesos tiene un adulto humano?', 206)],
        [3, C('Símbolo químico del oro', ['Au'])],
        [3, VF('La luz viaja más rápido que el sonido.', true)],
    ],
    historia: [
        [1, O('¿Qué civilización construyó las pirámides de Giza?', ['Egipcia', 'Romana', 'Griega', 'Azteca'])],
        [1, VF('Cristóbal Colón llegó a América en 1492.', true)],
        [1, O('¿Cómo se llamaban los guerreros nórdicos que navegaban en drakkars?', ['Vikingos', 'Samuráis', 'Espartanos', 'Mongoles'])],
        [2, N('¿En qué año llegó Colón a América?', 1492)],
        [2, O('¿Qué imperio construyó el Coliseo?', ['Romano', 'Griego', 'Persa', 'Otomano'])],
        [2, O('¿Quién fue el primer ser humano en pisar la Luna?', ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'Michael Collins'])],
        [2, VF('La Revolución Francesa empezó en 1789.', true)],
        [2, C('¿Cómo se llamaba la muralla que dividía Berlín? (Muro de …)', ['Berlín', 'Berlin', 'muro de berlin'])],
        [3, N('¿En qué año cayó el Muro de Berlín?', 1989)],
        [3, O('¿Qué reyes financiaron el viaje de Colón?', ['Los Reyes Católicos', 'Carlos I', 'Felipe II', 'Alfonso X'])],
        [3, O('¿En qué año se aprobó la Constitución española actual?', ['1978', '1975', '1982', '1931'])],
        [3, VF('Los primeros Juegos Olímpicos de Invierno fueron en 1924, en Chamonix.', true)],
    ],
    geografia: [
        [1, O('¿De qué país es esta bandera?', ['Japón', 'China', 'Corea del Sur', 'Bangladés'], 0, { imagen: BANDERAS.japon })],
        [1, O('¿De qué país es esta bandera?', ['Francia', 'Países Bajos', 'Italia', 'Rusia'], 0, { imagen: BANDERAS.francia })],
        [1, O('¿Cuál es el océano más grande?', ['Pacífico', 'Atlántico', 'Índico', 'Ártico'])],
        [1, C('¿Cuál es la capital de España?', ['Madrid'])],
        [1, VF('Los Alpes están en Europa.', true)],
        [2, O('¿De qué país es esta bandera?', ['Italia', 'Irlanda', 'México', 'Hungría'], 0, { imagen: BANDERAS.italia })],
        [2, O('¿De qué país es esta bandera?', ['Alemania', 'Bélgica', 'Austria', 'España'], 0, { imagen: BANDERAS.alemania })],
        [2, O('¿De qué país es esta bandera?', ['Suecia', 'Noruega', 'Finlandia', 'Dinamarca'], 0, { imagen: BANDERAS.suecia })],
        [2, O('¿Cuál es la montaña más alta de los Alpes?', ['Mont Blanc', 'Cervino', 'Eiger', 'Aneto'])],
        [2, O('¿En qué cordillera está el Aneto?', ['Pirineos', 'Alpes', 'Sistema Central', 'Sierra Nevada'])],
        [2, C('¿Cuál es la capital de Austria?', ['Viena', 'Wien'])],
        [2, O('¿Qué río pasa por Zaragoza?', ['Ebro', 'Tajo', 'Duero', 'Guadalquivir'])],
        [3, O('¿De qué país es esta bandera?', ['Austria', 'Letonia', 'Polonia', 'Indonesia'], 0, { imagen: BANDERAS.austria })],
        [3, O('¿De qué país es esta bandera?', ['Irlanda', 'Italia', 'Costa de Marfil', 'India'], 0, { imagen: BANDERAS.irlanda })],
        [3, O('¿Cuál es la montaña más alta del mundo?', ['Everest', 'K2', 'Aconcagua', 'Kilimanjaro'])],
        [3, N('¿Cuántas comunidades autónomas tiene España?', 17)],
        [3, VF('Suiza tiene salida al mar.', false)],
        [3, C('Capital de Suiza', ['Berna', 'Bern'])],
    ],
};

// Cálculo mental generado (infinito): sumas, restas, tablas, divisiones, porcentajes.
function generarCalculo(dif, n, rnd = Math.random) {
    const r = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const out = [];
    for (let i = 0; i < n; i++) {
        let enun, val;
        const t = r(0, 3);
        if (dif === 1) {
            if (t === 0) { const a = r(5, 40), b = r(3, 30); enun = `${a} + ${b}`; val = a + b; }
            else if (t === 1) { const a = r(20, 60), b = r(2, 19); enun = `${a} − ${b}`; val = a - b; }
            else { const a = r(2, 9), b = r(2, 10); enun = `${a} × ${b}`; val = a * b; }
        } else if (dif === 2) {
            if (t === 0) { const a = r(3, 12), b = r(3, 12); enun = `${a} × ${b}`; val = a * b; }
            else if (t === 1) { const b = r(3, 9), q = r(3, 12); enun = `${b * q} : ${b}`; val = q; }
            else if (t === 2) { const a = r(45, 199), b = r(25, 99); enun = `${a} + ${b}`; val = a + b; }
            else { const p = [10, 20, 25, 50][r(0, 3)], x = r(2, 20) * 20; enun = `${p} % de ${x}`; val = x * p / 100; }
        } else {
            if (t === 0) { const a = r(11, 25), b = r(11, 19); enun = `${a} × ${b}`; val = a * b; }
            else if (t === 1) { const a = r(-20, 20), b = r(-15, 15), c = r(2, 6); enun = `(${a}) + (${b}) · ${c}`; val = a + b * c; }
            else if (t === 2) { const x = r(2, 15); enun = `√${x * x}`; val = x; }
            else { const a = r(2, 9) / 10, b = r(2, 9); enun = `${String(a).replace('.', ',')} × ${b}`; val = Math.round(a * b * 10) / 10; }
        }
        out.push({ tipo: 'numero', enunciado: `${enun} =`, correcta: val, tolerancia: 0.001 });
    }
    return out;
}

// ─── Normalización: formato público → formato interno ───────────────────────
let contadorId = 0;
const esNumero = (s) => /^-?\d+([.,]\d+)?$/.test(String(s ?? '').trim());
const aNumero = (s) => Number(String(s ?? '').trim().replace(/\s/g, '').replace('−', '-').replace(',', '.'));
const fmtNum = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000).replace('.', ','));

/** Pregunta en formato público (o casi) → interna. Devuelve null si no es válida. */
export function normalizarPreguntaEsqui(p, extra = {}) {
    if (!p || typeof p !== 'object') return null;
    const tipo = String(p.tipo || '').toLowerCase();
    const enunciado = String(p.enunciado ?? p.pregunta ?? '').trim();
    if (!enunciado) return null;
    const base = {
        id: `q${++contadorId}`, enunciado,
        imagen: p.imagen || null, audio: p.audio || null, explicacion: p.explicacion || '',
        categoria: p.categoria || extra.categoria || 'personal', dificultad: Number(p.dificultad || extra.dificultad || 2),
    };
    if (tipo === 'vf' || tipo === 'verdadero_falso' || typeof p.correcta === 'boolean') {
        const v = p.correcta === true || /^(v|verdadero|true|s[ií])$/i.test(String(p.correcta));
        return { ...base, tipo: 'VF', opciones: ['Verdadero', 'Falso'], correcta: v ? 'Verdadero' : 'Falso' };
    }
    if (tipo === 'numero' || tipo === 'numerica') {
        const v = aNumero(p.correcta);
        if (!Number.isFinite(v)) return null;
        return { ...base, tipo: 'NUMERO', valor: v, tolerancia: Math.abs(Number(p.tolerancia) || 0), correcta: fmtNum(v) };
    }
    if (tipo === 'corta' || tipo === 'texto') {
        const acept = [].concat(p.respuestas ?? p.respuesta ?? p.correcta ?? []).map(x => String(x).trim()).filter(Boolean);
        if (!acept.length) return null;
        if (acept.length === 1 && esNumero(acept[0])) return { ...base, tipo: 'NUMERO', valor: aNumero(acept[0]), tolerancia: 0, correcta: acept[0] };
        return { ...base, tipo: 'CORTA', aceptadas: acept, correcta: acept[0] };
    }
    // opciones (por defecto)
    const ops = (Array.isArray(p.opciones) ? p.opciones : []).map(o => String(o ?? '').trim()).filter(Boolean).slice(0, 4);
    if (ops.length < 2) return null;
    const correcta = typeof p.correcta === 'number' ? ops[p.correcta] : String(p.correcta ?? '').trim();
    if (!correcta || !ops.some(o => o === correcta)) return null;
    return { ...base, tipo: 'MULTIPLE', opciones: barajar(ops), correcta };
}

/** Lee un cuestionario JSON (texto u objeto). Devuelve { titulo, preguntas[], errores }. */
export function leerCuestionario(entrada) {
    let datos = entrada;
    if (typeof entrada === 'string') {
        try { datos = JSON.parse(entrada); } catch (e) { return { titulo: '', preguntas: [], errores: [`El JSON no es válido: ${e.message}`] }; }
    }
    const lista = Array.isArray(datos) ? datos : Array.isArray(datos?.preguntas) ? datos.preguntas : [];
    const errores = [];
    const preguntas = [];
    lista.forEach((p, i) => { const q = normalizarPreguntaEsqui(p); if (q) preguntas.push(q); else errores.push(`Pregunta ${i + 1}: falta el enunciado, las opciones o la respuesta.`); });
    if (!lista.length) errores.push('No hay ninguna pregunta (se espera { "preguntas": [ … ] }).');
    return { titulo: String(datos?.titulo || 'Mi cuestionario'), preguntas, errores };
}

/** Preguntas del banco del juego por categorías y dificultades. */
export function preguntasDelBanco({ categorias = Object.keys(CATEGORIAS), dificultades = [1, 2, 3], cuantas = 20 } = {}) {
    const out = [];
    categorias.forEach(cat => {
        if (cat === 'calculo') {
            dificultades.forEach(d => generarCalculo(d, Math.ceil(cuantas / dificultades.length)).forEach(p => out.push(normalizarPreguntaEsqui(p, { categoria: 'calculo', dificultad: d }))));
            return;
        }
        (BANCO[cat] || []).forEach(([d, p]) => { if (dificultades.includes(d)) out.push(normalizarPreguntaEsqui(p, { categoria: cat, dificultad: d })); });
    });
    return barajar(out.filter(Boolean));
}
export const contarBanco = (cat, difs) => (cat === 'calculo' ? Infinity : (BANCO[cat] || []).filter(([d]) => difs.includes(d)).length);

/** Recurso de profesor o de PiKT (formato de Firestore) → preguntas internas. */
export function preguntasDeRecursoEsqui(cats) {
    return cats.flatMap(c => c.preguntas).map(p => {
        if (!p) return null;
        if (p.tipo === 'MULTIPLE') return normalizarPreguntaEsqui({ tipo: 'opciones', enunciado: p.enunciado, opciones: p.opciones, correcta: p.correcta, imagen: p.imagen });
        if (p.tipo === 'CORTA') return normalizarPreguntaEsqui({ tipo: 'corta', enunciado: p.enunciado, respuestas: [p.correcta] });
        if (p.tipo === 'RELLENAR') return normalizarPreguntaEsqui({ tipo: 'corta', enunciado: `${p.enunciado}: ${p.bloques[0]} ____ ${p.bloques[2]}`.trim(), respuestas: [p.correcta] });
        return null;
    }).filter(Boolean);
}
export { normalizarPregunta };

/**
 * Para jugar sin escribir (pantalla partida, teclado compartido): las de respuesta corta y
 * numéricas pasan a 4 opciones con distractores de las otras respuestas o números cercanos.
 */
export function aSoloElegir(lista) {
    const respuestas = lista.map(q => q.correcta);
    return lista.map(q => {
        if (q.tipo === 'MULTIPLE' || q.tipo === 'VF') return q;
        let mal = distractoresSinAzar(q.correcta, respuestas.filter(r => limpiar(r) !== limpiar(q.correcta)));
        if (q.tipo === 'NUMERO' && mal.length < 3) {
            const v = q.valor, paso = Number.isInteger(v) ? 1 : 0.1;
            [2, -2, 3, 5].forEach(d => { if (mal.length < 3) mal.push(fmtNum(Math.round((v + d * paso) * 1000) / 1000)); });
        }
        mal = [...new Set(mal)].slice(0, 3);
        if (!mal.length) return null;
        return { ...q, tipo: 'MULTIPLE', opciones: barajar([q.correcta, ...mal]) };
    }).filter(Boolean);
}

/** ¿Es correcta la respuesta? (índice de opción o texto escrito) */
export function comprobar(q, dada) {
    if (!q) return false;
    if (q.tipo === 'NUMERO') {
        const s = String(dada ?? '').trim();
        if (!esNumero(s.replace('−', '-').replace(/\s/g, ''))) return false;
        return Math.abs(aNumero(s) - q.valor) <= (q.tolerancia || 0) + 1e-9;
    }
    if (q.tipo === 'CORTA') return q.aceptadas.some(a => limpiar(a) === limpiar(dada));
    const texto = typeof dada === 'number' ? q.opciones[dada] : dada;
    return limpiar(texto) === limpiar(q.correcta);
}

/** Ejemplo descargable del formato. */
export const EJEMPLO_JSON = JSON.stringify({
    titulo: 'Ejemplo de cuestionario',
    preguntas: [
        { tipo: 'opciones', enunciado: '¿Cuál es la capital de Italia?', opciones: ['Roma', 'Milán', 'Nápoles', 'Turín'], correcta: 0, categoria: 'geografia', dificultad: 1 },
        { tipo: 'opciones', enunciado: '¿El Ebro desemboca en…?', opciones: ['El Mediterráneo', 'El Atlántico'], correcta: 0 },
        { tipo: 'vf', enunciado: 'El Sol es una estrella.', correcta: true, explicacion: 'Es una estrella enana amarilla.' },
        { tipo: 'corta', enunciado: '¿Capital de Francia?', respuestas: ['París', 'Paris'] },
        { tipo: 'numero', enunciado: '¿Cuánto es 7 × 8?', correcta: 56 },
        { tipo: 'numero', enunciado: 'Raíz cuadrada de 2 (dos decimales)', correcta: 1.41, tolerancia: 0.01 },
        { tipo: 'opciones', enunciado: '¿De qué país es la bandera?', imagen: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/Flag_of_Japan.svg', opciones: ['Japón', 'China', 'Corea del Sur'], correcta: 0 },
    ],
}, null, 2);
