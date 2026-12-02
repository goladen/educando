// Palabras del modo Reto de VaniLa (4 a 10 letras), elegidas a mano: comunes, sin nombres
// propios ni formas raras. Se agrupan solas por número de letras: para añadir más basta con
// escribirlas (con su tilde) en la lista de su idioma.
import { baseDe, barajar } from '../utils/diccionarios';

export const RETO_MIN = 4;
export const RETO_MAX = 10;

const LISTAS = {
    es: `
        casa mesa gato luna pato mano agua fuego lobo vaso pelo dedo nube hoja flor árbol isla lago foca rana toro vaca pera piña kiwi sopa queso leche
        arco beso bota boca cama cine copa cubo dado faro gota hilo jugo lápiz lata leña mapa mono nido nieve oído reloj rojo ropa sapo seda silla taza tela tren vela yate rey hueso codo café sofá maíz país raíz león
        playa barco fruta libro perro tigre cebra verde negro limón melón fresa mango carta papel pluma regla plaza calle torre reina bruja globo pelota piano radio avión camión móvil cielo tierra lluvia viento trueno huevo carne arroz pollo aceite sal azúcar
        noche tarde ciudad pueblo bosque puente camino jardín ventana puerta espejo cocina cuchara tenedor plato botella martes sábado verano otoño primavera invierno número letra suma resta sueño coche llave mundo hielo oveja burro ratón conejo caballo gallina
        tomate patata lechuga cebolla pepino naranja manzana plátano cereza sandía ciruela tijeras pizarra cuaderno mochila estuche colegio maestro alumno lección examen deporte fútbol tenis espada castillo príncipe princesa dragón gigante pirata tesoro música guitarra trompeta violín tambor planeta estrella cometa cohete satélite camisa zapato abrigo bufanda guante corbata
        cabeza cuello hombro pierna rodilla corazón pulmón cerebro estómago hermano hermana abuelo familia vecino médico policía bombero panadero carpintero jardinero cocinero peluquero enfermero profesora estudiante científico
        tortuga serpiente elefante cocodrilo delfín ballena tiburón pingüino mariposa hormiga araña abeja jirafa canguro leopardo avestruz gorila camello murciélago caracol cangrejo pulpo medusa
        montaña océano desierto volcán cascada tormenta terremoto relámpago arcoíris universo galaxia gravedad energía oxígeno hidrógeno metal madera plástico cristal pintura escultura fotografía biblioteca diccionario
        teléfono ordenador pantalla teclado impresora televisión bicicleta motocicleta autobús tranvía helicóptero submarino aeropuerto carretera semáforo edificio escalera ascensor habitación calendario aventura alegría amistad tristeza sorpresa victoria secreto historia geografía lenguaje palabra párrafo pregunta respuesta problema solución
        triángulo cuadrado rectángulo círculo fracción ecuación división hospital farmacia mercado panadería zapatería librería restaurante chocolate caramelo galleta mermelada ensalada bocadillo tortilla macarrón espagueti zanahoria calabaza berenjena espinaca aceituna almendra garbanzo
        paraguas sombrero pantalón calcetín camiseta chaqueta bañador cinturón uniforme pulsera pendiente almohada lámpara alfombra cortina armario frigorífico lavadora aspiradora microondas cuchillo servilleta campamento excursión linterna brújula mercurio telescopio microscopio termómetro
        democracia parlamento presidente ciudadano república gobierno alcalde justicia literatura matemática naturaleza ecosistema vegetación temperatura atmósfera meteorito astronauta astronomía experimento laboratorio tecnología electrónica dinosaurio hipopótamo rinoceronte chimpancé saltamontes luciérnaga golondrina escarabajo
        baloncesto voleibol gimnasia atletismo natación ciclismo montañismo entrenador deportista campeonato medalla carrera equipo partido árbitro portero delantero futbolista periodista fontanero arquitecto ingeniero secretario traductora fotógrafo veterinario electricista
        cumpleaños felicidad esperanza generosidad solidaridad creatividad curiosidad inteligencia importante impresionante divertido peligroso silencioso misterioso maravilloso tranquilo orgulloso amarillo transparente fantástico magnífico increíble diferente
        mantequilla melocotón albaricoque frambuesa arándano mandarina remolacha mayonesa hamburguesa ingrediente receta postre desayuno merienda almuerzo cena bizcocho rosquilla empanada
        rascacielos monumento catedral acueducto pirámide escenario espectáculo personaje novelista escritora protagonista narración poesía comedia tragedia orquesta partitura saxofón castañuela pandereta clarinete
        generación asignatura ortografía gramática vocabulario sustantivo pronombre adjetivo verbo adverbio porcentaje perímetro superficie kilómetro centímetro horizontal vertical paralela
        carnívoro herbívoro mamífero reptil anfibio esqueleto músculo digestivo circulación respiración nutrición vitamina proteína vacuna medicina ambulancia tratamiento
        manantial cordillera península continente hemisferio archipiélago acantilado hidrología precipicio glaciar laguna pantano marisma sembrado cosecha agricultor ganadero pescador cazador
        ilusionista fotocopia voluntario pasaporte maletín equipaje pasajero autopista gasolina motorista conductor locomotora ferrocarril terminal hotelero turismo vacaciones
        destornillador herramienta martillo tornillo alicate cerradura candado chimenea calefacción ventilador radiador bombilla interruptor enchufe manguera regadera invernadero maceta margarita amapola
        resultado comprensión evaluación competencia aprendizaje recompensa adivinanza trabalenguas crucigrama rompecabezas marioneta muñeco juguete trompo canica videojuego astrología filosofía psicología percepción importancia abecedario abundancia aceleración acordeón adolescente alimentación almacén ambientador animadora aniversario aplicación apartamento argumento autoridad bailarina carpintería cazadora cigüeña claridad colección compañía conciencia confianza conquista consonante contenedor corriente costumbre cucaracha desarrollo descuento despedida dirección disciplina educación ejercicio elegancia empresario enciclopedia escalofrío estornudo etiqueta expedición explosión fabricante fertilidad fontanería fotógrafa ganadería hermosura honestidad humanidad identidad imaginación independiente industria influencia instrumento invitación invisible juventud kilogramo lavavajillas legumbre limonada literario luminoso mayúscula minúscula mensajero ministerio movimiento nacimiento navegación nocturno obediencia operación ordenanza paciencia paisajista paracaídas pasatiempo peluquería perfección permanente planetario plantación población prehistoria prisionero producción profesión promesa publicidad reciclaje recreativo reflexión reportero reservado satisfecho seguridad semicírculo sentimiento simpático subterráneo suficiente televisor terrestre transporte universidad vegetariano velocidad ventanilla vestimenta voluntad
    `,
    ca: `
        casa taula gat lluna mar aigua foc llop got pèl dit núvol fulla flor arbre illa llac foca toro vaca pera sopa llet arc bota boca dau fred gota fil mapa niu neu roba tren vela rei cafè sofà país blat peix tard poma pare mare peus cama nas dent porc gall ànec drac cova camí rosa verd blau groc text full nord cost riu mel oli sal pa dona home cine mico seda rata aula cor pont fusta
        platja vaixell fruita llibre gos tigre zebra negre llimó meló maduixa carta paper ploma regle plaça carrer torre reina bruixa globus pilota piano ràdio avió camió mòbil terra pluja vent tro ous carn arròs sucre nit tarda ciutat poble bosc jardí finestra porta mirall cuina cullera plat dijous estiu tardor hivern número lletra suma resta clau món gel ovella ruc ratolí conill cavall gallina cadira llapis cotxe
        tomàquet patata enciam ceba cogombre taronja plàtan cirera síndria tisores pissarra quadern motxilla estoig escola mestre alumne lliçó examen esport futbol tennis espasa castell príncep princesa drac gegant pirata tresor música guitarra trompeta violí tambor planeta estrella cometa coet satèl·lit camisa sabata abric bufanda guant corbata barret
        cap coll espatlla genoll pulmó cervell estómac germà germana família veí metge policia bomber forner fuster jardiner cuiner perruquer infermer professora estudiant científic
        tortuga serp elefant cocodril dofí balena tauró pingüí papallona formiga aranya abella girafa cangur lleopard estruç goril·la camell cargol cranc pop medusa
        muntanya oceà desert volcà cascada tempesta terratrèmol univers galàxia gravetat energia oxigen hidrogen metall plàstic vidre pintura escultura fotografia biblioteca diccionari
        telèfon ordinador pantalla teclat impressora televisió bicicleta motocicleta autobús tramvia helicòpter submarí aeroport carretera semàfor edifici escala ascensor habitació calendari aventura alegria amistat tristesa sorpresa victòria secret història geografia llenguatge paraula paràgraf pregunta resposta problema solució
        triangle quadrat rectangle cercle fracció equació divisió hospital farmàcia mercat fleca sabateria llibreria restaurant xocolata caramel galeta melmelada amanida entrepà truita macarró pastanaga carbassa albergínia espinac ametlla cigró
        paraigua pantaló mitjó samarreta jaqueta banyador cinturó uniforme polsera coixí llum catifa cortina armari nevera rentadora aspiradora microones ganivet tovalló forquilla ampolla campament excursió llanterna brúixola telescopi microscopi termòmetre
        democràcia parlament president ciutadà república govern alcalde justícia literatura matemàtica naturalesa ecosistema vegetació temperatura atmosfera meteorit astronauta astronomia experiment laboratori tecnologia dinosaure hipopòtam rinoceront ximpanzé oreneta escarabat
        bàsquet gimnàstica atletisme natació ciclisme entrenador esportista campionat medalla cursa equip partit àrbitre porter davanter futbolista periodista lampista arquitecte enginyer secretari fotògraf veterinari electricista
        aniversari felicitat esperança creativitat curiositat important divertit perillós silenciós misteriós meravellós tranquil orgullós transparent fantàstic magnífic increïble diferent
        mantega préssec albercoc gerd mandarina remolatxa maionesa hamburguesa ingredient recepta postres esmorzar berenar dinar sopar
        monument catedral aqüeducte piràmide escenari espectacle personatge escriptora narració poesia comèdia tragèdia orquestra partitura pandereta clarinet
        generació assignatura ortografia gramàtica vocabulari substantiu pronom adjectiu verb adverbi percentatge perímetre superfície quilòmetre centímetre horitzontal vertical
        mamífer rèptil amfibi esquelet múscul digestiu circulació respiració nutrició vitamina proteïna vacuna medicina ambulància tractament
        serralada península continent hemisferi arxipèlag precipici glacera pantà collita agricultor ramader pescador caçador passaport equipatge passatger autopista gasolina motorista conductor locomotora terminal turisme vacances
        martell cargol pany xemeneia calefacció ventilador radiador bombeta endoll mànega margarida rosella resultat avaluació aprenentatge recompensa endevinalla titella joguina ninot baldufa filosofia psicologia importància abecedari abundància acordió adolescent alimentació magatzem aplicació apartament argument autoritat ballarina col·lecció companyia confiança conquesta consonant corrent costum descompte direcció disciplina educació exercici elegància empresari enciclopèdia etiqueta expedició explosió fabricant humanitat identitat imaginació indústria influència instrument invitació invisible joventut quilogram llegum llimonada majúscula minúscula missatger moviment naixement navegació operació paciència paracaigudes població presoner producció professió promesa publicitat reciclatge reflexió seguretat suficient terrestre transport universitat velocitat voluntat treballador pastisseria perruqueria peixateria carnisseria descobriment diumenge divendres primavera setmana dissabte dimecres
    `,
    en: `
        book tree fish bird moon star milk cake door hand foot blue green king ball bell boat bone bread card cave city coat corn desk duck farm fire flag food frog game gate gift girl goat gold hair hill home horse jump kite lake lamp leaf lion map mouth nest nose park pear pink rain ring road rock rose sand ship shoe snow song soup tail team time town wind wolf wood word year
        apple beach black bread brown chair child clock cloud dance dream earth fruit ghost glass grape grass heart house juice knife lemon light lunch magic money month mouse music night ocean paint paper party phone piano plane plant plate queen river robot salad shark sheep shirt skirt smile snake space spoon stone storm sugar table tiger tooth train truck uncle voice watch water whale wheel white world zebra
        animal autumn banana bakery basket bottle bridge bright butter button camera candle carrot castle cheese cherry church circle coffee cookie desert dinner doctor dragon engine family father finger flower forest friend garden giraffe guitar hammer island jacket jungle kitten ladder letter lizard market mirror monkey mother museum number orange pencil pepper pirate planet pocket potato purple rabbit record rocket school silver sister spider spring square street summer sunset tomato travel turtle violin window winter wizard yellow
        airport amazing balloon banquet bedroom bicycle blanket brother cabbage captain chapter chicken citizen climate college compass concert cottage country crystal cushion diamond dolphin drawing evening example factory farmer feather festival fiction fishing foreign freedom garbage giraffe grammar hamster holiday journey justice kitchen leather library luggage machine message morning mystery network octopus orchard ostrich painter panther parents penguin picture popcorn present problem program pumpkin pyramid quality quarter rainbow reading reptile sandals science science seaside section serious sharing shelter sparrow stadium station student subject sunrise teacher theatre thunder tourist traffic trumpet uniform vehicle village volcano weather website
        activity aeroplane airplane alphabet aquarium baseball birthday building business butterfly calendar campfire cardigan children computer creature cucumber daughter decision delivery dinosaur distance document elephant elevator engineer envelope exercise explorer festival fireworks football fountain geometry grateful hospital keyboard kangaroo language lemonade magazine magician medicine midnight mosquito mountain multiply musician necklace notebook opposite painting passport pavement platform pleasure question sandwich scissors shoulder skeleton snowball squirrel starfish sunshine surprise swimming teaching thousand together tomorrow treasure triangle umbrella universe vacation vegetable wardrobe yesterday
        adventure afternoon algorithm ambulance astronaut attention beautiful breakfast butterfly celebrate chemistry chocolate cleverness classroom community confident crocodile dangerous democracy different direction discovery education emergency equipment excellent factories furniture geography grandfather guitarist happiness headphone hurricane important introduce invention invisible jellyfish knowledge landscape limousine machinery moonlight newspaper orchestra parachute passenger pineapple political porcupine professor pollution raspberry rectangle reference satellite secretary signature snowflake spaceship spaghetti submarine sunflower telephone telescope tradition transport universal vegetable volunteer waterfall wonderful
        ambassador aquamarine artificial assessment attraction autobiography basketball background biological blackboard blackberry boyfriend calculator conclusion confidence connection controller creativity curriculum dictionary decoration definition department depression difference earthquake efficiency electrical electronic engagement expedition experience experiment eyewitness foundation friendship generation government graduation helicopter hemisphere historical housekeeper illustrate impressive importance impossible incredible individual industrial instrument investment laboratory leadership literature lighthouse management mechanical medication membership microphone microscope motorcycle multimedia navigation obligation occupation opposition paragraph particular percentage permission personality photograph playground population possession prediction presenter production profession punishment reflection relaxation renaissance reputation restaurant revolution scientific strawberry supermarket technology television temperature thermometer toothbrush tournament trampoline transition understand university vegetarian vocabulary volleyball watermelon wheelchair
    `,
    fr: `
        chat lune main loup lait eau pain pont livre mer vent rose bleu vert noir gris roue rue sac lit vie mois jour nuit nez dent pied dos bras rire ami père mère fils fille lion ours âne porc coq cerf tour gare port parc film jeu note mot verbe rêve fête cage clou drap four lampe pluie neige bois miel café sel thé riz pâte noix robe lac île
        arbre fleur pomme poire fraise melon citron banane tigre zèbre singe mouton vache poule lapin souris tortue table chaise porte rouge jaune blanc orage nuage soleil terre étoile plage sable monde école élève stylo papier crayon règle carte image piano radio train avion moto vélo bateau route place ville jardin forêt herbe champ ferme reine prince magie trésor pirate dragon fleuve verre tasse sucre crème poulet salade tomate carotte oignon gâteau viande beurre fromage chemise jupe veste gants chaussure chapeau manteau écharpe
        cheval canard poisson oiseau serpent baleine dauphin requin pingouin papillon fourmi abeille girafe éléphant crocodile kangourou léopard gorille chameau escargot crabe pieuvre méduse hérisson écureuil grenouille
        montagne océan désert volcan cascade tempête univers galaxie gravité énergie oxygène hydrogène métal plastique peinture sculpture photographie bibliothèque dictionnaire téléphone ordinateur clavier imprimante télévision bicyclette autobus tramway hélicoptère aéroport bâtiment escalier ascenseur chambre calendrier aventure amitié tristesse surprise victoire secret histoire géographie langage parole paragraphe question réponse problème solution
        triangle carré rectangle cercle fraction équation division hôpital pharmacie marché boulangerie librairie restaurant chocolat caramel biscuit confiture sandwich omelette macaroni citrouille aubergine épinard amande
        parapluie pantalon chaussette maillot ceinture uniforme bracelet oreiller tapis rideau armoire cuisine fourchette cuillère couteau serviette bouteille campement excursion lanterne boussole télescope microscope thermomètre
        démocratie parlement président citoyen république gouvernement justice littérature mathématique écosystème végétation température atmosphère météorite astronaute astronomie expérience laboratoire technologie dinosaure rhinocéros chimpanzé hirondelle scarabée
        basket gymnastique athlétisme natation cyclisme entraîneur sportif championnat médaille course équipe arbitre gardien attaquant footballeur journaliste plombier architecte ingénieur secrétaire photographe vétérinaire électricien
        anniversaire bonheur espoir créativité curiosité important dangereux silencieux mystérieux merveilleux tranquille transparent fantastique magnifique incroyable différent
        abricot framboise mandarine betterave mayonnaise hamburger ingrédient recette dessert déjeuner goûter dîner pêche cerise raisin ananas
        monument cathédrale aqueduc pyramide spectacle personnage écrivain narration poésie comédie tragédie orchestre partition trompette violon guitare tambour clarinette
        génération orthographe grammaire vocabulaire pronom adjectif adverbe pourcentage périmètre surface kilomètre centimètre horizontal vertical mammifère reptile squelette muscle digestif circulation respiration nutrition vitamine protéine vaccin médecine ambulance traitement
        continent hémisphère archipel précipice glacier récolte agriculteur pêcheur chasseur passeport bagage passager autoroute essence conducteur locomotive terminal tourisme vacances
        marteau serrure cheminée chauffage ventilateur radiateur ampoule arrosoir marguerite résultat évaluation récompense devinette poupée jouet philosophie psychologie importance abondance accordéon adolescent alimentation magasin application appartement argument autorité danseuse collection compagnie confiance conquête consonne courant coutume direction discipline éducation exercice élégance entreprise étiquette expédition explosion fabricant humanité identité imagination industrie influence instrument invitation invisible jeunesse kilogramme légume limonade majuscule minuscule messager mouvement naissance navigation opération patience parachute population prisonnier production profession promesse publicité recyclage réflexion sécurité suffisant terrestre transport université vitesse volonté boulanger pâtisserie poissonnerie boucherie découverte dimanche vendredi printemps semaine samedi mercredi professeur infirmier coiffeuse cuisinière jardinier mécanicien musicienne camion voiture fenêtre maison famille cousin enfant grand tableau cahier trousse classe leçon examen calcul nombre lettre phrase
    `,
};

const grupos = {};
// { 4: [...], 5: [...], … 10: [...] }
export const palabrasReto = (idioma) => {
    if (!grupos[idioma]) {
        const g = {};
        for (const p of new Set((LISTAS[idioma] || LISTAS.es).trim().split(/\s+/))) {
            if (p.includes('·')) continue;
            const n = baseDe(p, idioma).length;
            if (n >= RETO_MIN && n <= RETO_MAX) (g[n] = g[n] || []).push(p);
        }
        grupos[idioma] = g;
    }
    return grupos[idioma];
};

// Palabra de n letras, evitando las que han salido hace poco en este navegador.
export const elegirPalabraReto = (idioma, n) => {
    const lista = palabrasReto(idioma)[n];
    const clave = `pikt_vanila_reto_${idioma}`;
    let vistas = {};
    try { vistas = JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch { /* sin almacenamiento */ }
    const recientes = Array.isArray(vistas[n]) ? vistas[n] : [];
    const libres = lista.filter(p => !recientes.includes(p));
    const palabra = barajar(libres.length ? libres : lista)[0];
    try { localStorage.setItem(clave, JSON.stringify({ ...vistas, [n]: [...recientes, palabra].slice(-Math.floor(lista.length * 0.6)) })); } catch { /* sin almacenamiento */ }
    return palabra;
};

// Letras desordenadas (sin tilde), de forma que no se lea ya una palabra.
export const desordenar = (palabra, dicc) => {
    const base = baseDe(palabra, dicc.idioma);
    let letras = [...base];
    for (let k = 0; k < 80; k++) {
        letras = barajar([...base]);
        const s = letras.join('');
        if (s !== base && !dicc.formas.has(s)) break;
    }
    return letras;
};
