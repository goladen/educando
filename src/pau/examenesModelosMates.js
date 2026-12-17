// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · MODELOS ORIENTATIVOS 2027 de Matemáticas II y de Matemáticas
//  Aplicadas a las CC. SS. II (Universidad de Zaragoza). Los modelos no traen
//  criterios específicos: las soluciones, los tiempos y el reparto de puntos
//  por pasos son de Pikt, siguiendo los criterios de los exámenes de 2026.
//  Mismo formato que examenesMat2.js y examenesCCSS.js.
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;

const INSTR_M2 = 'Cinco preguntas de 2 puntos. Las tres primeras son obligatorias; en la 4 y en la 5 se elige una opción (hay que indicar en la primera página del tríptico cuál). Justifica los pasos realizados. Hay un formulario al final del examen.';
const INSTR_CS = 'Las tres primeras preguntas son obligatorias. En la cuarta se eligen solo DOS de las TRES cuestiones (si se responden las tres, se corrigen las dos primeras). Cada pregunta se califica sobre 10 y la nota final es la suma dividida entre 4. La mera descripción del planteamiento, sin resolverlo, no basta para la nota completa.';
const NOTA_PIKT = 'Solución y reparto de puntos de Pikt (el modelo orientativo no publica criterios específicos).';

export const MODELOS_MAT2 = [
    {
        id: 'm2-2027-mod', asig: 'mat2', anio: 2027, conv: 'Modelo orientativo', instr: INSTR_M2,
        grupos: [['1'], ['2'], ['3'], ['4.1', '4.2'], ['5.1', '5.2']],
        lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'm2-27m-1', n: '1', pts: 2, min: 16, nivel: 2, bloque: 'normal', tema: 'Distribución normal: hallar σ y un percentil',
                titulo: 'Tasas de agua para ahorrar',
                previos: ['Tipificar: $Z=\\frac{X-\\mu}{\\sigma}$', 'Usar la tabla de N(0, 1) al revés (de probabilidad a z)', 'Simetría de la normal: $P(Z\\le -z)=1-P(Z\\le z)$', 'Percentiles'],
                enun: r`Un gobierno autonómico quiere subir las tasas de agua al 20 % de los hogares que más consumen por persona y bajarlas al 20 % que menos consume. El consumo diario por persona sigue una normal de media 135 litros, y el 20 % de mayor consumo supera los 148,44 litros por persona y día. ¿Cómo será el consumo de los hogares a los que van a bajar las tasas?

Valores de $N(0,1)$: $P(Z\le0{,}25)=0{,}5987$; $P(Z\le0{,}8)=0{,}7881$; $P(Z\le0{,}84)=0{,}7995$; $P(Z\le1{,}09)=0{,}8621$. Usa el más cercano a lo que necesites.`,
                aps: [
                    {
                        l: '', pts: 2, t: 'Calcula la desviación típica y el consumo máximo de los hogares a los que bajarán las tasas.',
                        res: [{ et: r`Desviación típica $\sigma$ (litros)`, v: 16, tol: 0.1 }, { et: 'Consumo por debajo del cual bajan las tasas (litros)', v: 121.56, tol: 0.05 }],
                        sol: [
                            r`$X$ = consumo diario por persona, $X\sim N(135,\sigma)$. Sabemos $P(X>148{,}44)=0{,}2$, es decir, $P(X\le148{,}44)=0{,}8$.`,
                            r`Tipificando: $P\left(Z\le\frac{148{,}44-135}{\sigma}\right)=0{,}8$. El valor más cercano a 0,8 en la tabla es $0{,}7995$, que corresponde a $z=0{,}84$.`,
                            r`$\frac{13{,}44}{\sigma}=0{,}84\Rightarrow\sigma=16$ litros.`,
                            r`Por simetría, el 20 % de menor consumo cumple $P(Z\le -0{,}84)=0{,}2$: $\;x=135-0{,}84\cdot16=121{,}56$ litros.`,
                            'Bajarán las tasas a los hogares que consumen menos de 121,56 litros por persona y día.',
                        ],
                        crit: [['Plantear P(X > 148,44) = 0,2 y tipificar', 0.5], ['Elegir z = 0,84 y obtener σ = 16', 0.6], ['Usar la simetría para el 20 % inferior', 0.5], ['Obtener 121,56 L e interpretarlo', 0.4]],
                    },
                ],
                clave: 'Es un problema «al revés»: no te dan σ, te dan un percentil. Primero saca σ con el 20 % superior y después usa la simetría de la campana para el 20 % inferior.',
                trampas: ['Usar 0,8 en vez de buscar el valor más cercano en la tabla (0,7995).', 'Poner +0,84 en lugar de −0,84 para el 20 % inferior.', 'No responder con una frase en el contexto (litros por persona y día).'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-2', n: '2', pts: 2, min: 16, nivel: 2, bloque: 'integrales', tema: 'Área entre curvas e integración por partes',
                titulo: 'Entre la parábola y el valor absoluto',
                previos: ['Puntos de corte de dos gráficas', 'Valor absoluto definido a trozos', 'Simetría de funciones pares', 'Integración por partes'],
                enun: r`Responde justificadamente los siguientes apartados.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Calcula el área comprendida entre las gráficas de $f(x)=x^2$ y $g(x)=|x|$.`,
                        res: [{ et: 'Área (u²)', v: 1 / 3, tol: 0.005 }],
                        sol: [
                            r`Cortes: para $x\ge0$, $x^2=x\Rightarrow x=0,\ x=1$; por simetría, también $x=-1$.`,
                            r`Ambas funciones son pares, así que el área es el doble de la de $[0,1]$, donde $|x|=x\ge x^2$.`,
                            r`$A=2\int_0^1(x-x^2)\,dx=2\left[\frac{x^2}{2}-\frac{x^3}{3}\right]_0^1=2\left(\frac12-\frac13\right)=\frac13$ u².`,
                        ],
                        crit: [['Puntos de corte (−1, 0 y 1)', 0.3], ['Plantear la integral (o usar la simetría)', 0.3], ['Calcular el área', 0.4]],
                    },
                    {
                        l: 'b', pts: 0.5, t: r`Razona, sin calcular la integral, si $\int_1^2 x e^{x}\,dx$ es positiva o negativa.`,
                        res: [{ et: 'Signo de la integral', opciones: ['Positiva', 'Negativa', 'Cero'], ok: 0 }],
                        sol: [r`En $[1,2]$ se cumple $x>0$ y $e^x>0$, luego $xe^x>0$: la función es continua y positiva en el intervalo y su integral es positiva (es un área por encima del eje).`],
                        crit: [['Razonar el signo del integrando en [1, 2]', 0.5]],
                    },
                    {
                        l: 'c', pts: 0.5, t: r`Calcula $\int_1^2 x e^{x}\,dx$.`,
                        res: [{ et: 'Valor de la integral', v: Math.E ** 2, tol: 0.01 }],
                        sol: [
                            r`Por partes con $u=x$, $dv=e^xdx$: $\int xe^xdx=xe^x-\int e^xdx=(x-1)e^x+C$.`,
                            r`$\int_1^2xe^xdx=\left[(x-1)e^x\right]_1^2=e^2-0=e^2\approx7{,}39$.`,
                        ],
                        crit: [['Primitiva por partes', 0.3], ['Regla de Barrow', 0.2]],
                    },
                ],
                clave: 'En a) aprovecha que las dos funciones son pares: calcula en [0, 1] y multiplica por 2. En b) basta con el signo de lo que se integra.',
                trampas: ['Restar las funciones al revés (x² − |x|) y dar un área negativa.', 'Olvidar la parte x < 0 del área.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-3', n: '3', pts: 2, min: 16, nivel: 1, bloque: 'sistemas', tambien: ['matrices'], tema: 'Interpretar una matriz y plantear un sistema',
                titulo: 'Pedidos y devoluciones de fármacos',
                previos: ['Leer filas y columnas de una matriz', 'Plantear un sistema 3×3', 'Método de Gauss o sustitución'],
                enun: r`Una fábrica produce 3 fármacos y tiene 4 clientes que en febrero hicieron pedidos y/o devoluciones. Los datos (en miles de unidades) son:
$$\begin{pmatrix}-1&6&7\\0&3&8\\0&0&0\\2&9&5\end{pmatrix}$$`,
                aps: [
                    {
                        l: 'a', pts: 0.5, t: 'Indica qué representan las filas y las columnas, y especifica qué compras ha hecho cada cliente en febrero.',
                        res: [{ et: '¿Qué cliente no hizo ningún movimiento?', opciones: ['El 1.º', 'El 2.º', 'El 3.º', 'El 4.º'], ok: 2 }],
                        sol: [
                            'Cada fila es un cliente y cada columna un fármaco; un número negativo es una devolución.',
                            'Cliente 1: devolvió 1000 unidades del fármaco 1 y compró 6000 del 2 y 7000 del 3.',
                            'Cliente 2: compró 3000 del fármaco 2 y 8000 del 3. Cliente 3: no hizo pedidos ni devoluciones.',
                            'Cliente 4: compró 2000 del fármaco 1, 9000 del 2 y 5000 del 3.',
                        ],
                        crit: [['Filas = clientes, columnas = fármacos', 0.2], ['Describir las compras y la devolución', 0.3]],
                    },
                    {
                        l: 'b', pts: 1.5, t: 'Si el primer cliente gastó 2800 €, el segundo 2850 € y el cuarto 3250 €, ¿cuál es el precio por unidad de cada fármaco?',
                        res: [{ et: 'Fármaco 1 (€/unidad)', v: 0.2 }, { et: 'Fármaco 2 (€/unidad)', v: 0.15 }, { et: 'Fármaco 3 (€/unidad)', v: 0.3 }],
                        sol: [
                            r`Precios $x,y,z$ (€/unidad). Con las cantidades en miles: $\begin{cases}-1000x+6000y+7000z=2800\\3000y+8000z=2850\\2000x+9000y+5000z=3250\end{cases}$`,
                            r`Dividiendo entre 1000: $-x+6y+7z=2{,}8$; $\;3y+8z=2{,}85$; $\;2x+9y+5z=3{,}25$.`,
                            r`$E_3+2E_1$: $21y+19z=8{,}85$. Con $7\cdot(3y+8z)=19{,}95$: $\;21y+56z=19{,}95$. Restando: $37z=11{,}1\Rightarrow z=0{,}3$.`,
                            r`$3y=2{,}85-2{,}4\Rightarrow y=0{,}15$; $\;x=6y+7z-2{,}8=0{,}9+2{,}1-2{,}8=0{,}2$.`,
                            'Precios: 0,20 € el fármaco 1, 0,15 € el 2 y 0,30 € el 3.',
                        ],
                        crit: [['Plantear el sistema (la devolución resta)', 0.6], ['Resolverlo', 0.7], ['Dar los precios por unidad', 0.2]],
                    },
                ],
                clave: 'La matriz ya es el sistema: cada fila multiplicada por los precios da lo que gasta ese cliente. Cuidado con las unidades (miles).',
                trampas: ['Tratar la devolución (−1) como una compra.', 'Olvidar que las cantidades están en miles y dar precios 1000 veces mayores.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-4.1', n: '4.1', pts: 2, min: 16, nivel: 2, bloque: 'derivadas', tambien: ['limites'], tema: 'Curvatura de arctg y límites con L’Hôpital',
                titulo: 'Arcotangente desplazada',
                previos: [r`Derivada de $\text{arctg}\,u$: $\frac{u'}{1+u^2}$`, 'Signo de la segunda derivada y puntos de inflexión', 'Regla de L’Hôpital', 'El límite no depende del valor de la función en el punto'],
                enun: r`Sea $f:\mathbb{R}\to\mathbb{R}$, $f(x)=\text{arctg}(x+\pi)$.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: 'Determina los intervalos de concavidad y convexidad de $f$ y halla, si existen, los puntos de inflexión.',
                        res: [{ et: 'Abscisa del punto de inflexión', v: -Math.PI, tol: 0.01 }, { et: 'Valor de f en ese punto', v: 0 }],
                        sol: [
                            r`$f'(x)=\frac{1}{1+(x+\pi)^2}$, $\quad f''(x)=\frac{-2(x+\pi)}{\left(1+(x+\pi)^2\right)^2}$.`,
                            r`El denominador es positivo, así que el signo de $f''$ es el de $-(x+\pi)$.`,
                            r`$x<-\pi$: $f''>0$, la gráfica tiene forma $\cup$. $\;x>-\pi$: $f''<0$, forma $\cap$.`,
                            r`Cambia la curvatura en $x=-\pi$: punto de inflexión $(-\pi,\ f(-\pi))=(-\pi,\ \text{arctg}\,0)=(-\pi,0)$.`,
                        ],
                        crit: [['Calcular f′ y f″', 0.4], ['Estudiar el signo de f″ e indicar los intervalos', 0.4], ['Punto de inflexión (−π, 0)', 0.2]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Calcula $\lim_{x\to-\pi}\frac{f(x)}{\text{sen}(x)}$. ¿Qué valor tendría si en el denominador cambiamos $\text{sen}(x)$ por $g(x)$, con $g(x)=\text{sen}(x)$ si $x\neq-\pi$ y $g(-\pi)=2$?`,
                        res: [{ et: 'Valor del límite', v: -1 }, { et: 'Valor del límite con g(x)', v: -1 }],
                        sol: [
                            r`En $x=-\pi$: $f(-\pi)=0$ y $\text{sen}(-\pi)=0$ → indeterminación $\frac00$.`,
                            r`L’Hôpital: $\lim_{x\to-\pi}\frac{f'(x)}{\cos x}=\frac{1/(1+0)}{\cos(-\pi)}=\frac{1}{-1}=-1$.`,
                            r`Con $g$: el límite solo depende de los valores cerca de $-\pi$, no en $-\pi$. Como $g(x)=\text{sen}(x)$ para $x\neq-\pi$, el límite vuelve a ser $-1$.`,
                        ],
                        crit: [['Detectar la indeterminación y aplicar L’Hôpital', 0.6], ['Razonar que con g el límite no cambia', 0.4]],
                    },
                ],
                clave: r`Es la función arcotangente trasladada $\pi$ a la izquierda: su inflexión está donde la de $\text{arctg}\,x$ (en 0), movida a $-\pi$.`,
                trampas: ['Calcular f(−π)/g(−π) = 0/2 = 0 en la segunda parte: el límite no usa el valor en el punto.', 'Confundir cóncava y convexa: explica siempre con el signo de f″ o con ∪/∩.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-4.2', n: '4.2', pts: 2, min: 16, nivel: 2, bloque: 'derivadas', tema: 'Teorema de Rolle y extremo relativo',
                titulo: 'Una derivada que se anula en [0, 2]',
                previos: ['Teorema de Rolle (o de Bolzano)', r`Derivada de $e^{u}$: $u'e^{u}$`, 'Criterio de la segunda derivada'],
                enun: r`Sea $f(x)=x^3-4x+e^{(x-1)^2}$.`,
                aps: [
                    {
                        l: 'a', pts: 1.5, t: r`Demuestra que existe un punto en $[0,2]$ donde la derivada de $f$ se anula.`,
                        res: [{ et: 'Abscisa del punto (aprox., dos decimales)', v: 1.12, tol: 0.01 }],
                        sol: [
                            r`$f$ es continua y derivable en $\mathbb{R}$ (suma de un polinomio y una exponencial de un polinomio).`,
                            r`$f(0)=0-0+e^{1}=e$ y $f(2)=8-8+e^{1}=e$. Como $f(0)=f(2)$, por el teorema de Rolle existe $c\in(0,2)$ con $f'(c)=0$.`,
                            r`(También vale Bolzano sobre $f'(x)=3x^2-4+2(x-1)e^{(x-1)^2}$: $f'(0)=-4-2e<0$ y $f'(2)=8+2e>0$.) Numéricamente, $c\approx1{,}12$.`,
                        ],
                        crit: [['Justificar continuidad y derivabilidad', 0.4], ['Comprobar f(0) = f(2) (o el cambio de signo de f′)', 0.6], ['Aplicar el teorema y concluir', 0.5]],
                    },
                    {
                        l: 'b', pts: 0.5, t: 'Justifica que ese punto es un extremo relativo de $f$. ¿Es máximo o mínimo?',
                        res: [{ et: '¿Qué tipo de extremo es?', opciones: ['Máximo relativo', 'Mínimo relativo'], ok: 1 }],
                        sol: [
                            r`$f''(x)=6x+2e^{(x-1)^2}+4(x-1)^2e^{(x-1)^2}$.`,
                            r`En $[0,2]$, $6x\ge0$ y los otros dos sumandos son positivos, luego $f''(c)>0$: $c$ es un mínimo relativo.`,
                        ],
                        crit: [['Calcular f″ y ver su signo en c', 0.3], ['Concluir que es un mínimo', 0.2]],
                    },
                ],
                clave: 'Calcula f(0) y f(2) antes que nada: si coinciden, Rolle resuelve el apartado en dos líneas.',
                trampas: ['Aplicar Rolle sin decir que f es continua y derivable.', 'Intentar despejar c de f′(c) = 0: no hace falta, solo hay que probar que existe.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-5.1', n: '5.1', pts: 2, min: 16, nivel: 3, bloque: 'geometria', tema: 'Productos vectorial y mixto con vectores genéricos',
                titulo: '¿Vector o escalar?',
                previos: ['Producto escalar → número; producto vectorial → vector perpendicular a los dos', r`Doble producto vectorial: $\vec a\times(\vec b\times\vec c)=\vec b(\vec a\cdot\vec c)-\vec c(\vec a\cdot\vec b)$`, r`$\vec v\times\vec u=-\vec u\times\vec v$`],
                enun: r`Sean $\vec u$ y $\vec v$ dos vectores no nulos de $\mathbb{R}^3$ perpendiculares entre sí y $\vec w=\vec u\times\vec v$. Se definen $\vec a=(\vec u\times\vec v)+\vec w$, $\;b=\vec v\times(\vec v\times\vec w)$ y $c=\vec u\cdot(\vec v\times\vec w)$.`,
                aps: [
                    {
                        l: '', pts: 2, t: r`Indica si $a$, $b$ y $c$ son vectores o escalares. Para los vectores, justifica si son paralelos a alguno de $\vec u$, $\vec v$, $\vec w$.`,
                        res: [{ et: '¿Qué es c?', opciones: ['Un vector', 'Un escalar'], ok: 1 }, { et: '¿A qué vector es paralelo b?', opciones: ['u', 'v', 'w'], ok: 2 }],
                        sol: [
                            r`$\vec a=\vec w+\vec w=2\vec w$: es un vector paralelo a $\vec w$.`,
                            r`$\vec u,\vec v,\vec w$ son perpendiculares dos a dos, así que $\vec v\times\vec w$ es paralelo a $\vec u$. En concreto: $\vec v\times(\vec u\times\vec v)=\vec u(\vec v\cdot\vec v)-\vec v(\vec v\cdot\vec u)=|\vec v|^2\vec u$.`,
                            r`$b=\vec v\times(|\vec v|^2\vec u)=|\vec v|^2(\vec v\times\vec u)=-|\vec v|^2\vec w$: es un vector paralelo a $\vec w$.`,
                            r`$c=\vec u\cdot(|\vec v|^2\vec u)=|\vec u|^2|\vec v|^2$: es un escalar (positivo).`,
                        ],
                        crit: [['a es un vector paralelo a w', 0.5], ['b es un vector y es paralelo a w (justificado)', 0.8], ['c es un escalar', 0.7]],
                    },
                ],
                clave: 'Piensa en u, v, w como los ejes x, y, z (u = i, v = j, w = k). Con esa idea compruebas en segundos qué sale de cada producto.',
                trampas: ['Decir que b es un escalar porque aparece dos veces v.', 'Olvidar que el producto vectorial no es conmutativo (v × u = −w).'],
                nota: NOTA_PIKT,
            },
            {
                id: 'm2-27m-5.2', n: '5.2', pts: 2, min: 16, nivel: 1, bloque: 'geometria', tema: 'Recta perpendicular a un plano y distancia',
                titulo: 'El plano que contiene los ejes X y Z',
                previos: ['Ecuación de un plano por tres puntos', 'Vector normal', 'Distancia de un punto a un plano'],
                enun: r`Sea $\pi$ el plano que pasa por $A(0,0,0)$, $B(5,0,0)$ y $C(0,0,3)$.`,
                aps: [
                    {
                        l: 'a', pts: 1, t: r`Calcula la recta perpendicular a $\pi$ que pasa por $P(2,4,2)$.`,
                        res: [{ et: 'Componente y del vector director (normalizado a (0, ?, 0))', v: 1 }],
                        sol: [
                            r`$\vec{AB}=(5,0,0)$, $\vec{AC}=(0,0,3)$; $\vec n=\vec{AB}\times\vec{AC}=(0,-15,0)\parallel(0,1,0)$. El plano es $\pi\equiv y=0$.`,
                            r`La recta perpendicular lleva la dirección de $\vec n$: $\;r\equiv(x,y,z)=(2,4,2)+\lambda(0,1,0)$, es decir, $x=2,\ y=4+\lambda,\ z=2$.`,
                        ],
                        crit: [['Ecuación del plano o vector normal', 0.5], ['Ecuación de la recta', 0.5]],
                    },
                    {
                        l: 'b', pts: 1, t: r`Calcula la distancia de $P$ al plano $\pi$.`,
                        res: [{ et: 'Distancia', v: 4 }],
                        sol: [r`$d(P,\pi)=\frac{|0\cdot2+1\cdot4+0\cdot2|}{\sqrt{0^2+1^2+0^2}}=4$ (es la coordenada $y$ de $P$, porque $\pi$ es el plano $y=0$).`],
                        crit: [['Fórmula de la distancia', 0.5], ['Resultado', 0.5]],
                    },
                ],
                clave: 'Los tres puntos tienen y = 0: el plano es y = 0. Reconocerlo ahorra todo el cálculo.',
                trampas: ['Usar como vector director de la recta un vector del plano en vez del normal.'],
                nota: NOTA_PIKT,
            },
        ],
    },
];

export const MODELOS_CCSS = [
    {
        id: 'cs-2027-mod', asig: 'ccss', anio: 2027, conv: 'Modelo orientativo', instr: INSTR_CS, escala: 10,
        grupos: [['1'], ['2'], ['3'], { opciones: [['Q1'], ['Q2'], ['Q3']], elegir: 2 }],
        lectura: 3, repaso: 4,
        ejercicios: [
            {
                id: 'cs-27m-1', n: '1', pts: 10, min: 22, nivel: 2, bloque: 'matrices', tambien: ['sistemas'], tema: 'Sistema en forma matricial · matriz regular',
                titulo: 'Campaña de marketing',
                previos: ['Plantear un sistema a partir de un enunciado', 'Escribirlo como AX = B', 'Determinante 3×3 y matriz inversa', r`$A^{-1}$ existe ⇔ $|A|\neq0$`],
                enun: 'Una empresa de marketing promociona asesoría de imagen (16 €), diseño gráfico (24 €) y gestión de redes sociales (12 €). En el primer mes vendió 240 servicios y recaudó 4320 €. Vendió el doble de servicios de asesoría de imagen que de diseño gráfico.',
                aps: [
                    {
                        l: 'a', pts: 5, t: 'Plantee el sistema y expréselo como AX = B. Determine, con técnicas matriciales, cuántos servicios de cada tipo se vendieron.',
                        res: [{ et: 'Asesoría de imagen', v: 144 }, { et: 'Diseño gráfico', v: 72 }, { et: 'Redes sociales', v: 24 }],
                        sol: [
                            r`$x$ = asesoría, $y$ = diseño, $z$ = redes: $\begin{cases}x+y+z=240\\16x+24y+12z=4320\\x-2y=0\end{cases}$`,
                            r`$A=\begin{pmatrix}1&1&1\\16&24&12\\1&-2&0\end{pmatrix},\ X=\begin{pmatrix}x\\y\\z\end{pmatrix},\ B=\begin{pmatrix}240\\4320\\0\end{pmatrix}$.`,
                            r`$|A|=1(0+24)-1(0-12)+1(-32-24)=-20\neq0$: $A$ es regular y $X=A^{-1}B$.`,
                            r`$A^{-1}=\frac{1}{-20}\begin{pmatrix}24&-2&-12\\12&-1&4\\-56&3&8\end{pmatrix}$ y $X=A^{-1}B=\begin{pmatrix}144\\72\\24\end{pmatrix}$.`,
                            'Se vendieron 144 servicios de asesoría, 72 de diseño gráfico y 24 de redes sociales (comprobación: 2304 + 1728 + 288 = 4320 €).',
                        ],
                        crit: [['Plantear las tres ecuaciones', 1.5], ['Escribir A, X y B', 0.5], ['Calcular |A| y justificar que es regular', 1], ['Calcular A⁻¹', 1.5], ['Obtener la solución', 0.5]],
                    },
                    {
                        l: 'b', pts: 5, t: r`Si el diseño gráfico costara $m$ euros, razone si se podría usar $X=A^{-1}B$ para $m=4$ y para $m=28$ (sin calcular la solución).`,
                        res: [{ et: r`$|A|$ en función de m: valor para m = 28`, v: -24 }, { et: '¿Se puede usar A⁻¹ con m = 4?', opciones: ['Sí', 'No'], ok: 1 }],
                        sol: [
                            r`$A_m=\begin{pmatrix}1&1&1\\16&m&12\\1&-2&0\end{pmatrix}$, $\;|A_m|=1(0+24)-1(0-12)+1(-32-m)=4-m$.`,
                            r`$m=4$: $|A_4|=0$, la matriz no es regular y no existe $A^{-1}$: no se puede usar la fórmula.`,
                            r`$m=28$: $|A_{28}|=-24\neq0$, la matriz es regular y sí se puede calcular $X=A^{-1}B$.`,
                        ],
                        crit: [['Calcular el determinante en función de m', 2], ['Caso m = 4', 1.5], ['Caso m = 28', 1.5]],
                    },
                ],
                clave: 'La relación «el doble de asesoría que de diseño» se escribe x = 2y, es decir x − 2y = 0. Después el examen pide técnicas matriciales: calcula |A| y A⁻¹.',
                trampas: ['Escribir 2x = y en lugar de x = 2y.', 'Resolver por Gauss cuando piden técnicas matriciales: puede costar puntos.', 'Calcular la solución en b) cuando solo piden justificar.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'cs-27m-2', n: '2', pts: 10, min: 20, nivel: 1, bloque: 'derivadas', tema: 'Función beneficio cuadrática',
                titulo: 'Consolas de edición limitada',
                previos: ['Beneficio = ingresos − costes; ingresos = precio × cantidad', 'Monotonía con la derivada', 'Inecuaciones de segundo grado'],
                enun: r`El coste de producir $x$ consolas es $C(x)=1500x+1\,000\,000$ € y el precio unitario de venta es $P(x)=4000-x$ €.`,
                aps: [
                    {
                        l: 'a', pts: 6, t: 'Plantee la función beneficio, los intervalos de crecimiento y decrecimiento, cuántas consolas dan el máximo beneficio y cuál es ese beneficio.',
                        res: [{ et: 'Consolas para el beneficio máximo', v: 1250 }, { et: 'Beneficio máximo (€)', v: 562500 }],
                        sol: [
                            r`$B(x)=x(4000-x)-(1500x+1\,000\,000)=-x^2+2500x-1\,000\,000$.`,
                            r`$B'(x)=-2x+2500=0\Rightarrow x=1250$.`,
                            r`$B'>0$ en $(0,1250)$: crece; $B'<0$ en $(1250,4000)$: decrece. Máximo en $x=1250$.`,
                            r`$B(1250)=-1\,562\,500+3\,125\,000-1\,000\,000=562\,500$ €.`,
                        ],
                        crit: [['Función beneficio', 1.5], ['Derivada y punto crítico', 1.5], ['Intervalos de crecimiento y decrecimiento', 1.5], ['Número de consolas y beneficio máximo', 1.5]],
                    },
                    {
                        l: 'b', pts: 4, t: '¿Cuántas consolas tiene que vender para no tener pérdidas?',
                        res: [{ et: 'Mínimo de consolas', v: 500 }, { et: 'Máximo de consolas', v: 2000 }],
                        sol: [
                            r`$B(x)\ge0\iff x^2-2500x+1\,000\,000\le0$. Raíces: $x=\frac{2500\pm\sqrt{2500^2-4\cdot10^6}}{2}=\frac{2500\pm1500}{2}$ → 500 y 2000.`,
                            'La parábola es negativa fuera de las raíces: no hay pérdidas vendiendo entre 500 y 2000 consolas.',
                        ],
                        crit: [['Plantear B(x) ≥ 0', 1], ['Raíces', 1.5], ['Intervalo e interpretación', 1.5]],
                    },
                ],
                clave: 'Los ingresos no son 4000x: el precio baja con las ventas, así que son x·(4000 − x).',
                trampas: ['Escribir ingresos = 4000x.', 'Dar solo una de las dos raíces en b).'],
                nota: NOTA_PIKT,
            },
            {
                id: 'cs-27m-3', n: '3', pts: 10, min: 21, nivel: 2, bloque: 'inferencia', tambien: ['probabilidad'], tema: 'Binomial e intervalo de confianza para una proporción',
                titulo: 'El guitarrista telonero',
                previos: ['Distribución binomial B(n, p)', '«Al menos 3» = P(X = 3) + P(X = 4)', r`Intervalo para la proporción: $\hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}}$`, r`$z_{\alpha/2}=1{,}96$ para el 95 %`],
                enun: 'Diego, un joven guitarrista, abre un concierto tocando cuatro canciones. En cada canción tiene probabilidad 0,9 de tocarla sin errores, de forma independiente.',
                aps: [
                    {
                        l: 'a', pts: 5, t: 'Diego estará orgulloso si toca al menos tres canciones sin errores. ¿Cuál es la probabilidad de que se sienta orgulloso?',
                        res: [{ et: 'P(orgulloso)', v: 0.9477, tol: 0.0005 }],
                        sol: [
                            r`$X$ = canciones sin errores, $X\sim B(4;\ 0{,}9)$.`,
                            r`$P(X\ge3)=\binom43 0{,}9^3\cdot0{,}1+0{,}9^4=0{,}2916+0{,}6561=0{,}9477$.`,
                        ],
                        crit: [['Identificar la binomial y sus parámetros', 1.5], ['Plantear P(X ≥ 3)', 1.5], ['Calcular', 2]],
                    },
                    {
                        l: 'b', pts: 5, t: 'En 50 interpretaciones de ensayo toca sin errores el 90 %. Calcula un intervalo de confianza del 95 % para la proporción de canciones sin errores.',
                        res: [{ et: 'Extremo inferior', v: 0.8168, tol: 0.001 }, { et: 'Extremo superior', v: 0.9832, tol: 0.001 }],
                        sol: [
                            r`$\hat p=0{,}9$, $n=50$, $1-\alpha=0{,}95\Rightarrow z_{\alpha/2}=1{,}96$.`,
                            r`Error: $E=1{,}96\sqrt{\frac{0{,}9\cdot0{,}1}{50}}=1{,}96\cdot0{,}0424=0{,}0832$.`,
                            r`Intervalo: $(0{,}9-0{,}0832;\ 0{,}9+0{,}0832)=(0{,}8168;\ 0{,}9832)$.`,
                        ],
                        crit: [['Obtener z = 1,96', 1.5], ['Error máximo', 2], ['Intervalo', 1.5]],
                    },
                ],
                clave: 'En a) es una binomial pequeña: suma los casos 3 y 4. En b) la tabla solo sirve para sacar 1,96.',
                trampas: ['Calcular solo P(X = 3) en lugar de P(X ≥ 3).', 'Usar 1,645 (90 %) en vez de 1,96.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'cs-27m-Q1', n: 'Q1', pts: 5, min: 10, nivel: 1, bloque: 'programacion', tema: 'Minimizar sobre una región dada',
                titulo: 'Región factible con líneas de nivel',
                previos: ['Vértices de una región como cortes de rectas', 'Evaluar la función objetivo en los vértices', 'Líneas de nivel'],
                enun: r`Dada la región $S=\{3x+4y\ge12,\ x\ge y,\ 0\le x\le20,\ 0\le y\le10\}$, calcule el valor mínimo de $z=3x+2y$, el punto donde se alcanza y explique el procedimiento. (En el examen la región aparece dibujada con las líneas de nivel $z=18$ y $z=30$.)`,
                pl: { restr: [[3, 4, '>=', 12], [1, -1, '>=', 0], [1, 0, '<=', 20], [0, 1, '<=', 10]], obj: [3, 2], tipo: 'min', vert: [[12 / 7, 12 / 7], [4, 0], [20, 0], [20, 10], [10, 10]], opt: [12 / 7, 12 / 7], max: [22, 12] },
                aps: [
                    {
                        l: '', pts: 5, t: 'Valor mínimo de z y punto donde se alcanza.',
                        res: [{ et: 'Valor mínimo de z', v: 60 / 7, tol: 0.01 }, { et: 'Coordenada x del punto', v: 12 / 7, tol: 0.01 }],
                        sol: [
                            r`Vértices: $3x+4y=12$ con $x=y$ → $\left(\frac{12}{7},\frac{12}{7}\right)$; $3x+4y=12$ con $y=0$ → $(4,0)$; $(20,0)$, $(20,10)$ y $(10,10)$.`,
                            r`$z\left(\frac{12}{7},\frac{12}{7}\right)=\frac{60}{7}\approx8{,}57$; $\;z(4,0)=12$; $z(20,0)=60$; $z(20,10)=80$; $z(10,10)=50$.`,
                            r`Las líneas de nivel $3x+2y=k$ bajan al disminuir $k$; la última que toca la región pasa por $\left(\frac{12}{7},\frac{12}{7}\right)$.`,
                            r`Mínimo: $z=\frac{60}{7}$ en el punto $\left(\frac{12}{7},\frac{12}{7}\right)$.`,
                        ],
                        crit: [['Vértices de la región', 2], ['Evaluar z (o usar las líneas de nivel)', 1.5], ['Mínimo y punto, explicando el procedimiento', 1.5]],
                    },
                ],
                clave: 'Solo hay que calcular un corte nuevo: el de 3x + 4y = 12 con la recta x = y. Los demás vértices se leen en la figura.',
                trampas: ['Dar como mínimo el vértice (4, 0) porque «parece» el más bajo.', 'No explicar el procedimiento: lo piden expresamente.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'cs-27m-Q2', n: 'Q2', pts: 5, min: 10, nivel: 1, bloque: 'integrales', tema: 'Integral definida inmediata',
                titulo: 'Raíz y logaritmo',
                previos: [r`$\int(ax+b)^{-1/2}dx=\frac{2}{a}\sqrt{ax+b}+C$`, r`$\int\frac{1}{x}dx=\ln|x|+C$`, 'Regla de Barrow'],
                enun: r`Calcule $\displaystyle\int_6^{16}\left(\frac{1}{\sqrt{2x+4}}+\frac1x\right)dx$.`,
                aps: [
                    {
                        l: '', pts: 5, t: 'Valor de la integral.',
                        res: [{ et: 'Resultado (aprox.)', v: 2 + Math.log(8 / 3), tol: 0.005 }],
                        sol: [
                            r`Primitiva: $\int\frac{dx}{\sqrt{2x+4}}=\sqrt{2x+4}$ (porque $(\sqrt{2x+4})'=\frac{2}{2\sqrt{2x+4}}$) y $\int\frac{dx}{x}=\ln x$.`,
                            r`$\left[\sqrt{2x+4}+\ln x\right]_6^{16}=(6+\ln16)-(4+\ln6)=2+\ln\frac83\approx2{,}98$.`,
                        ],
                        crit: [['Primitiva de cada sumando', 3], ['Regla de Barrow y resultado', 2]],
                    },
                ],
                clave: 'Comprueba la primitiva derivándola: el 2 de dentro de la raíz se compensa con el 2 de la derivada de √.',
                trampas: ['Escribir 2√(2x+4) como primitiva (sobra el 2).'],
                nota: NOTA_PIKT,
            },
            {
                id: 'cs-27m-Q3', n: 'Q3', pts: 5, min: 10, nivel: 1, bloque: 'probabilidad', tema: 'Unión, intersección e independencia',
                titulo: 'Dos sucesos independientes',
                previos: [r`$P(A\cup B)=P(A)+P(B)-P(A\cap B)$`, r`$P(\bar A\cap B)=P(B)-P(A\cap B)$`, r`Independencia: $P(A\cap B)=P(A)P(B)$`],
                enun: r`De los sucesos $A$ y $B$ se sabe que $P(A)=\frac12$, $P(B)=\frac23$ y $P(A\cup B)=\frac56$. Calcule $P(A\cap B)$ y $P(\bar A\cap B)$. ¿Son $A$ y $B$ independientes?`,
                aps: [
                    {
                        l: '', pts: 5, t: 'Probabilidades pedidas e independencia.',
                        res: [{ et: r`$P(A\cap B)$`, v: 1 / 3, tol: 0.005 }, { et: r`$P(\bar A\cap B)$`, v: 1 / 3, tol: 0.005 }, { et: '¿Son independientes?', opciones: ['Sí', 'No'], ok: 0 }],
                        sol: [
                            r`$P(A\cap B)=\frac12+\frac23-\frac56=\frac13$.`,
                            r`$P(\bar A\cap B)=P(B)-P(A\cap B)=\frac23-\frac13=\frac13$.`,
                            r`$P(A)P(B)=\frac12\cdot\frac23=\frac13=P(A\cap B)$: sí son independientes.`,
                        ],
                        crit: [['P(A ∩ B)', 2], ['P(Ā ∩ B)', 1.5], ['Independencia justificada', 1.5]],
                    },
                ],
                clave: 'Dibuja un diagrama de Venn: con la intersección ya tienes todas las zonas.',
                trampas: ['Confundir independientes con incompatibles.'],
                nota: NOTA_PIKT,
            },
        ],
    },
];
