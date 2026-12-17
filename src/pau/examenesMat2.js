// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · MATEMÁTICAS II · 2025 y 2026 (ordinaria y extraordinaria).
//  Enunciados y criterios específicos de corrección de la Universidad de
//  Zaragoza; soluciones paso a paso y tiempos recomendados de Pikt.
//  Campos del ejercicio:
//   n (número en el examen), pts, min (minutos recomendados en el examen),
//   nivel 1-3, bloque (+ tambien), tema, titulo, previos[], enun,
//   aps[{ l, pts, t, res[{ et, v, tol? } | { et, opciones[], ok }], sol[], crit[[texto, pts]] }],
//   clave (cómo se ataca), trampas[].
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;

const INSTR_2026 = 'Cinco preguntas de 2 puntos. Las tres primeras son obligatorias; en la 4 y en la 5 se elige una opción. Hay que indicar en la primera página del tríptico las opciones elegidas. Justifica los pasos realizados.';
const INSTR_2025 = 'Cuatro preguntas de 2,5 puntos. La primera es obligatoria; en la 2, la 3 y la 4 se elige una opción. Hay que indicar en la primera página del tríptico las opciones elegidas. Justifica los pasos realizados.';

export const EXAMENES_MAT2 = [
    // ═══════════════════════════ 2026 ORDINARIA ═══════════════════════════
    {
        id: 'm2-2026-ord', asig: 'mat2', anio: 2026, conv: 'Ordinaria', instr: INSTR_2026,
        grupos: [['1'], ['2'], ['3'], ['4.1', '4.2'], ['5.1', '5.2']],
        lectura: 6, repaso: 6,
        ejercicios: [
            {
                id: 'm2-26o-1', n: '1', pts: 2, min: 16, nivel: 2, bloque: 'matrices', tema: 'Potencias de matrices en un modelo',
                titulo: 'Tres especies en un ecosistema',
                previos: ['Producto de una matriz 3×3 por una columna', r`Calcular $M^2$, $M^3$ y encontrar un patrón`, 'Razonar por recurrencia (paso a paso de un mes al siguiente)', r`Matriz nilpotente: si $N^2=0$, $(I+N)^k=I+kN$ (atajo opcional)`],
                enun: r`En un ecosistema interactúan tres especies A, B y C. La población de cada especie en el mes $k$ viene dada por $a_k$, $b_k$ y $c_k$. La evolución puede modelizarse así:
$$\begin{pmatrix}a_{k+1}\\ b_{k+1}\\ c_{k+1}\end{pmatrix}=M\begin{pmatrix}a_{k}\\ b_{k}\\ c_{k}\end{pmatrix}\quad\text{con}\quad M=\begin{pmatrix}1&0&0\\1&1&0\\1&0&1\end{pmatrix}.$$`,
                aps: [
                    {
                        l: 'a', pts: 0.5, t: r`Si en el instante inicial ($k=0$) hay 100 ejemplares de A, 124 de B y 234 de C, ¿cuántos ejemplares hay de cada especie dos meses después?`,
                        res: [{ et: r`$a_2$`, v: 100 }, { et: r`$b_2$`, v: 324 }, { et: r`$c_2$`, v: 434 }],
                        sol: [
                            r`Mes 1: $\begin{pmatrix}1&0&0\\1&1&0\\1&0&1\end{pmatrix}\begin{pmatrix}100\\124\\234\end{pmatrix}=\begin{pmatrix}100\\224\\334\end{pmatrix}$`,
                            r`Mes 2: $M\begin{pmatrix}100\\224\\334\end{pmatrix}=\begin{pmatrix}100\\324\\434\end{pmatrix}$`,
                            'A los dos meses hay 100 ejemplares de A, 324 de B y 434 de C.',
                        ],
                        crit: [['Plantear los cálculos (multiplicar M dos veces)', 0.2], ['Obtener los valores pedidos', 0.3]],
                    },
                    {
                        l: 'b', pts: 0.5, t: r`Razona (sin calcular $M^k$) que se cumple $\begin{pmatrix}a_k\\b_k\\c_k\end{pmatrix}=M^k\begin{pmatrix}a_0\\b_0\\c_0\end{pmatrix}$.`,
                        sol: [
                            r`Llamamos $X_k$ a la columna de poblaciones del mes $k$. El modelo dice $X_{k+1}=M X_k$.`,
                            r`$X_1=MX_0$, $\;X_2=MX_1=M(MX_0)=M^2X_0$, $\;X_3=MX_2=M^3X_0$…`,
                            r`Cada mes se multiplica una vez más por $M$, así que tras $k$ meses $X_k=M^kX_0$.`,
                        ],
                        crit: [['Comprobarlo para algunos valores de k y deducir el resultado (no hace falta inducción)', 0.5]],
                    },
                    {
                        l: 'c', pts: 1, t: r`Calcula $M^k$ con $k\in\mathbb{N}$. ¿Qué ocurrirá con el número de ejemplares de cada especie con el paso del tiempo?`,
                        res: [{ et: r`Con los datos de a), ejemplares de B en el mes 10`, v: 1124 }],
                        sol: [
                            r`$M^2=\begin{pmatrix}1&0&0\\2&1&0\\2&0&1\end{pmatrix}$, $\;M^3=\begin{pmatrix}1&0&0\\3&1&0\\3&0&1\end{pmatrix}$ → patrón: $M^k=\begin{pmatrix}1&0&0\\k&1&0\\k&0&1\end{pmatrix}$.`,
                            r`(Atajo: $M=I+N$ con $N=\begin{pmatrix}0&0&0\\1&0&0\\1&0&0\end{pmatrix}$ y $N^2=0$, luego $M^k=I+kN$.)`,
                            r`Entonces $a_k=a_0$, $\;b_k=b_0+k\,a_0$, $\;c_k=c_0+k\,a_0$.`,
                            r`La especie A se mantiene constante; B y C crecen sin límite (100 ejemplares más cada mes con los datos de a). Por ejemplo $b_{10}=124+1000=1124$.`,
                        ],
                        crit: [[r`Hallar $M^k$ (solo $M^2$ y $M^3$: 0,4)`, 0.8], ['Explicar qué ocurrirá con las poblaciones', 0.2]],
                    },
                ],
                clave: r`Es un ejercicio de «leer el modelo». En a) solo hay que multiplicar dos veces. En c) calcula $M^2$ y $M^3$ y fíjate en qué cambia: solo crece la primera columna.`,
                trampas: ['Multiplicar la columna por la izquierda (vector × matriz).', r`En c) quedarse en $M^3$ sin dar la expresión general.`],
            },
            {
                id: 'm2-26o-2', n: '2', pts: 2, min: 15, nivel: 2, bloque: 'integrales', tambien: ['derivadas', 'limites'], tema: 'Primitiva con condición inicial y monotonía',
                titulo: 'Encontrar f a partir de f′',
                previos: [r`Derivada de $\sqrt{x}$: $\frac{1}{2\sqrt x}$`, r`Integral inmediata $\int e^{u}u'\,dx=e^{u}+C$`, 'Calcular la constante con un dato f(a)=b', r`Signo de $f'$ → crecimiento`],
                enun: r`Sea $f(x)$ una función continua definida en $[0,+\infty)$ tal que $f'(x)=\dfrac{e^{\sqrt{x}}}{\sqrt{x}}$ para todo $x>0$, y $f(1)=2e-2$.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Calcula $f(x)$ y $\lim_{x\to0^+} f(x)$.`,
                        res: [{ et: r`Constante de integración $C$`, v: -2 }, { et: r`$\lim_{x\to0^+} f(x)$`, v: 0 }],
                        sol: [
                            r`Como $(\sqrt x)'=\frac{1}{2\sqrt x}$, escribimos $f'(x)=2\cdot\frac{1}{2\sqrt x}e^{\sqrt x}$, que es de la forma $2\,u'e^{u}$.`,
                            r`$f(x)=\int \frac{e^{\sqrt x}}{\sqrt x}dx=2e^{\sqrt x}+C$.`,
                            r`$f(1)=2e+C=2e-2\Rightarrow C=-2$. Así $f(x)=2e^{\sqrt x}-2$.`,
                            r`$\lim_{x\to0^+}\left(2e^{\sqrt x}-2\right)=2e^0-2=0$.`,
                        ],
                        crit: [['Calcular bien una primitiva', 0.5], ['Calcular el valor de la constante', 0.3], ['Calcular el límite', 0.2]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Halla los intervalos de crecimiento y decrecimiento de $f$. Justifica que $f(x)\ge 0$ para todo $x\ge0$.`,
                        res: [{ et: '¿Cómo es f en (0, +∞)?', opciones: ['Creciente', 'Decreciente', 'Crece y luego decrece'], ok: 0 }],
                        sol: [
                            r`Para $x>0$: $e^{\sqrt x}>0$ y $\sqrt x>0$, luego $f'(x)>0$.`,
                            r`$f$ es estrictamente creciente en $[0,+\infty)$; no decrece en ningún intervalo.`,
                            r`Como $f$ es continua en 0, $f(0)=\lim_{x\to0^+}f(x)=0$. Al ser creciente, $f(x)\ge f(0)=0$ para todo $x\ge0$.`,
                        ],
                        crit: [['Observar el signo de la derivada y deducir que f es creciente', 0.7], ['Justificar que f(x) ≥ 0', 0.3]],
                    },
                ],
                clave: r`Reconoce la «forma $u'e^u$»: el denominador $\sqrt x$ es casi la derivada del exponente. Después, el apartado b) sale gratis: $f'$ es positiva siempre.`,
                trampas: [r`Olvidar el $+C$ al integrar.`, 'Dar intervalos que se salen del dominio [0, +∞).'],
            },
            {
                id: 'm2-26o-3', n: '3', pts: 2, min: 14, nivel: 1, bloque: 'geometria', tambien: ['sistemas'], tema: 'Posición relativa de dos planos',
                titulo: 'Dos planos que siempre se cortan',
                previos: ['Vector normal de un plano Ax+By+Cz+D=0', 'Planos paralelos ↔ normales proporcionales', 'Resolver un sistema compatible indeterminado', 'Ecuaciones paramétricas de una recta'],
                enun: r`Sean los planos $\pi\equiv x-2y+4z+1=0$ y $\pi_d\equiv 2x-3y+6z=d$, con $d\in\mathbb{R}$.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`¿Hay algún valor de $d\in\mathbb{R}$ para el cual los planos $\pi$ y $\pi_d$ no se corten?`,
                        res: [{ et: '¿Existe ese valor de d?', opciones: ['Sí', 'No'], ok: 1 }],
                        sol: [
                            r`Normales: $\vec n=(1,-2,4)$ y $\vec n_d=(2,-3,6)$.`,
                            r`No son proporcionales: $\frac{2}{1}\neq\frac{-3}{-2}$. Por tanto los planos no son paralelos.`,
                            r`Dos planos no paralelos siempre se cortan en una recta: no hay ningún $d$ (el sistema tiene $\text{rg}(A)=\text{rg}(A^*)=2$ para todo $d$).`,
                        ],
                        crit: [['Ver que los normales son linealmente independientes o que el sistema es compatible para todo d', 1]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Calcula, para $d=-2$, los puntos de corte entre los planos $\pi$ y $\pi_d$.`,
                        res: [{ et: 'Coordenada x de los puntos de corte', v: -1 }, { et: 'Si z = 1, ¿cuánto vale y?', v: 2 }],
                        sol: [
                            r`Sistema: $\begin{cases}x-2y+4z=-1\\2x-3y+6z=-2\end{cases}$`,
                            r`$E_2-2E_1$: $\;y-2z=0\Rightarrow y=2z$.`,
                            r`Sustituyendo: $x=-1+2y-4z=-1+4z-4z=-1$.`,
                            r`Con $z=\lambda$: los puntos de corte son los de la recta $\;x=-1,\ y=2\lambda,\ z=\lambda\;$ ($\lambda\in\mathbb{R}$).`,
                        ],
                        crit: [['Resolver el SCI o argumentar que el corte es la recta intersección y obtenerla', 1]],
                    },
                ],
                clave: 'Antes de hacer cuentas, compara los vectores normales: deciden si los planos pueden ser paralelos. En b) resuelve el sistema por Gauss y deja una incógnita como parámetro.',
                trampas: ['No escribir dónde se mueve el parámetro (λ ∈ ℝ).'],
            },
            {
                id: 'm2-26o-4.1', n: '4.1', pts: 2, min: 15, nivel: 2, bloque: 'probabilidad', tema: 'Distribución binomial',
                titulo: 'Test de 4 preguntas contestado al azar',
                previos: ['Distribución binomial B(n, p)', 'Números combinatorios', 'Suceso contrario', 'Traducir «nota ≥ 9» a número de aciertos'],
                enun: 'Un cuestionario tipo test tiene 4 preguntas con 5 respuestas posibles cada una. Cada pregunta bien respondida suma 2,5 puntos; cada respuesta incorrecta resta 0,625 puntos; sin contestar, 0.',
                aps: [
                    {
                        l: 'a', pts: 1, t: '¿Cuál es la probabilidad de sacar sobresaliente (nota ≥ 9) contestando las cuatro preguntas aleatoriamente?',
                        res: [{ et: 'P(sobresaliente)', v: 0.0016, tol: 0.00005 }],
                        sol: [
                            r`Sea $X$ = nº de aciertos. Contestando al azar, $X\sim B(4,\ 1/5)$.`,
                            r`Notas posibles con $x$ aciertos: $2{,}5x-0{,}625(4-x)$ → 4 aciertos: 10; 3 aciertos: 6,875; 2: 3,75; 1: 0,625; 0: −2,5.`,
                            r`Sobresaliente solo con 4 aciertos: $P(X=4)=\left(\frac15\right)^4=\frac{1}{625}=0{,}0016$.`,
                        ],
                        crit: [['Determinar que hay que acertar las cuatro', 0.2], ['Obtener la probabilidad', 0.8]],
                    },
                    {
                        l: 'b', pts: 1, t: '¿Cuál es la probabilidad de suspender (nota < 5) contestando las cuatro preguntas aleatoriamente?',
                        res: [{ et: 'P(suspender)', v: 0.9728, tol: 0.0005 }],
                        sol: [
                            r`Se suspende con 2 o menos aciertos (con 3 ya se tiene 6,875).`,
                            r`$P(X\le2)=1-P(X=3)-P(X=4)$.`,
                            r`$P(X=3)=\binom43\left(\frac15\right)^3\frac45=\frac{16}{625}$.`,
                            r`$P(X\le2)=1-\frac{16}{625}-\frac1{625}=\frac{608}{625}=0{,}9728$.`,
                        ],
                        crit: [['Determinar que suspender es fallar más de una pregunta', 0.2], ['Usar la binomial y obtener la probabilidad', 0.8]],
                    },
                ],
                clave: 'Primero haz la tabla «aciertos → nota»: convierte la pregunta en un número de aciertos. Después es una binomial con p = 1/5.',
                trampas: ['Usar p = 1/4 (hay 5 opciones).', 'Dar 97,28 % cuando piden una probabilidad.'],
            },
            {
                id: 'm2-26o-4.2', n: '4.2', pts: 2, min: 16, nivel: 2, bloque: 'probabilidad', tema: 'Condicionada con tablas · paradoja de Simpson',
                titulo: 'Dos técnicas quirúrgicas',
                previos: ['Leer tablas de contingencia', 'Probabilidad condicionada como cociente de casos', 'Comparar probabilidades por grupos', 'Paradoja de Simpson (idea)'],
                enun: r`En un hospital se usan dos técnicas para una misma lesión. Número de intervenciones:
$$\begin{array}{c|cc} & \text{Técnica 1} & \text{Técnica 2}\\\hline \text{Graves} & 44 & 140\\ \text{Leves} & 136 & 40\end{array}$$
Número de intervenciones efectivas:
$$\begin{array}{c|cc} & \text{Técnica 1} & \text{Técnica 2}\\\hline \text{Graves} & 30 & 102\\ \text{Leves} & 120 & 36\end{array}$$`,
                aps: [
                    {
                        l: 'a', pts: 0.5, t: 'Se elige al azar el expediente de una intervención. Sabiendo que ha sido efectiva, ¿cuál de las dos técnicas es más probable que se haya usado?',
                        res: [{ et: 'Técnica más probable', opciones: ['Técnica 1', 'Técnica 2'], ok: 0 }, { et: 'P(T1 | efectiva)', v: 0.5208, tol: 0.002 }],
                        sol: [
                            r`Efectivas: técnica 1 → $30+120=150$; técnica 2 → $102+36=138$; total 288.`,
                            r`$P(T_1\mid E)=\frac{150}{288}\approx0{,}521$ y $P(T_2\mid E)=\frac{138}{288}\approx0{,}479$. Es más probable la técnica 1.`,
                        ],
                        crit: [['Justificarlo (basta con comparar el número de intervenciones efectivas)', 0.5]],
                    },
                    {
                        l: 'b', pts: 1, t: 'El cirujano quiere la técnica con mayor probabilidad de éxito. ¿Qué técnica elegirá para una lesión leve? ¿Y para una grave?',
                        res: [{ et: 'Lesión leve', opciones: ['Técnica 1', 'Técnica 2'], ok: 1 }, { et: 'Lesión grave', opciones: ['Técnica 1', 'Técnica 2'], ok: 1 }],
                        sol: [
                            r`Leves: $P(E\mid T_1,L)=\frac{120}{136}\approx0{,}882$; $\;P(E\mid T_2,L)=\frac{36}{40}=0{,}9$ → técnica 2.`,
                            r`Graves: $P(E\mid T_1,G)=\frac{30}{44}\approx0{,}682$; $\;P(E\mid T_2,G)=\frac{102}{140}\approx0{,}729$ → técnica 2.`,
                        ],
                        crit: [['Caso de lesiones leves', 0.5], ['Caso de lesiones graves', 0.5]],
                    },
                    {
                        l: 'c', pts: 0.5, t: 'Si se desconoce la gravedad, el protocolo es aplicar la técnica 1. Justifica por qué este protocolo no es el más adecuado.',
                        sol: [
                            r`En global, la técnica 1 parece mejor: $\frac{150}{180}\approx0{,}83$ frente a $\frac{138}{180}\approx0{,}77$.`,
                            'Pero eso ocurre porque la técnica 1 se aplicó sobre todo a lesiones leves, que salen bien más a menudo (paradoja de Simpson).',
                            'En los dos casos (leves y graves) la técnica 2 tiene más probabilidad de éxito, así que, sin conocer la gravedad, se debería elegir la técnica 2.',
                        ],
                        crit: [['Indicar que en ambos casos la técnica 2 es más efectiva y por tanto debe elegirse', 0.5]],
                    },
                ],
                clave: 'Cada probabilidad condicionada es «casos favorables entre los casos del grupo». Separa siempre por grupos antes de comparar.',
                trampas: ['Comparar números absolutos de éxitos en b) en lugar de proporciones.'],
            },
            {
                id: 'm2-26o-5.1', n: '5.1', pts: 2, min: 17, nivel: 2, bloque: 'derivadas', tema: 'Optimización con contexto',
                titulo: 'Archiveros que digitalizan expedientes',
                previos: ['Plantear una función a partir de un enunciado', 'Derivar un polinomio de grado 2', 'Máximo absoluto en un intervalo cerrado', 'Criterio de la segunda derivada'],
                enun: 'Un archivo de la universidad dispone de 70 archiveros. Inicialmente se crea un equipo de 50 archiveros. Cada integrante de ese equipo digitaliza 80 expedientes al mes, y por cada archivero más que se añada al equipo se reduce en uno los expedientes que digitaliza cada archivero al mes. Determina el número de archiveros que deben formar el equipo para que el número de expedientes digitalizados al mes sea máximo.',
                aps: [
                    {
                        l: '', pts: 2, t: '',
                        res: [{ et: 'Nº de archiveros del equipo', v: 65 }, { et: 'Expedientes al mes', v: 4225 }],
                        sol: [
                            r`Sea $n$ el número de archiveros, $50\le n\le70$. Cada uno digitaliza $80-(n-50)=130-n$.`,
                            r`Expedientes al mes: $E(n)=n(130-n)=130n-n^2$.`,
                            r`$E'(n)=130-2n=0\Rightarrow n=65\in[50,70]$. $E''(n)=-2<0$: máximo.`,
                            r`Comprobamos los extremos: $E(50)=4000$, $E(70)=4200$, $E(65)=4225$.`,
                            'El equipo debe tener 65 archiveros: digitalizarán 4225 expedientes al mes.',
                        ],
                        crit: [['Definir la función nº de expedientes', 1], ['Obtener el punto crítico', 0.4], ['Justificar que es el máximo absoluto y dar la solución', 0.6]],
                    },
                ],
                clave: 'Lo difícil es la función: «por cada archivero más, uno menos» → (nº de archiveros) × (expedientes de cada uno). Después es un máximo de una parábola en un intervalo.',
                trampas: ['Usar como variable los archiveros añadidos y responder con ese número en vez del total.', 'No comprobar los extremos del intervalo [50, 70].'],
            },
            {
                id: 'm2-26o-5.2', n: '5.2', pts: 2, min: 13, nivel: 2, bloque: 'limites', tema: 'L’Hôpital dos veces',
                titulo: 'Límite con exponenciales y trigonométricas',
                previos: ['Regla de L’Hôpital', r`Derivada de $e^{\operatorname{sen}x}$ (regla de la cadena)`, 'Derivada del producto', r`Valores de sen, cos en 0`],
                enun: r`Calcula $\displaystyle\lim_{x\to0}\frac{e^{\operatorname{sen}(x)}-e^{x}}{1-\cos(x)}$.`,
                aps: [
                    {
                        l: '', pts: 2, t: '',
                        res: [{ et: 'Valor del límite', v: 0 }],
                        sol: [
                            r`En $x=0$: $\frac{1-1}{1-1}=\frac00$ → L’Hôpital.`,
                            r`$\lim_{x\to0}\frac{\cos x\,e^{\operatorname{sen}x}-e^{x}}{\operatorname{sen}x}$ → sigue siendo $\frac{1-1}{0}=\frac00$.`,
                            r`Otra vez L’Hôpital: $\lim_{x\to0}\frac{-\operatorname{sen}x\,e^{\operatorname{sen}x}+\cos^2x\,e^{\operatorname{sen}x}-e^{x}}{\cos x}=\frac{0+1-1}{1}=0$.`,
                        ],
                        crit: [['Aplicar bien la regla de L’Hôpital una vez', 1], ['Aplicarla bien una segunda vez', 1]],
                    },
                ],
                clave: 'Tras la primera derivada vuelve a salir 0/0: no te asustes, se aplica otra vez. Cuidado con la derivada de cos x · e^{sen x} (producto).',
                trampas: ['Olvidar la regla de la cadena en la segunda derivación.'],
            },
        ],
    },
    // ═══════════════════════════ 2026 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'm2-2026-ext', asig: 'mat2', anio: 2026, conv: 'Extraordinaria', instr: INSTR_2026,
        grupos: [['1'], ['2'], ['3'], ['4.1', '4.2'], ['5.1', '5.2']],
        lectura: 6, repaso: 8,
        ejercicios: [
            {
                id: 'm2-26e-1', n: '1', pts: 2, min: 15, nivel: 2, bloque: 'geometria', tema: 'Puntos coplanarios (producto mixto)',
                titulo: '¿Cojeará la silla?',
                previos: ['Vector entre dos puntos', 'Producto mixto (determinante 3×3)', 'Cuatro puntos son coplanarios ↔ producto mixto 0', 'Ecuación del plano por tres puntos (método alternativo)'],
                enun: 'Reparamos una silla metálica que cojeaba. La tenemos tumbada sobre una mesa de 120 cm de altura. Sus cuatro patas miden 45 cm. Tras la reparación, los extremos inferiores de las patas están en $A(-2,3,120)$, $B(20,42,120)$, $C(-1,4,165)$ y $D(20,43,165)$. Cuando bajemos la silla y la dejemos en el suelo, ¿cojeará o apoyará sus cuatro patas en el suelo plano del taller?',
                aps: [
                    {
                        l: '', pts: 2, t: '',
                        res: [{ et: r`Producto mixto $[\vec{AB},\vec{AC},\vec{AD}]$`, v: -1755 }, { et: '¿Cojea?', opciones: ['Sí, cojea', 'No, apoya las cuatro'], ok: 0 }],
                        sol: [
                            'Apoyará las cuatro patas solo si los cuatro extremos están en un mismo plano.',
                            r`$\vec{AB}=(22,39,0)$, $\;\vec{AC}=(1,1,45)$, $\;\vec{AD}=(22,40,45)$.`,
                            r`$[\vec{AB},\vec{AC},\vec{AD}]=\begin{vmatrix}22&39&0\\1&1&45\\22&40&45\end{vmatrix}=22(45-1800)-39(45-990)=-38610+36855=-1755\neq0$.`,
                            'Los cuatro puntos no son coplanarios: la silla cojeará.',
                            r`(Otra forma: plano por A, B, C: $1755x-990y-17z+8520=0$; al sustituir D no da 0.)`,
                        ],
                        crit: [['Calcular el plano por tres puntos (o el producto mixto)', 1.5], ['Comprobar si el cuarto punto está en el plano y concluir', 0.5]],
                    },
                ],
                clave: 'Traduce «apoya las cuatro patas» a «los cuatro puntos son coplanarios». Con el producto mixto se resuelve en un solo determinante.',
                trampas: ['Perderse con los datos que no hacen falta (altura de la mesa, longitud de las patas).'],
            },
            {
                id: 'm2-26e-2', n: '2', pts: 2, min: 14, nivel: 2, bloque: 'integrales', tambien: ['limites'], tema: 'Teorema fundamental del cálculo + L’Hôpital',
                titulo: 'Una primitiva que no se puede calcular',
                previos: [r`Teorema fundamental del cálculo: si $F$ es primitiva de $f$, $F'=f$`, 'Regla de L’Hôpital', r`Equivalencia $\operatorname{sen}u\sim u$ cuando $u\to0$`, 'Derivada de sen(x²)'],
                enun: r`Hay funciones con primitiva que no se puede expresar con funciones elementales, como $f(x)=\operatorname{sen}(x^2)$. Llamamos $F(x)$ a la primitiva de $f(x)$ que cumple $F(0)=0$.`,
                aps: [
                    { l: 'a', pts: 0.8, t: r`¿Cuál es la derivada de $F(x)$?`, sol: [r`Por ser $F$ una primitiva de $f$: $F'(x)=f(x)=\operatorname{sen}(x^2)$.`], crit: [[r`Decir que $F'(x)=\operatorname{sen}(x^2)$`, 0.8]] },
                    {
                        l: 'b', pts: 1.2, t: r`Utiliza la regla de L’Hôpital para calcular $\displaystyle\lim_{x\to0}\frac{F(x)}{x^3}$.`,
                        res: [{ et: 'Valor del límite', v: 1 / 3, tol: 0.001 }],
                        sol: [
                            r`Como $F(0)=0$: $\frac{F(0)}{0}=\frac00$ → L’Hôpital: $\lim_{x\to0}\frac{\operatorname{sen}(x^2)}{3x^2}$, otra vez $\frac00$.`,
                            r`Otra vez L’Hôpital: $\lim_{x\to0}\frac{2x\cos(x^2)}{6x}=\lim_{x\to0}\frac{\cos(x^2)}{3}=\frac13$.`,
                            r`(O con la equivalencia $\operatorname{sen}(x^2)\sim x^2$: $\frac{x^2}{3x^2}=\frac13$.)`,
                        ],
                        crit: [['Aplicar bien L’Hôpital una vez', 0.7], ['Segunda vez o equivalencia del seno para obtener el límite', 0.5]],
                    },
                ],
                clave: 'No hace falta calcular F: solo necesitas su derivada (que te la dan) y su valor en 0.',
                trampas: ['Intentar calcular la primitiva de sen(x²).'],
            },
            {
                id: 'm2-26e-3', n: '3', pts: 2, min: 13, nivel: 1, bloque: 'matrices', tema: 'Ecuación matricial e inversa',
                titulo: 'MA = I + NA',
                previos: ['Sacar factor común en matrices (por la derecha)', 'Definición de matriz inversa', r`$|AB|=|A|\,|B|$`, 'Restar matrices'],
                enun: r`Sean $A$, $M$ y $N$ matrices cuadradas $4\times4$ que satisfacen $M\cdot A=I+N\cdot A$, donde $I$ es la identidad de orden 4.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Justifica que $A$ es regular.`,
                        sol: [r`$MA-NA=I\Rightarrow (M-N)A=I$.`, r`Tomando determinantes: $|M-N|\cdot|A|=|I|=1$, luego $|A|\neq0$: $A$ es regular.`, r`(Además $A^{-1}=M-N$.)`],
                        crit: [[r`Probar que $|A|\neq0$ o que $A$ tiene inversa a izquierda`, 1]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Si $M=\begin{pmatrix}1&2&3&4\\ \frac12&\frac12&\sqrt3&0\\ \frac13&5&0&-1\\ \pi&0&2&2\end{pmatrix}$ y $N=\begin{pmatrix}0&3&4&2\\ \frac12&-\frac12&\sqrt3&1\\ \frac13&5&-1&0\\ \pi&0&2&1\end{pmatrix}$, calcula $A^{-1}$.`,
                        res: [{ et: r`Elemento (1,4) de $A^{-1}$`, v: 2 }, { et: r`Elemento (2,4) de $A^{-1}$`, v: -1 }],
                        sol: [r`Por a), $A^{-1}=M-N$.`, r`$A^{-1}=\begin{pmatrix}1&-1&-1&2\\0&1&0&-1\\0&0&1&-1\\0&0&0&1\end{pmatrix}$`],
                        crit: [['Dar el valor numérico de la inversa (decir solo M − N: 0,8)', 1]],
                    },
                ],
                clave: r`Saca $A$ factor común por la derecha: $(M-N)A=I$. Eso dice directamente quién es la inversa. Los números raros ($\pi$, $\sqrt3$) se cancelan al restar.`,
                trampas: [r`Escribir $A(M-N)$: el orden importa.`, r`Intentar calcular $M^{-1}$.`],
            },
            {
                id: 'm2-26e-4.1', n: '4.1', pts: 2, min: 17, nivel: 2, bloque: 'derivadas', tambien: ['limites'], tema: 'Asíntotas y monotonía',
                titulo: 'f(x) = x²/(x − 2)',
                previos: ['Asíntota vertical, horizontal y oblicua', 'Derivada de un cociente', 'Tabla de signos de una fracción', 'Usar la monotonía para acotar una función'],
                enun: r`Dada la función $f(x)=\dfrac{x^2}{x-2}$:`,
                aps: [
                    {
                        l: 'a', pts: 0.8, t: 'Calcula sus asíntotas.',
                        res: [{ et: 'Asíntota vertical x =', v: 2 }, { et: 'Pendiente m de la oblicua', v: 1 }, { et: 'Ordenada n de la oblicua', v: 2 }],
                        sol: [
                            r`Vertical: $x=2$, porque $\lim_{x\to2^{\pm}}\frac{x^2}{x-2}=\pm\infty$.`,
                            r`Horizontal no tiene: $\lim_{x\to\pm\infty}f(x)=\pm\infty$.`,
                            r`Oblicua: $m=\lim_{x\to\infty}\frac{x^2}{x(x-2)}=1$; $\;n=\lim_{x\to\infty}\left(\frac{x^2}{x-2}-x\right)=\lim\frac{2x}{x-2}=2$ → $y=x+2$.`,
                        ],
                        crit: [['Asíntota vertical', 0.4], ['Asíntota oblicua (solo la pendiente: 0,2)', 0.4]],
                    },
                    {
                        l: 'b', pts: 1.2, t: r`Estudia su monotonía. Justifica que $f(x)\ge8$ si $x\in[3,5]$.`,
                        res: [{ et: 'Abscisa del mínimo relativo', v: 4 }, { et: 'Valor mínimo en [3, 5]', v: 8 }],
                        sol: [
                            r`$f'(x)=\frac{2x(x-2)-x^2}{(x-2)^2}=\frac{x(x-4)}{(x-2)^2}$.`,
                            r`$f'>0$ en $(-\infty,0)\cup(4,+\infty)$: crece. $\;f'<0$ en $(0,2)\cup(2,4)$: decrece.`,
                            r`Máximo relativo en $(0,0)$ y mínimo relativo en $(4,8)$.`,
                            r`En $[3,5]$: decrece en $[3,4]$ y crece en $[4,5]$, así que el menor valor es $f(4)=\frac{16}{2}=8$. Por tanto $f(x)\ge8$.`,
                        ],
                        crit: [[r`Cálculo de $f'$`, 0.3], [r`Signo de $f'$`, 0.3], ['Intervalos de crecimiento y decrecimiento', 0.2], ['Justificar la cota inferior', 0.4]],
                    },
                ],
                clave: 'Para la cota del final no hay que hacer cuentas nuevas: el mínimo relativo está justo dentro de [3, 5].',
                trampas: [r`Olvidar que $x=2$ no está en el dominio al dar los intervalos.`],
            },
            {
                id: 'm2-26e-4.2', n: '4.2', pts: 2, min: 17, nivel: 2, bloque: 'integrales', tambien: ['derivadas'], tema: 'Área entre una curva y su tangente',
                titulo: 'Área entre f y su recta tangente',
                previos: [r`Recta tangente: $y=f(a)+f'(a)(x-a)$`, 'Factorizar un polinomio de grado 3', 'Área entre dos curvas', 'Regla de Barrow'],
                enun: r`Sea $f(x)=-x^3+4x^2+x-4$. Calcula el área de la región delimitada por $f(x)$ y la recta tangente a $f(x)$ en $x=2$.`,
                aps: [
                    {
                        l: '', pts: 2, t: '',
                        res: [{ et: 'Pendiente de la tangente', v: 5 }, { et: 'Área (u²)', v: 4 / 3, tol: 0.005 }],
                        sol: [
                            r`$f(2)=6$, $\;f'(x)=-3x^2+8x+1$, $\;f'(2)=5$. Tangente: $y=6+5(x-2)=5x-4$.`,
                            r`Cortes: $f(x)-(5x-4)=-x^3+4x^2-4x=-x(x-2)^2=0\Rightarrow x=0,\ x=2$.`,
                            r`En $(0,2)$: $-x(x-2)^2<0$, la tangente va por encima.`,
                            r`Área $=\int_0^2\left(x^3-4x^2+4x\right)dx=\left[\frac{x^4}{4}-\frac{4x^3}{3}+2x^2\right]_0^2=4-\frac{32}{3}+8=\frac43\ \text{u}^2$.`,
                        ],
                        crit: [['Recta tangente', 0.6], ['Puntos de corte', 0.3], ['Plantear el área como integral', 0.1], ['Una primitiva', 0.6], ['Barrow y valor del área', 0.4]],
                    },
                ],
                clave: 'Al restar f − tangente, el punto de tangencia sale como raíz doble: (x − 2)². Así encuentras el otro corte sin Ruffini.',
                trampas: ['Dar el área negativa por restar al revés.'],
            },
            {
                id: 'm2-26e-5.1', n: '5.1', pts: 2, min: 16, nivel: 2, bloque: 'probabilidad', tema: 'Árbol y probabilidad total',
                titulo: 'Dos urnas que intercambian bolas',
                previos: ['Diagrama de árbol', 'Sucesos independientes (extracciones de urnas distintas)', 'Teorema de la probabilidad total', 'Composición de una urna tras cambiar bolas'],
                enun: 'La urna A tiene 2 bolas rojas y 3 azules. La urna B tiene 3 rojas y 2 azules.',
                aps: [
                    {
                        l: 'a', pts: 1, t: 'Si sacamos al azar una bola de cada urna, ¿qué es más probable, que salgan dos bolas del mismo color o de color diferente?',
                        res: [{ et: 'P(mismo color)', v: 0.48, tol: 0.002 }, { et: 'Más probable', opciones: ['Mismo color', 'Distinto color'], ok: 1 }],
                        sol: [
                            r`$P(RR)=\frac25\cdot\frac35=\frac{6}{25}$, $\;P(AzAz)=\frac35\cdot\frac25=\frac6{25}$ → mismo color $\frac{12}{25}=0{,}48$.`,
                            r`Distinto color: $1-\frac{12}{25}=\frac{13}{25}=0{,}52$. Es más probable distinto color.`,
                        ],
                        crit: [['Probabilidades de los dos sucesos de un bloque', 0.4], ['Probabilidad de mismo o distinto color', 0.4], ['Concluir', 0.2]],
                    },
                    {
                        l: 'b', pts: 1, t: 'Las bolas extraídas en a) se introducen en la urna contraria (la de A en B y viceversa). Si ahora sacamos una bola al azar de la urna B, ¿cuál es la probabilidad de que sea azul?',
                        res: [{ et: 'P(azul de B)', v: 0.44, tol: 0.002 }],
                        sol: [
                            'B pierde la bola que salió de B y gana la que salió de A:',
                            r`RR ($\frac6{25}$): B sigue con 3R 2Az → $\frac25$. $\;$ R de A, Az de B ($\frac4{25}$): 4R 1Az → $\frac15$.`,
                            r`Az de A, R de B ($\frac9{25}$): 2R 3Az → $\frac35$. $\;$ AzAz ($\frac6{25}$): 3R 2Az → $\frac25$.`,
                            r`$P(Az)=\frac6{25}\cdot\frac25+\frac4{25}\cdot\frac15+\frac9{25}\cdot\frac35+\frac6{25}\cdot\frac25=\frac{55}{125}=\frac{11}{25}=0{,}44$.`,
                        ],
                        crit: [['Expresar la fórmula de la probabilidad total', 0.4], ['Calcular la probabilidad', 0.6]],
                    },
                ],
                clave: 'En b) dibuja las 4 ramas de a) y escribe al lado cómo queda la urna B en cada una.',
                trampas: ['Olvidar que B también pierde una bola.'],
            },
            {
                id: 'm2-26e-5.2', n: '5.2', pts: 2, min: 17, nivel: 3, bloque: 'normal', tema: 'Normal: buscar σ y un percentil',
                titulo: 'Tasas al consumo de agua',
                previos: ['Tipificar', 'Buscar k en la tabla a partir de una probabilidad', 'Simetría de la normal respecto de la media', 'Percentiles'],
                enun: 'Una comunidad quiere subir las tasas de agua al 20 % de hogares que más consumen por persona y bajarlas a otro 20 % (los que menos). El consumo diario por persona sigue una normal de media 135 litros. Los hogares a los que van a subir las tasas consumen más de 148,44 litros por persona y día. ¿Cómo será el consumo de agua de los hogares a los que van a bajar las tasas?',
                aps: [
                    {
                        l: '', pts: 2, t: '',
                        res: [{ et: 'Desviación típica σ (L)', v: 16, tol: 0.05 }, { et: 'Consumo máximo de los hogares con rebaja (L)', v: 121.56, tol: 0.05 }],
                        sol: [
                            r`$X\sim N(135,\sigma)$ y $P(X>148{,}44)=0{,}2$, es decir, $P\left(Z\le\frac{13{,}44}{\sigma}\right)=0{,}8$.`,
                            r`En la tabla, el valor más próximo a 0,8 es 0,7995 → $k=0{,}84$: $\frac{13{,}44}{\sigma}=0{,}84\Rightarrow\sigma=16$.`,
                            r`Buscamos $a$ con $P(X<a)=0{,}2$. Por simetría, $a=135-13{,}44=121{,}56$ (o: $\frac{a-135}{16}=-0{,}84$).`,
                            'Se bajarán las tasas a los hogares que consuman menos de 121,56 litros por persona y día.',
                        ],
                        crit: [['Extraer P(X > 148,44) = 0,2', 0.2], ['Relacionar con la N(0,1)', 0.4], ['Obtener σ', 0.4], ['Plantear P(X < a) = 0,2', 0.1], ['Relacionar con la N(0,1), valores positivos y suceso contrario', 0.6], ['Responder a la pregunta', 0.3]],
                    },
                ],
                clave: 'Hay un atajo de 2 líneas: la normal es simétrica, así que el 20 % inferior está a la misma distancia de la media (13,44 L) que el 20 % superior.',
                trampas: ['Buscar 0,2 directamente en la tabla (solo tiene valores ≥ 0,5).'],
            },
        ],
    },
    // ═══════════════════════════ 2025 ORDINARIA ═══════════════════════════
    {
        id: 'm2-2025-ord', asig: 'mat2', anio: 2025, conv: 'Ordinaria', instr: INSTR_2025,
        grupos: [['1'], ['2.1', '2.2'], ['3.1', '3.2'], ['4.1', '4.2']],
        lectura: 4, repaso: 4,
        ejercicios: [
            {
                id: 'm2-25o-1', n: '1', pts: 2.5, min: 20, nivel: 1, bloque: 'matrices', tambien: ['sistemas'], tema: 'Matrices aplicadas: criptografía',
                titulo: 'Encriptar el mensaje «HOLA»',
                previos: ['Producto matriz × columna', 'Resolver un sistema 4×4 (Gauss o con un truco)', 'Matriz regular / inversa', 'Sistema con solución única ↔ |A| ≠ 0'],
                enun: r`Encriptamos un mensaje así. Paso 1: cada letra se convierte en un número (A=1, B=2, C=3, …, N=14, Ñ=15, O=16, …, Z=27). Paso 2: con los cuatro números se forma una matriz columna $M_c$. Paso 3: se multiplica $M_E\cdot M_c$, con
$$M_E=\begin{pmatrix}1&1&1&1\\-1&0&-1&-1\\-1&-1&0&-1\\-1&-1&-1&0\end{pmatrix}.$$
El resultado, $M_{final}$, es el mensaje encriptado.`,
                aps: [
                    {
                        l: 'a', pts: 0.5, t: 'Obtén el mensaje encriptado a partir de «HOLA».',
                        res: [{ et: '1.ª componente', v: 37 }, { et: '4.ª componente', v: -36 }],
                        sol: [r`HOLA → $M_c=(8,16,12,1)^t$.`, r`$M_E M_c=\begin{pmatrix}8+16+12+1\\-8-12-1\\-8-16-1\\-8-16-12\end{pmatrix}=\begin{pmatrix}37\\-21\\-25\\-36\end{pmatrix}$`],
                        crit: [['Conversión con la tabla y producto correcto', 0.5]],
                    },
                    {
                        l: 'b', pts: 0.5, t: 'Explica cómo podríamos desencriptar un mensaje recibido.',
                        sol: [r`Hay que resolver el sistema $M_E\,M_c=M_{final}$ con $M_c$ como incógnita (por ejemplo $M_c=M_E^{-1}M_{final}$) y volver a convertir los números en letras con la tabla.`],
                        crit: [['Resolver el sistema y usar la tabla', 0.5]],
                    },
                    {
                        l: 'c', pts: 1, t: r`Si el mensaje encriptado es $M_{final}=(30,-21,-25,-16)^t$, ¿cuál es el mensaje original?`,
                        res: [{ et: '1.ª letra (número)', v: 2 }, { et: '2.ª letra (número)', v: 9 }, { et: '3.ª letra (número)', v: 5 }, { et: '4.ª letra (número)', v: 14 }],
                        sol: [
                            r`Con $s=x_1+x_2+x_3+x_4$: la 1.ª ecuación da $s=30$.`,
                            r`La 2.ª: $-(s-x_2)=-21\Rightarrow x_2=9$. La 3.ª: $s-x_3=25\Rightarrow x_3=5$. La 4.ª: $s-x_4=16\Rightarrow x_4=14$.`,
                            r`$x_1=30-9-5-14=2$. Números 2, 9, 5, 14 → «BIEN».`,
                        ],
                        crit: [['Plantear el sistema', 0.2], ['Resolverlo', 0.7], ['Obtener el mensaje', 0.1]],
                    },
                    {
                        l: 'd', pts: 0.5, t: 'Si quisiéramos utilizar otra matriz de encriptado del mismo tamaño, ¿qué condición debería cumplir para encriptar y desencriptar sin problemas?',
                        sol: [r`Debe ser regular ($|M_E|\neq0$): así el sistema de desencriptado tiene solución única y cada mensaje encriptado corresponde a un solo mensaje original.`],
                        crit: [['Justificar que debe ser regular para tener solución única', 0.5]],
                    },
                ],
                clave: 'En c) no hace falta Gauss: cada fila de M_E es «menos (todo excepto una letra)». Usa la suma s de la primera fila.',
                trampas: ['Decir solo «que el sistema sea compatible» en d): no es suficiente.'],
            },
            {
                id: 'm2-25o-2.1', n: '2.1', pts: 2.5, min: 18, nivel: 3, bloque: 'geometria', tema: 'Productos escalar, vectorial y mixto (teoría)',
                titulo: 'Vectores u, v, w perpendiculares',
                previos: ['Producto vectorial: es perpendicular a los dos factores', 'Producto mixto: es un número', r`Doble producto vectorial: $\vec a\times(\vec b\times\vec c)=\vec b(\vec a\cdot\vec c)-\vec c(\vec a\cdot\vec b)$`, 'Paralelo ↔ proporcional; perpendicular ↔ escalar 0'],
                enun: r`Sean $\vec u$ y $\vec v$ dos vectores no nulos de $\mathbb{R}^3$ perpendiculares entre sí y $\vec w=\vec u\times\vec v$. Se definen $\vec a=(\vec u\times\vec v)+\vec w$, $\;b=\vec v\times(\vec v\times\vec w)$ y $c=\vec u\cdot(\vec v\times\vec w)$. Indica si $a$, $b$ y $c$ son vectores o escalares. Para los que sean vectores, justifica si son paralelos o perpendiculares a $\vec u$, $\vec v$ y $\vec w$.`,
                aps: [
                    {
                        l: '', pts: 2.5, t: '',
                        res: [{ et: 'a es…', opciones: ['Vector paralelo a w', 'Vector paralelo a u', 'Escalar'], ok: 0 }, { et: 'b es…', opciones: ['Vector paralelo a w', 'Vector paralelo a v', 'Escalar'], ok: 0 }, { et: 'c es…', opciones: ['Vector', 'Escalar'], ok: 1 }],
                        sol: [
                            r`$\vec u,\vec v,\vec w$ son tres vectores no nulos perpendiculares dos a dos.`,
                            r`$\vec a=\vec w+\vec w=2\vec w$: vector paralelo a $\vec w$ y perpendicular a $\vec u$ y $\vec v$.`,
                            r`$\vec v\times\vec w$ es perpendicular a $\vec v$ y a $\vec w$, luego es paralelo a $\vec u$ (de hecho $\vec v\times\vec w=|\vec v|^2\vec u$).`,
                            r`$b=\vec v\times(|\vec v|^2\vec u)=|\vec v|^2(\vec v\times\vec u)=-|\vec v|^2\vec w$: vector paralelo a $\vec w$, perpendicular a $\vec u$ y $\vec v$.`,
                            r`$c=\vec u\cdot(\vec v\times\vec w)$ es un producto escalar: es un número (el producto mixto, $|\vec u|^2|\vec v|^2\neq0$).`,
                        ],
                        crit: [['Clasificar cada uno como vector o escalar (0,2 cada uno)', 0.6], ['a paralelo a w', 0.5], ['a perpendicular a u y v', 0.3], ['b paralelo a w', 0.8], ['b perpendicular a u y v', 0.3]],
                    },
                ],
                clave: 'Piensa en u, v, w como los tres ejes (i, j, k). Con un ejemplo (u = i, v = j, w = k) ves enseguida qué sale, y luego lo justificas en general.',
                trampas: ['Decir que c es un vector: el último producto es escalar.'],
            },
            {
                id: 'm2-25o-2.2', n: '2.2', pts: 2.5, min: 20, nivel: 1, bloque: 'geometria', tema: 'Ecuaciones de rectas y planos',
                titulo: 'Recta perpendicular a un plano y plano que contiene una recta',
                previos: ['Vector normal de un plano', 'Ecuaciones paramétricas de la recta', 'Vector director de una recta dada como corte de dos planos (producto vectorial)', 'Plano con un punto y dos vectores'],
                enun: '',
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Halla las ecuaciones paramétricas de la recta $s$ que pasa por $P(4,-3,0)$ y es perpendicular al plano $\pi\equiv x-2y+z-1=0$.`,
                        sol: [r`El director de $s$ es el normal de $\pi$: $(1,-2,1)$.`, r`$s\equiv\begin{cases}x=4+\lambda\\y=-3-2\lambda\\z=\lambda\end{cases}\quad\lambda\in\mathbb{R}$`],
                        crit: [['Obtener el vector normal al plano', 0.5], ['Escribir las paramétricas', 0.5]],
                    },
                    {
                        l: 'b', pts: 1.5, t: r`Halla la ecuación del plano que contiene al punto $Q(1,2,3)$ y a la recta $r\equiv\begin{cases}x+y+z=1\\x-2y=0\end{cases}$`,
                        res: [{ et: 'Plano 8x − 7y + 3z + D = 0: valor de D', v: -3 }],
                        sol: [
                            r`Director de $r$: $(1,1,1)\times(1,-2,0)=(2,1,-3)$. Un punto de $r$ (con $y=0$): $R(0,0,1)$.`,
                            r`Segundo vector del plano: $\vec{RQ}=(1,2,2)$.`,
                            r`Normal: $(2,1,-3)\times(1,2,2)=(8,-7,3)$. Plano: $8x-7y+3z+D=0$; pasa por $R$: $3+D=0\Rightarrow D=-3$.`,
                            r`$\pi'\equiv 8x-7y+3z-3=0$ (comprobación con Q: $8-14+9-3=0$ ✓).`,
                        ],
                        crit: [['Vector director de r', 0.5], ['Segundo vector del plano', 0.5], ['Ecuación del plano', 0.5]],
                    },
                ],
                clave: 'Dos «recetas» clásicas: recta ⊥ plano → el normal es el director; plano que contiene una recta y un punto → director de la recta + vector desde un punto de la recta.',
                trampas: ['Usar Q como punto de r.'],
            },
            {
                id: 'm2-25o-3.1', n: '3.1', pts: 2.5, min: 21, nivel: 2, bloque: 'integrales', tambien: ['derivadas'], tema: 'Integral por partes + optimización',
                titulo: 'El error de aproximar eˣ por mx',
                previos: ['Cuadrado de una diferencia', r`Integración por partes ($\int xe^x dx$)`, 'Regla de Barrow', 'Mínimo de una función de 2.º grado'],
                enun: r`Queremos aproximar $f(x)=e^x$, con $x\in[0,1]$, por $g_m(x)=mx$ con $m\in\mathbb{R}$. Definimos el error de la aproximación como $\text{err}(m)=\displaystyle\int_0^1\left(f(x)-g_m(x)\right)^2dx$.`,
                aps: [
                    {
                        l: 'a', pts: 1.5, t: r`Comprueba que $\text{err}(m)=\frac{e^2}{2}-\frac12-2m+\frac{m^2}{3}$.`,
                        sol: [
                            r`$(e^x-mx)^2=e^{2x}-2mxe^x+m^2x^2$.`,
                            r`$\int_0^1e^{2x}dx=\left[\frac{e^{2x}}{2}\right]_0^1=\frac{e^2}{2}-\frac12$; $\;\int_0^1m^2x^2dx=\frac{m^2}{3}$.`,
                            r`Por partes ($u=x$, $dv=e^xdx$): $\int xe^xdx=xe^x-e^x$, así $\int_0^1xe^xdx=[e^x(x-1)]_0^1=0-(-1)=1$.`,
                            r`$\text{err}(m)=\frac{e^2}{2}-\frac12-2m\cdot1+\frac{m^2}{3}$ ✓`,
                        ],
                        crit: [['Desarrollar el cuadrado', 0.2], ['Primitiva', 0.8], ['Barrow', 0.5]],
                    },
                    {
                        l: 'b', pts: 1, t: r`¿Qué valor de $m$ minimiza el error? ¿Cuál es el error mínimo?`,
                        res: [{ et: 'm', v: 3 }, { et: 'Error mínimo', v: 0.1945, tol: 0.001 }],
                        sol: [r`$\text{err}'(m)=-2+\frac{2m}{3}=0\Rightarrow m=3$; $\;\text{err}''(m)=\frac23>0$: mínimo.`, r`$\text{err}(3)=\frac{e^2}{2}-\frac12-6+3=\frac{e^2-7}{2}\approx0{,}1945$.`],
                        crit: [['Derivada', 0.3], ['Punto donde se anula', 0.2], ['Comprobar que es mínimo', 0.3], ['Error mínimo', 0.2]],
                    },
                ],
                clave: 'Te dan el resultado de a): úsalo para comprobar tus cuentas. Aunque no te salga a), haz b) con la fórmula dada.',
                trampas: ['No avisar si el resultado no coincide con la fórmula del enunciado (−0,3).'],
            },
            {
                id: 'm2-25o-3.2', n: '3.2', pts: 2.5, min: 21, nivel: 2, bloque: 'integrales', tambien: ['limites'], tema: 'Límite + área con el eje X',
                titulo: 'Un límite y el área de cos²x·sen x',
                previos: ['Regla de L’Hôpital (o equivalencias)', r`Integral inmediata $\int \cos^2x\,\operatorname{sen}x\,dx$ (forma $u^n u'$)`, 'Signo de una función en un intervalo', 'Barrow'],
                enun: '',
                aps: [
                    {
                        l: 'a', pts: 1.25, t: r`Calcula $\displaystyle\lim_{x\to0}\frac{x^2-\operatorname{sen}(x^2)}{1-\cos(x)}$.`,
                        res: [{ et: 'Valor del límite', v: 0 }],
                        sol: [
                            r`$\frac00$ → L’Hôpital: $\lim_{x\to0}\frac{2x-2x\cos(x^2)}{\operatorname{sen}x}=\lim_{x\to0}\frac{x}{\operatorname{sen}x}\cdot2\left(1-\cos(x^2)\right)$.`,
                            r`$\frac{x}{\operatorname{sen}x}\to1$ y $2(1-\cos(x^2))\to0$, luego el límite es $0$.`,
                        ],
                        crit: [['Pasos claros del cálculo del límite', 1.25]],
                    },
                    {
                        l: 'b', pts: 1.25, t: r`Calcula el área de la región limitada por $f(x)=\cos^2(x)\operatorname{sen}(x)$, $x\in[0,\pi]$, y el eje de abscisas.`,
                        res: [{ et: 'Área (u²)', v: 2 / 3, tol: 0.003 }],
                        sol: [
                            r`En $[0,\pi]$: $\operatorname{sen}x\ge0$ y $\cos^2x\ge0$, así que $f\ge0$.`,
                            r`$\int\cos^2x\operatorname{sen}x\,dx=-\frac{\cos^3x}{3}+C$.`,
                            r`Área $=\left[-\frac{\cos^3x}{3}\right]_0^\pi=\frac13+\frac13=\frac23\ \text{u}^2$.`,
                        ],
                        crit: [['Signo de la función en el intervalo', 0.25], ['Primitiva', 0.8], ['Barrow (sin unidades: −0,1)', 0.2]],
                    },
                ],
                clave: 'En b) el sen x es (menos) la derivada del cos x: es una potencia de u por u′.',
                trampas: ['Olvidar las unidades de área.'],
            },
            {
                id: 'm2-25o-4.1', n: '4.1', pts: 2.5, min: 21, nivel: 2, bloque: 'probabilidad', tema: 'Árboles en varias etapas',
                titulo: 'Una ficha que se mueve por un tablero', fig: { tipo: 'tablero' },
                previos: ['Diagrama de árbol de varias etapas', 'Probabilidad de un camino = producto', 'Probabilidad total', 'Comprobar que las probabilidades suman 1'],
                enun: 'Tablero de tres casillas en fila: 1 | 2 | 3. En cada turno se lanza una moneda: si sale cara la ficha intenta ir a la izquierda; si sale cruz, a la derecha. Si no puede moverse, se queda en su casilla ese turno.',
                aps: [
                    {
                        l: 'a', pts: 0.5, t: 'Construye un árbol o una tabla con las probabilidades de pasar de una casilla a otra en un turno.',
                        sol: [r`$\begin{array}{c|ccc}\text{desde}\backslash\text{a} & 1 & 2 & 3\\\hline 1 & \frac12 & \frac12 & 0\\ 2 & \frac12 & 0 & \frac12\\ 3 & 0 & \frac12 & \frac12\end{array}$`],
                        crit: [['Tabla o árbol correcto', 0.5]],
                    },
                    {
                        l: 'b', pts: 1, t: 'Si la ficha está en la casilla 1, ¿cuál es la probabilidad de que tras tres turnos esté de nuevo en la casilla 1?',
                        res: [{ et: 'Probabilidad', v: 0.375, tol: 0.002 }],
                        sol: [
                            r`Tras 2 turnos desde 1: $P(1)=\frac12\cdot\frac12+\frac12\cdot\frac12=\frac12$, $\;P(2)=\frac14$, $\;P(3)=\frac14$.`,
                            r`Tercer turno a la casilla 1: $\frac12\cdot\frac12+\frac14\cdot\frac12+\frac14\cdot0=\frac38$.`,
                        ],
                        crit: [['Estrategia coherente y probabilidad', 1]],
                    },
                    {
                        l: 'c', pts: 1, t: 'La ficha empieza en la casilla 1 con probabilidad 1/2 y en la 2 o la 3 con probabilidad 1/4 cada una. ¿Cuál es la probabilidad de que esté en cada casilla dos turnos después de empezar?',
                        res: [{ et: 'P(casilla 1)', v: 0.375, tol: 0.002 }, { et: 'P(casilla 2)', v: 0.3125, tol: 0.002 }, { et: 'P(casilla 3)', v: 0.3125, tol: 0.002 }],
                        sol: [
                            r`Tras 1 turno: $P(1)=\frac12\cdot\frac12+\frac14\cdot\frac12=\frac38$, $\;P(2)=\frac12\cdot\frac12+\frac14\cdot\frac12=\frac38$, $\;P(3)=\frac14\cdot\frac12+\frac14\cdot\frac12=\frac14$.`,
                            r`Tras 2 turnos: $P(1)=\frac38\cdot\frac12+\frac38\cdot\frac12=\frac38$, $\;P(2)=\frac38\cdot\frac12+\frac14\cdot\frac12=\frac5{16}$, $\;P(3)=\frac38\cdot\frac12+\frac14\cdot\frac12=\frac5{16}$.`,
                            r`Comprobación: $\frac6{16}+\frac5{16}+\frac5{16}=1$ ✓`,
                        ],
                        crit: [['Estrategia coherente (solo una casilla: 0,4)', 1]],
                    },
                ],
                clave: 'Calcula turno a turno la probabilidad de estar en cada casilla (una fila de tres números). Siempre deben sumar 1.',
                trampas: ['Si la suma no es 1 y no se comenta, −0,3.'],
            },
            {
                id: 'm2-25o-4.2', n: '4.2', pts: 2.5, min: 20, nivel: 2, bloque: 'probabilidad', tema: 'Condicionada e independencia',
                titulo: 'P(A|B) = 2/3 y P(B|A) = 3/4',
                previos: [r`$P(A\mid B)=\frac{P(A\cap B)}{P(B)}$`, 'Sucesos independientes', 'Probabilidad de la unión', 'Leyes de De Morgan / contrario'],
                enun: r`Dados dos sucesos con $P(A\mid B)=\frac23$ y $P(B\mid A)=\frac34$:`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Si $A$ y $B$ fueran independientes, ¿cuánto valdría $P(A\cup B)$?`,
                        res: [{ et: r`$P(A\cup B)$`, v: 11 / 12, tol: 0.002 }],
                        sol: [r`Independientes: $P(A)=P(A\mid B)=\frac23$, $\;P(B)=P(B\mid A)=\frac34$, $\;P(A\cap B)=\frac23\cdot\frac34=\frac12$.`, r`$P(A\cup B)=\frac23+\frac34-\frac12=\frac{11}{12}$.`],
                        crit: [['Razonar P(A) = P(A|B) y P(B) = P(B|A)', 0.3], ['Probabilidad de la intersección', 0.3], ['Probabilidad de la unión', 0.4]],
                    },
                    {
                        l: 'b', pts: 1.5, t: r`Si $P(A\cup B)=\frac56$, ¿cuáles son $P(A)$, $P(B)$ y $P(A\cup\overline{B})$?`,
                        res: [{ et: 'P(A)', v: 20 / 33, tol: 0.002 }, { et: 'P(B)', v: 15 / 22, tol: 0.002 }, { et: r`$P(A\cup\overline{B})$`, v: 17 / 22, tol: 0.002 }],
                        sol: [
                            r`Sea $x=P(A\cap B)$: $P(B)=\frac{x}{2/3}=\frac{3x}{2}$, $\;P(A)=\frac{x}{3/4}=\frac{4x}{3}$.`,
                            r`$\frac{4x}{3}+\frac{3x}{2}-x=\frac56\Rightarrow\frac{11x}{6}=\frac56\Rightarrow x=\frac5{11}$.`,
                            r`$P(A)=\frac{20}{33}$, $\;P(B)=\frac{15}{22}$.`,
                            r`$P(A\cup\overline B)=1-P(\overline A\cap B)=1-\left(P(B)-P(A\cap B)\right)=1-\left(\frac{15}{22}-\frac{10}{22}\right)=\frac{17}{22}$.`,
                        ],
                        crit: [['Cada una de las tres probabilidades (0,5 cada una)', 1.5]],
                    },
                ],
                clave: 'Pon todo en función de una sola incógnita, P(A ∩ B): las dos condicionadas te dan P(A) y P(B).',
                trampas: ['Probabilidades fuera de [0, 1] sin comentarlo (−0,5).'],
            },
        ],
    },
    // ═══════════════════════════ 2025 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'm2-2025-ext', asig: 'mat2', anio: 2025, conv: 'Extraordinaria', instr: INSTR_2025,
        grupos: [['1'], ['2.1', '2.2'], ['3.1', '3.2'], ['4.1', '4.2']],
        lectura: 4, repaso: 5,
        ejercicios: [
            {
                id: 'm2-25e-1', n: '1', pts: 2.5, min: 21, nivel: 3, bloque: 'geometria', tambien: ['derivadas'], tema: 'Volumen del tetraedro con parámetro',
                titulo: 'Una estructura con forma de tetraedro',
                previos: ['Producto mixto y volumen del tetraedro (÷ 6)', 'Puntos de un segmento: E + λ·EF', 'Producto vectorial y área del triángulo', 'Máximo de una función lineal en un intervalo'],
                enun: r`Se quiere construir un tetraedro con base de vértices $A(0,0,0)$, $B(2,0,\frac12)$ y $C(\frac32,3,1)$, y el vértice superior $D$ en una viga recta entre $E(0,1,3)$ y $F(3,2,3)$: $D=E+\lambda\vec{EF}$ con $\lambda\in[0,1]$. Datos en metros.`,
                aps: [
                    {
                        l: 'a', pts: 1.5, t: 'Calcula el volumen máximo de dicha estructura.',
                        res: [{ et: 'λ del volumen máximo', v: 0 }, { et: 'Volumen máximo (m³)', v: 67 / 24, tol: 0.005 }],
                        sol: [
                            r`$D=(3\lambda,\ 1+\lambda,\ 3)$; $\;\vec{AB}=(2,0,\frac12)$, $\vec{AC}=(\frac32,3,1)$, $\vec{AD}=(3\lambda,1+\lambda,3)$.`,
                            r`$[\vec{AB},\vec{AC},\vec{AD}]=2(9-1-\lambda)+\frac12\left(\frac32(1+\lambda)-9\lambda\right)=\frac{67-23\lambda}{4}$.`,
                            r`Es positivo en $[0,1]$, así que $V(\lambda)=\frac{67-23\lambda}{24}$, que decrece con $\lambda$.`,
                            r`Máximo en $\lambda=0$ ($D=E$): $V=\frac{67}{24}\approx2{,}79\ \text{m}^3$.`,
                        ],
                        crit: [['Producto mixto en función de λ', 0.5], ['Razonar que es positivo en [0, 1]', 0.3], ['Fórmula del volumen', 0.2], ['Justificar que el máximo es con λ = 0', 0.3], ['Volumen máximo (sin unidades −0,1)', 0.2]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Sabiendo que el volumen de una pirámide es un tercio del área de la base por la altura, calcula la altura de la estructura (de $D$ a la base) si $\lambda=1$.`,
                        res: [{ et: 'Altura (m)', v: 44 / Math.sqrt(637), tol: 0.005 }],
                        sol: [
                            r`$\lambda=1$: $V=\frac{44}{24}=\frac{11}{6}\ \text{m}^3$.`,
                            r`$\vec{AB}\times\vec{AC}=\left(-\frac32,-\frac54,6\right)$, $\;|\vec{AB}\times\vec{AC}|=\frac{\sqrt{637}}{4}$, área de la base $=\frac{\sqrt{637}}{8}\approx3{,}15\ \text{m}^2$.`,
                            r`$h=\frac{3V}{\text{Área}}=\frac{11/2}{\sqrt{637}/8}=\frac{44}{\sqrt{637}}\approx1{,}74\ \text{m}$.`,
                        ],
                        crit: [['Despejar la altura', 0.3], ['Área de la base', 0.5], ['Resultado', 0.2]],
                    },
                ],
                clave: 'El parámetro λ solo mueve D por la viga: el volumen queda como una función lineal de λ, y su máximo está en un extremo.',
                trampas: ['Dividir entre 3 en vez de entre 6 el producto mixto.', 'Olvidar m³ / m.'],
            },
            {
                id: 'm2-25e-2.1', n: '2.1', pts: 2.5, min: 21, nivel: 2, bloque: 'sistemas', tema: 'Discusión de un sistema con parámetro',
                titulo: 'Sistema con parámetro m',
                previos: ['Determinante 3×3', 'Factorizar un polinomio de grado 3', 'Teorema de Rouché-Frobenius', 'Resolver un SCI con un parámetro'],
                enun: r`Dado el sistema $\begin{cases}x+2y-z=-1\\8x+my-6z=-8\\-x-2y+m^2z=m\end{cases}$ con $m\in\mathbb{R}$:`,
                aps: [
                    {
                        l: 'a', pts: 1.5, t: r`Estudia, en función de $m$, el número de soluciones del sistema.`,
                        res: [{ et: 'm = 1', opciones: ['SCD', 'SCI', 'SI'], ok: 1 }, { et: 'm = −1', opciones: ['SCD', 'SCI', 'SI'], ok: 2 }, { et: 'm = 16', opciones: ['SCD', 'SCI', 'SI'], ok: 2 }],
                        sol: [
                            r`$|A|=\begin{vmatrix}1&2&-1\\8&m&-6\\-1&-2&m^2\end{vmatrix}=m^3-16m^2-m+16=(m-16)(m^2-1)$.`,
                            r`$m\notin\{16,1,-1\}$: $\text{rg}A=\text{rg}A^*=3$ → SCD (solución única).`,
                            r`$m=1$: la 3.ª ecuación es la 1.ª cambiada de signo → $\text{rg}A=\text{rg}A^*=2$: SCI (infinitas).`,
                            r`$m=-1$: sumando 1.ª y 3.ª, $0=-2$ → SI (sin solución).`,
                            r`$m=16$: $E_2-8E_1$: $2z=0$; $\;E_3+E_1$: $255z=15$ → contradicción: SI.`,
                        ],
                        crit: [['Caso compatible determinado', 0.3], ['Caso m = 16', 0.4], ['Caso m = 1', 0.4], ['Caso m = −1', 0.4]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Resuelve, si es posible, el sistema para $m=1$.`,
                        sol: [
                            r`Quedan $x+2y-z=-1$ y $8x+y-6z=-8$. Despejando $x=-1-2y+z$ y sustituyendo: $-15y+2z=0$.`,
                            r`Con $y=2t$: $z=15t$, $x=-1+11t$. Soluciones $(x,y,z)=(-1+11t,\ 2t,\ 15t)$, $t\in\mathbb{R}$.`,
                        ],
                        res: [{ et: 'Si t = 1 (y = 2), ¿cuánto vale x?', v: 10 }],
                        crit: [['Solución dependiente de un parámetro (sin parámetro: máx. 0,3)', 1]],
                    },
                ],
                clave: 'Calcula |A| y factorízalo: cada raíz es un caso. Estudia los casos sustituyendo el valor en el sistema (Gauss suele ser más rápido que los menores).',
                trampas: ['Dejar sin estudiar alguno de los tres valores.'],
            },
            {
                id: 'm2-25e-2.2', n: '2.2', pts: 2.5, min: 21, nivel: 3, bloque: 'matrices', tambien: ['sistemas'], tema: 'Sistemas homogéneos matriciales',
                titulo: 'Matrices columna con A·B = −B',
                previos: [r`Pasar $AB=-B$ a $(A+I)B=0$`, 'Sistemas homogéneos: siempre compatibles', 'Rango y soluciones no nulas', 'Determinante de una matriz triangular'],
                enun: r`Sea $A=\begin{pmatrix}1&1&0&0\\0&1&0&0\\0&0&-1&1\\0&0&0&-1\end{pmatrix}$.`,
                aps: [
                    {
                        l: 'a', pts: 1.5, t: r`Estudia si existen matrices columna no nulas $B$ y $C$ tales que $A\cdot B=-B$ y $A\cdot C=B-C$. En caso afirmativo, calcula su expresión general.`,
                        sol: [
                            r`$AB=-B\iff(A+I)B=0$ con $A+I=\begin{pmatrix}2&1&0&0\\0&2&0&0\\0&0&0&1\\0&0&0&0\end{pmatrix}$.`,
                            r`$2b_1+b_2=0$, $2b_2=0$, $b_4=0$ → $B=(0,0,\alpha,0)^t$, $\alpha\neq0$.`,
                            r`$AC=B-C\iff(A+I)C=B$: $2c_1+c_2=0$, $2c_2=0$, $c_4=\alpha$ → $C=(0,0,\beta,\alpha)^t$, $\beta\in\mathbb{R}$.`,
                        ],
                        crit: [['Obtener la matriz B', 0.8], ['Obtener la matriz C', 0.7]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Sea $D$ una matriz columna no nula tal que $A\cdot D=D$. Demuestra que también $A^{-1}\cdot D=D$.`,
                        sol: [r`$A$ es triangular: $|A|=1\cdot1\cdot(-1)\cdot(-1)=1\neq0$, luego existe $A^{-1}$.`, r`Multiplicando $AD=D$ por $A^{-1}$ a la izquierda: $D=A^{-1}D$.`],
                        crit: [['Justificar que A tiene inversa (necesario)', 0.3], ['Resto del razonamiento', 0.7]],
                    },
                ],
                clave: 'Mueve todo a un lado y saca factor común: aparece un sistema homogéneo con la matriz A + I, que no es regular (por eso hay soluciones no nulas).',
                trampas: ['Decir que la única solución es la nula.', 'Dar una solución particular en vez de la general (máx. 0,5).'],
            },
            {
                id: 'm2-25e-3.1', n: '3.1', pts: 2.5, min: 21, nivel: 2, bloque: 'integrales', tambien: ['derivadas', 'limites'], tema: 'Derivada, integral tipo ln y límite con parámetro',
                titulo: 'f(x) = 2 + sen x · cos x',
                previos: ['Derivada del producto', r`Integral inmediata $\int\frac{u'}{u}dx=\ln|u|+C$`, 'Factorizar polinomios', 'Límites laterales con exponentes enteros'],
                enun: '',
                aps: [
                    { l: 'a', pts: 0.5, t: r`Dada $f(x)=2+\operatorname{sen}(x)\cos(x)$, calcula $f'(x)$.`, sol: [r`$f'(x)=\cos x\cos x+\operatorname{sen}x(-\operatorname{sen}x)=\cos^2x-\operatorname{sen}^2x$.`], crit: [['Derivada correcta', 0.5]] },
                    { l: 'b', pts: 1, t: r`Obtén $\displaystyle\int\frac{\cos^2(x)-\operatorname{sen}^2(x)}{2+\operatorname{sen}(x)\cos(x)}dx$.`, sol: [r`El numerador es la derivada del denominador (apartado a): $\int\frac{f'}{f}dx=\ln|2+\operatorname{sen}x\cos x|+C$.`, r`Como $\operatorname{sen}x\cos x\ge-\frac12$, el denominador es positivo: $\ln(2+\operatorname{sen}x\cos x)+C$.`], crit: [['Primitiva (sin + C: −0,3)', 1]] },
                    {
                        l: 'c', pts: 1, t: r`Calcula (si existe), según $k\in\mathbb{Z}$, $\displaystyle\lim_{x\to1}\frac{x^4+x^3-x^2-x}{(x^2-1)^{2k}}$.`,
                        res: [{ et: 'Para k ≤ 0 el límite vale', v: 0 }, { et: 'Para k ≥ 1', opciones: ['Vale 0', 'Vale +∞', 'No existe'], ok: 2 }],
                        sol: [
                            r`$x^4+x^3-x^2-x=x(x+1)^2(x-1)$, y $(x^2-1)^{2k}=(x-1)^{2k}(x+1)^{2k}$.`,
                            r`Cociente: $x(x+1)^{2-2k}(x-1)^{1-2k}$.`,
                            r`$k\le0$: $1-2k\ge1$ → $(x-1)^{1-2k}\to0$: el límite es $0$.`,
                            r`$k\ge1$: $1-2k$ es negativo e impar → por la izquierda $-\infty$ y por la derecha $+\infty$: no existe.`,
                        ],
                        crit: [['Caso k ≤ 0', 0.5], ['Caso k ≥ 1', 0.5]],
                    },
                ],
                clave: 'Los apartados están encadenados: a) te da la derivada que necesitas en b). En c) factoriza todo para ver qué potencia de (x − 1) queda.',
                trampas: ['Olvidar la constante de integración (−0,3).'],
            },
            {
                id: 'm2-25e-3.2', n: '3.2', pts: 2.5, min: 21, nivel: 2, bloque: 'derivadas', tambien: ['integrales'], tema: 'Monotonía, extremos absolutos y área por partes',
                titulo: 'g(x) = x − sen x',
                previos: ['Signo de 1 − cos x', 'Extremos absolutos de una función monótona en un intervalo', 'Integración por partes', 'Área bajo una curva positiva'],
                enun: r`Sea $g(x)=x-\operatorname{sen}(x)$ con $x\in\mathbb{R}$.`,
                aps: [
                    { l: 'a', pts: 0.5, t: 'Estudia los intervalos de crecimiento y decrecimiento de g(x).', res: [{ et: 'g es…', opciones: ['Creciente en ℝ', 'Decreciente en ℝ', 'Crece y decrece'], ok: 0 }], sol: [r`$g'(x)=1-\cos x\ge0$, y solo vale 0 en puntos aislados ($x=2k\pi$).`, r`$g$ es creciente en todo $\mathbb{R}$.`], crit: [['Derivada', 0.2], ['Conclusión', 0.3]] },
                    { l: 'b', pts: 0.5, t: r`Obtén los máximos y mínimos absolutos de $g(x)$ en $\left[\frac{\pi}{2},\pi\right]$.`, res: [{ et: 'Valor mínimo', v: Math.PI / 2 - 1, tol: 0.005 }, { et: 'Valor máximo', v: Math.PI, tol: 0.005 }], sol: [r`Al ser creciente, el mínimo está en $\frac\pi2$: $g\left(\frac\pi2\right)=\frac\pi2-1\approx0{,}571$; el máximo en $\pi$: $g(\pi)=\pi$.`], crit: [['Justificar dónde están', 0.4], ['Valores', 0.1]] },
                    {
                        l: 'c', pts: 1.5, t: r`Calcula el área delimitada por $h(x)=x\,g(x)$, el eje X y las rectas $x=\frac\pi2$ y $x=\pi$.`,
                        res: [{ et: 'Área (u²)', v: 7 * Math.PI ** 3 / 24 - Math.PI + 1, tol: 0.01 }],
                        sol: [
                            r`En $\left[\frac\pi2,\pi\right]$: $x>0$ y $g(x)>0$ (por b), luego $h>0$.`,
                            r`$h(x)=x^2-x\operatorname{sen}x$. Por partes: $\int x\operatorname{sen}x\,dx=-x\cos x+\operatorname{sen}x$.`,
                            r`Área $=\left[\frac{x^3}{3}+x\cos x-\operatorname{sen}x\right]_{\pi/2}^{\pi}=\left(\frac{\pi^3}{3}-\pi\right)-\left(\frac{\pi^3}{24}-1\right)=\frac{7\pi^3}{24}-\pi+1\approx6{,}90\ \text{u}^2$.`,
                        ],
                        crit: [['Justificar que h es positiva', 0.35], ['Primitiva', 0.85], ['Barrow y área', 0.3]],
                    },
                ],
                clave: 'Cada apartado sirve para el siguiente: a) da el signo, b) da que g > 0 en el intervalo, y por eso en c) no hay que partir el área.',
                trampas: ['Errores de signo en la integración por partes.'],
            },
            {
                id: 'm2-25e-4.1', n: '4.1', pts: 2.5, min: 18, nivel: 1, bloque: 'probabilidad', tema: 'Probabilidad total y Bayes',
                titulo: 'Mujeres en los centros de Teruel',
                previos: ['Probabilidad total', 'Teorema de Bayes', 'Pasar de número de estudiantes a probabilidades', 'Suceso contrario'],
                enun: 'La Universidad de Zaragoza tiene en Teruel la Facultad de Ciencias Sociales, la Escuela Politécnica y la Escuela de Enfermería, con 1550, 250 y 150 estudiantes. En Ciencias Sociales el 74 % son mujeres, en la Politécnica el 18 % y en Enfermería el 76 %.',
                aps: [
                    { l: 'a', pts: 1, t: 'Si se elige un estudiante al azar, ¿cuál es la probabilidad de que sea mujer?', res: [{ et: 'P(M)', v: 0.6697, tol: 0.002 }], sol: [r`Total: 1950. $P(S)=\frac{1550}{1950}$, $P(P)=\frac{250}{1950}$, $P(E)=\frac{150}{1950}$.`, r`$P(M)=\frac{0{,}74\cdot1550+0{,}18\cdot250+0{,}76\cdot150}{1950}=\frac{1147+45+114}{1950}=\frac{1306}{1950}\approx0{,}6697$.`], crit: [['Probabilidad total', 1]] },
                    { l: 'b', pts: 1, t: 'Sabiendo que es mujer, ¿cuál es la probabilidad de que esté en la Politécnica?', res: [{ et: 'P(P | M)', v: 0.0345, tol: 0.001 }], sol: [r`$P(P\mid M)=\frac{45}{1306}\approx0{,}0345$.`], crit: [['Bayes', 1]] },
                    { l: 'c', pts: 0.5, t: 'Si es hombre, ¿cuál es la probabilidad de que esté en la Politécnica?', res: [{ et: 'P(P | H)', v: 0.3183, tol: 0.002 }], sol: [r`Hombres: $1950-1306=644$; en la Politécnica $250-45=205$.`, r`$P(P\mid H)=\frac{205}{644}\approx0{,}3183$.`], crit: [['Probabilidad', 0.5]] },
                ],
                clave: 'Con números de estudiantes es más fácil contar personas que hacer el árbol: mujeres de cada centro y luego dividir.',
                trampas: ['Contestar con porcentaje sin dar la probabilidad (−0,3).'],
            },
            {
                id: 'm2-25e-4.2', n: '4.2', pts: 2.5, min: 18, nivel: 2, bloque: 'normal', tema: 'Comparar dos normales',
                titulo: 'Invertir en PI S.A. o en RHO M.A.',
                previos: ['Tipificar', 'Leer la tabla con valores negativos (simetría)', 'Comparar probabilidades sin calcularlas del todo', 'Interpretar «tener pérdidas» como beneficio < 0'],
                enun: r`El beneficio mensual de dos empresas sigue una normal. PI S.A.: media 11125 €, desviación 527 €. RHO M.A.: media 10950 €, desviación 430 €.`,
                aps: [
                    { l: 'a', pts: 1.25, t: 'Un inversor agresivo invertirá en la empresa con mayor probabilidad de tener un beneficio mensual superior a 10000 €. ¿En cuál debe invertir?', res: [{ et: 'Empresa', opciones: ['PI S.A.', 'RHO M.A.'], ok: 1 }], sol: [r`PI: $P(X>10000)=P(Z>-2{,}13)=P(Z<2{,}13)=0{,}9834$.`, r`RHO: $P(Y>10000)=P(Z>-2{,}21)=P(Z<2{,}21)=0{,}9864$.`, 'Es mayor en RHO M.A.: debe invertir en RHO.'], crit: [['Tipificar correctamente', 0.5], ['Comparar y responder', 0.75]] },
                    { l: 'b', pts: 1.25, t: 'Un inversor conservador invertirá en la empresa con menor probabilidad de tener pérdidas en un mes. ¿En cuál debe invertir?', res: [{ et: 'Empresa', opciones: ['PI S.A.', 'RHO M.A.'], ok: 1 }], sol: [r`Pérdidas: beneficio $<0$. PI: $P(Z<-21{,}11)$; RHO: $P(Z<-25{,}47)$.`, 'Las dos son muy pequeñas (fuera de la tabla), pero −25,47 está más lejos: la de RHO es menor.', 'Debe invertir en RHO M.A.'], crit: [['Tipificar', 0.5], ['Justificar que la de RHO es menor', 0.6], ['Responder', 0.15]] },
                ],
                clave: 'Para comparar no hace falta el valor exacto: compara los valores tipificados.',
                trampas: ['Decir que las dos probabilidades de b) son 0 (no puntúa).'],
            },
        ],
    },
];
