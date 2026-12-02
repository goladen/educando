// ─────────────────────────────────────────────────────────────────────────────
//  Progreso de la cuenta de alumno en Firestore: progreso_alumnos/{uid} = { datos, actualizado }
//  («datos» es el perfil de utils/progreso.js en JSON). Así el alumno lo tiene en cualquier
//  dispositivo. Sin cuenta, el progreso sigue solo en el dispositivo.
//  Regla necesaria (firebase-reglas/firestore.rules): solo el propio alumno lee y escribe.
// ─────────────────────────────────────────────────────────────────────────────
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { alGuardarProgreso, cambiarPerfil, datosDePerfil, fusionarPerfil, marcarPerfilDeCuenta, olvidarPerfilLocal, perfilActual, perfilDeCuenta } from './progreso';

const ESPERA = 2500; // agrupa varias respuestas seguidas en una sola escritura
const MAX_BYTES = 900000;
let activa = null; // { uid, nombre, quitar, timer, ultimo }

const refDe = (uid) => doc(db, 'progreso_alumnos', uid);

async function subir(s) {
    s.timer = null;
    const datos = datosDePerfil(s.nombre);
    try {
        if (!datos) {
            // «Borrar mi progreso»: también en la cuenta, y se sigue con un perfil vacío
            await deleteDoc(refDe(s.uid));
            s.ultimo = '';
            if (activa === s) cambiarPerfil(s.nombre);
            return;
        }
        const json = JSON.stringify(datos);
        if (json === s.ultimo || json.length > MAX_BYTES) return;
        await setDoc(refDe(s.uid), { datos: json, actualizado: serverTimestamp() });
        s.ultimo = json;
    } catch (e) { console.warn('Progreso en la nube:', e?.code || e?.message); }
}

/** Al entrar un alumno: su perfil del dispositivo pasa a ser el de la cuenta y se une con la nube. */
export async function iniciarProgresoNube(uid, nombreCuenta) {
    if (!uid) return;
    if (activa?.uid === uid) return;
    detenerProgresoNube(false);
    const nombre = String(nombreCuenta || 'Mi cuenta').trim().slice(0, 40) || 'Mi cuenta';
    const s = { uid, nombre, quitar: null, timer: null, ultimo: null };
    activa = s;
    const previo = perfilDeCuenta();
    if (previo && previo !== nombre) olvidarPerfilLocal(previo); // otra cuenta que no cerró sesión
    marcarPerfilDeCuenta(nombre);
    if (perfilActual() !== nombre) cambiarPerfil(nombre); // lo jugado sin nombre pasa a la cuenta
    try {
        const snap = await getDoc(refDe(uid));
        if (activa !== s) return;
        if (snap.exists()) { const r = JSON.parse(snap.data().datos || 'null'); fusionarPerfil(nombre, r); s.ultimo = JSON.stringify(r); }
    } catch (e) { console.warn('Progreso en la nube:', e?.code || e?.message); }
    if (activa !== s) return;
    s.quitar = alGuardarProgreso((d) => {
        if (d.perfil !== s.nombre && Object.hasOwn(d.perfiles, s.nombre)) return; // cambios de otro perfil del dispositivo
        clearTimeout(s.timer);
        s.timer = setTimeout(() => subir(s), ESPERA);
    });
    subir(s); // sube lo unido
}

/** Al cerrar sesión: se sube lo pendiente y el perfil de la cuenta se quita de este dispositivo. */
export function detenerProgresoNube(cerrandoSesion = true) {
    const s = activa;
    activa = null;
    if (s) { s.quitar?.(); if (s.timer) { clearTimeout(s.timer); subir(s); } }
    if (cerrandoSesion) {
        const p = s?.nombre || perfilDeCuenta();
        if (p) olvidarPerfilLocal(p);
        marcarPerfilDeCuenta('');
    }
}

export const progresoEnCuenta = () => !!activa;
