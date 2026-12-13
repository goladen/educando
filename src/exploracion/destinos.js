// Misión Sistema Solar — datos reales de los destinos (ruta de exploración).
// Distancias «entre órbitas» = |distancia media al Sol − 1 UA| (las mismas que usa el simulador del Sistema Solar).
// diaSolarH: lo que dura de verdad un ciclo de luz-oscuridad (en Mercurio y Venus es muy distinto de la rotación).
import mercuryUrl from '../assets/solar/mercury.jpg';
import venusUrl from '../assets/solar/venus.jpg';
import earthUrl from '../assets/solar/earth.jpg';
import marsUrl from '../assets/solar/mars.jpg';
import jupiterUrl from '../assets/solar/jupiter.jpg';
import saturnUrl from '../assets/solar/saturn.jpg';
import uranusUrl from '../assets/solar/uranus.jpg';
import neptuneUrl from '../assets/solar/neptune.jpg';
import moonUrl from '../assets/solar/moon.jpg';

export const TEX_TIERRA = earthUrl;
export const G_TIERRA = 9.81;
export const R_TIERRA = 6371;
export const IRRADIANCIA_TIERRA = 1361; // W/m² a 1 UA (constante solar)

// Opciones de las decisiones: { t: texto, ok: bool, por: explicación (sobre todo de las incorrectas) }
export const DESTINOS = [
    {
        id: 'Luna', nombre: 'La Luna', corto: 'la Luna', emoji: '🌕', tex: moonUrl, color: '#cfcfcf',
        tipo: 'satelite', tipoTxt: 'Satélite rocoso de la Tierra',
        radioKm: 1737.4, gravedad: 1.62, ua: 1, distKm: 384400, unidadViaje: 'h',
        rotacionH: 655.7, diaSolarH: 708.7, anioDias: 27.3, anioTxt: 'Da una vuelta a la Tierra cada 27,3 días',
        temp: '127 °C de día · −173 °C de noche', atmosfera: 'Prácticamente ninguna (vacío)', presion: '0 bar',
        superficie: true, lunas: '—', luna: null,
        curiosidad: 'Es el único lugar fuera de la Tierra que han pisado personas (Apolo, 1969-1972). En los cráteres del polo sur hay hielo de agua en sombra permanente.',
        descenso: {
            ambito: 'Tecnología',
            pregunta: 'La Luna no tiene atmósfera. ¿Cómo aterriza el módulo con suavidad?',
            opciones: [
                { t: 'Encendiendo retrocohetes que frenan la caída hasta posarse', ok: true, por: 'Sin aire no hay rozamiento: solo el empuje de los motores puede frenar la nave (así bajó el Eagle del Apolo 11).' },
                { t: 'Con un gran paracaídas', ok: false, por: 'Un paracaídas necesita aire que lo frene. En el vacío no se abre ni frena nada.' },
                { t: 'Planeando con alas como un avión', ok: false, por: 'Las alas generan sustentación gracias al aire. Sin atmósfera no sirven.' },
                { t: 'Con un escudo térmico que frena por rozamiento', ok: false, por: 'El escudo térmico frena rozando con la atmósfera. En la Luna no la hay.' },
            ],
        },
        energia: {
            pregunta: 'En el ecuador lunar la noche dura unas 354 horas (casi 15 días). ¿Qué sistema de energía eliges para la base?',
            opciones: [
                { t: 'Paneles solares en el borde de un cráter polar, que recibe luz casi siempre, más baterías', ok: true, por: 'En algunos bordes de cráteres del polo sur el Sol casi nunca se pone: los paneles producen casi todo el tiempo.' },
                { t: 'Solo paneles solares en el ecuador, sin baterías', ok: false, por: 'Pasarías casi 15 días seguidos a oscuras y sin energía.' },
                { t: 'Aerogeneradores', ok: false, por: 'Sin atmósfera no hay viento.' },
                { t: 'Una presa hidroeléctrica', ok: false, por: 'No hay agua líquida en la superficie.' },
            ],
        },
        alimentos: {
            pregunta: 'Para cultivar en la base lunar, ¿qué solución es viable?',
            opciones: [
                { t: 'Invernadero presurizado con luces LED, cultivo hidropónico y agua del hielo polar', ok: true, por: 'Las plantas necesitan luz, agua, CO₂, nutrientes y una temperatura suave: el módulo cerrado se lo da todo y el hielo polar aporta el agua.' },
                { t: 'Sembrar directamente en el suelo lunar al aire libre', ok: false, por: 'Sin aire ni presión el agua hierve y se congela; además la temperatura pasa de 127 °C a −173 °C.' },
                { t: 'Cultivar solo de noche para evitar el calor', ok: false, por: 'Sin luz no hay fotosíntesis y la noche lunar es gélida (−173 °C).' },
                { t: 'No hace falta: la Luna tiene oxígeno y agua en su atmósfera', ok: false, por: 'La Luna prácticamente no tiene atmósfera.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En la superficie, junto a un cráter del polo sur, con los módulos cubiertos de regolito', ok: true, por: 'El hielo del polo da agua y oxígeno, y la capa de regolito (polvo lunar) protege de la radiación y de los micrometeoritos.' },
                { t: 'Flotando en la atmósfera lunar', ok: false, por: 'La Luna no tiene atmósfera en la que flotar.' },
                { t: 'En el centro de la cara visible, sin protección', ok: false, por: 'Sin cubrir, la radiación y los cambios de temperatura dañarían a la tripulación.' },
                { t: 'En una luna de la Luna', ok: false, por: 'La Luna no tiene satélites.' },
            ],
            lab: 'superficie', labTxt: 'Base en cráter polar cubierta de regolito',
        },
    },
    {
        id: 'Marte', nombre: 'Marte', corto: 'Marte', emoji: '🔴', tex: marsUrl, color: '#c1440e',
        tipo: 'rocoso', tipoTxt: 'Planeta rocoso (terrestre)',
        radioKm: 3389.5, gravedad: 3.71, ua: 1.524, distKm: 78300000, unidadViaje: 'd',
        rotacionH: 24.62, diaSolarH: 24.66, anioDias: 687,
        temp: '−63 °C de media (de 20 °C a −125 °C)', atmosfera: 'Muy fina: 95 % de CO₂', presion: '0,006 bar',
        superficie: true, lunas: '2 (Fobos y Deimos)', luna: null,
        curiosidad: 'Tiene el volcán más alto del sistema solar, el Monte Olimpo (22 km). Su color rojo se debe al óxido de hierro del suelo.',
        descenso: {
            ambito: 'Tecnología',
            pregunta: 'La atmósfera de Marte es 100 veces más fina que la de la Tierra. ¿Cómo aterrizas?',
            opciones: [
                { t: 'Escudo térmico, paracaídas supersónico y retrocohetes al final', ok: true, por: 'El aire marciano frena algo pero no lo suficiente: hay que combinar los tres sistemas (como el rover Perseverance).' },
                { t: 'Solo con un paracaídas, como en la Tierra', ok: false, por: 'La atmósfera es tan fina que el paracaídas no frena bastante: la nave chocaría a cientos de km/h.' },
                { t: 'Sin frenar: la gravedad de Marte es muy baja', ok: false, por: 'La nave llega a unos 20 000 km/h. Aunque la gravedad sea baja, hay que frenar.' },
                { t: 'Amerizando en un océano marciano', ok: false, por: 'Hoy en Marte no hay agua líquida en la superficie.' },
            ],
        },
        energia: {
            pregunta: 'En Marte hay tormentas de polvo que pueden tapar el Sol durante semanas. ¿Qué sistema eliges?',
            opciones: [
                { t: 'Paneles solares más un generador nuclear de apoyo', ok: true, por: 'Llega menos de la mitad de luz que a la Tierra y el polvo puede tapar los paneles: un sistema nuclear (como el del rover Curiosity) asegura la energía.' },
                { t: 'Aerogeneradores gigantes', ok: false, por: 'El aire es tan poco denso que, aunque sople fuerte, apenas mueve las aspas.' },
                { t: 'Solo paneles solares, sin limpiar ni respaldo', ok: false, por: 'Una tormenta de polvo dejaría la base sin energía (le pasó al rover Opportunity).' },
                { t: 'Energía de las mareas', ok: false, por: 'No hay océanos.' },
            ],
        },
        alimentos: {
            pregunta: 'El suelo de Marte contiene percloratos (sales tóxicas). ¿Cómo producirás alimentos?',
            opciones: [
                { t: 'Invernaderos presurizados semienterrados con hidroponía (o lavando antes el suelo)', ok: true, por: 'La hidroponía no usa el suelo tóxico; el invernadero da presión, calor y aire, y enterrarlo protege de la radiación.' },
                { t: 'Sembrar patatas al aire libre en el suelo marciano', ok: false, por: 'Con −63 °C, casi sin presión y con percloratos, las plantas morirían.' },
                { t: 'Las plantas no necesitan CO₂, así que da igual el aire', ok: false, por: 'Al revés: necesitan CO₂ para la fotosíntesis. El problema de Marte es la presión, el frío y la radiación.' },
                { t: 'Cazar animales marcianos', ok: false, por: 'No se conoce vida en Marte.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En la superficie, con módulos sellados cubiertos de regolito o en un tubo de lava', ok: true, por: 'Marte no tiene campo magnético global: la radiación llega al suelo. Cubrirse de regolito o meterse en una cueva volcánica protege a la tripulación.' },
                { t: 'En la cima del Monte Olimpo para estar más cerca del Sol', ok: false, por: '22 km no cambian nada la distancia al Sol y allí la presión es aún menor.' },
                { t: 'Flotando en un dirigible', ok: false, por: 'La atmósfera es demasiado fina para sostener un laboratorio flotante.' },
                { t: 'En una tienda de campaña normal', ok: false, por: 'Sin presión ni protección, sería mortal.' },
            ],
            lab: 'superficie', labTxt: 'Base sellada cubierta de regolito',
        },
    },
    {
        id: 'Venus', nombre: 'Venus', corto: 'Venus', emoji: '🟡', tex: venusUrl, color: '#e8c07d',
        tipo: 'rocoso', tipoTxt: 'Planeta rocoso (terrestre)',
        radioKm: 6051.8, gravedad: 8.87, ua: 0.723, distKm: 41400000, unidadViaje: 'd',
        rotacionH: 5832.5, diaSolarH: 2802, anioDias: 224.7, retro: true,
        temp: '465 °C (el más caliente)', atmosfera: '96 % CO₂, nubes de ácido sulfúrico', presion: '92 bar (como a 900 m bajo el mar)',
        superficie: true, lunas: 0, luna: null,
        curiosidad: 'Gira al revés y muy despacio: su rotación dura más que su año. A unos 50 km de altura la presión es como en la Tierra y la temperatura, suave.',
        descenso: {
            ambito: 'Tecnología',
            pregunta: 'Vas a instalar una estación a 50 km de altura sobre Venus. ¿Cómo haces la aproximación?',
            opciones: [
                { t: 'Escudo térmico para frenar con la atmósfera, paracaídas y después inflar el globo de la estación', ok: true, por: 'La atmósfera densa frena muy bien. Al llegar a la capa de 1 bar se infla el globo y la estación queda flotando.' },
                { t: 'Aterrizar en la superficie y montar allí la base', ok: false, por: 'Con 465 °C y 92 bar, las sondas soviéticas Venera solo aguantaron entre 23 minutos y 2 horas.' },
                { t: 'Retrocohetes sin escudo térmico', ok: false, por: 'Entrar en una atmósfera tan densa a gran velocidad sin escudo quemaría la nave.' },
                { t: 'Lanzarse en paracaídas sin nave', ok: false, por: 'La tripulación necesita presión, oxígeno y protección frente al ácido sulfúrico.' },
            ],
        },
        energia: {
            pregunta: 'La estación flota por encima de las nubes. ¿Qué energía usas?',
            opciones: [
                { t: 'Paneles solares: por encima de las nubes llega más luz que a la Tierra', ok: true, por: 'Venus está más cerca del Sol y, por encima de las nubes, los paneles reciben luz directa y también la reflejada por las nubes.' },
                { t: 'Geotérmica desde la superficie', ok: false, por: 'Habría que llevar la energía 50 km a través de una atmósfera ácida a 465 °C.' },
                { t: 'Paneles solares en la superficie', ok: false, por: 'Bajo las nubes llega muy poca luz y el calor destruiría los paneles.' },
                { t: 'Hidroeléctrica', ok: false, por: 'No hay agua líquida en Venus.' },
            ],
        },
        alimentos: {
            ambito: 'Biología',
            pregunta: 'La atmósfera de Venus es casi todo CO₂. ¿Qué ventaja tiene para cultivar en la estación?',
            opciones: [
                { t: 'Las plantas usan CO₂ para la fotosíntesis: filtrándolo podemos alimentar los cultivos hidropónicos', ok: true, por: '6 CO₂ + 6 H₂O → glucosa + 6 O₂: con luz, agua y CO₂ las plantas producen alimento y oxígeno.' },
                { t: 'Ninguna: el CO₂ es venenoso para las plantas', ok: false, por: 'El CO₂ es justo lo que las plantas toman del aire para la fotosíntesis.' },
                { t: 'Que se puede respirar sin traje', ok: false, por: 'Las personas no podemos respirar CO₂: necesitamos oxígeno.' },
                { t: 'Que hay mucha agua en las nubes', ok: false, por: 'Las nubes son de ácido sulfúrico; el agua es muy escasa y habrá que reciclarla.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En una estación flotante (dirigible) a unos 50 km de altura', ok: true, por: 'A esa altura la presión es de 1 bar y la temperatura de unos 30-70 °C. El aire respirable (N₂ y O₂) es menos denso que el CO₂, así que un globo lleno de aire flota (proyecto HAVOC de la NASA).' },
                { t: 'En la superficie, con muros gruesos', ok: false, por: '465 °C y 92 bar aplastarían y fundirían casi cualquier estructura.' },
                { t: 'En una luna de Venus', ok: false, por: 'Venus no tiene lunas.' },
                { t: 'En un cráter polar con hielo', ok: false, por: 'En Venus hace el mismo calor en los polos que en el ecuador: no hay hielo.' },
            ],
            lab: 'flotante', labTxt: 'Estación flotante a 50 km',
        },
    },
    {
        id: 'Mercurio', nombre: 'Mercurio', corto: 'Mercurio', emoji: '⚪', tex: mercuryUrl, color: '#a9a9a9',
        tipo: 'rocoso', tipoTxt: 'Planeta rocoso (terrestre)',
        radioKm: 2439.7, gravedad: 3.7, ua: 0.387, distKm: 91700000, unidadViaje: 'd',
        rotacionH: 1407.6, diaSolarH: 4222.6, anioDias: 88,
        temp: '430 °C de día · −180 °C de noche', atmosfera: 'Casi ninguna (exosfera)', presion: '≈ 0 bar',
        superficie: true, lunas: 0, luna: null,
        curiosidad: 'Un día solar (de amanecer a amanecer) dura 176 días terrestres: ¡dos de sus años! En los cráteres de los polos hay hielo en sombra permanente.',
        descenso: {
            ambito: 'Física',
            pregunta: 'Mercurio no tiene atmósfera y la nave llega muy rápido (la gravedad del Sol la acelera). ¿Cómo aterrizas?',
            opciones: [
                { t: 'Con retrocohetes potentes; antes, varios sobrevuelos de Venus y Mercurio para ir frenando', ok: true, por: 'La sonda BepiColombo usa sobrevuelos (asistencias gravitatorias) para frenar, porque caer hacia el Sol acelera mucho la nave.' },
                { t: 'Con paracaídas', ok: false, por: 'Sin atmósfera, el paracaídas no frena.' },
                { t: 'Frenando con el viento solar', ok: false, por: 'El viento solar es demasiado débil para frenar una nave.' },
                { t: 'Aterrizando de día para ver mejor', ok: false, por: 'De día la superficie está a 430 °C: lo importante es frenar y buscar los polos.' },
            ],
        },
        energia: {
            pregunta: 'En Mercurio llega muchísima luz, pero la noche dura unos 88 días terrestres. ¿Qué eliges para la base polar?',
            opciones: [
                { t: 'Paneles solares en el borde iluminado del cráter, protegidos del calor, más baterías', ok: true, por: 'Llega casi 7 veces más luz que a la Tierra: muy pocos paneles bastan, pero hay que refrigerarlos e inclinarlos.' },
                { t: 'Aerogeneradores', ok: false, por: 'No hay atmósfera ni viento.' },
                { t: 'Paneles en el ecuador mirando al Sol todo el día', ok: false, por: 'A 430 °C los paneles se estropean y luego llegan 88 días de noche.' },
                { t: 'Un generador nuclear porque llega poca luz', ok: false, por: 'Al revés: es el planeta que más luz recibe.' },
            ],
        },
        alimentos: {
            pregunta: '¿Cómo alimentarás a la tripulación en Mercurio?',
            opciones: [
                { t: 'Módulos cerrados con LED y cultivos hidropónicos, usando el hielo del cráter polar', ok: true, por: 'El cráter en sombra permanente guarda hielo de agua, y dentro del módulo se controla la luz y la temperatura.' },
                { t: 'Cultivar de día al aire libre, que hay mucha luz', ok: false, por: 'A 430 °C y sin aire las plantas no sobreviven.' },
                { t: 'Cultivar con la luz de las auroras', ok: false, por: 'Mercurio no tiene auroras útiles para la fotosíntesis.' },
                { t: 'Dejar las semillas en la superficie para que crezcan solas', ok: false, por: 'Sin agua líquida, aire ni temperatura estable no germinan.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En un cráter polar, entre la zona de sombra (hielo) y el borde iluminado (energía)', ok: true, por: 'En los polos se evitan los 430 °C del día y se tiene agua (hielo) y luz para los paneles.' },
                { t: 'En el ecuador, para recibir más Sol', ok: false, por: 'Pasarías de 430 °C de día a −180 °C de noche.' },
                { t: 'Flotando en la atmósfera', ok: false, por: 'Mercurio casi no tiene atmósfera.' },
                { t: 'En una luna de Mercurio', ok: false, por: 'Mercurio no tiene lunas.' },
            ],
            lab: 'superficie', labTxt: 'Base en cráter polar',
        },
    },
    {
        id: 'Jupiter', nombre: 'Júpiter', corto: 'Júpiter', emoji: '🟠', tex: jupiterUrl, color: '#d8ca9d',
        tipo: 'gaseoso', tipoTxt: 'Gigante gaseoso',
        radioKm: 69911, gravedad: 24.79, ua: 5.2, distKm: 628900000, unidadViaje: 'd',
        rotacionH: 9.93, diaSolarH: 9.93, anioDias: 4333,
        temp: '−110 °C en las nubes (capa de 1 bar)', atmosfera: 'Hidrógeno (90 %) y helio', presion: 'Sin superficie: la presión crece sin parar hacia dentro',
        superficie: false, lunas: 95, luna: 'Calisto',
        curiosidad: 'La Gran Mancha Roja es una tormenta mayor que la Tierra. La sonda Juno funciona con paneles solares gigantes (3 alas de casi 9 m).',
        descenso: {
            ambito: 'Física',
            pregunta: 'Júpiter no tiene superficie sólida y su gravedad es 2,5 veces la terrestre. ¿Qué haces al llegar?',
            opciones: [
                { t: 'Frenar con los motores para quedar en órbita y bajar después a una de sus lunas', ok: true, por: 'Para salir de Júpiter harían falta 59,5 km/s (velocidad de escape): ningún cohete podría despegar de sus nubes. Lo sensato es la órbita y las lunas.' },
                { t: 'Aterrizar en su superficie', ok: false, por: 'No tiene superficie: el gas se va haciendo más denso hasta volverse líquido.' },
                { t: 'Bajar en paracaídas hasta el centro', ok: false, por: 'La presión y la temperatura aplastarían la nave (la sonda Galileo duró 58 minutos).' },
                { t: 'Atravesar la Gran Mancha Roja', ok: false, por: 'Es una tormenta con vientos de más de 400 km/h.' },
            ],
        },
        energia: {
            pregunta: 'A Júpiter llega menos del 4 % de la luz que a la Tierra. ¿Qué energía usa el laboratorio de Calisto?',
            opciones: [
                { t: 'Un reactor nuclear o generadores de radioisótopos (RTG)', ok: true, por: 'Tan lejos del Sol, los paneles tendrían que ser enormes. Un RTG produce energía con el calor del plutonio durante décadas (como las Voyager).' },
                { t: 'Paneles solares pequeños, como en la Tierra', ok: false, por: 'Con un 4 % de la luz harían falta unos 27 m² por cada m² que usarías en la Tierra.' },
                { t: 'Aerogeneradores en Calisto', ok: false, por: 'Calisto no tiene una atmósfera con viento.' },
                { t: 'La luz de las auroras de Júpiter', ok: false, por: 'Son espectaculares, pero su luz es demasiado débil para producir energía útil.' },
            ],
        },
        alimentos: {
            pregunta: 'En Calisto no hay luz suficiente para cultivar al aire libre. ¿Cómo producirás alimentos?',
            opciones: [
                { t: 'Módulos cerrados con LED (energía nuclear) y aeroponía, con agua del hielo de Calisto', ok: true, por: 'Calisto tiene mucho hielo; con energía nuclear se puede iluminar y calentar el cultivo.' },
                { t: 'Cultivar en las nubes de Júpiter', ok: false, por: 'Gravedad muy alta, vientos enormes, frío y nada de agua líquida.' },
                { t: 'Las plantas no necesitan luz si hace frío', ok: false, por: 'Sin luz no hay fotosíntesis, haga frío o calor.' },
                { t: 'Llevar comida en la nave para 20 años sin reponer', ok: false, por: 'Pesaría demasiado: hay que producir alimentos y reciclar.' },
            ],
        },
        laboratorio: {
            pregunta: 'Júpiter tiene unos cinturones de radiación mortales. ¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En Calisto, la gran luna exterior, fuera de lo peor de la radiación, para estudiar Europa', ok: true, por: 'Calisto recibe muy poca radiación comparada con Ío o Europa, tiene hielo y una superficie sólida estable.' },
                { t: 'En un dirigible en las nubes de Júpiter', ok: false, por: 'Gravedad 2,5 veces la terrestre, vientos huracanados y sin posibilidad de volver a despegar.' },
                { t: 'En Ío, que tiene volcanes para calentarse', ok: false, por: 'Ío está dentro de los cinturones de radiación y sus volcanes la cubren de azufre.' },
                { t: 'En la superficie sólida de Júpiter', ok: false, por: 'Júpiter no tiene superficie sólida.' },
            ],
            lab: 'luna', labTxt: 'Base en Calisto',
        },
    },
    {
        id: 'Saturno', nombre: 'Saturno', corto: 'Saturno', emoji: '🪐', tex: saturnUrl, color: '#e3d9b0', anillos: true,
        tipo: 'gaseoso', tipoTxt: 'Gigante gaseoso',
        radioKm: 58232, gravedad: 10.44, ua: 9.58, distKm: 1284400000, unidadViaje: 'd',
        rotacionH: 10.7, diaSolarH: 10.7, anioDias: 10759,
        temp: '−178 °C en las nubes', atmosfera: 'Hidrógeno y helio', presion: 'Sin superficie sólida',
        superficie: false, lunas: 146, luna: 'Titán',
        curiosidad: 'Es tan poco denso que flotaría en agua. Su luna Titán tiene una atmósfera más densa que la terrestre, con lagos de metano líquido.',
        descenso: {
            ambito: 'Tecnología',
            pregunta: 'Vas a bajar a Titán, que tiene una atmósfera densa de nitrógeno y gravedad muy baja (1,35 m/s²). ¿Cómo aterrizas?',
            opciones: [
                { t: 'Escudo térmico y paracaídas: la atmósfera densa frena muy bien', ok: true, por: 'La sonda Huygens (2005) bajó así en 2 h y 27 min hasta posarse en Titán.' },
                { t: 'Solo retrocohetes, la atmósfera no ayuda', ok: false, por: 'La atmósfera de Titán es 1,5 veces más densa que la nuestra: frenar con ella ahorra mucho combustible.' },
                { t: 'Aterrizar en los anillos de Saturno', ok: false, por: 'Los anillos son trozos de hielo y roca sueltos que giran a gran velocidad.' },
                { t: 'Amerizar en un lago de agua', ok: false, por: 'Los lagos de Titán son de metano y etano líquidos, a −179 °C.' },
            ],
        },
        energia: {
            pregunta: 'En Titán llega un 1 % de la luz que en la Tierra y la neblina naranja la tapa. ¿Qué energía usas?',
            opciones: [
                { t: 'Generadores nucleares de radioisótopos (RTG)', ok: true, por: 'Es lo que usa el dron Dragonfly de la NASA, que volará en Titán.' },
                { t: 'Paneles solares', ok: false, por: 'Con un 1 % de la luz y la neblina, la superficie de paneles sería gigantesca.' },
                { t: 'Quemar el metano de los lagos con el aire de Titán', ok: false, por: 'El aire de Titán es nitrógeno y metano: no tiene oxígeno para la combustión. Habría que llevarlo.' },
                { t: 'Energía de los anillos', ok: false, por: 'Los anillos no producen energía aprovechable.' },
            ],
        },
        alimentos: {
            ambito: 'Química',
            pregunta: 'Titán tiene lagos de metano (CH₄) y hielo de agua. ¿Qué te sirve para los cultivos?',
            opciones: [
                { t: 'El hielo de agua: fundido aporta H₂O para la hidroponía y, por electrólisis, oxígeno', ok: true, por: 'El agua se puede separar en hidrógeno y oxígeno (2 H₂O → 2 H₂ + O₂) y regar los cultivos del módulo cerrado.' },
                { t: 'El metano, para regar las plantas', ok: false, por: 'Las plantas necesitan agua, no metano.' },
                { t: 'Nada: las plantas no crecen sin suelo', ok: false, por: 'La hidroponía cultiva sin suelo, con agua y nutrientes.' },
                { t: 'El nitrógeno del aire para respirar', ok: false, por: 'Los humanos necesitamos oxígeno; el nitrógeno solo no sirve para respirar.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el laboratorio?',
            opciones: [
                { t: 'En la superficie de Titán: atmósfera densa (protege de la radiación) y suelo sólido', ok: true, por: 'En Titán no hace falta traje presurizado, solo ropa muy abrigada y oxígeno: la presión es 1,5 veces la terrestre.' },
                { t: 'Dentro de los anillos', ok: false, por: 'Los choques continuos con los trozos de hielo lo destruirían.' },
                { t: 'En la superficie de Saturno', ok: false, por: 'Saturno no tiene superficie sólida.' },
                { t: 'En un globo en las nubes de Saturno, sin poder volver', ok: false, por: 'Los vientos de Saturno superan los 1.800 km/h y es casi imposible volver a despegar.' },
            ],
            lab: 'luna', labTxt: 'Base en Titán',
        },
    },
    {
        id: 'Urano', nombre: 'Urano', corto: 'Urano', emoji: '🔵', tex: uranusUrl, color: '#9fe6e6',
        tipo: 'helado', tipoTxt: 'Gigante helado',
        radioKm: 25362, gravedad: 8.69, ua: 19.19, distKm: 2721400000, unidadViaje: 'a',
        rotacionH: 17.24, diaSolarH: 17.24, anioDias: 30687, retro: true,
        temp: '−224 °C (el más frío)', atmosfera: 'Hidrógeno, helio y metano', presion: 'Sin superficie sólida',
        superficie: false, lunas: 28, luna: null,
        curiosidad: 'Gira «tumbado», con el eje inclinado 98°: cada polo pasa 42 años de día y 42 de noche. Solo lo ha visitado la Voyager 2, en 1986.',
        descenso: {
            ambito: 'Física',
            pregunta: '¿Cómo te quedas en Urano tras años de viaje a gran velocidad?',
            opciones: [
                { t: 'Frenando con los motores (o rozando la atmósfera alta) para quedar en órbita', ok: true, por: 'Es la «inserción orbital»: se frena lo justo para que la gravedad de Urano atrape la nave.' },
                { t: 'Aterrizando en su superficie helada', ok: false, por: 'Urano no tiene superficie sólida: «helado» se refiere al agua, amoníaco y metano de su interior.' },
                { t: 'No hace falta frenar, la nave se para sola', ok: false, por: 'En el espacio no hay rozamiento: la nave seguiría de largo (lo que hizo la Voyager 2).' },
                { t: 'Lanzando un ancla a los anillos', ok: false, por: 'Los anillos son finos y oscuros; no hay dónde anclarse.' },
            ],
        },
        energia: {
            pregunta: 'A Urano llega 370 veces menos luz que a la Tierra. ¿Qué energía usa la estación?',
            opciones: [
                { t: 'Generadores nucleares de radioisótopos (RTG)', ok: true, por: 'La Voyager 2 sigue funcionando con RTG casi 50 años después de su lanzamiento.' },
                { t: 'Paneles solares grandes', ok: false, por: 'Harían falta 370 m² de paneles por cada m² en la Tierra.' },
                { t: 'Aerogeneradores en sus vientos', ok: false, por: 'No hay superficie donde colocarlos.' },
                { t: 'La luz que refleja Urano', ok: false, por: 'Es una luz debilísima.' },
            ],
        },
        alimentos: {
            ambito: 'Biología',
            pregunta: 'La estación pasará años sin recibir suministros. ¿Qué sistema de alimentos es mejor?',
            opciones: [
                { t: 'Biorreactores de algas (espirulina) y cultivos con LED, reciclando agua y CO₂', ok: true, por: 'Las algas crecen muy rápido, dan proteínas y oxígeno y consumen el CO₂ que exhalamos: es un ecosistema cerrado.' },
                { t: 'Solo comida enlatada para todo el viaje', ok: false, por: 'Para muchos años, la masa de comida sería enorme.' },
                { t: 'Pescar en el océano de Urano', ok: false, por: 'No hay océanos accesibles ni vida conocida.' },
                { t: 'Cultivar en la atmósfera de metano', ok: false, por: 'Las plantas no pueden vivir a −224 °C ni en una atmósfera sin oxígeno ni agua líquida.' },
            ],
        },
        laboratorio: {
            pregunta: 'Urano no tiene superficie y sus lunas son pequeñas y frías. ¿Qué laboratorio instalas?',
            opciones: [
                { t: 'Una estación en órbita alrededor de Urano que lanza sondas a la atmósfera y a las lunas', ok: true, por: 'Desde la órbita se estudia el planeta, sus anillos y lunas sin tener que aterrizar ni volver a despegar.' },
                { t: 'Una base en su superficie sólida', ok: false, por: 'Urano no tiene superficie sólida.' },
                { t: 'Un dirigible a baja altura', ok: false, por: 'A −224 °C, con fuertes vientos y gravedad parecida a la terrestre, no podría volver a subir a la nave.' },
                { t: 'Ninguno: es imposible estudiar Urano', ok: false, por: 'Con una estación orbital y sondas, sí se puede (la NASA estudia una misión así).' },
            ],
            lab: 'orbital', labTxt: 'Estación en órbita',
        },
    },
    {
        id: 'Neptuno', nombre: 'Neptuno', corto: 'Neptuno', emoji: '🔷', tex: neptuneUrl, color: '#3b5bdb',
        tipo: 'helado', tipoTxt: 'Gigante helado',
        radioKm: 24622, gravedad: 11.15, ua: 30.07, distKm: 4345400000, unidadViaje: 'a',
        rotacionH: 16.11, diaSolarH: 16.11, anioDias: 60190,
        temp: '−214 °C', atmosfera: 'Hidrógeno, helio y metano', presion: 'Sin superficie sólida',
        superficie: false, lunas: 16, luna: 'Tritón',
        curiosidad: 'Tiene los vientos más rápidos del sistema solar (más de 2.000 km/h). Se descubrió con cálculos matemáticos antes de verlo por el telescopio (1846).',
        descenso: {
            ambito: 'Tecnología',
            pregunta: 'Vas a bajar a Tritón, la gran luna de Neptuno. Su atmósfera es finísima. ¿Cómo aterrizas?',
            opciones: [
                { t: 'Con retrocohetes: la atmósfera de Tritón es demasiado fina para paracaídas', ok: true, por: 'La presión en Tritón es unas 70 000 veces menor que en la Tierra: el paracaídas no frenaría.' },
                { t: 'Con paracaídas en la atmósfera de Neptuno y luego saltar a Tritón', ok: false, por: 'Una vez dentro de Neptuno, escapar de su gravedad sería casi imposible.' },
                { t: 'Amerizando en el océano de Tritón', ok: false, por: 'Si existe un océano, está bajo una gruesa capa de hielo.' },
                { t: 'Sin frenar: Tritón es pequeño', ok: false, por: 'La nave llega a varios km/s: chocaría.' },
            ],
        },
        energia: {
            pregunta: 'A Neptuno llega 900 veces menos luz que a la Tierra. ¿Qué energía eliges para la base de Tritón?',
            opciones: [
                { t: 'Un reactor nuclear o RTG', ok: true, por: 'Es la única opción realista tan lejos del Sol.' },
                { t: 'Paneles solares', ok: false, por: 'Necesitarías unos 900 m² de paneles por cada m² en la Tierra.' },
                { t: 'Los géiseres de nitrógeno de Tritón', ok: false, por: 'Son una curiosidad preciosa, pero no dan energía continua y aprovechable.' },
                { t: 'Aerogeneradores en los vientos de Neptuno', ok: false, por: 'No hay superficie y los vientos superan los 2.000 km/h.' },
            ],
        },
        alimentos: {
            ambito: 'Biología',
            pregunta: 'Para un ecosistema cerrado en Tritón, ¿qué necesitan las plantas del módulo?',
            opciones: [
                { t: 'Luz (LED), agua, CO₂, nutrientes y una temperatura suave', ok: true, por: 'Son los ingredientes de la fotosíntesis y del crecimiento. Todo lo tiene que aportar la base.' },
                { t: 'Solo agua y frío', ok: false, por: 'Sin luz ni CO₂ no hay fotosíntesis, y el frío extremo congela las células.' },
                { t: 'Oxígeno y oscuridad', ok: false, por: 'Las plantas producen oxígeno con luz; en oscuridad no fabrican alimento.' },
                { t: 'Nitrógeno líquido para regar', ok: false, por: 'A −196 °C congelaría las plantas al instante.' },
            ],
        },
        laboratorio: {
            pregunta: '¿Dónde instalas el último laboratorio del sistema solar?',
            opciones: [
                { t: 'En Tritón, una luna grande con suelo sólido de hielo y géiseres que estudiar', ok: true, por: 'Tritón gira al revés que Neptuno: probablemente es un objeto del cinturón de Kuiper capturado. Es un lugar único para la ciencia.' },
                { t: 'En la superficie de Neptuno', ok: false, por: 'Neptuno no tiene superficie sólida.' },
                { t: 'En la Gran Mancha Oscura', ok: false, por: 'Es una tormenta gigante, no un lugar firme.' },
                { t: 'En el Sol, para tener calor', ok: false, por: '¡Mucho mejor no!' },
            ],
            lab: 'luna', labTxt: 'Base en Tritón',
        },
    },
];

export const destinoPorId = (id) => DESTINOS.find(d => d.id === id);
export const irradiancia = (d) => IRRADIANCIA_TIERRA / (d.ua * d.ua);
