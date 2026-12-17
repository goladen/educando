// ─────────────────────────────────────────────────────────────────────────────
//  🎓 PAU Aragón · tipos de ejercicio de FÍSICA y de QUÍMICA (mismo formato que
//  los de Matemáticas en categorias.js): qué piden, esquema, lo que hay que
//  saber antes y dónde se pierden puntos según los criterios de corrección.
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;

export const BLOQUES_FQ = [
    // ════════════════════════════════ FÍSICA ════════════════════════════════
    {
        id: 'gravitatorio', nombre: 'Campo gravitatorio', emoji: '🪐', color: '#4338ca', asig: ['fis'],
        que: 'Satélites y planetas en órbita circular, tercera ley de Kepler, velocidad de escape, energía mecánica en una órbita, puntos de campo nulo y gravedad en la superficie de un astro.',
        esquema: [
            r`Dibuja el astro, el radio orbital $r=R+h$ y la fuerza (siempre hacia el centro).`,
            r`Órbita circular: iguala gravitación y fuerza centrípeta $\frac{GMm}{r^2}=\frac{mv^2}{r}$ → $v=\sqrt{\frac{GM}{r}}$ y $T^2=\frac{4\pi^2}{GM}r^3$.`,
            r`Energías: $E_p=-\frac{GMm}{r}$, $E_c=\frac{GMm}{2r}$, $E_m=-\frac{GMm}{2r}$ (órbita circular).`,
            r`Escape o lanzamiento: conservación de la energía mecánica entre la superficie y el final ($v_e=\sqrt{\frac{2GM}{R}}$).`,
            'Pasa todo al SI (km → m, días → s) antes de sustituir y da el resultado con unidades.',
        ],
        previos: ['Ley de gravitación universal', 'Movimiento circular uniforme y fuerza centrípeta', 'Conservación de la energía mecánica', 'Notación científica con la calculadora'],
        trampas: [r`Usar la altura $h$ en lugar del radio orbital $r=R+h$.`, 'Olvidar el signo negativo de la energía potencial y de la energía mecánica.', 'Dar la fórmula final de la velocidad de escape sin deducirla (solo 0,2 puntos).', 'No pasar el periodo a segundos.'],
    },
    {
        id: 'electrico', nombre: 'Campo eléctrico', emoji: '⚡', color: '#ca8a04', asig: ['fis'],
        que: 'Campo y potencial creados por cargas puntuales, ley de Coulomb, trabajo para traer una carga, campo entre placas y partículas aceleradas por una diferencia de potencial.',
        esquema: [
            'Haz un dibujo con las cargas, el punto y las distancias (Pitágoras si no están en el mismo eje).',
            r`Campo de cada carga: módulo $E=K\frac{|q|}{r^2}$ y sentido (sale de las positivas, entra en las negativas).`,
            r`Suma VECTORIAL de los campos (descompón en $\hat\imath$, $\hat\jmath$). El potencial es ESCALAR: $V=\sum K\frac{q_i}{r_i}$ con su signo.`,
            r`Trabajo y energía: $W_{\text{ext}}=q\,(V_B-V_A)$; partícula acelerada: $|q|\Delta V=\frac12 mv^2$.`,
            r`Placas paralelas: $E=\frac{\Delta V}{d}$.`,
        ],
        previos: ['Vectores: componentes y suma', 'Ley de Coulomb', 'Diferencia entre campo (vector) y potencial (escalar)', 'Conservación de la energía'],
        trampas: ['Sumar los módulos de los campos como si fueran números.', 'Olvidar el signo de la carga en el potencial.', 'No pasar nC a C ni cm a m.', 'Dar el campo sin dirección ni sentido (vector).'],
    },
    {
        id: 'magnetico', nombre: 'Magnetismo e inducción', emoji: '🧲', color: '#dc2626', asig: ['fis'],
        que: 'Campo creado por un hilo, fuerza entre corrientes, fuerza de Lorentz sobre una carga y trayectoria circular, y fuerza electromotriz inducida (Faraday-Lenz).',
        esquema: [
            r`Hilo infinito: $B=\frac{\mu_0 I}{2\pi r}$, líneas circulares; sentido con la regla de la mano derecha.`,
            r`Dos corrientes: $\frac{F}{L}=\frac{\mu_0 I_1 I_2}{2\pi d}$ (mismo sentido se atraen; sentidos opuestos se repelen).`,
            r`Carga en movimiento: $\vec F=q\,\vec v\times\vec B$; si $\vec v\perp\vec B$, $F=qvB$ y la trayectoria es circular.`,
            r`Inducción: $\varepsilon=-N\frac{\Delta\Phi}{\Delta t}$ con $\Phi=B\,S\cos\varphi$. Si el campo se invierte, $\Delta B=2B$.`,
            'Haz siempre el esquema con los vectores: los criterios puntúan dirección y sentido aparte del módulo.',
        ],
        previos: ['Producto vectorial y regla de la mano derecha', 'Flujo magnético', 'Ley de Faraday-Lenz', 'Área del círculo'],
        trampas: ['Olvidar que al invertir el campo la variación es 2B, no B.', 'No dibujar la dirección y el sentido (se puntúan aparte).', 'Confundir el sentido de la fuerza sobre electrones (carga negativa).'],
    },
    {
        id: 'mas', nombre: 'Movimiento armónico y péndulo', emoji: '🕰️', color: '#0891b2', asig: ['fis'],
        que: 'Ecuación del movimiento armónico simple, fase inicial, periodo, velocidad máxima y el péndulo simple para pequeñas oscilaciones.',
        esquema: [
            r`Escribe $x(t)=A\cos(\omega t+\varphi_0)$ (o con seno) e identifica $A$, $\omega$ y $\varphi_0$.`,
            r`$\omega=2\pi f=\frac{2\pi}{T}$; velocidad máxima $v_{máx}=A\omega$ (en el centro); aceleración máxima $A\omega^2$.`,
            r`Péndulo simple: $\omega=\sqrt{\frac{g}{L}}$, $\;T=2\pi\sqrt{\frac{L}{g}}$.`,
            r`Para la fase inicial usa la condición dada ($x(0)$, $x(1)$…) y despeja con arccos o arcsen en radianes.`,
        ],
        previos: ['Funciones seno y coseno, radianes', 'Calculadora en modo RAD', 'Relación entre periodo, frecuencia y frecuencia angular'],
        trampas: ['Tener la calculadora en grados al calcular la fase.', 'Usar la longitud en cm en la fórmula del péndulo.', 'Confundir frecuencia (Hz) y frecuencia angular (rad/s).'],
    },
    {
        id: 'ondas', nombre: 'Ondas y sonido', emoji: '🌊', color: '#0d9488', asig: ['fis'],
        que: 'Ecuación de una onda, ondas estacionarias en cuerdas y tubos (armónicos), intensidad y nivel sonoro en decibelios.',
        esquema: [
            r`Onda viajera: $y(x,t)=A\sin(kx-\omega t)$ con $k=\frac{2\pi}{\lambda}$, $\omega=2\pi f$, $v=\lambda f=\frac{\omega}{k}$.`,
            r`Cuerda fija en los dos extremos o tubo abierto-abierto: $L=n\frac{\lambda}{2}$, $f_n=n\frac{v}{2L}$.`,
            r`Tubo abierto-cerrado: $L=(2n-1)\frac{\lambda}{4}$ (solo armónicos impares).`,
            r`Intensidad: $I=\frac{P}{4\pi r^2}$ (esfera; semiesfera $2\pi r^2$); nivel $\beta=10\log\frac{I}{I_0}$ dB.`,
            'Dibuja nodos y vientres cuando lo pidan: el dibujo se puntúa.',
        ],
        previos: ['Logaritmos decimales', 'Nodo y vientre', 'Superficie de la esfera', 'Velocidad, longitud de onda y frecuencia'],
        trampas: [r`Sumar decibelios: varias fuentes iguales suman INTENSIDADES ($3I$), no dB.`, 'Usar la fórmula de la cuerda en un tubo abierto-cerrado.', 'Olvidar que la semiesfera tiene 2πr².'],
    },
    {
        id: 'optica', nombre: 'Óptica', emoji: '🔍', color: '#7c3aed', asig: ['fis'],
        que: 'Refracción (ley de Snell), ángulo límite y reflexión total, espejos y lentes delgadas: posición, aumento y naturaleza de la imagen con trazado de rayos.',
        esquema: [
            r`Snell: $n_1\sin\theta_1=n_2\sin\theta_2$ con ángulos medidos respecto a la NORMAL.`,
            r`Ángulo límite (de más a menos índice): $\sin\theta_L=\frac{n_2}{n_1}$.`,
            r`Espejos (normas DIN, distancias a la izquierda negativas): $\frac1{s'}+\frac1s=\frac1f$, $f=\frac R2$, $A=-\frac{s'}{s}$.`,
            r`Lentes delgadas: $\frac1{s'}-\frac1s=\frac1{f'}$, $A=\frac{s'}{s}$.`,
            'Haz el trazado de rayos (rayo paralelo, rayo por el foco, rayo por el centro) y di si la imagen es real o virtual, derecha o invertida, mayor o menor.',
        ],
        previos: ['Normas DIN de signos', 'Trigonometría: seno y arcoseno', 'Rayos principales de espejos y lentes'],
        trampas: ['Medir el ángulo respecto a la superficie y no a la normal (si forma 37° con la superficie, incide con 53°).', 'Mezclar los signos de espejos y lentes.', 'No describir la imagen (real/virtual, derecha/invertida).'],
    },
    {
        id: 'cuantica', nombre: 'Física cuántica', emoji: '💡', color: '#db2777', asig: ['fis'],
        que: 'Efecto fotoeléctrico (trabajo de extracción, frecuencia umbral, potencial de frenado), energía de un fotón y longitud de onda de De Broglie.',
        esquema: [
            r`Fotón: $E=hf=\frac{hc}{\lambda}$.`,
            r`Fotoeléctrico: $hf=W_0+E_{c,máx}$, frecuencia umbral $f_0=\frac{W_0}{h}$, potencial de frenado $eV_0=E_{c,máx}$.`,
            r`De Broglie: $\lambda=\frac{h}{p}=\frac{h}{mv}$.`,
            'Cambia eV ↔ J con 1 eV = 1,6·10⁻¹⁹ J y km/h → m/s antes de operar.',
        ],
        previos: ['Notación científica', 'Energía cinética', 'Conversión eV ↔ J', 'Relación c = λ f'],
        trampas: ['Mezclar eV y J en la misma ecuación.', 'Olvidar pasar la velocidad a m/s.', 'Pensar que más intensidad da electrones más rápidos (depende de la frecuencia).'],
    },
    {
        id: 'nuclear', nombre: 'Física nuclear', emoji: '☢️', color: '#16a34a', asig: ['fis'],
        que: 'Ley de desintegración radiactiva, actividad, constante de desintegración, periodo de semidesintegración, número de núcleos y fisión/fusión.',
        esquema: [
            r`$N(t)=N_0e^{-\lambda t}$ y $A(t)=A_0e^{-\lambda t}$ con $A=\lambda N$.`,
            r`$T_{1/2}=\frac{\ln 2}{\lambda}$; tras $n$ periodos queda $\left(\frac12\right)^n$.`,
            r`Para despejar el tiempo o λ toma logaritmos neperianos: $\lambda=\frac{\ln(A_0/A)}{t}$.`,
            r`Para $N_0=\frac{A_0}{\lambda}$, λ tiene que estar en s⁻¹ (la actividad está en Bq = desintegraciones/s).`,
        ],
        previos: ['Exponencial y logaritmo neperiano', 'Ecuaciones diferenciales sencillas (para la demostración)', 'Unidades: Bq, MBq'],
        trampas: [r`Calcular $N_0=A_0/\lambda$ con λ en min⁻¹ o h⁻¹ (hay que pasarla a s⁻¹).`, 'Confundir periodo de semidesintegración y vida media.', 'Intercambiar fisión (centrales) y fusión (estrellas).'],
    },

    // ════════════════════════════════ QUÍMICA ════════════════════════════════
    {
        id: 'atomo', nombre: 'Átomo y tabla periódica', emoji: '⚛️', color: '#7c3aed', asig: ['qui'],
        que: 'Configuraciones electrónicas, números cuánticos, grupo y periodo, y propiedades periódicas (radio, energía de ionización, afinidad electrónica, electronegatividad).',
        esquema: [
            'Escribe la configuración con el diagrama de Moeller (1s 2s 2p 3s 3p 4s 3d 4p 5s…).',
            'Del último nivel sacas el periodo (n más alto) y el grupo (electrones de valencia).',
            r`Números cuánticos: $n\ge1$; $l=0..n-1$ (s, p, d, f); $m_l=-l..+l$; $m_s=\pm\frac12$.`,
            'Propiedades periódicas: el radio crece hacia abajo y a la izquierda; ionización, afinidad y electronegatividad crecen hacia arriba y a la derecha.',
            'Justifica siempre con la posición en la tabla (carga nuclear efectiva, número de capas).',
        ],
        previos: ['Diagrama de Moeller', 'Tabla periódica: grupos y periodos', 'Números cuánticos', 'Iones: ganar o perder electrones'],
        trampas: [r`Dar $m_l=-1$ con $l=0$ (imposible).`, 'Ordenar sin justificar (sin razonamiento no puntúa).', 'Olvidar que los cationes son más pequeños que el átomo neutro.'],
    },
    {
        id: 'enlace', nombre: 'Enlace químico', emoji: '🔗', color: '#2563eb', asig: ['qui'],
        que: 'Tipo de enlace, estructuras de Lewis, geometría, polaridad, hibridación, fuerzas intermoleculares, puntos de fusión y conductividad, ciclo de Born-Haber.',
        esquema: [
            'Metal + no metal → iónico; no metal + no metal → covalente; metal solo → metálico.',
            'Lewis: cuenta electrones de valencia, pon los enlaces y completa octetos; señala los pares libres.',
            'Geometría (pares alrededor del átomo central) → polaridad: suma vectorial de los momentos dipolares.',
            'Hibridación: 2 pares → sp, 3 → sp², 4 → sp³.',
            'Propiedades: iónicos (puntos de fusión altos, conducen fundidos o disueltos), metálicos (conducen en sólido), moleculares (bajos; puentes de hidrógeno > dipolo > London).',
        ],
        previos: ['Electronegatividad', 'Regla del octeto', 'Geometría molecular (TRPECV)', 'Fuerzas intermoleculares'],
        trampas: ['Decir que una molécula es apolar porque sus enlaces lo son (depende de la geometría).', 'Pensar que un sólido iónico conduce en estado sólido.', 'En Born-Haber, equivocarse con el signo de la segunda afinidad electrónica.'],
    },
    {
        id: 'termoquimica', nombre: 'Termoquímica y espontaneidad', emoji: '🔥', color: '#ea580c', asig: ['qui'],
        que: 'Ajustar una combustión, entalpía de reacción con entalpías de formación (Hess), calor liberado por una masa, entropía y energía libre de Gibbs.',
        esquema: [
            'Escribe y AJUSTA la reacción con los estados físicos.',
            r`$\Delta H^\circ_r=\sum n\,\Delta H^\circ_f(\text{prod})-\sum n\,\Delta H^\circ_f(\text{reac})$ (los elementos valen 0).`,
            r`Calor de una cantidad: moles × $\Delta H$ (kJ/mol). Gases: $PV=nRT$ con T en K.`,
            r`$\Delta S^\circ=\sum S^\circ(\text{prod})-\sum S^\circ(\text{reac})$; $\Delta G=\Delta H-T\Delta S$ (pasa ΔS a kJ).`,
            r`Espontáneo si $\Delta G<0$.`,
        ],
        previos: ['Ajuste de reacciones', 'Masa molar y moles', 'Ecuación de los gases ideales', 'Unidades J ↔ kJ'],
        trampas: ['No pasar ΔS de J a kJ antes de calcular ΔG.', 'Olvidar los coeficientes estequiométricos al aplicar Hess.', 'Usar la temperatura en °C.'],
    },
    {
        id: 'cinetica', nombre: 'Cinética química', emoji: '⏱️', color: '#0891b2', asig: ['qui'],
        que: 'Ecuación de velocidad, órdenes parciales y total a partir de experimentos, unidades de k, energía de activación, temperatura y catalizadores.',
        esquema: [
            r`Ecuación de velocidad: $v=k[A]^\alpha[B]^\beta$; los órdenes se obtienen experimentalmente, no de los coeficientes.`,
            r`Para un orden: divide dos experimentos en los que solo cambia una concentración → $\frac{v_1}{v_2}=\left(\frac{[A]_1}{[A]_2}\right)^\alpha$.`,
            r`Unidades de k: despeja de $v$ (mol·L⁻¹·s⁻¹) → orden 1: s⁻¹; orden 2: L·mol⁻¹·s⁻¹.`,
            r`Arrhenius $k=Ae^{-E_a/RT}$: más temperatura o menos $E_a$ → más velocidad. El catalizador baja $E_a$ y NO cambia el rendimiento.`,
        ],
        previos: ['Potencias y logaritmos', 'Concentración molar', 'Teoría de colisiones'],
        trampas: ['Sacar los órdenes de los coeficientes de la reacción.', 'Decir que el catalizador aumenta el rendimiento o desplaza el equilibrio.', 'Olvidar las unidades de k.'],
    },
    {
        id: 'equilibrio', nombre: 'Equilibrio químico', emoji: '⚖️', color: '#4f46e5', asig: ['qui'],
        que: 'Tabla de moles (inicial, cambio, equilibrio), grado de disociación, presiones parciales, Kc y Kp, cociente de reacción y principio de Le Chatelier.',
        esquema: [
            'Escribe el equilibrio ajustado y la tabla: inicial / reacciona / equilibrio (con x).',
            r`Grado de disociación $\alpha=\frac{\text{moles disociados}}{\text{moles iniciales}}$.`,
            r`$P_i=\chi_i P_T$; $K_p=K_c(RT)^{\Delta n}$ con $\Delta n$ = moles gaseosos de productos − reactivos.`,
            r`Sólidos y líquidos puros NO aparecen en K.`,
            r`Cociente $Q$: si $Q>K$ va hacia la izquierda; si $Q<K$, hacia la derecha. Le Chatelier para T, P, V y concentraciones.`,
        ],
        previos: ['Estequiometría', 'Ecuación de los gases ideales', 'Fracción molar y presión parcial'],
        trampas: [r`Incluir sólidos en $K_p$.`, r`Equivocarse en $\Delta n$ (solo gases).`, 'Razonar Le Chatelier sin decir hacia dónde se desplaza y por qué.'],
    },
    {
        id: 'solubilidad', nombre: 'Solubilidad y precipitación', emoji: '🧂', color: '#0d9488', asig: ['qui'],
        que: 'Producto de solubilidad, solubilidad molar y en g/L, comparar solubilidades, efecto del ion común y predecir si se forma precipitado.',
        esquema: [
            r`Escribe el equilibrio $A_xB_y(s)\rightleftharpoons xA^{y+}+yB^{x-}$ y pon $xs$ e $ys$ debajo.`,
            r`$K_{ps}=(xs)^x(ys)^y$ → despeja $s$ (mol/L) y multiplica por la masa molar si piden g/L.`,
            r`Precipitado: calcula las concentraciones TRAS mezclar (volúmenes sumados) y compara $Q=[A][B]^n$ con $K_{ps}$.`,
            'Ion común: la solubilidad disminuye, pero Kps no cambia (solo depende de T).',
        ],
        previos: ['Equilibrio químico', 'Raíces cuadradas y cúbicas', 'Diluciones al mezclar disoluciones'],
        trampas: ['Comparar solubilidades mirando solo Kps cuando las sales tienen distinta estequiometría.', 'No recalcular las concentraciones después de mezclar.', 'Decir que el ion común cambia Kps.'],
    },
    {
        id: 'acidobase', nombre: 'Ácidos y bases', emoji: '🧪', color: '#db2777', asig: ['qui'],
        que: 'pH de ácidos y bases fuertes y débiles, Ka y Kb, grado de disociación, mezclas y neutralizaciones.',
        esquema: [
            r`Fuerte: se disocia del todo, $[H_3O^+]=C$. Débil: tabla de equilibrio con x y $K_a=\frac{x^2}{C_0-x}$.`,
            r`Si $K_a$ es muy pequeña y C no es muy diluida, desprecia x en el denominador (y dilo).`,
            r`$pH=-\log[H_3O^+]$, $pOH=-\log[OH^-]$, $pH+pOH=14$, $K_aK_b=10^{-14}$.`,
            r`Neutralización: moles de ácido y de base, el que sobra decide el pH; divide entre el volumen TOTAL.`,
            r`$\alpha=\frac{x}{C_0}$ (puedes darlo en %).`,
        ],
        previos: ['Logaritmos decimales', 'Molaridad, % en masa y densidad', 'Equilibrio químico'],
        trampas: ['Despreciar x sin justificarlo (−0,1 puntos).', 'Olvidar sumar los volúmenes al mezclar.', 'Tratar un ácido débil como fuerte.'],
    },
    {
        id: 'redox', nombre: 'Redox y electroquímica', emoji: '🔋', color: '#c2410c', asig: ['qui'],
        que: 'Números de oxidación, ajuste ion-electrón, oxidante y reductor, estequiometría redox, pilas (ánodo, cátodo, potencial, puente salino) y espontaneidad.',
        esquema: [
            'Asigna números de oxidación: si alguno cambia, es redox.',
            'Ion-electrón: semirreacciones, ajusta O con H₂O, H con H⁺ y la carga con e⁻; iguala electrones y suma.',
            'Pasa a la ecuación molecular añadiendo los iones espectadores.',
            'Oxidante = se reduce (gana e⁻); reductor = se oxida (pierde e⁻).',
            r`Pilas: $E^\circ=E^\circ_{cátodo}-E^\circ_{ánodo}>0$; ánodo = oxidación (−), cátodo = reducción (+); espontánea si $\Delta G=-nFE<0$.`,
        ],
        previos: ['Números de oxidación', 'Ajuste de reacciones', 'Estequiometría con disoluciones', 'Potenciales estándar de reducción'],
        trampas: ['Multiplicar el potencial por los coeficientes (no se multiplica).', 'Llamar oxidante a la especie que se oxida.', 'No dar la ecuación molecular cuando la piden.'],
    },
];
