// ═══════════════════════════════════════════════════════════════════
//  PARTIDA FIJA (modo pizarra + fichas en papel)
//  Congela las preguntas y los candados de un escape room para que lo que se proyecta
//  y lo que se imprime (cuadernillo y hoja de respuestas) sea exactamente lo mismo.
//  Se guarda dentro de la configuración: config.partida = { firma, creada, pruebas:[{preguntas, candado}], batalla:[…] }
// ═══════════════════════════════════════════════════════════════════
import { generarPregunta, generarCandado, materiaDePrueba, temaDePrueba, ORDEN_SALAS, pick, tienePreguntas, preguntaDePrueba } from './bancoEscape';
import { candadoRecurso, candadoPropio, codigoLimpio } from './recursosEscape';
import { tr, idiomaEscape } from './i18n';
import { temaEscape } from './tema';
import { juegoDe } from './juegos/catalogo';

export const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const PREGUNTAS_POR_SALA = [4, 5, 6, 8, 10];
export const PREGUNTAS_BATALLA = [6, 8, 10, 12];

/** Huella de las pruebas: si cambian, la partida fija ya no corresponde. */
export const firmaPruebas = (config) => JSON.stringify([
    config.etapa,
    (config.pruebas || []).map(p => [p.id, p.tipo, p.materia, p.tema, p.codigo, p.texto, p.pista, p.imagen, p.materiaRetos, p.temaRetos, p.recursoId, (p.hojas || []).join('|'), p.preguntas?.length || 0, p.candadoModo, p.candadoCodigo, (p.candadoPistas || []).join('|'), p.candadoPista, p.juego, JSON.stringify(p.cfg || null)]),
]);

// Instrucciones de los candados para jugar en papel / pizarra (sin repartir pistas entre móviles).
// Clave = título en español del candado (c.clave; las partidas antiguas solo tienen el título).
// Historia y Lengua tienen contenido en español: su instrucción no se traduce.
const SIN_TRADUCIR = new Set(['El retrato que habla', 'El pergamino desordenado']);
const INSTRUCCION_PAPEL = {
    'Candado de 4 cifras': 'Cada cifra del código es el resultado de una operación. Resolved las cuatro operaciones de las pistas y escribid las cifras en orden.',
    'La capital secreta': 'El fantasma bibliotecario esconde una ciudad. Con las pistas, descubrid de qué país es la bandera… ¡y escribid su CAPITAL!',
    'El retrato que habla': 'Un retrato ha perdido su placa con el nombre. Leed sus recuerdos en las pistas y descubrid quién es.',
    'El candado de las respuestas': 'Cada pista es una pregunta. Contestadlas: la letra de cada respuesta correcta, en orden, forma el código.',
    'El pergamino desordenado': 'Las letras de una palabra mágica se han desperdigado por la cripta. Juntad todas las letras de las pistas y ordenadlas.',
};

/** Candado preparado para el modo pizarra y las fichas: sin referencias a los móviles. Sirve también para partidas antiguas. */
export function candadoParaPapel(c) {
    if (!c || c.manual) return c;
    return {
        ...c,
        instruccion: INSTRUCCION_PAPEL[c.clave || c.titulo] ? (SIN_TRADUCIR.has(c.clave || c.titulo) ? INSTRUCCION_PAPEL[c.clave || c.titulo] : tr(INSTRUCCION_PAPEL[c.clave || c.titulo])) : c.instruccion,
        pistas: (c.pistas || []).map(p => ({ ...p, texto: String(p.texto || '').replace(/^Tus letras:/, 'Letras:').replace(/^Your letters:/, 'Letters:') })),
    };
}

export const partidaVigente = (config) => !!config?.partida && config.partida.firma === firmaPruebas(config)
    && (config.partida.idioma || 'es') === idiomaEscape()
    && (config.partida.tema || 'HALLOWEEN') === temaEscape()   // los textos de los candados van congelados en el tema
    && (!config.nPreguntas || config.partida.nPreguntas === config.nPreguntas)
    && (!config.nBatalla || config.partida.nBatalla === config.nBatalla);

function preguntasSinRepetir(materia, etapa, tema, n) {
    const vistas = new Set(), lista = [];
    for (let intento = 0; lista.length < n && intento < n * 15; intento++) {
        const q = generarPregunta(materia, etapa, tema);
        const clave = `${q.texto}|${q.detalle || ''}|${q.img || ''}|${(q.frase?.tokens || []).join(' ')}`;
        if (vistas.has(clave)) continue;
        vistas.add(clave);
        lista.push(limpiar(q));
    }
    return lista;
}

const limpiar = (q) => {
    const o = { texto: q.texto, opciones: q.opciones, correcta: q.correcta, materia: q.materia };
    if (q.detalle) o.detalle = q.detalle;
    if (q.grande) o.grande = true;
    if (q.img) o.img = q.img;
    if (q.frase) o.frase = q.frase;
    return o;
};

/** Candado congelado. Las pruebas propias guardan el código tal cual (es la configuración del profe). */
function candadoFijo(prueba, etapa) {
    // sala de juego: la puerta se abre al resolver el juego en la pizarra (sin código)
    if (prueba.tipo === 'JUEGO') return { juego: true, titulo: juegoDe(prueba).nombre, instruccion: '', tipo: 'texto', longitud: null, pistas: [], soluciones: [], solucionVisible: '' };
    if (prueba.tipo === 'MANUAL') {
        const codigos = String(prueba.codigo || '').split('|').map(c => c.trim()).filter(Boolean);
        return {
            titulo: prueba.nombre || tr('La habitación secreta'), instruccion: prueba.texto || '', manual: true,
            tipo: codigos[0] && /^\d+$/.test(codigos[0].replace(/\s/g, '')) ? 'numero' : 'texto',
            longitud: codigos[0] ? codigos[0].length : null, imagen: prueba.imagen || '',
            pistas: prueba.pista ? [{ texto: prueba.pista }] : [],
            soluciones: codigos, solucionVisible: codigos[0] || '',
        };
    }
    if (prueba.tipo === 'RECURSO' && (prueba.candadoModo === 'CIFRAS' || prueba.candadoModo === 'PISTA')) {
        const cod = codigoLimpio(prueba.candadoCodigo);
        return { ...candadoPropio(prueba, { papel: true }), soluciones: [cod], solucionVisible: cod };
    }
    const c = candadoParaPapel(prueba.tipo === 'RECURSO' ? candadoRecurso(prueba) : generarCandado(prueba.materia, etapa, prueba.tema));
    return { clave: c.clave, titulo: c.titulo, instruccion: c.instruccion, tipo: c.tipo, longitud: c.longitud, pistas: c.pistas, soluciones: c.soluciones, solucionVisible: c.solucionVisible };
}

/** N preguntas distintas de un recurso (sin repetir mientras haya). */
function delRecurso(p, n) {
    const lista = [...(p.preguntas || [])].sort(() => Math.random() - 0.5).slice(0, n);
    return lista.map(q => limpiar({ ...q, materia: 'RECURSO' }));
}

export function generarPartidaFija(config, { nPreguntas = 6, nBatalla = 8 } = {}) {
    const etapa = config.etapa;
    const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s*\(.*\)$/, '').trim();
    const pruebas = (config.pruebas || []).map(p => {
        const materia = materiaDePrueba(p);
        const preguntas = p.tipo === 'RECURSO' ? delRecurso(p, nPreguntas)
            : materia ? preguntasSinRepetir(materia, etapa, temaDePrueba(p), nPreguntas) : [];
        const respuestas = new Set(preguntas.map(q => norm(q.opciones[q.correcta])));
        let candado = candadoFijo(p, etapa);
        for (let i = 0; i < 12 && p.tipo === 'MATERIA' && respuestas.has(norm(candado.solucionVisible)); i++) candado = candadoFijo(p, etapa);
        return { id: p.id, preguntas, candado };
    });
    const conPreguntas = (config.pruebas || []).filter(p => tienePreguntas(p));
    const batalla = [];
    const vistas = new Set(pruebas.flatMap(pp => pp.preguntas.map(q => `${q.texto}|${q.detalle || ''}|${q.img || ''}`)));
    for (let i = 0; batalla.length < nBatalla && i < nBatalla * 15; i++) {
        // sin salas de preguntas (p. ej. todo salas de juego): batalla de materias con contenido en el idioma de la partida
        const p = conPreguntas.length ? pick(conPreguntas) : { tipo: 'MATERIA', materia: pick(idiomaEscape() === 'en' ? ['MATES', 'GEOGRAFIA', 'BIOLOGIA', 'INGLES'] : ORDEN_SALAS), tema: 'MIX' };
        const q = preguntaDePrueba(p, etapa);
        const clave = `${q.texto}|${q.detalle || ''}|${q.img || ''}`;
        if (vistas.has(clave)) continue;
        vistas.add(clave); batalla.push(limpiar(q));
    }
    return { firma: firmaPruebas(config), idioma: idiomaEscape(), tema: temaEscape(), creada: Date.now(), nPreguntas, nBatalla, pruebas, batalla };
}
