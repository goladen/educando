// ─────────────────────────────────────────────────────────────────────────────
//  Fichas PDF de los miembros de una comunidad.
//  Las fichas siguen en su colección (fichas_mates, fichas_ingles…), que solo deja
//  listar las propias o las públicas. Para que los miembros vean TODAS las de sus
//  compañeros se guarda un índice en comunidades/{id}/fichas_pdf/{col}__{fichaId}
//  (lo escribe el dueño: al guardar o borrar una ficha y al abrir «Recursos» de la
//  comunidad). La ficha se abre con su id (get público) desde BotonFichas.
// ─────────────────────────────────────────────────────────────────────────────
import { auth } from '../firebase';
import { CENTROS_FICHAS, centroDeColeccion } from './centrosFichas';

async function fs() {
    const [{ db }, m] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
    return { db, ...m };
}

export const idIndice = (col, id) => `${col}__${id}`;
const ms = (t) => t?.toMillis?.() || (t?.seconds ? t.seconds * 1000 : (t instanceof Date ? t.getTime() : 0));

function resumen(col, id, d, uid) {
    return {
        uid, col, fichaId: id,
        autor: d.autor || auth.currentUser?.displayName || 'Profesor/a',
        titulo: String(d.titulo || 'Ficha sin título').slice(0, 140),
        nEjercicios: d.nEjercicios || 0, nApartados: d.nApartados || 0,
        curso: d.curso || null, etapa: d.etapa || null,
        actualizada: d.actualizada || new Date(),
    };
}

async function idsMisComunidades(uid) {
    const { db, collection, query, where, getDocs } = await fs();
    const snap = await getDocs(query(collection(db, 'comunidades'), where('miembros', 'array-contains', uid)));
    return snap.docs.map((d) => d.id);
}

/** Tras guardar una ficha: la pone (o la actualiza) en el índice de mis comunidades. */
export async function indexarFicha(col, id, datosDoc) {
    const user = auth.currentUser;
    if (!user || !centroDeColeccion(col)) return;
    try {
        const { db, doc, setDoc } = await fs();
        const ids = await idsMisComunidades(user.uid);
        const r = resumen(col, id, datosDoc, user.uid);
        await Promise.all(ids.map((c) => setDoc(doc(db, 'comunidades', c, 'fichas_pdf', idIndice(col, id)), r).catch(() => {})));
    } catch (e) { console.warn('[fichasComunidad] indexar', e); }
}

/** Tras borrar una ficha: la quita del índice de mis comunidades. */
export async function desindexarFicha(col, id) {
    const user = auth.currentUser;
    if (!user || !centroDeColeccion(col)) return;
    try {
        const { db, doc, getDoc, deleteDoc } = await fs();
        const ids = await idsMisComunidades(user.uid);
        await Promise.all(ids.map(async (c) => {
            const ref = doc(db, 'comunidades', c, 'fichas_pdf', idIndice(col, id));
            const s = await getDoc(ref).catch(() => null);
            if (s?.exists()) await deleteDoc(ref).catch(() => {});
        }));
    } catch (e) { console.warn('[fichasComunidad] desindexar', e); }
}

/**
 * Al abrir «Recursos» de una comunidad: deja el índice de MIS fichas al día en ella
 * (añade las nuevas, actualiza las cambiadas, quita las borradas). Solo escribe lo que cambia.
 */
export async function sincronizarMisFichas(comId) {
    const user = auth.currentUser;
    if (!user || user.isAnonymous) return 0;
    const { db, collection, query, where, getDocs, doc, setDoc, deleteDoc } = await fs();
    const mias = (await Promise.all(CENTROS_FICHAS.map((c) => getDocs(query(collection(db, c.col), where('uid', '==', user.uid)))
        .then((s) => s.docs.map((d) => ({ col: c.col, id: d.id, d: d.data() })))
        .catch(() => [])))).flat();
    const indice = await getDocs(query(collection(db, 'comunidades', comId, 'fichas_pdf'), where('uid', '==', user.uid)));
    const yaEsta = new Map(indice.docs.map((d) => [d.id, d.data()]));
    let cambios = 0;
    const tareas = [];
    for (const f of mias) {
        const k = idIndice(f.col, f.id), viejo = yaEsta.get(k);
        yaEsta.delete(k);
        const r = resumen(f.col, f.id, f.d, user.uid);
        if (viejo && viejo.titulo === r.titulo && ms(viejo.actualizada) === ms(r.actualizada) && viejo.autor === r.autor) continue;
        cambios++;
        tareas.push(setDoc(doc(db, 'comunidades', comId, 'fichas_pdf', k), r).catch((e) => console.warn('[fichasComunidad]', e)));
    }
    for (const k of yaEsta.keys()) { cambios++; tareas.push(deleteDoc(doc(db, 'comunidades', comId, 'fichas_pdf', k)).catch(() => {})); }
    await Promise.all(tareas);
    return cambios;
}

/** Fichas de los miembros actuales de la comunidad (las más recientes primero). */
export async function fichasDeComunidad(comId, miembros = []) {
    const { db, collection, getDocs } = await fs();
    const snap = await getDocs(collection(db, 'comunidades', comId, 'fichas_pdf'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        .filter((f) => miembros.includes(f.uid) && centroDeColeccion(f.col))
        .map((f) => ({ ...f, centro: centroDeColeccion(f.col) }))
        .sort((a, b) => ms(b.actualizada) - ms(a.actualizada));
}
