// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · MATEMÁTICAS APLICADAS A LAS CC. SS. II · 2025 y 2026.
//  Cada pregunta se califica sobre 10 (las Q de la 4.ª, sobre 5) y la nota es
//  la suma entre 4 (`escala: 10`). Mismo formato de ejercicio que examenesMat2.js.
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;

const INSTR_2026 = 'Las tres primeras preguntas son obligatorias. En la cuarta se eligen solo DOS de las TRES cuestiones (si se responden las tres, se corrigen las dos primeras). Cada pregunta se califica sobre 10 y la nota final es la suma dividida entre 4. Hay que razonar con rigor y notación adecuada.';
const INSTR_2025 = 'Las tres primeras preguntas son obligatorias. En la cuarta se elige entre la Opción I y la Opción II (dos cuestiones de 5 puntos cada una). Cada pregunta se califica sobre 10 y la nota final es la suma dividida entre 4.';

// Esquema de la región factible: lo dibuja Graficas en EjercicioPAU (campo `pl`)
export const EXAMENES_CCSS = [
    // ═══════════════════════════ 2026 ORDINARIA ═══════════════════════════
    {
        id: 'cs-2026-ord', asig: 'ccss', anio: 2026, conv: 'Ordinaria', instr: INSTR_2026, escala: 10,
        grupos: [['1'], ['2'], ['3'], { opciones: [['Q1'], ['Q2'], ['Q3']], elegir: 2 }],
        lectura: 3, repaso: 4,
        ejercicios: [
            {
                id: 'cs-26o-1', n: '1', pts: 10, min: 23, nivel: 2, bloque: 'programacion', tema: 'Maximizar beneficio · región de 4 vértices',
                titulo: 'Lotes de Novedades y de Reposición',
                previos: ['Plantear inecuaciones a partir de un enunciado', 'Representar rectas y semiplanos', 'Resolver sistemas 2×2 para los vértices', 'Evaluar la función objetivo'],
                enun: 'Una librería prepara cada semana lotes de Novedades y de Reposición. Cada lote de Novedades requiere 3 horas en recepción y 1 hora en etiquetado; cada lote de Reposición, 1 hora en recepción y 2 en etiquetado. Cada departamento dispone como máximo de 100 horas semanales. El beneficio es de 500 € por lote de Novedades y 400 € por lote de Reposición. Además, se compromete a preparar al menos 40 lotes en total cada semana.',
                pl: { restr: [[3, 1, '<=', 100], [1, 2, '<=', 100], [1, 1, '>=', 40]], obj: [500, 400], tipo: 'max', vert: [[0, 40], [0, 50], [20, 40], [30, 10]], opt: [20, 40], max: [40, 60] },
                aps: [
                    {
                        l: 'a', pts: 8, t: 'Determine cuántos lotes de cada tipo debe preparar para maximizar el beneficio, cumpliendo todas las restricciones, y el beneficio máximo.',
                        res: [{ et: 'Lotes de Novedades', v: 20 }, { et: 'Lotes de Reposición', v: 40 }, { et: 'Beneficio máximo (€)', v: 26000 }],
                        sol: [
                            r`Variables: $x$ = lotes de Novedades, $y$ = lotes de Reposición, $x\ge0,\ y\ge0$.`,
                            r`Máx. $B(x,y)=500x+400y$ sujeto a: $3x+y\le100$ (recepción), $x+2y\le100$ (etiquetado), $x+y\ge40$.`,
                            r`Vértices: $(0,40)$, $(0,50)$, $(20,40)$ [corte de $3x+y=100$ y $x+2y=100$] y $(30,10)$ [corte de $3x+y=100$ y $x+y=40$].`,
                            r`$B(0,40)=16000$, $B(0,50)=20000$, $B(20,40)=26000$, $B(30,10)=19000$.`,
                            'Máximo: 20 lotes de Novedades y 40 de Reposición, con 26 000 € de beneficio.',
                        ],
                        crit: [['Variables y no negatividad', 0.5], ['Función objetivo', 0.5], ['Las tres restricciones', 1.5], ['Rectas y semiplanos de la región', 2], ['Intersección (región factible)', 1], ['Vértices (0,4 cada uno)', 1.6], ['Evaluar la función objetivo', 0.4], ['Vértice óptimo y valor', 0.5]],
                    },
                    {
                        l: 'b', pts: 2, t: 'Razone si preparar 10 lotes de Novedades y 40 de Reposición satisface las restricciones. En caso afirmativo, ¿es una solución óptima?',
                        res: [{ et: '¿Es factible?', opciones: ['Sí', 'No'], ok: 0 }, { et: '¿Es óptima?', opciones: ['Sí', 'No'], ok: 1 }],
                        sol: [r`$3\cdot10+40=70\le100$ ✓, $\;10+80=90\le100$ ✓, $\;10+40=50\ge40$ ✓: es factible.`, r`Cumple todas con desigualdad estricta: es un punto interior, no está en el borde. Su beneficio es $21000<26000$: no es óptima.`],
                        crit: [['Comprobar las restricciones (estrictas)', 1], ['Responder', 1]],
                    },
                ],
                clave: 'Escribe una tabla con los datos (horas por lote y horas disponibles) antes de las inecuaciones: así no te equivocas de coeficiente.',
                trampas: ['Olvidar la restricción «al menos 40 lotes».', 'Dar como vértice (100/3, 0): no cumple x + y ≥ 40.'],
            },
            {
                id: 'cs-26o-2', n: '2', pts: 10, min: 21, nivel: 2, bloque: 'derivadas', tema: 'Extremos absolutos y curvatura en un intervalo',
                titulo: 'Descargas ilegales y precio del libro',
                previos: ['Derivar polinomios', 'Resolver una ecuación de 2.º grado', 'Extremos relativos vs absolutos en [a, b]', r`Curvatura con $f''$ y puntos de inflexión`],
                enun: r`Se considera $D(x)=-4x^3+36x^2+864x+400$, que aproxima el número de descargas ilegales en función del aumento de precio $x$ (en euros) sobre un precio base de 10 €, con $2\le x\le15$.`,
                aps: [
                    {
                        l: 'a', pts: 8, t: r`Calcule las descargas para aumentos de 2 y de 15 €. Estudie el crecimiento de $D$ en $[2,15]$. Determine las descargas mínimas y máximas y el precio final en que se alcanzan, indicando si son extremos relativos y/o absolutos.`,
                        res: [{ et: 'D(2)', v: 2240 }, { et: 'D(15)', v: 7960 }, { et: 'Precio final del máximo (€)', v: 22 }, { et: 'Descargas máximas', v: 9040 }],
                        sol: [
                            r`$D(2)=2240$, $\;D(15)=7960$.`,
                            r`$D'(x)=-12x^2+72x+864=-12(x-12)(x+6)$ → $x=12$ (el $-6$ no está en el intervalo).`,
                            r`$D'>0$ en $(2,12)$: crece; $\;D'<0$ en $(12,15)$: decrece.`,
                            r`Máximo relativo y absoluto en $x=12$ (precio final 22 €): $D(12)=9040$ descargas.`,
                            r`Mínimo absoluto en $x=2$ (precio final 12 €): 2240 descargas; no es relativo porque es un extremo del intervalo.`,
                        ],
                        crit: [['Descargas en x = 2 y x = 15', 1], ['Derivada', 1], ['Punto crítico', 1], ['Crecimiento y decrecimiento', 1], ['Mínimo: valor, precio y tipo', 2], ['Máximo: valor, precio y tipo', 2]],
                    },
                    {
                        l: 'b', pts: 2, t: r`Calcule, si existen, los puntos de inflexión de $D(x)$. Estudie su curvatura en $[2,15]$.`,
                        res: [{ et: 'Abscisa del punto de inflexión', v: 3 }],
                        sol: [r`$D''(x)=-24x+72=0\Rightarrow x=3$.`, r`$D''>0$ en $[2,3)$: cóncava hacia arriba (∪). $\;D''<0$ en $(3,15]$: cóncava hacia abajo (∩).`, r`Punto de inflexión $(3,\ 3208)$.`],
                        crit: [['Segunda derivada', 1], ['Punto de inflexión', 0.5], ['Curvatura', 0.5]],
                    },
                ],
                clave: 'Al final te preguntan por el precio FINAL (10 + aumento). Y en un intervalo cerrado, el mínimo absoluto puede estar en un extremo.',
                trampas: ['Dar solo el aumento y no el precio final (−0,5).', 'Llamar «relativo» a un extremo que está en el borde del intervalo.'],
            },
            {
                id: 'cs-26o-3', n: '3', pts: 10, min: 19, nivel: 2, bloque: 'inferencia', tambien: ['probabilidad'], tema: 'Intervalo de confianza + binomial',
                titulo: 'Clientes que compran online',
                previos: [r`Valor crítico $z_{\alpha/2}$ con la tabla`, 'Intervalo de confianza para una proporción', 'Distribución binomial', 'Número combinatorio'],
                enun: 'En una muestra aleatoria simple de 100 clientes de una librería, 52 realizan compras online al menos una vez al mes.',
                aps: [
                    {
                        l: 'a', pts: 5, t: 'Calcule un intervalo de confianza del 96 % para la proporción de clientes que compran online al menos una vez al mes. ¿Hay motivos para dudar de que la proporción real sea del 65 %?',
                        res: [{ et: r`$z_{\alpha/2}$`, v: 2.05, tol: 0.006 }, { et: 'Extremo inferior', v: 0.4176, tol: 0.003 }, { et: 'Extremo superior', v: 0.6224, tol: 0.003 }, { et: '¿Dudar del 65 %?', opciones: ['Sí', 'No'], ok: 0 }],
                        sol: [
                            r`$1-\alpha=0{,}96$ → $P(Z\le z)=0{,}98$ → $z_{\alpha/2}=2{,}05$.`,
                            r`$n=100$, $\hat p=0{,}52$: $E=2{,}05\sqrt{\frac{0{,}52\cdot0{,}48}{100}}\approx0{,}1024$.`,
                            r`IC: $(0{,}52-0{,}1024;\ 0{,}52+0{,}1024)=(0{,}4176;\ 0{,}6224)$.`,
                            '0,65 queda fuera del intervalo: con un 96 % de confianza hay motivos para dudar de esa afirmación.',
                        ],
                        crit: [['Cuantil', 1], ['n y p̂', 1], ['Intervalo', 2], ['Responder', 1]],
                    },
                    {
                        l: 'b', pts: 5, t: 'Suponga que la proporción real es la estimada (0,52). Si se seleccionan 10 clientes al azar con reemplazamiento, calcule la probabilidad de que exactamente 6 compren online al menos una vez al mes.',
                        res: [{ et: 'P(X = 6)', v: 0.2204, tol: 0.001 }],
                        sol: [r`$X$ = nº de clientes que compran online: $X\sim B(10;\ 0{,}52)$.`, r`$P(X=6)=\binom{10}{6}0{,}52^6\,0{,}48^4=210\cdot0{,}01977\cdot0{,}05308\approx0{,}2204$.`],
                        crit: [['Binomial con n y p', 1], ['Expresar P(X = 6)', 1], ['Fórmula', 1], ['Número combinatorio', 1], ['Resultado', 1]],
                    },
                ],
                clave: 'Memoriza los tres valores críticos que más salen: 94 % → 1,88; 95 % → 1,96; 96 % → 2,05.',
                trampas: ['Usar 1,96 para el 96 %.'],
            },
            {
                id: 'cs-26o-q1', n: 'Q1', pts: 5, min: 10, nivel: 1, bloque: 'sistemas', tema: 'Plantear y resolver un sistema',
                titulo: 'Novela, cuaderno y mochila con descuento',
                previos: ['Traducir frases a ecuaciones', 'Aplicar un descuento (× 0,9)', 'Resolver por sustitución'],
                enun: 'Con un descuento del 10 % sobre el precio original, un cliente compró una novela, un cuaderno y una mochila y pagó 117 €. Antes del descuento, el cuaderno costaba la cuarta parte que la novela y la mochila el doble que la novela. Determine el precio original de cada artículo.',
                aps: [{
                    l: '', pts: 5, t: '',
                    res: [{ et: 'Novela (€)', v: 40 }, { et: 'Cuaderno (€)', v: 10 }, { et: 'Mochila (€)', v: 80 }],
                    sol: [r`$x$ = novela, $y$ = cuaderno, $z$ = mochila (precios originales).`, r`$0{,}9(x+y+z)=117$, $\;y=\frac{x}{4}$, $\;z=2x$.`, r`$0{,}9\left(x+\frac x4+2x\right)=117\Rightarrow2{,}925x=117\Rightarrow x=40$.`, 'Novela 40 €, cuaderno 10 €, mochila 80 €.'],
                    crit: [['Variables y las tres ecuaciones', 2], ['Resolver', 3]],
                }],
                clave: 'Define bien las incógnitas como precios ORIGINALES; el descuento solo afecta al total pagado.',
                trampas: ['Aplicar el 10 % a cada precio por separado y liarse.'],
            },
            {
                id: 'cs-26o-q2', n: 'Q2', pts: 5, min: 10, nivel: 1, bloque: 'integrales', tema: 'Barrow con parámetro',
                titulo: 'Beneficio acumulado de una campaña',
                previos: ['Primitiva de un polinomio', 'Regla de Barrow', 'Ecuación de primer grado'],
                enun: r`El beneficio semanal (en cientos de euros) es $B(x)=3x^2+ax+1$, con $x$ en días desde el inicio de la campaña. El beneficio acumulado en los dos primeros días fue de 3000 €: $\int_0^2B(x)\,dx=30$. Determine $a$.`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'a', v: 10 }],
                    sol: [r`$\int(3x^2+ax+1)dx=x^3+\frac{a}{2}x^2+x+C$.`, r`$\left[x^3+\frac a2x^2+x\right]_0^2=8+2a+2=10+2a$.`, r`$10+2a=30\Rightarrow a=10$.`],
                    crit: [['Integral indefinida', 3], ['Barrow', 1], ['Valor de a', 1]],
                }],
                clave: 'Es una integral de polinomio con una letra: trátala como un número.',
                trampas: [],
            },
            {
                id: 'cs-26o-q3', n: 'Q3', pts: 5, min: 10, nivel: 1, bloque: 'probabilidad', tema: 'Bayes',
                titulo: 'Promociones y compras',
                previos: ['Árbol de probabilidades', 'Probabilidad total', 'Teorema de Bayes'],
                enun: 'Una librería ofrece tres promociones: A (300 de cada 1000 clientes), B (el 50 %) y C (el resto). Compran esa semana el 60 % de los que reciben A, el 80 % de los de B y el 70 % de los de C. Se elige un cliente al azar que ha comprado. Calcule la probabilidad de que hubiera recibido la promoción A.',
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'P(Compra)', v: 0.72, tol: 0.002 }, { et: 'P(A | Compra)', v: 0.25, tol: 0.002 }],
                    sol: [r`$P(A)=0{,}3$, $P(B)=0{,}5$, $P(C)=0{,}2$; $\;P(Co\mid A)=0{,}6$, $P(Co\mid B)=0{,}8$, $P(Co\mid C)=0{,}7$.`, r`$P(Co)=0{,}3\cdot0{,}6+0{,}5\cdot0{,}8+0{,}2\cdot0{,}7=0{,}72$.`, r`$P(A\mid Co)=\frac{0{,}18}{0{,}72}=0{,}25$.`],
                    crit: [['Definir los sucesos', 1], ['Probabilidad total', 2], ['Bayes', 2]],
                }],
                clave: 'Bayes en tres líneas: datos con notación, probabilidad total, cociente.',
                trampas: ['No usar notación de sucesos (−1).'],
            },
        ],
    },
    // ═══════════════════════════ 2026 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'cs-2026-ext', asig: 'ccss', anio: 2026, conv: 'Extraordinaria', instr: INSTR_2026, escala: 10,
        grupos: [['1'], ['2'], ['3'], { opciones: [['Q1'], ['Q2'], ['Q3']], elegir: 2 }],
        lectura: 3, repaso: 4,
        ejercicios: [
            {
                id: 'cs-26e-1', n: '1', pts: 10, min: 23, nivel: 3, bloque: 'programacion', tema: 'Maximizar · solución múltiple entera',
                titulo: 'Grupos internacionales y locales en un festival',
                previos: ['Plantear un problema de programación lineal', 'Región factible y vértices', 'Función objetivo paralela a un lado → infinitas soluciones', 'Soluciones enteras de un segmento'],
                enun: 'Un festival tiene grupos internacionales y locales. Cada grupo internacional usa 4 horas de escenario y 2 de pruebas de sonido; cada local, 1 hora de escenario y 1 de pruebas. Hay 24 horas de escenario y 18 de pruebas de sonido. Se quieren al menos 6 actuaciones en total. La recaudación es de 8000 € por grupo internacional y 3000 € por grupo local.',
                pl: { restr: [[4, 1, '<=', 24], [2, 1, '<=', 18], [1, 1, '>=', 6]], obj: [8000, 3000], tipo: 'max', vert: [[0, 6], [0, 18], [3, 12], [6, 0]], opt: [3, 12], max: [8, 20] },
                aps: [
                    {
                        l: 'a', pts: 8, t: 'Determine la combinación óptima de grupos que maximiza la recaudación. ¿Cuál es la recaudación máxima?',
                        res: [{ et: 'Grupos internacionales', v: 3 }, { et: 'Grupos locales', v: 12 }, { et: 'Recaudación máxima (€)', v: 60000 }],
                        sol: [
                            r`$x$ = internacionales, $y$ = locales, $x,y\ge0$. Máx. $R=8000x+3000y$.`,
                            r`Restricciones: $4x+y\le24$, $\;2x+y\le18$, $\;x+y\ge6$.`,
                            r`Vértices: $(0,6)$, $(0,18)$, $(3,12)$ [de $4x+y=24$ y $2x+y=18$], $(6,0)$.`,
                            r`$R(0,6)=18000$, $R(0,18)=54000$, $R(3,12)=60000$, $R(6,0)=48000$.`,
                            '3 grupos internacionales y 12 locales: 60 000 €.',
                        ],
                        crit: [['Variables y no negatividad', 0.5], ['Función objetivo', 0.5], ['Restricciones', 1.5], ['Rectas y semiplanos', 2], ['Región factible', 1], ['Vértices', 1.6], ['Evaluar', 0.4], ['Óptimo', 0.5]],
                    },
                    {
                        l: 'b', pts: 2, t: 'Si la recaudación por grupo local fuese de 4000 €, determine todas las soluciones óptimas enteras. ¿Sería razonable programar solo grupos locales?',
                        res: [{ et: 'Nº de soluciones óptimas enteras', v: 4 }, { et: 'Recaudación máxima (€)', v: 72000 }],
                        sol: [
                            r`$R=8000x+4000y$: $R(0,18)=72000=R(3,12)$, $R(0,6)=24000$, $R(6,0)=48000$.`,
                            r`La función objetivo es paralela a $2x+y=18$: son óptimos todos los puntos del segmento entre $(0,18)$ y $(3,12)$.`,
                            r`Enteras: $(0,18)$, $(1,16)$, $(2,14)$, $(3,12)$.`,
                            'Sí: (0, 18), solo grupos locales, es una de las soluciones óptimas (misma recaudación, 72 000 €).',
                        ],
                        crit: [['Ver que el óptimo es un segmento', 0.5], ['Soluciones enteras', 1], ['Responder', 0.5]],
                    },
                ],
                clave: 'En b) comprueba si la nueva función objetivo es proporcional a alguna restricción: 8000/4000 = 2/1, como 2x + y.',
                trampas: ['Dar solo los dos vértices en b) y olvidar las soluciones enteras intermedias.'],
            },
            {
                id: 'cs-26e-2', n: '2', pts: 10, min: 21, nivel: 2, bloque: 'derivadas', tambien: ['integrales'], tema: 'Máximo de un cociente + integral tipo ln',
                titulo: 'Entradas vendidas según el precio',
                previos: ['Derivada de un cociente', 'Descartar soluciones sin sentido (precio negativo)', r`Integral $\int\frac{u'}{u}dx=\ln|u|$`, 'Regla de Barrow'],
                enun: r`El número de entradas vendidas (en decenas) según el precio $p$ (en €) es $E(p)=\dfrac{2000\,p}{25+p^2}$.`,
                aps: [
                    {
                        l: 'a', pts: 6, t: 'Determine el precio para que el número de entradas vendidas sea un máximo relativo y cuántas se venderían. Calcule el beneficio neto si todas se venden a ese precio y cada entrada tiene un coste fijo de 1 €.',
                        res: [{ et: 'Precio (€)', v: 5 }, { et: 'Entradas vendidas', v: 2000 }, { et: 'Beneficio neto (€)', v: 8000 }],
                        sol: [
                            r`$E'(p)=\frac{2000(25+p^2)-2000p\cdot2p}{(25+p^2)^2}=\frac{2000(25-p^2)}{(25+p^2)^2}$.`,
                            r`$E'=0\Rightarrow p=5$ ($p=-5$ no tiene sentido).`,
                            r`$E'>0$ en $(0,5)$ y $E'<0$ en $(5,\infty)$: máximo en $p=5$.`,
                            r`$E(5)=\frac{10000}{50}=200$ decenas = 2000 entradas.`,
                            r`Beneficio neto: $2000\cdot(5-1)=8000$ €.`,
                        ],
                        crit: [[r`Calcular $E'(p)$`, 2], ['Raíces', 1], ['Carácter del punto crítico', 1], ['Valor máximo', 1], ['Beneficio neto', 1]],
                    },
                    {
                        l: 'b', pts: 4, t: r`Calcule $\displaystyle\int_5^{15}\frac{2000\,p}{25+p^2}\,dp$.`,
                        res: [{ et: 'Valor de la integral', v: 1000 * Math.log(5), tol: 0.5 }],
                        sol: [r`$\int\frac{2000p}{25+p^2}dp=1000\int\frac{2p}{25+p^2}dp=1000\ln(25+p^2)+C$.`, r`$1000\left[\ln(25+p^2)\right]_5^{15}=1000(\ln250-\ln50)=1000\ln5\approx1609{,}44$.`],
                        crit: [['Integral indefinida', 3], ['Barrow', 1]],
                    },
                ],
                clave: 'Cuidado con las unidades: E está en decenas de entradas. Pásalo a entradas antes de calcular el beneficio.',
                trampas: ['Incluir intervalos con precios negativos (−0,5).', 'Olvidar restar el coste de 1 € por entrada.'],
            },
            {
                id: 'cs-26e-3', n: '3', pts: 10, min: 19, nivel: 2, bloque: 'inferencia', tema: 'Intervalo de confianza y tamaño de muestra',
                titulo: 'Asistentes a los conciertos de rock',
                previos: [r`$z_{\alpha/2}$ para el 94 % (1,88)`, 'Intervalo de confianza para una proporción', 'Fórmula del tamaño muestral', 'Redondear n hacia arriba'],
                enun: 'Antes de cerrar el cartel, la promotora hace una encuesta entre las personas que ya han reservado.',
                aps: [
                    {
                        l: 'a', pts: 6, t: 'En una muestra de 400 personas, 260 irán a los conciertos de rock. Calcule un intervalo de confianza al 94 % para la proporción. Una revista afirma que «el 75 % del público acudirá a los conciertos de rock»: ¿los datos respaldan o ponen en duda esta afirmación?',
                        res: [{ et: 'Extremo inferior', v: 0.6052, tol: 0.003 }, { et: 'Extremo superior', v: 0.6948, tol: 0.003 }, { et: 'La afirmación del 75 %…', opciones: ['Se respalda', 'Se pone en duda'], ok: 1 }],
                        sol: [r`$\hat p=\frac{260}{400}=0{,}65$; $\;94\%$ → $P(Z\le z)=0{,}97$ → $z_{\alpha/2}=1{,}88$.`, r`$E=1{,}88\sqrt{\frac{0{,}65\cdot0{,}35}{400}}\approx0{,}0448$.`, r`IC: $(0{,}6052;\ 0{,}6948)$.`, '0,75 no está en el intervalo: los datos ponen en duda la afirmación.'],
                        crit: [['Cuantil', 1.5], ['n y p̂', 1], ['Fórmula e intervalo', 2.5], ['Responder', 1]],
                    },
                    {
                        l: 'b', pts: 4, t: 'Determine el tamaño mínimo de muestra para estimar la proporción de asistentes a conciertos de country con un 94 % de confianza y un error máximo del 4 %, si en una muestra piloto la proporción fue del 25 %.',
                        res: [{ et: 'n mínimo', v: 415 }],
                        sol: [r`$E=z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}}\Rightarrow n\ge\frac{1{,}88^2\cdot0{,}25\cdot0{,}75}{0{,}04^2}=414{,}19$.`, 'Hay que encuestar como mínimo a 415 personas.'],
                        crit: [['Fórmula', 1], ['Sustituir y calcular n (sin redondear arriba: −1)', 3]],
                    },
                ],
                clave: 'En el tamaño de muestra, n siempre se redondea al entero SIGUIENTE, aunque el decimal sea pequeño.',
                trampas: ['Responder 414.'],
            },
            {
                id: 'cs-26e-q1', n: 'Q1', pts: 5, min: 10, nivel: 1, bloque: 'matrices', tema: 'Ecuación matricial AX + B = C',
                titulo: 'Presupuesto de iluminación y sonido',
                previos: ['Despejar X multiplicando por la inversa por la izquierda', 'Inversa de una matriz 2×2', 'Restar y multiplicar matrices'],
                enun: r`Resuelva $AX+B=C$ despejando previamente $X$, con $A=\begin{pmatrix}4&3\\5&4\end{pmatrix}$, $B=\begin{pmatrix}4&-2\\1&0\end{pmatrix}$, $C=\begin{pmatrix}1&1\\2&3\end{pmatrix}$.`,
                aps: [{
                    l: '', pts: 5, t: '',
                    res: [{ et: r`$x_{11}$`, v: -15 }, { et: r`$x_{12}$`, v: 3 }, { et: r`$x_{21}$`, v: 19 }, { et: r`$x_{22}$`, v: -3 }],
                    sol: [r`$AX=C-B\Rightarrow X=A^{-1}(C-B)$ (existe porque $|A|=16-15=1\neq0$).`, r`$A^{-1}=\begin{pmatrix}4&-3\\-5&4\end{pmatrix}$, $\;C-B=\begin{pmatrix}-3&3\\1&3\end{pmatrix}$.`, r`$X=\begin{pmatrix}4&-3\\-5&4\end{pmatrix}\begin{pmatrix}-3&3\\1&3\end{pmatrix}=\begin{pmatrix}-15&3\\19&-3\end{pmatrix}$.`],
                    crit: [['Despejar X', 1], ['Inversa', 2], ['C − B', 1], ['Producto y resultado', 1]],
                }],
                clave: 'Despeja SIEMPRE antes de operar: X = A⁻¹(C − B), con la inversa a la izquierda.',
                trampas: [r`Escribir $X=(C-B)A^{-1}$.`],
            },
            {
                id: 'cs-26e-q2', n: 'Q2', pts: 5, min: 10, nivel: 2, bloque: 'derivadas', tema: 'Hallar coeficientes con condiciones',
                titulo: 'f(x) = 2x³ + bx² + cx + d',
                previos: ['Traducir «pasa por» y «punto crítico» a ecuaciones', 'Resolver un sistema 2×2', 'Criterio de la segunda derivada'],
                enun: r`El beneficio neto (en miles de €) según la intensidad publicitaria $x\in[0,3]$ es $f(x)=2x^3+bx^2+cx+d$. Sin campaña el beneficio es de 8000 €; con intensidad 2, de 16 000 €; y en $x=2$ hay un punto crítico. Calcule $b$, $c$ y $d$, y justifique si en $x=2$ hay máximo o mínimo relativo.`,
                aps: [{
                    l: '', pts: 5, t: '',
                    res: [{ et: 'b', v: -10 }, { et: 'c', v: 16 }, { et: 'd', v: 8 }, { et: 'En x = 2 hay…', opciones: ['Máximo relativo', 'Mínimo relativo'], ok: 1 }],
                    sol: [r`$f(0)=8\Rightarrow d=8$.`, r`$f(2)=16\Rightarrow16+4b+2c+8=16\Rightarrow2b+c=-4$.`, r`$f'(x)=6x^2+2bx+c$, $\;f'(2)=0\Rightarrow24+4b+c=0$.`, r`Restando: $2b=-20\Rightarrow b=-10$, $c=16$.`, r`$f''(x)=12x-20$, $f''(2)=4>0$: mínimo relativo.`],
                    crit: [['Plantear las ecuaciones', 3], ['Valores', 1], ['Carácter del punto crítico', 1]],
                }],
                clave: 'Una condición = una ecuación. Ojo con las unidades: 8000 € son 8 miles de €.',
                trampas: ['Usar 8000 y 16000 en vez de 8 y 16.'],
            },
            {
                id: 'cs-26e-q3', n: 'Q3', pts: 5, min: 10, nivel: 2, bloque: 'probabilidad', tema: 'Probabilidad total + independencia',
                titulo: 'Tres asistentes que vuelven',
                previos: ['Probabilidad total', 'Extracciones con reemplazamiento → independientes', 'Producto de probabilidades'],
                enun: 'El 30 % de asistentes usa la tarifa de estudiantes, el 50 % la de abonados y el resto la general. La probabilidad de volver a otro concierto es del 6 % para estudiantes, del 80 % para abonados y del 70 % para el público general. Si se eligen tres asistentes al azar con reemplazamiento, calcule la probabilidad de que los tres vuelvan.',
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'P(un asistente vuelve)', v: 0.558, tol: 0.002 }, { et: 'P(los tres vuelven)', v: 0.1737, tol: 0.001 }],
                    sol: [r`$P(V)=0{,}3\cdot0{,}06+0{,}5\cdot0{,}8+0{,}2\cdot0{,}7=0{,}558$.`, r`Con reemplazamiento son independientes: $P=0{,}558^3\approx0{,}1737$.`],
                    crit: [['Definir los sucesos', 1], ['Probabilidad de que vuelva uno', 2], ['Los tres', 2]],
                }],
                clave: 'Dos pasos: primero la probabilidad de que vuelva UNO (probabilidad total), después elévala al cubo.',
                trampas: ['No usar notación (−1).'],
            },
        ],
    },
    // ═══════════════════════════ 2025 ORDINARIA ═══════════════════════════
    {
        id: 'cs-2025-ord', asig: 'ccss', anio: 2025, conv: 'Ordinaria', instr: INSTR_2025, escala: 10,
        grupos: [['1'], ['2'], ['3'], { opciones: [['I.Q1', 'I.Q2'], ['II.Q1', 'II.Q2']], elegir: 1, nombres: ['Opción I', 'Opción II'] }],
        lectura: 3, repaso: 4,
        ejercicios: [
            {
                id: 'cs-25o-1', n: '1', pts: 10, min: 23, nivel: 2, bloque: 'programacion', tema: 'Minimizar coste · región de 5 vértices',
                titulo: 'Barritas de proteínas y carbohidratos',
                previos: ['Restricciones de «al menos» (≥) y «no más de» (≤)', 'Pasar céntimos a euros', 'Vértices de una región', 'Minimizar la función objetivo'],
                enun: 'Miguel complementa su dieta con barritas A y B. Cada barrita A cuesta 1,50 € y aporta 20 g de proteínas y 10 g de carbohidratos. Cada barrita B cuesta 1,20 € y aporta 10 g de proteínas y 15 g de carbohidratos. Necesita al menos 600 g de proteínas y al menos 620 g de carbohidratos, y no puede consumir más de 100 barritas en total.',
                pl: { restr: [[20, 10, '>=', 600], [10, 15, '>=', 620], [1, 1, '<=', 100]], obj: [1.5, 1.2], tipo: 'min', vert: [[0, 60], [14, 32], [62, 0], [100, 0], [0, 100]], opt: [14, 32], max: [105, 105] },
                aps: [
                    {
                        l: 'a', pts: 3, t: 'Plantee un problema de programación lineal para saber cuántas barritas de cada tipo debe comprar para que el coste sea mínimo.',
                        sol: [r`$x$ = barritas A, $y$ = barritas B, $x,y\ge0$.`, r`Mín. $C(x,y)=1{,}5x+1{,}2y$.`, r`$20x+10y\ge600$, $\;10x+15y\ge620$, $\;x+y\le100$.`],
                        crit: [['Variables', 0.5], ['No negatividad', 0.5], ['Función objetivo', 0.5], ['Restricciones', 1.5]],
                    },
                    {
                        l: 'b', pts: 7, t: 'Resuelva el problema y determine el coste mínimo.',
                        res: [{ et: 'Barritas A', v: 14 }, { et: 'Barritas B', v: 32 }, { et: 'Coste mínimo (€)', v: 59.4, tol: 0.01 }],
                        sol: [
                            r`Vértices: $(0,60)$, $(14,32)$ [de $2x+y=60$ y $2x+3y=124$], $(62,0)$, $(100,0)$, $(0,100)$.`,
                            r`$C(0,60)=72$, $C(14,32)=59{,}4$, $C(62,0)=93$, $C(100,0)=150$, $C(0,100)=120$.`,
                            '14 barritas A y 32 barritas B: coste mínimo de 59,40 €.',
                        ],
                        crit: [['Región factible (0,5 por restricción + intersección)', 3], ['Vértices (0,5 cada uno)', 2.5], ['Evaluar', 0.5], ['Vértice del mínimo', 0.5], ['Valor', 0.5]],
                    },
                ],
                clave: 'Simplifica las restricciones dividiendo (20x + 10y ≥ 600 → 2x + y ≥ 60): los cortes salen mucho más fáciles.',
                trampas: ['Dibujar la región por debajo de las rectas de «al menos».'],
            },
            {
                id: 'cs-25o-2', n: '2', pts: 10, min: 21, nivel: 2, bloque: 'derivadas', tambien: ['limites'], tema: 'Límite en el infinito + máximo',
                titulo: 'Usuarios de la app ViviChat',
                previos: ['Límite de un cociente cuando t → ∞', 'Derivada de un cociente', 'Máximo en un intervalo', 'Unidades (cientos de días)'],
                enun: r`El número de usuarios de ViviChat en el momento $t$ es $N(t)=1400\left(\dfrac{t}{49+t^2}+100\right)$, con $t$ en cientos de días desde el lanzamiento.`,
                aps: [
                    {
                        l: 'a', pts: 3, t: 'La campaña ha tenido éxito si en el lanzamiento (t = 0) hay al menos 100 000 usuarios. ¿Ha sido exitosa? ¿Cuántos usuarios tendrá en un horizonte infinito de tiempo?',
                        res: [{ et: 'N(0)', v: 140000 }, { et: 'Límite cuando t → ∞', v: 140000 }],
                        sol: [r`$N(0)=1400\cdot100=140000\ge100000$: la campaña ha tenido éxito.`, r`$\lim_{t\to\infty}\frac{t}{49+t^2}=0\Rightarrow\lim_{t\to\infty}N(t)=140000$ usuarios.`],
                        crit: [['N(0) y responder', 1], ['Límite', 2]],
                    },
                    {
                        l: 'b', pts: 7, t: r`Con $t\in[1,14]$, calcule cuándo alcanza el máximo de usuarios. ¿Cuántos tendrá? ¿Cuántos días habrán pasado desde el lanzamiento?`,
                        res: [{ et: 't del máximo', v: 7 }, { et: 'Usuarios máximos', v: 140100 }, { et: 'Días', v: 700 }],
                        sol: [r`$N'(t)=1400\cdot\frac{49+t^2-2t^2}{(49+t^2)^2}=\frac{1400(49-t^2)}{(49+t^2)^2}$.`, r`$N'=0\Rightarrow t=7$ ($t=-7$ fuera del intervalo). $N'>0$ en $(1,7)$, $N'<0$ en $(7,14)$: máximo.`, r`$N(7)=1400\left(\frac{7}{98}+100\right)=140100$ usuarios.`, r`$t=7$ cientos de días: 700 días.`],
                        crit: [[r`$N'(t)$`, 2.5], ['Raíces', 1], ['Crecimiento o 2.ª derivada', 2], ['Máximo y su valor', 1], ['Días', 0.5]],
                    },
                ],
                clave: 'El paréntesis multiplica a todo: N(0) no es 100 sino 1400·100.',
                trampas: ['Incluir intervalos con t negativo (−1).', 'Contestar 7 días en lugar de 700.'],
            },
            {
                id: 'cs-25o-3', n: '3', pts: 10, min: 19, nivel: 1, bloque: 'inferencia', tambien: ['probabilidad'], tema: 'Intervalo de confianza + Bayes',
                titulo: 'Ciencia ficción o comedia',
                previos: ['Intervalo de confianza para una proporción', r`$z_{\alpha/2}$ para el 96 %`, 'Probabilidad total', 'Teorema de Bayes'],
                enun: 'Una plataforma de streaming estudia las preferencias de sus usuarios.',
                aps: [
                    {
                        l: 'a', pts: 5, t: 'En una muestra de 300 suscriptores, 210 prefieren Ciencia Ficción y el resto Comedia. Calcule un intervalo de confianza al 96 % para la proporción que prefiere Ciencia Ficción.',
                        res: [{ et: 'Extremo inferior', v: 0.6458, tol: 0.003 }, { et: 'Extremo superior', v: 0.7542, tol: 0.003 }],
                        sol: [r`$\hat p=0{,}7$, $z_{\alpha/2}=2{,}05$.`, r`$E=2{,}05\sqrt{\frac{0{,}7\cdot0{,}3}{300}}\approx0{,}0542$.`, r`IC: $(0{,}6458;\ 0{,}7542)$.`],
                        crit: [['Cuantil', 1.5], ['n y p̂', 1], ['Error', 1.5], ['Intervalo', 1]],
                    },
                    {
                        l: 'b', pts: 5, t: 'El 60 % de los usuarios tiene menos de 30 años y, de ellos, el 80 % prefiere Ciencia Ficción; entre los de 30 o más, el 50 %. El ganador de un sorteo prefiere Ciencia Ficción. ¿Cuál es la probabilidad de que tenga menos de 30 años?',
                        res: [{ et: 'P(< 30 | CF)', v: 0.7059, tol: 0.002 }],
                        sol: [r`$P(CF)=0{,}6\cdot0{,}8+0{,}4\cdot0{,}5=0{,}68$.`, r`$P(E_1\mid CF)=\frac{0{,}48}{0{,}68}\approx0{,}7059$.`],
                        crit: [['Definir sucesos', 1], ['Probabilidad total', 2], ['Bayes', 2]],
                    },
                ],
                clave: 'Dos ejercicios independientes en uno: a) inferencia y b) Bayes.',
                trampas: [],
            },
            {
                id: 'cs-25o-i1', n: 'I.Q1', pts: 5, min: 10, nivel: 2, bloque: 'inferencia', tambien: ['normal'], tema: 'Distribución de la media muestral',
                titulo: 'Horas de cola para un concierto',
                previos: [r`$\bar X\sim N\left(\mu,\frac{\sigma}{\sqrt n}\right)$`, 'Tipificar', 'Tabla de la normal'],
                enun: 'Los estudiantes pasan de media 3,5 horas haciendo cola para un concierto, con desviación típica 1,8 horas. En una muestra de 64 estudiantes, ¿cuál es la probabilidad de que el tiempo medio de espera sea inferior a 4 horas?',
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: r`Desviación de $\bar X$`, v: 0.225, tol: 0.001 }, { et: 'Probabilidad', v: 0.9868, tol: 0.001 }],
                    sol: [r`$\bar X\sim N\left(3{,}5;\ \frac{1{,}8}{\sqrt{64}}\right)=N(3{,}5;\ 0{,}225)$.`, r`$P(\bar X<4)=P\left(Z<\frac{4-3{,}5}{0{,}225}\right)=P(Z<2{,}22)=0{,}9868$.`],
                    crit: [['Parámetros de la media muestral', 1.5], ['Expresar la probabilidad', 1.5], ['Tipificar', 1], ['Tabla', 1]],
                }],
                clave: 'La media de 64 personas varía mucho menos que una persona: divide σ entre √64 = 8.',
                trampas: ['Tipificar con σ = 1,8 en lugar de 0,225.'],
            },
            {
                id: 'cs-25o-i2', n: 'I.Q2', pts: 5, min: 10, nivel: 1, bloque: 'matrices', tema: 'Ecuación matricial AX + 2A = A²',
                titulo: 'Despejar X en AX + 2A = A²',
                previos: ['Despejar X con la inversa', r`$A^{-1}A=I$`, 'Potencia y suma de matrices'],
                enun: r`Dada $A=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}$, resuelva $AX+2A=A^2$ despejando previamente $X$.`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: r`$x_{11}$`, v: -1 }, { et: r`$x_{12}$`, v: -1 }, { et: r`$x_{21}$`, v: -1 }, { et: r`$x_{22}$`, v: 0 }],
                    sol: [r`$|A|=2-1=1\neq0$: existe $A^{-1}$.`, r`$AX=A^2-2A\Rightarrow X=A^{-1}(A^2-2A)=A-2I$.`, r`$X=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}-\begin{pmatrix}2&0\\0&2\end{pmatrix}=\begin{pmatrix}-1&-1\\-1&0\end{pmatrix}$.`],
                    crit: [['Despejar X', 1.5], ['Simplificar o calcular la inversa', 2.5], ['Resultado', 1]],
                }],
                clave: r`Antes de calcular nada, simplifica: $A^{-1}A^2=A$ y $A^{-1}\cdot2A=2I$. Te ahorras la inversa.`,
                trampas: [],
            },
            {
                id: 'cs-25o-ii1', n: 'II.Q1', pts: 5, min: 10, nivel: 1, bloque: 'sistemas', tema: 'Rouché-Frobenius sin parámetro',
                titulo: 'Clasificar y resolver un sistema 3×3',
                previos: ['Método de Gauss', 'Rango', 'Teorema de Rouché-Frobenius'],
                enun: r`Clasifique con el teorema de Rouché-Frobenius y, si es posible, resuelva: $\begin{cases}x-y+2z=-4\\3x-5y+8z=-14\\x+3y-4z=2\end{cases}$`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'Tipo', opciones: ['SCD', 'SCI', 'SI'], ok: 0 }, { et: 'x', v: -2 }, { et: 'y', v: 0 }, { et: 'z', v: -1 }],
                    sol: [r`$E_2-3E_1$: $-2y+2z=-2$; $\;E_3-E_1$: $4y-6z=6$.`, r`De la primera $z=y-1$; sustituyendo: $4y-6y+6=6\Rightarrow y=0$, $z=-1$.`, r`$\text{rg}A=\text{rg}A^*=3=$ nº de incógnitas → SCD. $x=-4+y-2z=-2$.`, r`Solución $(-2,\ 0,\ -1)$.`],
                    crit: [['Escalonar y rangos (SCD)', 3], ['Valores de las incógnitas', 2]],
                }],
                clave: 'Al escalonar con Gauss ya ves los rangos: no hace falta calcular determinantes.',
                trampas: [],
            },
            {
                id: 'cs-25o-ii2', n: 'II.Q2', pts: 5, min: 10, nivel: 2, bloque: 'limites', tema: 'Conjugado y asíntota vertical',
                titulo: 'Límite con raíz en x = 2',
                previos: ['Multiplicar por el conjugado', 'Factorizar un polinomio de 2.º grado', 'Definición de asíntota vertical'],
                enun: r`Dada $f(x)=\dfrac{x-\sqrt{6-x}}{x-2}$, calcule $\lim_{x\to2}f(x)$. ¿Tiene $f$ una asíntota vertical en $x=2$? Justifique con el límite.`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'Límite', v: 1.25, tol: 0.002 }, { et: '¿Asíntota vertical en x = 2?', opciones: ['Sí', 'No'], ok: 1 }],
                    sol: [r`En $x=2$: $\frac{2-2}{0}=\frac00$.`, r`$\frac{(x-\sqrt{6-x})(x+\sqrt{6-x})}{(x-2)(x+\sqrt{6-x})}=\frac{x^2+x-6}{(x-2)(x+\sqrt{6-x})}=\frac{(x+3)(x-2)}{(x-2)(x+\sqrt{6-x})}$.`, r`$\lim_{x\to2}\frac{x+3}{x+\sqrt{6-x}}=\frac54$.`, 'El límite es finito: no hay asíntota vertical en x = 2.'],
                    crit: [['Indeterminación', 0.5], ['Conjugado', 1], ['Operar el numerador', 1], ['Factorizar y simplificar', 1], ['Límite', 0.5], ['Asíntota', 1]],
                }],
                clave: 'Que el denominador se anule no basta para tener asíntota: si el límite es finito, no la hay.',
                trampas: [],
            },
        ],
    },
    // ═══════════════════════════ 2025 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'cs-2025-ext', asig: 'ccss', anio: 2025, conv: 'Extraordinaria', instr: INSTR_2025, escala: 10,
        grupos: [['1'], ['2'], ['3'], { opciones: [['I.Q1', 'I.Q2'], ['II.Q1', 'II.Q2']], elegir: 1, nombres: ['Opción I', 'Opción II'] }],
        lectura: 3, repaso: 4,
        ejercicios: [
            {
                id: 'cs-25e-1', n: '1', pts: 10, min: 23, nivel: 2, bloque: 'programacion', tema: 'Maximizar · comprobar un óptimo múltiple',
                titulo: 'Maíz y trigo',
                previos: ['Restricción «x no debe exceder a y» → x ≤ y', 'Vértices de la región', 'Rectas de nivel paralelas a un lado'],
                enun: 'Un agricultor siembra maíz y trigo, con beneficios de 800 € y 500 € por hectárea. Cada hectárea de maíz requiere 200 kg de fertilizante y la de trigo 300 kg; hay 6000 kg. Debe plantar al menos 10 hectáreas en total, y la superficie de maíz no debe exceder a la de trigo.',
                pl: { restr: [[200, 300, '<=', 6000], [1, 1, '>=', 10], [1, -1, '<=', 0]], obj: [800, 500], tipo: 'max', vert: [[0, 10], [5, 5], [12, 12], [0, 20]], opt: [12, 12], max: [16, 22] },
                aps: [
                    {
                        l: 'a', pts: 8, t: 'Plantee y resuelva un problema de programación lineal que maximice el beneficio.',
                        res: [{ et: 'Hectáreas de maíz', v: 12 }, { et: 'Hectáreas de trigo', v: 12 }, { et: 'Beneficio máximo (€)', v: 15600 }],
                        sol: [r`$x$ = ha de maíz, $y$ = ha de trigo, $x,y\ge0$. Máx. $B=800x+500y$.`, r`$200x+300y\le6000$, $\;x+y\ge10$, $\;x\le y$.`, r`Vértices: $(0,10)$, $(5,5)$, $(12,12)$, $(0,20)$.`, r`$B=5000;\ 6500;\ 15600;\ 10000$. Máximo: 12 ha de maíz y 12 de trigo, 15 600 €.`],
                        crit: [['Planteamiento', 3], ['Región factible', 2.5], ['Vértices', 1.6], ['Evaluar', 0.4], ['Óptimo', 0.5]],
                    },
                    {
                        l: 'b', pts: 2, t: 'Con la misma región y beneficios de 800 € (maíz) y 1200 € (trigo), justifique si (3, 18) podría ser una solución óptima.',
                        res: [{ et: '¿Es óptima?', opciones: ['Sí', 'No'], ok: 0 }],
                        sol: [r`$B=800x+1200y$ es proporcional a $200x+300y$ (razón 4): sus rectas de nivel son paralelas al lado $2x+3y=60$.`, r`$B(0,20)=B(12,12)=24000$: todo el segmento es óptimo.`, r`$(3,18)$: $2\cdot3+3\cdot18=60$ y $3\le18$, $3+18\ge10$ → está en ese segmento: sí es óptima (24 000 €).`],
                        crit: [['Justificación completa (sin puntuaciones intermedias)', 2]],
                    },
                ],
                clave: '«No debe exceder» → ≤. En b) mira si el punto está sobre el lado paralelo a la función objetivo.',
                trampas: ['Escribir y ≤ x al revés.'],
            },
            {
                id: 'cs-25e-2', n: '2', pts: 10, min: 21, nivel: 1, bloque: 'derivadas', tambien: ['limites'], tema: 'Función a trozos: continuidad y máximo',
                titulo: 'Beneficio según el precio unitario',
                previos: ['Continuidad de una función a trozos', 'Límites laterales', 'Derivar cada trozo', 'Máximo absoluto en un intervalo cerrado'],
                enun: r`$B(x)=\begin{cases}2x(32-4x) & \text{si } 0\le x\le3\\-20x+180 & \text{si } 3<x\le9\end{cases}$ es el beneficio mensual (en miles de €) según el precio unitario $x$ (€).`,
                aps: [
                    { l: 'a', pts: 4, t: r`Justifique si $B(x)$ es continua.`, res: [{ et: 'B(3)', v: 120 }, { et: '¿Es continua?', opciones: ['Sí', 'No'], ok: 0 }], sol: [r`Cada trozo es un polinomio: continuo en su intervalo.`, r`En $x=3$: $B(3)=6\cdot20=120$; $\lim_{x\to3^-}=120$; $\lim_{x\to3^+}(-20x+180)=120$.`, r`Coinciden: $B$ es continua en $[0,9]$.`], crit: [['Condición de continuidad en 3', 1], ['Valor en el punto', 0.5], ['Límites laterales y conclusión', 2], ['Resto del intervalo', 0.5]] },
                    { l: 'b', pts: 6, t: 'Calcule el precio unitario que da el máximo beneficio y su valor.', res: [{ et: 'Precio (€)', v: 3 }, { et: 'Beneficio máximo (miles de €)', v: 120 }], sol: [r`En $(0,3)$: $B=64x-8x^2$, $B'=64-16x=0\Rightarrow x=4\notin[0,3]$: $B'>0$, crece.`, r`En $(3,9)$: $B'=-20<0$, decrece; no hay puntos críticos.`, r`Máximo en $x=3$: precio 3 €, beneficio 120 000 €.`], crit: [['Derivada del 1.er trozo y punto crítico fuera', 2.5], ['Evaluar o ver que crece', 0.5], ['2.º trozo sin críticos', 1], ['Máximo y valor', 2]] },
                ],
                clave: 'El punto crítico del primer trozo (x = 4) cae fuera de su intervalo: descártalo y razona con el crecimiento.',
                trampas: ['Dar x = 4 como máximo.'],
            },
            {
                id: 'cs-25e-3', n: '3', pts: 10, min: 19, nivel: 1, bloque: 'probabilidad', tema: 'Intersección, probabilidad total y Bayes',
                titulo: 'Cafetería del museo',
                previos: ['Árbol de probabilidades', 'Probabilidad de la intersección', 'Probabilidad total', 'Teorema de Bayes'],
                enun: 'En la cafetería, el 40 % de los jóvenes prefiere café, el 35 % té y el 25 % bebida fría. De los que prefieren café, el 50 % lo toma sin azúcar; de los de té, el 80 %; y de los de bebida fría, el 40 %.',
                aps: [
                    { l: 'a', pts: 4, t: 'Calcule la probabilidad de que un joven elegido al azar haya pedido una bebida fría sin azúcar.', res: [{ et: 'P(F ∩ S)', v: 0.1, tol: 0.001 }], sol: [r`$P(F\cap S)=P(F)\,P(S\mid F)=0{,}25\cdot0{,}4=0{,}1$.`], crit: [['Expresar P(F ∩ S)', 1], ['Datos', 1], ['Resultado', 2]] },
                    { l: 'b', pts: 6, t: 'Si ha pedido una consumición sin azúcar, calcule la probabilidad de que sea una bebida fría.', res: [{ et: 'P(F | S)', v: 0.1724, tol: 0.002 }], sol: [r`$P(S)=0{,}4\cdot0{,}5+0{,}35\cdot0{,}8+0{,}25\cdot0{,}4=0{,}58$.`, r`$P(F\mid S)=\frac{0{,}1}{0{,}58}\approx0{,}1724$.`], crit: [['Identificar Bayes y datos', 2], ['Probabilidad total', 2], ['Resultado', 2]] },
                ],
                clave: 'a) es solo una rama del árbol; b) es Bayes con esa misma rama arriba.',
                trampas: ['Confundir P(F ∩ S) con P(S | F) = 0,4.'],
            },
            {
                id: 'cs-25e-i1', n: 'I.Q1', pts: 5, min: 10, nivel: 2, bloque: 'matrices', tema: 'Orden de X y ecuación 3AX − B = C',
                titulo: 'Ecuación matricial 3AX − B = C',
                previos: ['Dimensiones en un producto de matrices', 'Inversa 2×2', 'Despejar con un escalar'],
                enun: r`Determine el orden de $X$ para que $3AX-B=C$ esté bien planteada, con $A=\begin{pmatrix}2&1\\1&1\end{pmatrix}$, $B=\begin{pmatrix}3&6&-3\\3&0&3\end{pmatrix}$, $C=\begin{pmatrix}0&3&6\\6&9&-6\end{pmatrix}$. Resuelva despejando previamente $X$.`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'Filas de X', v: 2 }, { et: 'Columnas de X', v: 3 }, { et: r`$x_{21}$`, v: 5 }, { et: r`$x_{23}$`, v: -3 }],
                    sol: [r`$A$ es $2\times2$ y $B$, $C$ son $2\times3$: $X$ debe ser $2\times3$.`, r`$X=\frac13A^{-1}(C+B)$, con $A^{-1}=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}$ ($|A|=1$).`, r`$C+B=\begin{pmatrix}3&9&3\\9&9&-3\end{pmatrix}$, $\;A^{-1}(C+B)=\begin{pmatrix}-6&0&6\\15&9&-9\end{pmatrix}$.`, r`$X=\begin{pmatrix}-2&0&2\\5&3&-3\end{pmatrix}$.`],
                    crit: [['Orden de X', 0.5], ['Despejar', 1], ['Inversa', 2], ['C + B', 0.5], ['Producto', 1]],
                }],
                clave: 'El 3 es un número: se pasa dividiendo. La inversa va a la izquierda porque A está a la izquierda de X.',
                trampas: [],
            },
            {
                id: 'cs-25e-i2', n: 'I.Q2', pts: 5, min: 10, nivel: 2, bloque: 'integrales', tema: 'Área entre parábola y recta',
                titulo: 'El precio de una finca entre un río y un camino',
                previos: ['Puntos de corte de dos curvas', 'Área entre curvas', 'Regla de Barrow', 'Cambio de unidades km² → ha'],
                enun: r`Una finca está delimitada por un río de ecuación $y=(x-2)^2+1$ y un camino de ecuación $y=2x$ (ejes en km). Calcule el área de la finca. Si la hectárea se paga a 3000 €, calcule su precio. Nota: 1 km² = 100 ha.`,
                fig: { tipo: 'finca' },
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'Área (km²)', v: 32 / 3, tol: 0.005 }, { et: 'Precio (€)', v: 3200000, tol: 10 }],
                    sol: [r`Cortes: $(x-2)^2+1=2x\Rightarrow x^2-6x+5=0\Rightarrow x=1,\ x=5$.`, r`Entre 1 y 5 el camino va por encima: $2x-(x^2-4x+5)=-x^2+6x-5$.`, r`Área $=\int_1^5(-x^2+6x-5)dx=\left[-\frac{x^3}{3}+3x^2-5x\right]_1^5=\frac{32}{3}\approx10{,}67\ \text{km}^2$.`, r`$\frac{32}{3}\cdot100=\frac{3200}{3}$ ha → precio $\frac{3200}{3}\cdot3000=3\,200\,000$ €.`],
                    crit: [['Puntos de corte', 0.5], ['Integrando y límites', 1], ['Integral indefinida', 2], ['Barrow', 1], ['Precio', 0.5]],
                }],
                clave: 'Mira el dibujo: la finca está entre las dos curvas, de un corte al otro.',
                trampas: ['Olvidar pasar de km² a hectáreas.'],
            },
            {
                id: 'cs-25e-ii1', n: 'II.Q1', pts: 5, min: 10, nivel: 1, bloque: 'limites', tema: 'Asíntotas de una función racional',
                titulo: 'Asíntotas de (x² + 2)/(x − 2)',
                previos: ['Dominio de una función racional', 'Límites laterales', 'Asíntota oblicua: m y n'],
                enun: r`Justifique la existencia (o ausencia) de asíntotas horizontales, verticales y oblicuas de $f(x)=\dfrac{x^2+2}{x-2}$. Si existen, dé sus ecuaciones.`,
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'Asíntota vertical x =', v: 2 }, { et: 'Oblicua: pendiente m', v: 1 }, { et: 'Oblicua: ordenada n', v: 2 }],
                    sol: [r`Dominio: $\mathbb{R}\setminus\{2\}$. $\lim_{x\to2^\pm}\frac{x^2+2}{x-2}=\frac{6}{0^\pm}=\pm\infty$: AV $x=2$.`, r`$\lim_{x\to\pm\infty}f(x)=\pm\infty$: no hay asíntota horizontal.`, r`$m=\lim\frac{x^2+2}{x^2-2x}=1$; $\;n=\lim\left(\frac{x^2+2}{x-2}-x\right)=\lim\frac{2x+2}{x-2}=2$ → oblicua $y=x+2$.`],
                    crit: [['Dominio', 0.5], ['Plantear el límite', 0.5], ['AV', 1], ['AH (+∞ y −∞)', 1], ['m', 1], ['n', 1]],
                }],
                clave: 'Grado del numerador = grado del denominador + 1 → oblicua (y no horizontal).',
                trampas: [],
            },
            {
                id: 'cs-25e-ii2', n: 'II.Q2', pts: 5, min: 10, nivel: 1, bloque: 'inferencia', tema: 'Tamaño mínimo de la muestra',
                titulo: 'Voluntarios de una ONG',
                previos: [r`$z_{\alpha/2}$ para el 94 %`, 'Fórmula del tamaño muestral', 'Redondear hacia arriba'],
                enun: 'Una ONG estima que el 25 % de los aragoneses colaborarían. ¿A cuántas personas deben encuestar como mínimo para estimar esa proporción con un error máximo del 5 % y un 94 % de confianza?',
                aps: [{
                    l: '', pts: 5, t: '', res: [{ et: 'n mínimo', v: 266 }],
                    sol: [r`$94\%$ → $z_{\alpha/2}=1{,}88$.`, r`$n\ge\frac{1{,}88^2\cdot0{,}25\cdot0{,}75}{0{,}05^2}=265{,}08$.`, 'Como mínimo 266 personas.'],
                    crit: [['Cuantil', 1.5], ['Fórmula del error', 1.5], ['n (sin redondear arriba: −0,5)', 2]],
                }],
                clave: 'n = z²·p(1 − p)/E² y siempre hacia arriba.',
                trampas: ['Responder 265.'],
            },
        ],
    },
];
