// «Clase conjunta»: el profe abre una clase con un código; cada alumno (sin cuenta) envía el objeto que
// ha diseñado y aparece en la clase 3D del profe. Reglas en firebase-reglas/firestore.rules («clases_conjuntas»).
//   clases_conjuntas/{código}               → { profesorUid, titulo, abierta, creada }
//   clases_conjuntas/{código}/objetos/{id}  → { autor, nombre, codigo, sitio, enviado, estado: 'nuevo'|'aprobado'|'oculto',
//                                              dialogo: [{ texto, idioma }] (máx. 3), ensenar: bool (enseña el objeto en la escena) }
// El id del objeto es una clave larga al azar que solo conoce el navegador del alumno: así puede
// reenviarlo (corregirlo) sin cuenta y nadie más puede pisarlo. Solo el profe puede listar los objetos.
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I
const azar = (n, abc = LETRAS) => { const a = crypto.getRandomValues(new Uint32Array(n)); return Array.from(a, x => abc[x % abc.length]).join(''); };
const clase = c => doc(db, 'clases_conjuntas', c);
const objetos = c => collection(db, 'clases_conjuntas', c, 'objetos');

export const urlClaseConjunta = c => `${window.location.origin}/objeto3d?clase=${c}`;
export const qrClaseConjunta = c => `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=6&data=${encodeURIComponent(urlClaseConjunta(c))}`;

export async function crearClaseConjunta(uid, titulo) {
    for (let i = 0; i < 5; i++) {
        const c = azar(6);
        if ((await getDoc(clase(c))).exists()) continue;
        await setDoc(clase(c), { profesorUid: uid, titulo: String(titulo || 'Nuestra clase').slice(0, 60), abierta: true, creada: serverTimestamp() });
        return c;
    }
    throw new Error('No se ha podido crear el código. Vuelve a probar.');
}
export async function misClasesConjuntas(uid) {
    const s = await getDocs(query(collection(db, 'clases_conjuntas'), where('profesorUid', '==', uid)));
    return s.docs.map(d => ({ codigo: d.id, ...d.data() })).sort((a, b) => (b.creada?.toMillis?.() || 0) - (a.creada?.toMillis?.() || 0));
}
export async function leerClaseConjunta(c) {
    const s = await getDoc(clase(String(c || '').toUpperCase()));
    return s.exists() ? { codigo: s.id, ...s.data() } : null;
}
export const abrirClaseConjunta = (c, abierta) => updateDoc(clase(c), { abierta });

/** El profe escucha los objetos de su clase. Devuelve la función para dejar de escuchar. */
export function escucharObjetos(c, alCambiar, alFallar) {
    return onSnapshot(objetos(c), s => alCambiar(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.enviado?.toMillis?.() || 0) - (b.enviado?.toMillis?.() || 0))), alFallar);
}
export const estadoObjeto = (c, id, estado) => updateDoc(doc(objetos(c), id), { estado });
export const borrarObjeto = (c, id) => deleteDoc(doc(objetos(c), id));

/** El alumno envía (o reenvía) su objeto. Devuelve el id (guárdalo para poder reenviarlo). */
const IDIOMAS = ['es', 'en', 'fr', 'it', 'pt', 'de', 'ca'];
export async function enviarObjeto(c, { id, autor, nombre, codigo, sitio, dialogo = [], ensenar = true }) {
    const nid = id || azar(24, 'abcdefghijklmnopqrstuvwxyz0123456789');
    await setDoc(doc(objetos(c), nid), {
        autor: String(autor).trim().slice(0, 30), nombre: String(nombre || 'Objeto').slice(0, 40),
        codigo: String(codigo).slice(0, 8000), sitio: sitio === 'suelo' ? 'suelo' : 'mesa', enviado: serverTimestamp(), estado: 'nuevo',
        dialogo: dialogo.filter(l => String(l.texto || '').trim()).slice(0, 3).map(l => ({ texto: String(l.texto).trim().slice(0, 140), idioma: IDIOMAS.includes(l.idioma) ? l.idioma : 'es' })),
        ensenar: !!ensenar,
    });
    return nid;
}
export async function leerMiObjeto(c, id) {
    const s = await getDoc(doc(objetos(c), id));
    return s.exists() ? s.data() : null;
}
