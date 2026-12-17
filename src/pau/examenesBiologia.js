// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · BIOLOGÍA · Ordinaria 2026 y Modelo orientativo 2027
//  (Universidad de Zaragoza). Enunciados y figuras de los exámenes oficiales
//  (recortadas en public/pau/bio/); respuestas y criterios del documento
//  oficial en 2026. El modelo no trae criterios: soluciones y reparto de Pikt.
// ─────────────────────────────────────────────────────────────────────────────
const r = String.raw;
const img = (nombre, ancho, pie) => ({ tipo: 'img', src: `/pau/bio/${nombre}.webp`, ancho, pie });

const INSTR = 'Cinco preguntas de 2 puntos. En las dos primeras hay que responder todos los apartados; en la 3, la 4 y la 5 se responde solo una de las dos opciones (A o B).';
const NOTA_PIKT = 'Solución y reparto de puntos de Pikt (el modelo orientativo no publica criterios específicos).';

export const EXAMENES_BIO = [
    // ═══════════════════════════ 2026 ORDINARIA ═══════════════════════════
    {
        id: 'bio-2026-ord', asig: 'bio', anio: 2026, conv: 'Ordinaria', instr: INSTR,
        grupos: [['1'], ['2'], ['3A', '3B'], ['4A', '4B'], ['5A', '5B']],
        lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'bio-26o-1', n: '1', pts: 2, min: 16, nivel: 2, bloque: 'bio_genetica', tambien: ['bio_moleculas', 'bio_biotec'], tema: 'Traducción, enlace peptídico y CRISPR',
                titulo: 'La síntesis de proteínas',
                previos: ['Elementos de la traducción: ARNm, ARNt, anticodón, ribosoma', 'Complementariedad de bases y extremos 5′/3′', 'Enlace peptídico', 'Ribosomas 70S y 80S', 'CRISPR-Cas9'],
                enun: 'En relación con la figura adjunta, responda a las siguientes cuestiones.',
                fig: img('ord-1-traduccion', 400),
                aps: [
                    {
                        l: 'a', pts: 0.7, t: '¿Qué proceso biológico representa? Identifique los elementos señalados con los números del 1 al 6.',
                        res: [{ et: 'Proceso', opciones: ['Replicación', 'Transcripción', 'Traducción'], ok: 2 }],
                        sol: ['La imagen representa la traducción de las proteínas.', '1: ARN de transferencia (ARNt) o aminoacil-ARNt. 2: anticodón del ARNt. 3: ribosoma. 4: ARN mensajero (ARNm). 5: codón. 6: proteína, péptido o dipéptido (aminoácidos).'],
                        crit: [['Proceso: traducción', 0.1], ['Los seis elementos identificados (0,1 cada uno)', 0.6]],
                    },
                    {
                        l: 'b', pts: 0.3, t: 'Respecto al elemento 1, indique la composición y la función que desempeña en este proceso. ¿En qué dirección trabaja?',
                        sol: ['Composición: cadena de ARN monocatenario de unos 70-90 ribonucleótidos, con regiones complementarias que se pliegan formando dobles hélices internas.', 'Función: transporta aminoácidos específicos hasta el ribosoma; reconoce un codón del ARNm mediante su anticodón y coloca el aminoácido correspondiente en la cadena en crecimiento.', r`Dirección: el ARNm se lee en sentido $5'\to3'$ (el anticodón se aparea de forma antiparalela, $3'\to5'$, con el codón). La proteína crece del extremo N-terminal al C-terminal.`],
                        crit: [['Composición', 0.1], ['Función', 0.1], ["Dirección 5′ → 3′ sobre el ARNm", 0.1]],
                    },
                    {
                        l: 'c', pts: 0.2, t: 'Indique el tipo de enlace que caracteriza a la molécula 6 y escriba la reacción de formación de este enlace.',
                        res: [{ et: 'Tipo de enlace', opciones: ['Glucosídico', 'Peptídico', 'Éster', 'Fosfodiéster'], ok: 1 }],
                        sol: ['Enlace peptídico, entre el grupo carboxilo de un aminoácido y el grupo amino del siguiente, con liberación de una molécula de agua:', r`$R_1\text{–}CH(NH_2)\text{–}COOH + R_2\text{–}CH(NH_2)\text{–}COOH \longrightarrow R_1\text{–}CH(NH_2)\text{–}CO\text{–}NH\text{–}CH(R_2)\text{–}COOH + H_2O$`],
                        crit: [['Enlace peptídico', 0.1], ['Reacción con salida de agua', 0.1]],
                    },
                    {
                        l: 'd', pts: 0.2, t: r`A partir de la secuencia del elemento 4: $5'$-UGC ACA AUG GUC UAA GUG UAG-$3'$, escriba la cadena de la que procede.`,
                        sol: [r`Cadena molde de ADN (complementaria): $3'$-ACG TGT TAC CAG ATT CAC ATC-$5'$.`, r`O bien la cadena codificante: $5'$-TGC ACA ATG GTC TAA GTG TAG-$3'$. Vale cualquiera de las dos, indicando siempre los extremos.`],
                        crit: [['Secuencia correcta (con T en lugar de U) e indicando los extremos 5′ y 3′', 0.2]],
                    },
                    {
                        l: 'e', pts: 0.1, t: 'El proceso representado es esencial para el metabolismo celular: ¿es anabólico o catabólico? Justifique su respuesta.',
                        res: [{ et: 'Tipo de proceso', opciones: ['Anabólico', 'Catabólico'], ok: 0 }],
                        sol: ['Anabólico: se sintetizan moléculas complejas (proteínas) a partir de unidades más simples (aminoácidos).'],
                        crit: [['Anabólico, justificado', 0.1]],
                    },
                    {
                        l: 'f', pts: 0.2, t: 'Algunas toxinas inhiben la estructura 3 solo en el citoplasma de las células eucariotas, y no en procariotas, mitocondrias o cloroplastos. ¿A qué puede deberse? Razone su respuesta.',
                        sol: ['Los ribosomas de las procariotas, de las mitocondrias y de los cloroplastos son distintos de los del citoplasma eucariota: 70S frente a 80S.'],
                        crit: [['Ribosomas distintos: 70S frente a 80S', 0.2]],
                    },
                    {
                        l: 'g', pts: 0.3, t: 'Una mutación puntual puede alterar la función de la molécula que codifica y causar enfermedades. La técnica CRISPR-Cas9 permite corregir mutaciones específicas. ¿En qué consiste?',
                        sol: ['Es una herramienta de edición genética basada en un mecanismo natural de defensa de las bacterias: funciona como unas «tijeras moleculares» que modifican con precisión el ADN de un organismo.', 'Un ARN guía reconoce la secuencia que se quiere editar y la nucleasa Cas9 corta el ADN en ese punto; al repararse el corte se puede corregir o sustituir la secuencia.'],
                        crit: [['Herramienta de edición genética de origen bacteriano', 0.15], ['Corta («tijera molecular») y modifica con precisión el ADN', 0.15]],
                    },
                ],
                clave: 'Identifica primero el proceso: si hay ribosoma, ARNt y una cadena de aminoácidos, es traducción. Siete apartados cortos: no te extiendas en los que valen 0,1-0,2.',
                trampas: ['No indicar los extremos 5′ y 3′ en la secuencia.', 'Poner U en la cadena de ADN.', 'Confundir codón (ARNm) y anticodón (ARNt).'],
            },
            {
                id: 'bio-26o-2', n: '2', pts: 2, min: 16, nivel: 2, bloque: 'bio_metabolismo', tambien: ['bio_biotec'], tema: 'Respiración y glucólisis en matraces · fermentación · OMG',
                titulo: 'Tres matraces con glucosa',
                previos: ['Localización de la glucólisis (citoplasma), el ciclo de Krebs y la cadena respiratoria (mitocondria)', 'El O₂ como aceptor final de electrones', 'Rendimiento en ATP de la respiración y de la glucólisis', 'Fermentación alcohólica', 'OMG frente a transgénico'],
                enun: 'En un experimento se utilizan tres matraces con diferentes componentes celulares. Todos están en medio isoosmótico, con pH óptimo, y se les añade glucosa. Se mide el consumo de oxígeno y la glucosa residual.\n\nMatraz CitOrg: citoplasma ✓, mitocondrias ✓, resto de orgánulos ✓.\nMatraz Mit: citoplasma ✗, mitocondrias ✓, resto de orgánulos ✗.\nMatraz Cit: citoplasma ✓, mitocondrias ✗, resto de orgánulos ✓.',
                aps: [
                    {
                        l: 'a', pts: 0.6, t: 'En el matraz CitOrg disminuye el O₂ y desaparece la glucosa; en el matraz Mit el O₂ y la glucosa no cambian. ¿A qué puede deberse? Explique qué rutas metabólicas se han producido (o no) en cada caso.',
                        sol: ['CitOrg tiene la maquinaria de la glucólisis (citoplasma) y la de la respiración (mitocondrias): la glucosa se transforma en piruvato, que entra en la mitocondria y pasa por el ciclo de Krebs y la cadena respiratoria. Por eso se gasta la glucosa y se consume O₂ como aceptor final de electrones: respiración celular completa.', 'Mit solo tiene mitocondrias: no puede hacer la glucólisis, que ocurre exclusivamente en el citoplasma. La glucosa no se altera y, sin piruvato, no hay sustratos para el ciclo de Krebs ni la cadena respiratoria: no se consume O₂.'],
                        crit: [['CitOrg: glucólisis + Krebs + cadena respiratoria; O₂ como aceptor final', 0.3], ['Mit: sin citoplasma no hay glucólisis ni sustrato para la mitocondria', 0.3]],
                    },
                    {
                        l: 'b', pts: 0.3, t: 'En el matraz Cit la glucosa ha desaparecido. ¿Cómo habrá evolucionado la concentración de oxígeno? Razone su hipótesis.',
                        res: [{ et: 'Oxígeno en el matraz Cit', opciones: ['Disminuye', 'Se mantiene constante', 'Aumenta'], ok: 1 }],
                        sol: ['El matraz solo tiene citoplasma: la glucosa se degrada por glucólisis anaerobia, que no necesita oxígeno. Sin mitocondrias no hay cadena respiratoria, así que el O₂ permanece constante.'],
                        crit: [['Glucólisis anaerobia en el citoplasma', 0.15], ['El O₂ se mantiene: no hay cadena respiratoria', 0.15]],
                    },
                    {
                        l: 'c', pts: 0.4, t: 'Ordene los matraces CitOrg, Mit y Cit de mayor a menor cantidad de ATP al final del proceso. Justifique su respuesta.',
                        res: [{ et: 'Orden', opciones: ['CitOrg > Cit > Mit', 'Cit > CitOrg > Mit', 'Mit > CitOrg > Cit', 'CitOrg > Mit > Cit'], ok: 0 }],
                        sol: ['CitOrg > Cit > Mit.', 'CitOrg: respiración aerobia completa, unos 30-32 ATP por glucosa.', 'Cit: solo glucólisis (anaerobia), 2 ATP netos por glucosa, con lactato o etanol como producto final.', 'Mit: no hay glucólisis, no se metaboliza la glucosa: 0 ATP neto.'],
                        crit: [['Orden correcto', 0.1], ['Justificación con el rendimiento de cada matraz', 0.3]],
                    },
                    {
                        l: 'd', pts: 0.3, t: 'Para producir etanol en un proceso industrial con microorganismos: ¿qué ruta metabólica se usa, en qué condiciones y qué microorganismos son los más empleados?',
                        sol: ['Fermentación alcohólica o etanólica.', 'En anaerobiosis (ausencia de oxígeno).', 'Levaduras como Saccharomyces cerevisiae (también algunas bacterias, como Zymomonas mobilis). Basta con citar uno.'],
                        crit: [['Fermentación alcohólica', 0.1], ['Anaerobiosis', 0.1], ['Microorganismo (levaduras)', 0.1]],
                    },
                    {
                        l: 'e', pts: 0.4, t: 'Si a los microorganismos se les introdujera un gen exógeno para producir una proteína fluorescente, ¿serían organismos modificados genéticamente? ¿Y transgénicos? Justifique su respuesta.',
                        sol: ['Sí son OMG: su genoma se ha modificado de forma artificial mediante manipulación genética dirigida.', 'Serían transgénicos si el gen exógeno procede de otra especie u otro organismo.'],
                        crit: [['OMG: sí, genoma modificado artificialmente', 0.2], ['Transgénico: sí, si el gen procede de otra especie', 0.2]],
                    },
                ],
                clave: 'Para cada matraz pregúntate: ¿puede hacer la glucólisis (necesita citoplasma)? ¿Puede respirar (necesita mitocondrias)? Con esas dos respuestas salen la glucosa, el oxígeno y el ATP.',
                trampas: ['Decir que las mitocondrias aisladas consumen glucosa.', 'Olvidar que el O₂ solo se consume en la cadena respiratoria.', 'Decir que todo OMG es transgénico.'],
            },
            {
                id: 'bio-26o-3A', n: '3A', pts: 2, min: 16, nivel: 2, bloque: 'bio_inmuno', tema: 'Anticuerpos, opsonización y fagocitosis',
                titulo: 'Un macrófago y una bacteria marcada',
                previos: ['Anticuerpo, antígeno y epítopo', 'Inmunidad innata/adquirida, activa/pasiva, natural/artificial', 'Opsonización y fagocitosis', 'Inmunodeficiencia y autoinmunidad'],
                enun: 'La imagen ilustra un componente clave del sistema inmunitario en la defensa frente a la invasión de microorganismos patógenos.',
                fig: img('ord-3a-anticuerpos', 320),
                aps: [
                    {
                        l: 'a', pts: 0.8, t: 'Identifique los números del 1 al 4. ¿Qué tipo de inmunidad representa la figura? Justifique su respuesta.',
                        sol: ['1: fagocito o macrófago. 2: bacteria (patógeno). 3: anticuerpo (inmunoglobulina IgG). 4: epítopo o determinante antigénico (antígeno).', 'Inmunidad adquirida, adaptativa o específica: se responde al patógeno con anticuerpos específicos que lo reconocen.', 'Se acepta cualquier tipo compatible y justificado: activa (si los anticuerpos los fabrica el propio organismo, natural tras una infección o artificial tras una vacuna; genera memoria) o pasiva (anticuerpos que vienen de fuera: natural por placenta o leche materna, artificial con un suero; es temporal).'],
                        crit: [['Los cuatro elementos (0,1 cada uno)', 0.4], ['Tipo de inmunidad justificado', 0.4]],
                    },
                    {
                        l: 'b', pts: 0.2, t: '¿Qué célula es responsable de producir la molécula 3?',
                        res: [{ et: 'Célula', opciones: ['Macrófagos', 'Linfocitos B (células plasmáticas)', 'Linfocitos T citotóxicos', 'Neutrófilos'], ok: 1 }],
                        sol: ['Los linfocitos B, diferenciados en células plasmáticas.'],
                        crit: [['Linfocitos B o células plasmáticas', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.4, t: '¿Qué proceso está ocurriendo entre las estructuras 2 y 3? ¿Qué papel tiene la estructura 1?',
                        sol: ['Opsonización: la bacteria está recubierta de anticuerpos IgG que actúan como opsoninas y la marcan para que la reconozcan los macrófagos o neutrófilos (también vale «reacción antígeno-anticuerpo»).', 'El macrófago (1) fagocita la bacteria: la reconoce, emite pseudópodos y la encierra en un fagosoma, que se fusiona con lisosomas formando un fagolisosoma donde la bacteria se digiere.'],
                        crit: [['Opsonización (o unión antígeno-anticuerpo)', 0.2], ['Fagocitosis por el macrófago', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.6, t: '¿Qué consecuencias tendría un déficit en la molécula 3? ¿Y si dicha molécula reconociera lo propio como extraño? Justifique su respuesta.',
                        sol: ['Sin suficientes anticuerpos el sistema inmunitario quedaría gravemente comprometido y no podría hacer frente a las infecciones: sería una inmunodeficiencia.', 'Si reconociera lo propio como extraño atacaría a las propias células, tejidos u órganos: sería autoinmunidad.'],
                        crit: [['Déficit → inmunodeficiencia', 0.3], ['Lo propio como extraño → autoinmunidad', 0.3]],
                    },
                ],
                clave: 'La «Y» con brazos es un anticuerpo; la célula grande con pseudópodos, un fagocito. El tipo de inmunidad se acepta si lo justificas bien.',
                trampas: ['Confundir antígeno (4, en la bacteria) y anticuerpo (3).', 'Dar el tipo de inmunidad sin justificarlo.'],
            },
            {
                id: 'bio-26o-3B', n: '3B', pts: 2, min: 16, nivel: 1, bloque: 'bio_inmuno', tambien: ['bio_moleculas'], tema: 'Vacuna frente a suero · IgM e IgG',
                titulo: 'La vacuna de Pasteur contra la rabia',
                previos: ['Inmunidad activa/pasiva y natural/artificial', 'Memoria inmunológica y respuesta secundaria', 'IgM e IgG', 'Los anticuerpos son proteínas'],
                enun: 'En 1885, Louis Pasteur administró por primera vez una vacuna experimental contra la rabia a un joven mordido por un perro rabioso que aún no había desarrollado la enfermedad (el virus estaba latente). La vacuna se elaboró con virus de la rabia obtenido de tejido nervioso de conejos infectados y atenuado mediante secado. Gracias a este tratamiento, sobrevivió.',
                aps: [
                    {
                        l: 'a', pts: 0.4, t: 'Indique el tipo de inmunidad que desarrolló el joven tras recibir la vacuna. Justifique su respuesta.',
                        res: [{ et: 'Tipo de inmunidad', opciones: ['Activa natural', 'Activa artificial', 'Pasiva natural', 'Pasiva artificial'], ok: 1 }],
                        sol: ['Inmunidad activa artificial: la vacuna introduce el antígeno del virus y desencadena una respuesta adaptativa que genera linfocitos B y T de memoria específicos contra la rabia, con protección a largo plazo.'],
                        crit: [['Activa artificial', 0.2], ['Justificación (antígeno → respuesta propia y memoria)', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.6, t: 'Si en vez de la vacuna hubiera recibido un suero con anticuerpos específicos, ¿qué tipo de inmunidad habría desarrollado? ¿Qué limitación principal tendría frente a la vacunación?',
                        res: [{ et: 'Tipo de inmunidad con suero', opciones: ['Activa artificial', 'Pasiva artificial', 'Pasiva natural'], ok: 1 }],
                        sol: ['Inmunidad pasiva artificial: se administran anticuerpos ya formados fuera.', 'Limitación: la protección es temporal y no genera memoria. Con la vacuna, un nuevo contacto con el virus desencadena una respuesta secundaria más rápida e intensa; con el suero, no.'],
                        crit: [['Pasiva artificial', 0.2], ['Protección temporal y sin memoria (justificada con la respuesta secundaria)', 0.4]],
                    },
                    {
                        l: 'c', pts: 0.6, t: 'Ante una primera exposición al antígeno, ¿qué inmunoglobulina aparece en mayor cantidad en los primeros días? ¿Y ante una segunda exposición?',
                        res: [{ et: 'Primera exposición', opciones: ['IgA', 'IgE', 'IgG', 'IgM'], ok: 3 }, { et: 'Segunda exposición', opciones: ['IgA', 'IgE', 'IgG', 'IgM'], ok: 2 }],
                        sol: ['Primera exposición: IgM, el primer anticuerpo que aparece en la respuesta primaria.', 'Segunda exposición: IgG, en niveles más altos y sostenidos, porque la respuesta secundaria es más rápida y eficaz.'],
                        crit: [['IgM en la primera exposición', 0.3], ['IgG en la segunda', 0.3]],
                    },
                    {
                        l: 'd', pts: 0.4, t: 'Si los anticuerpos se trataran con una proteasa, ¿qué ocurriría? ¿Y con una lipasa? Indique qué biomoléculas se liberarían en cada caso.',
                        sol: ['Proteasa: los anticuerpos son proteínas, así que se hidrolizarían y perderían su función; se liberarían aminoácidos o péptidos.', 'Lipasa: no pasaría nada, porque los anticuerpos no son lípidos.'],
                        crit: [['Proteasa: pierden la función, se liberan aminoácidos o péptidos', 0.2], ['Lipasa: no les afecta', 0.2]],
                    },
                ],
                clave: 'La pregunta clave en inmunología: ¿quién fabrica los anticuerpos? Si los fabrica el propio cuerpo, es activa (con memoria); si llegan hechos, es pasiva (temporal).',
                trampas: ['Decir que el suero genera memoria.', 'Confundir el orden IgM → IgG.'],
            },
            {
                id: 'bio-26o-4A', n: '4A', pts: 2, min: 16, nivel: 2, bloque: 'bio_moleculas', tema: 'Actividad enzimática y pH',
                titulo: 'Dos enzimas frente al pH',
                previos: ['pH óptimo y desnaturalización', 'Centro activo', 'Energía de activación', 'Factores que afectan a la actividad enzimática: pH, temperatura, cofactores, sustrato, inhibidores'],
                enun: 'El esquema muestra el efecto del pH sobre la actividad de dos enzimas, A (línea roja) y B (línea azul).',
                fig: img('ord-4a-ph', 360),
                aps: [
                    {
                        l: 'a', pts: 0.6, t: 'Describa razonadamente el comportamiento de las dos enzimas.',
                        res: [{ et: 'pH óptimo aproximado de la enzima A', v: 7.7, tol: 0.35 }],
                        sol: ['Enzima A: su actividad aumenta a medida que el pH se acerca al óptimo (≈ 7,5-8), porque el centro activo adquiere la conformación adecuada para unirse al sustrato. Por encima, la actividad cae bruscamente por la alteración del centro activo o la desnaturalización.', 'Enzima B: mantiene una actividad alta y estable entre pH 4 y 9: su centro activo y su estructura toleran ese intervalo.'],
                        crit: [['Enzima A: pH óptimo y caída por alteración/desnaturalización', 0.3], ['Enzima B: actividad estable entre pH 4 y 9', 0.3]],
                    },
                    {
                        l: 'b', pts: 0.4, t: '¿Qué producto se formará en mayor cantidad a pH 5, el de A o el de B? ¿Y a pH 8? Razone su respuesta.',
                        res: [{ et: 'A pH 5', opciones: ['Producto de A', 'Producto de B'], ok: 1 }, { et: 'A pH 8', opciones: ['Producto de A', 'Producto de B'], ok: 0 }],
                        sol: ['A pH 5 la enzima B tiene más actividad: se forma más producto de B.', 'A pH 8 la actividad de A es mayor: predomina el producto de A.'],
                        crit: [['pH 5: producto de B', 0.2], ['pH 8: producto de A', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.6, t: 'Explique la relación entre el pH y la energía de activación de la reacción catalizada por cada enzima. ¿Cómo afecta la variación de la energía de activación a la velocidad de formación del producto?',
                        sol: ['Las enzimas son catalizadores: disminuyen la energía de activación. A su pH óptimo el centro activo se acopla perfectamente al sustrato y estabiliza mejor el estado de transición, por lo que la energía de activación es mínima.', 'La velocidad depende inversamente de la energía de activación: energía baja → reacción rápida → mucho producto; energía alta → reacción lenta → poco producto.'],
                        crit: [['A pH óptimo, menor energía de activación', 0.3], ['Relación inversa energía de activación – velocidad', 0.3]],
                    },
                    {
                        l: 'd', pts: 0.4, t: 'Suponga que la enzima B dejara de producir su producto. Proponga tres posibles causas y justifíquelas.',
                        sol: ['Cualquiera de estas, justificada: cambio de pH fuera de su intervalo (altera las cargas del centro activo); temperatura extrema que la desnaturaliza; temperatura baja que reduce los choques enzima-sustrato; falta de cofactores necesarios; concentración de sustrato muy baja; presencia de inhibidores o venenos que bloquean el centro activo.'],
                        crit: [['Tres causas justificadas', 0.4]],
                    },
                ],
                clave: 'Lee la gráfica antes de escribir: A tiene un pico estrecho (≈ 7,7) y B es casi plana entre 4 y 9. Todo lo demás se deduce de esas dos formas.',
                trampas: ['Decir que la enzima aporta energía a la reacción (lo que hace es rebajar la energía de activación).', 'Dar causas sin justificar.'],
            },
            {
                id: 'bio-26o-4B', n: '4B', pts: 2, min: 16, nivel: 2, bloque: 'bio_moleculas', tambien: ['bio_celula'], tema: 'Fosfolípidos y membrana',
                titulo: 'Una molécula anfipática',
                previos: ['Glicerofosfolípidos: glicerol, ácidos grasos, fosfato y alcohol', 'Enlaces éster y fosfoéster', 'Bicapa lipídica', 'Ácidos grasos saturados e insaturados y punto de fusión'],
                enun: 'A partir de la imagen, conteste las siguientes cuestiones.',
                fig: img('ord-4b-fosfolipido', 140),
                aps: [
                    {
                        l: 'a', pts: 0.5, t: 'Indique de qué biomolécula se trata y la naturaleza química de los componentes 1 y 2.',
                        res: [{ et: 'Biomolécula', opciones: ['Triglicérido', 'Fosfolípido', 'Esteroide', 'Glucolípido'], ok: 1 }],
                        sol: ['Fosfolípido (también se acepta fosfoesfingolípido, corrigiendo el resto según esa respuesta).', '1: cabeza polar o hidrófila: glicerol unido a un grupo fosfato, que a su vez se une a un alcohol polar (colina, serina…); en el ácido fosfatídico el fosfato queda libre.', '2: colas apolares o hidrófobas: cadenas hidrocarbonadas de ácidos grasos unidas al glicerol.'],
                        crit: [['Fosfolípido', 0.1], ['1: cabeza polar (glicerol + fosfato + alcohol)', 0.2], ['2: colas apolares de ácidos grasos', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.6, t: 'Si se hidroliza el compuesto de la imagen, ¿qué tipo de enlaces se rompen?',
                        sol: ['Enlaces éster: unen los ácidos grasos a los carbonos 1 y 2 del glicerol (carboxilo del ácido + hidroxilo del glicerol).', 'Enlace fosfodiéster (dos enlaces fosfoéster): uno entre el fosfato y el carbono 3 del glicerol y otro entre el fosfato y el alcohol. Si se interpreta como ácido fosfatídico, solo hay un fosfoéster.'],
                        crit: [['Enlaces éster de los ácidos grasos', 0.3], ['Enlace(s) fosfoéster del fosfato', 0.3]],
                    },
                    {
                        l: 'c', pts: 0.4, t: '¿De qué estructura celular forma parte? Explique, según su naturaleza química, cómo se orienta en ella.',
                        sol: ['Forma parte de la membrana plasmática y de las membranas internas (mitocondrias, retículo…).', 'Forma una bicapa: las cabezas hidrófilas miran al medio acuoso (exterior e interior) y las colas hidrófobas quedan enfrentadas en el interior, lejos del agua. Así se forma una barrera semipermeable. (Vale un dibujo.)'],
                        crit: [['Membranas celulares', 0.2], ['Orientación en la bicapa', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.5, t: 'La molécula, líquida a temperatura ambiente, se vuelve sólida al bajar la temperatura. Desde el punto de vista de su estructura química, proponga una posible razón.',
                        sol: ['Al bajar la temperatura las moléculas se mueven menos y se ordenan de forma más rígida.', 'Los ácidos grasos saturados (sin dobles enlaces) son rectos, se empaquetan mucho con fuerzas de Van der Waals y tienen un punto de fusión alto. Los insaturados tienen codos por los dobles enlaces, se empaquetan peor y tienen un punto de fusión bajo.', 'Que sea líquida a temperatura ambiente indica ácidos grasos insaturados; al enfriar lo suficiente, también se ordenan y solidifican (basta con razonar uno de los dos tipos).'],
                        crit: [['Relación temperatura – movimiento y empaquetamiento', 0.2], ['Papel de los dobles enlaces (saturados / insaturados) en el punto de fusión', 0.3]],
                    },
                ],
                clave: 'Una cabeza redonda y dos colas = fosfolípido. Todo sale de su doble naturaleza: cabeza polar, colas apolares.',
                trampas: ['Decir que el enlace de los ácidos grasos es «peptídico» o «glucosídico».', 'No relacionar los dobles enlaces con el punto de fusión.'],
            },
            {
                id: 'bio-26o-5A', n: '5A', pts: 2, min: 16, nivel: 2, bloque: 'bio_celula', tema: 'Sistema de endomembranas: secreción, endocitosis y lisosomas',
                titulo: 'La ruta de secreción',
                previos: ['Núcleo, RER, ribosomas, aparato de Golgi, vesículas y lisosomas', 'Exocitosis y endocitosis', 'Lisosomas primarios y secundarios'],
                enun: 'En 2025 se descubrió en las células humanas un nuevo orgánulo, el hemifusoma, que interviene en el proceso observado en la imagen.',
                fig: img('ord-5a-secrecion', 480),
                aps: [
                    {
                        l: 'a', pts: 0.6, t: 'Identifique los números del 1 al 6.',
                        sol: ['1: núcleo. 2: retículo endoplasmático rugoso (RER). 3: ribosoma. 4: aparato de Golgi (dictiosoma). 5: vesícula secretora. 6: lisosoma primario.'],
                        crit: [['Los seis elementos (0,1 cada uno)', 0.6]],
                    },
                    {
                        l: 'b', pts: 0.5, t: 'Explique qué función desempeña la estructura 4 y cómo se relaciona con el resto de estructuras.',
                        sol: ['El aparato de Golgi es el «centro logístico»: recibe proteínas del RER (sintetizadas por los ribosomas según las instrucciones del núcleo) y lípidos del REL, los modifica (glucosilación, fosforilación, sulfatación, maduración), los clasifica, empaqueta y distribuye en vesículas por su cara trans: hacia la membrana plasmática, al exterior o para formar lisosomas primarios.', 'Relación: el RE es su proveedor directo; del Golgi salen las vesículas secretoras y los lisosomas.'],
                        crit: [['Alguna función del Golgi', 0.25], ['Relación con RE, vesículas y lisosomas', 0.25]],
                    },
                    {
                        l: 'c', pts: 0.5, t: '¿Qué procesos representan las letras de la A a la E?',
                        sol: ['A: síntesis de proteínas (traducción) y entrada al RE. B: transporte de vesículas y fusión con la cara cis del Golgi. C: exocitosis. D: endocitosis. E: formación de un lisosoma secundario por fusión (digestión intracelular).'],
                        crit: [['Los cinco procesos (0,1 cada uno)', 0.5]],
                    },
                    {
                        l: 'd', pts: 0.4, t: 'Explique la relación entre los procesos C y D en el mantenimiento de la superficie celular. ¿Cómo se vería afectado el tamaño celular si se bloqueara solo el proceso C?',
                        res: [{ et: 'Tamaño celular', opciones: ['Aumentaría', 'Se reduciría', 'No cambiaría'], ok: 1 }],
                        sol: ['La membrana es dinámica: la exocitosis aporta membrana (vesículas que se fusionan) y la endocitosis la retira; ambas se equilibran.', 'Si se bloquea solo la exocitosis, la endocitosis sigue retirando membrana sin reposición: pérdida neta de membrana y reducción del tamaño celular.'],
                        crit: [['Equilibrio exocitosis – endocitosis', 0.2], ['Se reduciría el tamaño, justificado', 0.2]],
                    },
                ],
                clave: 'Sigue las flechas desde el núcleo: RER → Golgi → vesículas → membrana o lisosoma. Cada letra es un paso de esa ruta.',
                trampas: ['Confundir exocitosis (C, sale) y endocitosis (D, entra).', 'Confundir lisosoma primario y secundario.'],
            },
            {
                id: 'bio-26o-5B', n: '5B', pts: 2, min: 16, nivel: 2, bloque: 'bio_celula', tema: 'Centrosoma, centriolos y huso mitótico',
                titulo: 'El centro organizador de microtúbulos',
                previos: ['Centrosoma y centriolos (9 tripletes)', 'Microtúbulos y tubulina α/β', 'Cilios y flagelos', 'Huso acromático y reparto de cromosomas'],
                enun: 'Esta figura representa cierta estructura celular.',
                fig: img('ord-5b-centrosoma', 280),
                aps: [
                    {
                        l: 'a', pts: 0.4, t: 'Indique y describa brevemente qué representa la imagen A.',
                        sol: ['Un centrosoma (centro organizador de microtúbulos o diplosoma): dos centriolos cilíndricos dispuestos perpendicularmente, material pericentriolar y las fibras del áster (microtúbulos en crecimiento).'],
                        crit: [['Centrosoma', 0.2], ['Descripción: dos centriolos perpendiculares, material pericentriolar y áster', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.2, t: '¿Cómo se llaman las estructuras que se originan a partir de la imagen A? Describa su composición molecular.',
                        sol: ['Las fibras del huso acromático (microtúbulos del huso).', 'Los microtúbulos son cilindros huecos formados por tubulina, una proteína globular con dos formas, α y β, que se unen en dímeros.'],
                        crit: [['Huso acromático / microtúbulos', 0.1], ['Tubulina α y β', 0.1]],
                    },
                    {
                        l: 'c', pts: 0.2, t: '¿Cuál es la estructura química de la figura 1? Detalle al máximo su respuesta.',
                        res: [{ et: 'Tripletes de microtúbulos de un centriolo', v: 9 }],
                        sol: ['Cada centriolo está formado por 9 tripletes de microtúbulos dispuestos en círculo, compuestos por dímeros de tubulina α y β y unidos por puentes de proteína.'],
                        crit: [['9 tripletes de microtúbulos de tubulina', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.6, t: '¿En qué orgánulos celulares participa la estructura 1 y cuál es su función?',
                        sol: ['En la formación de cilios y flagelos (los centriolos actúan como corpúsculos basales).', 'Función de cilios y flagelos: movimiento de fluidos o partículas sobre una superficie, función sensorial, desplazamiento celular o captura de alimento en unicelulares (basta con una).', 'También participan en la organización del citoesqueleto (forma celular, transporte de vesículas y orgánulos).'],
                        crit: [['Cilios y flagelos', 0.3], ['Una función', 0.3]],
                    },
                    {
                        l: 'e', pts: 0.6, t: 'Un fallo en la estructura 1, ¿afectaría a una célula en división? ¿Qué consecuencias tendría?',
                        sol: ['Sí: los centriolos organizan el huso mitótico.', 'Un huso anómalo reparte mal los cromosomas: aneuploidías (células hijas con un número incorrecto de cromosomas), detención del ciclo celular o muerte celular.'],
                        crit: [['Sí, organiza el huso', 0.3], ['Consecuencias: mal reparto de cromosomas, aneuploidías', 0.3]],
                    },
                ],
                clave: 'Dos cilindros perpendiculares rodeados de «rayos» = centrosoma con su áster. A partir de ahí: microtúbulos, tubulina y huso.',
                trampas: ['Confundir centriolo (9 tripletes) con el axonema de cilios (9 + 2 dobletes).', 'No explicar la consecuencia en el reparto de cromosomas.'],
            },
        ],
    },

    // ═══════════════════════ MODELO ORIENTATIVO 2027 ═══════════════════════
    {
        id: 'bio-2027-mod', asig: 'bio', anio: 2027, conv: 'Modelo orientativo', instr: INSTR,
        grupos: [['1'], ['2'], ['3A', '3B'], ['4A', '4B'], ['5A', '5B']],
        lectura: 5, repaso: 5,
        ejercicios: [
            {
                id: 'bio-27m-1', n: '1', pts: 2, min: 16, nivel: 1, bloque: 'bio_biotec', tambien: ['bio_inmuno'], tema: 'Fermentación del vino e inmunización',
                titulo: 'Vino dulce y cuatro formas de inmunizarse',
                previos: [r`Fermentación alcohólica: $C_6H_{12}O_6\to 2\,C_2H_5OH + 2\,CO_2$`, 'Inmunidad activa/pasiva, natural/artificial', 'Vacunas y sueros', 'Memoria inmunológica'],
                enun: 'La fermentación es un proceso ampliamente utilizado en la industria alimentaria. Existe un vino elaborado con la uva Pedro Ximénez, de sabor extremadamente dulce, cuya fermentación se interrumpe muy pronto. A continuación se presentan diferentes métodos para producir la inmunización en una persona (figuras 1 a 4).',
                fig: img('mod-inmunizacion', 300),
                aps: [
                    {
                        l: 'a', pts: 0.2, t: '¿Qué tipo de fermentación se utiliza para fabricar vino?',
                        res: [{ et: 'Fermentación', opciones: ['Láctica', 'Alcohólica', 'Acética', 'Butírica'], ok: 1 }],
                        sol: ['Fermentación alcohólica, realizada por levaduras (Saccharomyces cerevisiae) en ausencia de oxígeno.'],
                        crit: [['Fermentación alcohólica', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.4, t: 'Su fermentación se interrumpe muy pronto para obtener un sabor tan dulce. Justifíquelo haciendo referencia a la reacción.',
                        sol: [r`Reacción: $C_6H_{12}O_6\ (\text{glucosa}) \to 2\,CH_3CH_2OH\ (\text{etanol}) + 2\,CO_2$ (+ 2 ATP).`, 'Si se para pronto, buena parte de los azúcares de la uva queda sin transformar en etanol: el vino es muy dulce y tiene poco alcohol procedente de la fermentación.'],
                        crit: [['Reacción de la fermentación alcohólica', 0.2], ['Quedan azúcares sin fermentar', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.4, t: 'Si no se interrumpiera la fermentación, ¿qué ocurriría con la proporción de los productos de la reacción en el vino final? Justifíquelo.',
                        sol: ['Las levaduras seguirían transformando el azúcar: aumentaría la proporción de etanol (y de CO₂, que escapa) y disminuiría la de azúcar. Se obtendría un vino más seco y con más graduación alcohólica, hasta agotar el azúcar o hasta que el etanol inhiba a las levaduras.'],
                        crit: [['Más etanol y menos azúcar', 0.2], ['Justificación con la reacción', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.6, t: '¿Qué se entiende por inmunización? ¿Qué tipo de inmunidad se consigue en cada figura del 1 al 4? Razone su respuesta con las células y moléculas implicadas.',
                        sol: ['Inmunización: proceso por el que un individuo adquiere inmunidad (protección) frente a un antígeno.', '1 (vacuna): activa artificial; el antígeno estimula linfocitos B y T y se forman células de memoria.', '2 (embarazo): pasiva natural; la madre transfiere IgG al feto por la placenta (también por la leche materna).', '3 (infección): activa natural; el propio organismo fabrica anticuerpos frente al patógeno y genera memoria.', '4 (suero): pasiva artificial; se inyectan anticuerpos ya formados, con protección inmediata pero temporal.'],
                        crit: [['Definición de inmunización', 0.2], ['Tipo de inmunidad de las cuatro figuras, razonado (0,1 cada una)', 0.4]],
                    },
                    {
                        l: 'e', pts: 0.4, t: 'Una persona va a viajar a África con alto riesgo de contraer fiebre tifoidea. ¿Qué tratamiento le aconsejarías, el 1 o el 4? Justifícalo.',
                        res: [{ et: 'Tratamiento', opciones: ['1 (vacuna)', '4 (suero)'], ok: 0 }],
                        sol: ['La vacuna (1): es preventiva y genera memoria inmunológica duradera, de modo que si contrae la infección responderá con una respuesta secundaria rápida e intensa. El suero da una protección inmediata pero breve, y se reserva para tratar una infección ya producida.'],
                        crit: [['Vacuna', 0.1], ['Justificación: memoria duradera frente a protección temporal del suero', 0.3]],
                    },
                ],
                clave: 'En la d), para cada figura pregúntate dos cosas: ¿quién fabrica los anticuerpos? (activa o pasiva) y ¿interviene la medicina? (artificial o natural).',
                trampas: ['Olvidar el CO₂ en la reacción de la fermentación.', 'Clasificar el embarazo como inmunidad activa.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-2', n: '2', pts: 2, min: 16, nivel: 1, bloque: 'bio_moleculas', tema: 'Ácidos grasos y triglicéridos',
                titulo: 'Jamón serrano y jamón ibérico',
                previos: ['Ácidos grasos saturados e insaturados', 'Esterificación y enlace éster', 'Triglicéridos y sus funciones', 'Punto de fusión y dobles enlaces'],
                enun: 'Dos importantes componentes del jamón serrano son el ácido palmítico y el ácido esteárico, mientras que el jamón ibérico tiene una mayor proporción de ácido oleico.',
                fig: img('mod-acidos-grasos', 320),
                aps: [
                    {
                        l: 'a', pts: 0.2, t: '¿A qué tipo de moléculas pertenecen todos ellos? Concrete lo máximo posible, justificando la respuesta.',
                        sol: ['Son lípidos saponificables: ácidos grasos (cadena hidrocarbonada larga con un grupo carboxilo). Palmítico (16 C) y esteárico (18 C) son saturados; el oleico (18 C) es monoinsaturado (un doble enlace).'],
                        crit: [['Lípidos: ácidos grasos', 0.1], ['Saturados (palmítico, esteárico) e insaturado (oleico)', 0.1]],
                    },
                    {
                        l: 'b', pts: 0.9, t: 'Deseamos unir una molécula de glicerol a tres de ácido palmítico. ¿Cómo se llama la reacción? ¿Qué enlace se forma? ¿Qué molécula se desprende?',
                        res: [{ et: 'Moléculas de agua que se desprenden', v: 3 }],
                        sol: ['Reacción de esterificación (condensación).', 'Se forman tres enlaces éster entre los grupos –OH del glicerol y los –COOH de los ácidos grasos.', 'Se desprende una molécula de agua por cada enlace: 3 H₂O.'],
                        crit: [['Esterificación', 0.3], ['Enlace éster', 0.3], ['Se desprende agua (3 H₂O)', 0.3]],
                    },
                    {
                        l: 'c', pts: 0.4, t: '¿Cómo se llama la molécula resultante? Cite una de sus funciones.',
                        sol: ['Triglicérido (triacilglicérido o grasa neutra); en este caso, tripalmitina.', 'Funciones: reserva energética (la principal), aislante térmico, protección mecánica de órganos.'],
                        crit: [['Triglicérido', 0.2], ['Una función', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.5, t: 'En los bares, bajo los jamones ibéricos se coloca una cazoleta porque la grasa gotea; en el serrano no suele ocurrir. ¿A qué se debe? Razónelo.',
                        sol: ['El ibérico tiene más ácido oleico, insaturado: su doble enlace forma un codo en la cadena, que impide que las moléculas se empaqueten; las fuerzas de Van der Waals son más débiles y el punto de fusión es más bajo, así que su grasa es líquida a temperatura ambiente y gotea.', 'El serrano tiene más ácidos grasos saturados (palmítico, esteárico), rectos, que se empaquetan bien y tienen un punto de fusión más alto: su grasa es sólida a temperatura ambiente.'],
                        crit: [['Insaturado: codo, menor empaquetamiento, menor punto de fusión', 0.3], ['Saturados: sólidos a temperatura ambiente', 0.2]],
                    },
                ],
                clave: 'Busca el «CH = CH» en las fórmulas: solo el oleico lo tiene. Ese doble enlace explica todo el apartado d).',
                trampas: ['Decir que se desprende una sola molécula de agua.', 'No relacionar el doble enlace con el punto de fusión.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-3A', n: '3A', pts: 2, min: 16, nivel: 2, bloque: 'bio_genetica', tema: 'Transcripción, traducción y mutaciones',
                titulo: 'De la hebra de ADN a la proteína',
                previos: ['Complementariedad A-T, G-C (A-U en el ARN)', 'Cadenas antiparalelas 5′/3′', 'Uso de la tabla del código genético', 'Mutaciones por sustitución y por adición'],
                enun: r`Dada la secuencia de ADN $3'\ldots$TAC AAA TTC TTG TTT TTC ATT$\ldots5'$, responda las siguientes cuestiones (se adjunta la tabla del código genético).`,
                fig: img('mod-codigo-genetico', 400),
                aps: [
                    {
                        l: 'a', pts: 0.2, t: 'Escriba la secuencia de su hebra complementaria.',
                        sol: [r`$5'\ldots$ATG TTT AAG AAC AAA AAG TAA$\ldots3'$`],
                        crit: [['Secuencia complementaria con los extremos 5′ y 3′', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.3, t: 'Escriba la secuencia de ARNm que se transcribiría de la hebra de ADN del enunciado.',
                        sol: [r`La hebra del enunciado actúa como molde: $5'\ldots$AUG UUU AAG AAC AAA AAG UAA$\ldots3'$ (igual que la complementaria, cambiando T por U).`],
                        crit: [['ARNm correcto (con U) y con los extremos', 0.3]],
                    },
                    {
                        l: 'c', pts: 0.7, t: 'Escriba la secuencia de aminoácidos que resultaría de la traducción.',
                        res: [{ et: 'Número de aminoácidos del péptido', v: 6 }],
                        sol: ['AUG = Met (inicio), UUU = Phe, AAG = Lys, AAC = Asn, AAA = Lys, AAG = Lys, UAA = STOP.', 'Péptido: Met – Phe – Lys – Asn – Lys – Lys.'],
                        crit: [['Lectura desde AUG por codones', 0.3], ['Secuencia de aminoácidos correcta y parada en UAA', 0.4]],
                    },
                    {
                        l: 'd', pts: 0.8, t: 'Razone cómo podría originarse un codón de terminación en este segmento mediante: i) la adición de una base; ii) la sustitución de una base.',
                        sol: [r`i) Adición: cambia el marco de lectura de todos los codones siguientes. Por ejemplo, si se añade una T tras TAC: molde $3'$-TAC TAA ATT CTT…; ARNm AUG AUU UAA… → aparece un STOP en el tercer codón.`, r`ii) Sustitución: cambia un solo codón. Por ejemplo, el triplete TTC (→ AAG, Lys) pasa a ATC: el ARNm tendría UAG = STOP. (También TTT → ATT da UAA.) Se obtendría una proteína más corta, probablemente no funcional.`],
                        crit: [['Adición: desplazamiento del marco de lectura, con ejemplo', 0.4], ['Sustitución: un codón pasa a STOP, con ejemplo', 0.4]],
                    },
                ],
                clave: 'Escribe siempre los extremos. La hebra dada va de 3′ a 5′: es la molde, así que el ARNm se escribe 5′→3′ y se lee directamente.',
                trampas: ['Leer el ARNm al revés (de 3′ a 5′).', 'Seguir traduciendo después del codón STOP.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-3B', n: '3B', pts: 2, min: 16, nivel: 2, bloque: 'bio_genetica', tambien: ['bio_celula'], tema: 'Replicación (Okazaki) y transcripción',
                titulo: 'Fragmentos de Okazaki',
                previos: ['La ADN polimerasa solo sintetiza en sentido 5′ → 3′', 'Hebra conductora y hebra retardada', 'ADN ligasa', 'Transcripción en procariotas y eucariotas: maduración del ARNm'],
                enun: 'Responda las siguientes cuestiones.',
                aps: [
                    {
                        l: 'a', pts: 0.8, t: 'En la replicación del ADN aparecen fragmentos de Okazaki: ¿qué son y por qué aparecen?',
                        sol: ['Son fragmentos cortos de ADN (con un cebador de ARN al inicio) que se sintetizan de forma discontinua.', 'Aparecen porque las dos cadenas son antiparalelas y la ADN polimerasa solo sintetiza en sentido 5′ → 3′: en una de las hebras la síntesis va en sentido contrario al avance de la horquilla, así que se hace a trozos a medida que esta se abre.'],
                        crit: [['Qué son: fragmentos cortos de ADN con cebador', 0.3], ['Por qué: antiparalelismo y síntesis solo 5′ → 3′', 0.5]],
                    },
                    {
                        l: 'b', pts: 0.2, t: '¿A qué cadena del ADN van asociados? Justifíquelo.',
                        res: [{ et: 'Cadena', opciones: ['Hebra conductora (adelantada)', 'Hebra retardada'], ok: 1 }],
                        sol: ['A la hebra retardada, la que se sintetiza en sentido opuesto al avance de la horquilla.'],
                        crit: [['Hebra retardada, justificada', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.2, t: '¿Qué enzima une estos fragmentos? Razone su respuesta.',
                        res: [{ et: 'Enzima', opciones: ['Helicasa', 'Primasa', 'ADN ligasa', 'ARN polimerasa'], ok: 2 }],
                        sol: ['La ADN ligasa, que forma el enlace fosfodiéster entre fragmentos contiguos una vez que la ADN polimerasa I ha sustituido los cebadores de ARN por ADN.'],
                        crit: [['ADN ligasa, con su función', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.8, t: 'Explique dos diferencias entre la transcripción en procariotas y en eucariotas: una en cuanto al proceso y otra en cuanto a la localización.',
                        sol: ['Localización: en procariotas ocurre en el citoplasma (en el nucleoide) y a la vez que la traducción; en eucariotas, en el núcleo, y el ARNm sale después al citoplasma.', 'Proceso: en eucariotas se forma un pre-ARNm que madura (caperuza en 5′, cola de poli-A y eliminación de intrones por splicing) y hay tres ARN polimerasas; en procariotas el ARNm no madura, hay una sola ARN polimerasa y suele ser policistrónico.'],
                        crit: [['Diferencia en la localización', 0.4], ['Diferencia en el proceso', 0.4]],
                    },
                ],
                clave: 'Dibuja la horquilla con las dos hebras antiparalelas y la polimerasa avanzando 5′ → 3′: verás qué hebra tiene que ir a trozos.',
                trampas: ['Decir que la polimerasa sintetiza 3′ → 5′ en la hebra retardada.', 'Dar dos diferencias del mismo tipo (las dos de localización).'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-4A', n: '4A', pts: 2, min: 16, nivel: 2, bloque: 'bio_celula', tambien: ['bio_genetica'], tema: 'Ribosomas en el RER y ruta hacia el lisosoma',
                titulo: 'Proteínas que entran en el retículo',
                previos: ['Traducción en ribosomas unidos al RER', 'Ruta RER → Golgi → vesículas', 'Lisosomas primarios y secundarios', 'Diferencias entre células procariotas y eucariotas'],
                enun: 'Responda las siguientes cuestiones referentes al esquema.',
                fig: img('mod-4a-membrana', 400),
                aps: [
                    {
                        l: 'a', pts: 0.4, t: 'Indique el nombre de las estructuras señaladas del 1 al 4.',
                        sol: ['1: ARN mensajero. 2: ribosoma (unido a la membrana). 3: proteína (cadena polipeptídica) que entra en el retículo. 4: ARN de transferencia.'],
                        crit: [['Las cuatro estructuras (0,1 cada una)', 0.4]],
                    },
                    {
                        l: 'b', pts: 0.2, t: '¿Cómo se llama el orgánulo señalado con la A? Razone su respuesta.',
                        res: [{ et: 'Orgánulo A', opciones: ['Retículo endoplasmático liso', 'Retículo endoplasmático rugoso', 'Aparato de Golgi', 'Membrana plasmática'], ok: 1 }],
                        sol: ['Retículo endoplasmático rugoso: es una membrana con ribosomas adheridos que sintetizan proteínas hacia su interior.'],
                        crit: [['RER, razonado por los ribosomas', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.2, t: '¿En qué parte de la célula se habrá sintetizado la molécula 1? Justifíquelo.',
                        sol: ['El ARNm se sintetiza en el núcleo por transcripción del ADN y sale al citoplasma por los poros nucleares.'],
                        crit: [['Núcleo, por transcripción', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.6, t: '¿Este esquema podría pertenecer a una célula animal? ¿Y vegetal? ¿Y procariota? Razónelo.',
                        sol: ['Animal: sí. Vegetal: sí. Ambas son eucariotas y tienen retículo endoplasmático rugoso.', 'Procariota: no, porque no tiene orgánulos membranosos; sus ribosomas (70S) están libres en el citoplasma.'],
                        crit: [['Animal y vegetal: sí (eucariotas con RER)', 0.3], ['Procariota: no (sin orgánulos membranosos)', 0.3]],
                    },
                    {
                        l: 'e', pts: 0.6, t: 'Imagine que la molécula 3 termina formando parte del orgánulo que digiere las sustancias fagocitadas. ¿De qué orgánulo se trata? Detalle la ruta hasta su destino.',
                        sol: ['Es el lisosoma.', 'Ruta: la proteína entra en el RER → vesícula de transición → cara cis del aparato de Golgi → se modifica y clasifica (marca de manosa-6-fosfato) → sale por la cara trans en una vesícula → lisosoma primario → al fusionarse con el fagosoma forma el lisosoma secundario, donde se digiere lo fagocitado.'],
                        crit: [['Lisosoma', 0.2], ['Ruta RER → Golgi → vesícula → lisosoma', 0.4]],
                    },
                ],
                clave: 'Si los ribosomas están pegados a una membrana y la proteína entra en ella, es el RER: el principio de la ruta de secreción.',
                trampas: ['Confundir RER y REL.', 'Decir que las procariotas tienen retículo.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-4B', n: '4B', pts: 2, min: 16, nivel: 2, bloque: 'bio_celula', tambien: ['bio_genetica'], tema: 'Meiosis I',
                titulo: 'Una división que reduce los cromosomas',
                previos: ['Fases de la meiosis I', 'Cromosomas homólogos y bivalentes', 'Sobrecruzamiento y quiasmas', 'Gametos y células germinales'],
                enun: 'Responda las siguientes preguntas sobre la figura.',
                fig: img('mod-4b-meiosis', 520),
                aps: [
                    {
                        l: 'a', pts: 0.5, t: '¿Qué proceso biológico representa la figura? Identifique las fases A, B, C y D.',
                        res: [{ et: 'Proceso', opciones: ['Mitosis', 'Meiosis'], ok: 1 }],
                        sol: ['La meiosis (primera división meiótica): se ven parejas de cromosomas homólogos (bivalentes) con sobrecruzamiento.', 'A: profase I. B: metafase I. C: anafase I. D: telofase I y citocinesis.'],
                        crit: [['Meiosis', 0.1], ['Las cuatro fases (0,1 cada una)', 0.4]],
                    },
                    {
                        l: 'b', pts: 1, t: 'Nombre las estructuras numeradas del 1 al 5 y explique brevemente su papel durante las fases A y B.',
                        sol: ['1: centrosoma (centriolos): organiza los microtúbulos del huso en cada polo.', '2: fibras del huso acromático: se unen a los cinetocoros y colocan a los bivalentes en la placa (después los separarán).', '3: quiasmas: puntos donde se produce el sobrecruzamiento entre cromátidas de homólogos durante la profase I.', '4: placa ecuatorial (metafásica): plano donde se alinean los bivalentes en la metafase I.', '5: bivalente o tétrada (pareja de cromosomas homólogos apareados): se forma por sinapsis en la profase I.'],
                        crit: [['Las cinco estructuras (0,1 cada una)', 0.5], ['Su papel en las fases A y B (0,1 cada una)', 0.5]],
                    },
                    {
                        l: 'c', pts: 0.2, t: 'Indique la importancia biológica del fenómeno que se evidencia con la estructura número 3.',
                        sol: ['El sobrecruzamiento (crossing-over) intercambia fragmentos entre cromosomas homólogos: produce recombinación genética y, con ella, variabilidad en los gametos (base de la evolución).'],
                        crit: [['Recombinación → variabilidad genética', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.3, t: 'En los animales, ¿qué tipos celulares experimentan este tipo de división? Razone el motivo.',
                        sol: ['Las células germinales de las gónadas (espermatocitos y ovocitos), que dan lugar a los gametos.', 'Así los gametos son haploides y, al unirse en la fecundación, se recupera el número diploide de cromosomas de la especie.'],
                        crit: [['Células germinales (gametogénesis)', 0.15], ['Motivo: gametos haploides que mantienen el número en la fecundación', 0.15]],
                    },
                ],
                clave: 'Si ves parejas de homólogos juntos y entrecruzados, es meiosis I. En la mitosis cada cromosoma va por su cuenta.',
                trampas: ['Confundir la anafase I (se separan homólogos) con la anafase II o mitótica (se separan cromátidas).', 'Decir que las células somáticas se dividen por meiosis.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-5A', n: '5A', pts: 2, min: 16, nivel: 2, bloque: 'bio_metabolismo', tema: 'β-oxidación y respiración celular',
                titulo: 'Ácido graso que baja, ATP que sube',
                previos: ['β-oxidación de los ácidos grasos', 'Ciclo de Krebs y cadena respiratoria', 'Localización en la mitocondria', 'El O₂ como aceptor final de electrones'],
                enun: 'Responda las siguientes cuestiones relacionadas con la gráfica obtenida en un cultivo celular.',
                fig: img('mod-5a-grafica', 280),
                aps: [
                    {
                        l: 'a', pts: 0.6, t: 'Cite las rutas metabólicas responsables de los resultados de la gráfica. Justifique su respuesta.',
                        sol: ['El ácido graso disminuye porque se degrada por β-oxidación, que lo rompe en moléculas de acetil-CoA y produce FADH₂ y NADH.', 'El acetil-CoA entra en el ciclo de Krebs y los coenzimas reducidos ceden sus electrones a la cadena respiratoria, donde la fosforilación oxidativa produce el ATP que aumenta en la gráfica.'],
                        crit: [['β-oxidación (baja el ácido graso)', 0.2], ['Ciclo de Krebs', 0.2], ['Cadena respiratoria y fosforilación oxidativa (sube el ATP)', 0.2]],
                    },
                    {
                        l: 'b', pts: 0.6, t: '¿En qué lugar de la célula se lleva a cabo cada ruta?',
                        sol: ['Activación del ácido graso: en el citosol (membrana mitocondrial externa).', 'β-oxidación y ciclo de Krebs: matriz mitocondrial.', 'Cadena respiratoria y ATP sintasa: membrana mitocondrial interna (crestas).'],
                        crit: [['β-oxidación: matriz mitocondrial', 0.2], ['Krebs: matriz mitocondrial', 0.2], ['Cadena respiratoria: membrana mitocondrial interna', 0.2]],
                    },
                    {
                        l: 'c', pts: 0.8, t: 'Si a lo largo del experimento la estufa de cultivo se quedara sin oxígeno, ¿cambiaría la gráfica? Razone su respuesta.',
                        res: [{ et: '¿Cambiaría la gráfica?', opciones: ['Sí', 'No'], ok: 0 }],
                        sol: ['Sí. Sin O₂, aceptor final de electrones, la cadena respiratoria se detiene y el NADH y el FADH₂ no se reoxidan.', 'Sin NAD⁺ ni FAD libres se paran también el ciclo de Krebs y la β-oxidación (los ácidos grasos no pueden fermentarse).', 'A partir de ese momento el ácido graso dejaría de disminuir y el ATP dejaría de aumentar: las dos líneas se volverían horizontales (el ATP incluso podría bajar al consumirse).'],
                        crit: [['El O₂ es el aceptor final: se detiene la cadena', 0.3], ['Se paran Krebs y β-oxidación (sin coenzimas oxidados)', 0.3], ['Cómo cambiarían las dos líneas', 0.2]],
                    },
                ],
                clave: 'Lo que baja es lo que se consume (ácido graso) y lo que sube, lo que se produce (ATP): la ruta que conecta ambos es la β-oxidación + respiración.',
                trampas: ['Pensar que sin oxígeno los ácidos grasos se fermentan.', 'Situar la β-oxidación en el citoplasma.'],
                nota: NOTA_PIKT,
            },
            {
                id: 'bio-27m-5B', n: '5B', pts: 2, min: 16, nivel: 3, bloque: 'bio_metabolismo', tambien: ['bio_celula'], tema: 'Cloroplasto y mitocondria: rutas conectadas',
                titulo: 'Dos orgánulos que se intercambian moléculas',
                previos: ['Fotosíntesis: fase luminosa y ciclo de Calvin', 'Glucólisis, fermentación láctica y ciclo de Krebs', 'Intercambio de O₂ y CO₂ entre orgánulos', 'ATP, NADH y NADPH'],
                enun: 'Responda las siguientes cuestiones sobre el esquema.',
                fig: img('mod-5b-organulos', 520),
                aps: [
                    {
                        l: 'a', pts: 0.8, t: 'Cite el nombre de los procesos señalados con las letras A, B, C y D.',
                        sol: ['A: ciclo de Calvin (fase oscura o biosintética de la fotosíntesis). B: ciclo de Krebs. C: glucólisis. D: fermentación láctica (piruvato → lactato).'],
                        crit: [['Los cuatro procesos (0,2 cada uno)', 0.8]],
                    },
                    {
                        l: 'b', pts: 0.8, t: 'Indique el nombre de los elementos señalados con los números del 1 al 8.',
                        sol: ['1: piruvato (ácido pirúvico). 2: ATP. 3: NADP⁺ (se reduce a NADPH en la fase luminosa). 4: NAD⁺ (el NADH se oxida en la cadena respiratoria). 5: H₂O (formada al reducirse el O₂). 6: O₂ (liberado en la fotólisis del agua). 7: CO₂ (sale de la mitocondria y lo fija el ciclo de Calvin). 8: luz.', '(Interpretación de Pikt del esquema: en 3 y 4 se acepta también nombrar el par NADP⁺/NADPH y NAD⁺/NADH si se explica su papel.)'],
                        crit: [['Los ocho elementos (0,1 cada uno)', 0.8]],
                    },
                    {
                        l: 'c', pts: 0.2, t: 'Indique el nombre de los orgánulos I y II.',
                        res: [{ et: 'Orgánulo I', opciones: ['Cloroplasto', 'Mitocondria'], ok: 1 }, { et: 'Orgánulo II', opciones: ['Cloroplasto', 'Mitocondria'], ok: 0 }],
                        sol: ['I: mitocondria (acetil-CoA, ciclo de Krebs, consumo de O₂). II: cloroplasto (tilacoides, NADPH, fotólisis del agua).'],
                        crit: [['Mitocondria y cloroplasto', 0.2]],
                    },
                    {
                        l: 'd', pts: 0.2, t: '¿A qué tipo de célula podría pertenecer el esquema? Razónelo.',
                        sol: ['A una célula vegetal (eucariota fotosintética), porque tiene cloroplastos además de mitocondrias.'],
                        crit: [['Célula vegetal, por los cloroplastos', 0.2]],
                    },
                ],
                clave: 'Reconoce primero los orgánulos por lo que entra y sale (O₂ y NADH en la mitocondria; luz, H₂O y NADPH en el cloroplasto) y después coloca cada ruta.',
                trampas: ['Confundir el ciclo de Calvin (cloroplasto) con el de Krebs (mitocondria).', 'Decir que la fermentación ocurre dentro de la mitocondria.'],
                nota: NOTA_PIKT,
            },
        ],
    },
];
