// Packs de PiKT Match (match-3 por categorías).
//
// Para añadir un pack: copiar uno y cambiar los datos. Cada pack tiene de 3 a 6 categorías
// y conviene que cada categoría tenga 8-12 elementos (con menos se repiten en el tablero).
//
// `regla` (opcional) deja que validarPack() compruebe que ningún elemento sirve para dos
// categorías a la vez:
//   { tipo: 'multiplo', n: 7 }  → el elemento es un número múltiplo de 7 (y de ningún otro n del pack)
//   { tipo: 'valor', n: 12 }    → el elemento es una operación que da 12 (+ − × ÷ y paréntesis)
// En los packs de palabras no hay regla: se eligen a mano palabras sin doble clase
// (evitar «canto», «rápido», «bajo», «cerca», «frío»…) y el validador avisa de repetidas.

import { PACKS_MATERIAS } from './piktMatchPacksMaterias.js';

const PACKS_BASE = [
    {
        id: 'multiplos',
        titulo: 'Múltiplos',
        materia: 'Matemáticas',
        etapa: 'Primaria',
        emoji: '✖️',
        ayuda: 'Cada número es múltiplo de uno solo de los cuatro: 2, 3, 5 o 7.',
        categorias: [
            { nombre: 'Múltiplos de 2', icono: '2', regla: { tipo: 'multiplo', n: 2 },
                items: ['4', '8', '16', '22', '26', '32', '34', '38', '44', '46', '52', '58'] },
            { nombre: 'Múltiplos de 3', icono: '3', regla: { tipo: 'multiplo', n: 3 },
                items: ['9', '27', '33', '39', '51', '57', '69', '81', '87', '93', '99', '111'] },
            { nombre: 'Múltiplos de 5', icono: '5', regla: { tipo: 'multiplo', n: 5 },
                items: ['25', '55', '65', '85', '95', '115', '125', '145', '155', '185', '205', '215'] },
            { nombre: 'Múltiplos de 7', icono: '7', regla: { tipo: 'multiplo', n: 7 },
                items: ['7', '49', '77', '91', '119', '133', '161', '203', '217', '259', '287', '301'] },
        ],
    },
    {
        id: 'acentuacion',
        titulo: 'Acentuación',
        materia: 'Lengua',
        etapa: 'Primaria',
        emoji: '✍️',
        ayuda: 'Agudas y llanas de dos o más sílabas; los monosílabos van aparte.',
        categorias: [
            { nombre: 'Agudas', icono: '⏵', items: ['camión', 'reloj', 'sofá', 'canción', 'ratón', 'café', 'jamón', 'papel', 'comer', 'nariz', 'balón', 'ciudad'] },
            { nombre: 'Llanas', icono: '▬', items: ['árbol', 'mesa', 'lápiz', 'casa', 'fácil', 'libro', 'azúcar', 'cárcel', 'móvil', 'silla', 'ventana', 'césped'] },
            { nombre: 'Esdrújulas', icono: '⏴', items: ['brújula', 'pájaro', 'música', 'médico', 'lámpara', 'plátano', 'teléfono', 'cámara', 'sábado', 'miércoles', 'número', 'océano'] },
            { nombre: 'Monosílabos', icono: '•', items: ['sol', 'pan', 'luz', 'mar', 'sal', 'flor', 'pez', 'tren', 'gris', 'mes', 'rey', 'pie'] },
        ],
    },
    {
        id: 'cuerpo',
        titulo: 'Cuerpo humano',
        materia: 'Biología y Ciencias',
        etapa: 'Primaria',
        emoji: '🫀',
        ayuda: 'Órganos por aparato. La faringe no está: es común al digestivo y al respiratorio.',
        categorias: [
            { nombre: 'Aparato digestivo', icono: '🍽️', items: ['estómago', 'hígado', 'esófago', 'intestino delgado', 'intestino grueso', 'páncreas', 'boca', 'vesícula biliar', 'recto', 'duodeno', 'glándulas salivales', 'apéndice'] },
            { nombre: 'Aparato respiratorio', icono: '🫁', items: ['pulmones', 'tráquea', 'bronquios', 'bronquiolos', 'alvéolos', 'laringe', 'fosas nasales', 'diafragma', 'pleura', 'cuerdas vocales'] },
            { nombre: 'Aparato circulatorio', icono: '❤️', items: ['corazón', 'arterias', 'venas', 'capilares', 'aorta', 'aurícula', 'ventrículo', 'sangre', 'glóbulos rojos', 'plaquetas', 'vena cava', 'válvula mitral'] },
            { nombre: 'Sistema nervioso', icono: '🧠', items: ['cerebro', 'cerebelo', 'médula espinal', 'neurona', 'nervios', 'bulbo raquídeo', 'encéfalo', 'hipotálamo', 'sinapsis', 'axón', 'dendrita', 'meninges'] },
        ],
    },
    {
        id: 'calculo',
        titulo: 'Cálculo equivalente',
        materia: 'Matemáticas',
        etapa: 'Primaria',
        emoji: '🟰',
        ayuda: 'Junta operaciones que dan el mismo resultado.',
        categorias: [
            { nombre: 'Dan 12', icono: '12', regla: { tipo: 'valor', n: 12 },
                items: ['3 × 4', '6 + 6', '24 ÷ 2', '2 × 6', '20 − 8', '15 − 3', '36 ÷ 3', '7 + 5', '48 ÷ 4', '9 + 3', '60 ÷ 5', '10 + 2'] },
            { nombre: 'Dan 18', icono: '18', regla: { tipo: 'valor', n: 18 },
                items: ['3 × 6', '9 + 9', '36 ÷ 2', '2 × 9', '20 − 2', '25 − 7', '54 ÷ 3', '11 + 7', '72 ÷ 4', '90 ÷ 5', '13 + 5', '27 − 9'] },
            { nombre: 'Dan 24', icono: '24', regla: { tipo: 'valor', n: 24 },
                items: ['4 × 6', '12 + 12', '48 ÷ 2', '3 × 8', '30 − 6', '2 × 12', '72 ÷ 3', '15 + 9', '96 ÷ 4', '31 − 7', '120 ÷ 5', '19 + 5'] },
            { nombre: 'Dan 30', icono: '30', regla: { tipo: 'valor', n: 30 },
                items: ['5 × 6', '15 + 15', '60 ÷ 2', '3 × 10', '40 − 10', '2 × 15', '90 ÷ 3', '17 + 13', '120 ÷ 4', '36 − 6', '150 ÷ 5', '22 + 8'] },
        ],
    },
    {
        id: 'clases_palabras',
        titulo: 'Clases de palabras',
        materia: 'Lengua',
        etapa: 'Primaria',
        emoji: '🔤',
        ayuda: 'Palabras elegidas para que no tengan doble clase.',
        categorias: [
            { nombre: 'Sustantivos', icono: 'S', items: ['mesa', 'perro', 'ciudad', 'alegría', 'montaña', 'libertad', 'río', 'amistad', 'ordenador', 'bosque', 'cuaderno', 'verano'] },
            { nombre: 'Verbos', icono: 'V', items: ['correr', 'saltar', 'escribir', 'pensar', 'dormir', 'leer', 'viajar', 'construir', 'sonreír', 'aprender', 'abrir', 'decidir'] },
            { nombre: 'Adjetivos', icono: 'A', items: ['feliz', 'enorme', 'valiente', 'suave', 'tranquilo', 'inteligente', 'amable', 'hermoso', 'sencillo', 'peligroso', 'delicioso', 'redondo'] },
            { nombre: 'Adverbios', icono: 'Adv', items: ['ayer', 'aquí', 'siempre', 'nunca', 'despacio', 'lentamente', 'allí', 'quizás', 'todavía', 'jamás', 'rápidamente', 'también'] },
        ],
    },
    {
        id: 'english_mix',
        titulo: 'Vocabulary Mix',
        materia: 'Inglés',
        etapa: 'Primaria',
        emoji: '🇬🇧',
        ayuda: 'Animals, Food, Clothes and School.',
        categorias: [
            { nombre: 'Animals', icono: '🐾', items: ['dog', 'cat', 'horse', 'rabbit', 'elephant', 'giraffe', 'monkey', 'tiger', 'sheep', 'duck', 'frog', 'lion'] },
            { nombre: 'Food', icono: '🍎', items: ['bread', 'cheese', 'apple', 'rice', 'egg', 'banana', 'soup', 'pizza', 'carrot', 'butter', 'milk', 'cake'] },
            { nombre: 'Clothes', icono: '👕', items: ['shirt', 'trousers', 'skirt', 'jacket', 'socks', 'shoes', 'dress', 'hat', 'scarf', 'sweater', 'gloves', 'jeans'] },
            { nombre: 'School', icono: '✏️', items: ['pencil', 'ruler', 'rubber', 'notebook', 'desk', 'board', 'teacher', 'backpack', 'scissors', 'glue', 'classroom', 'book'] },
        ],
    },
];

/** Todos los packs (los de las materias están en piktMatchPacksMaterias.js). */
export const PACKS_PIKT = [...PACKS_BASE, ...PACKS_MATERIAS];

/** Materias de PiKT, en el orden en que salen en el selector. */
export const MATERIAS_MATCH = [
    { nombre: 'Matemáticas', emoji: '➗' },
    { nombre: 'Lengua', emoji: '📖' },
    { nombre: 'Inglés', emoji: '🇬🇧' },
    { nombre: 'Francés', emoji: '🇫🇷' },
    { nombre: 'Biología y Ciencias', emoji: '🔬' },
    { nombre: 'Física y Química', emoji: '⚗️' },
    { nombre: 'Geografía e Historia', emoji: '🌍' },
    { nombre: 'Tecnología', emoji: '💻' },
    { nombre: 'Plástica', emoji: '🎨' },
    { nombre: 'Música', emoji: '🎵' },
    { nombre: 'Educación Física', emoji: '⚽' },
    { nombre: 'Tutoría', emoji: '💬' },
];

/** Acentos de color neón por categoría (modo guiado). */
export const COLORES_CATEGORIA = ['#22d3ee', '#f472b6', '#a3e635', '#fbbf24', '#a78bfa', '#fb923c'];
