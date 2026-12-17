// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · FÍSICA · 2025 y 2026 (ordinaria y extraordinaria).
//  Enunciados y criterios específicos de corrección de la Universidad de
//  Zaragoza; soluciones paso a paso, clasificación y tiempos de Pikt.
//  Mismo formato que examenesMat2.js. Cada pregunta del bloque (1a, 1b…) es un
//  ejercicio: la «a» es obligatoria y del resto se eligen una o dos.
//  Tiempo: unos 8 minutos por punto (80 min) + 5 de lectura + 5 de repaso.
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;

const INSTR = 'Cuatro bloques: Campo gravitatorio (2,5 p), Campo electromagnético (2,5 p), Vibraciones y ondas (3 p) y Física relativista, cuántica, nuclear y de partículas (2 p). En cada bloque la pregunta «a» es obligatoria; en los bloques 1, 2 y 4 se elige una de las restantes y en el bloque 3, dos.';
const GRUPOS = [['1a'], ['1b', '1c'], ['2a'], ['2b', '2c'], ['3a'], { opciones: [['3b'], ['3c'], ['3d']], elegir: 2 }, ['4a'], ['4b', '4c']];

const D_TIERRA = r`Datos: $M_T=5{,}97\times10^{24}$ kg; $R_T=6{,}37\times10^{6}$ m; $G=6{,}67\times10^{-11}$ N m²/kg².`;
const D_ELEC = r`Datos: $K=9\cdot10^{9}$ N m²/C²; 1 nC $=10^{-9}$ C; $q_e=1{,}6\cdot10^{-19}$ C; $\mu_0=4\pi\cdot10^{-7}$ T m/A.`;
const TEORIA = 'Puntuación a criterio del corrector: hace falta la idea física, la fórmula con el significado de cada letra y, si se pide, la deducción paso a paso.';

export const EXAMENES_FIS = [
    // ═══════════════════════════ 2026 ORDINARIA ═══════════════════════════
    {
        id: 'fis-2026-ord', asig: 'fis', anio: 2026, conv: 'Ordinaria', instr: INSTR, grupos: GRUPOS, lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'f-26o-1a', n: '1a', pts: 1, min: 8, nivel: 1, bloque: 'gravitatorio', tema: 'Deducir la velocidad de escape',
                titulo: 'Velocidad de escape de un planeta',
                previos: ['Energía cinética y potencial gravitatoria', 'Conservación de la energía mecánica', 'Despejar en una ecuación con raíces'],
                enun: r`Deduce la expresión de la velocidad de escape desde la superficie de un planeta de radio $R$ y masa $M$.`,
                aps: [{
                    l: 'a', pts: 1, t: 'Deducción completa de la velocidad de escape.',
                    sol: [
                        'La velocidad de escape es la mínima para que el cuerpo llegue al infinito con velocidad nula.',
                        r`Energía inicial: $E_i=\frac12 mv_e^2-\frac{GMm}{R}$. Energía final (en el infinito, en reposo): $E_f=0$.`,
                        r`Conservación: $\frac12 mv_e^2-\frac{GMm}{R}=0\Rightarrow v_e^2=\frac{2GM}{R}\Rightarrow v_e=\sqrt{\frac{2GM}{R}}$.`,
                        'No depende de la masa del cuerpo que se lanza.',
                    ],
                    crit: [['Plantear la conservación de la energía (inicial y final)', 0.5], ['Llegar a la expresión de la velocidad de escape (solo la fórmula final: 0,2)', 0.5]],
                }],
                clave: 'Es una deducción: escribe la energía en la superficie, la energía en el infinito, iguálalas y despeja. Sin estos pasos solo dan 0,2 puntos.',
                trampas: ['Escribir directamente la fórmula final.', 'Olvidar que en el infinito la energía potencial es 0.'],
            },
            {
                id: 'f-26o-1b', n: '1b', pts: 1.5, min: 12, nivel: 1, bloque: 'gravitatorio', tema: 'Velocidad orbital y energía mecánica',
                titulo: 'Fragmento de un satélite en órbita',
                previos: ['Fuerza centrípeta', r`Radio orbital $r=R_T+h$`, 'Energía mecánica en órbita circular'],
                enun: r`Un fragmento desprendido de un satélite, de masa $m=1500$ kg, describe una órbita circular alrededor de la Tierra a una altura $h=600$ km sobre su superficie. Se desprecian el rozamiento y la rotación terrestre.
${D_TIERRA}`,
                aps: [
                    {
                        l: '1', pts: 0.75, t: 'Calcula la velocidad orbital del fragmento.',
                        res: [{ et: 'Velocidad orbital (m/s)', v: 7558 }],
                        sol: [
                            r`$r=R_T+h=6{,}37\times10^6+6\times10^5=6{,}97\times10^6$ m.`,
                            r`Gravedad = fuerza centrípeta: $\frac{GM_Tm}{r^2}=\frac{mv^2}{r}\Rightarrow v=\sqrt{\frac{GM_T}{r}}$.`,
                            r`$v=\sqrt{\frac{6{,}67\times10^{-11}\cdot5{,}97\times10^{24}}{6{,}97\times10^{6}}}=7{,}56\times10^{3}$ m/s.`,
                        ],
                        crit: [['Expresión de la velocidad orbital', 0.35], ['Resultado con unidades', 0.4]],
                    },
                    {
                        l: '2', pts: 0.75, t: 'Determina la energía mecánica del fragmento en dicha órbita.',
                        res: [{ et: 'Energía mecánica (J)', v: -4.285e10 }],
                        sol: [
                            r`En órbita circular $E_c=\frac{GM_Tm}{2r}$ y $E_p=-\frac{GM_Tm}{r}$, así que $E_m=-\frac{GM_Tm}{2r}$.`,
                            r`$E_m=-\frac{6{,}67\times10^{-11}\cdot5{,}97\times10^{24}\cdot1500}{2\cdot6{,}97\times10^{6}}=-4{,}28\times10^{10}$ J.`,
                            'Es negativa: el fragmento está ligado a la Tierra.',
                        ],
                        crit: [['Expresión de la energía mecánica', 0.35], ['Resultado con signo y unidades', 0.4]],
                    },
                ],
                clave: r`Dos fórmulas de órbita circular: $v=\sqrt{GM/r}$ y $E_m=-GMm/(2r)$. Lo único que hay que vigilar es usar $r=R+h$ en metros.`,
                trampas: ['Usar h = 600 km como radio.', 'Dejar la energía positiva.'],
            },
            {
                id: 'f-26o-1c', n: '1c', pts: 1.5, min: 12, nivel: 2, bloque: 'gravitatorio', tema: 'Velocidad de escape y energía de lanzamiento',
                titulo: 'Sonda que sube a la órbita del fragmento',
                previos: ['Velocidad de escape', 'Conservación de la energía', 'Energía mecánica en órbita circular'],
                enun: r`Desde la superficie terrestre se lanza una sonda de recolección para alcanzar la órbita circular del fragmento anterior ($h=600$ km). Se desprecian el rozamiento y la rotación terrestre.
${D_TIERRA}`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: 'Calcula la velocidad de escape desde la superficie de la Tierra.',
                        res: [{ et: 'Velocidad de escape (m/s)', v: 11181 }],
                        sol: [r`$v_e=\sqrt{\frac{2GM_T}{R_T}}=\sqrt{\frac{2\cdot6{,}67\times10^{-11}\cdot5{,}97\times10^{24}}{6{,}37\times10^{6}}}=1{,}12\times10^{4}$ m/s.`],
                        crit: [['Expresión y resultado con unidades', 0.5]],
                    },
                    {
                        l: '2', pts: 1, t: '¿Cuál es la energía mínima con la que debe lanzarse la sonda para alcanzar y quedar en la órbita circular del fragmento? (Da la energía por cada kg de sonda.)',
                        res: [{ et: 'Energía de lanzamiento por kg de sonda (J/kg)', v: 3.395e7 }],
                        sol: [
                            r`Energía en la superficie (en reposo): $E_p=-\frac{GM_Tm}{R_T}$. Energía en la órbita: $E_m=-\frac{GM_Tm}{2r}$.`,
                            r`Energía que hay que darle: $E_{lanz}=E_{órbita}-E_{superficie}=GM_Tm\left(\frac1{R_T}-\frac1{2r}\right)$.`,
                            r`$E_{lanz}=3{,}98\times10^{14}\cdot m\left(\frac1{6{,}37\times10^6}-\frac1{1{,}394\times10^7}\right)=m\cdot3{,}39\times10^{7}$ J.`,
                            'Como no dan la masa de la sonda, el resultado queda en función de m (3,39·10⁷ J por cada kg).',
                        ],
                        crit: [['Plantear el balance de energía entre superficie y órbita', 0.5], ['Expresión y resultado (en función de m)', 0.5]],
                    },
                ],
                clave: 'La sonda no escapa: hay que darle la diferencia entre la energía mecánica de la órbita y la energía potencial en la superficie.',
                trampas: ['Usar la velocidad de escape para la segunda parte.', 'Olvidar la energía cinética que debe tener en la órbita (por eso aparece 1/(2r)).'],
            },
            {
                id: 'f-26o-2a', n: '2a', pts: 1.5, min: 12, nivel: 2, bloque: 'electrico', tema: 'Campo de dos cargas en el origen',
                titulo: 'Campo eléctrico de dos cargas en el eje x',
                previos: ['Campo de una carga puntual', 'Sentido del campo según el signo', 'Suma de vectores en una dimensión'],
                enun: r`Dos cargas puntuales $q_1=3$ nC y $q_2=-5$ nC están situadas en los puntos $x=5$ cm y $x=-3$ cm del eje x, respectivamente.
${D_ELEC}`,
                aps: [
                    {
                        l: '1', pts: 1, t: 'Calcula el vector campo electrostático producido por ellas en el origen de coordenadas.',
                        res: [{ et: r`Componente $E_x$ (N/C)`, v: -60800 }],
                        sol: [
                            r`$q_1$ (positiva, en $x=5$ cm): el campo en el origen se aleja de ella → hacia $-\hat\imath$. $E_1=9\cdot10^9\frac{3\cdot10^{-9}}{0{,}05^2}=10\,800$ N/C.`,
                            r`$q_2$ (negativa, en $x=-3$ cm): el campo apunta hacia ella → hacia $-\hat\imath$. $E_2=9\cdot10^9\frac{5\cdot10^{-9}}{0{,}03^2}=50\,000$ N/C.`,
                            r`$\vec E=-10\,800\,\hat\imath-50\,000\,\hat\imath=-60\,800\,\hat\imath$ N/C.`,
                        ],
                        crit: [['Campo de cada carga con su sentido', 0.6], ['Suma vectorial y resultado', 0.4]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Explica cómo cambiaría el campo si ambas cargas cambiaran de signo.',
                        res: [{ et: 'El nuevo campo…', opciones: ['Es el mismo', 'Tiene el mismo módulo y sentido contrario', 'Se anula', 'Se duplica'], ok: 1 }],
                        sol: ['Cada campo depende linealmente de su carga: al cambiar los signos, cada vector se invierte.', r`El módulo sigue siendo 60 800 N/C pero el sentido es el contrario: $\vec E=+60\,800\,\hat\imath$ N/C.`],
                        crit: [['Mismo módulo y sentido contrario, razonado', 0.5]],
                    },
                ],
                clave: 'Dibuja el eje con las dos cargas y el origen: decide el sentido de cada campo con el signo de la carga y luego suma con signo.',
                trampas: ['Restar los módulos porque una carga es negativa (aquí los dos campos van hacia −x).', 'No pasar cm a m (el campo sale 10 000 veces menor).'],
            },
            {
                id: 'f-26o-2b', n: '2b', pts: 1, min: 8, nivel: 1, bloque: 'electrico', tema: 'Campo entre placas y partícula acelerada',
                titulo: 'Placas de una impresora láser',
                previos: [r`Campo uniforme $E=\Delta V/d$`, r`Trabajo eléctrico $W=q\,\Delta V$`, 'Teorema de las fuerzas vivas'],
                enun: r`En una impresora láser se modela una parte del sistema como dos placas metálicas paralelas separadas 2 cm, entre las que hay una diferencia de potencial de 1000 V.
${D_ELEC}`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: '¿Cuál es el campo electrostático entre las placas?',
                        res: [{ et: 'Campo (V/m)', v: 50000 }],
                        sol: [r`$E=\frac{\Delta V}{d}=\frac{1000}{0{,}02}=5\cdot10^{4}$ V/m (= N/C).`],
                        crit: [['Expresión y resultado con unidades', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: r`Una partícula de masa $2\cdot10^{-23}$ kg y carga 3 veces la del electrón parte del reposo de la placa negativa. ¿Con qué velocidad llega a la placa positiva?`,
                        res: [{ et: 'Velocidad (m/s)', v: 6928 }],
                        sol: [
                            r`La energía eléctrica se transforma en cinética: $|q|\Delta V=\frac12mv^2$.`,
                            r`$v=\sqrt{\frac{2|q|\Delta V}{m}}=\sqrt{\frac{2\cdot3\cdot1{,}6\cdot10^{-19}\cdot1000}{2\cdot10^{-23}}}=6928$ m/s.`,
                            'También vale por cinemática (a = qE/m y v² = 2ad).',
                        ],
                        crit: [['Planteamiento energético (o cinemático)', 0.25], ['Resultado', 0.25]],
                    },
                ],
                clave: 'Dos fórmulas directas: E = ΔV/d y energía eléctrica = energía cinética.',
                trampas: ['Usar la carga de un solo electrón (son 3).', 'Dejar la distancia en cm.'],
            },
            {
                id: 'f-26o-2c', n: '2c', pts: 1, min: 8, nivel: 1, bloque: 'magnetico', tema: 'Campo creado por un hilo',
                titulo: 'Cable de una línea eléctrica',
                previos: [r`Campo de un hilo infinito $B=\mu_0I/(2\pi r)$`, 'Regla de la mano derecha'],
                enun: r`Un cable rectilíneo muy largo de una línea de transporte de energía conduce una corriente constante de 40 A.
${D_ELEC}`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: 'Calcula el campo magnético que genera a 5 cm del cable.',
                        res: [{ et: 'Campo magnético (T)', v: 1.6e-4 }],
                        sol: [r`$B=\frac{\mu_0 I}{2\pi r}=\frac{4\pi\cdot10^{-7}\cdot40}{2\pi\cdot0{,}05}=1{,}6\cdot10^{-4}$ T.`],
                        crit: [['Expresión y resultado con unidades', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Indica la dirección y el sentido del campo con un esquema.',
                        sol: ['Las líneas de campo son circunferencias concéntricas con el cable, en planos perpendiculares a él.', 'Sentido: regla de la mano derecha (pulgar en el sentido de la corriente, los dedos indican el giro del campo). El vector B es tangente a la circunferencia en cada punto.'],
                        crit: [['Esquema con líneas circulares y sentido correcto', 0.5]],
                    },
                ],
                clave: 'Fórmula directa y un dibujo con la regla de la mano derecha.',
                trampas: ['Dibujar el campo paralelo al cable o radial.'],
            },
            {
                id: 'f-26o-3a', n: '3a', pts: 1, min: 8, nivel: 2, bloque: 'optica', tema: 'Refracción y ángulo límite',
                titulo: 'La primera fibra óptica',
                previos: ['Ley de Snell', 'Ángulo respecto a la normal', 'Ángulo límite y reflexión total'],
                enun: r`La primera fibra óptica era un hilo de vidrio muy fino por cuyo extremo se hacía incidir un rayo de luz. Supón que la superficie de entrada es plana y que el rayo incide formando un ángulo de 37° con dicha superficie. Datos: $n_{aire}=1$; $n_{vidrio}=1{,}5$.`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: '¿Con qué ángulo se propaga el rayo inmediatamente después de entrar en el vidrio?',
                        res: [{ et: 'Ángulo de refracción respecto a la normal (°)', v: 32.17, tol: 0.3 }],
                        sol: [
                            r`Si forma 37° con la superficie, con la normal forma $\theta_1=90°-37°=53°$.`,
                            r`Snell: $1\cdot\sin53°=1{,}5\sin\theta_2\Rightarrow\theta_2=\arcsin\frac{\sin53°}{1{,}5}=32{,}2°$.`,
                        ],
                        crit: [['Ley de Snell con el ángulo bien medido y resultado', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: '¿Cuál es el ángulo mínimo de incidencia en la interfaz vidrio-aire para que la luz quede confinada en la fibra?',
                        res: [{ et: 'Ángulo límite (°)', v: 41.81, tol: 0.3 }],
                        sol: [r`Reflexión total si el refractado sale a 90°: $1{,}5\sin\theta_L=1\cdot\sin90°\Rightarrow\theta_L=\arcsin\frac1{1{,}5}=41{,}8°$.`, 'Para ángulos de incidencia mayores la luz no sale.'],
                        crit: [['Expresión del ángulo límite y resultado', 0.5]],
                    },
                ],
                clave: 'El truco está en el ángulo: el enunciado lo da respecto a la superficie y Snell lo necesita respecto a la normal.',
                trampas: ['Usar 37° directamente en la ley de Snell.', 'Calcular el ángulo límite al revés (de aire a vidrio no hay reflexión total).'],
            },
            {
                id: 'f-26o-3b', n: '3b', pts: 1, min: 8, nivel: 1, bloque: 'ondas', tema: 'Cuerda vibrante: modo fundamental',
                titulo: 'Afinar una bandurria',
                previos: ['Ondas estacionarias en una cuerda fija', r`$v=\lambda f$`, 'Modo fundamental: λ = 2L'],
                enun: 'Una cuerda afinada de una bandurria suena con una frecuencia de 880 Hz, que corresponde al modo fundamental. La cuerda mide 65 cm.',
                aps: [
                    {
                        l: '1', pts: 0.5, t: '¿A qué velocidad se propagan las ondas en la cuerda?',
                        res: [{ et: 'Velocidad (m/s)', v: 1144 }],
                        sol: [r`Modo fundamental: $\lambda=2L=1{,}3$ m. $\;v=\lambda f=1{,}3\cdot880=1144$ m/s.`],
                        crit: [['λ del fundamental y velocidad', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: '¿Qué frecuencia se escucha si se pulsa la cuerda acortando su longitud a la mitad?',
                        res: [{ et: 'Frecuencia (Hz)', v: 1760 }],
                        sol: [r`La velocidad no cambia (misma cuerda y tensión). Con $L/2$ la longitud de onda del fundamental se reduce a la mitad, así que $f=\frac{v}{2(L/2)}=2\cdot880=1760$ Hz.`],
                        crit: [['Razonamiento y resultado', 0.5]],
                    },
                ],
                clave: 'Dibuja el modo fundamental (un vientre): media longitud de onda ocupa la cuerda.',
                trampas: ['Tomar λ = L.', 'Pensar que al acortar cambia la velocidad.'],
            },
            {
                id: 'f-26o-3c', n: '3c', pts: 1, min: 8, nivel: 1, bloque: 'mas', tema: 'Péndulo simple',
                titulo: 'El reloj de los abuelos',
                previos: [r`$T=2\pi\sqrt{L/g}$`, r`$\omega=\sqrt{g/L}$`],
                enun: 'El péndulo de un reloj mide 40 cm. Dato: g = 9,8 m/s².',
                aps: [
                    {
                        l: '1', pts: 0.5, t: '¿Cuál es su periodo para pequeñas oscilaciones?',
                        res: [{ et: 'Periodo (s)', v: 1.269 }],
                        sol: [r`$T=2\pi\sqrt{\frac{0{,}4}{9{,}8}}=1{,}27$ s.`],
                        crit: [['Expresión y resultado', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Si la longitud se alarga 3 cm, ¿cuál es la nueva frecuencia angular?',
                        res: [{ et: 'Frecuencia angular (rad/s)', v: 4.774 }],
                        sol: [r`$L'=0{,}43$ m; $\;\omega=\sqrt{\frac{9{,}8}{0{,}43}}=4{,}77$ rad/s.`],
                        crit: [['Expresión y resultado', 0.5]],
                    },
                ],
                clave: 'Fórmulas directas del péndulo con L en metros.',
                trampas: ['Usar L = 40 en lugar de 0,40 m.', 'Dar la frecuencia en Hz cuando piden la angular.'],
            },
            {
                id: 'f-26o-3d', n: '3d', pts: 1, min: 8, nivel: 2, bloque: 'ondas', tema: 'Intensidad y nivel sonoro',
                titulo: 'El altavoz de las fiestas',
                previos: [r`$I=\frac{P}{4\pi r^2}$`, r`$\beta=10\log\frac{I}{I_0}$`, 'Las intensidades se suman, los decibelios no'],
                enun: r`En la plaza del pueblo hay un altavoz de 3000 W que emite igual en todas las direcciones. Mi casa está a 200 m. Dato: $I_0=10^{-12}$ W/m².`,
                aps: [
                    {
                        l: '1', pts: 0.75, t: '¿Qué nivel sonoro (en dB) se mide en mi casa?',
                        res: [{ et: 'Nivel sonoro (dB)', v: 97.76, tol: 0.2 }],
                        sol: [r`$I=\frac{P}{4\pi r^2}=\frac{3000}{4\pi\cdot200^2}=5{,}97\cdot10^{-3}$ W/m².`, r`$\beta=10\log\frac{5{,}97\cdot10^{-3}}{10^{-12}}=97{,}8$ dB.`],
                        crit: [['Intensidad', 0.4], ['Nivel sonoro', 0.35]],
                    },
                    {
                        l: '2', pts: 0.25, t: 'Y con tres altavoces iguales, ¿qué nivel sonoro se mediría?',
                        res: [{ et: 'Nivel sonoro (dB)', v: 102.53, tol: 0.2 }],
                        sol: [r`La intensidad se triplica: $\beta=10\log\frac{3\cdot5{,}97\cdot10^{-3}}{10^{-12}}=102{,}5$ dB (= 97,8 + 10 log 3).`],
                        crit: [['Resultado razonado', 0.25]],
                    },
                ],
                clave: 'Primero la intensidad (potencia repartida en una esfera) y luego el logaritmo.',
                trampas: ['Multiplicar los dB por 3 (daría 293 dB).'],
            },
            {
                id: 'f-26o-4a', n: '4a', pts: 1, min: 8, nivel: 2, bloque: 'nuclear', tema: 'Ley de desintegración y actividad',
                titulo: 'Demostrar la ley de desintegración',
                previos: ['Ecuación diferencial dN/dt = −λN', 'Integrar 1/N', 'Exponencial y logaritmo'],
                enun: 'Demuestra la ley de desintegración radiactiva (0,5 puntos) y define la actividad de desintegración radiactiva (0,5 puntos).',
                aps: [{
                    l: 'a', pts: 1, t: 'Demostración y definición.',
                    sol: [
                        r`El número de núcleos que se desintegran es proporcional a los que hay: $\frac{dN}{dt}=-\lambda N$.`,
                        r`Separando e integrando: $\int_{N_0}^{N}\frac{dN}{N}=-\lambda\int_0^t dt\Rightarrow\ln\frac{N}{N_0}=-\lambda t\Rightarrow N(t)=N_0e^{-\lambda t}$.`,
                        r`Actividad: número de desintegraciones por unidad de tiempo, $A=-\frac{dN}{dt}=\lambda N=A_0e^{-\lambda t}$, con $A_0=\lambda N_0$. Se mide en becquerelios (1 Bq = 1 desintegración/s).`,
                    ],
                    crit: [['Demostración de la ley', 0.5], ['Definición de actividad', 0.5]],
                }],
                clave: 'Parte de dN/dt = −λN, separa variables e integra. La actividad es la velocidad de desintegración.',
                trampas: ['Escribir solo el resultado sin integrar.', 'Olvidar la unidad de la actividad.'],
            },
            {
                id: 'f-26o-4b', n: '4b', pts: 1, min: 8, nivel: 1, bloque: 'nuclear', tema: 'Constante de desintegración y periodo',
                titulo: 'La actividad baja al 10 %',
                previos: [r`$A=A_0e^{-\lambda t}$`, r`$T_{1/2}=\ln2/\lambda$`, 'Logaritmo neperiano'],
                enun: r`Una muestra radiactiva tiene una actividad inicial $A_0$. Al cabo de $t=253$ min su actividad se ha reducido al 10 % del valor inicial.`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: 'Determina la constante de desintegración.',
                        res: [{ et: 'λ (min⁻¹)', v: 0.009101 }],
                        sol: [r`$0{,}1A_0=A_0e^{-\lambda\cdot253}\Rightarrow\lambda=\frac{\ln10}{253}=9{,}10\cdot10^{-3}$ min⁻¹ $=1{,}52\cdot10^{-4}$ s⁻¹.`],
                        crit: [['Planteamiento y resultado (cualquier unidad de tiempo)', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Determina su periodo de semidesintegración.',
                        res: [{ et: 'Periodo (min)', v: 76.16 }],
                        sol: [r`$T_{1/2}=\frac{\ln2}{\lambda}=\frac{0{,}693}{9{,}10\cdot10^{-3}}=76{,}2$ min.`],
                        crit: [['Expresión y resultado', 0.5]],
                    },
                ],
                clave: 'Iguala A/A₀ = 0,1 a la exponencial y toma logaritmos.',
                trampas: ['Usar logaritmo decimal en la exponencial.'],
            },
            {
                id: 'f-26o-4c', n: '4c', pts: 1, min: 8, nivel: 2, bloque: 'nuclear', tema: 'Número inicial de núcleos',
                titulo: 'Núcleos de una muestra de 200 MBq',
                previos: [r`$A=\lambda N$`, 'Pasar λ a s⁻¹', '1 MBq = 10⁶ Bq'],
                enun: r`Con la muestra anterior (actividad al 10 % tras 253 min), la actividad inicial era $A_0=200$ MBq.`,
                aps: [
                    {
                        l: '1', pts: 0.5, t: 'Calcula la constante de desintegración (en s⁻¹).',
                        res: [{ et: 'λ (s⁻¹)', v: 1.517e-4 }],
                        sol: [r`$\lambda=\frac{\ln10}{253\cdot60\ \text{s}}=1{,}52\cdot10^{-4}$ s⁻¹ (hay que pasarla a s⁻¹ porque el Bq es una desintegración por segundo).`],
                        crit: [['Constante en s⁻¹', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Calcula el número de núcleos radiactivos en el instante inicial.',
                        res: [{ et: 'N₀ (núcleos)', v: 1.318e12 }],
                        sol: [r`$N_0=\frac{A_0}{\lambda}=\frac{2\cdot10^8}{1{,}52\cdot10^{-4}}=1{,}32\cdot10^{12}$ núcleos.`],
                        crit: [['Expresión y resultado', 0.5]],
                    },
                ],
                clave: 'Actividad = λ·N: con la actividad en Bq, λ debe ir en s⁻¹.',
                trampas: ['Usar λ en min⁻¹ (sale 60 veces menos núcleos).'],
            },
        ],
    },

    // ═══════════════════════════ 2026 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'fis-2026-ext', asig: 'fis', anio: 2026, conv: 'Extraordinaria', instr: INSTR, grupos: GRUPOS, lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'f-26e-1a', n: '1a', pts: 1, min: 8, nivel: 1, bloque: 'gravitatorio', tema: 'Tercera ley de Kepler',
                titulo: 'Distancia Tierra-Luna',
                previos: [r`Tercera ley de Kepler $T^2=\frac{4\pi^2}{GM}r^3$`, 'Pasar días a segundos', 'Raíz cúbica con la calculadora'],
                enun: r`La Luna describe aproximadamente una órbita circular alrededor de la Tierra con periodo $T=27{,}3$ días. Datos: $M_T=5{,}97\times10^{24}$ kg; $G=6{,}67\times10^{-11}$ N m²/kg².`,
                aps: [{
                    l: 'a', pts: 1, t: 'Utilizando la tercera ley de Kepler, determina la distancia media entre los centros de la Tierra y la Luna.',
                    res: [{ et: 'Distancia (m)', v: 3.83e8 }],
                    sol: [
                        r`$T=27{,}3\cdot24\cdot3600=2{,}359\cdot10^{6}$ s.`,
                        r`De $\frac{GM_Tm}{r^2}=m\frac{4\pi^2}{T^2}r$: $\;r=\left(\frac{GM_TT^2}{4\pi^2}\right)^{1/3}$.`,
                        r`$r=\left(\frac{6{,}67\cdot10^{-11}\cdot5{,}97\cdot10^{24}\cdot(2{,}359\cdot10^6)^2}{4\pi^2}\right)^{1/3}=3{,}84\cdot10^{8}$ m.`,
                    ],
                    crit: [['Tercera ley de Kepler y despeje', 0.5], ['Resultado con el periodo en segundos', 0.5]],
                }],
                clave: 'Despeja r de la tercera ley de Kepler y no olvides pasar los días a segundos.',
                trampas: ['Usar T en días.', 'Olvidar la raíz cúbica.'],
            },
            {
                id: 'f-26e-1b', n: '1b', pts: 1.5, min: 12, nivel: 3, bloque: 'gravitatorio', tema: 'Punto de campo nulo y potencial',
                titulo: 'El punto entre la Tierra y la Luna',
                previos: ['Campo gravitatorio de una masa puntual', 'Potencial gravitatorio (escalar, negativo)', 'Ecuaciones con raíces'],
                enun: r`En la recta que une los centros de la Tierra y la Luna (separados $r=3{,}84\cdot10^8$ m) existe un punto P donde el campo gravitatorio total es nulo. Datos: $M_T=5{,}97\times10^{24}$ kg; $M_L=7{,}35\times10^{22}$ kg; $G=6{,}67\times10^{-11}$ N m²/kg².`,
                aps: [
                    {
                        l: '1', pts: 0.75, t: 'Halla la distancia x desde el centro de la Tierra hasta ese punto.',
                        res: [{ et: 'x (m)', v: 3.456e8 }],
                        sol: [
                            r`Campo nulo: $\frac{GM_T}{x^2}=\frac{GM_L}{(r-x)^2}\Rightarrow\frac{r-x}{x}=\sqrt{\frac{M_L}{M_T}}=0{,}111$.`,
                            r`$x=\frac{r}{1+\sqrt{M_L/M_T}}=\frac{3{,}84\cdot10^8}{1{,}111}=3{,}46\cdot10^{8}$ m.`,
                        ],
                        crit: [['Condición de campo nulo', 0.35], ['Resultado', 0.4]],
                    },
                    {
                        l: '2', pts: 0.75, t: 'Determina el potencial gravitatorio total en P.',
                        res: [{ et: 'Potencial (J/kg)', v: -1.28e6 }],
                        sol: [
                            r`$V_P=-\frac{GM_T}{x}-\frac{GM_L}{r-x}$ (los potenciales se suman como números).`,
                            r`$V_P=-\frac{3{,}98\cdot10^{14}}{3{,}46\cdot10^{8}}-\frac{4{,}90\cdot10^{12}}{3{,}84\cdot10^{7}}=-1{,}15\cdot10^6-1{,}28\cdot10^5=-1{,}28\cdot10^{6}$ J/kg.`,
                        ],
                        crit: [['Expresión del potencial total', 0.35], ['Resultado con signo y unidades', 0.4]],
                    },
                ],
                clave: 'Campo nulo: iguala los módulos y toma raíces. El potencial no se anula: es la suma de dos términos negativos.',
                trampas: ['Pensar que si el campo es nulo el potencial también lo es.', 'Elevar mal: hay que hacer la raíz del cociente de masas.'],
            },
            {
                id: 'f-26e-1c', n: '1c', pts: 1.5, min: 12, nivel: 1, bloque: 'gravitatorio', tema: 'Peso en la Luna y velocidad de escape',
                titulo: 'Pesar 10 kg en la Luna',
                previos: [r`$g=GM/R^2$`, r`$v_e=\sqrt{2GM/R}$`],
                enun: r`Despreciando la influencia terrestre. Datos: $M_L=7{,}35\times10^{22}$ kg; $R_L=1{,}74\times10^{6}$ m; $G=6{,}67\times10^{-11}$ N m²/kg².`,
                aps: [
                    {
                        l: '1', pts: 0.75, t: 'Calcula el peso en la superficie lunar de una masa de 10 kg.',
                        res: [{ et: 'Peso (N)', v: 16.2 }],
                        sol: [r`$g_L=\frac{GM_L}{R_L^2}=\frac{6{,}67\cdot10^{-11}\cdot7{,}35\cdot10^{22}}{(1{,}74\cdot10^6)^2}=1{,}62$ m/s². $\;P=mg_L=16{,}2$ N.`],
                        crit: [['Gravedad en la superficie', 0.4], ['Peso', 0.35]],
                    },
                    {
                        l: '2', pts: 0.75, t: 'Determina la velocidad de escape desde la superficie de la Luna.',
                        res: [{ et: 'Velocidad de escape (m/s)', v: 2373 }],
                        sol: [r`$v_e=\sqrt{\frac{2GM_L}{R_L}}=\sqrt{\frac{2\cdot4{,}90\cdot10^{12}}{1{,}74\cdot10^6}}=2373$ m/s.`],
                        crit: [['Expresión y resultado', 0.75]],
                    },
                ],
                clave: 'Dos fórmulas directas con los datos de la Luna.',
                trampas: ['Usar la masa de la Tierra.'],
            },
            {
                id: 'f-26e-2a', n: '2a', pts: 1, min: 8, nivel: 1, bloque: 'electrico', tema: 'Ley de Coulomb (teoría)',
                titulo: 'Explica la ley de Coulomb',
                previos: ['Fuerza entre cargas', 'Vector unitario', 'Atracción y repulsión'],
                enun: 'Explica la ley de Coulomb (0,75 puntos) y da la expresión de la fuerza de interacción entre dos cargas puntuales situadas a una distancia r (0,25 puntos).',
                aps: [{
                    l: 'a', pts: 1, t: 'Explicación y expresión.',
                    sol: [
                        'Dos cargas puntuales se ejercen una fuerza a distancia, en la dirección de la recta que las une, proporcional al producto de las cargas e inversamente proporcional al cuadrado de la distancia.',
                        'Si las cargas tienen el mismo signo se repelen; si tienen signo distinto, se atraen. Cumple el principio de acción y reacción.',
                        r`$\vec F=K\frac{q_1q_2}{r^2}\,\hat u_r$, con $K=9\cdot10^9$ N m²/C² en el vacío.`,
                    ],
                    crit: [[TEORIA, 0.75], ['Expresión vectorial de la fuerza', 0.25]],
                }],
                clave: 'Dirección, proporcionalidades, atracción/repulsión y la fórmula con el vector unitario.',
                trampas: ['Olvidar que es un vector.', 'Decir que es proporcional a la distancia (es al inverso del cuadrado).'],
            },
            {
                id: 'f-26e-2b', n: '2b', pts: 1.5, min: 12, nivel: 2, bloque: 'electrico', tema: 'Campo de dos cargas en el plano',
                titulo: 'Campo en el punto C',
                previos: ['Distancia entre dos puntos', 'Descomponer un vector a 45°', 'Sentido del campo según el signo de la carga'],
                enun: r`En la figura, $q_1=4$ nC está en (1, 2) m, $q_2=-6$ nC está en (3, 1) m y el punto C es (2, 2) m. Calcula y dibuja el campo electrostático total en C. Datos: $K=9\cdot10^9$ N m²/C².`,
                fig: { tipo: 'cargas', puntos: [{ x: 1, y: 2, l: 'q₁' }, { x: 3, y: 1, l: 'q₂' }, { x: 2, y: 2, l: 'C', tipo: 'punto' }] },
                aps: [{
                    l: 'a', pts: 1.5, t: 'Vector campo total en C y dibujo.',
                    res: [{ et: r`$E_x$ (N/C)`, v: 55.09 }, { et: r`$E_y$ (N/C)`, v: -19.09 }],
                    sol: [
                        r`$q_1$ está a 1 m de C: $E_1=9\cdot10^9\frac{4\cdot10^{-9}}{1^2}=36$ N/C, alejándose de $q_1$ → $+\hat\imath$.`,
                        r`$q_2$ está a $\sqrt2$ m: $E_2=9\cdot10^9\frac{6\cdot10^{-9}}{2}=27$ N/C, hacia $q_2$ (negativa) → dirección $(1,-1)/\sqrt2$.`,
                        r`$\vec E_2=27\cos45°\,\hat\imath-27\sin45°\,\hat\jmath=19{,}09\,\hat\imath-19{,}09\,\hat\jmath$.`,
                        r`$\vec E=\vec E_1+\vec E_2=55{,}09\,\hat\imath-19{,}09\,\hat\jmath$ N/C (módulo 58,3 N/C).`,
                    ],
                    crit: [['Módulo de cada campo', 0.5], ['Direcciones y sentidos (dibujo)', 0.5], ['Suma vectorial', 0.5]],
                }],
                clave: 'Distancias en la cuadrícula, sentido de cada campo (sale de q₁, entra en q₂) y suma por componentes.',
                trampas: ['Sumar 36 + 27 como números.', 'Poner E₂ alejándose de q₂.'],
            },
            {
                id: 'f-26e-2c', n: '2c', pts: 1.5, min: 12, nivel: 2, bloque: 'magnetico', tema: 'Fuerza de Lorentz y trayectoria',
                titulo: 'Carga en un campo magnético',
                previos: [r`Fuerza de Lorentz $\vec F=q\vec v\times\vec B$`, 'Producto vectorial de los vectores unitarios', 'Movimiento circular'],
                enun: r`Hay un campo magnético uniforme de 5 T perpendicular al plano XY y hacia dentro del papel. Una carga de 4 nC se mueve en sentido positivo del eje y a 220 m/s.`,
                aps: [
                    {
                        l: '1', pts: 1, t: 'Indica el módulo, la dirección y el sentido de la fuerza magnética en el instante inicial.',
                        res: [{ et: 'Módulo de la fuerza (N)', v: 4.4e-6 }, { et: 'Sentido de la fuerza', opciones: ['+x (derecha)', '−x (izquierda)', '+y', '−z (hacia dentro)'], ok: 1 }],
                        sol: [
                            r`$\vec v\perp\vec B$: $F=qvB=4\cdot10^{-9}\cdot220\cdot5=4{,}4\cdot10^{-6}$ N.`,
                            r`$\vec v=220\,\hat\jmath$, $\vec B=-5\,\hat k$: $\hat\jmath\times(-\hat k)=-\hat\imath$. La fuerza es horizontal y hacia la izquierda.`,
                        ],
                        crit: [['Módulo', 0.5], ['Dirección y sentido', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Describe la trayectoria y dibújala.',
                        sol: ['La fuerza es siempre perpendicular a la velocidad: no cambia el módulo de la velocidad, solo su dirección. La trayectoria es una circunferencia en el plano XY (al empezar subiendo y desviarse a la izquierda, gira en sentido antihorario).'],
                        crit: [['Trayectoria circular con el dibujo', 0.5]],
                    },
                ],
                clave: 'Producto vectorial con los unitarios: ĵ × k̂ = î, así que ĵ × (−k̂) = −î.',
                trampas: ['Equivocarse de sentido por no tener en cuenta que B entra en el papel.'],
            },
            {
                id: 'f-26e-3a', n: '3a', pts: 1.5, min: 12, nivel: 2, bloque: 'ondas', tema: 'Ecuación de una onda',
                titulo: 'Onda en una cuerda de clase de música',
                previos: [r`$y=A\sin(kx-\omega t)$`, r`$k=\omega/v$, $\omega=2\pi f$`, 'Ondas transversales y longitudinales'],
                enun: 'Al hacer vibrar el extremo de una cuerda se genera una onda transversal de 3 cm de amplitud que se propaga a 50 m/s con una frecuencia de 5 Hz.',
                aps: [
                    {
                        l: '1', pts: 1, t: 'Escribe la ecuación de la onda que se propaga en sentido positivo del eje x, con fase inicial nula.',
                        res: [{ et: 'ω (rad/s)', v: 31.42 }, { et: 'k (rad/m)', v: 0.6283 }],
                        sol: [r`$\omega=2\pi f=10\pi$ rad/s; $\;k=\frac{\omega}{v}=\frac{10\pi}{50}=\frac{\pi}{5}$ rad/m ($\lambda=10$ m).`, r`$y(x,t)=0{,}03\sin\left(\frac{\pi}{5}x-10\pi t\right)$ m (o $0{,}03\sin(10\pi t-\frac{\pi}{5}x)$).`],
                        crit: [['ω y k', 0.5], ['Ecuación completa con unidades', 0.5]],
                    },
                    {
                        l: '2', pts: 0.5, t: 'Da un ejemplo de onda transversal y otro de longitudinal distintos del enunciado.',
                        sol: ['Transversal: la luz (onda electromagnética) o las ondas sísmicas S. Longitudinal: el sonido en el aire o un muelle que se comprime.'],
                        crit: [['Ejemplos correctos', 0.5]],
                    },
                ],
                clave: 'Calcula ω y k y colócalos con el signo − entre kx y ωt (avanza hacia +x).',
                trampas: ['Poner la amplitud en cm sin decirlo.', 'Escribir kx + ωt (sería hacia −x).'],
            },
            {
                id: 'f-26e-3b', n: '3b', pts: 0.75, min: 6, nivel: 1, bloque: 'ondas', tema: 'Onda estacionaria en una cuerda',
                titulo: 'Longitud de la cuerda para el fundamental',
                previos: ['Modo fundamental λ = 2L', r`$v=\lambda f$`],
                enun: 'Una cuerda tensa sujeta por ambos extremos vibra en su armónico fundamental con frecuencia 5 Hz; la velocidad de la onda es 50 m/s.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Obtén la longitud de la cuerda.', res: [{ et: 'Longitud (m)', v: 5 }], sol: [r`Fundamental: $L=\frac{\lambda}{2}=\frac{v}{2f}=\frac{50}{2\cdot5}=5$ m.`], crit: [['Relación del fundamental y resultado', 0.5]] },
                    { l: '2', pts: 0.25, t: 'Dibuja el armónico.', sol: ['Un único vientre en el centro y dos nodos, uno en cada extremo (media longitud de onda).'], crit: [['Dibujo', 0.25]] },
                ],
                clave: 'Fundamental: la cuerda contiene media longitud de onda.',
                trampas: ['Usar λ = L.'],
            },
            {
                id: 'f-26e-3c', n: '3c', pts: 0.75, min: 6, nivel: 2, bloque: 'optica', tema: 'Espejo cóncavo',
                titulo: 'El espejo del camerino',
                previos: ['Ecuación de los espejos', 'Normas DIN de signos', 'Aumento lateral'],
                enun: 'Un actor usa un espejo cóncavo de distancia focal 25 cm y coloca su cara a 15 cm del vértice.',
                aps: [
                    { l: '1', pts: 0.4, t: 'Calcula la posición de la imagen.', res: [{ et: "s' (cm)", v: 37.5 }], sol: [r`DIN: $s=-15$ cm, $f=-25$ cm. $\frac1{s'}=\frac1f-\frac1s=-\frac1{25}+\frac1{15}=\frac{2}{75}\Rightarrow s'=37{,}5$ cm.`, 'Positiva: la imagen está detrás del espejo, es virtual.'], crit: [['Ecuación y resultado', 0.4]] },
                    { l: '2', pts: 0.35, t: 'Calcula el aumento lateral.', res: [{ et: 'Aumento', v: 2.5 }], sol: [r`$A=-\frac{s'}{s}=-\frac{37{,}5}{-15}=2{,}5$: imagen derecha y 2,5 veces mayor (por eso sirve para maquillarse).`], crit: [['Resultado', 0.35]] },
                ],
                clave: 'Con el objeto entre el foco y el espejo, la imagen es virtual, derecha y mayor.',
                trampas: ['Poner el foco positivo en un espejo cóncavo.'],
            },
            {
                id: 'f-26e-3d', n: '3d', pts: 0.75, min: 6, nivel: 2, bloque: 'ondas', tema: 'Tubo abierto-cerrado',
                titulo: 'Armónicos en un tubo con un extremo cerrado',
                previos: ['Nodo en el extremo cerrado, vientre en el abierto', 'Solo armónicos impares'],
                enun: 'Considera un tubo de aire con un extremo abierto y otro cerrado, de longitud L.',
                aps: [
                    { l: '1', pts: 0.45, t: 'Dibuja el modo fundamental y los dos siguientes armónicos.', sol: ['Fundamental: nodo en el extremo cerrado y vientre en el abierto (¼ de onda).', 'Siguientes: ¾ de onda (un nodo intermedio) y 5/4 de onda (dos nodos intermedios).'], crit: [['Dibujos', 0.45]] },
                    { l: '2', pts: 0.3, t: 'Indica la relación entre la longitud de onda de cada uno y L.', res: [{ et: 'Fundamental', opciones: ['L = λ/2', 'L = λ/4', 'L = λ', 'L = 3λ/4'], ok: 1 }], sol: [r`$L=\frac{\lambda_1}{4}$, $\;L=\frac{3\lambda_3}{4}$, $\;L=\frac{5\lambda_5}{4}$.`], crit: [['Las tres relaciones', 0.3]] },
                ],
                clave: 'Extremo cerrado = nodo, extremo abierto = vientre: caben ¼, ¾, 5/4… de onda.',
                trampas: ['Usar las relaciones de la cuerda (λ/2, λ, 3λ/2).'],
            },
            {
                id: 'f-26e-4a', n: '4a', pts: 1, min: 8, nivel: 1, bloque: 'nuclear', tema: 'Fisión y fusión (teoría)',
                titulo: 'Fisión y fusión nuclear',
                previos: ['Núcleo atómico', 'Energía de enlace', 'Reacciones nucleares'],
                enun: 'Explica qué es la fisión nuclear (0,3 puntos). ¿Cuáles son las diferencias entre fisión y fusión? (0,4 puntos). Indica un ejemplo de cada una (0,3 puntos).',
                aps: [{
                    l: 'a', pts: 1, t: 'Definición, diferencias y ejemplos.',
                    sol: [
                        'Fisión: un núcleo pesado (uranio-235, plutonio) se divide en dos núcleos más ligeros al absorber un neutrón, liberando energía y más neutrones (reacción en cadena).',
                        'Fusión: dos núcleos ligeros (isótopos del hidrógeno) se unen para formar uno más pesado. Necesita temperaturas enormes para vencer la repulsión eléctrica; libera más energía por unidad de masa y casi no deja residuos radiactivos.',
                        'Ejemplos: fisión en las centrales nucleares; fusión en el interior de las estrellas como el Sol (y en reactores experimentales como ITER).',
                        '(Ojo: el ejemplo de los criterios oficiales intercambia los dos casos por error.)',
                    ],
                    crit: [['Qué es la fisión', 0.3], ['Diferencias', 0.4], ['Ejemplos', 0.3]],
                }],
                clave: 'Fisión = romper núcleos pesados; fusión = unir núcleos ligeros.',
                trampas: ['Intercambiar los ejemplos.'],
            },
            {
                id: 'f-26e-4b', n: '4b', pts: 1, min: 8, nivel: 1, bloque: 'nuclear', tema: 'Constante y tiempo para A₀/4',
                titulo: 'Radioisótopo de un hospital',
                previos: [r`$\lambda=\ln2/T_{1/2}$`, 'Ley de desintegración'],
                enun: 'Un radioisótopo usado en un hospital tiene un periodo de semidesintegración de 6 horas. La muestra inicial tiene una actividad de 8,0 MBq.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Calcula la constante de desintegración.', res: [{ et: 'λ (h⁻¹)', v: 0.1155 }], sol: [r`$\lambda=\frac{\ln2}{6}=0{,}1155$ h⁻¹ $=3{,}21\cdot10^{-5}$ s⁻¹.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: '¿Cuánto tiempo ha de pasar para que la actividad sea la cuarta parte de la inicial?', res: [{ et: 'Tiempo (h)', v: 12 }], sol: [r`$\frac{A_0}{4}=A_0e^{-\lambda t}\Rightarrow t=\frac{\ln4}{\lambda}=12$ h (dos periodos).`], crit: [['Resultado', 0.5]] },
                ],
                clave: 'Una cuarta parte = dos periodos de semidesintegración.',
                trampas: ['Usar logaritmo decimal.'],
            },
            {
                id: 'f-26e-4c', n: '4c', pts: 1, min: 8, nivel: 1, bloque: 'nuclear', tema: 'Actividad y fracción tras 18 h',
                titulo: 'La muestra 18 horas después',
                previos: ['Ley de desintegración', 'Periodos de semidesintegración'],
                enun: 'El radioisótopo anterior tiene un periodo de semidesintegración de 6 horas y una actividad inicial de 8,0 MBq.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Determina la actividad transcurridas 18 horas.', res: [{ et: 'Actividad (MBq)', v: 1 }], sol: [r`$A=8{,}0\,e^{-0{,}1155\cdot18}=1{,}0$ MBq (18 h son 3 periodos: $8/2^3=1$).`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: '¿Qué fracción de núcleos queda sin desintegrar?', res: [{ et: 'Fracción', v: 0.125 }], sol: [r`$\frac{N}{N_0}=e^{-\lambda t}=\frac18=0{,}125$ (12,5 %).`], crit: [['Resultado', 0.5]] },
                ],
                clave: '18 h = 3 periodos → se divide entre 2³ = 8.',
                trampas: ['Confundir la fracción que queda con la que se ha desintegrado (7/8).'],
            },
        ],
    },

    // ═══════════════════════════ 2025 ORDINARIA ═══════════════════════════
    {
        id: 'fis-2025-ord', asig: 'fis', anio: 2025, conv: 'Ordinaria', instr: INSTR, grupos: GRUPOS, lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'f-25o-1a', n: '1a', pts: 1.5, min: 12, nivel: 2, bloque: 'gravitatorio', tema: 'Masa del Sol y periodos (Kepler)',
                titulo: 'Venus, Tierra y Marte',
                previos: ['Tercera ley de Kepler', 'Proporciones con potencias 3/2', 'Pasar días a segundos'],
                enun: r`Suponiendo órbitas circulares con estos radios orbitales: Venus 106, Tierra 147 y Marte 223 millones de km, y que el periodo de la Tierra es 365 días. $G=6{,}67\cdot10^{-11}$ N m²/kg².`,
                aps: [
                    { l: '1', pts: 0.75, t: 'Obtén la masa del Sol.', res: [{ et: 'Masa del Sol (kg)', v: 1.89e30 }], sol: [r`$M=\frac{4\pi^2r^3}{GT^2}=\frac{4\pi^2(1{,}47\cdot10^{11})^3}{6{,}67\cdot10^{-11}(365\cdot86400)^2}=1{,}89\cdot10^{30}$ kg.`], crit: [['Kepler y resultado', 0.75]] },
                    { l: '2', pts: 0.75, t: 'Obtén el periodo orbital de Venus y de Marte (en días).', res: [{ et: 'Periodo de Venus (días)', v: 223.5 }, { et: 'Periodo de Marte (días)', v: 682 }], sol: [r`Con la misma masa del Sol: $T=T_T\left(\frac{r}{r_T}\right)^{3/2}$.`, r`Venus: $365\left(\frac{106}{147}\right)^{3/2}=223$ días. Marte: $365\left(\frac{223}{147}\right)^{3/2}=682$ días (≈ 684 con la masa redondeada).`], crit: [['Cada periodo', 0.75]] },
                ],
                clave: 'La Tierra da la masa del Sol; después, los demás planetas salen por proporción.',
                trampas: ['Dejar los radios en millones de km.'],
            },
            {
                id: 'f-25o-1b', n: '1b', pts: 1, min: 8, nivel: 1, bloque: 'gravitatorio', tema: 'Potencial gravitatorio (teoría)',
                titulo: 'Qué es el potencial gravitatorio',
                previos: ['Energía potencial gravitatoria', 'Campo conservativo'],
                enun: 'Explica qué es el potencial gravitatorio y da la expresión del potencial generado por una masa m a una distancia r.',
                aps: [{ l: 'a', pts: 1, t: 'Explicación y expresión.', sol: ['El potencial gravitatorio en un punto es la energía potencial que tendría la unidad de masa colocada en ese punto; equivale al trabajo (cambiado de signo) para traerla desde el infinito. Es una magnitud escalar (J/kg).', r`$V=-\frac{Gm}{r}$, negativo y nulo en el infinito.`], crit: [[TEORIA, 1]] }],
                clave: 'Energía por unidad de masa, escalar, con signo negativo.',
                trampas: ['Olvidar el signo negativo.'],
            },
            {
                id: 'f-25o-1c', n: '1c', pts: 1, min: 8, nivel: 2, bloque: 'gravitatorio', tema: 'Energía orbital y velocidad de escape',
                titulo: 'Energía de Venus y masa de Marte',
                previos: ['Energía mecánica orbital', 'Velocidad de escape', 'Proporciones'],
                enun: r`Datos: $M_{Sol}=1{,}89\cdot10^{30}$ kg; $r_{Venus}=1{,}06\cdot10^{11}$ m; masa de Venus $=0{,}72\,M_T$; radio de Marte $=0{,}53\,R_T$; $M_T=5{,}972\cdot10^{24}$ kg; $G=6{,}67\cdot10^{-11}$ N m²/kg².`,
                aps: [
                    { l: '1', pts: 0.5, t: 'Calcula la energía mecánica de Venus en su órbita.', res: [{ et: 'Energía (J)', v: -2.557e33 }], sol: [r`$E=-\frac{GM_Sm_V}{2r_V}=-\frac{6{,}67\cdot10^{-11}\cdot1{,}89\cdot10^{30}\cdot0{,}72\cdot5{,}972\cdot10^{24}}{2\cdot1{,}06\cdot10^{11}}=-2{,}55\cdot10^{33}$ J.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: 'Calcula la masa de Marte en función de la de la Tierra si su velocidad de escape es la mitad que la terrestre.', res: [{ et: 'M_Marte / M_T', v: 0.1325 }], sol: [r`$\sqrt{\frac{2GM_M}{R_M}}=\frac12\sqrt{\frac{2GM_T}{R_T}}\Rightarrow\frac{M_M}{R_M}=\frac{M_T}{4R_T}$.`, r`$M_M=\frac{0{,}53}{4}M_T=0{,}1325\,M_T$.`], crit: [['Planteamiento y resultado', 0.5]] },
                ],
                clave: 'Para la segunda parte, eleva al cuadrado la igualdad de velocidades de escape.',
                trampas: ['Olvidar elevar al cuadrado el ½ (sale ¼).'],
            },
            {
                id: 'f-25o-2a', n: '2a', pts: 1, min: 8, nivel: 1, bloque: 'electrico', tema: 'Energía potencial electrostática (teoría)',
                titulo: 'Energía potencial de dos cargas',
                previos: ['Trabajo de una fuerza conservativa', 'Energía potencial'],
                enun: 'Explica qué es la energía potencial electrostática y da su expresión para dos cargas puntuales a una distancia r.',
                aps: [{ l: 'a', pts: 1, t: 'Explicación y expresión.', sol: ['Es la energía asociada a la posición de una carga en el campo creado por otra: el trabajo que hace el campo cuando la carga va desde ese punto al infinito (la fuerza eléctrica es conservativa).', r`$E_p=K\frac{q_1q_2}{r}$: positiva si las cargas se repelen, negativa si se atraen; nula en el infinito.`], crit: [[TEORIA, 1]] }],
                clave: 'Definición por el trabajo y la fórmula con su signo.',
                trampas: ['Poner r² (eso es la fuerza).'],
            },
            {
                id: 'f-25o-2b', n: '2b', pts: 1.5, min: 12, nivel: 2, bloque: 'electrico', tema: 'Trabajo y potencial en un punto',
                titulo: 'Traer una carga al punto C',
                previos: ['Potencial de cargas puntuales (suma escalar)', r`$W=q\,\Delta V$`, 'Distancia en el plano'],
                enun: r`Las cargas $q_1=q_2=2$ nC están en (1, 1) m y (3, 1) m; el punto C es (2, 2) m. Datos: $K=9\cdot10^9$ N m²/C².`,
                fig: { tipo: 'cargas', puntos: [{ x: 1, y: 1, l: 'q₁' }, { x: 3, y: 1, l: 'q₂' }, { x: 2, y: 2, l: 'C', tipo: 'punto' }] },
                aps: [
                    { l: '1', pts: 0.75, t: '¿Qué trabajo hay que realizar para traer una carga de 1 nC desde el infinito hasta C?', res: [{ et: 'Trabajo (J)', v: 2.546e-8 }], sol: [r`Las dos cargas están a $\sqrt2$ m de C.`, r`$W_{ext}=q\,V_C=10^{-9}\cdot2\cdot9\cdot10^9\frac{2\cdot10^{-9}}{\sqrt2}=2{,}55\cdot10^{-8}$ J (positivo: hay que vencer la repulsión).`], crit: [['Planteamiento y resultado', 0.75]] },
                    { l: '2', pts: 0.75, t: '¿Cuánto vale el potencial en C?', res: [{ et: 'Potencial (V)', v: 25.46 }], sol: [r`$V_C=2\cdot9\cdot10^9\frac{2\cdot10^{-9}}{\sqrt2}=25{,}5$ V.`], crit: [['Resultado', 0.75]] },
                ],
                clave: 'El potencial es escalar: suma los dos términos iguales; el trabajo es q·V.',
                trampas: ['Hacer suma vectorial con el potencial.', 'Dar el trabajo del campo (negativo) cuando preguntan el que hacemos nosotros.'],
            },
            {
                id: 'f-25o-2c', n: '2c', pts: 1.5, min: 12, nivel: 2, bloque: 'magnetico', tema: 'Ley de Faraday-Lenz',
                titulo: 'F.e.m. inducida en una bobina',
                previos: ['Flujo magnético', 'Ley de Faraday', 'Área del círculo'],
                enun: 'Una bobina de 250 espiras y radio 15 cm está atravesada por un campo uniforme de 2 T paralelo a su eje.',
                aps: [
                    { l: '1', pts: 1, t: 'Calcula la f.e.m. inducida si el campo invierte su sentido (se reduce a cero y crece en sentido contrario) en 500 ms.', res: [{ et: '|f.e.m.| (V)', v: 141.37 }], sol: [r`$\Delta B=2-(-2)=4$ T; $\;S=\pi\cdot0{,}15^2=0{,}0707$ m².`, r`$|\varepsilon|=N\frac{S\,\Delta B}{\Delta t}=250\cdot\frac{0{,}0707\cdot4}{0{,}5}=141{,}4$ V.`], crit: [['Ley de Faraday', 0.5], ['Variación de flujo con ΔB = 2B y resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: 'Con el campo constante, si el área se reduce a la mitad en el mismo tiempo, ¿cuál es la f.e.m.?', res: [{ et: '|f.e.m.| (V)', v: 35.34 }], sol: [r`$|\varepsilon|=NB\frac{\Delta S}{\Delta t}=250\cdot2\cdot\frac{0{,}0353}{0{,}5}=35{,}3$ V.`], crit: [['Resultado', 0.5]] },
                ],
                clave: 'Al invertir el campo, la variación es el doble del campo.',
                trampas: ['Tomar ΔB = 2 T.', 'Usar el diámetro como radio.'],
            },
            {
                id: 'f-25o-3a', n: '3a', pts: 1.5, min: 12, nivel: 2, bloque: 'ondas', tema: 'Armónicos en una cuerda',
                titulo: 'Cuerda de 75 cm a 440 Hz',
                previos: ['Nodos y vientres', 'Armónicos de una cuerda fija', r`$f_n=nf_1$`],
                enun: 'Una cuerda de 75 cm, tensa y fija en ambos extremos, oscila a 440 Hz y solo se observa un vientre.',
                aps: [
                    { l: '1', pts: 0.5, t: '¿Cuál es su longitud de onda?', res: [{ et: 'λ (m)', v: 1.5 }], sol: [r`Un vientre = medio λ: $\lambda=2L=1{,}5$ m.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: 'Dibuja la cuerda en el siguiente armónico con sus parámetros.', sol: ['Segundo armónico: dos vientres y tres nodos (uno en el centro); λ₂ = L = 0,75 m.'], crit: [['Dibujo con λ y nodos', 0.5]] },
                    { l: '3', pts: 0.5, t: '¿A qué frecuencia se produce ese armónico?', res: [{ et: 'Frecuencia (Hz)', v: 880 }], sol: [r`$f_2=2f_1=880$ Hz.`], crit: [['Resultado', 0.5]] },
                ],
                clave: 'Un vientre = fundamental; el siguiente armónico tiene el doble de frecuencia.',
                trampas: ['Confundir nodos y vientres.'],
            },
            {
                id: 'f-25o-3b', n: '3b', pts: 0.75, min: 6, nivel: 2, bloque: 'ondas', tema: 'Velocidad y posición de vientres',
                titulo: 'El armónico con cuatro nodos',
                previos: [r`$v=\lambda f$`, 'Posiciones de nodos y vientres'],
                enun: 'Para la cuerda anterior (75 cm, fundamental de 440 Hz con λ = 1,5 m):',
                aps: [
                    { l: '1', pts: 0.25, t: 'Calcula la velocidad de propagación.', res: [{ et: 'Velocidad (m/s)', v: 660 }], sol: [r`$v=\lambda f=1{,}5\cdot440=660$ m/s.`], crit: [['Resultado', 0.25]] },
                    { l: '2', pts: 0.5, t: 'Da la posición de los vientres en el armónico con cuatro nodos.', res: [{ et: 'Posición del primer vientre (cm)', v: 12.5 }], sol: ['Cuatro nodos (incluidos los extremos) → tres vientres (3.er armónico).', 'Vientres en L/6, L/2 y 5L/6: 12,5 cm, 37,5 cm y 62,5 cm.'], crit: [['Las tres posiciones', 0.5]] },
                ],
                clave: 'Cuenta los extremos como nodos.',
                trampas: ['Olvidar que los extremos son nodos.'],
            },
            {
                id: 'f-25o-3c', n: '3c', pts: 0.75, min: 6, nivel: 2, bloque: 'optica', tema: 'Lente convergente: lupa',
                titulo: 'Imagen virtual con una lente convergente',
                previos: ['Ecuación de las lentes delgadas', 'Trazado de rayos', 'Aumento lateral'],
                enun: 'Una lente delgada convergente tiene una focal de 15 cm.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Justifica con un trazado de rayos dónde hay que poner un objeto para obtener una imagen virtual y derecha.', sol: ['Entre el foco objeto y la lente: los rayos salen divergentes y sus prolongaciones se cortan delante de la lente, dando una imagen virtual, derecha y mayor (lupa).'], crit: [['Trazado y conclusión', 0.5]] },
                    { l: '2', pts: 0.25, t: 'Si el objeto mide 2 cm y está a 5 cm a la izquierda de la lente, ¿dónde se forma la imagen y qué tamaño tiene?', res: [{ et: "s' (cm)", v: -7.5 }, { et: "y' (cm)", v: 3 }], sol: [r`$\frac1{s'}=\frac1{f'}+\frac1s=\frac1{15}-\frac15\Rightarrow s'=-7{,}5$ cm.`, r`$A=\frac{s'}{s}=1{,}5\Rightarrow y'=3$ cm.`], crit: [['Posición y tamaño', 0.25]] },
                ],
                clave: 'Objeto dentro de la focal → lupa.',
                trampas: ['Usar la ecuación de los espejos.'],
            },
            {
                id: 'f-25o-3d', n: '3d', pts: 0.75, min: 6, nivel: 3, bloque: 'mas', tema: 'Fase inicial, periodo y velocidad máxima',
                titulo: 'Ecuación de un MAS',
                previos: ['Arcocoseno en radianes', r`$T=2\pi/\omega$`, r`$v_{máx}=A\omega$`],
                enun: r`La posición de un MAS es $x(t)=0{,}85\cos(1{,}5\pi t+\varphi)$ m.`,
                aps: [
                    { l: '1', pts: 0.35, t: r`¿Qué fase inicial $\varphi$ hace que $x(1)=0{,}3$ m?`, res: [{ et: 'φ (rad)', v: -3.502, tol: 0.02 }], sol: [r`$\cos(1{,}5\pi+\varphi)=\frac{0{,}3}{0{,}85}\Rightarrow1{,}5\pi+\varphi=\arccos(0{,}353)=1{,}21$.`, r`$\varphi=1{,}21-1{,}5\pi=-3{,}50$ rad.`], crit: [['Resultado', 0.35]] },
                    { l: '2', pts: 0.2, t: 'Determina el periodo.', res: [{ et: 'T (s)', v: 1.333 }], sol: [r`$T=\frac{2\pi}{1{,}5\pi}=1{,}33$ s.`], crit: [['Resultado', 0.2]] },
                    { l: '3', pts: 0.2, t: 'Determina la velocidad máxima.', res: [{ et: 'v máx (m/s)', v: 4.006 }], sol: [r`$v_{máx}=A\omega=0{,}85\cdot1{,}5\pi=4{,}0$ m/s.`], crit: [['Resultado', 0.2]] },
                ],
                clave: 'Despeja el argumento del coseno con la calculadora en radianes.',
                trampas: ['Calculadora en grados.'],
            },
            {
                id: 'f-25o-4a', n: '4a', pts: 1, min: 8, nivel: 1, bloque: 'cuantica', tema: 'Efecto fotoeléctrico (teoría)',
                titulo: 'Trabajo de extracción y potencial de frenado',
                previos: ['Fotón', 'Efecto fotoeléctrico', 'Energía cinética de los electrones'],
                enun: 'Define el trabajo de extracción (función trabajo) de un material y el potencial de frenado, dentro del efecto fotoeléctrico.',
                aps: [{ l: 'a', pts: 1, t: 'Definiciones.', sol: [r`Trabajo de extracción $W_0$: energía mínima para arrancar un electrón de la superficie del metal; $W_0=hf_0$ ($f_0$ = frecuencia umbral).`, r`Potencial de frenado $V_0$: diferencia de potencial que detiene a los electrones más rápidos: $eV_0=E_{c,máx}=hf-W_0$.`], crit: [[TEORIA, 1]] }],
                clave: 'Relaciona las dos con la ecuación de Einstein hf = W₀ + Ec.',
                trampas: ['Confundir el potencial de frenado con el trabajo de extracción.'],
            },
            {
                id: 'f-25o-4b', n: '4b', pts: 1, min: 8, nivel: 2, bloque: 'cuantica', tema: 'Frecuencia umbral y potencial de frenado',
                titulo: 'Un metal con trabajo de extracción de 4 eV',
                previos: ['Conversión eV ↔ J', 'Ecuación de Einstein del efecto fotoeléctrico'],
                enun: r`Un metal tiene un trabajo de extracción de 4 eV. Datos: 1 eV $=1{,}6\cdot10^{-19}$ J; $h=6{,}626\cdot10^{-34}$ J s.`,
                aps: [
                    { l: '1', pts: 0.5, t: 'Calcula la frecuencia mínima para arrancar electrones.', res: [{ et: 'Frecuencia (Hz)', v: 9.66e14 }], sol: [r`$f_0=\frac{W_0}{h}=\frac{4\cdot1{,}6\cdot10^{-19}}{6{,}626\cdot10^{-34}}=9{,}66\cdot10^{14}$ Hz.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: 'Si se ilumina con el doble de esa frecuencia, ¿cuál es el potencial de frenado?', res: [{ et: 'Potencial de frenado (V)', v: 4 }], sol: [r`$hf=2W_0=8$ eV; $\;E_c=8-4=4$ eV $\Rightarrow V_0=4$ V.`], crit: [['Resultado', 0.5]] },
                ],
                clave: 'Trabaja en eV: con el doble de frecuencia el fotón trae el doble de energía.',
                trampas: ['Mezclar J y eV.'],
            },
            {
                id: 'f-25o-4c', n: '4c', pts: 1, min: 8, nivel: 2, bloque: 'nuclear', tema: 'Constante y periodo a partir de un porcentaje',
                titulo: 'La actividad baja al 25 %',
                previos: ['Ley de desintegración', 'Pasar días y horas a segundos'],
                enun: 'Al cabo de 40 días y 5 horas la actividad de un compuesto ha descendido al 25 %.',
                aps: [
                    { l: '1', pts: 0.5, t: '¿Cuál es la constante de desintegración?', res: [{ et: 'λ (s⁻¹)', v: 3.99e-7 }], sol: [r`$t=(40\cdot24+5)\cdot3600=3{,}474\cdot10^{6}$ s. $\;\lambda=\frac{\ln4}{t}=3{,}99\cdot10^{-7}$ s⁻¹.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: '¿Cuál es el periodo de semidesintegración?', res: [{ et: 'Periodo (h)', v: 482.5 }], sol: [r`25 % = dos periodos: $T_{1/2}=\frac t2=1{,}737\cdot10^6$ s $=482{,}5$ h ≈ 20,1 días.`], crit: [['Resultado', 0.5]] },
                ],
                clave: 'Bajar al 25 % son exactamente dos periodos.',
                trampas: ['Equivocarse al pasar 40 días y 5 horas a segundos.'],
            },
        ],
    },

    // ═══════════════════════════ 2025 EXTRAORDINARIA ═══════════════════════════
    {
        id: 'fis-2025-ext', asig: 'fis', anio: 2025, conv: 'Extraordinaria', instr: INSTR, grupos: GRUPOS, lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'f-25e-1a', n: '1a', pts: 1, min: 8, nivel: 1, bloque: 'gravitatorio', tema: 'Energía potencial gravitatoria (teoría)',
                titulo: 'Energía potencial gravitatoria',
                previos: ['Trabajo y energía potencial', 'Fuerza gravitatoria'],
                enun: 'Explica el concepto de energía potencial gravitatoria (0,5 puntos). ¿Qué energía potencial tiene una partícula de masa m a una distancia r de otra de masa M? (0,5 puntos).',
                aps: [{ l: 'a', pts: 1, t: 'Explicación y expresión.', sol: ['Es la energía que tiene una masa por estar en el campo gravitatorio de otra: el trabajo que hace el campo al llevarla desde ese punto hasta el infinito (la fuerza gravitatoria es conservativa).', r`$E_p=-\frac{GMm}{r}$, negativa y nula en el infinito.`], crit: [['Concepto', 0.5], ['Expresión', 0.5]] }],
                clave: 'Definición por el trabajo y fórmula con signo negativo.',
                trampas: ['Usar mgh (solo vale cerca de la superficie).'],
            },
            {
                id: 'f-25e-1b', n: '1b', pts: 1.5, min: 12, nivel: 2, bloque: 'gravitatorio', tema: 'Radio orbital y fuerza gravitatoria',
                titulo: 'La órbita de la Luna',
                previos: ['Tercera ley de Kepler', 'Ley de gravitación', 'Dibujo de fuerzas'],
                enun: r`La Luna tarda 28 días en dar una vuelta a la Tierra. Datos: $G=6{,}67\cdot10^{-11}$ N m²/kg²; $M_T=5{,}972\cdot10^{24}$ kg; $M_L=7{,}349\cdot10^{22}$ kg.`,
                aps: [
                    { l: '1', pts: 0.5, t: '¿A qué distancia del centro de la Tierra está?', res: [{ et: 'Distancia (m)', v: 3.894e8 }], sol: [r`$r=\left(\frac{GM_TT^2}{4\pi^2}\right)^{1/3}$ con $T=28\cdot86400=2{,}419\cdot10^6$ s → $r=3{,}89\cdot10^{8}$ m.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 1, t: '¿Cuánto vale la fuerza que se ejercen? Dibuja el sistema y la fuerza sobre la Luna.', res: [{ et: 'Fuerza (N)', v: 1.93e20 }], sol: [r`$F=G\frac{M_TM_L}{r^2}=6{,}67\cdot10^{-11}\frac{5{,}972\cdot10^{24}\cdot7{,}349\cdot10^{22}}{(3{,}89\cdot10^8)^2}=1{,}93\cdot10^{20}$ N.`, 'Dibujo: la fuerza sobre la Luna apunta hacia el centro de la Tierra (y la Luna atrae a la Tierra con la misma fuerza, sentido contrario).'], crit: [['Fuerza', 0.5], ['Dibujo', 0.5]] },
                ],
                clave: 'Kepler para r y después la ley de gravitación.',
                trampas: ['Dibujar la fuerza tangente a la órbita.'],
            },
            {
                id: 'f-25e-1c', n: '1c', pts: 1.5, min: 12, nivel: 2, bloque: 'gravitatorio', tema: 'Radio a partir de la densidad y gravedad',
                titulo: 'Radio y gravedad de la Luna',
                previos: ['Volumen de la esfera', 'Densidad = masa / volumen', 'Pasar g/cm³ a kg/m³'],
                enun: r`La densidad media de la Luna es 3,34 g/cm³. Datos: $M_L=7{,}349\cdot10^{22}$ kg; $G=6{,}67\cdot10^{-11}$ N m²/kg².`,
                aps: [
                    { l: '1', pts: 0.75, t: '¿Cuál es su radio medio?', res: [{ et: 'Radio (km)', v: 1738 }], sol: [r`$\rho=3340$ kg/m³. $\;R=\sqrt[3]{\frac{3M}{4\pi\rho}}=\sqrt[3]{\frac{3\cdot7{,}349\cdot10^{22}}{4\pi\cdot3340}}=1{,}738\cdot10^6$ m = 1738 km.`], crit: [['Resultado', 0.75]] },
                    { l: '2', pts: 0.75, t: '¿Y la gravedad en su superficie?', res: [{ et: 'g (m/s²)', v: 1.62 }], sol: [r`$g=\frac{GM}{R^2}=1{,}62$ m/s².`], crit: [['Resultado', 0.75]] },
                ],
                clave: 'Despeja el radio del volumen y cuidado con las unidades de la densidad.',
                trampas: ['Dejar la densidad en g/cm³.'],
            },
            {
                id: 'f-25e-2a', n: '2a', pts: 1, min: 8, nivel: 1, bloque: 'magnetico', tema: 'Fuerza entre corrientes paralelas',
                titulo: 'Dos cables paralelos',
                previos: [r`$F/L=\mu_0I_1I_2/(2\pi d)$`, 'Corrientes del mismo sentido se atraen'],
                enun: r`Dos cables infinitos y paralelos, separados $d=12$ cm, conducen $I_1=2$ A e $I_2=3$ A, las dos hacia arriba (figura). Dato: $\mu_0=4\pi\cdot10^{-7}$ T m/A.`,
                fig: { tipo: 'cables' },
                aps: [{ l: 'a', pts: 1, t: 'Calcula la fuerza por unidad de longitud entre ellos y dibuja su dirección y sentido.', res: [{ et: 'F/L (N/m)', v: 1e-5 }], sol: [r`$\frac FL=\frac{\mu_0I_1I_2}{2\pi d}=\frac{4\pi\cdot10^{-7}\cdot2\cdot3}{2\pi\cdot0{,}12}=10^{-5}$ N/m.`, 'Corrientes en el mismo sentido: se atraen (la fuerza sobre cada cable apunta hacia el otro).'], crit: [['Módulo', 0.5], ['Dibujo con dirección y sentido', 0.5]] }],
                clave: 'Fórmula directa; el sentido depende de si las corrientes van igual o al revés.',
                trampas: ['Decir que se repelen.'],
            },
            {
                id: 'f-25e-2b', n: '2b', pts: 1.5, min: 12, nivel: 2, bloque: 'magnetico', tema: 'Líneas de campo y punto de campo nulo',
                titulo: 'Dónde se anula el campo de los dos cables',
                previos: ['Campo de un hilo', 'Sentido del campo a cada lado del hilo'],
                enun: r`Con los dos cables anteriores ($I_1=2$ A, $I_2=3$ A, ambos hacia arriba, $d=12$ cm).`,
                fig: { tipo: 'cables' },
                aps: [
                    { l: '1', pts: 0.5, t: '¿Qué forma tienen las líneas de campo creadas por I₁?', sol: ['Circunferencias concéntricas con el cable, en planos perpendiculares a él.'], crit: [['Respuesta', 0.5]] },
                    { l: '2', pts: 1, t: '¿Hay algún punto del eje x donde se anule el campo total? Da su distancia a I₁.', res: [{ et: 'Distancia a I₁ (cm)', v: 4.8 }], sol: ['Entre los cables los campos tienen sentidos opuestos (mismas corrientes): ahí se pueden anular.', r`$\frac{\mu_0I_1}{2\pi x}=\frac{\mu_0I_2}{2\pi(d-x)}\Rightarrow x=\frac{I_1d}{I_1+I_2}=\frac{2\cdot12}{5}=4{,}8$ cm.`], crit: [['Justificación (entre los cables)', 0.5], ['Distancia', 0.5]] },
                ],
                clave: 'El campo nulo está más cerca del cable con menos corriente.',
                trampas: ['Buscar el punto fuera de los cables.'],
            },
            {
                id: 'f-25e-2c', n: '2c', pts: 1.5, min: 12, nivel: 1, bloque: 'electrico', tema: 'Fuerza eléctrica sobre electrones',
                titulo: 'Campo eléctrico sobre la corriente',
                previos: [r`$F=qE$`, 'La fuerza sobre una carga negativa va contra el campo'],
                enun: r`Se activa un campo eléctrico uniforme perpendicular a las corrientes, hacia la derecha (+x), de 150 V/m. Dato: $e=1{,}6\cdot10^{-19}$ C.`,
                aps: [
                    { l: '1', pts: 0.75, t: 'Calcula la fuerza sobre cada electrón de la corriente I₂.', res: [{ et: 'Fuerza (N)', v: 2.4e-17 }], sol: [r`$F=eE=1{,}6\cdot10^{-19}\cdot150=2{,}4\cdot10^{-17}$ N.`], crit: [['Resultado', 0.75]] },
                    { l: '2', pts: 0.75, t: 'Dibuja la fuerza con su dirección y sentido.', res: [{ et: 'Sentido', opciones: ['+x (derecha)', '−x (izquierda)', '+y', '−y'], ok: 1 }], sol: ['El electrón es negativo: la fuerza va en el eje x hacia la izquierda (contraria al campo).'], crit: [['Dibujo correcto', 0.75]] },
                ],
                clave: 'Carga negativa → fuerza contraria al campo.',
                trampas: ['Dibujarla hacia la derecha.'],
            },
            {
                id: 'f-25e-3a', n: '3a', pts: 1, min: 8, nivel: 2, bloque: 'optica', tema: 'Espejo cóncavo: imagen real',
                titulo: 'Objeto frente a un espejo cóncavo',
                previos: ['Ecuación de los espejos', 'f = R/2', 'Trazado de rayos'],
                enun: 'Frente a un espejo cóncavo de radio R = 12 cm se coloca un objeto de 4 cm de altura a 20 cm.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Calcula la posición y el tamaño de la imagen.', res: [{ et: "s' (cm)", v: -8.57 }, { et: "y' (cm)", v: -1.71 }], sol: [r`DIN: $s=-20$, $f=-6$ cm. $\frac1{s'}=\frac1f-\frac1s=-\frac16+\frac1{20}\Rightarrow s'=-8{,}57$ cm.`, r`$y'=-y\frac{s'}{s}=-4\cdot\frac{-8{,}57}{-20}=-1{,}71$ cm.`], crit: [['Posición', 0.25], ['Tamaño', 0.25]] },
                    { l: '2', pts: 0.5, t: '¿Es derecha o invertida? Justifícalo con un trazado de rayos.', res: [{ et: 'La imagen es…', opciones: ['Real, invertida y menor', 'Virtual, derecha y mayor', 'Real, derecha y menor', 'Virtual, invertida y mayor'], ok: 0 }], sol: ['Objeto más allá del centro de curvatura: imagen real, invertida y menor, entre C y F.'], crit: [['Trazado y conclusión', 0.5]] },
                ],
                clave: 'El objeto está más allá de C (12 cm): imagen real, invertida y menor.',
                trampas: ['Usar R como focal.'],
            },
            {
                id: 'f-25e-3b', n: '3b', pts: 1, min: 8, nivel: 1, bloque: 'mas', tema: 'Péndulo: ecuación y velocidad máxima',
                titulo: 'Péndulo de 87 cm',
                previos: [r`$\omega=\sqrt{g/L}$`, 'Ecuación del MAS', r`$v_{máx}=A\omega$`],
                enun: 'Un péndulo simple de 87 cm oscila con un ángulo muy pequeño. g = 9,8 m/s².',
                aps: [
                    { l: '1', pts: 0.5, t: 'Obtén la frecuencia angular y el periodo.', res: [{ et: 'ω (rad/s)', v: 3.356 }, { et: 'T (s)', v: 1.872 }], sol: [r`$\omega=\sqrt{\frac{9{,}8}{0{,}87}}=3{,}36$ rad/s; $\;T=\frac{2\pi}{\omega}=1{,}87$ s.`], crit: [['Resultados', 0.5]] },
                    { l: '2', pts: 0.25, t: 'Escribe la posición en función del tiempo si A = 2 cm y x(0) = A.', sol: [r`$x(t)=2\cos(3{,}36\,t)$ cm.`], crit: [['Ecuación', 0.25]] },
                    { l: '3', pts: 0.25, t: '¿Qué velocidad lleva al pasar por la vertical?', res: [{ et: 'Velocidad (cm/s)', v: 6.71 }], sol: [r`En la vertical es máxima: $v=A\omega=2\cdot3{,}36=6{,}7$ cm/s.`], crit: [['Resultado', 0.25]] },
                ],
                clave: 'x(0) = A → coseno sin fase.',
                trampas: ['Usar seno (daría x(0) = 0).'],
            },
            {
                id: 'f-25e-3c', n: '3c', pts: 1, min: 8, nivel: 2, bloque: 'ondas', tema: 'Tubos abiertos por los dos extremos',
                titulo: 'Instrumento de viento con tubo de PVC',
                previos: ['Tubo abierto-abierto: λ = 2L en el fundamental', r`$f=v/\lambda$`],
                enun: 'Un instrumento se fabrica con trozos de tubo abiertos por los dos extremos. Velocidad del sonido: 346 m/s.',
                aps: [
                    { l: '1', pts: 0.5, t: 'Frecuencia del fundamental de un trozo de 25 cm.', res: [{ et: 'Frecuencia (Hz)', v: 692 }], sol: [r`$\lambda=2L=0{,}5$ m; $\;f=\frac{346}{0{,}5}=692$ Hz.`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.25, t: 'Longitud del siguiente trozo para que su fundamental sea 2/3 de la anterior.', res: [{ et: 'Longitud (cm)', v: 37.5 }], sol: [r`$f'=\frac23\cdot692=461{,}3$ Hz; $\lambda'=0{,}75$ m; $L'=\frac{\lambda'}2=37{,}5$ cm.`], crit: [['Resultado', 0.25]] },
                    { l: '3', pts: 0.25, t: 'Da la longitud de onda de ambos sonidos.', res: [{ et: "λ' (m)", v: 0.75 }], sol: ['λ = 0,5 m y λ′ = 0,75 m.'], crit: [['Resultado', 0.25]] },
                ],
                clave: 'Frecuencia y longitud son inversamente proporcionales: 2/3 de frecuencia → 3/2 de longitud.',
                trampas: ['Usar λ = 4L (eso es para tubo cerrado).'],
            },
            {
                id: 'f-25e-3d', n: '3d', pts: 1, min: 8, nivel: 2, bloque: 'ondas', tema: 'Umbral en dB y distancia (semiesfera)',
                titulo: 'La sirena del barco',
                previos: ['Nivel sonoro', 'Superficie de una semiesfera 2πr²'],
                enun: r`La sirena de un barco tiene 500 W. Un detector no registra niveles por debajo de 60 dB. $I_0=10^{-12}$ W/m².`,
                aps: [
                    { l: '1', pts: 0.5, t: '¿A qué intensidad corresponden 60 dB?', res: [{ et: 'Intensidad (W/m²)', v: 1e-6 }], sol: [r`$I=I_0\cdot10^{\beta/10}=10^{-12}\cdot10^{6}=10^{-6}$ W/m².`], crit: [['Resultado', 0.5]] },
                    { l: '2', pts: 0.5, t: '¿A qué distancia empieza a detectarlo si emite uniformemente en una semiesfera?', res: [{ et: 'Distancia (m)', v: 8921 }], sol: [r`$I=\frac{P}{2\pi d^2}\Rightarrow d=\sqrt{\frac{500}{2\pi\cdot10^{-6}}}=8921$ m ≈ 8,9 km.`], crit: [['Resultado con semiesfera (con esfera: 0,4)', 0.5]] },
                ],
                clave: 'Despeja I del logaritmo y luego d de la intensidad en una semiesfera.',
                trampas: ['Usar 4πd² (pierde 0,1 puntos).'],
            },
            {
                id: 'f-25e-4a', n: '4a', pts: 1, min: 8, nivel: 1, bloque: 'cuantica', tema: 'Hipótesis de De Broglie (teoría)',
                titulo: 'La ecuación de De Broglie',
                previos: ['Dualidad onda-corpúsculo', 'Cantidad de movimiento'],
                enun: 'Escribe la ecuación de De Broglie y comenta su significado e importancia física.',
                aps: [{ l: 'a', pts: 1, t: 'Ecuación y comentario.', sol: [r`$\lambda=\frac{h}{p}=\frac{h}{mv}$.`, 'Toda partícula en movimiento lleva asociada una onda: la materia también tiene comportamiento ondulatorio (dualidad onda-corpúsculo). Solo es apreciable para partículas muy pequeñas (electrones: difracción, microscopio electrónico) y es la base de la mecánica cuántica.'], crit: [[TEORIA, 1]] }],
                clave: 'Fórmula, dualidad y un ejemplo (difracción de electrones).',
                trampas: ['No explicar por qué no se observa en objetos grandes.'],
            },
            {
                id: 'f-25e-4b', n: '4b', pts: 1, min: 8, nivel: 2, bloque: 'cuantica', tema: 'Energía cinética y λ de un electrón',
                titulo: 'Longitud de onda de un electrón',
                previos: ['Pasar km/h a m/s', 'Energía cinética', 'Ecuación de De Broglie'],
                enun: r`Se lanza un electrón a $2{,}04\cdot10^{6}$ km/h. Datos: $m_e=9{,}1\cdot10^{-31}$ kg; $h=6{,}626\cdot10^{-34}$ J s.`,
                aps: [{ l: 'a', pts: 1, t: 'Calcula su energía cinética y su longitud de onda asociada.', res: [{ et: 'Energía cinética (J)', v: 1.46e-19, tol: 0.07e-19 }, { et: 'λ (m)', v: 1.285e-9 }], sol: [r`$v=\frac{2{,}04\cdot10^6}{3{,}6}=5{,}67\cdot10^{5}$ m/s.`, r`$E_c=\frac12mv^2=1{,}46\cdot10^{-19}$ J (los criterios oficiales usan 5,556·10⁵ m/s y dan 1,4·10⁻¹⁹ J).`, r`$\lambda=\frac{h}{mv}=\frac{6{,}626\cdot10^{-34}}{9{,}1\cdot10^{-31}\cdot5{,}67\cdot10^{5}}=1{,}28\cdot10^{-9}$ m.`], crit: [['Energía cinética', 0.5], ['Longitud de onda', 0.5]] }],
                clave: 'Lo primero, la velocidad en m/s.',
                trampas: ['Operar con km/h.'],
            },
            {
                id: 'f-25e-4c', n: '4c', pts: 1, min: 8, nivel: 1, bloque: 'cuantica', tema: 'Frecuencia y energía de un fotón',
                titulo: 'Fotones de un láser de He-Ne',
                previos: [r`$c=\lambda f$`, r`$E=hf$`],
                enun: r`Un láser de He-Ne emite fotones de 632,8 nm. Datos: $c=3\cdot10^8$ m/s; $h=6{,}626\cdot10^{-34}$ J s.`,
                aps: [{ l: 'a', pts: 1, t: 'Calcula la frecuencia y la energía de cada fotón.', res: [{ et: 'Frecuencia (Hz)', v: 4.741e14 }, { et: 'Energía (J)', v: 3.141e-19 }], sol: [r`$f=\frac{c}{\lambda}=\frac{3\cdot10^8}{632{,}8\cdot10^{-9}}=4{,}74\cdot10^{14}$ Hz.`, r`$E=hf=3{,}14\cdot10^{-19}$ J (≈ 1,96 eV).`], crit: [['Frecuencia', 0.5], ['Energía', 0.5]] }],
                clave: 'Pasa nm a m y aplica dos fórmulas.',
                trampas: ['Olvidar el 10⁻⁹ de los nanómetros.'],
            },
        ],
    },
];
