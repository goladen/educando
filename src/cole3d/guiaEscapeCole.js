// 📄 Guía del profesor en PDF del Escape de Navidad en el instituto 3D (EscapeCole.jsx).
// Cómo funciona, qué hay en cada sala, cómo guiar a la clase y las soluciones de las salas que son siempre iguales.
// Sale con la frase y las sorpresas del profesor si se juega con su código. jsPDF se carga bajo demanda.
// OJO: si cambian los retos (retosEscapeCole.js) o las salas del escape (catálogo de escapeHalloween), revisar SALAS y SOLUCIONES.
import { RETOS, MINUTOS, VIDAS_GRINCH, FRASE, ESTRELLA_MS } from './retosEscapeCole';

const W = 210, H = 297, M = 15, ANCHO = W - 2 * M;
const VERDE = [21, 128, 61], VERDE_OSC = [11, 42, 32], ORO = [202, 138, 4], ROJO = [185, 28, 28], GRIS = [75, 85, 99];
// helvetica de jsPDF solo tiene Latin-1: fuera emojis y signos raros
const limpiar = t => String(t ?? '')
    .replace(/…/g, '...').replace(/[–—−]/g, '-').replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/×/g, 'x').replace(/π/g, 'pi').replace(/→/g, '->')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '').replace(/ {2,}/g, ' ').trim();

// Planta de cada aula (las a1xx y «aula» arriba; las a00x en la planta baja)
const planta = aula => (aula.startsWith('a0') ? 'Planta baja' : 'Primera planta');

// Qué hay en cada sala y cómo guiar. `solucion`: solo en las que son siempre iguales.
const SALAS = {
    a103: {
        tipo: 'Juego: MathLe (caja fuerte)',
        que: 'Una caja fuerte se abre con una suma secreta de dos números de dos cifras. Se ve el resultado y hay que adivinar la suma exacta en 6 intentos. Cada cifra se colorea: verde = cifra en su sitio, amarillo = la cifra está pero en otro sitio, gris = no está.',
        guia: [
            'Primer intento: una suma correcta que dé el resultado y use cifras distintas (así se descartan más cifras de golpe).',
            'Que alguien apunte en la pizarra las cifras grises (descartadas) y las verdes (fijas).',
            'Antes de probar, comprobad entre todos que la suma da el resultado: un intento que no suma bien no se admite.',
            'Si se acaban los 6 intentos se ve la solución y sale "Otra caja fuerte": no se pierde nada más que tiempo.',
        ],
        variable: 'La suma cambia cada vez: no hay una solución fija.',
    },
    a104: {
        tipo: 'Juego: Une los puntos (cables de las luces)',
        que: 'Tablero de 5 x 5 con cuatro parejas de puntos (rojo, azul, verde y amarillo). Hay que unir cada pareja con un cable que vaya por las casillas, sin cruzarse con otro cable.',
        guia: [
            'Empezad por el cable más fácil: el rojo baja recto por la primera columna.',
            'Después el verde: desde su punto de arriba, id hacia la izquierda y bajad por la segunda columna.',
            'Si dos cables se estorban, borrad uno (se toca el punto y se vuelve a trazar) y rodead por el otro lado.',
        ],
        solucion: 'conecta',
    },
    aula: {
        tipo: 'Juego: Acertijo',
        que: 'Un problema de ingenio en la pizarra. Se escribe la respuesta y hay un botón de pista.',
        guia: [
            'Leedlo en voz alta dos veces. Que cada grupo de mesa piense 1 minuto antes de decir nada.',
            'Si se atascan, que usen la pista del propio juego (no penaliza).',
            'Pista extra del profe: "¿Qué hora es 15 minutos después de las 23:45? ¿Y luego cuánto queda?"',
        ],
        solucion: 'El viaje del trineo: sale a las 23:45 y tarda 95 minutos. 95 min = 1 h 35 min -> 23:45 + 1 h = 00:45; 00:45 + 35 min = 01:20. Respuesta: 01:20 (también vale 1:20).',
    },
    a106: {
        tipo: 'Juego: Relojes de arena',
        que: 'Hay que medir exactamente 9 minutos con dos relojes de arena de 4 y de 7 minutos. Se les da la vuelta, y se pulsa "Empiezo a medir" y "Fin" en el momento justo.',
        guia: [
            'Antes de tocar nada, que lo piensen en la pizarra con una línea del tiempo (0, 4, 7, 8...).',
            'Pregunta guía: "Cuando se acabe el de 7, ¿cuánta arena le queda al de 4 si le disteis la vuelta en el minuto 4?"',
            'Otra pista: "9 = 8 + 1. ¿Cómo conseguís 1 minuto con lo que ha caído en el de 7?"',
        ],
        solucion: 'Minuto 0: dad la vuelta a los dos y pulsad "Empiezo a medir". Minuto 4: se acaba el de 4 -> dadle la vuelta. Minuto 7: se acaba el de 7 -> dadle la vuelta. Minuto 8: se acaba el de 4; en el de 7 ha caído 1 minuto de arena -> dadle la vuelta al de 7. Minuto 9: se acaba el de 7 -> pulsad "Fin". Total: 9 minutos.',
    },
    a110: {
        tipo: 'Juego: Las dos jarras (chocolate caliente)',
        que: 'Hay que conseguir exactamente 4 litros con dos jarras sin marcas de 5 y 3 litros y un grifo. Se puede llenar, vaciar y pasar de una jarra a otra.',
        guia: [
            'Pregunta guía: "Si llenáis la de 5 y echáis lo que quepa en la de 3, ¿cuánto queda en la de 5?"',
            'Que un alumno apunte en la pizarra cuánto hay en cada jarra después de cada paso (5-0, 2-3...).',
            'Pista: "4 = 5 - 1. ¿Cómo podéis dejar la de 3 con solo 1 hueco libre?"',
        ],
        solucion: '1) Llenar la de 5 (5-0). 2) Pasar a la de 3 (2-3). 3) Vaciar la de 3 (2-0). 4) Pasar los 2 litros a la de 3 (0-2). 5) Llenar la de 5 (5-2). 6) Pasar a la de 3 hasta llenarla: solo cabe 1 litro (4-3). En la jarra de 5 quedan 4 litros.',
    },
    a002: {
        tipo: 'Juego: Enigmic (enigma lógico)',
        que: 'Tres personas o cosas y tres características. Con las pistas hay que colocar cada cosa en su casilla (tipo "acertijo de Einstein").',
        guia: [
            'Dibujad en la pizarra una tabla de doble entrada y marcad con X lo que las pistas dicen que NO es.',
            'Cuando en una fila o columna solo queda una casilla libre, esa es la buena: marcadla y tachad el resto de su columna.',
            'Empezad siempre por las pistas que dicen algo seguro ("X es...") y dejad para el final las que dicen "no".',
        ],
        variable: 'El enigma se genera al azar: no hay una solución fija.',
    },
    a101: {
        tipo: 'Preguntas: cuerpo humano (5 aciertos)',
        que: 'Preguntas de 4 opciones sobre los órganos del cuerpo humano y su función.',
        guia: ['Repaso rápido: corazón (bombea la sangre), pulmones (respiración), estómago e intestinos (digestión), riñones (filtran la sangre y forman la orina), hígado (bilis y depuración), cerebro (sistema nervioso).'],
        variable: 'Las preguntas salen al azar de un banco.',
    },
    a102: {
        tipo: 'Preguntas: provincias de España (5 aciertos)',
        que: 'Preguntas de 4 opciones: de qué comunidad autónoma es una provincia, o qué provincia es de una comunidad.',
        guia: ['Si tenéis un mapa de España en la clase, dejad que lo consulten. Las respuestas están en la tabla de soluciones (al final de la guía).'],
        variable: 'Salen al azar, pero siempre del mismo banco: la tabla de provincias de las soluciones vale para todas.',
    },
    a107: {
        tipo: 'Preguntas: banderas del mundo (5 aciertos)',
        que: 'Se ve una bandera y hay que elegir el país entre 4 opciones.',
        guia: ['Que se fijen en colores y símbolos (estrellas, lunas, escudos) y descarten primero las opciones de otros continentes.'],
        variable: 'Las banderas salen al azar.',
    },
    a108: {
        tipo: 'Preguntas: fracciones (5 aciertos)',
        que: 'Preguntas de 4 opciones de fracciones: fracción de una cantidad, fracciones equivalentes, simplificar, comparar y operar.',
        guia: [
            'Fracción de una cantidad: se divide entre el denominador y se multiplica por el numerador (3/4 de 20 = 20 : 4 x 3 = 15).',
            'Para comparar o sumar, buscad el mismo denominador. Que lo hagan en papel o en la pizarra antes de pulsar.',
        ],
        variable: 'Las preguntas salen al azar.',
    },
    a109: {
        tipo: 'Preguntas: verbos irregulares en inglés (5 aciertos)',
        que: 'Hay que elegir el pasado (past simple) de un verbo irregular entre 4 opciones.',
        guia: ['Recordatorio de los más frecuentes: go-went, see-saw, eat-ate, buy-bought, take-took, make-made, come-came, give-gave, write-wrote, think-thought, bring-brought, find-found, have-had, do-did, get-got.'],
        variable: 'Los verbos salen al azar.',
    },
    a001: {
        tipo: 'Preguntas: personajes de la historia (5 aciertos)',
        que: 'Preguntas de 4 opciones sobre personajes históricos (quién hizo qué, en qué época vivió...).',
        guia: ['Que razonen por épocas: descartad primero las opciones que no encajan en el siglo o en el lugar.'],
        variable: 'Las preguntas salen al azar.',
    },
};

// Provincias por comunidad (las uniprovinciales no se preguntan casi nunca)
const PROVINCIAS = [
    ['Andalucía', 'Almería, Cádiz, Córdoba, Granada, Huelva, Jaén, Málaga, Sevilla'],
    ['Aragón', 'Huesca, Teruel, Zaragoza'],
    ['Canarias', 'Las Palmas, Santa Cruz de Tenerife'],
    ['Castilla y León', 'Ávila, Burgos, León, Palencia, Salamanca, Segovia, Soria, Valladolid, Zamora'],
    ['Castilla-La Mancha', 'Albacete, Ciudad Real, Cuenca, Guadalajara, Toledo'],
    ['Cataluña', 'Barcelona, Girona, Lleida, Tarragona'],
    ['Comunidad Valenciana', 'Alicante, Castellón, Valencia'],
    ['Extremadura', 'Badajoz, Cáceres'],
    ['Galicia', 'A Coruña, Lugo, Ourense, Pontevedra'],
    ['País Vasco', 'Álava, Gipuzkoa, Bizkaia'],
    ['Uniprovinciales', 'Asturias, Islas Baleares, Cantabria, La Rioja, Comunidad de Madrid (Madrid), Región de Murcia (Murcia), Navarra'],
];

// Solución del tablero de «Une los puntos» (nivel 1 de Retos): [color, casillas (fila, columna) desde arriba a la izquierda]
const CONECTA = [
    ['Rojo', [231, 76, 60], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]],
    ['Verde', [46, 204, 113], [[0, 3], [0, 2], [0, 1], [1, 1], [2, 1], [3, 1]]],
    ['Azul', [52, 152, 219], [[0, 4], [1, 4], [1, 3], [1, 2], [2, 2], [3, 2], [4, 2], [4, 3]]],
    ['Amarillo', [241, 196, 15], [[2, 3], [3, 3], [3, 4], [4, 4]]],
];

// Resumen de una cara: solo las pruebas. `fija`: la solución es siempre la misma (si no, es una pista).
const BREVE = {
    a103: { que: 'Caja fuerte: adivinar en 6 intentos la suma secreta (dos números de 2 cifras) que da el resultado. Verde = cifra en su sitio; amarillo = está en otro sitio; gris = no está.', sol: 'Cambia cada vez. Primer intento con cifras distintas; apuntad en la pizarra las grises y las verdes.' },
    a104: { que: 'Une los puntos: unir las 4 parejas de colores en un tablero de 5 x 5 sin que se crucen los cables.', sol: 'Rojo: 1.ª columna recta. Verde: a la izquierda y baja por la 2.ª columna. Azul: baja una, izquierda hasta la 3.ª columna, baja y gira a la derecha. Amarillo: baja una, derecha, baja una.', fija: true },
    aula: { que: 'Acertijo: el trineo sale a las 23:45 y tarda 95 minutos. ¿A qué hora llega?', sol: '01:20 (vale 1:20). 95 min = 1 h 35 min: 23:45 + 1 h = 00:45; + 35 min = 01:20.', fija: true },
    a106: { que: 'Relojes de arena: medir exactamente 9 minutos con relojes de 4 y de 7 minutos.', sol: 'Min 0: girar los dos y "Empiezo a medir". Min 4: girar el de 4. Min 7: girar el de 7. Min 8: se acaba el de 4, girar otra vez el de 7 (le cae 1 min). Min 9: "Fin".', fija: true },
    a110: { que: 'Las dos jarras: conseguir 4 litros con jarras de 5 y 3 litros y un grifo.', sol: 'Llenar 5 (5-0), pasar (2-3), vaciar la de 3 (2-0), pasar (0-2), llenar 5 (5-2), pasar hasta llenar la de 3 (4-3). Quedan 4 L.', fija: true },
    a002: { que: 'Enigmic: tres cosas y tres características; colocarlas con las pistas (tipo acertijo de Einstein).', sol: 'Cambia cada vez. Tabla de doble entrada en la pizarra: X en lo que NO es; si solo queda una casilla libre, es esa.' },
    a101: { que: 'Cuerpo humano: 5 aciertos en preguntas de 4 opciones sobre órganos y su función.', sol: 'Al azar. Corazón: bombea la sangre. Pulmones: respiración. Riñones: filtran la sangre (orina). Hígado: bilis. Cerebro: sistema nervioso.' },
    a102: { que: 'Provincias de España: 5 aciertos (de qué comunidad es una provincia o al revés).', sol: 'Al azar, siempre del mismo banco: ver las provincias abajo. Se puede dejar un mapa.' },
    a107: { que: 'Banderas del mundo: 5 aciertos eligiendo el país de la bandera entre 4.', sol: 'Al azar. Fijarse en colores y símbolos; descartar primero las de otros continentes.' },
    a108: { que: 'Fracciones: 5 aciertos (fracción de una cantidad, equivalentes, simplificar, comparar, operar).', sol: 'Al azar. 3/4 de 20 = 20 : 4 x 3 = 15. Para comparar o sumar, mismo denominador.' },
    a109: { que: 'Verbos irregulares en inglés: 5 aciertos eligiendo el past simple.', sol: 'Al azar. go-went, see-saw, eat-ate, buy-bought, take-took, make-made, come-came, give-gave, write-wrote, think-thought, find-found.' },
    a001: { que: 'Personajes de la historia: 5 aciertos sobre quién hizo qué y en qué época.', sol: 'Al azar. Razonar por épocas y descartar lo que no encaja en el siglo o el lugar.' },
};

export async function descargarResumenPruebasEscapeCole({ frase = FRASE, palabra, sorpresas = {}, nombreClase = id => id, codigo = '' } = {}) {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pal = palabra || frase.replace(/ /g, '');
    const GAP = 3, CW = (ANCHO - GAP) / 2, PAD = 2, TOP = 25, FONDO = H - 11, MINI = 3.2;
    const orden = [...RETOS].sort((a, b) => a.letra - b.letra);
    const clase = r => nombreClase(r.aula);

    // trozos de texto de cada tarjeta: [texto, color, negrita]
    const partes = r => {
        const b = BREVE[r.aula] || {}, p = (sorpresas[r.aula] || r.sorpresa)?.pregunta;
        return [
            [b.que || r.texto, [31, 41, 55], false],
            [`${b.fija ? 'Solución' : 'Pista'}: ${b.sol || '-'}`, b.fija ? ROJO : GRIS, !!b.fija],
            ...(p ? [[`Regalo: ${p.q} -> ${p.a}${p.alt?.length ? ` (o ${p.alt.join(', ')})` : ''}`, VERDE, true]] : []),
        ];
    };
    const cabecera = r => `${clase(r)} · ${r.titulo} (${planta(r.aula) === 'Planta baja' ? 'planta baja' : '1.ª planta'})`;
    const lineas = (t, s, bold, ancho) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(s); return doc.splitTextToSize(limpiar(t), ancho); };
    const anchoTexto = r => CW - 2 * PAD - (r.aula === 'a104' ? 5 * MINI + 2 : 0);
    const medir = (r, s) => {
        const lh = s * 0.4, cab = lineas(cabecera(r), s + 0.6, true, CW - 2 * PAD - 7).length * (s + 0.6) * 0.42;
        const cuerpo = partes(r).reduce((h, [t, , b]) => h + lineas(t, s, b, anchoTexto(r)).length * lh + 0.7, 0);
        return 2 * PAD + cab + 0.8 + Math.max(cuerpo, r.aula === 'a104' ? 5 * MINI : 0);
    };
    const extras = [
        ['Puerta principal (planta baja)', `El cartel del Grinch dice el orden de las clases. Orden: ${orden.map(r => `${clase(r)} (${pal[r.letra]})`).join(', ')}. Clave: ${frase}. Cada fallo: -30 s.`],
        ['Batalla final', `Acertar ${VIDAS_GRINCH} bolas al Grinch. Vidas: 3 + 1 por cada 3 regalos (${3 + Math.floor(RETOS.length / 3)} con todos); -2 si se acabó el tiempo. Six Seven (cálculo con el 67, 12 s) o VaniLa (ordenar letras, 30 s). Si pierde: "Revancha".`],
        ['Provincias', PROVINCIAS.map(([c, p]) => `${c}: ${p}`).join('. ') + '.'],
    ];
    const medirExtras = s => extras.reduce((h, [e, t]) => h + lineas(`${e}: ${t}`, s, false, ANCHO - 2 * PAD - 4).length * s * 0.4 + 1.2, 2 * PAD);
    const filas = [];
    for (let i = 0; i < RETOS.length; i += 2) filas.push(RETOS.slice(i, i + 2));

    // la letra más grande que quepa en una cara
    let s = 8.5;
    const total = t => TOP + filas.reduce((h, f) => h + Math.max(...f.map(r => medir(r, t))) + GAP, 0) + medirExtras(t - 0.5);
    while (s > 5 && total(s) > FONDO) s -= 0.25;

    // cabecera
    doc.setFillColor(...VERDE_OSC); doc.rect(0, 0, W, 19, 'F');
    doc.setFillColor(...ORO); doc.rect(0, 19, W, 1.2, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(250, 204, 21);
    doc.text('Escape de Navidad en el instituto · Las pruebas', M, 9.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255);
    doc.text(limpiar(`Hoja del profesor con soluciones (no la dejéis a la vista) · pikt.es/escapecole${codigo ? `?c=${codigo}` : ''} · ${RETOS.length} salas · ${MINUTOS} min · fallo en un reto: -15 s`), M, 15.5);

    let y = TOP;
    for (const f of filas) {
        const alto = Math.max(...f.map(r => medir(r, s)));
        f.forEach((r, i) => {
            const x = M + i * (CW + GAP), fija = BREVE[r.aula]?.fija;
            doc.setDrawColor(...(fija ? ROJO : [167, 199, 180])); doc.setLineWidth(fija ? 0.4 : 0.3); doc.setFillColor(250, 252, 250);
            doc.roundedRect(x, y, CW, alto, 1.5, 1.5, 'FD');
            // letra
            doc.setFillColor(...ORO); doc.circle(x + CW - PAD - 2.6, y + PAD + 2.6, 2.6, 'F');
            doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(255, 255, 255);
            doc.text(limpiar(pal[r.letra]), x + CW - PAD - 2.6, y + PAD + 3.8, { align: 'center' });
            let yy = y + PAD;
            const cs = s + 0.6;
            doc.setTextColor(...VERDE_OSC);
            for (const l of lineas(cabecera(r), cs, true, CW - 2 * PAD - 7)) { doc.text(l, x + PAD, yy + cs * 0.42 * 0.8); yy += cs * 0.42; }
            yy += 0.8;
            const yCuerpo = yy;
            for (const [t, color, b] of partes(r)) {
                const ls = lineas(t, s, b, anchoTexto(r)); doc.setTextColor(...color);
                for (const l of ls) { doc.text(l, x + PAD, yy + s * 0.4 * 0.8); yy += s * 0.4; }
                yy += 0.7;
            }
            if (r.aula === 'a104') { // tablero resuelto en pequeño
                const x0 = x + CW - PAD - 5 * MINI;
                doc.setDrawColor(156, 163, 175); doc.setLineWidth(0.15);
                for (let a = 0; a < 5; a++) for (let k = 0; k < 5; k++) doc.rect(x0 + k * MINI, yCuerpo + a * MINI, MINI, MINI);
                for (const [, col, c] of CONECTA) {
                    doc.setDrawColor(...col); doc.setLineWidth(1);
                    for (let j = 1; j < c.length; j++) doc.line(x0 + c[j - 1][1] * MINI + MINI / 2, yCuerpo + c[j - 1][0] * MINI + MINI / 2, x0 + c[j][1] * MINI + MINI / 2, yCuerpo + c[j][0] * MINI + MINI / 2);
                    doc.setFillColor(...col); [c[0], c[c.length - 1]].forEach(([a, k]) => doc.circle(x0 + k * MINI + MINI / 2, yCuerpo + a * MINI + MINI / 2, 1, 'F'));
                }
            }
        });
        y += alto + GAP;
    }

    // puerta, batalla y provincias
    const se = s - 0.5, altoE = medirExtras(se);
    doc.setDrawColor(...ORO); doc.setLineWidth(0.4); doc.setFillColor(254, 252, 232);
    doc.roundedRect(M, y, ANCHO, altoE, 1.5, 1.5, 'FD');
    let ye = y + PAD;
    for (const [e, t] of extras) {
        const ls = lineas(`${e}: ${t}`, se, false, ANCHO - 2 * PAD - 4);
        ls.forEach((l, i) => {
            if (i === 0) { // etiqueta en negrita
                doc.setFont('helvetica', 'bold'); doc.setTextColor(...(e === 'Puerta principal (planta baja)' ? ROJO : VERDE_OSC));
                doc.text(limpiar(e + ':'), M + PAD, ye + se * 0.4 * 0.8);
                const w = doc.getTextWidth(limpiar(e + ':'));
                doc.setFont('helvetica', 'normal'); doc.setTextColor(31, 41, 55);
                doc.text(l.slice(limpiar(e + ':').length), M + PAD + w, ye + se * 0.4 * 0.8);
            } else doc.text(l, M + PAD, ye + se * 0.4 * 0.8);
            ye += se * 0.4;
        });
        ye += 1.2;
    }

    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(150);
    doc.text('Escape de Navidad en el instituto · Resumen de las pruebas · pikt.es · La guía completa está en la portada del escape', W / 2, H - 6, { align: 'center' });
    doc.save('Escape_Navidad_Pruebas_1_cara.pdf');
}

export async function descargarGuiaEscapeCole({ frase = FRASE, palabra, sorpresas = {}, nombreClase = id => id, codigo = '' } = {}) {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pal = palabra || frase.replace(/ /g, '');
    let y = M;

    const salto = alto => { if (y + alto > H - 14) { doc.addPage(); y = M; } };
    const texto = (t, { size = 10, bold = false, color = [31, 41, 55], x = M, ancho = ANCHO, interl = 0.42, antes = 0 } = {}) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color);
        const lineas = doc.splitTextToSize(limpiar(t), ancho), alto = size * interl;
        y += antes;
        for (const l of lineas) { salto(alto); doc.text(l, x, y + alto * 0.8); y += alto; }
    };
    const titulo = t => {
        salto(18); y += 3;
        doc.setFillColor(...VERDE); doc.rect(M, y, ANCHO, 8, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(255, 255, 255);
        doc.text(limpiar(t), M + 3, y + 5.7); y += 11;
    };
    const subtitulo = (t, color = VERDE_OSC) => { salto(14); texto(t, { size: 11.5, bold: true, color, antes: 2 }); y += 1; };
    const lista = items => items.forEach(it => {
        const antes = y; texto(it, { x: M + 5, ancho: ANCHO - 5 });
        doc.setFillColor(...ORO); doc.circle(M + 1.8, Math.min(antes, y) + 2.6, 0.9, 'F');
        y += 0.8;
    });
    const caja = (etq, t, color) => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
        const lineas = doc.splitTextToSize(limpiar(t), ANCHO - 8), alto = lineas.length * 4.2 + 9;
        salto(alto + 2);
        doc.setDrawColor(...color); doc.setLineWidth(0.5); doc.setFillColor(color[0] * 0.1 + 229, color[1] * 0.1 + 229, color[2] * 0.1 + 229);
        doc.roundedRect(M, y, ANCHO, alto, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...color); doc.text(limpiar(etq), M + 4, y + 5);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(31, 41, 55);
        lineas.forEach((l, i) => doc.text(l, M + 4, y + 9.6 + i * 4.2));
        y += alto + 3;
    };
    const tabla = (cabeceras, filas, anchos, { size = 9 } = {}) => {
        const fila = (celdas, cab) => {
            doc.setFont('helvetica', cab ? 'bold' : 'normal'); doc.setFontSize(size);
            const ls = celdas.map((c, i) => doc.splitTextToSize(limpiar(c), anchos[i] - 3));
            const alto = Math.max(...ls.map(l => l.length)) * size * 0.42 + 3;
            if (y + alto > H - 14) { doc.addPage(); y = M; if (!cab) fila(cabeceras, true); }
            if (cab) { doc.setFillColor(...VERDE_OSC); doc.rect(M, y, ANCHO, alto, 'F'); doc.setTextColor(255, 255, 255); }
            else { doc.setDrawColor(209, 213, 219); doc.setLineWidth(0.2); doc.line(M, y + alto, M + ANCHO, y + alto); doc.setTextColor(31, 41, 55); }
            let x = M; ls.forEach((l, i) => { doc.text(l, x + 1.5, y + size * 0.42 + 0.6); x += anchos[i]; });
            y += alto;
        };
        fila(cabeceras, true); filas.forEach(f => fila(f, false)); y += 3;
    };

    // orden de las letras = el de la frase
    const orden = [...RETOS].sort((a, b) => a.letra - b.letra);
    const clase = r => nombreClase(r.aula);

    // ── Portada ──
    doc.setFillColor(...VERDE_OSC); doc.rect(0, 0, W, 52, 'F');
    doc.setFillColor(...ORO); doc.rect(0, 52, W, 2, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.setTextColor(250, 204, 21);
    doc.text('Escape de Navidad en el instituto', M, 24);
    doc.setFontSize(13); doc.setTextColor(255, 255, 255);
    doc.text('Guía para el profesorado', M, 33);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text(limpiar(`Pikt · pikt.es/escapecole${codigo ? `?c=${codigo}` : ''} · ${RETOS.length} salas · ${MINUTOS} minutos`), M, 42);
    y = 62;
    texto(`Contiene soluciones: no la proyectéis ni la dejéis a la vista de los alumnos.`, { bold: true, color: ROJO });
    y += 2;

    titulo('1. De qué va');
    texto(`El Grinch ha cerrado el instituto con todos dentro. Las ${RETOS.length} clases de alumnos (dos plantas) tienen la puerta cerrada con candado. Para abrir cada una hay que resolver su reto. Dentro de cada clase hay un regalo junto a la pizarra: al abrirlo sale una sorpresa y una letra. Con las ${RETOS.length} letras se forma la clave de la puerta principal. Al abrirla espera el Grinch: hay que vencerlo en una batalla final. Después se sale a la nieve.`);
    texto(`Duración: ${MINUTOS} minutos de reloj (más los minutos que regalen algunas sorpresas). Se puede jugar en varias sesiones si se usa el código de profesor (ver apartado 3).`, { antes: 2 });

    titulo('2. Cómo se juega');
    lista([
        'Se juega con toda la clase delante del monitor o la pizarra digital. Un alumno maneja y todos resuelven.',
        'Moverse: W A S D o las flechas. Q y E (o arrastrar con el ratón) para girar la vista. En pantalla táctil (o en el monitor interactivo) aparece un joystick abajo a la izquierda; si no sale, pulsad el botón "Joystick".',
        'Escaleras: se suben andando. Se empieza en el vestíbulo de la planta baja.',
        'Abrir una clase: pulsar (clic) en la puerta con candado. Se abre su reto; se puede salir y volver cuando se quiera, pero en los retos de preguntas se pierden las estrellas conseguidas.',
        'Al resolver el reto se abre la puerta. Hay que entrar en la clase y pulsar el regalo que hay junto a la pizarra: sale la sorpresa y su pregunta o acertijo (un solo intento). Después sale la letra, se acierte o no.',
        `Estrellas: cada pregunta de regalo acertada da una estrella, y cada estrella resta ${ESTRELLA_MS / 1000} segundos al tiempo final (el del cuadro de honor).`,
        'Arriba se ve el reloj y el botón de los regalos (12 clases): candado = sin resolver, regalo = puerta abierta y regalo sin abrir, letra = conseguida.',
        `Penalizaciones: cada fallo en un reto resta 15 segundos; cada intento fallido en la puerta principal, 30 segundos.`,
        'Si se acaba el tiempo, el Grinch aparece igualmente y la batalla empieza con menos vidas.',
    ]);

    titulo('3. Antes de la clase: código, enlace y personalización');
    lista([
        'Sin código: se entra en pikt.es/escapecole (o en Escape room > Escape en el instituto) y se juega con la frase y las sorpresas de Pikt. No se guarda el progreso.',
        'Con código de profesor: en la portada del escape pulsa "Soy profesor: personalizar la frase y las sorpresas". Entra con Google y crea tu código si no lo tienes. Te da un enlace directo (pikt.es/escapecole?c=TUCODIGO) que funciona sin que los alumnos inicien sesión.',
        'Sorpresas: puedes cambiar el emoji, el título y el texto de cada regalo, su pregunta o acertijo (respuesta de una palabra o elegir entre 4) y marcar las que regalan un minuto más. Los retos, la clave y las letras de cada clase no cambian.',
        'Frases enviadas: alumnos y profes pueden enviar una frase o dicho con su pregunta desde el escape ("Enviar una frase y una pregunta para los regalos"). Cuando el administrador las aprueba, se puede jugar con ellas en los regalos marcando la casilla de la portada (o con pikt.es/escapecole?regalos=enviados).',
        'Guardar el progreso: con el código, al empezar cada grupo elige "Somos: 3º A..." (o "Otro grupo"). Se guarda solo al abrir puertas y regalos, cada 20 segundos y al ganar. Otro día: "Continuar la partida".',
        'Cuadro de honor: al ganar, el equipo escribe su nombre y los jugadores y queda en un ranking por tiempo (el de tu código, o el general de Pikt sin código). Desde el editor puedes ver y borrar partidas y entradas del cuadro.',
    ]);
    if (codigo) caja('Vuestro enlace', `pikt.es/escapecole?c=${codigo}`, VERDE);

    titulo('4. Cómo organizar a la clase');
    lista([
        'Piloto: maneja el teclado o el joystick. Cambiad de piloto en cada sala para que pasen muchos alumnos.',
        'Navegante: dice a qué clase ir y en qué planta está (usad la tabla de salas).',
        'Secretario/a: apunta cada letra y la clase de la que sale en la hoja de letras (última página de esta guía o en la pizarra). Es imprescindible para la puerta final.',
        'Portavoz: solo pulsa la respuesta cuando la clase se ha puesto de acuerdo (cada fallo cuesta 15 s).',
        'Cronometrador/a: avisa cuando queden 10 y 5 minutos.',
        'Con grupos pequeños: repartid las salas entre grupos de mesa (cada uno prepara en papel un tipo de reto) y el piloto los va llamando.',
        'Consejo: dejad las salas de preguntas para cuando la clase esté más dispersa y las de ingenio (relojes, jarras, acertijo) para el principio, con más energía.',
    ]);

    titulo('5. Las salas');
    tabla(['Clase', 'Planta', 'Reto', 'Tipo', 'Letra'],
        RETOS.map(r => [clase(r), planta(r.aula), r.titulo, SALAS[r.aula]?.tipo.split(':')[0] || '', `${pal[r.letra]} (n.º ${r.letra + 1})`]),
        [22, 28, 58, 50, 22]);

    for (const r of RETOS) {
        const s = SALAS[r.aula] || {}, so = sorpresas[r.aula] || r.sorpresa;
        subtitulo(`${clase(r)} · ${r.titulo}  (${planta(r.aula).toLowerCase()})`);
        texto(s.tipo || '', { bold: true, color: GRIS, size: 9.5 });
        texto(`Qué dice el juego: ${r.texto}`, { antes: 1 });
        if (s.que) texto(`Qué hay que hacer: ${s.que}`, { antes: 1 });
        if (s.guia?.length) { texto('Cómo guiarles:', { bold: true, antes: 1.5 }); lista(s.guia); }
        if (s.variable) texto(s.variable, { color: GRIS, size: 9.5, antes: 0.5 });
        if (s.solucion === 'conecta') {
            caja('Solución (siempre igual)', CONECTA.map(([n, , c]) => `${n}: ${c.map(([f, k]) => `(${f + 1},${k + 1})`).join(' ')}`).join('   ·   ') + '   [casillas (fila, columna) contadas desde arriba a la izquierda]', ROJO);
            // dibujo del tablero resuelto
            const t = 7, x0 = M + (ANCHO - 5 * t) / 2; salto(5 * t + 4);
            doc.setDrawColor(156, 163, 175); doc.setLineWidth(0.2);
            for (let f = 0; f < 5; f++) for (let k = 0; k < 5; k++) doc.rect(x0 + k * t, y + f * t, t, t);
            for (const [, col, c] of CONECTA) {
                doc.setDrawColor(...col); doc.setLineWidth(2.2);
                for (let i = 1; i < c.length; i++) doc.line(x0 + c[i - 1][1] * t + t / 2, y + c[i - 1][0] * t + t / 2, x0 + c[i][1] * t + t / 2, y + c[i][0] * t + t / 2);
                doc.setFillColor(...col); [c[0], c[c.length - 1]].forEach(([f, k]) => doc.circle(x0 + k * t + t / 2, y + f * t + t / 2, 2.3, 'F'));
            }
            y += 5 * t + 4;
        } else if (s.solucion) caja('Solución (siempre igual)', s.solucion, ROJO);
        if (so.pregunta) texto(`Pregunta del regalo: ${so.pregunta.q}  ->  Respuesta: ${so.pregunta.a}${so.pregunta.alt?.length ? ` (también: ${so.pregunta.alt.join(', ')})` : ''}`, { color: ROJO, bold: true, size: 9.5, antes: 1 });
        texto(`Regalo: ${so.titulo}${so.efecto === 'tiempo' ? ' (+1 minuto)' : ''}${/[!?.]$/.test(so.titulo) && so.efecto !== 'tiempo' ? '' : '.'} Letra: ${pal[r.letra]}.`, { color: VERDE, bold: true, size: 9.5, antes: 1 });
        y += 2;
    }

    titulo('6. La puerta principal');
    texto(`Con las ${RETOS.length} letras se va a la puerta principal (planta baja). Un cartel del Grinch dice en qué orden van las letras, nombrando las clases: primero la de una clase, luego la de otra... Hay que colocarlas en ese orden. Cada intento fallido resta 30 segundos.`);
    texto('Cómo guiarles: con la hoja de letras delante, que el secretario lea el orden del cartel y otro alumno vaya buscando la letra de cada clase.', { antes: 1.5 });
    caja('Solución (con la frase actual)', `Orden: ${orden.map(r => `${clase(r)} (${pal[r.letra]})`).join(', ')}.   Clave: ${frase}`, ROJO);

    titulo('7. La batalla final contra el Grinch');
    lista([
        `Para echar al Grinch hay que acertarle ${VIDAS_GRINCH} bolas de nieve. Cada fallo o cada pregunta sin contestar a tiempo quita una vida a la clase.`,
        `Vidas: 3 + 1 por cada 3 regalos abiertos (con los ${RETOS.length} regalos, ${3 + Math.floor(RETOS.length / 3)} vidas). Si se acabó el tiempo, se empieza con 2 vidas menos.`,
        'Se elige cómo luchar: Six Seven (cálculo mental con el 67, 4 opciones, 12 segundos por pregunta) o VaniLa (ordenar letras revueltas para formar una palabra de 5 a 7 letras, 30 segundos).',
        'Six Seven, trucos: 67 = 60 + 7; para "a + ? = 67" restad a 67; para "6 x a + 7" multiplicad primero.',
        'Si el Grinch gana, se pulsa "Revancha" y se vuelve a la batalla (no hay que repetir las salas).',
        'Al ganar: pantalla de victoria con el tiempo total (incluidas penalizaciones), el cuadro de honor y la salida a la nieve.',
    ]);

    titulo('8. Soluciones rápidas (hoja del profesor)');
    tabla(['Sala', 'Solución'], [
        ['3º B · cables', 'Rojo: primera columna recta. Verde: de su punto a la izquierda y baja por la 2.ª columna. Azul: baja una, va a la izquierda hasta la 3.ª columna, baja hasta abajo y gira a la derecha. Amarillo: baja una, derecha, baja una.'],
        ['3º A · acertijo', '01:20 (vale 1:20).'],
        ['2º B · relojes 4 y 7 -> 9', 'Los dos a la vez y empezar a medir; en el 4, girar el de 4; en el 7, girar el de 7; en el 8, girar otra vez el de 7; en el 9, Fin.'],
        ['4º A · jarras 5 y 3 -> 4', '5-0, 2-3, 2-0, 0-2, 5-2, 4-3.'],
        ['1º A · caja fuerte', 'Cambia cada vez (suma de dos números de 2 cifras).'],
        ['3º DIV · enigma', 'Cambia cada vez (tabla de doble entrada).'],
        ['Preguntas (6 salas)', 'Al azar. Provincias: ver tabla siguiente.'],
        ['Preguntas de los regalos', RETOS.filter(r => (sorpresas[r.aula] || r.sorpresa).pregunta).map(r => `${clase(r)}: ${(sorpresas[r.aula] || r.sorpresa).pregunta.a}`).join(' · ') || '-'],
        ['Puerta principal', `${frase}`],
    ], [48, ANCHO - 48]);
    subtitulo('Provincias de cada comunidad autónoma');
    tabla(['Comunidad', 'Provincias'], PROVINCIAS, [45, ANCHO - 45]);

    // ── Hoja de letras para el secretario ──
    doc.addPage(); y = M;
    titulo('Hoja de letras (para el secretario o secretaria)');
    texto('Apuntad aquí la letra de cada clase en cuanto abráis su regalo.', { antes: 1 });
    y += 2;
    tabla(['Clase', 'Planta', 'Reto', 'Letra'], RETOS.map(r => [clase(r), planta(r.aula), r.titulo, '']), [30, 32, 88, 30], { size: 11 });
    subtitulo('La clave (copiad aquí el orden del cartel de la puerta)');
    const n = pal.length, lado = Math.min(13, (ANCHO - (n - 1) * 1.5) / n), x0 = M + (ANCHO - (n * lado + (n - 1) * 1.5)) / 2;
    salto(lado + 10); doc.setDrawColor(...VERDE_OSC); doc.setLineWidth(0.5);
    for (let i = 0; i < n; i++) {
        doc.rect(x0 + i * (lado + 1.5), y, lado, lado);
        doc.setFontSize(7); doc.setTextColor(...GRIS); doc.text(String(i + 1), x0 + i * (lado + 1.5) + lado / 2, y + lado + 4, { align: 'center' });
    }
    y += lado + 8;
    texto(`La frase tiene ${frase.split(' ').length} palabra${frase.includes(' ') ? 's' : ''}.`, { color: GRIS, size: 9.5 });

    // pie con número de página
    const total = doc.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
        doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(150);
        doc.text(`Escape de Navidad en el instituto · Guía del profesorado · pikt.es · ${i} / ${total}`, W / 2, H - 7, { align: 'center' });
    }
    doc.save('Guia_Escape_Navidad_Instituto.pdf');
}
