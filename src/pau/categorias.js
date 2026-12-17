// ─────────────────────────────────────────────────────────────────────────────
//  🎓 PAU Aragón · tipos de ejercicio (bloques). Cada ejercicio de los exámenes
//  lleva `bloque` (el principal) y `tambien` (otros que toca). Aquí va lo común
//  de cada tipo: qué suelen pedir, el esquema para atacarlo, lo que hay que
//  saber antes y las trampas que más puntos quitan (según los criterios).
//  Las cadenas usan KaTeX entre $…$ (ver Tex.jsx).
// ─────────────────────────────────────────────────────────────────────────────
import { BLOQUES_FQ } from './bloquesFQ.js';
import { BLOQUES_LETRAS } from './bloquesLetras.js';

const r = String.raw;

export const ASIGNATURAS = {
    mat2: { id: 'mat2', grupo: 'mates', nombre: 'Matemáticas II', corto: 'Mates II', emoji: '📐', color: '#4f46e5', fondo: '#e0e7ff', bach: '2.º Bachillerato · Ciencias y Tecnología' },
    ccss: { id: 'ccss', grupo: 'mates', nombre: 'Matemáticas Aplicadas a las CC. SS. II', corto: 'Mates CCSS', emoji: '📊', color: '#0d9488', fondo: '#ccfbf1', bach: '2.º Bachillerato · Humanidades y CC. SS.' },
    fis: { id: 'fis', grupo: 'fq', nombre: 'Física', corto: 'Física', emoji: '🔭', color: '#2563eb', fondo: '#dbeafe', bach: '2.º Bachillerato · Ciencias y Tecnología' },
    qui: { id: 'qui', grupo: 'fq', nombre: 'Química', corto: 'Química', emoji: '⚗️', color: '#c2410c', fondo: '#ffedd5', bach: '2.º Bachillerato · Ciencias y Tecnología' },
    ing: { id: 'ing', grupo: 'idiomas', nombre: 'Lengua Extranjera II: Inglés', corto: 'Inglés', emoji: '🇬🇧', color: '#1d4ed8', fondo: '#dbeafe', bach: '2.º Bachillerato · todas las modalidades' },
    fra: { id: 'fra', grupo: 'idiomas', nombre: 'Lengua Extranjera II: Francés', corto: 'Francés', emoji: '🇫🇷', color: '#be123c', fondo: '#ffe4e6', bach: '2.º Bachillerato · todas las modalidades' },
    len: { id: 'len', grupo: 'lengua', nombre: 'Lengua Castellana y Literatura II', corto: 'Lengua', emoji: '📖', color: '#7B1FA2', fondo: '#f3e8ff', bach: '2.º Bachillerato · todas las modalidades' },
    bio: { id: 'bio', grupo: 'bio', nombre: 'Biología', corto: 'Biología', emoji: '🔬', color: '#16a34a', fondo: '#dcfce7', bach: '2.º Bachillerato · Ciencias y Tecnología' },
};

// Cada herramienta muestra solo sus asignaturas: Math World (/pau) y Física y Química (/fisica/pau)
export const GRUPOS_PAU = {
    mates: {
        titulo: 'PAU Matemáticas', ruta: '/pau', ls: 'pikt_pau_cfg', lsPdf: 'pikt_pau_pdf', tipoRegistro: 'PAU',
        consejos: [
            'Lee el examen entero antes de empezar (4-6 min) y elige las opciones por lo que dominas, no por lo que parece más corto.',
            'Empieza por la pregunta que mejor te sabes: da confianza y asegura puntos.',
            'Regla rápida: unos 8 minutos por punto en Mates II (2 puntos ≈ 16 min) y unos 2 minutos por punto sobre 10 en CCSS (pregunta de 10 ≈ 20 min; Q de 5 ≈ 10 min).',
            'Si te pasas un 25 % del tiempo de una pregunta, déjala, sigue con otra y vuelve al final.',
            'Escribe cada paso y justifica: sin explicaciones no dan la puntuación máxima aunque el resultado esté bien.',
            'Guarda 4-5 minutos para repasar: cuentas, unidades, notación (lím, +C, ∈) y que respondes a lo que se pregunta.',
        ],
    },
    fq: {
        titulo: 'PAU Física y Química', ruta: '/fisica/pau', ls: 'pikt_paufq_cfg', lsPdf: 'pikt_paufq_pdf', tipoRegistro: 'PAU_FQ',
        consejos: [
            'Lee el examen entero (5 min) y elige en cada bloque o pregunta la opción que mejor dominas.',
            'Regla rápida: unos 8 minutos por punto (1 punto ≈ 8 min; pregunta de Química de 2 puntos ≈ 16 min).',
            'Las preguntas teóricas (deduce, define, explica) son puntos rápidos: escríbelas con la fórmula y una frase que la justifique.',
            'Escribe siempre la fórmula antes de sustituir y pon unidades en cada resultado: sin unidades o sin razonamiento se pierde parte de la nota.',
            'Pasa todo al SI antes de operar (cm → m, nC → C, min → s, mL → L) y comprueba que el orden de magnitud tiene sentido.',
            'Si un apartado depende de otro y no te sale, invéntate un valor razonable y sigue: lo corrigen de forma independiente.',
            'Guarda 5 minutos para repasar signos (energías, cargas, potenciales), ajustes de reacciones y unidades.',
        ],
    },
    idiomas: {
        titulo: 'PAU Inglés y Francés', ruta: '/pau/ingles', ls: 'pikt_pauidi_cfg', lsPdf: 'pikt_pauidi_pdf', tipoRegistro: 'PAU_IDIOMAS',
        consejos: [
            'Lee primero las preguntas y después el texto (15 min): así sabes qué buscar mientras lees.',
            'Verdadero/falso: la cita debe ser LITERAL y justificar justo lo que dice la afirmación; sin cita, 0 puntos.',
            'Preguntas abiertas: responde con tus propias palabras. Copiar frases del texto baja la nota.',
            'Si piden elegir 3 de 4 (o 2 de 3), responde solo las que piden: corrigen las primeras.',
            'Redacción: deja unos 30 minutos. Esquema de 2 minutos, 120-160 palabras, conectores variados y el registro adecuado (formal o informal).',
            'Si la redacción no se ajusta al tipo de texto o al tema, vale 0: subraya en el enunciado qué texto te piden.',
            'Guarda 5 minutos para repasar concordancias (he/she + -s), tiempos verbales, acentos en francés y que no te pasas de palabras.',
        ],
    },
    lengua: {
        titulo: 'PAU Lengua Castellana y Literatura', ruta: '/pau/lengua', ls: 'pikt_paulen_cfg', lsPdf: 'pikt_paulen_pdf', tipoRegistro: 'PAU_LENGUA',
        consejos: [
            'Lee el texto periodístico dos veces: una para entenderlo y otra subrayando ideas, campos semánticos y conectores.',
            'El tema es una frase breve y abstracta; la opinión es lo que piensa quien escribe. No los mezcles con un resumen.',
            'En sintaxis, localiza primero todos los verbos y las perífrasis: te dicen cuántas oraciones hay.',
            'En los pares mínimos explica siempre la diferencia de significado Y la sintáctica; solo una de las dos no da el punto.',
            'Comentario literario: autor, obra, año y movimiento sin largas exposiciones teóricas (penalizan hasta 1 punto).',
            'Cita los versos o el texto entre comillas y con el número de verso: sin comillas restan hasta 0,5.',
            'La ortografía y la presentación descuentan: guarda 5 minutos para revisar tildes, puntuación y letra clara.',
        ],
    },
    bio: {
        titulo: 'PAU Biología', ruta: '/pau/biologia', ls: 'pikt_paubio_cfg', lsPdf: 'pikt_paubio_pdf', tipoRegistro: 'PAU_BIO',
        consejos: [
            'Lee el examen entero (5 min) y elige en las preguntas 3, 4 y 5 la opción (A o B) que mejor domines.',
            'Regla rápida: unos 8 minutos por punto (pregunta de 2 puntos ≈ 16 min).',
            'Usa los términos del temario con precisión: «retículo endoplasmático rugoso», no «retículo».',
            'Cuando piden razonar, di el porqué: estructura → función, o qué tiene cada matraz y qué puede hacer con eso.',
            'En las figuras, identifica cada número o letra antes de responder y repasa que no te dejas ninguno.',
            'En genética molecular escribe siempre los extremos 5′ y 3′ y recuerda que el ARN lleva U.',
            'Guarda 5 minutos para repasar: apartados sin contestar, unidades y nombres de moléculas.',
        ],
    },
    todas: {
        titulo: 'PAU Aragón', ruta: '/pau/todas', ls: 'pikt_pautodas_cfg', lsPdf: 'pikt_pautodas_pdf', tipoRegistro: 'PAU',
        consejos: [
            'Lee el examen entero antes de empezar y elige las opciones por lo que dominas, no por lo que parece más corto.',
            'Reparte el tiempo por puntos: en 90 minutos para 10 puntos, unos 8 minutos por punto.',
            'Empieza por la pregunta que mejor te sabes: da confianza y asegura puntos.',
            'Si te atascas, sigue con otra y vuelve al final.',
            'Justifica y explica: los criterios de corrección premian el razonamiento, no solo el resultado.',
            'Guarda 5 minutos para repasar ortografía, unidades y que respondes a lo que se pregunta.',
        ],
    },
};
export const asignaturasDe = (grupo) => (grupo === 'todas' ? Object.values(ASIGNATURAS) : Object.values(ASIGNATURAS).filter((a) => a.grupo === grupo));

const BLOQUES_MATES = [
    {
        id: 'matrices', nombre: 'Matrices y determinantes', emoji: '🔢', color: '#4f46e5', asig: ['mat2', 'ccss'],
        que: 'Operar con matrices dentro de un contexto (poblaciones, mensajes cifrados, presupuestos), calcular potencias $M^k$, la inversa o despejar una ecuación matricial.',
        esquema: [
            'Traduce el enunciado a matrices: ¿qué es cada fila y cada columna?',
            r`Si hay que despejar $X$: agrupa los términos con $X$ en un lado y saca factor común por el lado correcto ($AX+BX=(A+B)X$, nunca $XA+BX$).`,
            r`Antes de usar $A^{-1}$, justifica que existe: $|A|\neq 0$.`,
            r`Para $M^k$: calcula $M^2$, $M^3$… busca el patrón y escríbelo en función de $k$.`,
            'Comprueba el resultado multiplicando (se hace en un minuto y evita perder el apartado).',
        ],
        previos: ['Producto de matrices (fila × columna) y que no es conmutativo', 'Determinantes 2×2 y 3×3 (Sarrus) y sus propiedades', r`Matriz inversa: por adjuntos o por Gauss`, 'Matriz identidad y matriz nula'],
        trampas: [r`Multiplicar por $A^{-1}$ por el lado equivocado.`, 'No justificar que la matriz es regular antes de invertirla (lo penalizan siempre).', r`Escribir $\frac{B}{A}$: no existe la división de matrices.`],
    },
    {
        id: 'sistemas', nombre: 'Sistemas de ecuaciones', emoji: '🧮', color: '#7c3aed', asig: ['mat2', 'ccss'],
        que: 'Plantear un sistema a partir de un problema, clasificarlo con el teorema de Rouché-Frobenius (a veces con un parámetro) y resolverlo.',
        esquema: [
            'Define las incógnitas con palabras (x = precio de la novela…).',
            r`Escribe la matriz de coeficientes $A$ y la ampliada $A^*$.`,
            r`Con parámetro: calcula $|A|$ e iguala a 0 → valores críticos. Para el resto, SCD.`,
            r`Estudia cada valor crítico por separado: $\text{rg}(A)$ y $\text{rg}(A^*)$ → SCD, SCI o SI.`,
            'Si es SCI, la solución depende de un parámetro λ: escríbelo así.',
        ],
        previos: ['Método de Gauss', 'Rango de una matriz', 'Teorema de Rouché-Frobenius', 'Regla de Cramer (opcional)'],
        trampas: ['Olvidar uno de los valores críticos del parámetro.', 'Dar una solución particular cuando es SCI (el criterio la limita a 0,3).', 'Dividir entre una expresión que puede valer 0.'],
    },
    {
        id: 'geometria', nombre: 'Geometría en el espacio', emoji: '📐', color: '#0284c7', asig: ['mat2'],
        que: 'Rectas y planos, posiciones relativas, productos escalar, vectorial y mixto, áreas y volúmenes; muchas veces con un objeto real (una silla, una estructura).',
        esquema: [
            'Dibuja un esquema aunque sea a mano alzada.',
            'Saca los datos que necesitas: puntos y vectores (directores, normales).',
            r`Paralelismo → vectores proporcionales; perpendicularidad → producto escalar 0.`,
            r`Coplanariedad / volumen → producto mixto $[\vec{AB},\vec{AC},\vec{AD}]$ (determinante).`,
            r`Área → módulo del producto vectorial. La hoja del examen trae las fórmulas de área y volumen.`,
        ],
        previos: ['Vectores: coordenadas, módulo', 'Producto escalar, vectorial y mixto', 'Ecuaciones de la recta (paramétricas, implícitas) y del plano', 'Posiciones relativas (rangos)'],
        trampas: ['Olvidar las unidades (m², m³): 0,1 menos.', 'Volumen del tetraedro: dividir el producto mixto entre 6, no entre 3.', 'Confundir vector normal del plano con vector director.'],
    },
    {
        id: 'limites', nombre: 'Límites y continuidad', emoji: '♾️', color: '#db2777', asig: ['mat2', 'ccss'],
        que: 'Calcular límites con indeterminación (sobre todo 0/0 con L’Hôpital), estudiar la continuidad de una función a trozos o hallar asíntotas.',
        esquema: [
            'Sustituye primero: ¿hay indeterminación? Escríbela (0/0, ∞/∞…).',
            r`0/0 o ∞/∞ → L’Hôpital: deriva numerador y denominador por separado. Repite si vuelve a salir.`,
            'Con raíces → multiplica por el conjugado.',
            r`Asíntotas: verticales en los puntos que anulan el denominador; horizontal $y=\lim_{x\to\infty}f$; oblicua $y=mx+n$ con $m=\lim \frac{f(x)}{x}$, $n=\lim (f(x)-mx)$.`,
            r`Continuidad en $a$: $f(a)$ existe, existen los límites laterales y los tres coinciden.`,
        ],
        previos: ['Derivadas de las funciones elementales', 'Regla de L’Hôpital', 'Factorizar polinomios (Ruffini)', 'Límites laterales'],
        trampas: [r`Escribir «$=\frac{0}{0}$» como si fuera un número: indica que es una indeterminación.`, r`No poner «$\lim$» en cada paso (falta de rigor).`, 'Derivar el cociente con la regla del cociente al aplicar L’Hôpital.'],
    },
    {
        id: 'derivadas', nombre: 'Derivadas y optimización', emoji: '📈', color: '#ea580c', asig: ['mat2', 'ccss'],
        que: 'Crecimiento y decrecimiento, máximos y mínimos (relativos y absolutos), curvatura y problemas de optimización con contexto (expedientes, entradas, descargas…).',
        esquema: [
            'En optimización: define la variable y escribe la función que hay que optimizar con su dominio.',
            r`Deriva y resuelve $f'(x)=0$ → puntos críticos (descarta los que no están en el dominio).`,
            r`Estudia el signo de $f'$ por intervalos o usa $f''$.`,
            'En un intervalo cerrado compara también los extremos del intervalo para el máximo/mínimo absoluto.',
            'Responde a la pregunta con la unidad y el contexto (precio final, nº de días…).',
        ],
        previos: ['Reglas de derivación (producto, cociente, cadena)', 'Resolver ecuaciones de 2.º grado y factorizar', r`Relación signo de $f'$ ↔ monotonía y de $f''$ ↔ curvatura`, 'Extremos absolutos en un intervalo cerrado'],
        trampas: ['Incluir valores sin sentido (precios o tiempos negativos): lo penalizan.', 'Dar solo el aumento cuando piden el precio final.', 'Confundir máximo relativo con absoluto.'],
    },
    {
        id: 'integrales', nombre: 'Integrales y áreas', emoji: '∫', color: '#16a34a', asig: ['mat2', 'ccss'],
        que: 'Calcular primitivas (inmediatas, cambio de variable, por partes), aplicar Barrow y calcular áreas entre curvas o con el eje X.',
        esquema: [
            'Para un área: halla los puntos de corte entre las curvas (o con el eje X).',
            r`Mira qué función va por encima en cada tramo (o integra el valor absoluto por tramos).`,
            r`Calcula una primitiva. Busca la forma $f'(x)\,g(f(x))$; si no, partes: $\int u\,dv = uv-\int v\,du$.`,
            r`Barrow: $\int_a^b f = F(b)-F(a)$.`,
            'Responde con unidades de área (u², km²…).',
        ],
        previos: ['Tabla de integrales inmediatas', 'Integración por partes', 'Regla de Barrow', 'Teorema fundamental del cálculo'],
        trampas: [r`Olvidar la constante $+C$ en una integral indefinida (0,3 menos).`, 'Restar las funciones al revés y dar un área negativa.', 'No comprobar el signo de la función en el intervalo.'],
    },
    {
        id: 'probabilidad', nombre: 'Probabilidad', emoji: '🎲', color: '#d97706', asig: ['mat2', 'ccss'],
        que: 'Probabilidad total y Bayes con árboles o tablas, probabilidad condicionada, independencia y la distribución binomial.',
        esquema: [
            'Define los sucesos con letras y escribe los datos como probabilidades: $P(A)=0{,}3$, $P(C\\mid A)=0{,}6$.',
            'Dibuja el árbol (o la tabla de contingencia).',
            r`Probabilidad total: suma las ramas que llegan al suceso. Bayes: $P(A\mid C)=\frac{P(A)\,P(C\mid A)}{P(C)}$.`,
            r`Binomial $B(n,p)$: $P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}$; si piden «al menos» usa el contrario.`,
            'Da el resultado como probabilidad (entre 0 y 1), no como porcentaje.',
        ],
        previos: ['Sucesos, unión, intersección y contrario', 'Probabilidad condicionada', 'Teoremas de la probabilidad total y de Bayes', 'Números combinatorios y binomial'],
        trampas: ['Dar un porcentaje cuando piden una probabilidad (o al revés).', 'Probabilidades mayores que 1 sin comentarlo (0,5 menos).', 'No usar notación de sucesos (en CCSS quitan hasta 1 punto sobre 10).'],
    },
    {
        id: 'normal', nombre: 'Distribución normal', emoji: '🔔', color: '#0891b2', asig: ['mat2', 'ccss'],
        que: 'Tipificar una normal $N(\\mu,\\sigma)$, usar la tabla en los dos sentidos (de $k$ a probabilidad y de probabilidad a $k$) y razonar con la simetría.',
        esquema: [
            r`Escribe la variable: $X\sim N(\mu,\sigma)$.`,
            r`Tipifica: $Z=\frac{X-\mu}{\sigma}\sim N(0,1)$.`,
            r`La tabla da $P(Z\le k)$ con $k\ge 0$. Para el resto: $P(Z>k)=1-P(Z\le k)$ y $P(Z\le -k)=1-P(Z\le k)$.`,
            'Si te dan la probabilidad y buscas el valor, busca dentro de la tabla el valor más próximo.',
            'Contesta a la pregunta del contexto.',
        ],
        previos: ['Tipificación', 'Lectura de la tabla N(0,1)', 'Simetría de la normal', 'Suceso contrario'],
        trampas: ['Usar valores negativos directamente en la tabla.', 'Decir que una probabilidad es 0 porque no sale en la tabla: es «muy pequeña».'],
    },
    {
        id: 'programacion', nombre: 'Programación lineal', emoji: '📊', color: '#0d9488', asig: ['ccss'],
        que: 'Siempre es el ejercicio 1 de CCSS: plantear variables, función objetivo y restricciones, dibujar la región factible y encontrar el óptimo.',
        esquema: [
            'Define las variables de decisión con palabras y la no negatividad $x\\ge0,\\ y\\ge0$.',
            'Escribe la función objetivo (máx. o mín.) y una inecuación por cada restricción.',
            'Dibuja cada recta (dos puntos) y marca qué semiplano cumple la inecuación (prueba con un punto).',
            'Calcula los vértices de la región (intersecciones de rectas) y comprueba que cumplen todo.',
            'Evalúa la función objetivo en cada vértice (o usa rectas de nivel) y contesta con las unidades.',
        ],
        previos: ['Representar rectas', 'Inecuaciones lineales con dos incógnitas', 'Resolver sistemas 2×2', 'Leer un enunciado y traducirlo a ecuaciones'],
        trampas: ['Olvidar la no negatividad (0,25–0,5 puntos).', 'Contar un vértice que no cumple todas las restricciones.', 'Si la función objetivo es paralela a un lado, hay infinitas soluciones: el segmento entero.'],
    },
    {
        id: 'inferencia', nombre: 'Inferencia estadística', emoji: '🎯', color: '#9333ea', asig: ['ccss'],
        que: 'Intervalos de confianza para una proporción, tamaño mínimo de la muestra y distribución de la media muestral.',
        esquema: [
            r`Identifica $n$, $\hat p$ (o $\mu$, $\sigma$) y el nivel de confianza $1-\alpha$.`,
            r`Busca $z_{\alpha/2}$: $P(Z\le z_{\alpha/2})=1-\frac{\alpha}{2}$ (94 % → 1,88; 96 % → 2,05; 95 % → 1,96).`,
            r`Error: $E=z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}}$ e intervalo $(\hat p-E,\ \hat p+E)$.`,
            r`Tamaño: $n\ge \frac{z_{\alpha/2}^2\,\hat p(1-\hat p)}{E^2}$ → redondea SIEMPRE hacia arriba.`,
            r`Media muestral: $\bar X\sim N\!\left(\mu,\frac{\sigma}{\sqrt n}\right)$.`,
        ],
        previos: ['Distribución normal y tabla', 'Proporción muestral', 'Nivel de confianza y error', 'Teorema central del límite'],
        trampas: ['Dejar n con decimales o redondear hacia abajo (−0,5 a −1 punto).', 'Usar z = 1,96 para cualquier nivel.', 'No contestar si el valor afirmado está dentro del intervalo.'],
    },
];

export const BLOQUES = [...BLOQUES_MATES, ...BLOQUES_FQ, ...BLOQUES_LETRAS];

export const bloqueDe = (id) => BLOQUES.find((b) => b.id === id) || BLOQUES[0];
export const NIVEL = { 1: { t: 'Asequible', c: '#16a34a' }, 2: { t: 'Medio', c: '#d97706' }, 3: { t: 'Exigente', c: '#dc2626' } };
