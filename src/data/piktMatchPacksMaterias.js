// Más packs de PiKT Match, por materias de PiKT. Mismo formato que piktMatchPacks.js.
// c('Nombre', 'icono', 'a | b | c') → categoría (los elementos se separan con «|», porque
// algunos llevan coma decimal). Al añadir, pasar el validador (scratchpad testMatch.mjs o el
// editor del juego): no puede haber un elemento que sirva para dos categorías.

const c = (nombre, icono, items, regla) => ({ nombre, icono, items: items.split('|').map(s => s.trim()).filter(Boolean), ...(regla ? { regla } : {}) });

export const PACKS_MATERIAS = [
    // ───────────── Matemáticas ─────────────
    {
        id: 'fracciones_equiv', titulo: 'Fracciones, decimales y %', materia: 'Matemáticas', etapa: 'Primaria · ESO', emoji: '½',
        ayuda: 'Junta las expresiones que valen lo mismo.',
        categorias: [
            c('Vale 1/2', '½', '1/2 | 0,5 | 50 % | 2/4 | 5/10 | 3/6 | 4/8 | 50/100 | 6/12 | 10/20', { tipo: 'valor', n: 0.5 }),
            c('Vale 1/4', '¼', '1/4 | 0,25 | 25 % | 2/8 | 3/12 | 25/100 | 4/16 | 5/20 | 10/40 | 6/24', { tipo: 'valor', n: 0.25 }),
            c('Vale 3/4', '¾', '3/4 | 0,75 | 75 % | 6/8 | 9/12 | 75/100 | 15/20 | 12/16 | 30/40 | 21/28', { tipo: 'valor', n: 0.75 }),
            c('Vale 1/5', '⅕', '1/5 | 0,2 | 20 % | 2/10 | 4/20 | 20/100 | 3/15 | 5/25 | 10/50 | 6/30', { tipo: 'valor', n: 0.2 }),
        ],
    },
    {
        id: 'tipos_numeros', titulo: 'Tipos de números', materia: 'Matemáticas', etapa: 'Primaria · ESO', emoji: '🔢',
        ayuda: 'Primos y cuadrados perfectos, positivos; los negativos y decimales van aparte.',
        categorias: [
            c('Números primos', 'P', '2 | 3 | 5 | 7 | 11 | 13 | 17 | 19 | 23 | 29 | 31 | 37'),
            c('Cuadrados perfectos', '²', '1 | 4 | 9 | 16 | 25 | 36 | 49 | 64 | 81 | 100 | 121 | 144'),
            c('Enteros negativos', '−', '−3 | −8 | −15 | −21 | −40 | −1 | −100 | −6 | −13 | −59'),
            c('Decimales', ',', '0,5 | 2,75 | 3,14 | 1,2 | 7,05 | 0,01 | 9,9 | 4,25 | 12,6 | 0,333'),
        ],
    },
    {
        id: 'geometria', titulo: 'Geometría', materia: 'Matemáticas', etapa: 'Primaria · ESO', emoji: '📐',
        categorias: [
            c('Polígonos', '⬠', 'triángulo | cuadrado | pentágono | hexágono | rombo | trapecio | octógono | romboide | heptágono | decágono'),
            c('Cuerpos geométricos', '🧊', 'cubo | esfera | cilindro | cono | pirámide | prisma | ortoedro | tetraedro | octaedro | dodecaedro'),
            c('Líneas', '／', 'recta | semirrecta | segmento | curva | paralelas | perpendiculares | secantes | poligonal | mediatriz | bisectriz'),
            c('Ángulos', '∠', 'agudo | obtuso | recto | llano | completo | consecutivos | adyacentes | complementarios | suplementarios | opuestos'),
        ],
    },
    {
        id: 'magnitudes', titulo: 'Magnitudes y unidades', materia: 'Matemáticas', etapa: 'Primaria', emoji: '📏',
        categorias: [
            c('Longitud', '📏', 'metro | kilómetro | centímetro | milímetro | decímetro | hectómetro | decámetro | pulgada | milla | micra'),
            c('Masa', '⚖️', 'gramo | kilogramo | tonelada | miligramo | centigramo | decigramo | hectogramo | onza | quintal | decagramo'),
            c('Capacidad', '🧪', 'litro | mililitro | centilitro | decilitro | hectolitro | kilolitro | decalitro | galón | pinta'),
            c('Tiempo', '⏱', 'segundo | minuto | hora | día | semana | mes | año | siglo | década | milenio | lustro'),
        ],
    },

    // ───────────── Lengua ─────────────
    {
        id: 'sinonimos', titulo: 'Sinónimos', materia: 'Lengua', etapa: 'Primaria', emoji: '🔁',
        ayuda: 'Junta palabras que significan lo mismo.',
        categorias: [
            c('Contento', '😊', 'alegre | feliz | dichoso | satisfecho | eufórico | jubiloso | radiante | gozoso | animado'),
            c('Triste', '😢', 'apenado | afligido | melancólico | abatido | desconsolado | apesadumbrado | decaído | cabizbajo | entristecido'),
            c('Grande', '🐘', 'enorme | gigante | inmenso | colosal | amplio | descomunal | vasto | gigantesco | monumental'),
            c('Pequeño', '🐜', 'diminuto | minúsculo | chico | menudo | ínfimo | reducido | mínimo | microscópico | pequeñito'),
        ],
    },
    {
        id: 'generos_literarios', titulo: 'Géneros y textos', materia: 'Lengua', etapa: 'ESO', emoji: '📚',
        categorias: [
            c('Lírica', '🌹', 'poema | soneto | oda | elegía | égloga | madrigal | haiku | verso | estrofa | rima'),
            c('Narrativa', '📖', 'novela | cuento | fábula | leyenda | mito | relato | narrador | microrrelato | epopeya | capítulo'),
            c('Teatro', '🎭', 'tragedia | comedia | drama | acto | escena | acotación | entremés | sainete | telón | monólogo'),
            c('Periodismo', '📰', 'noticia | reportaje | entrevista | editorial | crónica | columna | titular | crítica | artículo de opinión | cartas al director'),
        ],
    },
    {
        id: 'tiempos_verbales', titulo: 'Tiempos verbales', materia: 'Lengua', etapa: 'Primaria · ESO', emoji: '⏳',
        ayuda: 'Formas elegidas para que no coincidan en dos tiempos (sin «-amos» ni «-imos»).',
        categorias: [
            c('Presente', 'P', 'canto | comes | vive | estudiáis | salen | lee | juego | duermes | escribo | bailas'),
            c('Pretérito perfecto simple', 'PS', 'canté | comiste | vivió | estudiasteis | salieron | leyó | jugué | dormiste | escribió | bailaron'),
            c('Pretérito imperfecto', 'PI', 'cantaba | comías | vivía | estudiábamos | salíais | leían | jugaba | dormías | escribía | bailábamos'),
            c('Futuro', 'F', 'cantaré | comerás | vivirá | estudiaremos | saldréis | leerán | jugaré | dormirás | escribirá | bailaremos'),
        ],
    },

    // ───────────── Inglés ─────────────
    {
        id: 'english_verbs', titulo: 'Irregular verbs', materia: 'Inglés', etapa: 'Primaria · ESO', emoji: '🇬🇧',
        ayuda: 'Base form, past simple, past participle or -ing.',
        categorias: [
            c('Base form', '1', 'go | eat | write | take | see | speak | drive | give | break | choose'),
            c('Past simple', '2', 'went | ate | wrote | took | saw | spoke | drove | gave | broke | chose'),
            c('Past participle', '3', 'gone | eaten | written | taken | seen | spoken | driven | given | broken | chosen'),
            c('-ing form', 'ing', 'going | eating | writing | taking | seeing | speaking | driving | giving | breaking | choosing'),
        ],
    },
    {
        id: 'english_words', titulo: 'Word types', materia: 'Inglés', etapa: 'ESO', emoji: '🇬🇧',
        categorias: [
            c('Nouns', 'N', 'table | friendship | city | knowledge | window | holiday | teacher | river | music | idea'),
            c('Verbs', 'V', 'believe | arrive | explain | choose | forget | borrow | discover | imagine | decide | understand'),
            c('Adjectives', 'Adj', 'beautiful | happy | expensive | tall | dangerous | careful | noisy | polite | huge | lazy'),
            c('Prepositions', 'Prep', 'between | under | behind | among | through | beside | during | towards | without | above'),
        ],
    },
    {
        id: 'english_town', titulo: 'Family, jobs & town', materia: 'Inglés', etapa: 'Primaria', emoji: '🇬🇧',
        categorias: [
            c('Family', '👪', 'mother | uncle | cousin | grandmother | nephew | aunt | sister | grandson | daughter | brother'),
            c('Jobs', '👩‍⚕️', 'doctor | firefighter | engineer | nurse | pilot | farmer | lawyer | plumber | baker | dentist'),
            c('Places in town', '🏙️', 'library | hospital | bakery | museum | post office | station | bank | supermarket | cinema | park'),
            c('Weather', '⛅', 'sunny | rainy | windy | cloudy | snowy | foggy | storm | thunder | lightning | rainbow'),
        ],
    },

    // ───────────── Francés ─────────────
    {
        id: 'francais_vocab', titulo: 'Vocabulaire', materia: 'Francés', etapa: 'Primaria · ESO', emoji: '🇫🇷',
        categorias: [
            c('Animaux', '🐾', 'chien | chat | cheval | lapin | oiseau | poisson | vache | cochon | mouton | souris'),
            c('Nourriture', '🥐', 'pain | fromage | pomme | lait | beurre | gâteau | œuf | riz | confiture | jambon'),
            c('Vêtements', '👕', 'chemise | pantalon | jupe | robe | chaussures | chapeau | manteau | écharpe | chaussettes | pull'),
            c('École', '✏️', 'crayon | cahier | gomme | règle | stylo | cartable | trousse | tableau | professeur | ciseaux'),
        ],
    },
    {
        id: 'francais_verbes', titulo: 'Être, avoir, aller, faire', materia: 'Francés', etapa: 'ESO', emoji: '🇫🇷',
        ayuda: '¿De qué verbo es cada forma?',
        categorias: [
            c('être', 'ê', 'suis | es | est | sommes | êtes | sont | étais | serai | seront | été'),
            c('avoir', 'av', 'ai | as | a | avons | avez | ont | avais | aurai | auront | eu'),
            c('aller', 'al', 'vais | vas | va | allons | allez | vont | allais | irai | iront | allé'),
            c('faire', 'f', 'fais | fait | faisons | faites | font | faisais | ferai | feront | fasse | faisiez'),
        ],
    },

    // ───────────── Biología y Ciencias ─────────────
    {
        id: 'vertebrados', titulo: 'Animales vertebrados', materia: 'Biología y Ciencias', etapa: 'Primaria', emoji: '🦎',
        categorias: [
            c('Mamíferos', '🐄', 'perro | ballena | murciélago | delfín | vaca | caballo | león | canguro | ornitorrinco | foca'),
            c('Aves', '🐦', 'águila | gorrión | pingüino | loro | avestruz | búho | gallina | paloma | flamenco | colibrí'),
            c('Reptiles', '🦎', 'lagarto | serpiente | tortuga | cocodrilo | camaleón | iguana | gecko | víbora | caimán | dragón de Komodo'),
            c('Peces', '🐟', 'tiburón | salmón | atún | merluza | sardina | trucha | caballito de mar | raya | pez payaso | anguila'),
            c('Anfibios', '🐸', 'rana | sapo | salamandra | tritón | ajolote | cecilia | gallipato | sapo partero | rana toro'),
        ],
    },
    {
        id: 'invertebrados', titulo: 'Invertebrados', materia: 'Biología y Ciencias', etapa: 'Primaria · ESO', emoji: '🐞',
        categorias: [
            c('Insectos', '🐝', 'hormiga | abeja | mariposa | mosca | escarabajo | saltamontes | mosquito | libélula | mariquita | cucaracha'),
            c('Arácnidos', '🕷️', 'araña | escorpión | garrapata | ácaro | tarántula | viuda negra | opilión | araña lobo'),
            c('Crustáceos', '🦀', 'cangrejo | gamba | langosta | percebe | cochinilla de humedad | bogavante | langostino | cigala | nécora | krill'),
            c('Moluscos', '🐌', 'caracol | pulpo | calamar | mejillón | almeja | babosa | sepia | ostra | berberecho | nautilo'),
        ],
    },
    {
        id: 'ecosistemas', titulo: 'Cadenas tróficas', materia: 'Biología y Ciencias', etapa: 'Primaria · ESO', emoji: '🌿',
        categorias: [
            c('Productores', '🌱', 'alga | hierba | roble | trigo | musgo | helecho | girasol | pino | fitoplancton | manzano'),
            c('Herbívoros', '🐇', 'conejo | vaca | oveja | cebra | ciervo | jirafa | saltamontes | caracol | koala | elefante'),
            c('Carnívoros', '🐺', 'lobo | león | águila | tiburón | tigre | búho | orca | lince | cocodrilo | araña'),
            c('Descomponedores', '🍄', 'hongos | bacterias | moho | champiñón | lombriz de tierra | levaduras | setas | milpiés | cochinilla | escarabajo pelotero'),
        ],
    },

    // ───────────── Física y Química ─────────────
    {
        id: 'estados_materia', titulo: 'Estados de la materia', materia: 'Física y Química', etapa: 'Primaria · ESO', emoji: '🧊',
        ayuda: 'Sustancias a temperatura ambiente y cambios de estado.',
        categorias: [
            c('Sólidos', '🧱', 'hielo | roca | hierro | madera | sal | diamante | azúcar | oro | cera | vidrio'),
            c('Líquidos', '💧', 'agua | aceite | leche | mercurio | vinagre | alcohol | gasolina | zumo | miel | lava'),
            c('Gases', '💨', 'oxígeno | vapor de agua | helio | butano | dióxido de carbono | nitrógeno | hidrógeno | neón | aire | metano'),
            c('Cambios de estado', '🔄', 'fusión | solidificación | vaporización | condensación | sublimación | ebullición | evaporación | sublimación inversa | licuefacción | deposición'),
        ],
    },
    {
        id: 'elementos', titulo: 'Elementos y compuestos', materia: 'Física y Química', etapa: 'ESO', emoji: '⚗️',
        categorias: [
            c('Metales', 'M', 'hierro | cobre | oro | plata | sodio | aluminio | zinc | plomo | mercurio | calcio'),
            c('No metales', 'NM', 'oxígeno | carbono | nitrógeno | azufre | fósforo | cloro | flúor | yodo | hidrógeno | selenio'),
            c('Gases nobles', 'GN', 'helio | neón | argón | kriptón | xenón | radón | oganesón'),
            c('Compuestos', '⚛', 'agua | sal común | dióxido de carbono | amoníaco | metano | glucosa | ácido clorhídrico | óxido de hierro | bicarbonato | etanol'),
        ],
    },
    {
        id: 'unidades_fisica', titulo: 'Unidades de física', materia: 'Física y Química', etapa: 'ESO', emoji: '⚡',
        categorias: [
            c('Fuerza', 'F', 'newton | N | kilopondio | kp | dina | kN | kilonewton'),
            c('Energía', 'E', 'julio | J | caloría | kilocaloría | kWh | ergio | electronvoltio | kJ'),
            c('Potencia', 'P', 'vatio | W | kW | kilovatio | CV | caballo de vapor | MW | megavatio'),
            c('Presión', 'p', 'pascal | Pa | atmósfera | atm | bar | milibar | mmHg | hPa | hectopascal'),
        ],
    },

    // ───────────── Geografía e Historia ─────────────
    {
        id: 'etapas_historia', titulo: 'Etapas de la Historia', materia: 'Geografía e Historia', etapa: 'Primaria · ESO', emoji: '🏛️',
        categorias: [
            c('Prehistoria', '🦴', 'Paleolítico | Neolítico | Edad de los Metales | pinturas rupestres | dolmen | menhir | nómadas | Atapuerca | hacha de sílex | Altamira'),
            c('Edad Antigua', '🏺', 'Egipto | pirámides | Grecia | Roma | Julio César | Acrópolis | Imperio romano | faraón | Alejandro Magno | acueducto de Segovia'),
            c('Edad Media', '🏰', 'castillo | feudalismo | caballero | Al-Ándalus | Reconquista | catedral gótica | monasterio | Carlomagno | Alhambra | peste negra'),
            c('Edad Moderna', '⛵', 'Colón | Renacimiento | imprenta | Reyes Católicos | Felipe II | Barroco | Leonardo da Vinci | Carlos V | Ilustración | Cervantes'),
            c('Edad Contemporánea', '🚂', 'Revolución francesa | Napoleón | Revolución industrial | máquina de vapor | Primera Guerra Mundial | Constitución de 1978 | internet | llegada a la Luna | ferrocarril | Unión Europea'),
        ],
    },
    {
        id: 'geografia_espana', titulo: 'Geografía de España', materia: 'Geografía e Historia', etapa: 'Primaria · ESO', emoji: '🇪🇸',
        categorias: [
            c('Ríos', '🌊', 'Ebro | Tajo | Duero | Guadalquivir | Guadiana | Miño | Júcar | Segura | Nervión | Turia'),
            c('Relieve', '⛰️', 'Pirineos | Sistema Central | Sierra Nevada | Picos de Europa | Teide | Mulhacén | Aneto | Sistema Ibérico | Cordillera Cantábrica | Montes de Toledo'),
            c('Comunidades autónomas', '🗺️', 'Andalucía | Aragón | Cataluña | Galicia | Extremadura | Castilla y León | Asturias | Cantabria | Navarra | La Rioja'),
            c('Capitales de provincia', '🏙️', 'Zaragoza | Sevilla | Valladolid | Bilbao | Huesca | Teruel | Lugo | Cáceres | Toledo | Alicante'),
        ],
    },
    {
        id: 'continentes', titulo: 'Países y continentes', materia: 'Geografía e Historia', etapa: 'Primaria · ESO', emoji: '🌍',
        categorias: [
            c('Europa', '🇪🇺', 'Francia | Italia | Alemania | Portugal | Grecia | Noruega | Polonia | Suecia | Irlanda | Austria'),
            c('Asia', '🏯', 'China | Japón | India | Corea del Sur | Tailandia | Vietnam | Indonesia | Mongolia | Nepal | Filipinas'),
            c('África', '🦁', 'Marruecos | Egipto | Kenia | Nigeria | Sudáfrica | Etiopía | Senegal | Ghana | Argelia | Mali'),
            c('América', '🌎', 'México | Brasil | Argentina | Canadá | Perú | Chile | Colombia | Cuba | Estados Unidos | Uruguay'),
            c('Oceanía', '🦘', 'Australia | Nueva Zelanda | Fiyi | Papúa Nueva Guinea | Samoa | Tonga | Vanuatu | Kiribati | Islas Salomón | Tuvalu'),
        ],
    },

    // ───────────── Tecnología ─────────────
    {
        id: 'hardware', titulo: 'El ordenador', materia: 'Tecnología', etapa: 'Primaria · ESO', emoji: '💻',
        categorias: [
            c('Periféricos de entrada', '⌨️', 'teclado | ratón | escáner | micrófono | webcam | joystick | lector de barras | tableta digitalizadora | lápiz óptico'),
            c('Periféricos de salida', '🖨️', 'monitor | impresora | altavoces | auriculares | proyector | plóter | impresora 3D'),
            c('Almacenamiento', '💾', 'disco duro | SSD | memoria USB | tarjeta SD | DVD | CD | Blu-ray | disco externo | cinta magnética'),
            c('Dentro de la torre', '🧩', 'procesador | memoria RAM | placa base | tarjeta gráfica | fuente de alimentación | ventilador | disipador | tarjeta de red | chipset'),
        ],
    },
    {
        id: 'materiales', titulo: 'Materiales', materia: 'Tecnología', etapa: 'ESO', emoji: '🔩',
        categorias: [
            c('Metales', '🔩', 'hierro | acero | cobre | aluminio | bronce | latón | oro | estaño | titanio | plomo'),
            c('Plásticos', '🧴', 'PVC | polietileno | metacrilato | nailon | poliestireno | PET | teflón | baquelita | poliuretano | silicona'),
            c('Maderas', '🪵', 'pino | roble | haya | contrachapado | aglomerado | DM | nogal | balsa | chopo | cerezo'),
            c('Pétreos y cerámicos', '🧱', 'granito | mármol | pizarra | arcilla | ladrillo | porcelana | cemento | vidrio | yeso | azulejo'),
        ],
    },
    {
        id: 'circuitos', titulo: 'Circuitos eléctricos', materia: 'Tecnología', etapa: 'Primaria · ESO', emoji: '🔌',
        categorias: [
            c('Generadores', '🔋', 'pila | batería | dinamo | alternador | placa solar | aerogenerador | célula fotovoltaica | generador'),
            c('Receptores', '💡', 'bombilla | motor | timbre | LED | resistencia | altavoz | zumbador | radiador'),
            c('Control', '🎛️', 'interruptor | pulsador | conmutador | relé | potenciómetro | final de carrera | temporizador | transistor'),
            c('Protección', '🛡️', 'fusible | diferencial | magnetotérmico | toma de tierra | pararrayos | ICP'),
        ],
    },

    // ───────────── Plástica ─────────────
    {
        id: 'plastica_tecnicas', titulo: 'Técnicas y color', materia: 'Plástica', etapa: 'Primaria · ESO', emoji: '🎨',
        categorias: [
            c('Técnicas secas', '✏️', 'grafito | carboncillo | ceras duras | lápices de colores | pastel | sanguina | barra conté | tiza'),
            c('Técnicas húmedas', '🖌️', 'acuarela | témpera | óleo | acrílico | tinta china | gouache | fresco | aguada'),
            c('Colores cálidos', '🔥', 'rojo | naranja | amarillo | ocre | bermellón | siena | granate | carmín | dorado'),
            c('Colores fríos', '❄️', 'azul | verde | violeta | turquesa | cian | añil | ultramar | esmeralda | celeste'),
        ],
    },
    {
        id: 'arte_movimientos', titulo: 'Artistas y movimientos', materia: 'Plástica', etapa: 'ESO', emoji: '🖼️',
        categorias: [
            c('Renacimiento', '🏛️', 'Leonardo da Vinci | Miguel Ángel | Rafael | Botticelli | Tiziano | Durero | Donatello | Brunelleschi'),
            c('Barroco', '🕯️', 'Velázquez | Rubens | Caravaggio | Rembrandt | Murillo | Bernini | Zurbarán | Vermeer'),
            c('Impresionismo', '🌅', 'Monet | Renoir | Degas | Sisley | Pissarro | Berthe Morisot | Manet | Mary Cassatt'),
            c('Vanguardias', '🌀', 'Picasso | Dalí | Miró | Kandinsky | Mondrian | Magritte | Frida Kahlo | Pollock | Warhol'),
        ],
    },

    // ───────────── Música ─────────────
    {
        id: 'instrumentos', titulo: 'Familias de instrumentos', materia: 'Música', etapa: 'Primaria · ESO', emoji: '🎻',
        categorias: [
            c('Cuerda', '🎻', 'violín | viola | violonchelo | contrabajo | guitarra | arpa | laúd | ukelele | bandurria | mandolina'),
            c('Viento madera', '🪈', 'flauta travesera | clarinete | oboe | fagot | saxofón | flauta dulce | flautín | corno inglés'),
            c('Viento metal', '🎺', 'trompeta | trombón | trompa | tuba | fliscorno | bombardino | corneta | sousafón'),
            c('Percusión', '🥁', 'tambor | timbal | xilófono | platillos | triángulo | castañuelas | bombo | pandereta | marimba | cajón'),
        ],
    },
    {
        id: 'lenguaje_musical', titulo: 'Lenguaje musical', materia: 'Música', etapa: 'Primaria · ESO', emoji: '🎼',
        categorias: [
            c('Figuras', '♩', 'redonda | blanca | negra | corchea | semicorchea | fusa | semifusa | garrapatea'),
            c('Notas', '🎵', 'do | re | mi | fa | sol | la | si'),
            c('Dinámica', '🔊', 'piano | forte | mezzoforte | pianissimo | fortissimo | crescendo | diminuendo | sforzando'),
            c('Tempo', '⏱', 'allegro | andante | adagio | presto | lento | moderato | largo | vivace | accelerando | ritardando'),
        ],
    },

    // ───────────── Educación Física ─────────────
    {
        id: 'deportes', titulo: 'Deportes', materia: 'Educación Física', etapa: 'Primaria · ESO', emoji: '⚽',
        categorias: [
            c('De equipo', '⚽', 'fútbol | baloncesto | balonmano | voleibol | rugby | hockey | waterpolo | béisbol'),
            c('De raqueta', '🎾', 'tenis | pádel | bádminton | tenis de mesa | squash | frontenis'),
            c('De combate', '🥋', 'judo | kárate | taekwondo | boxeo | esgrima | lucha libre | sumo'),
            c('Individuales', '🏃', 'atletismo | natación | gimnasia | ciclismo | esquí | escalada | triatlón | patinaje | golf | tiro con arco'),
        ],
    },
    {
        id: 'cuerpo_ejercicio', titulo: 'Cuerpo y ejercicio', materia: 'Educación Física', etapa: 'Primaria · ESO', emoji: '💪',
        categorias: [
            c('Huesos', '🦴', 'fémur | tibia | húmero | radio | cúbito | clavícula | escápula | esternón | peroné | rótula'),
            c('Músculos', '💪', 'bíceps | tríceps | cuádriceps | gemelos | deltoides | pectoral | glúteo | abdominales | isquiotibiales | trapecio'),
            c('Articulaciones', '🦵', 'rodilla | codo | hombro | cadera | tobillo | muñeca | nudillo | mandíbula'),
            c('Capacidades físicas', '⚡', 'fuerza | resistencia | velocidad | flexibilidad | coordinación | equilibrio | agilidad | potencia'),
        ],
    },

    // ───────────── Tutoría ─────────────
    {
        id: 'emociones', titulo: 'Emociones', materia: 'Tutoría', etapa: 'Primaria · ESO', emoji: '💬',
        ayuda: '¿A qué emoción básica pertenece cada palabra?',
        categorias: [
            c('Alegría', '😄', 'contento | ilusionado | entusiasmado | orgulloso | eufórico | satisfecho | divertido | optimista'),
            c('Tristeza', '😔', 'apenado | desanimado | melancólico | nostálgico | decepcionado | abatido | desilusionado | dolido'),
            c('Miedo', '😨', 'asustado | nervioso | preocupado | inseguro | aterrado | angustiado | ansioso | intranquilo'),
            c('Enfado', '😠', 'furioso | irritado | molesto | frustrado | indignado | rabioso | resentido | enojado'),
        ],
    },
    {
        id: 'habitos', titulo: 'Hábitos saludables', materia: 'Tutoría', etapa: 'Primaria', emoji: '🍎',
        categorias: [
            c('Alimentación', '🥗', 'fruta | verdura | legumbres | beber agua | desayunar bien | pescado | frutos secos | cinco comidas'),
            c('Descanso', '😴', 'dormir 9 horas | apagar pantallas | rutina de sueño | relajación | leer antes de dormir | siesta corta'),
            c('Higiene', '🧼', 'ducharse | lavarse las manos | cepillarse los dientes | cortarse las uñas | ropa limpia | peinarse | hilo dental'),
            c('Ejercicio', '🚴', 'caminar | correr | bailar | montar en bici | nadar | saltar a la comba | estiramientos | jugar al aire libre'),
        ],
    },
];
