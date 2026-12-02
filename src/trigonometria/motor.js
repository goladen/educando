// ─────────────────────────────────────────────────────────────────────────────
//  TRIGONOMETRÍA · catálogo de tipos de ejercicio. Lo usan la app
//  (Trigonometria.jsx), la teoría y las fichas PDF (fichas/fuentes/trigonometria.jsx).
//  Un tipo nuevo = una entrada aquí. gen(nivel, categoría) → apartado.
// ─────────────────────────────────────────────────────────────────────────────
import { genSuma, genPitagoras, genAltura, genRectLado, genRectAngulo, genRectResolver, genOblicuo, genAmbiguo, genArea, genDecide } from './triangulos.js';
import { CATS, generarProblema } from './problemas.js';
import { genRadianes, genCuadrante, genRazonesTri, genExactos, genCuadranteRazones, genReduccion, genSumaDoble, genSimplificar, genDemostrar, genEcuacion, genFuncion } from './razones.js';

export const GRUPOS = [
    { id: 'rect', label: '📐 Triángulos rectángulos', color: '#0284c7' },
    { id: 'obl', label: '🔺 Triángulos no rectángulos', color: '#7c3aed' },
    { id: 'prob', label: '🌍 Problemas reales', color: '#ea580c' },
    { id: 'raz', label: '⭕ Ángulos y razones', color: '#0d9488' },
    { id: 'ide', label: '🧩 Identidades, ecuaciones y funciones', color: '#be185d' },
];
const T = (id, grupo, label, titulo, g, o = {}) => ({ id, grupo, label, titulo, gen: (nv, cat) => g(nv, cat && cat !== 'todos' ? cat : undefined), cols: 2, alto: 150, ...o });
const TODO = ['todos', 'De todo'];
export const TIPOS = [
    T('suma', 'rect', 'Suma de ángulos (180°)', 'Halla el ángulo que falta.', genSuma, { alto: 70 }),
    T('pitagoras', 'rect', 'Teorema de Pitágoras', 'Aplica el teorema de Pitágoras.', genPitagoras),
    T('altura', 'rect', 'Teoremas de la altura y del cateto', 'Aplica el teorema de la altura o el del cateto.', genAltura, { cats: [TODO, ['altura', 'Altura'], ['cateto', 'Cateto']] }),
    T('razonesTri', 'rect', 'Razones de un ángulo agudo', 'Calcula las razones trigonométricas (en forma de fracción).', genRazonesTri),
    T('rectLado', 'rect', 'Hallar un lado con una razón', 'Elige la razón que relaciona los datos y halla el lado.', genRectLado),
    T('rectAngulo', 'rect', 'Hallar un ángulo con una razón', 'Elige la razón que relaciona los datos y halla el ángulo.', genRectAngulo),
    T('rectResolver', 'rect', 'Resolver el triángulo rectángulo', 'Resuelve los triángulos rectángulos (halla todos los lados y ángulos).', genRectResolver, { alto: 190 }),
    T('decide', 'obl', '¿Qué aplico? (decidir el método)', 'No calcules: di qué aplicarías primero.', genDecide, { niveles: false, alto: 60 }),
    T('seno', 'obl', 'Teorema del seno', 'Aplica el teorema del seno.', (nv, c) => genOblicuo(nv, c === 'ala' || c === 'lla' ? c : Math.random() < 0.6 ? 'ala' : 'lla'), { cats: [TODO, ['ala', 'Hallar un lado'], ['lla', 'Hallar un ángulo']] }),
    T('coseno', 'obl', 'Teorema del coseno', 'Aplica el teorema del coseno.', (nv, c) => genOblicuo(nv, c === 'lal' || c === 'lll' ? c : Math.random() < 0.5 ? 'lal' : 'lll'), { cats: [TODO, ['lal', 'Hallar un lado'], ['lll', 'Hallar un ángulo']] }),
    T('resolver', 'obl', 'Resolver triángulos cualesquiera', 'Resuelve los triángulos (halla todos los lados y ángulos).', (nv, c) => genOblicuo(nv, c || 'mezcla', true), { alto: 210, cats: [TODO, ['ala', 'Dos ángulos y un lado'], ['lla', 'Dos lados y un ángulo opuesto'], ['lal', 'Dos lados y el ángulo que forman'], ['lll', 'Tres lados']] }),
    T('ambiguo', 'obl', '¿Cuántas soluciones hay?', 'Averigua cuántos triángulos cumplen los datos y resuélvelos.', genAmbiguo),
    T('area', 'obl', 'Área de un triángulo', 'Halla el área de los triángulos.', genArea),
    T('problemas', 'prob', 'Problemas', 'Resuelve los siguientes problemas (si no hay dibujo, hazlo).', generarProblema, { cols: 1, alto: 190, max: 10, cats: [TODO, ...CATS] }),
    T('radianes', 'raz', 'Grados y radianes', 'Pasa de grados a radianes y al revés.', genRadianes, { alto: 60 }),
    T('cuadrante', 'raz', 'Cuadrante, signo y vueltas', 'Responde sobre los siguientes ángulos.', genCuadrante, { alto: 60 }),
    T('exactos', 'raz', 'Valores exactos (30°, 45°, 60°…)', 'Escribe el valor exacto.', genExactos, { cols: 3, alto: 60, cats: [['grados', 'En grados'], ['radianes', 'En radianes']] }),
    T('cuadranteRazones', 'raz', 'Razones conociendo una y el cuadrante', 'Halla las demás razones trigonométricas con las identidades y el cuadrante.', genCuadranteRazones, { alto: 170, cats: [TODO, ['sen', 'Dado el seno'], ['cos', 'Dado el coseno'], ['tg', 'Dada la tangente']] }),
    T('reduccion', 'raz', 'Relacionar ángulos de otros cuadrantes', 'Calcula sin calculadora, relacionando los ángulos.', genReduccion, { alto: 80 }),
    T('simplificar', 'ide', 'Simplificar expresiones', 'Simplifica usando las identidades trigonométricas.', genSimplificar, { max: 7 }),
    T('demostrar', 'ide', 'Demostrar identidades', 'Demuestra las siguientes identidades.', genDemostrar, { max: 6, alto: 190, cols: 1 }),
    T('sumaDoble', 'ide', 'Suma, ángulo doble y mitad', 'Calcula con las fórmulas de suma, diferencia, ángulo doble y mitad.', genSumaDoble, { cats: [TODO, ['exacto', 'Valores exactos (15°, 75°…)'], ['suma', 'Suma y diferencia'], ['doble', 'Ángulo doble'], ['mitad', 'Ángulo mitad']] }),
    T('ecuaciones', 'ide', 'Ecuaciones trigonométricas', 'Resuelve las ecuaciones en el intervalo [0°, 360°).', genEcuacion, { alto: 140 }),
    T('funciones', 'ide', 'Funciones trigonométricas', 'Estudia las siguientes funciones.', genFuncion, { alto: 120 }),
];
export const tipoDe = (id) => TIPOS.find((t) => t.id === id);
export const NIVELES = [[1, '🌱 Inicio'], [2, '📘 Medio'], [3, '🎓 Avanzado']];
/** Ejercicio nuevo del tipo, sin repetir el enunciado anterior si se puede */
export function generar(id, nivel, cat, anterior = '') {
    const t = tipoDe(id);
    for (let i = 0; i < 40; i++) { const a = t.gen(nivel, cat || undefined); if (a && a.e !== anterior) return { ...a, tipo: id }; }
    return { ...t.gen(nivel, cat || undefined), tipo: id };
}
