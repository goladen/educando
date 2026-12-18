// ═════════════════════════════════════════════════════════════════════════════
//  CABECERA DEL CENTRO para los PDF (exámenes y fichas)
//  El profesor registrado sube el sello/logo de su centro y elige qué datos lleva
//  la cabecera (Nombre, Curso, Fecha, Tipo de examen, Calificación). La parte
//  institucional (sello, nombre del centro, 2.ª línea) puede ser suya o la de una
//  comunidad a la que pertenezca (la comparte un miembro con permiso de edición).
//
//  Dónde se guarda:
//   · localStorage 'pikt_cabecera_pdf' → lo leen los generadores al momento.
//   · users/{uid}.cabeceraPdf          → la copia de la cuenta (otros dispositivos).
//   · comunidades/{id}/ajustes/cabeceraPdf → la del centro, para todos sus miembros.
//
//  Se usa en: utils/pdfRecurso.js (recursos y ficha mezclada) y
//  fichas/FichasImprimibles.jsx (fichas de ejercicios, vía CabeceraHtml.jsx).
// ═════════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from 'react';
import { auth } from '../firebase';

const CLAVE = 'pikt_cabecera_pdf';
const EVENTO = 'pikt-cabecera-pdf';

export const CAMPOS = [
    ['nombre', 'Nombre y apellidos'],
    ['curso', 'Curso'],
    ['fecha', 'Fecha'],
    ['tipo', 'Tipo de examen'],
    ['nota', 'Calificación'],
];

export const TIPOS_SUGERIDOS = ['Examen', 'Control', 'Prueba escrita', 'Recuperación', 'Evaluación inicial', 'Examen final', 'Ficha de trabajo'];

export const CONFIG_INICIAL = {
    activa: true,
    // Parte institucional (propia o copiada de la comunidad)
    logo: null, logoW: 0, logoH: 0,
    alinTipo: 'derecha',      // tipo de examen a la izquierda | centro | derecha
    modo: 'sello',            // 'sello' = sello a la izquierda y datos al lado · 'banda' = imagen de cabecera a todo lo ancho
    centro: '', linea2: '',
    origen: 'propia',         // 'propia' | id de la comunidad
    origenNombre: '',
    origenCab: null,          // uid del miembro cuya cabecera se usa (null = la del centro, en ajustes)
    origenAutor: '',
    // Parte personal (de cada profe)
    tipoExamen: 'Examen', curso: '', fecha: '', asignatura: '',
    campos: { nombre: true, curso: true, fecha: true, tipo: true, nota: true },
};

export function leerCabecera() {
    try {
        const c = JSON.parse(localStorage.getItem(CLAVE) || 'null');
        return c ? { ...CONFIG_INICIAL, ...c, campos: { ...CONFIG_INICIAL.campos, ...(c.campos || {}) } } : null;
    } catch { return null; }
}

export function guardarCabeceraLocal(cfg) {
    try {
        if (cfg) localStorage.setItem(CLAVE, JSON.stringify(cfg)); else localStorage.removeItem(CLAVE);
    } catch (e) { console.warn('[cabeceraPdf] no se pudo guardar en el dispositivo', e); }
    window.dispatchEvent(new Event(EVENTO));
}

// La que se usa al generar: solo si está activada y es de la cuenta con la sesión abierta
export function cabeceraActiva() {
    const c = leerCabecera();
    const uid = auth.currentUser?.uid;
    if (!c || !c.activa || !uid || (c.uid && c.uid !== uid)) return null;
    if (!c.logo && !c.centro && !c.linea2) return null;
    return c;
}

export function useCabeceraPdf() {
    const [cfg, setCfg] = useState(() => cabeceraActiva());
    useEffect(() => {
        const leer = () => setCfg(cabeceraActiva());
        window.addEventListener(EVENTO, leer);
        window.addEventListener('storage', leer);
        const off = auth.onAuthStateChanged(leer);
        return () => { window.removeEventListener(EVENTO, leer); window.removeEventListener('storage', leer); off(); };
    }, []);
    return cfg;
}

// La guardada de esta cuenta aunque esté desactivada (para la casilla «Cabecera del centro»)
export function cabeceraGuardada() {
    const c = leerCabecera();
    const uid = auth.currentUser?.uid;
    return c && uid && (!c.uid || c.uid === uid) ? c : null;
}
export const tieneContenido = (c) => !!(c && (c.logo || c.centro || c.linea2));

export function useCabeceraGuardada() {
    const [cfg, setCfg] = useState(() => cabeceraGuardada());
    useEffect(() => {
        const leer = () => setCfg(cabeceraGuardada());
        window.addEventListener(EVENTO, leer);
        window.addEventListener('storage', leer);
        const off = auth.onAuthStateChanged(leer);
        return () => { window.removeEventListener(EVENTO, leer); window.removeEventListener('storage', leer); off(); };
    }, []);
    return cfg;
}

// ─── Firestore ──────────────────────────────────────────────────────────────
const PARTE_CENTRO = ['logo', 'logoW', 'logoH', 'modo', 'centro', 'linea2'];
export const parteCentro = (c) => Object.fromEntries(PARTE_CENTRO.map((k) => [k, c?.[k] ?? CONFIG_INICIAL[k]]));
// Cómo se ve una cabecera compartida: solo el sello/centro y los campos para rellenar, vacíos (sin título, curso ni fecha de nadie)
export const cabeceraEnBlanco = (c) => ({ ...CONFIG_INICIAL, ...parteCentro(c), tipoExamen: '', curso: '', fecha: '', asignatura: '', campos: { ...CONFIG_INICIAL.campos } });

async function fs() {
    const [{ db }, m] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
    return { db, ...m };
}

// Al abrir el editor o el centro de PDF: trae la copia de la cuenta y, si viene de
// una comunidad, la versión más reciente del centro (por si otro profe la cambió).
export async function sincronizarCabecera() {
    const user = auth.currentUser;
    if (!user) return leerCabecera();
    const { db, doc, getDoc } = await fs();
    let cfg = leerCabecera();
    if (!cfg || cfg.uid !== user.uid) {
        const snap = await getDoc(doc(db, 'users', user.uid));
        const nube = snap.exists() ? snap.data().cabeceraPdf : null;
        cfg = nube ? { ...CONFIG_INICIAL, ...nube, uid: user.uid } : null;
    }
    if (cfg && cfg.origen && cfg.origen !== 'propia') {
        try {
            // origenCab: uid del miembro cuya cabecera se usa (comunidades/{id}/cabeceras/{uid}); sin él, la «del centro» (ajustes)
            const s = await getDoc(cfg.origenCab
                ? doc(db, 'comunidades', cfg.origen, 'cabeceras', cfg.origenCab)
                : doc(db, 'comunidades', cfg.origen, 'ajustes', 'cabeceraPdf'));
            if (s.exists()) cfg = { ...cfg, ...parteCentro(s.data()) };
        } catch (e) { console.warn('[cabeceraPdf] cabecera de la comunidad', e); }
    }
    if (cfg) guardarCabeceraLocal(cfg);
    return cfg;
}

export async function guardarCabecera(cfg) {
    const user = auth.currentUser;
    if (!user) throw new Error('Inicia sesión para guardar la cabecera');
    const limpio = { ...cfg, uid: user.uid };
    guardarCabeceraLocal(limpio);
    const { db, doc, setDoc } = await fs();
    // Si viene de la comunidad no se duplica el sello en el perfil: se vuelve a leer de allí
    const nube = { ...limpio };
    delete nube.uid;
    if (nube.origen !== 'propia') { nube.logo = null; }
    await setDoc(doc(db, 'users', user.uid), { cabeceraPdf: nube }, { merge: true });
    // La cabecera propia pertenece también a las comunidades del profe: los demás miembros la pueden elegir
    if (limpio.origen === 'propia') publicarMiCabecera(limpio).catch((e) => console.warn('[cabeceraPdf] comunidades', e));
    return limpio;
}

// Comunidades del profe (con su cabecera si la tienen)
export async function misComunidades() {
    const user = auth.currentUser;
    if (!user) return [];
    const { db, collection, query, where, getDocs, doc, getDoc } = await fs();
    const snap = await getDocs(query(collection(db, 'comunidades'), where('miembros', 'array-contains', user.uid)));
    return Promise.all(snap.docs.map(async (d) => {
        const c = d.data();
        let cabecera = null;
        try {
            const s = await getDoc(doc(db, 'comunidades', d.id, 'ajustes', 'cabeceraPdf'));
            if (s.exists()) cabecera = s.data();
        } catch { /* sin permiso o sin cabecera */ }
        const editor = c.creadorUid === user.uid || !(c.lectores || []).includes(user.uid);
        const cabeceras = await cabecerasDeComunidad(d.id, c.miembros || [], cabecera);
        return { id: d.id, nombre: c.nombre || 'Comunidad', editor, cabecera, cabeceras };
    }));
}

export async function compartirConComunidad(comId, cfg) {
    const user = auth.currentUser;
    if (!user) throw new Error('Inicia sesión');
    const { db, doc, setDoc, serverTimestamp } = await fs();
    await setDoc(doc(db, 'comunidades', comId, 'ajustes', 'cabeceraPdf'), {
        ...parteCentro(cfg),
        autorUid: user.uid,
        autorNombre: user.displayName || '',
        actualizado: serverTimestamp(),
    });
}

// ─── Cabeceras de los miembros: comunidades/{id}/cabeceras/{uid} ───────────────
const KEYS_PUBLICAS = ['logo', 'logoW', 'logoH', 'modo', 'centro', 'linea2', 'autorUid', 'autorNombre', 'actualizado'];
const mismaParte = (a, b) => PARTE_CENTRO.every((k) => (a?.[k] ?? CONFIG_INICIAL[k]) === (b?.[k] ?? CONFIG_INICIAL[k]));

/** Todas las cabeceras de una comunidad: la «del centro» (ajustes) y las de cada miembro actual. */
export async function cabecerasDeComunidad(comId, miembros = null, delCentro = undefined) {
    const { db, collection, getDocs, doc, getDoc } = await fs();
    const lista = [];
    try {
        let c = delCentro;
        if (c === undefined) { const s = await getDoc(doc(db, 'comunidades', comId, 'ajustes', 'cabeceraPdf')); c = s.exists() ? s.data() : null; }
        if (c) lista.push({ id: 'centro', origenCab: null, delCentro: true, autorUid: c.autorUid || '', autorNombre: c.autorNombre || '', ...parteCentro(c) });
    } catch { /* sin permiso */ }
    try {
        const snap = await getDocs(collection(db, 'comunidades', comId, 'cabeceras'));
        snap.docs.forEach((d) => {
            if (miembros && !miembros.includes(d.id)) return; // ya no es miembro
            const x = d.data();
            if (!tieneContenido(x)) return;
            lista.push({ id: d.id, origenCab: d.id, delCentro: false, autorUid: d.id, autorNombre: x.autorNombre || '', actualizado: x.actualizado || null, ...parteCentro(x) });
        });
    } catch (e) { console.warn('[cabeceraPdf] cabeceras de la comunidad', e); }
    return lista;
}

/** Publica (o actualiza) mi cabecera propia en mis comunidades; si la dejé vacía, la quita. comIds: solo en esas. */
export async function publicarMiCabecera(cfg, comIds = null) {
    const user = auth.currentUser;
    if (!user || !cfg || cfg.origen !== 'propia') return;
    const { db, collection, query, where, getDocs, doc, getDoc, setDoc, deleteDoc, serverTimestamp } = await fs();
    let ids = comIds;
    if (!ids) {
        const snap = await getDocs(query(collection(db, 'comunidades'), where('miembros', 'array-contains', user.uid)));
        ids = snap.docs.map((d) => d.id);
    }
    const lleno = tieneContenido(cfg);
    await Promise.all(ids.map(async (id) => {
        try {
            const ref = doc(db, 'comunidades', id, 'cabeceras', user.uid);
            const s = await getDoc(ref);
            if (!lleno) { if (s.exists()) await deleteDoc(ref); return; }
            if (s.exists() && mismaParte(s.data(), cfg) && s.data().autorNombre === (user.displayName || '')) return; // sin cambios: no se reescribe la imagen
            const datos = { ...parteCentro(cfg), autorUid: user.uid, autorNombre: user.displayName || '', actualizado: serverTimestamp() };
            await setDoc(ref, Object.fromEntries(Object.entries(datos).filter(([k]) => KEYS_PUBLICAS.includes(k))));
        } catch (e) { console.warn('[cabeceraPdf] publicar en', id, e); }
    }));
}

/** Usar en mis PDF la cabecera de un miembro (o la del centro) de una comunidad. */
export async function usarCabeceraDe(com, cab) {
    const actual = cabeceraGuardada() || leerCabecera() || { ...CONFIG_INICIAL };
    if (cab.autorUid && cab.autorUid === auth.currentUser?.uid && !cab.delCentro) {
        return guardarCabecera({ ...actual, ...parteCentro(cab), origen: 'propia', origenNombre: '', origenCab: null, origenAutor: '', activa: true });
    }
    return guardarCabecera({ ...actual, ...parteCentro(cab), origen: com.id, origenNombre: com.nombre || '', origenCab: cab.origenCab || null, origenAutor: cab.autorNombre || '', activa: true });
}

// ─── Imagen del sello: se reduce en el navegador (Firestore admite 1 MB por documento) ──
export function prepararLogo(archivo, modo = 'sello') {
    return new Promise((resolve, reject) => {
        if (!archivo || !/^image\//.test(archivo.type)) { reject(new Error('Elige una imagen (PNG o JPG)')); return; }
        const lector = new FileReader();
        lector.onerror = () => reject(new Error('No se pudo leer la imagen'));
        lector.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('No se pudo abrir la imagen'));
            img.onload = () => {
                const max = modo === 'banda' ? 1400 : 500;
                const k = Math.min(1, max / Math.max(img.width, img.height));
                const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
                const cv = document.createElement('canvas');
                cv.width = w; cv.height = h;
                const ctx = cv.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                let url = cv.toDataURL('image/png');
                if (url.length > 280000) {
                    // Demasiado grande en PNG: JPEG con fondo blanco
                    const cv2 = document.createElement('canvas');
                    cv2.width = w; cv2.height = h;
                    const c2 = cv2.getContext('2d');
                    c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, w, h); c2.drawImage(cv, 0, 0);
                    for (const q of [0.88, 0.78, 0.65, 0.5]) { url = cv2.toDataURL('image/jpeg', q); if (url.length <= 280000) break; }
                }
                resolve({ logo: url, logoW: w, logoH: h });
            };
            img.src = lector.result;
        };
        lector.readAsDataURL(archivo);
    });
}

// ─── Texto de la fecha y del tipo ──────────────────────────────────────────
export function fechaTexto(f) {
    if (!f) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : f;
}

// ─── Dibujo con jsPDF (unidades mm) ─────────────────────────────────────────
//  texto: función que limpia el texto para las fuentes estándar de jsPDF
//  Devuelve la altura ocupada.
export function dibujarCabeceraPdf(pdf, { x, y, ancho, cfg, texto = (s) => String(s ?? ''), color = [44, 62, 80] }) {
    const c = cfg;
    const formato = (c.logo || '').startsWith('data:image/png') ? 'PNG' : 'JPEG';
    let y0 = y;
    const grisLinea = () => { pdf.setDrawColor(120, 120, 120); pdf.setLineWidth(0.3); };
    const fuente = (est, tam, col = [30, 30, 30]) => { pdf.setFont('helvetica', est); pdf.setFontSize(tam); pdf.setTextColor(...col); };

    // Banda: imagen institucional a todo lo ancho
    if (c.modo === 'banda' && c.logo && c.logoW) {
        let w = ancho, h = (c.logoH / c.logoW) * ancho;
        if (h > 34) { h = 34; w = (c.logoW / c.logoH) * h; }
        try { pdf.addImage(c.logo, formato, x + (ancho - w) / 2, y0, w, h); } catch (e) { console.warn(e); }
        y0 += h + 2;
    }

    const conSello = c.modo !== 'banda' && c.logo && c.logoW;
    const campos = c.campos || {};
    const filas = [];
    if (campos.nombre) filas.push([['Nombre y apellidos', '', 1]]);
    const fila2 = [];
    if (campos.curso) fila2.push(['Curso', c.curso, 0.42]);
    if (campos.fecha) fila2.push(['Fecha', fechaTexto(c.fecha), 0.58]);
    if (fila2.length) filas.push(fila2);
    if (c.asignatura) filas.unshift([['Asignatura', c.asignatura, 1]]);

    const hayCentro = c.modo !== 'banda' && (c.centro || c.linea2);
    const hayTipo = campos.tipo && c.tipoExamen;
    const alin = c.alinTipo || 'derecha';          // dónde va el tipo de examen: izquierda | centro | derecha
    const xi = x + (conSello ? 30 : 0) + 3;
    const xf = x + ancho - (campos.nota ? 24 : 0) - 3;
    // Título (tipo de examen): siempre completo; si no cabe en una línea, en varias
    const t = hayTipo ? texto(c.tipoExamen).toUpperCase() : '';
    fuente('bold', 11, color);
    const lineasT = hayTipo ? pdf.splitTextToSize(t, xf - xi - 6) : [];
    const tw = hayTipo ? Math.min(Math.max(...lineasT.map((l) => pdf.getTextWidth(l))) + 6, xf - xi) : 0;
    const hT = hayTipo ? 7 + (lineasT.length - 1) * 4.8 : 0;
    // Nombre del centro: si no cabe al lado del título, baja a la línea de debajo
    const hCentro = hayCentro ? (c.centro && c.linea2 ? 10 : 6.5) : 0;
    fuente('bold', 10.5, color);
    let wCentro = c.centro ? pdf.getTextWidth(texto(c.centro)) : 0;
    fuente('normal', 8.5);
    if (c.linea2) wCentro = Math.max(wCentro, pdf.getTextWidth(texto(c.linea2)));
    const apilar = alin !== 'centro' && hayCentro && hayTipo && wCentro > xf - xi - tw - 4;
    const hTitulo = alin === 'centro' || apilar
        ? hCentro + (hayTipo ? hT + 2 : 0) + (hayCentro || hayTipo ? 1.5 : 0)
        : (hayCentro || hayTipo ? Math.max(11, hT + 4) : 0);
    const hFilas = filas.length * 8;
    const alto = Math.max(conSello ? 26 : 0, hTitulo + hFilas + 3);
    const anchoSello = conSello ? 30 : 0;
    const anchoNota = campos.nota ? 24 : 0;

    // Marco
    pdf.setDrawColor(...color); pdf.setLineWidth(0.5);
    pdf.rect(x, y0, ancho, alto);
    if (conSello) {
        pdf.line(x + anchoSello, y0, x + anchoSello, y0 + alto);
        const max = { w: anchoSello - 4, h: alto - 4 };
        let w = max.w, h = (c.logoH / c.logoW) * w;
        if (h > max.h) { h = max.h; w = (c.logoW / c.logoH) * h; }
        try { pdf.addImage(c.logo, formato, x + (anchoSello - w) / 2, y0 + (alto - h) / 2, w, h); } catch (e) { console.warn(e); }
    }
    if (anchoNota) {
        const xn = x + ancho - anchoNota;
        pdf.line(xn, y0, xn, y0 + alto);
        fuente('bold', 7.5, [90, 90, 90]);
        pdf.text('CALIFICACIÓN', xn + anchoNota / 2, y0 + 4.5, { align: 'center' });
    }

    let yy = y0;
    if (hTitulo) {
        const cajaTipo = (xc, yc) => {
            fuente('bold', 11, color);
            pdf.setFillColor(241, 245, 249);
            pdf.roundedRect(xc, yc, tw, hT, 1.5, 1.5, 'F');
            lineasT.forEach((l, i) => pdf.text(l, xc + tw / 2, yc + 4.9 + i * 4.8, { align: 'center' }));
        };
        const textoCentro = (xt, yt, anchoTxt, align) => {
            const op = align === 'left' ? undefined : { align };
            fuente('bold', 10.5, color);
            if (c.centro) pdf.text(pdf.splitTextToSize(texto(c.centro), anchoTxt)[0] || '', xt, yt + 5, op);
            fuente('normal', 8.5, [80, 80, 80]);
            if (c.linea2) pdf.text(pdf.splitTextToSize(texto(c.linea2), anchoTxt)[0] || '', xt, yt + (c.centro ? 9 : 5), op);
        };
        if (alin === 'centro') {
            let yc = yy;
            if (hayCentro) { textoCentro((xi + xf) / 2, yc, xf - xi, 'center'); yc += hCentro; }
            if (hayTipo) cajaTipo((xi + xf - tw) / 2, yc + 1);
        } else if (apilar) {
            // Título arriba en su lado y el centro debajo, a todo lo ancho
            cajaTipo(alin === 'izquierda' ? xi : xf - tw, yy + 1.5);
            const yc = yy + hT + 2;
            if (alin === 'izquierda') textoCentro(xf, yc, xf - xi, 'right');
            else textoCentro(xi, yc, xf - xi, 'left');
        } else {
            const anchoTxt = xf - xi - (hayTipo ? tw + 4 : 0);
            const yt = yy + (Math.max(11, hT + 4) - 11) / 2;
            if (alin === 'izquierda') {
                if (hayTipo) cajaTipo(xi, yy + 2);
                if (hayCentro) textoCentro(xf, yt, anchoTxt, 'right');
            } else {
                if (hayCentro) textoCentro(xi, yt, anchoTxt, 'left');
                if (hayTipo) cajaTipo(xf - tw, yy + 2);
            }
        }
        yy += hTitulo;
        pdf.setDrawColor(200, 200, 200); pdf.setLineWidth(0.25);
        pdf.line(x + anchoSello, yy - 1, x + ancho - anchoNota, yy - 1);
    }
    for (const fila of filas) {
        let xc = xi;
        const disponible = xf - xi;
        fila.forEach(([et, valor, parte], k) => {
            const w = disponible * parte - (k < fila.length - 1 ? 4 : 0);
            fuente('bold', 9.5, [60, 60, 60]);
            const etq = `${et}:`;
            pdf.text(etq, xc, yy + 6);
            const xl = xc + pdf.getTextWidth(etq) + 1.5;
            if (valor) { fuente('normal', 10, [20, 20, 20]); pdf.text(pdf.splitTextToSize(texto(valor), xc + w - xl)[0] || '', xl, yy + 6); }
            else { grisLinea(); pdf.line(xl, yy + 6.6, xc + w, yy + 6.6); }
            xc += w + 4;
        });
        yy += 8;
    }
    return y0 - y + alto;
}
