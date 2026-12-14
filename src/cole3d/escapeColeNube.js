// 🎄 Escape de Navidad del instituto: lo que se guarda en Firestore con el código de profesor.
//  · escape_cole/{CODIGO}: la frase y las sorpresas del profesor (solo las escribe el dueño del código).
//  · escape_cole_partidas/{CODIGO}__{GRUPO}: el progreso de cada clase (se escribe sin cuenta, desde el monitor del aula).
//  · escape_cole_honor/{SALA}/equipos/{id}: cuadro de honor (equipos que escaparon y su tiempo). SALA = código del
//    profesor o «_PIKT» para el ranking general (sin código).
//  · escape_cole_envios/{id}: frases o dichos + pregunta enviados para los regalos; el administrador los aprueba.
//  · escape_cole_config/envios: comunidad cuyos cursos salen en el formulario de envío (la elige el administrador).
//    Se guardan las AULAS (puertas abiertas y regalos abiertos), no las letras: si el profesor cambia la frase, sigue valiendo.
import { db } from '../firebase';
import { doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, getDocs, getCountFromServer, serverTimestamp } from 'firebase/firestore';

export const limpiarCodigo = c => String(c || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
/** «3º A» → «3A», «1º PAI» → «1PAI». */
export const idGrupo = g => String(g || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]/g, '').slice(0, 16);
const idPartida = (codigo, grupo) => `${limpiarCodigo(codigo)}__${idGrupo(grupo)}`;

export async function existeCodigo(codigo) {
    const c = limpiarCodigo(codigo); if (c.length < 3) return false;
    return (await getDoc(doc(db, 'codigos_profesor', c))).exists();
}
export async function leerEscape(codigo) {
    const s = await getDoc(doc(db, 'escape_cole', limpiarCodigo(codigo)));
    return s.exists() ? s.data() : null;
}
export async function guardarEscape(codigo, uid, { frase, sorpresas }) {
    const c = limpiarCodigo(codigo);
    await setDoc(doc(db, 'escape_cole', c), { codigo: c, uid, frase, sorpresas, actualizado: serverTimestamp() });
}

export async function leerPartida(codigo, grupo) {
    const s = await getDoc(doc(db, 'escape_cole_partidas', idPartida(codigo, grupo)));
    return s.exists() ? s.data() : null;
}
/** p = { abiertas: [aula], regalos: [aula], usado: ms jugados, penal: ms, extra: minutos, estrellas: preguntas de regalo acertadas, fin: bool } */
export async function guardarPartida(codigo, grupo, p) {
    const c = limpiarCodigo(codigo);
    await setDoc(doc(db, 'escape_cole_partidas', idPartida(c, grupo)), {
        codigo: c, grupo: String(grupo).slice(0, 20),
        abiertas: (p.abiertas || []).slice(0, 12), regalos: (p.regalos || []).slice(0, 12),
        usado: Math.max(0, Math.round(p.usado || 0)), penal: Math.max(0, Math.round(p.penal || 0)), extra: Math.max(0, Math.min(12, p.extra | 0)), estrellas: Math.max(0, Math.min(12, p.estrellas | 0)),
        fin: !!p.fin, actualizado: serverTimestamp(),
    });
}
export async function partidasDe(codigo) {
    const s = await getDocs(query(collection(db, 'escape_cole_partidas'), where('codigo', '==', limpiarCodigo(codigo))));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export const borrarPartida = id => deleteDoc(doc(db, 'escape_cole_partidas', id));

// ── Cuadro de honor: equipos que han escapado, ordenados por tiempo ──
export const SALA_PUBLICA = '_PIKT';
const salaHonor = codigo => limpiarCodigo(codigo) || SALA_PUBLICA;
const colHonor = codigo => collection(db, 'escape_cole_honor', salaHonor(codigo), 'equipos');
/** e = { nombre, jugadores: [nombres], tiempo: ms (ya con el descuento de las ⭐), estrellas } → devuelve el puesto que ocupa */
export async function guardarHonor(codigo, e) {
    const tiempo = Math.round(e.tiempo);
    await addDoc(colHonor(codigo), {
        nombre: String(e.nombre).trim().slice(0, 40),
        jugadores: (e.jugadores || []).map(j => String(j).trim().slice(0, 30)).filter(Boolean).slice(0, 40),
        tiempo, estrellas: Math.max(0, Math.min(12, e.estrellas | 0)), fecha: serverTimestamp(),
    });
    try { return (await getCountFromServer(query(colHonor(codigo), where('tiempo', '<', tiempo)))).data().count + 1; } catch { return null; }
}
export async function leerHonor(codigo, max = 20) {
    const s = await getDocs(query(colHonor(codigo), orderBy('tiempo'), limit(max)));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export const borrarHonor = (codigo, id) => deleteDoc(doc(db, 'escape_cole_honor', salaHonor(codigo), 'equipos', id));

// ── Frases o dichos + pregunta para los regalos, enviados por alumnos y profes (los aprueba el administrador) ──
const colEnvios = () => collection(db, 'escape_cole_envios');
/** e = { nombre, curso, emoji, frase, pregunta: { tipo: 'CORTA'|'SELECCION', q, a, w?, alt? } } */
export async function enviarFraseEscape(e) {
    await addDoc(colEnvios(), {
        nombre: String(e.nombre).trim().slice(0, 30), curso: String(e.curso || '').trim().slice(0, 40), emoji: String(e.emoji || '💬').slice(0, 8),
        frase: String(e.frase).trim().slice(0, 240), pregunta: e.pregunta, estado: 'pendiente', fecha: serverTimestamp(),
    });
}
export async function enviosAprobados() {
    const s = await getDocs(query(colEnvios(), where('estado', '==', 'aprobada')));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
/** Solo el administrador: todos, los más nuevos primero. */
export async function enviosTodos() {
    const s = await getDocs(colEnvios());
    return s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.fecha?.seconds || 0) - (a.fecha?.seconds || 0));
}
export const decidirEnvio = (id, estado) => updateDoc(doc(db, 'escape_cole_envios', id), { estado });
export const borrarEnvio = id => deleteDoc(doc(db, 'escape_cole_envios', id));
export async function leerConfigEnvios() {
    const s = await getDoc(doc(db, 'escape_cole_config', 'envios'));
    return s.exists() ? s.data() : {};
}
export const guardarConfigEnvios = c => setDoc(doc(db, 'escape_cole_config', 'envios'), { comunidadId: c.comunidadId || '', comunidadNombre: c.comunidadNombre || '' });
/** Nombres de los cursos de una comunidad (son públicos). */
export async function cursosComunidad(comId) {
    if (!comId) return [];
    const s = await getDocs(collection(db, 'comunidades', comId, 'cursos'));
    return s.docs.map(d => d.data()).sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999) || String(a.nombre).localeCompare(String(b.nombre), 'es')).map(c => c.nombre).filter(Boolean);
}
/** Solo el administrador: corregir un envío antes de aprobarlo. */
export const actualizarEnvio = (id, datos) => updateDoc(doc(db, 'escape_cole_envios', id), datos);
