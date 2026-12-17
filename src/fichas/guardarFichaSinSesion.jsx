// ─────────────────────────────────────────────────────────────────────────────
//  Guardar una ficha (FichasImprimibles) cuando NO hay sesión, sin perderla:
//
//  1) «Entrar con Google y guardar»: la ficha se deja en localStorage antes de
//     abrir el login. Al entrar, App cambia de la portada pública al panel del
//     profesor y se vuelve a montar todo; FichasApp la recupera (misma colección),
//     la guarda sola y la borra de aquí. El centro de PDF (/pdf) vuelve a abrir el
//     editor de esa materia (OrigenFichasCtx dice cuál: lo pone BotonFichas).
//  2) «Enviármela con mi código de profesor» (p. ej. en el ordenador de clase):
//     va a informes_juegos (tipo FICHA_PDF, se puede crear sin sesión) con los
//     campos del documento ya preparados; el profe la pasa a sus fichas desde
//     «Mis fichas» del centro de PDF o desde Informes (TarjetaFichaEnviada).
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const TIPO_FICHA_ENVIADA = 'FICHA_PDF';

// { materia, tema, app } del centro de fichas abierto con BotonFichas
export const OrigenFichasCtx = createContext(null);

const LS = 'pikt_ficha_pendiente';
const VIDA = 6 * 3600 * 1000; // una ficha pendiente de guardar dura 6 h

export const guardarPendiente = (coleccion, abrir, ficha) => {
    try { localStorage.setItem(LS, JSON.stringify({ coleccion, abrir: abrir || null, ficha, t: Date.now() })); } catch { /* sin almacenamiento */ }
};
export const leerPendiente = (coleccion = null) => {
    try {
        const p = JSON.parse(localStorage.getItem(LS) || 'null');
        if (!p?.ficha || Date.now() - (p.t || 0) > VIDA) return null;
        return !coleccion || p.coleccion === coleccion ? p : null;
    } catch { return null; }
};
export const borrarPendiente = () => { try { localStorage.removeItem(LS); } catch { /* sin almacenamiento */ } };

// Qué centro de fichas abrir para una colección (si no vino de BotonFichas)
export const abrirDeColeccion = (col) => {
    if (!col || col === 'fichas_mates') return {};
    if (col === 'fichas_enigmic') return { app: 'enigmic' };
    if (col === 'fichas_pasatiempos') return { app: 'pasatiempos' };
    return { materia: col.replace(/^fichas_/, '') };
};

// Códigos de profesor de una cuenta (codigos_profesor/{código} = { uid })
export const misCodigos = async (uid) => {
    if (!uid) return [];
    const snap = await getDocs(query(collection(db, 'codigos_profesor'), where('uid', '==', uid)));
    return snap.docs.map((d) => d.id);
};

// campos: lo que FichasApp guardaría en el documento (sin uid ni autor)
export async function enviarConCodigo({ codigo, coleccion, abrir, campos }) {
    const code = String(codigo || '').trim().toUpperCase();
    if (!code) throw new Error('Escribe tu código de profesor.');
    const snap = await getDoc(doc(db, 'codigos_profesor', code));
    if (!snap.exists()) throw new Error('No hay ningún profesor con ese código.');
    await addDoc(collection(db, 'informes_juegos'), {
        tipo: TIPO_FICHA_ENVIADA, modalidad: 'Individual', fecha: new Date(), codigoProfesor: code,
        coleccion, abrir: abrir || abrirDeColeccion(coleccion), titulo: campos.titulo || 'Ficha', campos,
        jugadores: [], // no es un resultado de alumno: no cuenta en el progreso ni en los rankings
    });
}

// Fichas que me he enviado con mis códigos y aún no he guardado
export async function fichasEnviadas(uid) {
    const codigos = await misCodigos(uid);
    if (!codigos.length) return [];
    const snaps = await Promise.all(codigos.slice(0, 10).map((c) => getDocs(query(collection(db, 'informes_juegos'), where('codigoProfesor', '==', c), where('tipo', '==', TIPO_FICHA_ENVIADA)))));
    return snaps.flatMap((s) => s.docs.map((d) => ({ id: d.id, ...d.data() })))
        .sort((a, b) => (b.fecha?.toMillis?.() || 0) - (a.fecha?.toMillis?.() || 0));
}

// Pasa una ficha enviada a «mis fichas» (su colección) y borra el envío
export async function pasarAMisFichas(inf) {
    const user = auth.currentUser;
    if (!user) throw new Error('Inicia sesión para guardarla.');
    const id = doc(collection(db, inf.coleccion)).id;
    let datos = inf.campos?.datos || '{}';
    try { datos = JSON.stringify({ ...JSON.parse(datos), id }); } catch { /* se guarda tal cual */ }
    await setDoc(doc(db, inf.coleccion, id), {
        ...inf.campos, datos, uid: user.uid, autor: user.displayName || 'Profesor/a',
        creada: new Date(), actualizada: new Date(),
    });
    await deleteDoc(doc(db, 'informes_juegos', inf.id)).catch(() => {});
    return id;
}

// Tarjeta de una ficha enviada (Informes y «Mis fichas» del centro de PDF)
export function TarjetaFichaEnviada({ inf, onHecho }) {
    const [estado, setEstado] = useState(''); // '' | 'guardando' | 'ok' | mensaje de error
    const fecha = inf.fecha?.toDate ? inf.fecha.toDate() : new Date(inf.fecha || 0);
    const guardar = async () => {
        setEstado('guardando');
        try { await pasarAMisFichas(inf); setEstado('ok'); onHecho?.(); } catch (e) { setEstado('❌ ' + e.message); }
    };
    const descartar = async () => {
        setEstado('guardando');
        try { await deleteDoc(doc(db, 'informes_juegos', inf.id)); onHecho?.(); } catch (e) { setEstado('❌ ' + e.message); }
    };
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: 'white', borderRadius: 13, padding: '11px 15px', border: '1.5px solid #e9d5ff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <span style={{ fontSize: '1.4rem' }}>📨</span>
            <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: '#2c3e50', fontSize: '0.92rem' }}>{inf.titulo || 'Ficha'}</div>
                <div style={{ fontSize: '0.74rem', color: '#95a5a6' }}>Ficha enviada con tu código · {fecha.toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            {estado === 'ok' ? <span style={{ color: '#27ae60', fontWeight: 800, fontSize: '0.85rem' }}>✅ Guardada en tus fichas</span> : (
                <>
                    <button onClick={guardar} disabled={estado === 'guardando'} style={{ padding: '7px 14px', borderRadius: 18, border: 'none', background: '#27ae60', color: 'white', fontWeight: 800, cursor: 'pointer', fontSize: '0.82rem' }}>
                        {estado === 'guardando' ? 'Guardando…' : '💾 Guardar en mis fichas'}
                    </button>
                    <button onClick={descartar} disabled={estado === 'guardando'} title="Descartar este envío" style={{ padding: '7px 10px', borderRadius: 18, border: '1px solid #fdd', background: '#fdecea', color: '#e74c3c', fontWeight: 800, cursor: 'pointer', fontSize: '0.82rem' }}>🗑️</button>
                </>
            )}
            {estado.startsWith('❌') && <div style={{ width: '100%', color: '#c0392b', fontSize: '0.8rem', fontWeight: 700 }}>{estado}</div>}
        </div>
    );
}

// Ventana «Guardar la ficha» sin sesión: entrar con Google o enviármela con mi código
export function ModalGuardarSinSesion({ onEntrar, onEnviar, onCerrar }) {
    const [codigo, setCodigo] = useState('');
    const [estado, setEstado] = useState(''); // '' | 'enviando' | 'ok' | error
    const enviar = async () => {
        setEstado('enviando');
        try { await onEnviar(codigo); setEstado('ok'); } catch (e) { setEstado(e.message || 'No se pudo enviar.'); }
    };
    const btn = (c) => ({ width: '100%', padding: '11px 14px', borderRadius: 14, border: 'none', background: c, color: 'white', fontWeight: 900, cursor: 'pointer', fontSize: '0.95rem', fontFamily: 'inherit' });
    return (
        <div onClick={onCerrar} style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(20,10,40,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 22, padding: 22, maxWidth: 440, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.45)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 900, color: '#4a148c', fontSize: '1.08rem' }}>💾 Guardar la ficha</span>
                    <button onClick={onCerrar} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#888' }}>✕</button>
                </div>
                {estado === 'ok' ? (
                    <div style={{ textAlign: 'center', padding: '8px 0' }}>
                        <div style={{ fontSize: '2.6rem' }}>📨</div>
                        <div style={{ fontWeight: 900, color: '#27ae60' }}>¡Enviada a tu cuenta!</div>
                        <div style={{ color: '#555', fontSize: '0.88rem', marginTop: 6 }}>Cuando entres en PiKT con tu cuenta la tienes en <b>🖨️ Generar en PDF › Mis fichas</b> (y en Informes) para guardarla con un clic.</div>
                        <button onClick={onCerrar} style={{ ...btn('#7b1fa2'), marginTop: 14 }}>Seguir con la ficha</button>
                    </div>
                ) : (
                    <>
                        <div style={{ color: '#555', fontSize: '0.88rem' }}>No has iniciado sesión. La ficha <b>no se pierde</b> con ninguna de las dos opciones.</div>
                        <button onClick={onEntrar} style={btn('#4285f4')}>🔐 Entrar con Google y guardarla</button>
                        <div style={{ textAlign: 'center', color: '#999', fontSize: '0.8rem', fontWeight: 700 }}>— o, en un ordenador que no es el tuyo —</div>
                        <div style={{ background: '#faf6fd', border: '2px solid #e1d5ee', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div style={{ fontWeight: 800, color: '#4a148c', fontSize: '0.9rem' }}>📨 Enviármela con mi código de profesor</div>
                            <div style={{ color: '#666', fontSize: '0.8rem' }}>Es el código con el que te llegan los informes de los alumnos. No hace falta iniciar sesión aquí.</div>
                            <input value={codigo} onChange={(e) => { setCodigo(e.target.value.toUpperCase()); setEstado(''); }} onKeyDown={(e) => e.key === 'Enter' && enviar()}
                                placeholder="Ej.: PROF01" maxLength={20}
                                style={{ padding: '10px 12px', borderRadius: 10, border: '2px solid #cbd5e1', fontSize: '1.05rem', fontWeight: 800, letterSpacing: 2, textAlign: 'center', fontFamily: 'inherit' }} />
                            <button onClick={enviar} disabled={estado === 'enviando' || !codigo.trim()} style={{ ...btn('#7b1fa2'), opacity: !codigo.trim() ? 0.5 : 1 }}>{estado === 'enviando' ? 'Enviando…' : '📨 Enviar a mi cuenta'}</button>
                            {estado && estado !== 'enviando' && <div style={{ color: '#c0392b', fontWeight: 700, fontSize: '0.82rem' }}>⚠️ {estado}</div>}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
