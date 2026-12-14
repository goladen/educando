// 🎄 Escape de Navidad del instituto: lo que se guarda en Firestore con el código de profesor.
//  · escape_cole/{CODIGO}: la frase y las sorpresas del profesor (solo las escribe el dueño del código).
//  · escape_cole_partidas/{CODIGO}__{GRUPO}: el progreso de cada clase (se escribe sin cuenta, desde el monitor del aula).
//  · escape_cole_honor/{SALA}/equipos/{id}: cuadro de honor (equipos que escaparon y su tiempo). SALA = código del
//    profesor o «_PIKT» para el ranking general (sin código).
//    Se guardan las AULAS (puertas abiertas y regalos abiertos), no las letras: si el profesor cambia la frase, sigue valiendo.
import { db } from '../firebase';
import { doc, getDoc, setDoc, addDoc, deleteDoc, collection, query, where, orderBy, limit, getDocs, getCountFromServer, serverTimestamp } from 'firebase/firestore';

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
/** p = { abiertas: [aula], regalos: [aula], usado: ms jugados, penal: ms, extra: minutos, fin: bool } */
export async function guardarPartida(codigo, grupo, p) {
    const c = limpiarCodigo(codigo);
    await setDoc(doc(db, 'escape_cole_partidas', idPartida(c, grupo)), {
        codigo: c, grupo: String(grupo).slice(0, 20),
        abiertas: (p.abiertas || []).slice(0, 12), regalos: (p.regalos || []).slice(0, 12),
        usado: Math.max(0, Math.round(p.usado || 0)), penal: Math.max(0, Math.round(p.penal || 0)), extra: Math.max(0, Math.min(12, p.extra | 0)),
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
/** e = { nombre, jugadores: [nombres], tiempo: ms } → devuelve el puesto que ocupa */
export async function guardarHonor(codigo, e) {
    const tiempo = Math.round(e.tiempo);
    await addDoc(colHonor(codigo), {
        nombre: String(e.nombre).trim().slice(0, 40),
        jugadores: (e.jugadores || []).map(j => String(j).trim().slice(0, 30)).filter(Boolean).slice(0, 40),
        tiempo, fecha: serverTimestamp(),
    });
    try { return (await getCountFromServer(query(colHonor(codigo), where('tiempo', '<', tiempo)))).data().count + 1; } catch { return null; }
}
export async function leerHonor(codigo, max = 20) {
    const s = await getDocs(query(colHonor(codigo), orderBy('tiempo'), limit(max)));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export const borrarHonor = (codigo, id) => deleteDoc(doc(db, 'escape_cole_honor', salaHonor(codigo), 'equipos', id));
