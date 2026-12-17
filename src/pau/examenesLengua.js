// ─────────────────────────────────────────────────────────────────────────────
//  PAU Aragón · LENGUA CASTELLANA Y LITERATURA II · Ordinaria 2026.
//  Enunciados, respuestas orientativas y criterios específicos de corrección de
//  la Universidad de Zaragoza (el modelo orientativo 2027 publicado es idéntico,
//  por eso solo hay un examen). La columna de prensa de la pregunta 1 y el
//  fragmento de Delibes de la 4b tienen derechos de autor: se resumen y se
//  enlaza el examen oficial. El soneto de Rubén Darío (1905) es de dominio
//  público y va completo.
// ─────────────────────────────────────────────────────────────────────────────
const URL_OFICIAL = 'https://academico.unizar.es/acceso-admision-grado/pau/exame';

const INSTR = 'Cuatro preguntas. La 1 gira en torno a un texto periodístico (Comunicación); la 2 y la 3 son de Reflexión sobre la lengua; la 4, de Educación literaria sobre las lecturas obligatorias. En la 3 se contestan DOS de cuatro opciones y en la 4 se elige UNO de los dos textos: si se responde a más, solo se corrige lo primero. (El modelo orientativo 2027 publicado coincide con este examen.)';

const PENAL_LIT = 'Penalizaciones de la pregunta 4: hasta −0,5 por errores en nombres de autores u obras, citas sin comillas o sin número de verso o línea; hasta −1 por largas exposiciones teóricas; hasta −1 por respuestas que no se ciñen a lo que se pregunta. Se puede sumar hasta +0,5 por relacionarlo con otras obras (sin pasar de 3).';

export const EXAMENES_LENGUA = [
    {
        id: 'len-2026-ord', asig: 'len', anio: 2026, conv: 'Ordinaria', instr: INSTR,
        grupos: [['1'], ['2'], ['3'], ['4a', '4b']],
        lectura: 5, repaso: 5,
        texto: {
            titulo: 'Mi abuela ‘crosfitera’',
            fuente: 'Columna de opinión de prensa (examen PAU Aragón 2026). Resumen de Pikt.',
            url: URL_OFICIAL,
            resumen: 'La autora, mientras pasa un rato aburrido en la elíptica del gimnasio, observa a los jóvenes (y cada vez más mujeres) que sudan y resoplan levantando pesas, y piensa que a su abuela Mimount esos pesos le parecerían ligerísimos. Su abuela no era especialmente fuerte: era una mujer corriente de una aldea sin lavadoras ni cochecitos, donde las mujeres hacían el trabajo de las máquinas. Toda su vida cargó el cántaro de agua dulce, la ropa mojada lavada en el río o los haces de leña.\n\nCompara a los que levantan pesos con Sísifo, condenado a cargar una roca, y reflexiona sobre su cultura de origen, rural y patriarcal, que impuso muchos valores a las mujeres pero, al menos, no el ideal victoriano que asociaba feminidad con fragilidad y delgadez.\n\nTermina con ironía: su abuela se reiría de quienes pagan por sudar cargando pesos inútiles, como un Sísifo que, libre ya del castigo de los dioses, sufre ahora el sedentarismo y carga la roca para no morir.',
        },
        ejercicios: [
            {
                id: 'len-26o-1', n: '1', pts: 4, min: 32, nivel: 2, bloque: 'len_comprension', tambien: ['len_cohesion'], conTexto: true, tema: 'Texto periodístico de opinión',
                titulo: 'Mi abuela ‘crosfitera’',
                previos: ['Diferencia entre tema (frase breve y abstracta) y opinión de la autora', 'Metáfora e ironía', 'Campos semánticos, deixis y anáfora', 'Yuxtaposición, coordinación y oraciones de relativo'],
                enun: 'Lea detenidamente el texto y, posteriormente, conteste a las preguntas.',
                aps: [
                    {
                        l: 'a', pts: 1, t: 'Determine el tema del texto y la opinión manifestada por su autora.',
                        sol: [
                            'Tema: la contraposición entre la dureza de la vida rural y la ociosidad de la vida urbana, planteada desde la perspectiva del esfuerzo físico.',
                            'Opinión: la autora opina que su abuela se sorprendería de la intrascendencia de nuestros hábitos.',
                        ],
                        crit: [['Tema formulado de forma breve y abstracta (contraste vida rural / vida urbana a través del esfuerzo físico)', 0.5], ['Opinión de la autora (la abuela se sorprendería de lo intrascendente de nuestros hábitos)', 0.5]],
                    },
                    {
                        l: 'b', pts: 1, t: '¿Qué quiere decir la autora del texto cuando dice que en la aldea las máquinas eran ellas?',
                        sol: ['La autora usa una metáfora: identifica a las mujeres de la aldea con los aparatos que cargan pesos en los gimnasios. Sin lavadoras ni otras ayudas, eran ellas las que hacían el trabajo físico que hoy hacen las máquinas.'],
                        crit: [['Identificar que es una metáfora', 0.4], ['Explicar su sentido en el texto (las mujeres hacían el trabajo de las máquinas / se comparan con los aparatos del gimnasio)', 0.6]],
                    },
                    {
                        l: 'c', pts: 2, t: 'Describa los principales mecanismos de cohesión en el texto, que consiguen darle coherencia de significado.',
                        sol: [
                            'Continuidad temática: en los tres párrafos se plantea el contraste entre el esfuerzo físico del gimnasio y el de las mujeres rurales. Es el primer factor de coherencia.',
                            'Campos semánticos opuestos. Gimnasio: sudor, sofoco, resoplidos, músculo atrofiado, barras, mancuernas, pesas rusas, elíptica. Vida rural: criaturas, lavadoras, cántaro, hatillo de ropa húmeda, enorme bulto de ramillas.',
                            'Conexión entre ambos mundos a través de lo femenino: las mujeres modernas que van al gimnasio (entre ellas, la autora) y las mujeres del campo, representadas por la abuela Mimount.',
                            'La ironía recorre el texto y justifica las alusiones a la mitología (Sísifo: el verdadero castigo es ir al gimnasio) y al ideal victoriano de mujer.',
                            'Recursos deíctico-anafóricos habituales. Hay pocos conectores: predominan la yuxtaposición y la coordinación, que dan un tono coloquial y cercano. Destacan las oraciones de relativo, que añaden caracterizaciones detalladas manteniendo el referente (el antecedente).',
                        ],
                        crit: [['Continuidad temática y estructura (contraste en los tres párrafos)', 0.5], ['Campos semánticos con ejemplos del texto', 0.5], ['Ironía, alusiones (Sísifo, ideal victoriano) y presencia de lo femenino', 0.5], ['Mecanismos gramaticales: deixis y anáfora, yuxtaposición/coordinación, relativas', 0.5]],
                    },
                ],
                clave: 'El tema no es un resumen: es una frase nominal que recoja el contraste central. En la cohesión, empieza por lo global (tema que se repite, campos semánticos) y baja a lo gramatical, siempre con ejemplos del texto.',
                trampas: ['Confundir el tema con un resumen del texto.', 'En la cohesión, dar rasgos genéricos válidos para cualquier texto, sin ejemplos.', 'Inventar una lista de conectores que el texto no tiene (predomina la yuxtaposición).'],
            },
            {
                id: 'len-26o-2', n: '2', pts: 1, min: 9, nivel: 2, bloque: 'len_sintaxis', tema: 'Oración compleja con subordinada temporal',
                titulo: 'Análisis sintáctico',
                previos: ['Perífrasis verbales (seguir + gerundio)', 'Complemento de régimen o locativo argumental', 'Oraciones de infinitivo como término de preposición', 'Subordinadas adverbiales de tiempo'],
                enun: 'Analice sintácticamente la siguiente oración: «Voy sin ir a ningún lado mientras mis compañeros de sala siguen cargando pesos inútiles».',
                aps: [
                    {
                        l: '', pts: 1, t: '',
                        res: [
                            { et: 'Sujeto de la oración principal', opciones: ['Tácito (yo)', 'mis compañeros de sala', 'pesos inútiles'], ok: 0 },
                            { et: 'Función de «a ningún lado»', opciones: ['C. circunstancial de lugar', 'C. de régimen / locativo argumental', 'Complemento directo'], ok: 1 },
                            { et: 'Núcleo del predicado de la subordinada', opciones: ['siguen', 'cargando', 'siguen cargando (perífrasis)'], ok: 2 },
                        ],
                        sol: [
                            'Oración compuesta o compleja con sujeto tácito de 1.ª persona del singular (yo). El resto es el SV-predicado verbal: núcleo «voy»; el SP «sin ir a ningún lado» es adjunto o CC de modo; la subordinada temporal «mientras mis compañeros de sala siguen cargando pesos inútiles» es adjunto o CC de tiempo.',
                            'SP «sin ir a ningún lado»: núcleo «sin» y una subordinada sustantiva de infinitivo, «ir a ningún lado», como término. Su sujeto es tácito, correferente con el de la principal; núcleo «ir»; el SP «a ningún lado» es complemento de régimen o locativo argumental. En él, «a» es el núcleo y «ningún lado» el SN término («lado» núcleo, «ningún» determinante/cuantificador).',
                            'Subordinada temporal introducida por la conjunción «mientras». Sujeto: SN «mis compañeros de sala» («mis» determinante posesivo, «compañeros» núcleo, «de sala» SP complemento del nombre: «de» núcleo y «sala» SN término). Predicado verbal: «siguen cargando pesos inútiles».',
                            'Núcleo del predicado de la subordinada: la perífrasis tempoaspectual «siguen cargando». «Pesos inútiles» es el SN complemento directo: núcleo «pesos» e «inútiles» SAdj complemento del nombre o adyacente.',
                        ],
                        crit: [['Estructura general: sujeto tácito, núcleo «voy», SP de modo y subordinada temporal como CC de tiempo', 0.3], ['SP «sin ir a ningún lado»: infinitivo como término y «a ningún lado» como C. de régimen', 0.2], ['Subordinada temporal: nexo «mientras», sujeto y su análisis interno', 0.2], ['Perífrasis «siguen cargando» y CD «pesos inútiles»', 0.3]],
                    },
                ],
                clave: 'Empieza por los verbos: «voy», «ir» y la perífrasis «siguen cargando». Son tres núcleos verbales y, por tanto, una principal y dos subordinadas. Se puede tener la máxima nota dejando sin analizar algún aspecto menor.',
                trampas: ['Analizar «siguen» y «cargando» como dos verbos distintos (es una perífrasis).', 'Tomar «a ningún lado» por un circunstancial de lugar: lo exige el verbo «ir».', 'Olvidar el sujeto tácito.'],
            },
            {
                id: 'len-26o-3', n: '3', pts: 2, min: 14, nivel: 3, bloque: 'len_reflexion', elegirAps: 2, tema: 'Pares mínimos, construir sintagmas y funciones',
                titulo: 'Reflexión sobre la lengua (2 de 4)',
                previos: ['Argumentos frente a adjuntos', 'Qué pronombre interrogativo y qué determinante', 'Modificador explicativo frente a complemento del nombre restrictivo', 'Sustantivas como término de preposición'],
                enun: 'Conteste a DOS de las siguientes CUATRO opciones DE MANERA RAZONADA. Cada opción vale 1 punto.',
                aps: [
                    {
                        l: 'a', pts: 1, t: 'Explique las diferencias entre estas dos construcciones que forman un par mínimo: «a qué va al gimnasio» / «a qué gimnasio va».',
                        sol: [
                            'Semánticamente: en la primera se pregunta por qué (para qué) alguien acude al gimnasio; en la segunda, por el gimnasio al que acude.',
                            'Sintácticamente: en la primera, «qué» forma parte de un adjunto o complemento circunstancial de finalidad; en la segunda, forma parte de un complemento de régimen o locativo argumental. (Que «qué» sea pronombre en el primer caso y determinante en el segundo no hace falta para la máxima nota.)',
                        ],
                        crit: [['Diferencia semántica (finalidad / lugar al que va)', 0.4], ['Diferencia sintáctica: adjunto de finalidad frente a argumento (C. de régimen)', 0.6]],
                    },
                    {
                        l: 'b', pts: 1, t: 'Construya un sintagma nominal que tenga un sintagma preposicional como complemento del nombre. Este último debe incluir una oración subordinada sustantiva o completiva como su complemento o término de preposición.',
                        sol: ['Ejemplo de la universidad: «el deseo de sacar buena nota en la PAU». El SP «de sacar buena nota en la PAU» es complemento del nombre «deseo», y su término es la subordinada sustantiva de infinitivo «sacar buena nota en la PAU».', 'Otros válidos: «la ilusión de que lleguen las vacaciones», «el miedo a suspender el examen».'],
                        crit: [['SN con un SP como complemento del nombre', 0.5], ['El término del SP es una oración sustantiva (si falla una condición, la respuesta vale 0)', 0.5]],
                    },
                    {
                        l: 'c', pts: 1, t: '¿Qué función tiene «al gimnasio» en «los que vamos al gimnasio a sudar»?: a) la de formar parte de la perífrasis verbal; b) la de complemento de régimen o locativo argumental; c) la de complemento circunstancial de lugar.',
                        res: [{ et: 'Opción correcta', opciones: ['a) parte de la perífrasis', 'b) C. de régimen / locativo argumental', 'c) CC de lugar'], ok: 1 }],
                        sol: ['La respuesta correcta es la b).', 'La a) no puede ser: para formar parte de una perífrasis hay que ser un verbo, y «el gimnasio» no lo es.', 'La c) tampoco: «al gimnasio» es un complemento exigido por el predicado «vamos», no un adjunto.'],
                        crit: [['Elegir la opción b)', 0.4], ['Justificar por qué no son la a) ni la c)', 0.6]],
                    },
                    {
                        l: 'd', pts: 1, t: 'Explique las diferencias entre estas dos construcciones que forman un par mínimo: «en mi cultura de origen, patriarcal y rural» / «en mi cultura de origen patriarcal y rural».',
                        sol: [
                            'Semánticamente: con coma, «patriarcal y rural» se refiere a «mi cultura de origen»; sin coma, solo a «origen».',
                            'Sintácticamente: en la primera, «patriarcal y rural» es un sintagma adjetival que modifica al SN «mi cultura de origen» (complemento explicativo, aposición…), fuera del SP «de origen». En la segunda es complemento del nombre «origen» y forma parte del término del SP. Lo importante es ver el distinto alcance del modificador, no cómo se llame.',
                        ],
                        crit: [['Diferencia semántica (a qué se refiere «patriarcal y rural»)', 0.4], ['Diferencia sintáctica: alcance del modificador, dentro o fuera del SP «de origen»', 0.6]],
                    },
                ],
                clave: 'Elige las dos en las que veas antes la diferencia sintáctica. En los pares mínimos escribe siempre dos párrafos: «Semánticamente…» y «Sintácticamente…».',
                trampas: ['Respuesta solo semántica: máximo 0,4. Solo sintáctica: máximo 0,75.', 'En la c), elegir bien sin justificar: máximo 0,4.', 'En la b), un sintagma que no cumple las dos condiciones vale 0.'],
            },
            {
                id: 'len-26o-4a', n: '4a', pts: 3, min: 25, nivel: 2, bloque: 'len_poesia', tema: 'Rubén Darío · Cantos de vida y esperanza',
                titulo: 'Comentario de «Caracol»',
                previos: ['Rubén Darío y el Modernismo: Azul… (1888), Prosas profanas (1896), Cantos de vida y esperanza (1905)', 'Mitología: el rapto de Europa, Jasón y los argonautas', 'Soneto y verso alejandrino (14 sílabas)', 'Parnasianismo francés'],
                enun: `Lea el poema y responda a las preguntas.

CARACOL
En la playa he encontrado un caracol de oro
macizo y recamado de las perlas más finas;
Europa lo ha tocado con sus manos divinas
cuando cruzó las ondas sobre el celeste toro.
He llevado a mis labios el caracol sonoro        (5)
y ha suscitado el eco de las dianas marinas;
lo acerqué a mis oídos y las azules minas
me han contado en voz baja su secreto tesoro.
Así la sal me llega de los vientos amargos
que en sus hinchadas velas sintió la nave Argos        (10)
cuando amaron los astros el sueño de Jasón;
y oigo un rumor de olas, y un incógnito acento,
y un profundo oleaje, y un misterioso viento...
(el caracol la forma tiene de un corazón).`,
                aps: [
                    {
                        l: '1', pts: 1, t: 'Identifique al autor o autora de este texto y ubique el libro al que pertenece en su trayectoria poética.',
                        res: [{ et: 'Libro al que pertenece', opciones: ['Azul…', 'Prosas profanas', 'Cantos de vida y esperanza'], ok: 2 }],
                        sol: ['El poema es de Rubén Darío y forma parte de Cantos de vida y esperanza (1905), que supone una evolución dentro del Modernismo, movimiento del que el poeta nicaragüense es el principal representante e impulsor.', 'Frente a Azul… (1888) y Prosas profanas y otros poemas (1896), Cantos de vida y esperanza atenúa los efectos formales del movimiento e intensifica la poesía intimista y reflexiva, de la que este poema es un buen ejemplo.'],
                        crit: [['Identifica al autor', 0.3], ['Título correcto del poemario', 0.3], ['Conoce la trayectoria poética y sus obras más relevantes', 0.4]],
                    },
                    {
                        l: '2', pts: 1, t: 'Explique el significado literal del verso 4, póngalo en relación temática con otros versos del poema y vincúlelo con algún rasgo de la poética del autor o autora.',
                        sol: ['El verso 4 se refiere al mito del rapto de Europa (citada en el verso 3). El «celeste toro» es Zeus, que tomó la forma de este animal para conquistar a la joven: cuando Europa se sube a su lomo, se arroja al mar («cruzó las ondas») y la lleva hasta Creta.', 'Otras referencias mitológicas: Jasón y la expedición de los argonautas en busca del vellocino de oro («la nave Argos», v. 10; «el sueño de Jasón», v. 11) y las «dianas marinas» (v. 6).', 'Muestran la afición de Darío por la mitología grecolatina, ligada a la temática pagana tan característica del Modernismo y a su fascinación por los ideales estéticos de la Antigüedad clásica.'],
                        crit: [['Identifica el mito (rapto de Europa)', 0.25], ['Explica los pormenores del mito del verso', 0.25], ['Localiza otras referencias mitológicas en el poema (con cita y verso)', 0.25], ['Vincula la mitología con rasgos del Modernismo', 0.25]],
                    },
                    {
                        l: '3', pts: 1, t: 'El poema utiliza una estructura métrica clásica en la que se ha introducido una variante muy significativa. Identifique dicha estructura, señale la originalidad en su uso y explique las razones por las que el autor o autora la utiliza y la transforma.',
                        res: [{ et: 'Sílabas de cada verso', v: 14 }],
                        sol: ['Es un soneto: dos cuartetos con la misma rima (ABBA ABBA) y dos tercetos (CCD EED).', 'La variante: usa versos alejandrinos (14 sílabas, en dos hemistiquios de 7) en lugar de endecasílabos.', 'El molde clásico del soneto responde al anhelo de perfección formal que el Modernismo hereda del Parnasianismo francés; la recuperación del alejandrino es otra manifestación del escapismo modernista, que tuvo en la Edad Media uno de sus principales focos de interés.'],
                        crit: [['Identifica y describe la estructura (soneto)', 0.25], ['Reconoce el verso alejandrino', 0.25], ['Motivos estéticos del soneto (perfección formal, Parnasianismo)', 0.25], ['Justifica el uso del alejandrino (escapismo, Edad Media)', 0.25]],
                    },
                ],
                clave: 'Tres respuestas breves y pegadas al texto, de unos 8 minutos cada una. Cita siempre entre comillas y con el número de verso.',
                trampas: [PENAL_LIT],
            },
            {
                id: 'len-26o-4b', n: '4b', pts: 3, min: 25, nivel: 2, bloque: 'len_narrativa', tema: 'Miguel Delibes · Los santos inocentes',
                titulo: 'Comentario de un fragmento narrativo',
                previos: ['Miguel Delibes: El camino, Diario de un cazador, Las ratas, Cinco horas con Mario, El disputado voto del señor Cayo, Los santos inocentes (1981)', 'Realismo crítico y novela experimental', 'Estilo directo libre', 'Temas: injusticia social en el campo, inocencia, naturaleza'],
                enun: 'Fragmento narrativo de una de las lecturas obligatorias (texto con derechos de autor: léelo completo en el examen oficial, enlace abajo).\n\nResumen: durante una jornada de caza, el señorito Iván, de mal humor, dispara a una grajilla que baja en picado hacia ellos, a pesar de los ruegos desesperados del Azarías, que le grita que no tire porque es «la milana», el pájaro al que quiere. El ave cae muerta; el Azarías corre llorando ladera abajo y el señorito, riéndose, lo llama imbécil y le promete regalarle otra milana. Todo el fragmento está escrito sin puntos, y las palabras de los personajes se intercalan en la narración sin guiones ni comillas.\n\n🔗 Examen oficial: ' + URL_OFICIAL,
                aps: [
                    {
                        l: '1', pts: 1, t: 'Identifique al autor o autora de este texto e indique el título de la obra a la que pertenece, ubicándola en la trayectoria del autor o autora.',
                        sol: ['Es un fragmento de Los santos inocentes, de Miguel Delibes, novela publicada en 1981.', 'Es una obra de madurez: sin abandonar su realismo crítico ni temas recurrentes como el mundo rural (El camino, 1950; Diario de un cazador, 1955; Las ratas, 1962; El disputado voto del señor Cayo, 1978), pone en práctica recursos narrativos menos convencionales, en la línea de los experimentos de las décadas anteriores que Delibes ya había usado en Cinco horas con Mario (1966) o Las guerras de nuestros antepasados (1975).'],
                        crit: [['Identifica al autor', 0.25], ['Título de la obra', 0.25], ['La ubica en la etapa de madurez y explica algún rasgo', 0.25], ['La relaciona con otras obras del autor', 0.25]],
                    },
                    {
                        l: '2', pts: 1, t: 'Aunque no hay una descripción de los personajes por parte del narrador, el relato nos permite hacernos una idea clara de cómo son desde un punto de vista moral. Caracterice con la ayuda del texto a Azarías y al señorito Iván y relacione el pasaje con alguno de los temas de la novela.',
                        sol: ['Azarías: un hombre con discapacidad intelectual, de comportamiento infantil, que se ve en sus gestos (babea, tiene «los ojos desorbitados») y en su reacción de pánico ante la muerte de la milana. Con su cariño desmedido por el ave representa al hombre inocente y unido a la naturaleza que defendió Delibes.', 'El señorito Iván: desprecia a Azarías (lo insulta llamándolo «imbécil»), no escucha sus ruegos aunque los oye con claridad, se burla de su dolor riéndose, está «malhumorado», impone su voluntad («no pudo reportarse») y es prepotente («yo te regalaré otra milana»).', 'Tema: el señorito simboliza la injusticia social, especialmente dura en el campo, y la actitud despótica y violenta de las clases dirigentes en la España franquista.'],
                        crit: [['Caracteriza a Azarías con ayuda del texto (con citas)', 0.3], ['Caracteriza al señorito Iván con ayuda del texto (con citas)', 0.3], ['Relaciona a ambos con un tema de la novela', 0.4]],
                    },
                    {
                        l: '3', pts: 1, t: 'En esta novela se ponen en práctica algunas técnicas narrativas experimentales. Señale en este fragmento las novedades formales de la obra y el efecto que estas pretenden provocar en el lector.',
                        sol: ['La continuidad narrativa, que acerca el discurso a la oralidad: uso peculiar de la puntuación, sin puntos para separar oraciones ni párrafos (en toda la novela).', 'Se eliminan las marcas gráficas (guiones, comillas) de las intervenciones de los personajes, a veces sin verbo introductor: es el estilo directo libre.', 'Efecto: la voz del narrador y las de los personajes se alternan y mezclan, lo que da vivacidad y ritmo al relato y lo acerca a la lengua hablada.'],
                        crit: [['Uso de la puntuación en el pasaje', 0.3], ['Uso peculiar del estilo directo (estilo directo libre)', 0.3], ['Propósito o efecto de estos rasgos en el lector', 0.4]],
                    },
                ],
                clave: 'Caracteriza a cada personaje con dos o tres citas breves del fragmento (entre comillas y con la línea). En la 3, no basta con nombrar las técnicas: di qué efecto producen.',
                trampas: [PENAL_LIT, 'Contar el argumento de la novela en lugar de comentar el fragmento.'],
            },
        ],
    },
];
