// La clase 3D en la cuenta del profe (Firestore). Reglas en firebase-reglas/firestore.rules («aulas3d»).
//   aulas3d/{uid}                  → { clase: { alumnos, distribucion }, pizarra: { plantilla, png }, actualizado }
//   aulas3d/{uid}/lecciones/{id}   → { titulo, leccion, compartida, actualizado }   (compartida = la lee cualquiera con el enlace)
import { doc, getDoc, setDoc, getDocs, deleteDoc, updateDoc, collection, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const MAX_PIZARRA = 700_000; // caracteres del PNG en base64: el documento entero no puede pasar de 1 MB

export async function leerAula(uid) {
    const s = await getDoc(doc(db, 'aulas3d', uid));
    return s.exists() ? s.data() : null;
}
export function guardarClase(uid, { alumnos, distribucion, conAlumnos = true, chicas = 0, estatura = 1.6, profe = 'profesora' }) {
    return setDoc(doc(db, 'aulas3d', uid), { clase: { alumnos, distribucion, conAlumnos, chicas, estatura, profe }, actualizado: serverTimestamp() }, { merge: true });
}
/** Lo que se ve en la pizarra digital: { url, nombre } o null (= pikt.es). Va dentro de «clase» (no hace falta otra regla). */
export function guardarPantalla(uid, pantalla) {
    return setDoc(doc(db, 'aulas3d', uid), { clase: { pantalla: pantalla ? { url: String(pantalla.url).slice(0, 500), nombre: String(pantalla.nombre || '').slice(0, 40) } : null }, actualizado: serverTimestamp() }, { merge: true });
}
/** Modelos del Visor 3D puestos en el aula (dentro de «clase»: no hace falta otra regla). */
export function guardarModelosAula(uid, modelos) {
    return setDoc(doc(db, 'aulas3d', uid), { clase: { modelos: (modelos || []).slice(0, 12).map(m => ({ pid: m.pid, url: String(m.url).slice(0, 500), nombre: String(m.nombre).slice(0, 80), emoji: m.emoji || '🧊', autor: String(m.autor || '').slice(0, 80), licencia: String(m.licencia || '').slice(0, 60), fuente: String(m.fuente || '').slice(0, 300), sitio: m.sitio, altura: Number(m.altura) || 0.5, gira: m.gira !== false })) }, actualizado: serverTimestamp() }, { merge: true });
}
/** Devuelve false si la pizarra es demasiado grande para la cuenta (se queda solo en el dispositivo). */
export async function guardarPizarra(uid, pizarra) {
    if (!pizarra?.png || pizarra.png.length > MAX_PIZARRA) return false;
    await setDoc(doc(db, 'aulas3d', uid), { pizarra: { plantilla: pizarra.plantilla || 'lisa', png: pizarra.png }, actualizado: serverTimestamp() }, { merge: true });
    return true;
}

const lecciones = uid => collection(db, 'aulas3d', uid, 'lecciones');
/** Las lecciones guardadas, como la lista del panel: [{ id, fecha, leccion, compartida }]. */
export async function leerLecciones(uid) {
    const s = await getDocs(query(lecciones(uid), orderBy('actualizado', 'desc'), limit(60)));
    return s.docs.map(d => ({ id: d.id, fecha: d.data().actualizado?.toMillis?.() || Date.now(), leccion: d.data().leccion, compartida: !!d.data().compartida }));
}
export function guardarLeccion(uid, id, leccion, compartida = false) {
    // JSON: Firestore no admite `undefined`
    return setDoc(doc(lecciones(uid), id), { titulo: String(leccion.titulo || '').slice(0, 120), leccion: JSON.parse(JSON.stringify(leccion)), compartida, actualizado: serverTimestamp() });
}
export const borrarLeccion = (uid, id) => deleteDoc(doc(lecciones(uid), id));
export const compartirLeccion = (uid, id, compartida) => updateDoc(doc(lecciones(uid), id), { compartida });

/** Enlace para abrir una lección compartida: /micole?leccion=<uid>~<id> */
export const enlaceLeccion = (uid, id) => `${window.location.origin}/micole?leccion=${uid}~${id}`;
export async function leerLeccionCompartida(codigo) {
    const [uid, id] = String(codigo || '').split('~');
    if (!uid || !id) return null;
    const s = await getDoc(doc(lecciones(uid), id));
    return s.exists() ? s.data().leccion : null;
}

// ── Clase compartida por enlace (para Classroom) ──
//   aulas3d_publicas/{id} → { autorUid, titulo, clase, pantalla, leccion, pizarra, modelos, objetos, intro, actualizado }
// Es una «foto» de la clase que cualquiera puede abrir (sin cuenta) en /micole?c3d=<id>; solo su autor la cambia.
const PUBLICAS = 'aulas3d_publicas';
const idAzar = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
export async function publicarAula(uid, id, datos) {
    const nid = id || idAzar(16);
    await setDoc(doc(db, PUBLICAS, nid), { ...JSON.parse(JSON.stringify(datos)), autorUid: uid, actualizado: serverTimestamp() });
    return nid;
}
export async function leerAulaPublica(id) {
    const s = await getDoc(doc(db, PUBLICAS, String(id || '').slice(0, 40)));
    return s.exists() ? s.data() : null;
}
export const borrarAulaPublica = id => deleteDoc(doc(db, PUBLICAS, id));
export const enlaceAula = id => `${window.location.origin}/micole?c3d=${id}`;
export const classroomAula = (id, titulo) => `https://classroom.google.com/share?url=${encodeURIComponent(enlaceAula(id))}&title=${encodeURIComponent(titulo || 'Nuestra clase 3D')}`;
