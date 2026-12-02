// Foto → Recurso con la IA del propio profesor: lee la respuesta pegada y la deja en el formato
// que guardan los editores (AparejaDOS usa hoja.preguntas; Rellenar usa bloques [antes, hueco, después]).
import { extraerArrayJSON, validarRosco, validarOpcionMultiple, validarParejas } from '../iaRecursos';
import { extraerJSON } from './omniPapel';

const str = (v) => String(v ?? '').trim();

// extraerJSON arregla el LaTeX con una sola barra; extraerArrayJSON rescata respuestas cortadas o con texto alrededor
function leerLista(texto) {
    try {
        const d = extraerJSON(texto);
        const lista = Array.isArray(d) ? d : Object.values(d || {}).find(v => Array.isArray(v) && v.some(x => x && typeof x === 'object'));
        if (lista?.some(x => x && typeof x === 'object')) return lista;
    } catch { /* se intenta con el otro lector */ }
    return extraerArrayJSON(texto);
}

function preguntaPro(q) {
    const tipo = str(q?.tipo).toUpperCase();
    const pregunta = str(q?.pregunta);
    if (!pregunta) return null;
    const num = (v, d) => (Number(v) > 0 ? Number(v) : d);
    const base = {
        pregunta, tiempo: num(q.tiempo, 20), puntosMax: num(q.puntosMax, 100), puntosMin: num(q.puntosMin, 10),
        respuesta: '', correcta: '', incorrectas: ['', '', ''], bloques: [], numBloques: 4,
    };
    const bloques = (Array.isArray(q.bloques) ? q.bloques : []).map(str);

    if (tipo === 'MULTIPLE') {
        const [ok] = validarOpcionMultiple([q]);
        return ok ? { ...base, tipo, correcta: ok.correcta, incorrectas: ok.incorrectas } : null;
    }
    if (tipo === 'ORDENAR') {
        const b = bloques.filter(Boolean).slice(0, 8);
        return b.length >= 2 ? { ...base, tipo, bloques: b, numBloques: b.length } : null;
    }
    if (tipo === 'RELLENAR') {
        if (bloques.length >= 3 && bloques[1]) return { ...base, tipo, bloques: bloques.slice(0, 3) };
        const hueco = str(q.respuesta ?? q.correcta);
        if (!hueco) return null;
        const partes = pregunta.split(/_{2,}/);
        // Sin un único hueco no se puede rellenar: pasa a respuesta corta
        if (partes.length !== 2) return { ...base, tipo: 'SIMPLE', respuesta: hueco };
        return { ...base, tipo, pregunta: str(q.enunciado) || 'Completa la frase', bloques: [partes[0].trim(), hueco, partes[1].trim()] };
    }
    if (tipo === 'DIBUJO') return { ...base, tipo, tiempo: num(q.tiempo, 120) };
    const respuesta = str(q.respuesta ?? q.correcta);
    return respuesta ? { ...base, tipo: 'SIMPLE', respuesta } : null;
}

/** → { preguntas, descartadas }. Lanza Error con un mensaje para el profesor si no hay nada aprovechable. */
export function interpretarFoto(juego, texto) {
    let crudo;
    try { crudo = leerLista(texto); } catch {
        throw new Error('No se ha encontrado la lista de preguntas. Copia la respuesta completa de tu IA, desde el primer [ hasta el último ].');
    }
    let preguntas;
    // Uno a uno: así el rosco admite varias definiciones por letra (el juego elige una al azar)
    if (juego === 'PASAPALABRA') preguntas = crudo.flatMap(q => validarRosco([q]));
    else if (juego === 'APAREJADOS') preguntas = validarParejas(crudo);
    else if (juego === 'PILIVE_PRO') preguntas = crudo.map(preguntaPro).filter(Boolean);
    else preguntas = validarOpcionMultiple(crudo);

    if (!preguntas.length) throw new Error('La respuesta no tiene preguntas válidas para este juego. Comprueba que adjuntaste la ficha y que usaste el prompt de este mismo juego.');
    return { preguntas, descartadas: crudo.length - preguntas.length };
}
