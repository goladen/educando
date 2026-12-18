import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { db, auth } from '../firebase';
import { descargarPNG, descargarPDF, compartirClassroom, imprimirElemento } from '../utils/exportar';
import { FONDOS, fondoUrl, fondoBg } from '../utils/fondos';
import { callGeminiProxy, extractText } from '../geminiProxy';
import { subirImagenComunidad } from '../config/cloudinary';
import GestionEquipos from '../GestionEquipos';
import {
    collection, query, where, getDocs, getDoc, setDoc,
    doc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove,
    serverTimestamp, onSnapshot, orderBy, limit
} from 'firebase/firestore';
import {
    Users, Plus, Search, X, LogIn, LogOut, Share2, Copy, Trash2,
    Eye, RefreshCw, CheckCircle, ChevronLeft, Lock, Globe, UserCircle,
    Mail, Send, MessageSquare, UserPlus, Clock, Check, ExternalLink,
    FileText, LayoutGrid, ShieldCheck, ChevronRight, GraduationCap, ClipboardList, Calendar,
    MoreVertical, Pencil, Image as ImageIcon, Download, Printer, Link2
} from 'lucide-react';
import { EditorAula } from './MapaAula';
import { onAuthStateChanged } from 'firebase/auth';
const BancoRecursos = lazy(() => import('../bancoRecursos/BancoRecursos'));
const RecursosPdfComunidad = lazy(() => import('./RecursosPdfComunidad'));
import { CompeticionesComunidadPanel } from './CompeticionesTab';
import PanelConversaciones from './MensajesPrivados';

// ─── Helpers ────────────────────────────────────────────────────────────────
const norm = (s) => (s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const AZUL = '#1565C0';
const nuevoId = () => Math.random().toString(36).slice(2, 9);
const fmtFecha = (ts) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};
// Miembro de solo lectura: ve la parte interna pero no puede hacer cambios (lo decide el creador)
const esLector = (comunidad, uid) => uid !== comunidad.creadorUid && (comunidad.lectores || []).includes(uid);

// Borra una comunidad y TODAS sus subcolecciones (Firestore no lo hace en cascada).
// El doc padre se borra el último para que las reglas (que hacen get(padre)) sigan válidas.
async function eliminarComunidadCompleta(comId) {
    // Cursos: borrar su subdoc privado y luego el curso
    const cursosSnap = await getDocs(collection(db, 'comunidades', comId, 'cursos'));
    for (const c of cursosSnap.docs) {
        const priv = await getDocs(collection(db, 'comunidades', comId, 'cursos', c.id, 'privado'));
        await Promise.all(priv.docs.map(d => deleteDoc(d.ref)));
        await deleteDoc(c.ref);
    }
    const subs = ['grupos_compartidos', 'mensajes', 'invitaciones', 'solicitudes', 'eventos'];
    for (const sub of subs) {
        const snap = await getDocs(collection(db, 'comunidades', comId, sub));
        await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
    }
    try { // tolerante por si las reglas de grupos_centro aún no están publicadas
        const gc = await getDocs(collection(db, 'comunidades', comId, 'grupos_centro'));
        await Promise.all(gc.docs.map(d => deleteDoc(d.ref)));
    } catch (_) { /* sin acceso: nada que borrar */ }
    for (const sub of ['ajustes', 'cabeceras', 'fichas_pdf']) { // cabeceras y fichas PDF de los miembros
        try {
            const snap = await getDocs(collection(db, 'comunidades', comId, sub));
            await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
        } catch (_) { /* reglas sin publicar: nada que borrar */ }
    }
    await deleteDoc(doc(db, 'comunidades', comId));
}

// ─── Barra de exportación (imagen / PDF / Classroom) ──────────────────────────
function ExportBar({ targetRef, nombre, classroomUrl, compact, pdfLandscape }) {
    const [busy, setBusy] = useState(false);
    const run = async (fn) => { setBusy(true); try { await fn(targetRef.current, nombre); } catch (e) { alert('No se pudo exportar: ' + e.message); } setBusy(false); };
    return (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button onClick={() => run(descargarPNG)} disabled={busy} style={st.miniBtn} title="Descargar imagen (PNG)"><ImageIcon size={13} />{compact ? '' : ' Imagen'}</button>
            <button onClick={() => run((el, n) => descargarPDF(el, n, pdfLandscape ? { orientacion: 'l' } : undefined))} disabled={busy} style={st.miniBtn} title="Descargar PDF"><Download size={13} />{compact ? '' : ' PDF'}</button>
            <button onClick={() => run(imprimirElemento)} disabled={busy} style={st.miniBtn} title="Imprimir"><Printer size={13} />{compact ? '' : ' Imprimir'}</button>
            {classroomUrl && <button onClick={() => compartirClassroom(classroomUrl, nombre)} style={st.miniBtn} title="Compartir en Google Classroom"><GraduationCap size={13} />{compact ? '' : ' Classroom'}</button>}
        </div>
    );
}

// ─── Selector de fondo con miniaturas ─────────────────────────────────────────
function SelectorFondo({ value, onChange }) {
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
            {FONDOS.map(f => {
                const activo = (value || '') === f.id;
                return (
                    <button key={f.id} onClick={() => onChange(f.id)} title={f.label}
                        style={{
                            width: 30, height: 30, borderRadius: 7, cursor: 'pointer', padding: 0, flexShrink: 0,
                            border: activo ? `2.5px solid ${AZUL}` : '1.5px solid #cdd6ea',
                            backgroundImage: f.url ? `url(${f.url})` : 'none',
                            backgroundSize: 'cover', backgroundPosition: 'center',
                            backgroundColor: f.url ? '#fff' : '#f1f3f7',
                            position: 'relative', overflow: 'hidden',
                        }}>
                        {!f.url && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#95a5a6', fontSize: '0.85rem' }}>⊘</span>}
                    </button>
                );
            })}
        </span>
    );
}

// ─── Modal: crear comunidad ───────────────────────────────────────────────────
// Con 'comunidad' edita la existente (solo el creador puede, por las reglas).
function ModalCrearComunidad({ usuario, onClose, onCreada, comunidad }) {
    const editando = !!comunidad;
    const [nombre, setNombre]           = useState(comunidad?.nombre || '');
    const [descripcion, setDescripcion] = useState(comunidad?.descripcion || '');
    const [imagenUrl, setImagenUrl]     = useState(comunidad?.imagenUrl || '');
    const [webUrl, setWebUrl]           = useState(comunidad?.webUrl || '');
    const [subiendo, setSubiendo]       = useState(null); // null | 0..100
    const [imgFalla, setImgFalla]       = useState(false);
    const fileRef = useRef();

    const subirImagen = async (file) => {
        if (!file) return;
        setError(''); setSubiendo(0);
        try {
            const idToken = await auth.currentUser.getIdToken();
            const r = await subirImagenComunidad(file, { idToken, onProgress: setSubiendo });
            setImagenUrl(r.url); setImgFalla(false);
        } catch (e) { setError('No se pudo subir la imagen: ' + e.message); }
        setSubiendo(null);
    };
    const [guardando, setGuardando]     = useState(false);
    const [error, setError]             = useState('');

    const crear = async () => {
        const n = nombre.trim();
        if (!n) { setError('Ponle un nombre a la comunidad.'); return; }
        setGuardando(true); setError('');
        if (editando) {
            try {
                await updateDoc(doc(db, 'comunidades', comunidad.id), { nombre: n, descripcion: descripcion.trim(), imagenUrl: imagenUrl.trim(), webUrl: webUrl.trim() });
                onCreada({ id: comunidad.id });
            } catch (e) { setError('No se pudo guardar: ' + e.message); setGuardando(false); }
            return;
        }
        try {
            const ref = await addDoc(collection(db, 'comunidades'), {
                nombre: n,
                descripcion: descripcion.trim(),
                imagenUrl: imagenUrl.trim(),
                webUrl: webUrl.trim(),
                creadorUid: usuario.uid,
                creadorNombre: usuario.displayName || 'Profesor/a',   // nunca el correo
                miembros: [usuario.uid],
                fechaCreacion: serverTimestamp(),
            });
            onCreada({ id: ref.id });
        } catch (e) {
            setError('No se pudo crear: ' + e.message);
            setGuardando(false);
        }
    };

    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 500 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}>
                    <div style={st.hTitle}>{editando ? <Pencil size={20} color={AZUL} /> : <Users size={20} color={AZUL} />} {editando ? 'Editar comunidad' : 'Nueva comunidad'}</div>
                    <button onClick={onClose} style={st.closeBtn}><X size={18} /></button>
                </div>
                <div style={st.label}>Nombre</div>
                <input autoFocus value={nombre} onChange={e => setNombre(e.target.value)}
                    placeholder="Ej: Profes de Matemáticas 3º ESO" style={st.input} />
                <div style={st.label}>Descripción (opcional)</div>
                <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)}
                    placeholder="¿De qué va esta comunidad? ¿Quién puede unirse?"
                    rows={3} style={{ ...st.input, resize: 'vertical' }} />
                <div style={st.label}>Imagen (opcional)</div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => fileRef.current?.click()} disabled={subiendo !== null} style={st.btnPrimary}>
                        {subiendo !== null ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Subiendo… {subiendo}%</> : <>📷 Subir imagen</>}
                    </button>
                    {imagenUrl.trim() && <button type="button" onClick={() => { setImagenUrl(''); setImgFalla(false); }} style={{ ...st.btnSec, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={14} /> Quitar</button>}
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { subirImagen(e.target.files?.[0]); e.target.value = ''; }} />
                </div>
                <input value={imagenUrl} onChange={e => { setImagenUrl(e.target.value); setImgFalla(false); }}
                    placeholder="…o pega la dirección de una imagen (https://…)" style={st.input} />
                {/^http:\/\//i.test(imagenUrl.trim()) && <div style={{ ...st.error, marginTop: -6 }}>Esta dirección empieza por http:// y en pikt.es (https) no se verá. Mejor súbela con «📷 Subir imagen».</div>}
                {imgFalla && <div style={{ ...st.error, marginTop: -6 }}>No se puede cargar la imagen de esa dirección. Súbela con «📷 Subir imagen».</div>}
                {imagenUrl.trim() && !imgFalla && (
                    <img src={imagenUrl} alt="" onError={() => setImgFalla(true)}
                        style={{ width: '100%', maxHeight: 140, objectFit: 'cover', borderRadius: 10, marginBottom: 12 }} />
                )}
                <div style={st.label}>Dirección web (opcional)</div>
                <input value={webUrl} onChange={e => setWebUrl(e.target.value)}
                    placeholder="https://…" style={st.input} />
                <div style={st.aviso}>
                    <Lock size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>Cualquier profesor verá el nombre y el escaparate. Para entrar deberá <strong>pedir acceso</strong> (tú lo apruebas) o aceptar tu <strong>invitación</strong>.</span>
                </div>
                {error && <div style={st.error}>{error}</div>}
                <div style={st.btnRow}>
                    <button onClick={onClose} style={st.btnSec}>Cancelar</button>
                    <button onClick={crear} disabled={guardando || subiendo !== null} style={st.btnPrimary}>
                        {guardando ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> {editando ? 'Guardando…' : 'Creando…'}</> : editando ? <><CheckCircle size={14} /> Guardar</> : <><Plus size={14} /> Crear</>}
                    </button>
                </div>
                <style>{spin}</style>
            </div>
        </div>
    );
}

// ─── Modal: compartir un grupo (SOLO NOMBRES, sin notas) ──────────────────────
function ModalCompartirGrupo({ usuario, comunidad, onClose, onCompartido }) {
    const [grupos, setGrupos]     = useState([]);
    const [cargando, setCargando] = useState(true);
    const [compartiendo, setCompartiendo] = useState(null);
    const [error, setError]       = useState('');

    useEffect(() => {
        getDocs(query(collection(db, 'grupos_profesor'), where('profesorUid', '==', usuario.uid)))
            .then(snap => setGrupos(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
            .catch(e => setError(e.message))
            .finally(() => setCargando(false));
    }, [usuario.uid]);

    const compartir = async (g) => {
        setCompartiendo(g.id); setError('');
        try {
            // Solo se comparten los NOMBRES de los alumnos (y su subgrupo). Nunca notas.
            const alumnos = (g.alumnos || []).map(a => ({ id: a.id, nombre: a.nombre, grupo: a.grupo || '' }));
            await addDoc(collection(db, 'comunidades', comunidad.id, 'grupos_compartidos'), {
                nombre: g.nombre || 'Grupo',
                alumnos,
                grupoOrigenId: g.id,
                compartidoPor: usuario.uid,
                compartidoPorNombre: usuario.displayName || usuario.email || 'Profesor/a',
                fechaCompartido: serverTimestamp(),
            });
            onCompartido();
        } catch (e) {
            setError('No se pudo compartir: ' + e.message);
            setCompartiendo(null);
        }
    };

    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}>
                    <div style={st.hTitle}><Share2 size={19} color={AZUL} /> Compartir un grupo</div>
                    <button onClick={onClose} style={st.closeBtn}><X size={18} /></button>
                </div>
                <div style={st.aviso}>
                    <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>Se comparte solo la <strong>lista de nombres</strong> de los alumnos. Las notas y calificaciones <strong>nunca</strong> se comparten.</span>
                </div>
                {cargando ? (
                    <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                ) : grupos.length === 0 ? (
                    <div style={st.vacio}>No tienes grupos. Créalos en Informes → Grupos.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 340, overflowY: 'auto' }}>
                        {grupos.map(g => (
                            <button key={g.id} onClick={() => compartir(g)} disabled={compartiendo} style={st.grupoBtn}>
                                <Users size={15} color={AZUL} />
                                <span style={{ flex: 1, textAlign: 'left' }}>
                                    <strong>{g.nombre}</strong>
                                    <span style={{ marginLeft: 8, color: '#95a5a6', fontSize: '0.8rem' }}>{g.alumnos?.length || 0} alumnos</span>
                                </span>
                                {compartiendo === g.id
                                    ? <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} />
                                    : <Share2 size={15} color="#bdc3c7" />}
                            </button>
                        ))}
                    </div>
                )}
                {error && <div style={{ ...st.error, marginTop: 12 }}>{error}</div>}
                <style>{spin}</style>
            </div>
        </div>
    );
}

// ─── Modal: ver un grupo compartido (solo nombres) ────────────────────────────
function ModalVerGrupo({ compartido, onClose }) {
    const alumnos = compartido.alumnos || [];
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 460 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}>
                    <div>
                        <div style={st.hTitle}>👥 {compartido.nombre}</div>
                        <div style={{ fontSize: '0.75rem', color: '#95a5a6', marginTop: 2 }}>
                            Compartido por {compartido.compartidoPorNombre} · {alumnos.length} alumnos
                        </div>
                    </div>
                    <button onClick={onClose} style={st.closeBtn}><X size={18} /></button>
                </div>
                <div style={{ maxHeight: '60vh', overflow: 'auto', border: '1px solid #e0e4f0', borderRadius: 10 }}>
                    {alumnos.map((a, i) => (
                        <div key={a.id || i} style={{ padding: '8px 12px', borderBottom: '1px solid #f3f3f3', background: i % 2 ? '#fafafa' : 'white', display: 'flex', gap: 8 }}>
                            <span style={{ color: '#bdc3c7', fontSize: '0.8rem', width: 20 }}>{i + 1}</span>
                            <span style={{ color: '#2c3e50' }}>{a.nombre}</span>
                            {a.grupo && <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#95a5a6' }}>{a.grupo}</span>}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─── Lista de nombres de miembros (sin correos) ───────────────────────────────
function ListaNombresMiembros({ comunidad }) {
    const [nombres, setNombres] = useState(null);
    useEffect(() => {
        (async () => {
            const res = [];
            await Promise.all((comunidad.miembros || []).map(async u => {
                try {
                    const s = await getDoc(doc(db, 'users', u));
                    res.push({ uid: u, nombre: (s.exists() && (s.data().displayName || s.data().nombre)) || 'Profesor/a', esCreador: u === comunidad.creadorUid });
                } catch (_) { res.push({ uid: u, nombre: 'Profesor/a', esCreador: u === comunidad.creadorUid }); }
            }));
            res.sort((a, b) => (b.esCreador ? 1 : 0) - (a.esCreador ? 1 : 0));
            setNombres(res);
        })();
    }, [comunidad.miembros, comunidad.creadorUid]);

    return (
        <div style={{ marginBottom: 20 }}>
            <h3 style={st.h3}><Users size={16} /> Miembros ({comunidad.miembros?.length || 0})</h3>
            {nombres === null ? <div style={st.vacioMini}>Cargando…</div> : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {nombres.map(m => (
                        <span key={m.uid} style={{ ...st.chipLink, background: '#f1f3f7', color: '#2c3e50', cursor: 'default' }}>
                            <UserCircle size={13} /> {m.nombre}{m.esCreador && <ShieldCheck size={12} color="#27ae60" />}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Escaparate público: recursos y páginas de los profes miembros ────────────
export function EscaparateMiembros({ comunidad, soloSeccion = null }) {
    const [recursos, setRecursos] = useState([]);
    const [paginas, setPaginas]   = useState([]);
    const [cargando, setCargando] = useState(true);
    // Banco de recursos de los miembros: solo con sesión (no anónima)
    const [usuarioBanco, setUsuarioBanco] = useState(() => (auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser : null));
    useEffect(() => onAuthStateChanged(auth, u => setUsuarioBanco(u && !u.isAnonymous ? u : null)), []);

    useEffect(() => {
        const uids = (comunidad.miembros || []).slice(0, 30);
        if (uids.length === 0) { setCargando(false); return; }
        (async () => {
            try {
                // Recursos públicos de los miembros (in admite hasta 30 valores)
                const recs = [];
                for (let i = 0; i < uids.length; i += 10) {
                    const trozo = uids.slice(i, i + 10);
                    const snap = await getDocs(query(collection(db, 'resources'), where('profesorUid', 'in', trozo)));
                    snap.forEach(d => { const r = { id: d.id, ...d.data() }; if (!r.isPrivate) recs.push(r); });
                }
                setRecursos(recs.slice(0, 60));
                // Páginas de profesor publicadas (doc id = uid)
                const pags = [];
                await Promise.all(uids.map(async u => {
                    const s = await getDoc(doc(db, 'paginas_profesores', u));
                    if (s.exists() && s.data().publicada) pags.push({ uid: u, ...s.data() });
                }));
                setPaginas(pags);
            } catch (e) { console.error(e); }
            setCargando(false);
        })();
    }, [comunidad.miembros]);

    if (cargando) return <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>;

    const verPaginas  = soloSeccion !== 'recursos';
    const verRecursos = soloSeccion !== 'paginas';

    return (
        <div>
            {verPaginas && <>
                <h3 style={st.h3}><FileText size={16} /> Páginas de los profesores ({paginas.length})</h3>
                {paginas.length === 0 ? <div style={st.vacioMini}>Ningún miembro tiene página publicada.</div> : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                        {paginas.map(p => (
                            <a key={p.uid} href={`/${p.slug}`} target="_blank" rel="noreferrer" style={st.chipLink}>
                                <Globe size={13} /> {p.titulo || p.slug} <ExternalLink size={11} />
                            </a>
                        ))}
                    </div>
                )}
            </>}
            {verRecursos && <>
                <h3 style={st.h3}><LayoutGrid size={16} /> Recursos públicos ({recursos.length})</h3>
                {recursos.length === 0 ? <div style={st.vacioMini}>Los miembros no tienen recursos públicos.</div> : (
                    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
                        {recursos.map(r => (
                            <a key={r.id} href={`/?r=${r.id}`} target="_blank" rel="noreferrer" style={st.recCard}>
                                <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: '0.86rem' }}>{r.titulo || 'Recurso'}</div>
                                <div style={{ fontSize: '0.72rem', color: '#95a5a6', marginTop: 3 }}>{r.tipoJuego}</div>
                            </a>
                        ))}
                    </div>
                )}
                <div style={{ marginTop: 24, paddingTop: 16, borderTop: '2px dashed #dfe6f2' }}>
                    {/* Sin sesión se ven solo los recursos públicos del banco */}
                    <Suspense fallback={<div style={st.vacioMini}>Cargando banco de recursos…</div>}>
                        <BancoRecursos key={usuarioBanco?.uid || 'publico'} usuario={usuarioBanco} comunidad={comunidad} />
                    </Suspense>
                </div>
            </>}
        </div>
    );
}

// ─── Vista pública de una comunidad (no soy miembro) ──────────────────────────
function VistaPublicaComunidad({ usuario, comunidad, onBack, onCambio }) {
    const [solicitada, setSolicitada] = useState(false);
    const [invitado, setInvitado]     = useState(false);
    const [cargando, setCargando]     = useState(true);
    const [proc, setProc]             = useState(false);
    const [error, setError]           = useState('');

    useEffect(() => {
        (async () => {
            try {
                const sol = await getDoc(doc(db, 'comunidades', comunidad.id, 'solicitudes', usuario.uid));
                setSolicitada(sol.exists());
                const inv = await getDoc(doc(db, 'comunidades', comunidad.id, 'invitaciones', usuario.uid));
                setInvitado(inv.exists());
            } catch (_) {}
            setCargando(false);
        })();
    }, [comunidad.id, usuario.uid]);

    const pedirAcceso = async () => {
        setProc(true); setError('');
        try {
            await setDoc(doc(db, 'comunidades', comunidad.id, 'solicitudes', usuario.uid), {
                uid: usuario.uid,
                nombre: usuario.displayName || usuario.email || 'Profesor/a',
                email: usuario.email || '',
                fecha: serverTimestamp(),
            });
            setSolicitada(true);
        } catch (e) { setError('No se pudo enviar: ' + e.message); }
        setProc(false);
    };

    const aceptarInvitacion = async () => {
        setProc(true); setError('');
        try {
            await updateDoc(doc(db, 'comunidades', comunidad.id), { miembros: arrayUnion(usuario.uid) });
            await deleteDoc(doc(db, 'comunidades', comunidad.id, 'invitaciones', usuario.uid));
            onCambio();
        } catch (e) { setError('No se pudo aceptar: ' + e.message); }
        setProc(false);
    };

    return (
        <div>
            <button onClick={onBack} style={st.backBtn}><ChevronLeft size={16} /> Comunidades</button>
            <div style={{ background: 'white', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 18 }}>
                {comunidad.imagenUrl && (
                    <img src={comunidad.imagenUrl} alt="" onError={e => { e.currentTarget.style.display = 'none'; }}
                        style={{ width: '100%', height: 150, objectFit: 'cover' }} />
                )}
                <div style={{ padding: '18px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Users size={22} color={AZUL} />
                        <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#2c3e50' }}>{comunidad.nombre}</h2>
                    </div>
                    {comunidad.descripcion && <p style={{ margin: '6px 0 0', color: '#7f8c8d', fontSize: '0.9rem' }}>{comunidad.descripcion}</p>}
                    <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#95a5a6', display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span><UserCircle size={13} style={{ verticalAlign: -2 }} /> {comunidad.creadorNombre}</span>
                        <span>{comunidad.miembros?.length || 1} miembros</span>
                        {comunidad.webUrl && <a href={comunidad.webUrl} target="_blank" rel="noreferrer" style={{ color: AZUL, display: 'flex', alignItems: 'center', gap: 3 }}><ExternalLink size={12} /> Web</a>}
                    </div>
                    <div style={{ marginTop: 14 }}>
                        {cargando ? <span style={{ color: '#95a5a6', fontSize: '0.85rem' }}>…</span>
                            : invitado ? (
                                <button onClick={aceptarInvitacion} disabled={proc} style={{ ...st.btnPrimary, background: '#27ae60' }}>
                                    <Check size={15} /> Tienes invitación — Aceptar y entrar
                                </button>
                            ) : solicitada ? (
                                <span style={st.chipPend}><Clock size={14} /> Solicitud enviada — pendiente de aprobación</span>
                            ) : (
                                <button onClick={pedirAcceso} disabled={proc} style={st.btnPrimary}>
                                    {proc ? <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <><LogIn size={15} /> Pedir acceso</>}
                                </button>
                            )}
                    </div>
                    {error && <div style={{ ...st.error, marginTop: 10 }}>{error}</div>}
                </div>
            </div>

            <div style={st.aviso}>
                <Lock size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                Los grupos de alumnos y los mensajes solo son visibles para los miembros. Abajo puedes ver los miembros y los recursos y páginas públicos de sus profesores.
            </div>

            <h3 style={st.h3}><Calendar size={16} /> Calendario de la comunidad</h3>
            <div style={{ background: 'white', borderRadius: 12, padding: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 20 }}>
                <Calendario usuario={usuario} comunidad={comunidad} puedeEditar={false} />
            </div>

            <ListaNombresMiembros comunidad={comunidad} />
            <EscaparateMiembros comunidad={comunidad} />
            <style>{spin}</style>
        </div>
    );
}

// ─── Enlaces en los mensajes (se abren siempre en otra pestaña) ──────────────
// Acepta «https://…», «http://…» y también «pikt.es/…» o «www.…» sin protocolo.
const normalizarUrl = (u) => {
    let s = (u || '').trim();
    if (!s) return null;
    if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
    try {
        const url = new URL(s);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
        if (!url.hostname.includes('.')) return null;
        return url.href;
    } catch { return null; }
};
const esPikt = (href) => { try { return /(^|\.)pikt\.es$/i.test(new URL(href).hostname); } catch { return false; } };
const hostDe = (href) => { try { return new URL(href).hostname.replace(/^www\./, ''); } catch { return href; } };

const RE_URL = /((?:https?:\/\/|www\.|pikt\.es\/)[^\s<]+[^\s<.,;:!?)\]'"»])/gi;
function TextoConEnlaces({ texto, mio }) {
    const partes = String(texto || '').split(RE_URL);
    return partes.map((p, i) => {
        if (i % 2 === 1) {
            const href = normalizarUrl(p);
            if (href) return (
                <a key={i} href={href} target="_blank" rel="noopener noreferrer"
                    style={{ color: mio ? 'white' : AZUL, textDecoration: 'underline', wordBreak: 'break-all' }}>{p}</a>
            );
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
    });
}

function TarjetaEnlace({ enlace, mio }) {
    const href = normalizarUrl(enlace?.url);
    if (!href) return null;
    const pikt = esPikt(href);
    return (
        <a href={href} target="_blank" rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, padding: '7px 10px', borderRadius: 10, textDecoration: 'none',
                background: mio ? 'rgba(255,255,255,0.18)' : '#eef4ff', color: mio ? 'white' : '#2c3e50', border: mio ? '1px solid rgba(255,255,255,0.35)' : '1px solid #d6e4ff' }}>
            <span style={{ fontSize: '1.2rem' }}>{pikt ? '🎮' : '🔗'}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontWeight: 700, fontSize: '0.84rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {enlace.titulo || (pikt ? 'Abrir en Pikt' : hostDe(href))}
                </span>
                <span style={{ display: 'block', fontSize: '0.68rem', opacity: 0.75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{hostDe(href)}</span>
            </span>
            <ExternalLink size={14} style={{ flexShrink: 0, opacity: 0.8 }} />
        </a>
    );
}

// ─── Panel: mensajes entre miembros ───────────────────────────────────────────
function PanelMensajes({ usuario, comunidad }) {
    const [mensajes, setMensajes] = useState([]);
    const [texto, setTexto]       = useState('');
    const [enviando, setEnviando] = useState(false);
    const [verEnlace, setVerEnlace] = useState(false);
    const [enlaceUrl, setEnlaceUrl] = useState('');
    const [enlaceTitulo, setEnlaceTitulo] = useState('');
    const enlaceValido = enlaceUrl.trim() ? normalizarUrl(enlaceUrl) : null;
    const finRef = useRef();

    // Marca esta comunidad como "leída" para el aviso de la campanita
    const marcarLeido = () => {
        updateDoc(doc(db, 'users', usuario.uid), { [`comunidadesLeidas.${comunidad.id}`]: Date.now() }).catch(() => {});
    };

    useEffect(() => {
        const q = query(collection(db, 'comunidades', comunidad.id, 'mensajes'), orderBy('fecha', 'asc'), limit(200));
        return onSnapshot(q, snap => setMensajes(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    }, [comunidad.id]);

    // Al ver la pestaña y cada vez que llegan mensajes estando abierta → leído
    useEffect(() => { marcarLeido(); }, [comunidad.id, mensajes.length]);

    useEffect(() => { finRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [mensajes.length]);

    const enviar = async () => {
        const t = texto.trim();
        if (verEnlace && enlaceUrl.trim() && !enlaceValido) { alert('El enlace no es válido. Pega una dirección web, p. ej. https://pikt.es/...'); return; }
        const enlace = verEnlace && enlaceValido ? { url: enlaceValido, titulo: enlaceTitulo.trim().slice(0, 120) } : null;
        if (!t && !enlace) return;
        setEnviando(true);
        try {
            await addDoc(collection(db, 'comunidades', comunidad.id, 'mensajes'), {
                autorUid: usuario.uid,
                autorNombre: usuario.displayName || usuario.email || 'Profesor/a',
                texto: t,
                ...(enlace ? { enlace } : {}),
                fecha: serverTimestamp(),
            });
            // Resumen para el aviso de la campanita (sin texto: el doc es público)
            updateDoc(doc(db, 'comunidades', comunidad.id), {
                ultimoMensajeAt: Date.now(),
                ultimoMensajePor: usuario.uid,
            }).catch(() => {});
            setTexto('');
            setEnlaceUrl(''); setEnlaceTitulo(''); setVerEnlace(false);
        } catch (e) { alert('No se pudo enviar: ' + e.message); }
        setEnviando(false);
    };

    return (
        <div>
            <div style={{ maxHeight: 380, overflowY: 'auto', background: '#f8f9fb', borderRadius: 12, padding: 12, marginBottom: 10 }}>
                {mensajes.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#bdc3c7', padding: 30, fontSize: '0.88rem' }}>
                        <MessageSquare size={26} style={{ marginBottom: 6 }} /><br />No hay mensajes. ¡Escribe el primero!
                    </div>
                ) : mensajes.map(m => {
                    const mio = m.autorUid === usuario.uid;
                    return (
                        <div key={m.id} style={{ display: 'flex', justifyContent: mio ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                            <div style={{ maxWidth: '78%', background: mio ? AZUL : 'white', color: mio ? 'white' : '#2c3e50', borderRadius: 12, padding: '7px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                                {!mio && <div style={{ fontSize: '0.7rem', fontWeight: 700, color: AZUL, marginBottom: 2 }}>{m.autorNombre}</div>}
                                {m.texto && <div style={{ fontSize: '0.88rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}><TextoConEnlaces texto={m.texto} mio={mio} /></div>}
                                {m.enlace && <TarjetaEnlace enlace={m.enlace} mio={mio} />}
                                <div style={{ fontSize: '0.62rem', opacity: 0.6, textAlign: 'right', marginTop: 2 }}>{fmtFecha(m.fecha)}</div>
                            </div>
                        </div>
                    );
                })}
                <div ref={finRef} />
            </div>
            {verEnlace && (
                <div style={{ background: '#eef4ff', border: '1px solid #d6e4ff', borderRadius: 10, padding: 10, marginBottom: 8 }}>
                    <div style={{ fontSize: '0.75rem', color: '#5d6d7e', marginBottom: 6 }}>
                        Pega el enlace de un juego de Pikt (botón <strong>Compartir</strong> del juego) o de cualquier web. Se abrirá en otra pestaña.
                    </div>
                    <input value={enlaceUrl} onChange={e => setEnlaceUrl(e.target.value)} autoFocus
                        placeholder="https://pikt.es/..." style={{ ...st.input, marginBottom: 6, borderColor: enlaceUrl.trim() && !enlaceValido ? '#e74c3c' : undefined }} />
                    <input value={enlaceTitulo} onChange={e => setEnlaceTitulo(e.target.value)} maxLength={120}
                        placeholder="Título (opcional), p. ej. «Ahorcado de verbos 2ºA»" style={{ ...st.input, marginBottom: 0 }} />
                    {enlaceValido && <TarjetaEnlace enlace={{ url: enlaceValido, titulo: enlaceTitulo.trim() }} mio={false} />}
                </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setVerEnlace(v => !v)} title="Compartir un enlace"
                    style={{ ...st.btnPrimary, background: verEnlace ? AZUL : '#ecf0f1', color: verEnlace ? 'white' : '#2c3e50' }}><Link2 size={16} /></button>
                <input value={texto} onChange={e => setTexto(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && enviar()}
                    placeholder={verEnlace ? 'Añade un comentario (opcional)…' : 'Escribe un mensaje…'} style={{ ...st.input, marginBottom: 0, flex: 1 }} />
                <button onClick={enviar} disabled={enviando || (!texto.trim() && !enlaceValido)} style={st.btnPrimary}><Send size={16} /></button>
            </div>
        </div>
    );
}

// ─── Panel: miembros, correos, invitar, solicitudes ───────────────────────────
function PanelMiembros({ usuario, comunidad, onCambio }) {
    const esCreador = comunidad.creadorUid === usuario.uid;
    const [info, setInfo]           = useState({});   // uid → { nombre, email }
    const [solicitudes, setSolicitudes] = useState([]);
    const [email, setEmail]         = useState('');
    const [invMsg, setInvMsg]       = useState('');
    const [invitando, setInvitando] = useState(false);
    const [proc, setProc]           = useState(null);
    const [linkCopiado, setLinkCopiado] = useState(false);
    const [chatCon, setChatCon]     = useState(null); // { uid, nombre } → mensaje privado

    const enlaceInvitacion = `${window.location.origin}/comunidad/${comunidad.id}/unirse`;
    const copiarEnlace = async () => {
        try { await navigator.clipboard.writeText(enlaceInvitacion); }
        catch { window.prompt('Copia el enlace:', enlaceInvitacion); }
        setLinkCopiado(true); setTimeout(() => setLinkCopiado(false), 2500);
    };

    // Cargar datos (nombre/email) de cada miembro desde 'users'
    useEffect(() => {
        (async () => {
            const res = {};
            await Promise.all((comunidad.miembros || []).map(async u => {
                try { const s = await getDoc(doc(db, 'users', u)); if (s.exists()) res[u] = s.data(); } catch (_) {}
            }));
            setInfo(res);
        })();
    }, [comunidad.miembros]);

    // Solicitudes de acceso (solo el creador puede leerlas por reglas)
    useEffect(() => {
        if (!esCreador) return;
        const ref = collection(db, 'comunidades', comunidad.id, 'solicitudes');
        return onSnapshot(ref, snap => setSolicitudes(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
            () => {});
    }, [comunidad.id, esCreador]);

    const aprobar = async (s) => {
        setProc(s.id);
        try {
            await updateDoc(doc(db, 'comunidades', comunidad.id), { miembros: arrayUnion(s.uid) });
            await deleteDoc(doc(db, 'comunidades', comunidad.id, 'solicitudes', s.uid));
            onCambio();
        } catch (e) { alert('Error: ' + e.message); }
        setProc(null);
    };
    const denegar = async (s) => {
        setProc(s.id);
        try { await deleteDoc(doc(db, 'comunidades', comunidad.id, 'solicitudes', s.uid)); } catch (e) { alert('Error: ' + e.message); }
        setProc(null);
    };
    const expulsar = async (uid) => {
        setProc(uid);
        try { await updateDoc(doc(db, 'comunidades', comunidad.id), { miembros: arrayRemove(uid), lectores: arrayRemove(uid) }); onCambio(); }
        catch (e) { alert('Error: ' + e.message); }
        setProc(null);
    };
    // Solo lectura: el miembro ve la parte interna pero no puede hacer cambios
    const cambiarLectura = async (uid, lector) => {
        setProc(uid);
        try { await updateDoc(doc(db, 'comunidades', comunidad.id), { lectores: lector ? arrayUnion(uid) : arrayRemove(uid) }); onCambio(); }
        catch (e) { alert('Error: ' + e.message); }
        setProc(null);
    };

    const invitar = async () => {
        const e = email.trim().toLowerCase();
        setInvMsg('');
        if (!e) return;
        setInvitando(true);
        try {
            // Buscar al usuario de pikt.es por correo
            let snap = await getDocs(query(collection(db, 'users'), where('email', '==', e)));
            if (snap.empty) snap = await getDocs(query(collection(db, 'users'), where('email', '==', email.trim())));
            if (snap.empty) { setInvMsg('❌ No hay ningún usuario de pikt.es con ese correo.'); setInvitando(false); return; }
            const u = snap.docs[0];
            if ((comunidad.miembros || []).includes(u.id)) { setInvMsg('Ese usuario ya es miembro.'); setInvitando(false); return; }
            await setDoc(doc(db, 'comunidades', comunidad.id, 'invitaciones', u.id), {
                paraUid: u.id,
                paraEmail: e,
                comunidadId: comunidad.id,
                comunidadNombre: comunidad.nombre,
                deNombre: usuario.displayName || 'Profesor/a',   // nunca el correo
                fecha: serverTimestamp(),
            });
            setInvMsg('✅ Invitación enviada. La verá en su campanita 🔔.');
            setEmail('');
        } catch (err) { setInvMsg('Error: ' + err.message); }
        setInvitando(false);
    };

    return (
        <div>
            {esCreador && (
                <>
                    {solicitudes.length > 0 && (
                        <div style={{ marginBottom: 18 }}>
                            <h3 style={st.h3}><Clock size={16} /> Solicitudes de acceso ({solicitudes.length})</h3>
                            {solicitudes.map(s => (
                                <div key={s.id} style={st.filaMiembro}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, color: '#2c3e50' }}>{s.nombre}</div>
                                        <div style={{ fontSize: '0.76rem', color: '#95a5a6' }}>{s.email}</div>
                                    </div>
                                    <button onClick={() => aprobar(s)} disabled={proc === s.id} style={{ ...st.miniBtn, color: '#27ae60', borderColor: '#b6e2c1' }}><Check size={13} /> Aprobar</button>
                                    <button onClick={() => denegar(s)} disabled={proc === s.id} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><X size={13} /></button>
                                </div>
                            ))}
                        </div>
                    )}
                    <div style={{ marginBottom: 18 }}>
                        <h3 style={st.h3}><UserPlus size={16} /> Invitar por correo</h3>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                                onKeyDown={e => e.key === 'Enter' && invitar()}
                                placeholder="correo@ejemplo.com" style={{ ...st.input, marginBottom: 0, flex: 1 }} />
                            <button onClick={invitar} disabled={invitando || !email.trim()} style={st.btnPrimary}>
                                {invitando ? <RefreshCw size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <><Mail size={15} /> Invitar</>}
                            </button>
                        </div>
                        {invMsg && <div style={{ fontSize: '0.8rem', color: invMsg.startsWith('❌') || invMsg.startsWith('Error') ? '#e74c3c' : '#27ae60', marginTop: 6 }}>{invMsg}</div>}
                    </div>
                </>
            )}

            {/* Enlace de invitación (cualquier miembro puede compartirlo) */}
            <div style={{ marginBottom: 18 }}>
                <h3 style={st.h3}><Share2 size={16} /> Enlace de invitación</h3>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: 8 }}>
                    Compártelo con quien quieras. Al abrirlo podrá <strong>solicitar unirse</strong> (tú apruebas), y si no tiene cuenta se dará de alta con Google.
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input readOnly value={enlaceInvitacion} onFocus={e => e.target.select()}
                        style={{ ...st.input, marginBottom: 0, flex: 1, color: '#555', background: '#f8f9fb' }} />
                    <button onClick={copiarEnlace} style={{ ...st.btnPrimary, background: linkCopiado ? '#27ae60' : AZUL }}>
                        {linkCopiado ? <><CheckCircle size={15} /> Copiado</> : <><Copy size={15} /> Copiar</>}
                    </button>
                </div>
            </div>

            <h3 style={st.h3}><Users size={16} /> Miembros ({comunidad.miembros?.length || 0})</h3>
            {(comunidad.miembros || []).map(uid => {
                const d = info[uid] || {};
                const esC = uid === comunidad.creadorUid;
                const lector = esLector(comunidad, uid);
                return (
                    <div key={uid} style={st.filaMiembro}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                {d.displayName || d.nombre || 'Profesor/a'}
                                {esC && <span style={st.chipMine}><ShieldCheck size={11} /> Creador</span>}
                                {lector && !esCreador && <span style={{ fontSize: '0.66rem', background: '#f1f3f7', color: '#7f8c8d', padding: '1px 7px', borderRadius: 8, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}><Eye size={11} /> Solo lectura</span>}
                                {uid === usuario.uid && <span style={{ fontSize: '0.7rem', color: '#95a5a6' }}>(tú)</span>}
                            </div>
                            {d.email && <div style={{ fontSize: '0.78rem', color: '#7f8c8d', display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={11} /> {d.email}</div>}
                        </div>
                        {uid !== usuario.uid && (
                            <button onClick={() => setChatCon({ uid, nombre: d.displayName || d.nombre || 'Profesor/a' })} title="Mensaje privado"
                                style={{ ...st.miniBtn, color: AZUL }}><MessageSquare size={13} /> Escribir</button>
                        )}
                        {esCreador && !esC && (
                            <label title="Puede ver la parte interna, pero no hacer cambios"
                                style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: lector ? AZUL : '#7f8c8d', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', opacity: proc === uid ? 0.5 : 1 }}>
                                <input type="checkbox" checked={lector} disabled={proc === uid} onChange={e => cambiarLectura(uid, e.target.checked)} />
                                <Eye size={13} /> Solo lectura
                            </label>
                        )}
                        {esCreador && !esC && (
                            <button onClick={() => expulsar(uid)} disabled={proc === uid} title="Expulsar"
                                style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><LogOut size={13} /></button>
                        )}
                    </div>
                );
            })}
            {chatCon && <PanelConversaciones usuario={usuario} inicial={{ con: chatCon }} onClose={() => setChatCon(null)} />}
        </div>
    );
}

// ═══ CURSOS DEL CENTRO ═════════════════════════════════════════════════════════

// Constantes del plano (mismas que MapaAula.jsx)
const CANVAS_W = 760, CANVAS_H = 520, SEAT_W = 74, SEAT_GAP = 3, PAD = 8;
const deskWidth = n => n * SEAT_W + (n - 1) * SEAT_GAP + PAD;

const TIPOS_EVENTO = {
    examen:    { label: 'Examen',    color: '#e74c3c', emoji: '📝' },
    actividad: { label: 'Actividad', color: '#1565C0', emoji: '🎉' },
    entrega:   { label: 'Entrega',   color: '#e67e22', emoji: '📤' },
    reunion:   { label: 'Reunión',   color: '#8e44ad', emoji: '👥' },
    otro:      { label: 'Otro',      color: '#7f8c8d', emoji: '📌' },
};

// ─── Plano del aula en solo lectura ───────────────────────────────────────────
function PlanoView({ plano, nombre, exportable }) {
    const ref = useRef();
    const [bonito, setBonito] = useState(true);
    const [girar, setGirar] = useState(false);
    const rotTxt = girar ? { display: 'inline-block', transform: 'rotate(180deg)' } : null;
    if (!plano || !plano.mesas?.length) return <div style={st.vacioMini}>Sin plano.</div>;
    const sc = 0.62;
    const cw = plano.canvasW || CANVAS_W;
    const ch = plano.canvasH || CANVAS_H;

    const fondoBonito = 'repeating-linear-gradient(0deg, rgba(0,0,0,0.045) 0 1px, transparent 1px 30px), repeating-linear-gradient(90deg, rgba(0,0,0,0.045) 0 1px, transparent 1px 30px), linear-gradient(180deg,#d3e6df,#bfd8d0)';

    return (
      <div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setBonito(true)} style={{ ...st.miniBtn, ...(bonito ? { background: AZUL, color: 'white', borderColor: AZUL } : {}) }}>🎨 Vista bonita</button>
                <button onClick={() => setBonito(false)} style={{ ...st.miniBtn, ...(!bonito ? { background: AZUL, color: 'white', borderColor: AZUL } : {}) }}>Vista simple</button>
            </div>
            {bonito && <button onClick={() => setGirar(v => !v)} style={{ ...st.miniBtn, ...(girar ? { background: AZUL, color: 'white', borderColor: AZUL } : {}) }}>🔄 Girar textos</button>}
            {exportable && <div style={{ marginLeft: 'auto' }}><ExportBar targetRef={ref} nombre={`Plano ${nombre || ''}`.trim()} /></div>}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <div ref={ref} style={{ width: cw * sc }}>
            {bonito && <div style={{ background: '#fff', border: '2px solid #cbb89a', borderBottom: 'none', borderRadius: '10px 10px 0 0', padding: '6px 10px', fontWeight: 800, color: '#5b4321', textAlign: 'center', fontSize: '0.9rem' }}>🪑 {nombre || 'Plano de clase'}</div>}
            <div style={{ position: 'relative', width: cw * sc, height: ch * sc, background: bonito ? fondoBonito : 'linear-gradient(180deg,#f0f4ff,#f8faff)', border: bonito ? '3px solid #cbb89a' : '2px solid #e0e4f0', borderRadius: bonito ? '0 0 12px 12px' : 12, flexShrink: 0 }}>
                {bonito ? (
                    <div style={{ position: 'absolute', top: 6, left: '26%', right: '26%', height: 20, background: 'linear-gradient(#2f6b4f,#245a41)', border: '3px solid #8a5a2b', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#eaf5ef', fontSize: '0.5rem', fontWeight: 700, letterSpacing: 1, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>PIZARRA</div>
                ) : (
                    <div style={{ position: 'absolute', top: 2, left: 0, right: 0, textAlign: 'center', fontSize: '0.55rem', color: '#bdc3c7', fontWeight: 700 }}>▲ PIZARRA / FRENTE</div>
                )}
                {plano.mesas.map(m => {
                    const isP = m.tipo === 'profesor';
                    const w = (isP ? 180 : deskWidth(m.asientos.length)) * sc;
                    const posBase = { position: 'absolute', left: m.x * sc, top: m.y * sc, width: w, transform: `rotate(${m.rot || 0}deg)`, transformOrigin: 'center center' };

                    // ── Vista bonita: mesa de madera + silla ──────────────────
                    if (bonito) {
                        if (isP) return (
                            <div key={m.id} style={posBase}>
                                <div style={{ width: '100%', height: 28, background: 'linear-gradient(160deg,#3a3f4b,#22262e)', borderRadius: 6, boxShadow: '0 3px 6px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e8b06a', fontSize: '0.5rem', fontWeight: 700, letterSpacing: 0.5 }}><span style={rotTxt || undefined}>👩‍🏫 PROFE</span></div>
                            </div>
                        );
                        return (
                            <div key={m.id} style={{ ...posBase, display: 'flex', gap: SEAT_GAP * sc, alignItems: 'flex-start' }}>
                                {m.asientos.map(s => {
                                    const len = (s.alumno || '').length;
                                    const fz = len > 16 ? '0.42rem' : len > 10 ? '0.48rem' : '0.54rem';
                                    return (
                                        <div key={s.id} style={{ width: SEAT_W * sc, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                            <div style={{ width: '100%', minHeight: 22, background: s.alumno ? 'linear-gradient(160deg,#f2ce8d,#d8a860)' : 'linear-gradient(160deg,#efe3cf,#dcc9a8)', border: '1px solid #b98a44', borderRadius: 5, boxShadow: '0 2px 3px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fz, fontWeight: 700, color: '#5b4321', textAlign: 'center', lineHeight: 1.08, padding: '3px 3px', wordBreak: 'break-word', hyphens: 'auto' }}><span style={rotTxt || undefined}>{s.alumno || ''}</span></div>
                                            <div style={{ width: '60%', height: 8, background: 'linear-gradient(#5b6b7a,#3d4a58)', borderRadius: '2px 2px 5px 5px', boxShadow: '0 1px 2px rgba(0,0,0,0.3)' }} />
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    }

                    // ── Vista simple (la de antes) ────────────────────────────
                    const col = isP ? '#e67e22' : '#1565C0';
                    return (
                        <div key={m.id} style={{ ...posBase, borderRadius: 7, border: `2px solid ${col}`, background: 'white', overflow: 'hidden' }}>
                            <div style={{ background: col, height: 12 }} />
                            <div style={{ display: 'flex', gap: SEAT_GAP * sc, padding: 2 }}>
                                {m.asientos.map(s => (
                                    <div key={s.id} style={{ width: SEAT_W * sc, minHeight: 26, borderRadius: 4, border: `1px solid ${isP ? '#e67e22' : s.alumno ? '#a5d6a7' : '#f5c6c2'}`, background: isP ? '#fdf3e7' : s.alumno ? '#e8f5e9' : '#fdeceb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem', fontWeight: 600, color: '#2c3e50', textAlign: 'center', lineHeight: 1.1, padding: 1, wordBreak: 'break-word' }}>
                                        {isP ? 'profe' : (s.alumno || '')}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
          </div>
        </div>
      </div>
    );
}

// ─── Modal: elegir un plano propio (colección planos_aula) ────────────────────
function ModalElegirPlano({ usuario, onClose, onElegido }) {
    const [planes, setPlanes] = useState([]);
    const [cargando, setCargando] = useState(true);
    useEffect(() => {
        getDocs(query(collection(db, 'planos_aula'), where('profesorUid', '==', usuario.uid)))
            .then(s => setPlanes(s.docs.map(d => ({ id: d.id, ...d.data() }))))
            .catch(() => {}).finally(() => setCargando(false));
    }, [usuario.uid]);
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 460 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}>🪑 Elegir plano</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                    : planes.length === 0 ? <div style={st.vacio}>No tienes planos. Créalos en Informes → Plano de clase.</div>
                    : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {planes.map(p => (
                                <button key={p.id} onClick={() => onElegido({ nombre: p.nombre || 'Plano', mesas: p.mesas || [], grupoNombre: p.grupoNombre || '' })} style={st.grupoBtn}>
                                    🪑 <span style={{ flex: 1, textAlign: 'left', fontWeight: 600 }}>{p.nombre || 'Plano'}</span>
                                    <span style={{ fontSize: '0.75rem', color: '#95a5a6' }}>{p.grupoNombre}</span>
                                </button>
                            ))}
                        </div>
                    )}
            </div>
        </div>
    );
}

// ─── Modal: definir listado (grupo compartido, grupo propio o pegar nombres) ──
function ModalListado({ usuario, comunidad, onClose, onGuardado }) {
    const [compartidos, setCompartidos] = useState([]);
    const [propios, setPropios]     = useState([]);
    const [pegar, setPegar]         = useState('');
    const [cargando, setCargando]   = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const c = await getDocs(collection(db, 'comunidades', comunidad.id, 'grupos_compartidos'));
                setCompartidos(c.docs.map(d => ({ id: d.id, ...d.data() })));
                const p = await getDocs(query(collection(db, 'grupos_profesor'), where('profesorUid', '==', usuario.uid)));
                setPropios(p.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (_) {}
            setCargando(false);
        })();
    }, [comunidad.id, usuario.uid]);

    const usarAlumnos = (alumnos) => onGuardado((alumnos || []).map(a => ({ id: a.id || Math.random().toString(36).slice(2, 8), nombre: a.nombre, grupo: a.grupo || '' })));
    const usarPegado = () => {
        const nombres = pegar.split(/\r?\n/).map(l => l.split('\t')[0].trim()).filter(Boolean);
        if (!nombres.length) return;
        onGuardado(nombres.map(n => ({ id: Math.random().toString(36).slice(2, 8), nombre: n, grupo: '' })));
    };

    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}>📋 Listado del curso</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div> : (
                    <>
                        {compartidos.length > 0 && <>
                            <div style={st.label}>Grupos compartidos en la comunidad</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                                {compartidos.map(g => <button key={g.id} onClick={() => usarAlumnos(g.alumnos)} style={st.grupoBtn}><Users size={14} color={AZUL} /><span style={{ flex: 1, textAlign: 'left' }}>{g.nombre}</span><span style={{ fontSize: '0.75rem', color: '#95a5a6' }}>{g.alumnos?.length || 0}</span></button>)}
                            </div>
                        </>}
                        {propios.length > 0 && <>
                            <div style={st.label}>Mis grupos</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                                {propios.map(g => <button key={g.id} onClick={() => usarAlumnos(g.alumnos)} style={st.grupoBtn}><Users size={14} color="#7f8c8d" /><span style={{ flex: 1, textAlign: 'left' }}>{g.nombre}</span><span style={{ fontSize: '0.75rem', color: '#95a5a6' }}>{g.alumnos?.length || 0}</span></button>)}
                            </div>
                        </>}
                        <div style={st.label}>O pegar nombres (uno por línea)</div>
                        <textarea value={pegar} onChange={e => setPegar(e.target.value)} rows={4} placeholder={'Ana García\nLuis Pérez\n…'} style={{ ...st.input, resize: 'vertical' }} />
                        <div style={st.btnRow}><button onClick={usarPegado} disabled={!pegar.trim()} style={st.btnPrimary}>Usar estos nombres</button></div>
                    </>
                )}
                <style>{spin}</style>
            </div>
        </div>
    );
}

// ─── Calendario (mes) ─────────────────────────────────────────────────────────
export function Calendario({ usuario, comunidad, cursoId, cursoNombre, puedeEditar, sinFinde = false, acento, fondo }) {
    const ACC = acento || AZUL;
    const hoy = new Date();
    const [eventos, setEventos] = useState([]);
    const [ver, setVer]         = useState({ y: hoy.getFullYear(), m: hoy.getMonth() });
    const [diaSel, setDiaSel]   = useState(null); // 'YYYY-MM-DD'
    const [anchor, setAnchor]   = useState(null); // DOMRect de la celda pulsada (para el popover)
    const [form, setForm]       = useState(null); // { id?, fecha, titulo, tipo, descripcion }
    const [cursosLista, setCursosLista] = useState([]); // para copiar a otros calendarios
    const [menuEv, setMenuEv]   = useState(null);       // id de evento con menú abierto
    const [copiar, setCopiar]   = useState(null);       // evento a copiar
    const [dragId, setDragId]   = useState(null);       // id de evento arrastrado
    const calRef = useRef(null);                        // para exportar a imagen/PDF

    useEffect(() => {
        const ref = collection(db, 'comunidades', comunidad.id, 'eventos');
        return onSnapshot(ref, snap => {
            let ev = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            if (cursoId) ev = ev.filter(e => e.cursoId === cursoId);
            setEventos(ev);
        }, () => {});
    }, [comunidad.id, cursoId]);

    // Lista de calendarios (cursos) para "copiar a otros"
    useEffect(() => {
        if (!puedeEditar) return;
        getDocs(collection(db, 'comunidades', comunidad.id, 'cursos'))
            .then(s => setCursosLista(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999))))
            .catch(() => {});
    }, [comunidad.id, puedeEditar]);

    const pad = n => String(n).padStart(2, '0');
    const wd1 = (new Date(ver.y, ver.m, 1).getDay() + 6) % 7; // lunes=0..domingo=6
    const diasMes = new Date(ver.y, ver.m + 1, 0).getDate();
    const cols = sinFinde ? 5 : 7;
    const firstCol = sinFinde ? (wd1 < 5 ? wd1 : 0) : wd1;
    const celdas = [];
    for (let i = 0; i < firstCol; i++) celdas.push(null);
    for (let d = 1; d <= diasMes; d++) {
        if (sinFinde) { const wd = (new Date(ver.y, ver.m, d).getDay() + 6) % 7; if (wd >= 5) continue; }
        celdas.push(d);
    }

    const eventosDe = (d) => {
        if (!d) return [];
        const key = `${ver.y}-${pad(ver.m + 1)}-${pad(d)}`;
        return eventos.filter(e => e.fecha === key);
    };
    const cambiarMes = (delta) => {
        const nm = ver.m + delta;
        setVer({ y: ver.y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 });
        setDiaSel(null);
    };
    const abrirForm = (d) => {
        if (!puedeEditar) return;
        const fecha = d ? `${ver.y}-${pad(ver.m + 1)}-${pad(d)}` : `${ver.y}-${pad(ver.m + 1)}-01`;
        setForm({ fecha, titulo: '', tipo: 'examen', descripcion: '' });
    };
    const guardarEvento = async () => {
        if (!form.titulo.trim() || !form.fecha) return;
        try {
            if (form.id) {
                await updateDoc(doc(db, 'comunidades', comunidad.id, 'eventos', form.id), {
                    titulo: form.titulo.trim(), fecha: form.fecha, tipo: form.tipo, descripcion: form.descripcion.trim(),
                });
            } else {
                await addDoc(collection(db, 'comunidades', comunidad.id, 'eventos'), {
                    cursoId: cursoId || '', cursoNombre: cursoNombre || '',
                    titulo: form.titulo.trim(), fecha: form.fecha, tipo: form.tipo,
                    descripcion: form.descripcion.trim(),
                    autorUid: usuario.uid, autorNombre: usuario.displayName || 'Profesor/a',
                    creado: serverTimestamp(),
                });
            }
            setForm(null);
        } catch (e) { alert('No se pudo guardar: ' + e.message); }
    };
    const borrarEvento = async (id) => {
        try { await deleteDoc(doc(db, 'comunidades', comunidad.id, 'eventos', id)); } catch (e) { alert('Error: ' + e.message); }
    };
    const abrirEditar = (e) => { setMenuEv(null); setForm({ id: e.id, fecha: e.fecha, titulo: e.titulo, tipo: e.tipo, descripcion: e.descripcion || '' }); };
    const moverEventoDia = async (id, nuevaFecha) => {
        const ev = eventos.find(e => e.id === id);
        if (!ev || ev.fecha === nuevaFecha) return;
        try { await updateDoc(doc(db, 'comunidades', comunidad.id, 'eventos', id), { fecha: nuevaFecha }); }
        catch (e) { alert('No se pudo mover: ' + e.message); }
    };
    const copiarEventoA = async (cursoIds) => {
        const ev = copiar;
        try {
            await Promise.all(cursoIds.map(cid => {
                const cn = cursosLista.find(c => c.id === cid)?.nombre || '';
                return addDoc(collection(db, 'comunidades', comunidad.id, 'eventos'), {
                    cursoId: cid, cursoNombre: cn,
                    titulo: ev.titulo, fecha: ev.fecha, tipo: ev.tipo, descripcion: ev.descripcion || '',
                    autorUid: usuario.uid, autorNombre: usuario.displayName || 'Profesor/a', creado: serverTimestamp(),
                });
            }));
            setCopiar(null);
        } catch (e) { alert('No se pudo copiar: ' + e.message); }
    };

    const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const hoyKey = `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`;
    const eventosDiaSel = diaSel ? eventos.filter(e => e.fecha === diaSel) : [];
    const publicUrl = `${window.location.origin}/comunidad/${comunidad.id}/${cursoId ? 'curso/' + cursoId : 'calendarios'}`;
    const nombreExport = `${cursoNombre ? cursoNombre + ' - ' : ''}Calendario ${MESES[ver.m]} ${ver.y}`;

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <button onClick={() => cambiarMes(-1)} style={st.miniBtn}><ChevronLeft size={14} /></button>
                <div style={{ fontWeight: 700, color: '#2c3e50', flex: 1, textAlign: 'center', minWidth: 120 }}>{MESES[ver.m]} {ver.y}</div>
                <button onClick={() => cambiarMes(1)} style={st.miniBtn}><ChevronRight size={14} /></button>
                {puedeEditar && <button onClick={() => abrirForm(hoy.getMonth() === ver.m ? hoy.getDate() : 1)} style={{ ...st.btnPrimary, background: ACC }}><Plus size={15} /> Evento</button>}
                <ExportBar targetRef={calRef} nombre={nombreExport} classroomUrl={publicUrl} compact />
            </div>

            <div ref={calRef} style={{ background: 'white', padding: fondo ? 10 : 6, borderRadius: 8, ...fondoBg(fondo) }}>
            <div style={{ textAlign: 'center', fontWeight: 700, color: '#2c3e50', fontSize: '0.92rem', marginBottom: 6 }}>{cursoNombre ? cursoNombre + ' · ' : ''}{MESES[ver.m]} {ver.y}</div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 3 }}>
                {(sinFinde ? ['L', 'M', 'X', 'J', 'V'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D']).map((d, i) => <div key={i} style={{ textAlign: 'center', fontSize: '0.7rem', fontWeight: 700, color: '#95a5a6', padding: 2 }}>{d}</div>)}
                {celdas.map((d, i) => {
                    const evs = eventosDe(d);
                    const key = d ? `${ver.y}-${pad(ver.m + 1)}-${pad(d)}` : null;
                    const esHoy = key === hoyKey;
                    return (
                        <div key={i} onClick={(ev) => d && (setDiaSel(key), setAnchor(ev.currentTarget.getBoundingClientRect()), puedeEditar && evs.length === 0 && abrirForm(d))}
                            onDragOver={puedeEditar ? (ev => { if (dragId && d) ev.preventDefault(); }) : undefined}
                            onDrop={puedeEditar ? (ev => { if (dragId && d) { ev.preventDefault(); moverEventoDia(dragId, key); setDragId(null); } }) : undefined}
                            style={{ minHeight: 64, borderRadius: 8, border: `1.5px ${(puedeEditar && dragId && d) ? 'dashed #94a3b8' : 'solid'} ${diaSel === key ? ACC : (puedeEditar && dragId && d) ? '#94a3b8' : '#eef1f6'}`, background: d ? (esHoy ? ACC + '18' : 'white') : 'transparent', padding: 2, cursor: d ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            {d && <div style={{ fontSize: '0.7rem', fontWeight: esHoy ? 800 : 600, color: esHoy ? ACC : '#7f8c8d', textAlign: 'right', flexShrink: 0 }}>{d}</div>}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, marginTop: 1, overflow: 'hidden' }}>
                                {evs.slice(0, 3).map(e => {
                                    const t = TIPOS_EVENTO[e.tipo] || TIPOS_EVENTO.otro;
                                    return (
                                        <div key={e.id} title={e.titulo}
                                            draggable={puedeEditar}
                                            onDragStart={puedeEditar ? (ev => { ev.stopPropagation(); setDragId(e.id); ev.dataTransfer.effectAllowed = 'move'; }) : undefined}
                                            onDragEnd={() => setDragId(null)}
                                            style={{ fontSize: '0.58rem', lineHeight: 1.25, background: t.color, color: 'white', borderRadius: 3, padding: '0 3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', cursor: puedeEditar ? 'grab' : 'default', opacity: dragId === e.id ? 0.4 : 1 }}>
                                            {e.titulo}
                                        </div>
                                    );
                                })}
                                {evs.length > 3 && <div style={{ fontSize: '0.56rem', color: '#95a5a6', fontWeight: 700, paddingLeft: 2 }}>+{evs.length - 3}</div>}
                            </div>
                        </div>
                    );
                })}
            </div>
            </div>

            {/* Popover del día pulsado (sale de la celda) */}
            {diaSel && anchor && (
                <>
                    <div onClick={() => setDiaSel(null)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
                    <div onClick={e => e.stopPropagation()} style={{
                        position: 'fixed', zIndex: 41,
                        left: Math.max(8, Math.min(anchor.left, window.innerWidth - 268)),
                        top: Math.min(anchor.bottom + 6, Math.max(60, window.innerHeight - 240)),
                        width: 260, maxWidth: '92vw', maxHeight: '60vh', overflowY: 'auto',
                        background: 'white', borderRadius: 12, border: `2px solid ${ACC}`, boxShadow: '0 12px 34px rgba(0,0,0,0.28)', padding: 12,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <div style={{ fontWeight: 800, color: ACC, fontSize: '0.95rem' }}>{diaSel.split('-').reverse().join('/')}</div>
                            {puedeEditar && <button onClick={() => abrirForm(parseInt(diaSel.slice(-2), 10))} title="Añadir" style={{ ...st.miniBtn, marginLeft: 'auto', padding: '4px 8px' }}><Plus size={13} /></button>}
                            <button onClick={() => setDiaSel(null)} style={{ ...st.miniBtn, padding: '4px 8px', marginLeft: puedeEditar ? 0 : 'auto' }}><X size={13} /></button>
                        </div>
                        {eventosDiaSel.length === 0 ? <div style={st.vacioMini}>Sin eventos este día.</div> : eventosDiaSel.map(e => {
                            const t = TIPOS_EVENTO[e.tipo] || TIPOS_EVENTO.otro;
                            return (
                                <div key={e.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '8px 10px', borderLeft: `4px solid ${t.color}`, background: '#fafbfc', borderRadius: 8, marginBottom: 6, position: 'relative' }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: '0.86rem' }}>{t.emoji} {e.titulo}</div>
                                        {!cursoId && e.cursoNombre && <div style={{ fontSize: '0.72rem', color: AZUL }}>{e.cursoNombre}</div>}
                                        {e.descripcion && <div style={{ fontSize: '0.78rem', color: '#7f8c8d', marginTop: 2, whiteSpace: 'pre-wrap' }}>{e.descripcion}</div>}
                                        <div style={{ fontSize: '0.68rem', color: '#bdc3c7', marginTop: 2 }}>{t.label} · {e.autorNombre}</div>
                                    </div>
                                    {puedeEditar && (
                                        <div style={{ position: 'relative' }}>
                                            <button onClick={() => setMenuEv(menuEv === e.id ? null : e.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#95a5a6', padding: 2 }}><MoreVertical size={16} /></button>
                                            {menuEv === e.id && (
                                                <>
                                                    <div onClick={() => setMenuEv(null)} style={{ position: 'fixed', inset: 0, zIndex: 42 }} />
                                                    <div style={{ position: 'absolute', right: 0, top: 24, background: 'white', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.22)', zIndex: 43, minWidth: 175, overflow: 'hidden' }}>
                                                        <button onClick={() => abrirEditar(e)} style={st.menuItemEv}><Pencil size={13} /> Editar</button>
                                                        <button onClick={() => { setMenuEv(null); setCopiar(e); }} style={st.menuItemEv}><Copy size={13} /> Copiar a calendarios</button>
                                                        <button onClick={() => { setMenuEv(null); borrarEvento(e.id); }} style={{ ...st.menuItemEv, color: '#e74c3c', borderBottom: 'none' }}><Trash2 size={13} /> Eliminar</button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Form nuevo evento */}
            {form && (
                <div style={st.overlay} onClick={() => setForm(null)}>
                    <div style={{ ...st.panel, maxWidth: 420 }} onClick={e => e.stopPropagation()}>
                        <div style={st.header}><div style={st.hTitle}>📅 {form.id ? 'Editar evento' : 'Nuevo evento'}</div><button onClick={() => setForm(null)} style={st.closeBtn}><X size={18} /></button></div>
                        <div style={st.label}>Fecha</div>
                        <input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} style={st.input} />
                        <div style={st.label}>Título</div>
                        <input autoFocus value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} placeholder="Ej: Examen de fracciones" style={st.input} />
                        <div style={st.label}>Tipo</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            {Object.entries(TIPOS_EVENTO).map(([k, t]) => (
                                <button key={k} onClick={() => setForm({ ...form, tipo: k })} style={{ ...st.miniBtn, background: form.tipo === k ? t.color : 'white', color: form.tipo === k ? 'white' : t.color, borderColor: t.color }}>{t.emoji} {t.label}</button>
                            ))}
                        </div>
                        <div style={st.label}>Descripción (opcional)</div>
                        <textarea value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} rows={2} style={{ ...st.input, resize: 'vertical' }} />
                        <div style={st.btnRow}>
                            <button onClick={() => setForm(null)} style={st.btnSec}>Cancelar</button>
                            <button onClick={guardarEvento} disabled={!form.titulo.trim()} style={st.btnPrimary}>Guardar</button>
                        </div>
                    </div>
                </div>
            )}

            {copiar && <ModalCopiarEvento evento={copiar} cursos={cursosLista} cursoActual={cursoId} onClose={() => setCopiar(null)} onCopiar={copiarEventoA} />}
            <style>{spin}</style>
        </div>
    );
}

// ─── Modal: copiar un evento a otros calendarios ──────────────────────────────
function ModalCopiarEvento({ evento, cursos, cursoActual, onClose, onCopiar }) {
    const [sel, setSel] = useState(new Set());
    const [copiando, setCopiando] = useState(false);
    const toggle = (id) => setSel(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    const confirmar = async () => { if (sel.size === 0) return; setCopiando(true); await onCopiar([...sel]); setCopiando(false); };
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 420 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}><Copy size={18} color={AZUL} /> Copiar «{evento.titulo}»</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                <div style={{ fontSize: '0.82rem', color: '#7f8c8d', marginBottom: 10 }}>Elige los calendarios donde copiarlo (día {evento.fecha.split('-').reverse().join('/')}).</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
                    {cursos.length === 0 ? <div style={st.vacioMini}>No hay otros calendarios.</div> : cursos.map(c => (
                        <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, border: '1.5px solid ' + (sel.has(c.id) ? AZUL : '#e0e4f0'), cursor: 'pointer', background: sel.has(c.id) ? '#eff5ff' : 'white' }}>
                            <input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} />
                            <GraduationCap size={15} color={c.color || AZUL} />
                            <span style={{ flex: 1, fontWeight: 600, color: '#2c3e50' }}>{c.nombre}</span>
                            {c.id === cursoActual && <span style={{ fontSize: '0.68rem', color: '#95a5a6' }}>actual</span>}
                        </label>
                    ))}
                </div>
                <div style={st.btnRow}>
                    <button onClick={onClose} style={st.btnSec}>Cancelar</button>
                    <button onClick={confirmar} disabled={sel.size === 0 || copiando} style={st.btnPrimary}>
                        {copiando ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Copiando…</> : <><Copy size={14} /> Copiar{sel.size ? ` (${sel.size})` : ''}</>}
                    </button>
                </div>
                <style>{spin}</style>
            </div>
        </div>
    );
}

// ─── Horario semanal del curso (L-V × franjas, materias arrastrables) ─────────
const PALETA_COLORES = ['#e74c3c', '#1565C0', '#8e44ad', '#16a34a', '#e67e22', '#0891b2', '#db2777', '#ca8a04', '#4f46e5', '#0d9488'];
const DIAS_SEM = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const MATERIAS_DEF = () => ([
    { id: 'm1', nombre: 'Matemáticas', profesor: '', color: '#e74c3c' },
    { id: 'm2', nombre: 'Lengua', profesor: '', color: '#1565C0' },
    { id: 'm3', nombre: 'Geografía e Historia', profesor: '', color: '#8e44ad' },
    { id: 'm4', nombre: 'Inglés', profesor: '', color: '#16a34a' },
    { id: 'm5', nombre: 'Educación Física', profesor: '', color: '#e67e22' },
]);

// ── 5 plantillas de diseño para el horario ────────────────────────────────────
const hexA = (hex, aa) => (typeof hex === 'string' && /^#[0-9a-f]{6}$/i.test(hex)) ? hex + aa : hex;
const CELDA_BASE = { minHeight: 44, display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' };
const PLANTILLAS = {
    colores: {
        label: 'Colores', gap: 3,
        wrap: { background: '#fff', padding: 6, borderRadius: 10 },
        dia: { textAlign: 'center', fontWeight: 700, color: '#7f8c8d', fontSize: '0.76rem', padding: '4px 0' },
        franja: { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#7f8c8d', background: '#f4f6f8', borderRadius: 6, padding: 2, fontWeight: 600, textAlign: 'center' },
        celda: (m) => ({ ...CELDA_BASE, borderRadius: 7, padding: 4, background: m ? m.color : '#fbfcfe', border: m ? 'none' : '1.5px solid #eef1f6' }),
        nombre: (m) => ({ color: '#fff', fontWeight: 700, fontSize: '0.7rem', lineHeight: 1.15 }),
        prof: (m) => ({ color: 'rgba(255,255,255,0.9)', fontSize: '0.6rem' }),
    },
    pastel: {
        label: 'Suave', gap: 4,
        wrap: { background: '#fff', padding: 8, borderRadius: 14 },
        dia: { textAlign: 'center', fontWeight: 700, color: '#64748b', fontSize: '0.76rem', padding: '4px 0' },
        franja: { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#64748b', background: '#f1f5f9', borderRadius: 10, padding: 2, fontWeight: 600, textAlign: 'center' },
        celda: (m) => ({ ...CELDA_BASE, borderRadius: 12, padding: '5px 7px', background: m ? hexA(m.color, '22') : '#fff', border: m ? `1.5px solid ${hexA(m.color, '55')}` : '1px dashed #e2e8f0' }),
        nombre: (m) => ({ color: m ? m.color : '#94a3b8', fontWeight: 800, fontSize: '0.7rem', lineHeight: 1.15 }),
        prof: (m) => ({ color: m ? m.color : '#94a3b8', opacity: 0.8, fontSize: '0.6rem' }),
    },
    tarjetas: {
        label: 'Tarjetas', gap: 6,
        wrap: { background: '#f1f5f9', padding: 8, borderRadius: 14 },
        dia: { textAlign: 'center', fontWeight: 700, color: '#fff', background: '#334155', borderRadius: 8, padding: '5px 0', fontSize: '0.74rem' },
        franja: { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#fff', background: '#334155', borderRadius: 8, padding: 2, fontWeight: 700, textAlign: 'center' },
        celda: (m) => ({ ...CELDA_BASE, borderRadius: 10, padding: 6, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderTop: m ? `4px solid ${m.color}` : '4px solid #e2e8f0' }),
        nombre: (m) => ({ color: m ? '#1e293b' : '#cbd5e1', fontWeight: 700, fontSize: '0.7rem', lineHeight: 1.15 }),
        prof: (m) => ({ color: '#64748b', fontSize: '0.6rem' }),
    },
    minimal: {
        label: 'Líneas', gap: 2,
        wrap: { background: '#fff', padding: 6, borderRadius: 8 },
        dia: { textAlign: 'center', fontWeight: 600, color: '#94a3b8', fontSize: '0.72rem', padding: '4px 0', letterSpacing: 0.5, textTransform: 'uppercase' },
        franja: { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, textAlign: 'center' },
        celda: (m) => ({ ...CELDA_BASE, borderRadius: 0, padding: '6px 8px', background: '#fff', borderLeft: `4px solid ${m ? m.color : 'transparent'}`, borderBottom: '1px solid #f1f5f9' }),
        nombre: (m) => ({ color: m ? '#334155' : '#cbd5e1', fontWeight: 700, fontSize: '0.72rem', lineHeight: 1.15 }),
        prof: (m) => ({ color: '#94a3b8', fontSize: '0.6rem' }),
    },
    oscuro: {
        label: 'Neón', gap: 4,
        wrap: { background: '#0f172a', padding: 8, borderRadius: 14 },
        dia: { textAlign: 'center', fontWeight: 700, color: '#93c5fd', fontSize: '0.74rem', padding: '4px 0' },
        franja: { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#93c5fd', background: '#1e293b', borderRadius: 8, padding: 2, fontWeight: 700, textAlign: 'center' },
        celda: (m) => ({ ...CELDA_BASE, borderRadius: 10, padding: '5px 7px', background: m ? hexA(m.color, '2e') : '#1e293b', border: m ? `1.5px solid ${m.color}` : '1px solid #1e293b', boxShadow: m ? `0 0 8px ${hexA(m.color, '66')}` : 'none' }),
        nombre: (m) => ({ color: m ? '#fff' : '#475569', fontWeight: 700, fontSize: '0.7rem', lineHeight: 1.15 }),
        prof: (m) => ({ color: '#cbd5e1', opacity: 0.85, fontSize: '0.6rem' }),
    },
};
const PLANTILLAS_ORDEN = ['colores', 'pastel', 'tarjetas', 'minimal', 'oscuro'];
const getPlantilla = (id) => PLANTILLAS[id] || PLANTILLAS.colores;
const contenidoMateria = (P, m) => m ? (<>
    <div style={P.nombre(m)}>{m.nombre}</div>
    {m.profesor && <div style={P.prof(m)}>{m.profesor}</div>}
</>) : null;

// Vista de solo lectura del horario (para la parte pública)
export function HorarioView({ horario, fondo }) {
    if (!horario || !horario.materias) return null;
    const franjas = horario.franjas || [];
    const celdas = horario.celdas || {};
    const materiaDe = (id) => (horario.materias || []).find(m => m.id === id);
    if (!franjas.length) return null;
    const P = getPlantilla(horario.plantilla);
    return (
        <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: 500, ...P.wrap, ...fondoBg(fondo) }}>
                {horario.titulo && <div style={{ textAlign: 'center', fontWeight: 800, color: '#2c3e50', fontSize: '1.02rem', padding: '2px 0 8px' }}>{horario.titulo}</div>}
                <div style={{ display: 'grid', gridTemplateColumns: '72px repeat(5, minmax(80px, 1fr))', gap: P.gap }}>
                    <div />
                    {DIAS_SEM.map(d => <div key={d} style={P.dia}>{d}</div>)}
                    {franjas.map((f, i) => (
                        <React.Fragment key={i}>
                            <div style={P.franja}>{f}</div>
                            {DIAS_SEM.map((_, d) => {
                                const m = materiaDe(celdas[`${d}_${i}`]);
                                return <div key={d} style={P.celda(m)}>{contenidoMateria(P, m)}</div>;
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─── Extraer un horario desde una foto con IA (Gemini visión) ─────────────────
async function extraerHorarioFoto(base64, mimeType) {
    const prompt = `Eres un asistente que lee un HORARIO ESCOLAR SEMANAL de la foto (formato español: columnas = días de Lunes a Viernes; filas = franjas horarias). Si hay una LEYENDA de materias, úsala para escribir el NOMBRE COMPLETO de la asignatura de cada celda (no el código). Ignora las filas de "recreo". Si una celda tiene dos asignaturas (optativas), únelas con " / ".
Devuelve ÚNICAMENTE un JSON válido (sin markdown, sin explicaciones) con esta estructura EXACTA:
{"franjas":["8:30-9:20","9:25-10:15"],"celdas":[["Matemáticas","Lengua","","",""]]}
- "franjas": las etiquetas horarias de cada franja lectiva, en orden.
- "celdas": una fila por franja (mismo orden que "franjas") y EXACTAMENTE 5 columnas (Lunes, Martes, Miércoles, Jueves, Viernes). Usa "" para celdas vacías.`;
    const contents = [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: base64 } }] }];
    const MODELOS = ['gemini-3.6-flash', 'gemini-2.5-flash', 'gemini-flash-latest'];
    let data = null, ultimoError = null;
    for (const model of MODELOS) {
        try { data = await callGeminiProxy({ model, contents }); ultimoError = null; break; }
        catch (e) { ultimoError = e; if (!/no longer available|not found|404|not supported/i.test(e.message)) break; }
    }
    if (!data) throw ultimoError || new Error('No se pudo contactar con la IA.');
    const text = extractText(data).replace(/```json/gi, '').replace(/```/g, '').trim();
    const json = JSON.parse(text);
    const franjas = (json.franjas || []).map(x => String(x));
    const filas = json.celdas || [];
    const mapaId = {};
    const materias = [];
    const norm2 = s => (s || '').trim();
    filas.forEach(fila => (fila || []).forEach(cell => {
        const nom = norm2(cell);
        const k = nom.toLowerCase();
        if (nom && !mapaId[k]) {
            const id = nuevoId();
            mapaId[k] = id;
            materias.push({ id, nombre: nom, profesor: '', color: PALETA_COLORES[materias.length % PALETA_COLORES.length] });
        }
    }));
    const celdas = {};
    filas.forEach((fila, i) => (fila || []).forEach((cell, d) => {
        const nom = norm2(cell);
        if (nom && d < 5) celdas[`${d}_${i}`] = mapaId[nom.toLowerCase()];
    }));
    return { franjas: franjas.length ? franjas : filas.map((_, i) => String(i + 1)), materias, celdas };
}

function ModalImportarHorario({ onClose, onImport }) {
    const [img, setImg]       = useState(null);   // { dataUrl, base64, mime }
    const [estado, setEstado] = useState('idle'); // idle | extrayendo
    const [error, setError]   = useState('');
    const onFile = (e) => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
            const image = new Image();
            image.onload = () => {
                const max = 1600;
                const scale = Math.min(1, max / Math.max(image.width, image.height));
                const cw = Math.round(image.width * scale), ch = Math.round(image.height * scale);
                const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = ch;
                canvas.getContext('2d').drawImage(image, 0, 0, cw, ch);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                setImg({ dataUrl, base64: dataUrl.split(',')[1], mime: 'image/jpeg' });
                setError('');
            };
            image.onerror = () => setError('No se pudo abrir la imagen.');
            image.src = r.result;
        };
        r.readAsDataURL(f);
    };
    const extraer = async () => {
        if (!img) return;
        setEstado('extrayendo'); setError('');
        try {
            const hor = await extraerHorarioFoto(img.base64, img.mime);
            if (!hor.materias.length) { setError('No se detectaron materias. Prueba con una foto más nítida y recta.'); setEstado('idle'); return; }
            onImport(hor);
        } catch (e) { setError('No se pudo leer la foto: ' + e.message); setEstado('idle'); }
    };
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 460 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}>📷 Importar horario de una foto</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                <div style={{ fontSize: '0.83rem', color: '#7f8c8d', marginBottom: 10 }}>Sube una foto del horario del grupo. La IA intentará leer las materias de cada hora. Después podrás revisarlo y editarlo.</div>
                <input type="file" accept="image/*" onChange={onFile} style={{ marginBottom: 10 }} />
                {img && <img src={img.dataUrl} alt="" style={{ width: '100%', maxHeight: 240, objectFit: 'contain', borderRadius: 8, border: '1px solid #e0e4f0', marginBottom: 10 }} />}
                {error && <div style={{ ...st.error, marginBottom: 10 }}>{error}</div>}
                <div style={st.btnRow}>
                    <button onClick={onClose} style={st.btnSec}>Cancelar</button>
                    <button onClick={extraer} disabled={!img || estado === 'extrayendo'} style={st.btnPrimary}>
                        {estado === 'extrayendo' ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Leyendo…</> : <>✨ Extraer horario</>}
                    </button>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#bdc3c7', marginTop: 8 }}>La IA puede equivocarse: revisa el resultado antes de usarlo.</div>
                <style>{spin}</style>
            </div>
        </div>
    );
}

const ADMIN_HORARIO = 'goladen@gmail.com';   // por ahora, importar de foto solo para el admin logueado

export function HorarioCurso({ horario, onSave, nombre, publicUrl, fondo }) {
    const gridRef = useRef();
    const [importar, setImportar] = useState(false);
    const [puedeImportar, setPuedeImportar] = useState((auth.currentUser?.email || '') === ADMIN_HORARIO);
    useEffect(() => auth.onAuthStateChanged(u => setPuedeImportar((u?.email || '') === ADMIN_HORARIO)), []);
    const h = {
        franjas: horario?.franjas || ['1', '2', '3', '4', '5', '6', '7', '8'],
        materias: horario?.materias || MATERIAS_DEF(),
        celdas: horario?.celdas || {},
        plantilla: horario?.plantilla || 'colores',
        titulo: horario?.titulo || '',
    };
    const P = getPlantilla(h.plantilla);
    const [sel, setSel]       = useState(null);   // materia seleccionada por clic
    const [drag, setDrag]     = useState(null);   // materia arrastrada
    const [editMat, setEditMat] = useState(false);

    const guardar = (campos) => onSave({ ...h, ...campos });
    const setPlantilla = (id) => guardar({ plantilla: id });
    const setFranja = (i, v) => { const f = [...h.franjas]; f[i] = v; guardar({ franjas: f }); };
    const addFranja = () => guardar({ franjas: [...h.franjas, String(h.franjas.length + 1)] });
    const delFranja = () => {
        if (h.franjas.length <= 1) return;
        const idx = h.franjas.length - 1;
        const c = { ...h.celdas }; DIAS_SEM.forEach((_, d) => delete c[`${d}_${idx}`]);
        guardar({ franjas: h.franjas.slice(0, -1), celdas: c });
    };
    // Inserta una franja vacía DEBAJO de la fila `pos` (desplaza las de abajo)
    const insertarFranja = (pos) => {
        const nf = [...h.franjas]; nf.splice(pos + 1, 0, '');
        const nc = {};
        Object.keys(h.celdas).forEach(k => {
            const partes = k.split('_'); const d = partes[0]; const fi = Number(partes[1]);
            nc[`${d}_${fi > pos ? fi + 1 : fi}`] = h.celdas[k];
        });
        guardar({ franjas: nf, celdas: nc });
    };
    // Borra una franja concreta (desplaza hacia arriba las de debajo)
    const borrarFranja = (pos) => {
        if (h.franjas.length <= 1) return;
        const nf = h.franjas.filter((_, i) => i !== pos);
        const nc = {};
        Object.keys(h.celdas).forEach(k => {
            const partes = k.split('_'); const d = partes[0]; const fi = Number(partes[1]);
            if (fi === pos) return;
            nc[`${d}_${fi > pos ? fi - 1 : fi}`] = h.celdas[k];
        });
        guardar({ franjas: nf, celdas: nc });
    };
    const setTitulo = (t) => guardar({ titulo: t });
    const addMateria = () => guardar({ materias: [...h.materias, { id: nuevoId(), nombre: 'Nueva materia', profesor: '', color: PALETA_COLORES[h.materias.length % PALETA_COLORES.length] }] });
    const setMateria = (id, campos) => guardar({ materias: h.materias.map(m => m.id === id ? { ...m, ...campos } : m) });
    const delMateria = (id) => {
        const c = { ...h.celdas }; Object.keys(c).forEach(k => { if (c[k] === id) delete c[k]; });
        guardar({ materias: h.materias.filter(m => m.id !== id), celdas: c });
        if (sel === id) setSel(null);
    };
    const asignar = (d, i, materiaId) => {
        const c = { ...h.celdas }; const key = `${d}_${i}`;
        if (materiaId == null) delete c[key]; else c[key] = materiaId;
        guardar({ celdas: c });
    };
    const materiaDe = (id) => h.materias.find(m => m.id === id);
    const clicCelda = (d, i) => {
        const key = `${d}_${i}`;
        if (sel) asignar(d, i, sel);
        else if (h.celdas[key]) asignar(d, i, null);
    };

    const franjaInput = { width: '100%', boxSizing: 'border-box', border: '1px solid #e0e4f0', borderRadius: 6, padding: '4px 4px', fontSize: '0.72rem', textAlign: 'center', color: '#555', fontFamily: 'inherit', outline: 'none', background: '#f8f9fb' };

    return (
        <div>
            {/* Título del horario (sale en la impresión) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: '#7f8c8d', fontWeight: 600 }}>📝 Título:</span>
                <input key={`tit-${h.titulo}`} defaultValue={h.titulo} onBlur={e => { const v = e.target.value.trim(); if (v !== h.titulo) setTitulo(v); }}
                    placeholder="Título del horario (p. ej. 1º ESO A)"
                    style={{ flex: 1, minWidth: 160, maxWidth: 380, padding: '7px 10px', borderRadius: 8, border: '1.5px solid #e0e4f0', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit', color: '#2c3e50', fontWeight: 600 }} />
            </div>

            {/* Selector de plantilla */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: '#7f8c8d', fontWeight: 600 }}>🎨 Diseño:</span>
                {PLANTILLAS_ORDEN.map(id => {
                    const activo = h.plantilla === id;
                    return (
                        <button key={id} onClick={() => setPlantilla(id)}
                            style={{ padding: '5px 12px', borderRadius: 20, border: `1.5px solid ${activo ? AZUL : '#e0e4f0'}`, background: activo ? AZUL : 'white', color: activo ? 'white' : '#555', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700 }}>
                            {PLANTILLAS[id].label}
                        </button>
                    );
                })}
                {puedeImportar && <button onClick={() => setImportar(true)} style={{ ...st.miniBtn, marginLeft: 'auto' }} title="Extraer de una foto con IA">📷 Importar de foto</button>}
                <div style={puedeImportar ? undefined : { marginLeft: 'auto' }}><ExportBar targetRef={gridRef} nombre={nombre || 'Horario'} classroomUrl={publicUrl} pdfLandscape /></div>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <div ref={gridRef} style={{ minWidth: 520, ...P.wrap, ...fondoBg(fondo) }}>
                    {h.titulo && <div style={{ textAlign: 'center', fontWeight: 800, color: '#2c3e50', fontSize: '1.05rem', padding: '2px 0 8px' }}>{h.titulo}</div>}
                    <div style={{ display: 'grid', gridTemplateColumns: '72px repeat(5, minmax(88px, 1fr))', gap: P.gap }}>
                    <div />
                    {DIAS_SEM.map(d => <div key={d} style={P.dia}>{d}</div>)}
                    {h.franjas.map((f, i) => (
                        <React.Fragment key={i}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'center' }}>
                                <input key={`f-${h.franjas.length}-${i}`} defaultValue={f} onBlur={e => { if (e.target.value !== f) setFranja(i, e.target.value); }} title="Franja horaria"
                                    style={{ ...franjaInput, background: P.franja.background || '#f8f9fb', color: P.franja.color || '#555', borderRadius: P.franja.borderRadius || 6, fontWeight: P.franja.fontWeight || 600, border: '1px solid ' + (P.franja.background && P.franja.background !== '#f8f9fb' ? 'transparent' : '#e0e4f0') }} />
                                <div data-html2canvas-ignore="true" style={{ display: 'flex', gap: 2 }}>
                                    <button onClick={() => insertarFranja(i)} title="Insertar una franja debajo" style={{ flex: 1, border: '1px dashed #cdd6ea', background: 'white', color: AZUL, borderRadius: 5, cursor: 'pointer', fontSize: '0.6rem', fontWeight: 700, padding: '1px 0', lineHeight: 1 }}>＋</button>
                                    <button onClick={() => borrarFranja(i)} disabled={h.franjas.length <= 1} title="Borrar esta franja" style={{ flex: 1, border: '1px dashed #f3c9c4', background: 'white', color: '#e74c3c', borderRadius: 5, cursor: 'pointer', fontSize: '0.6rem', fontWeight: 700, padding: '1px 0', lineHeight: 1, opacity: h.franjas.length <= 1 ? 0.4 : 1 }}>✕</button>
                                </div>
                            </div>
                            {DIAS_SEM.map((_, d) => {
                                const mid = h.celdas[`${d}_${i}`]; const m = mid && materiaDe(mid);
                                return (
                                    <div key={d} onClick={() => clicCelda(d, i)}
                                        onDragOver={e => { if (drag) e.preventDefault(); }}
                                        onDrop={e => { e.preventDefault(); if (drag) asignar(d, i, drag); }}
                                        style={{ ...P.celda(m), cursor: 'pointer', ...((sel || drag) ? { outline: '2px dashed #94a3b8', outlineOffset: '-2px' } : {}) }}>
                                        {contenidoMateria(P, m)}
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <button onClick={addFranja} style={st.miniBtn}><Plus size={13} /> Franja</button>
                <button onClick={delFranja} disabled={h.franjas.length <= 1} style={st.miniBtn}>− Franja</button>
                {sel && <span style={{ fontSize: '0.75rem', color: AZUL }}>Toca una celda para colocar «{materiaDe(sel)?.nombre}» · <button onClick={() => setSel(null)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.75rem', padding: 0 }}>cancelar</button></span>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 8px', flexWrap: 'wrap' }}>
                <h3 style={{ ...st.h3, margin: 0 }}>Materias</h3>
                <button onClick={() => setEditMat(v => !v)} style={{ ...st.miniBtn, marginLeft: 'auto' }}>{editMat ? 'Hecho' : <><Pencil size={13} /> Editar</>}</button>
                <button onClick={addMateria} style={st.btnPrimary}><Plus size={14} /> Materia</button>
            </div>

            {!editMat ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {h.materias.map(m => (
                        <div key={m.id} draggable onDragStart={() => setDrag(m.id)} onDragEnd={() => setDrag(null)}
                            onClick={() => setSel(sel === m.id ? null : m.id)}
                            style={{ display: 'flex', flexDirection: 'column', padding: '6px 12px', borderRadius: 10, background: m.color, color: 'white', cursor: 'grab', border: sel === m.id ? '3px solid #2c3e50' : '3px solid transparent', minWidth: 80 }}>
                            <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>{m.nombre}</span>
                            {m.profesor && <span style={{ fontSize: '0.68rem', opacity: 0.9 }}>{m.profesor}</span>}
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {h.materias.map(m => (
                        <div key={m.id} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <input type="color" value={m.color} onChange={e => setMateria(m.id, { color: e.target.value })} style={{ width: 30, height: 26, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }} />
                            <input defaultValue={m.nombre} onBlur={e => { const v = e.target.value.trim(); if (v && v !== m.nombre) setMateria(m.id, { nombre: v }); }} placeholder="Materia" style={{ ...st.input, marginBottom: 0, flex: 1, minWidth: 120 }} />
                            <input defaultValue={m.profesor} onBlur={e => { const v = e.target.value.trim(); if (v !== m.profesor) setMateria(m.id, { profesor: v }); }} placeholder="Profesor (opcional)" style={{ ...st.input, marginBottom: 0, flex: 1, minWidth: 120 }} />
                            <button onClick={() => delMateria(m.id)} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>
                        </div>
                    ))}
                </div>
            )}
            <div style={{ fontSize: '0.72rem', color: '#bdc3c7', marginTop: 8 }}>Arrastra una materia a una celda, o toca la materia y luego la celda. Toca una celda ocupada para vaciarla.</div>

            {importar && <ModalImportarHorario onClose={() => setImportar(false)} onImport={(hor) => { onSave({ ...h, franjas: hor.franjas, materias: hor.materias, celdas: hor.celdas }); setImportar(false); }} />}
        </div>
    );
}

// ─── Generador de subgrupos aleatorios ────────────────────────────────────────
const COLORES_SG = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#c0392b', '#16a085', '#8e44ad'];
function GeneradorSubgrupos({ alumnos, nombre }) {
    const lista = (alumnos || []).filter(a => a.nombre);
    const [modo, setModo]   = useState('grupos'); // 'grupos' | 'porgrupo'
    const [n, setN]         = useState(4);
    const [grupos, setGrupos] = useState(null);
    const [excluidos, setExcluidos] = useState(new Set());
    const ref = useRef();

    const presentes = lista.filter(a => !excluidos.has(a.id));
    const nombres = presentes.map(a => a.nombre);
    const toggle = (id) => setExcluidos(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

    const generar = () => {
        const baraja = [...nombres].sort(() => Math.random() - 0.5);
        if (baraja.length === 0) { setGrupos([]); return; }
        const numGrupos = modo === 'grupos'
            ? Math.max(1, Math.min(n, baraja.length))
            : Math.max(1, Math.ceil(baraja.length / Math.max(1, n)));
        const res = Array.from({ length: numGrupos }, () => []);
        baraja.forEach((nom, i) => res[i % numGrupos].push(nom));
        setGrupos(res);
    };

    const chip = (activo) => ({ padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${activo ? AZUL : '#e0e4f0'}`, background: activo ? AZUL : 'white', color: activo ? 'white' : '#555', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 });

    if (lista.length === 0) return <div style={st.vacio}>Define primero el listado de alumnos en la pestaña «Listado».</div>;

    return (
        <div>
            {/* Listado con presentes/ausentes */}
            <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: 6 }}>Toca un alumno para marcarlo <strong>ausente</strong> (no entra en los grupos; no se borra del listado). {presentes.length}/{lista.length} presentes.</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {lista.map(a => {
                        const fuera = excluidos.has(a.id);
                        return (
                            <button key={a.id} onClick={() => toggle(a.id)} title={fuera ? 'Marcar presente' : 'Marcar ausente'}
                                style={{ padding: '5px 11px', borderRadius: 16, border: '1.5px solid ' + (fuera ? '#e0e4f0' : '#b6e2c1'), background: fuera ? '#f1f3f7' : '#eafaf0', color: fuera ? '#aeb6bf' : '#2c3e50', textDecoration: fuera ? 'line-through' : 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
                                {a.nombre}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14, padding: '10px 12px', background: '#f8f9fb', borderRadius: 10 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => setModo('grupos')} style={chip(modo === 'grupos')}>Nº de grupos</button>
                    <button onClick={() => setModo('porgrupo')} style={chip(modo === 'porgrupo')}>Alumnos por grupo</button>
                </div>
                <input type="number" min={1} max={presentes.length || 1} value={n} onChange={e => setN(Math.max(1, parseInt(e.target.value) || 1))} style={{ ...st.input, marginBottom: 0, width: 72 }} />
                <span style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{modo === 'grupos' ? 'grupos' : 'por grupo'} · {presentes.length} alumnos</span>
                <button onClick={generar} disabled={presentes.length === 0} style={st.btnPrimary}>🎲 Generar</button>
            </div>

            {grupos && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                        <button onClick={generar} style={st.miniBtn}><RefreshCw size={13} /> Volver a generar</button>
                        <ExportBar targetRef={ref} nombre={nombre || 'Subgrupos'} />
                    </div>
                    <div ref={ref} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', background: 'white', padding: 8, borderRadius: 10 }}>
                        {grupos.map((g, i) => (
                            <div key={i} style={{ borderRadius: 12, border: `2px solid ${COLORES_SG[i % COLORES_SG.length]}`, overflow: 'hidden' }}>
                                <div style={{ background: COLORES_SG[i % COLORES_SG.length], color: 'white', fontWeight: 700, padding: '6px 10px', fontSize: '0.85rem' }}>Grupo {i + 1} · {g.length}</div>
                                <div style={{ padding: '6px 10px' }}>
                                    {g.map((nom, j) => <div key={j} style={{ fontSize: '0.84rem', color: '#2c3e50', padding: '2px 0', borderBottom: j < g.length - 1 ? '1px solid #f3f3f3' : 'none' }}>{nom}</div>)}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

// ─── Grupos de todo el centro (mezclando cursos) ──────────────────────────────
// Reparte los alumnos de varios cursos en N grupos de forma que cada curso quede
// repartido por igual entre todos los grupos (estratificado) y los tamaños
// difieran como mucho en 1.
const rgb = (hex) => { const h = (hex || AZUL).replace('#', ''); const f = h.length === 3 ? h.split('').map(x => x + x).join('') : h.padEnd(6, '0'); return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) || 0); };
const claro = (c, k = 0.88) => c.map(v => Math.round(v + (255 - v) * k));
const cortarPdf = (pdf, txt, maxW) => { if (pdf.getTextWidth(txt) <= maxW) return txt; let t = txt; while (t.length > 1 && pdf.getTextWidth(t + '...') > maxW) t = t.slice(0, -1); return t + '...'; };
const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function GruposCentro({ usuario, comunidad, cursos, onBack, soloLectura }) {
    const [guardadas, setGuardadas] = useState(null); // agrupaciones guardadas en comunidades/{id}/grupos_centro
    const [editId, setEditId] = useState(null);       // agrupación guardada abierta (null = nueva)
    const [nombreG, setNombreG] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [guardadoOk, setGuardadoOk] = useState(false);
    const [confirmarBorrar, setConfirmarBorrar] = useState(null);
    const [listados, setListados] = useState(null); // cursoId -> [{ id, nombre }]
    const [selCursos, setSelCursos] = useState(() => new Set(cursos.map(c => c.id)));
    const [excluidos, setExcluidos] = useState(new Set()); // `${cursoId}:${alumnoId}`
    const [abiertoCurso, setAbiertoCurso] = useState(null);
    const [modo, setModo] = useState('grupos');
    const [n, setN] = useState(5);
    const [grupos, setGrupos] = useState(null);
    const [sel, setSel] = useState(null); // key del alumno seleccionado para cambiarlo de grupo
    const ref = useRef();

    useEffect(() => {
        let vivo = true;
        (async () => {
            const res = {};
            await Promise.all(cursos.map(async c => {
                try {
                    const s = await getDoc(doc(db, 'comunidades', comunidad.id, 'cursos', c.id, 'privado', 'data'));
                    res[c.id] = ((s.exists() && s.data().listado) || []).filter(a => a.nombre).map((a, i) => ({ id: a.id || `i${i}`, nombre: a.nombre }));
                } catch (_) { res[c.id] = []; }
            }));
            if (vivo) setListados(res);
        })();
        return () => { vivo = false; };
    }, [comunidad.id, cursos.map(c => c.id).join(',')]);

    useEffect(() => onSnapshot(collection(db, 'comunidades', comunidad.id, 'grupos_centro'), snap => {
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        docs.sort((a, b) => (b.fecha?.seconds || 0) - (a.fecha?.seconds || 0));
        setGuardadas(docs);
    }, () => setGuardadas([])), [comunidad.id]);

    const guardar = async (comoNueva) => {
        const nombre = nombreG.trim() || `Grupos del centro ${new Date().toLocaleDateString('es-ES')}`;
        const datos = {
            nombre,
            grupos: grupos.map(g => ({ alumnos: g.map(a => ({ key: a.key, nombre: a.nombre, cursoId: a.cursoId, cursoNombre: cursoDe(a.cursoId)?.nombre || a.cursoNombre || '' })) })),
            actualizado: serverTimestamp(),
        };
        setGuardando(true);
        try {
            if (editId && !comoNueva) await updateDoc(doc(db, 'comunidades', comunidad.id, 'grupos_centro', editId), datos);
            else {
                const r = await addDoc(collection(db, 'comunidades', comunidad.id, 'grupos_centro'), { ...datos, autorUid: usuario.uid, autorNombre: usuario.displayName || 'Profesor/a', fecha: serverTimestamp() });
                setEditId(r.id);
            }
            setNombreG(nombre);
            setGuardadoOk(true); setTimeout(() => setGuardadoOk(false), 2500);
        } catch (e) { alert('No se pudo guardar: ' + e.message); }
        setGuardando(false);
    };
    const abrirGuardada = (ag) => {
        setGrupos((ag.grupos || []).map(g => ordenarGrupo(g.alumnos || [])));
        setEditId(ag.id); setNombreG(ag.nombre || ''); setSel(null);
        setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    };
    const borrarGuardada = async (id) => {
        try { await deleteDoc(doc(db, 'comunidades', comunidad.id, 'grupos_centro', id)); }
        catch (e) { alert('No se pudo borrar: ' + e.message); }
        if (id === editId) { setEditId(null); setGrupos(null); setNombreG(''); }
        setConfirmarBorrar(null);
    };

    const cursoDe = (id) => cursos.find(c => c.id === id);
    const presentesDe = (cid) => (listados?.[cid] || []).filter(a => !excluidos.has(`${cid}:${a.id}`));
    const cursosActivos = cursos.filter(c => selCursos.has(c.id) && (listados?.[c.id] || []).length > 0);
    const total = cursosActivos.reduce((s, c) => s + presentesDe(c.id).length, 0);

    const toggleCurso = (id) => setSelCursos(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    const toggleAlumno = (key) => setExcluidos(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s; });

    const generar = () => {
        if (total === 0) { setGrupos([]); return; }
        const k = modo === 'grupos'
            ? Math.max(1, Math.min(n, total))
            : Math.max(1, Math.ceil(total / Math.max(1, n)));
        // Cursos en orden aleatorio, alumnos barajados dentro de cada curso y
        // reparto circular continuo: cada curso cae equilibrado en todos los grupos.
        const secuencia = barajar(cursosActivos).flatMap(c => barajar(presentesDe(c.id)).map(a => ({ key: `${c.id}:${a.id}`, nombre: a.nombre, cursoId: c.id })));
        const orden = barajar(Array.from({ length: k }, (_, i) => i)); // qué grupos reciben los "sobrantes"
        const res = Array.from({ length: k }, () => []);
        secuencia.forEach((a, i) => res[orden[i % k]].push(a));
        setGrupos(res.map(ordenarGrupo));
        setSel(null); setEditId(null); setNombreG('');
    };

    // Dentro de cada grupo: por curso (orden de la lista de cursos, de menor a mayor) y luego por nombre
    const posCurso = (id) => { const i = cursos.findIndex(c => c.id === id); return i < 0 ? 9999 : i; };
    const ordenarGrupo = (g) => [...g].sort((a, b) => posCurso(a.cursoId) - posCurso(b.cursoId) || a.nombre.localeCompare(b.nombre, 'es'));

    // Cambiar de grupo: toca un alumno y luego el grupo de destino
    const moverA = (destino) => {
        if (!sel) return;
        setGrupos(prev => {
            const origen = prev.findIndex(g => g.some(a => a.key === sel));
            if (origen < 0 || origen === destino) return prev;
            const alumno = prev[origen].find(a => a.key === sel);
            return prev.map((g, i) => i === origen ? g.filter(a => a.key !== sel) : i === destino ? ordenarGrupo([...g, alumno]) : g);
        });
        setSel(null);
    };

    // PDF apaisado, una hoja por grupo; dentro, un bloque por clase con sus alumnos en columnas.
    // Texto vectorial (jsPDF) y tamaño de letra ajustado para que el grupo quepa en una hoja.
    const [haciendoPdf, setHaciendoPdf] = useState(false);
    const pdfPorGrupos = async () => {
        if (!grupos?.length) return;
        setHaciendoPdf(true);
        try {
            const { jsPDF } = await import('jspdf');
            const pdf = new jsPDF({ orientation: 'l', unit: 'pt', format: 'a4' });
            const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
            const M = 30, topY = 92, bottomY = H - 28;
            const titulo = nombreG.trim() || 'Grupos del centro';
            const cortar = (txt, maxW) => cortarPdf(pdf, txt, maxW);

            grupos.forEach((g, gi) => {
                if (gi > 0) pdf.addPage();
                // Bloques por clase en el orden de la lista de cursos
                const ids = [...new Set(g.map(a => a.cursoId))].sort((x, y) => posCurso(x) - posCurso(y));
                const bloques = ids.map(cid => ({ cid, nombre: cursoDe(cid)?.nombre || g.find(a => a.cursoId === cid)?.cursoNombre || 'Sin curso', color: rgb(cursoDe(cid)?.color), alumnos: g.filter(a => a.cursoId === cid) }));

                // Elige columnas y tamaño de letra: el mayor que quepa en la hoja
                const altoBloques = (cols, fs) => bloques.reduce((s, b) => s + fs * 1.9 + Math.ceil(b.alumnos.length / cols) * fs * 1.55 + 8, 0);
                // (letra lo más grande posible y, a igual letra, menos columnas); si ni así cabe, sigue en otra hoja
                let cols = 5, fs = 7;
                buscar: for (let f = 14; f >= 7; f -= 0.5) for (const c of [3, 4, 5]) if (altoBloques(c, f) <= bottomY - topY) { cols = c; fs = f; break buscar; }
                const colorG = rgb(COLORES_SG[gi % COLORES_SG.length]);

                const cabecera = (cont) => {
                    pdf.setFillColor(...colorG); pdf.rect(0, 0, W, 58, 'F');
                    pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(26);
                    pdf.text(`Grupo ${gi + 1}${cont ? ' (cont.)' : ''}`, M, 38);
                    pdf.setFontSize(13); pdf.setFont('helvetica', 'normal');
                    pdf.text(`${g.length} alumnos`, W - M, 38, { align: 'right' });
                    pdf.setTextColor(60, 70, 80); pdf.setFontSize(10);
                    pdf.text(cortar(`${titulo}  ·  ` + bloques.map(b => `${b.nombre}: ${b.alumnos.length}`).join('  ·  '), W - 2 * M), M, 76);
                    pdf.setFontSize(8); pdf.setTextColor(150, 160, 170);
                    pdf.text(`${comunidad.nombre || ''}  ·  Grupo ${gi + 1} de ${grupos.length}`, W / 2, H - 12, { align: 'center' });
                };
                cabecera(false);

                let y = topY;
                const colW = (W - 2 * M) / cols, lh = fs * 1.55;
                bloques.forEach(b => {
                    const filas = Math.ceil(b.alumnos.length / cols);
                    if (y + fs * 1.9 + lh > bottomY) { pdf.addPage(); cabecera(true); y = topY; }
                    // Cabecera de la clase
                    pdf.setFillColor(...claro(b.color)); pdf.rect(M, y, W - 2 * M, fs * 1.6, 'F');
                    pdf.setFillColor(...b.color); pdf.rect(M, y, 5, fs * 1.6, 'F');
                    pdf.setTextColor(...b.color); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(fs * 1.05);
                    pdf.text(`${b.nombre}  (${b.alumnos.length})`, M + 12, y + fs * 1.15);
                    y += fs * 1.9;
                    // Alumnos en columnas (de arriba abajo y luego a la derecha)
                    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(fs); pdf.setTextColor(40, 50, 60);
                    for (let r = 0; r < filas; r++) {
                        if (y + lh > bottomY) { pdf.addPage(); cabecera(true); y = topY; }
                        for (let c = 0; c < cols; c++) {
                            const a = b.alumnos[c * filas + r]; if (!a) continue;
                            const x = M + c * colW + 12;
                            pdf.setTextColor(170, 178, 186); pdf.text(`${c * filas + r + 1}.`, x + 14, y + fs, { align: 'right' });
                            // Nombre largo: primero se encoge (hasta un 65 %) y solo si aún no cabe se recorta
                            const maxW = colW - 26; let f2 = fs;
                            while (f2 > fs * 0.65 && pdf.setFontSize(f2).getTextWidth(a.nombre) > maxW) f2 -= 0.25;
                            pdf.setTextColor(40, 50, 60); pdf.text(cortar(a.nombre, maxW), x + 18, y + fs);
                            pdf.setFontSize(fs);
                        }
                        y += lh;
                    }
                    y += 8;
                });
            });
            pdf.save(`${titulo.replace(/[\\/:*?"<>|]/g, '').trim() || 'Grupos'}.pdf`);
        } catch (e) { alert('No se pudo crear el PDF: ' + e.message); }
        setHaciendoPdf(false);
    };

    // PDF apaisado con todos los grupos juntos (como la vista de tarjetas): un grupo por columna,
    // hasta 6 por hoja; dentro de cada columna los alumnos van agrupados por clase.
    const pdfTodosJuntos = async () => {
        if (!grupos?.length) return;
        setHaciendoPdf(true);
        try {
            const { jsPDF } = await import('jspdf');
            const pdf = new jsPDF({ orientation: 'l', unit: 'pt', format: 'a4' });
            const W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
            const M = 24, GAP = 8, topY = 66, bottomY = H - 24, POR_HOJA = 6;
            const titulo = nombreG.trim() || 'Grupos del centro';
            const totalAl = grupos.reduce((s, g) => s + g.length, 0);
            const cabecera = (cont) => {
                pdf.setFillColor(...rgb(AZUL)); pdf.rect(0, 0, W, 40, 'F');
                pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(18);
                pdf.text(cortarPdf(pdf, titulo + (cont ? ' (cont.)' : ''), W - 2 * M - 160), M, 27);
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11);
                pdf.text(`${grupos.length} grupos · ${totalAl} alumnos`, W - M, 27, { align: 'right' });
                pdf.setFontSize(8); pdf.setTextColor(150, 160, 170);
                pdf.text(comunidad.nombre || '', W / 2, H - 10, { align: 'center' });
            };
            const bloquesDe = (g) => [...new Set(g.map(a => a.cursoId))].sort((x, y) => posCurso(x) - posCurso(y))
                .map(cid => ({ nombre: cursoDe(cid)?.nombre || g.find(a => a.cursoId === cid)?.cursoNombre || 'Sin curso', color: rgb(cursoDe(cid)?.color), alumnos: g.filter(a => a.cursoId === cid) }));

            for (let s = 0; s < grupos.length; s += POR_HOJA) {
                if (s > 0) pdf.addPage();
                cabecera(false);
                const base = pdf.getNumberOfPages();
                const lote = grupos.slice(s, s + POR_HOJA);
                const k = lote.length;
                const colW = (W - 2 * M - GAP * (k - 1)) / k;
                // Letra común para el lote, según la columna más larga (cabecera de grupo + clases + alumnos)
                const lineas = Math.max(...lote.map(g => g.length + bloquesDe(g).length * 1.6));
                const fs = Math.max(6, Math.min(11, (bottomY - topY - 28) / (lineas * 1.25)));
                const lh = fs * 1.25;
                const irA = (p) => {
                    while (pdf.getNumberOfPages() < p) { pdf.addPage(); cabecera(true); }
                    pdf.setPage(p);
                };
                lote.forEach((g, ci) => {
                    const gi = s + ci;
                    const x = M + ci * (colW + GAP);
                    const colorG = rgb(COLORES_SG[gi % COLORES_SG.length]);
                    let p = base, y = topY;
                    irA(p);
                    const cabGrupo = () => {
                        pdf.setFillColor(...colorG); pdf.roundedRect(x, y, colW, 22, 4, 4, 'F');
                        pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11.5);
                        pdf.text(`Grupo ${gi + 1}`, x + 7, y + 15);
                        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9.5);
                        pdf.text(String(g.length), x + colW - 7, y + 15, { align: 'right' });
                        y += 28;
                    };
                    const salto = (alto) => { if (y + alto > bottomY) { p += 1; irA(p); y = topY; cabGrupo(); } };
                    cabGrupo();
                    bloquesDe(g).forEach(b => {
                        salto(lh * 2.3);
                        pdf.setFillColor(...claro(b.color)); pdf.rect(x, y, colW, lh * 1.15, 'F');
                        pdf.setFillColor(...b.color); pdf.rect(x, y, 3, lh * 1.15, 'F');
                        pdf.setTextColor(...b.color); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(fs * 0.95);
                        pdf.text(cortarPdf(pdf, `${b.nombre} (${b.alumnos.length})`, colW - 12), x + 7, y + lh * 0.82);
                        y += lh * 1.35;
                        pdf.setFont('helvetica', 'normal');
                        b.alumnos.forEach(a => {
                            salto(lh);
                            const maxW = colW - 12; let f2 = fs;
                            while (f2 > fs * 0.7 && pdf.setFontSize(f2).getTextWidth(a.nombre) > maxW) f2 -= 0.25;
                            pdf.setTextColor(40, 50, 60);
                            pdf.text(cortarPdf(pdf, a.nombre, maxW), x + 7, y + fs);
                            pdf.setFontSize(fs);
                            y += lh;
                        });
                        y += lh * 0.25;
                    });
                });
                pdf.setPage(pdf.getNumberOfPages());
            }
            pdf.save(`${titulo.replace(/[\\/:*?"<>|]/g, '').trim() || 'Grupos'}.pdf`);
        } catch (e) { alert('No se pudo crear el PDF: ' + e.message); }
        setHaciendoPdf(false);
    };

    const chip = (activo) => ({ padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${activo ? AZUL : '#e0e4f0'}`, background: activo ? AZUL : 'white', color: activo ? 'white' : '#555', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 });

    return (
        <div>
            <button onClick={onBack} style={st.backBtn}><ChevronLeft size={16} /> Cursos</button>
            <h2 style={{ margin: '0 0 6px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 8 }}><Users size={22} color={AZUL} /> Grupos del centro</h2>
            <div style={{ fontSize: '0.82rem', color: '#7f8c8d', marginBottom: 12 }}>Mezcla los alumnos de varios cursos: cada grupo recibe un número equilibrado de alumnos de cada listado.</div>

            {/* Agrupaciones guardadas (visibles para todos los miembros) */}
            <div style={{ marginBottom: 16 }}>
                <div style={st.label}>💾 Agrupaciones guardadas</div>
                {guardadas === null ? <div style={{ fontSize: '0.8rem', color: '#95a5a6' }}>Cargando…</div>
                    : guardadas.length === 0 ? <div style={{ fontSize: '0.8rem', color: '#95a5a6' }}>{soloLectura ? 'Todavía no hay agrupaciones guardadas.' : 'Todavía no hay ninguna. Genera unos grupos y pulsa «Guardar» para que los vean los miembros de la comunidad.'}</div>
                    : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {guardadas.map(ag => {
                                const nAl = (ag.grupos || []).reduce((s, g) => s + (g.alumnos || []).length, 0);
                                const activa = ag.id === editId;
                                return (
                                    <div key={ag.id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '7px 10px', borderRadius: 10, border: `1.5px solid ${activa ? AZUL : '#e0e4f0'}`, background: activa ? '#eef4ff' : 'white' }}>
                                        <div style={{ flex: 1, minWidth: 160 }}>
                                            <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: '0.86rem' }}>{ag.nombre || 'Agrupación'}</div>
                                            <div style={{ fontSize: '0.72rem', color: '#95a5a6' }}>{(ag.grupos || []).length} grupos · {nAl} alumnos{ag.autorNombre ? ` · ${ag.autorNombre}` : ''}{ag.fecha?.seconds ? ` · ${new Date(ag.fecha.seconds * 1000).toLocaleDateString('es-ES')}` : ''}</div>
                                        </div>
                                        <button onClick={() => abrirGuardada(ag)} style={{ ...st.miniBtn, color: AZUL, borderColor: '#cdd6ea' }}><Eye size={13} /> Ver</button>
                                        {!soloLectura && (confirmarBorrar === ag.id ? <>
                                            <button onClick={() => borrarGuardada(ag.id)} style={{ ...st.miniBtn, color: 'white', background: '#e74c3c', borderColor: '#e74c3c' }}>Sí</button>
                                            <button onClick={() => setConfirmarBorrar(null)} style={st.miniBtn}>No</button>
                                        </> : <button onClick={() => setConfirmarBorrar(ag.id)} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>)}
                                    </div>
                                );
                            })}
                        </div>
                    )}
            </div>

            {listados === null ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div> : <>
                {!soloLectura && <>
                <div style={st.label}>🎲 Nueva agrupación</div>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: 6 }}>Cursos incluidos (toca para quitar/poner · «ausentes» para marcar alumnos que no entran):</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                    {cursos.map(c => {
                        const lista = listados[c.id] || [];
                        const on = selCursos.has(c.id) && lista.length > 0;
                        const color = c.color || AZUL;
                        return (
                            <div key={c.id} style={{ border: '1px solid #e0e4f0', borderLeft: `4px solid ${color}`, borderRadius: 10, padding: '6px 10px', opacity: lista.length ? 1 : 0.5 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: lista.length ? 'pointer' : 'default', fontWeight: 700, color: '#2c3e50', fontSize: '0.86rem', flex: 1 }}>
                                        <input type="checkbox" checked={on} disabled={!lista.length} onChange={() => toggleCurso(c.id)} /> {c.nombre}
                                        <span style={{ fontWeight: 500, color: '#95a5a6', fontSize: '0.75rem' }}>{lista.length ? `${presentesDe(c.id).length}/${lista.length} alumnos` : 'sin listado'}</span>
                                    </label>
                                    {on && <button onClick={() => setAbiertoCurso(abiertoCurso === c.id ? null : c.id)} style={st.miniBtn}>{abiertoCurso === c.id ? 'Cerrar' : 'Ausentes'}</button>}
                                </div>
                                {on && abiertoCurso === c.id && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                                        {lista.map(a => {
                                            const key = `${c.id}:${a.id}`; const fuera = excluidos.has(key);
                                            return (
                                                <button key={key} onClick={() => toggleAlumno(key)} title={fuera ? 'Marcar presente' : 'Marcar ausente'}
                                                    style={{ padding: '4px 10px', borderRadius: 14, border: '1.5px solid ' + (fuera ? '#e0e4f0' : '#b6e2c1'), background: fuera ? '#f1f3f7' : '#eafaf0', color: fuera ? '#aeb6bf' : '#2c3e50', textDecoration: fuera ? 'line-through' : 'none', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                                                    {a.nombre}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14, padding: '10px 12px', background: '#f8f9fb', borderRadius: 10 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={() => setModo('grupos')} style={chip(modo === 'grupos')}>Nº de grupos</button>
                        <button onClick={() => setModo('porgrupo')} style={chip(modo === 'porgrupo')}>Alumnos por grupo</button>
                    </div>
                    <input type="number" min={1} max={total || 1} value={n} onChange={e => setN(Math.max(1, parseInt(e.target.value) || 1))} style={{ ...st.input, marginBottom: 0, width: 72 }} />
                    <span style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{modo === 'grupos' ? 'grupos' : 'por grupo'} · {total} alumnos de {cursosActivos.length} cursos</span>
                    <button onClick={generar} disabled={total === 0} style={st.btnPrimary}>🎲 Generar</button>
                </div>
                </>}

                {grupos && (
                    <>
                        {editId && <div style={{ fontWeight: 800, color: '#2c3e50', fontSize: '1rem', marginBottom: 6 }}>📌 {nombreG || 'Agrupación'}</div>}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                            {!soloLectura ? <button onClick={generar} style={st.miniBtn}><RefreshCw size={13} /> {editId ? 'Generar otra nueva' : 'Volver a generar'}</button> : <span />}
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: '0.75rem', color: '#7f8c8d', fontWeight: 700 }}>{haciendoPdf ? <RefreshCw size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={12} />} PDF horizontal:</span>
                                <button onClick={pdfTodosJuntos} disabled={haciendoPdf} style={{ ...st.miniBtn, color: AZUL, borderColor: '#cdd6ea', fontWeight: 700 }} title="Todos los grupos en la misma hoja, un grupo por columna">
                                    Todos juntos
                                </button>
                                <button onClick={pdfPorGrupos} disabled={haciendoPdf} style={{ ...st.miniBtn, color: AZUL, borderColor: '#cdd6ea', fontWeight: 700 }} title="Una hoja por grupo, alumnos ordenados por clase">
                                    1 hoja por grupo
                                </button>
                                <ExportBar targetRef={ref} nombre={nombreG || 'Grupos del centro'} />
                            </div>
                        </div>
                        {!soloLectura && (
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10, padding: '8px 10px', background: '#f8f9fb', borderRadius: 10 }}>
                                <input value={nombreG} onChange={e => setNombreG(e.target.value)} onKeyDown={e => e.key === 'Enter' && guardar(false)}
                                    placeholder="Nombre (ej: Grupos jornada deportiva)" style={{ ...st.input, marginBottom: 0, flex: 1, minWidth: 180 }} />
                                <button onClick={() => guardar(false)} disabled={guardando} style={{ ...st.btnPrimary, ...(guardadoOk ? { background: '#27ae60' } : {}) }}>
                                    {guardando ? <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> : guardadoOk ? <CheckCircle size={14} /> : '💾'} {guardadoOk ? 'Guardado' : editId ? 'Guardar cambios' : 'Guardar'}
                                </button>
                                {editId && <button onClick={() => guardar(true)} disabled={guardando} style={st.btnSec}>Guardar como nueva</button>}
                                <span style={{ fontSize: '0.72rem', color: '#95a5a6', width: '100%' }}>Lo verán todos los miembros de la comunidad en «Agrupaciones guardadas».</span>
                            </div>
                        )}
                        {!soloLectura && <div style={{ fontSize: '0.75rem', color: sel ? AZUL : '#95a5a6', marginBottom: 6, fontWeight: sel ? 700 : 400 }}>
                            {sel ? <>Ahora toca el grupo al que quieres moverlo · <button onClick={() => setSel(null)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.75rem', padding: 0 }}>cancelar</button></>
                                : 'Toca un alumno y después otro grupo para cambiarlo de grupo.'}
                        </div>}
                        <div ref={ref} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', background: 'white', padding: 8, borderRadius: 10 }}>
                            {grupos.map((g, i) => {
                                const porCurso = {};
                                g.forEach(a => { porCurso[a.cursoId] = (porCurso[a.cursoId] || 0) + 1; });
                                const destino = sel && !g.some(a => a.key === sel);
                                return (
                                    <div key={i} onClick={() => destino && moverA(i)}
                                        style={{ borderRadius: 12, border: `2px solid ${COLORES_SG[i % COLORES_SG.length]}`, overflow: 'hidden', cursor: destino ? 'pointer' : 'default', ...(destino ? { outline: '2px dashed #94a3b8', outlineOffset: 2 } : {}) }}>
                                        <div style={{ background: COLORES_SG[i % COLORES_SG.length], color: 'white', fontWeight: 700, padding: '6px 10px', fontSize: '0.85rem' }}>Grupo {i + 1} · {g.length}</div>
                                        <div style={{ padding: '4px 10px', fontSize: '0.68rem', color: '#7f8c8d', borderBottom: '1px solid #f0f0f0', lineHeight: 1.5 }}>
                                            {Object.keys(porCurso).sort((x, y) => posCurso(x) - posCurso(y)).map(cid => `${cursoDe(cid)?.nombre || g.find(a => a.cursoId === cid)?.cursoNombre || '?'}: ${porCurso[cid]}`).join(' · ')}
                                        </div>
                                        <div style={{ padding: '6px 10px' }}>
                                            {g.map((a, j) => {
                                                const c = cursoDe(a.cursoId); const color = c?.color || AZUL;
                                                const marcado = sel === a.key;
                                                return (
                                                    <div key={a.key || j} title={soloLectura ? undefined : 'Toca para cambiarlo de grupo'}
                                                        onClick={e => { if (soloLectura || destino) return; e.stopPropagation(); setSel(marcado ? null : a.key); }}
                                                        style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: '#2c3e50', padding: '3px 4px', margin: '0 -4px', borderRadius: 6, cursor: soloLectura ? 'default' : 'pointer', background: marcado ? '#fff3cd' : 'transparent', fontWeight: marcado ? 700 : 400, borderBottom: j < g.length - 1 ? '1px solid #f3f3f3' : 'none' }}>
                                                        <span style={{ flex: 1, minWidth: 0 }}>{a.nombre}</span>
                                                        <span style={{ flexShrink: 0, fontSize: '0.68rem', fontWeight: 700, color, background: color + '1a', border: `1px solid ${color}55`, borderRadius: 8, padding: '1px 6px', whiteSpace: 'nowrap' }}>{c?.nombre || a.cursoNombre || ''}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </>}
            <style>{spin}</style>
        </div>
    );
}

// ─── Detalle de un curso (miembro) ────────────────────────────────────────────
function CursoDetalle({ usuario, comunidad, curso, cursos = [], onBack, soloLectura }) {
    const [sub, setSub]       = useState('listado');
    const [priv, setPriv]     = useState(null); // { listado, plano }
    const [modalListado, setModalListado] = useState(false);
    const [modalPlano, setModalPlano]     = useState(false);
    const [planoEdit, setPlanoEdit]       = useState(null); // null | { id: string|null, data: plano|null }
    const [copiadoListado, setCopiadoListado] = useState(false);
    const [mostrarCopiaModal, setMostrarCopiaModal] = useState(false);
    const [copiandoListado, setCopiandoListado] = useState(false);
    const [nuevoAlumno, setNuevoAlumno]   = useState('');
    const privRef = doc(db, 'comunidades', comunidad.id, 'cursos', curso.id, 'privado', 'data');

    const guardarListaAlumnos = async (lista) => {
        try { await setDoc(privRef, { listado: lista }, { merge: true }); }
        catch (e) { alert('No se pudo guardar: ' + e.message); }
    };
    const añadirAlumno = () => {
        const n = nuevoAlumno.trim(); if (!n) return;
        guardarListaAlumnos([...(priv?.listado || []), { id: nuevoId(), nombre: n, grupo: '' }]);
        setNuevoAlumno('');
    };
    const eliminarAlumno = (id) => guardarListaAlumnos((priv?.listado || []).filter(a => a.id !== id));
    // Cambiar un alumno de clase: se añade al final del listado del curso destino y se quita de este
    const [moviendo, setMoviendo] = useState(null); // id del alumno con el selector de clase abierto
    const [avisoMovido, setAvisoMovido] = useState('');
    const cambiarDeClase = async (idx, destinoId) => {
        const destino = cursos.find(c => c.id === destinoId);
        const alumno = (priv?.listado || [])[idx];
        if (!destino || !alumno) return;
        try {
            const refDest = doc(db, 'comunidades', comunidad.id, 'cursos', destinoId, 'privado', 'data');
            const s = await getDoc(refDest);
            const listaDest = (s.exists() && s.data().listado) || [];
            const yaEsta = listaDest.some(a => a.id && a.id === alumno.id);
            await setDoc(refDest, { listado: yaEsta ? listaDest : [...listaDest, { ...alumno, id: alumno.id || nuevoId() }] }, { merge: true });
            await setDoc(privRef, { listado: (priv?.listado || []).filter((_, i) => i !== idx) }, { merge: true });
            setAvisoMovido(`${alumno.nombre} → ${destino.nombre}`); setTimeout(() => setAvisoMovido(''), 3000);
        } catch (e) { alert('No se pudo cambiar de clase: ' + e.message); }
        setMoviendo(null);
    };
    const renombrarAlumno = (id, nombre) => {
        const n = (nombre || '').trim(); if (!n) return;
        guardarListaAlumnos((priv?.listado || []).map(a => a.id === id ? { ...a, nombre: n } : a));
    };

    const copiarListadoAMisGrupos = async () => {
        setCopiandoListado(true);
        try {
            await addDoc(collection(db, 'grupos_profesor'), {
                profesorUid: usuario.uid,
                nombre: curso.nombre || 'Curso',
                alumnos: (priv?.listado || []).map(a => ({ ...a })),
                columnas: [], celdas: {},
                fechaCreacion: serverTimestamp(),
            });
            setMostrarCopiaModal(false);
            setCopiadoListado(true); setTimeout(() => setCopiadoListado(false), 2500);
        } catch (e) { alert('No se pudo copiar: ' + e.message); }
        setCopiandoListado(false);
    };

    useEffect(() => onSnapshot(privRef, s => setPriv(s.exists() ? s.data() : { listado: [], planos: [] }), () => setPriv({ listado: [], planos: [] })), [comunidad.id, curso.id]);

    // Normaliza a lista de planos (migra el antiguo campo 'plano' único)
    const planos = priv?.planos || (priv?.plano ? [{ id: 'principal', ...priv.plano }] : []);

    const guardarListado = async (listado) => {
        try { await setDoc(privRef, { listado }, { merge: true }); setModalListado(false); }
        catch (e) { alert('No se pudo guardar: ' + e.message); }
    };
    const upsertPlano = async (planoObj, id) => {
        const theId = id || nuevoId();
        const lista = [...planos];
        const i = lista.findIndex(p => p.id === theId);
        if (i >= 0) lista[i] = { ...planoObj, id: theId }; else lista.push({ ...planoObj, id: theId });
        try { await setDoc(privRef, { planos: lista, plano: null }, { merge: true }); return theId; }
        catch (e) { alert('No se pudo guardar el plano: ' + e.message); }
    };
    const borrarPlanoItem = async (id) => {
        try { await setDoc(privRef, { planos: planos.filter(p => p.id !== id), plano: null }, { merge: true }); }
        catch (e) { alert('No se pudo borrar: ' + e.message); }
    };
    const actualizarCurso = async (campos) => {
        try { await updateDoc(doc(db, 'comunidades', comunidad.id, 'cursos', curso.id), campos); }
        catch (e) { alert('No se pudo guardar el ajuste: ' + e.message); }
    };
    // El horario va en el doc del curso (público de lectura) para poder mostrarlo fuera
    const saveHorario = async (hor) => {
        try { await updateDoc(doc(db, 'comunidades', comunidad.id, 'cursos', curso.id), { horario: hor }); }
        catch (e) { alert('No se pudo guardar el horario: ' + e.message); }
    };

    return (
        <div>
            <button onClick={onBack} style={st.backBtn}><ChevronLeft size={16} /> Cursos</button>
            <h2 style={{ margin: '0 0 12px', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 8 }}><GraduationCap size={22} color={AZUL} /> {curso.nombre}</h2>
            <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '2px solid #e0e4f0', flexWrap: 'wrap' }}>
                {[['listado', '📋 Listado'], ['subgrupos', '🎲 Subgrupos'], ['horario', '🕐 Horario'], ['plano', '🪑 Plano'], ['calendario', '📅 Calendario']].map(([id, lbl]) => (
                    <button key={id} onClick={() => setSub(id)} style={{ ...st.tabBtn, color: sub === id ? AZUL : '#7f8c8d', borderBottom: sub === id ? `3px solid ${AZUL}` : '3px solid transparent', fontWeight: sub === id ? 700 : 500 }}>{lbl}</button>
                ))}
            </div>

            {priv === null ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div> : <>
                {sub === 'listado' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{priv.listado?.length || 0} alumnos · solo visible para miembros
                                {avisoMovido && <span style={{ marginLeft: 8, color: '#27ae60', fontWeight: 700 }}><CheckCircle size={13} style={{ verticalAlign: '-2px' }} /> {avisoMovido}</span>}
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {priv.listado?.length > 0 && (
                                    <button onClick={() => setMostrarCopiaModal(true)} style={{ ...st.btnSec, color: copiadoListado ? '#27ae60' : AZUL, borderColor: copiadoListado ? '#27ae60' : '#cdd6ea' }}>
                                        {copiadoListado ? <><CheckCircle size={15} /> Copiado</> : <><Copy size={15} /> Copiar a mi zona</>}
                                    </button>
                                )}
                                {!soloLectura && priv.listado?.length > 1 && (
                                    <button onClick={() => guardarListaAlumnos([...priv.listado].sort((x, y) => (x.nombre || '').localeCompare(y.nombre || '', 'es', { sensitivity: 'base', numeric: true })))}
                                        title="Ordenar el listado por orden alfabético" style={st.btnSec}>A→Z Ordenar</button>
                                )}
                                {!soloLectura && <button onClick={() => setModalListado(true)} style={st.btnPrimary}><ClipboardList size={15} /> Definir listado</button>}
                            </div>
                        </div>
                        {(!priv.listado || priv.listado.length === 0) ? <div style={st.vacio}>{soloLectura ? 'Sin listado.' : 'Sin listado. Pulsa «Definir listado» o añade alumnos uno a uno abajo.'}</div> : (
                            <div style={{ border: '1px solid #e0e4f0', borderRadius: 10, overflow: 'hidden' }}>
                                {priv.listado.map((a, i) => (
                                    <div key={a.id || i} style={{ padding: '5px 10px', borderBottom: '1px solid #f3f3f3', background: i % 2 ? '#fafafa' : 'white', display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <span style={{ color: '#bdc3c7', fontSize: '0.8rem', width: 22, flexShrink: 0 }}>{i + 1}</span>
                                        <input defaultValue={a.nombre} readOnly={soloLectura}
                                            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                                            onBlur={e => { const v = e.target.value.trim(); if (v && v !== a.nombre) renombrarAlumno(a.id, v); else if (!v) e.target.value = a.nombre; }}
                                            style={{ flex: 1, minWidth: 0, border: '1px solid transparent', borderRadius: 6, padding: '5px 6px', fontSize: '0.86rem', color: '#2c3e50', fontFamily: 'inherit', outline: 'none', background: 'transparent' }}
                                            onFocus={e => { if (soloLectura) return; e.target.style.background = '#fff'; e.target.style.borderColor = '#cdd6ea'; }} />
                                        {a.grupo && <span style={{ fontSize: '0.72rem', color: '#95a5a6', flexShrink: 0 }}>{a.grupo}</span>}
                                        {!soloLectura && cursos.length > 1 && (moviendo === i ? (
                                            <span style={{ display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 }}>
                                                <select autoFocus defaultValue="" onChange={e => e.target.value && cambiarDeClase(i, e.target.value)}
                                                    style={{ border: `1.5px solid ${AZUL}`, borderRadius: 6, padding: '3px 6px', fontSize: '0.78rem', color: '#2c3e50', background: 'white', maxWidth: 160 }}>
                                                    <option value="" disabled>Mover a…</option>
                                                    {cursos.filter(c => c.id !== curso.id).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                                                </select>
                                                <button onClick={() => setMoviendo(null)} title="Cancelar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#95a5a6', padding: 2 }}><X size={14} /></button>
                                            </span>
                                        ) : (
                                            <button onClick={() => setMoviendo(i)} title="Cambiar de clase" style={{ background: 'none', border: '1px solid #e0e4f0', borderRadius: 6, cursor: 'pointer', color: AZUL, padding: '1px 7px', flexShrink: 0, fontSize: '0.74rem', fontWeight: 700 }}>⇄ Clase</button>
                                        ))}
                                        {!soloLectura && <button onClick={() => eliminarAlumno(a.id)} title="Eliminar alumno" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#e74c3c', padding: 2, flexShrink: 0 }}><Trash2 size={14} /></button>}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Añadir un alumno */}
                        {!soloLectura && <>
                            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                                <input value={nuevoAlumno} onChange={e => setNuevoAlumno(e.target.value)} onKeyDown={e => e.key === 'Enter' && añadirAlumno()}
                                    placeholder="Añadir un alumno…" style={{ ...st.input, marginBottom: 0, flex: 1 }} />
                                <button onClick={añadirAlumno} disabled={!nuevoAlumno.trim()} style={st.btnPrimary}><Plus size={15} /> Añadir</button>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#bdc3c7', marginTop: 6 }}>Toca un nombre para reescribirlo (se guarda al salir del campo).</div>
                        </>}
                    </div>
                )}
                {sub === 'subgrupos' && <GeneradorSubgrupos alumnos={priv.listado} nombre={`Subgrupos ${curso.nombre}`} />}
                {sub === 'horario' && soloLectura && (
                    (curso.horario || priv.horario)
                        ? <HorarioView horario={curso.horario || priv.horario} fondo={fondoUrl(curso.fondoHorario)} />
                        : <div style={st.vacio}>Este curso aún no tiene horario.</div>
                )}
                {sub === 'horario' && !soloLectura && (
                    <div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginBottom: 12, padding: '10px 12px', background: '#f8f9fb', borderRadius: 10, fontSize: '0.82rem', color: '#555' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!curso.horarioOculto} onChange={e => actualizarCurso({ horarioOculto: e.target.checked })} /> Ocultar horario en la parte pública
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                🖼️ Fondo <SelectorFondo value={curso.fondoHorario} onChange={id => actualizarCurso({ fondoHorario: id })} />
                            </div>
                        </div>
                        <HorarioCurso horario={curso.horario || priv.horario} onSave={saveHorario}
                            nombre={`Horario ${curso.nombre}`}
                            publicUrl={curso.horarioOculto ? null : `${window.location.origin}/comunidad/${comunidad.id}/curso/${curso.id}`}
                            fondo={fondoUrl(curso.fondoHorario)} />
                    </div>
                )}
                {sub === 'plano' && (planoEdit ? (
                    <EditorAula
                        planInicial={planoEdit.data || undefined}
                        poolAlumnos={(priv.listado || []).map(a => a.nombre)}
                        onGuardar={async (po) => { const id = await upsertPlano(po, planoEdit.id); setPlanoEdit(pe => pe ? { ...pe, id, data: po } : pe); }}
                        onBack={() => setPlanoEdit(null)}
                        backLabel="Volver al curso"
                        profesorUid={usuario.uid}
                    />
                ) : (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                            <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{planos.length} plano{planos.length === 1 ? '' : 's'} · uno por materia si quieres · solo visible para miembros</div>
                            {!soloLectura && (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    <button onClick={() => setPlanoEdit({ id: null, data: null })} style={st.btnPrimary}><Plus size={15} /> Nuevo plano</button>
                                    <button onClick={() => setModalPlano(true)} style={st.btnSec}>Importar de mis planos</button>
                                </div>
                            )}
                        </div>
                        {planos.length === 0 ? <div style={st.vacio}>{soloLectura ? 'Sin planos.' : 'Sin planos. Crea uno desde cero (usa el listado del curso) o impórtalo. Puedes tener varios, p. ej. uno por asignatura.'}</div> : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                {planos.map(p => (
                                    <div key={p.id} style={{ border: '1px solid #e0e4f0', borderRadius: 12, padding: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                                            <div style={{ fontWeight: 700, color: '#2c3e50', flex: 1 }}>🪑 {p.nombre || 'Plano'}</div>
                                            {!soloLectura && <>
                                                <button onClick={() => setPlanoEdit({ id: p.id, data: p })} style={st.miniBtn}><Pencil size={13} /> Editar</button>
                                                <button onClick={() => borrarPlanoItem(p.id)} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>
                                            </>}
                                        </div>
                                        <PlanoView plano={p} nombre={`${curso.nombre} ${p.nombre || ''}`} exportable />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
                {sub === 'calendario' && (
                    <div>
                        {!soloLectura && <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12, padding: '10px 12px', background: '#f8f9fb', borderRadius: 10, fontSize: '0.82rem', color: '#555' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                🎨 Color <input type="color" value={curso.color || '#1565C0'} onChange={e => actualizarCurso({ color: e.target.value })} style={{ width: 34, height: 24, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }} />
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!curso.sinFinde} onChange={e => actualizarCurso({ sinFinde: e.target.checked })} /> Ocultar fines de semana
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input type="checkbox" checked={!!curso.oculto} onChange={e => actualizarCurso({ oculto: e.target.checked })} /> Ocultar en la parte pública
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                🖼️ Fondo <SelectorFondo value={curso.fondoCalendario} onChange={id => actualizarCurso({ fondoCalendario: id })} />
                            </div>
                        </div>}
                        <Calendario usuario={usuario} comunidad={comunidad} cursoId={curso.id} cursoNombre={curso.nombre} puedeEditar={!soloLectura} sinFinde={!!curso.sinFinde} acento={curso.color} fondo={fondoUrl(curso.fondoCalendario)} />
                    </div>
                )}
            </>}

            {mostrarCopiaModal && (
                <div style={st.overlay} onClick={() => setMostrarCopiaModal(false)}>
                    <div style={{ ...st.panel, maxWidth: 470 }} onClick={e => e.stopPropagation()}>
                        <div style={st.header}>
                            <div style={st.hTitle}><Copy size={19} color={AZUL} /> Copiar a tu zona personal</div>
                            <button onClick={() => setMostrarCopiaModal(false)} style={st.closeBtn}><X size={18} /></button>
                        </div>
                        <p style={{ margin: '0 0 12px', color: '#555', fontSize: '0.9rem', lineHeight: 1.55 }}>
                            Se creará un grupo con estos <strong>{priv?.listado?.length || 0} alumnos</strong> en <strong>Informes → Grupos</strong> (tu cuaderno personal). Allí, de forma privada, podrás:
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><Users size={16} color={AZUL} style={{ marginTop: 2, flexShrink: 0 }} /><span style={{ fontSize: '0.86rem', color: '#2c3e50' }}>Crear tus propios <strong>subgrupos</strong>.</span></div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><span style={{ fontSize: 15, marginTop: 1 }}>🪑</span><span style={{ fontSize: '0.86rem', color: '#2c3e50' }}>Hacer <strong>planos de clase</strong>.</span></div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><span style={{ fontSize: 15, marginTop: 1 }}>📝</span><span style={{ fontSize: '0.86rem', color: '#2c3e50' }}>Usarlo para apuntar <strong>calificaciones</strong>.</span></div>
                        </div>
                        <div style={{ ...st.aviso, marginBottom: 14 }}>
                            <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                            Es una copia: lo que hagas en tu zona no afecta al curso de la comunidad.
                        </div>
                        <div style={st.btnRow}>
                            <button onClick={() => setMostrarCopiaModal(false)} style={st.btnSec}>Cancelar</button>
                            <button onClick={copiarListadoAMisGrupos} disabled={copiandoListado} style={st.btnPrimary}>
                                {copiandoListado ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Copiando…</> : <><CheckCircle size={15} /> Confirmar</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {modalListado && <ModalListado usuario={usuario} comunidad={comunidad} onClose={() => setModalListado(false)} onGuardado={guardarListado} />}
            {modalPlano && <ModalElegirPlano usuario={usuario} onClose={() => setModalPlano(false)} onElegido={async (po) => { await upsertPlano(po, null); setModalPlano(false); }} />}
            <style>{spin}</style>
        </div>
    );
}

// ─── Panel de cursos (dentro del detalle de comunidad) ────────────────────────
function CursosPanel({ usuario, comunidad, soloLectura }) {
    const [cursos, setCursos]   = useState([]);
    const [cargando, setCargando] = useState(true);
    const [nuevo, setNuevo]     = useState('');
    const [creando, setCreando] = useState(false);
    const [abierto, setAbierto] = useState(null);
    const [confirmarBorrar, setConfirmarBorrar] = useState(null);
    const [conteos, setConteos] = useState({}); // cursoId -> nº alumnos del listado
    const [gruposCentro, setGruposCentro] = useState(false);

    useEffect(() => {
        const ref = collection(db, 'comunidades', comunidad.id, 'cursos');
        return onSnapshot(ref, snap => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || (a.nombre || '').localeCompare(b.nombre || '', 'es'));
            setCursos(docs); setCargando(false);
        }, () => setCargando(false));
    }, [comunidad.id]);

    // Nº de alumnos del listado de cada curso (subdoc privado, solo miembros)
    const cursosKey = cursos.map(c => c.id).join(',');
    useEffect(() => {
        if (!cursos.length) { setConteos({}); return; }
        let vivo = true;
        (async () => {
            const res = {};
            await Promise.all(cursos.map(async c => {
                try { const s = await getDoc(doc(db, 'comunidades', comunidad.id, 'cursos', c.id, 'privado', 'data')); res[c.id] = (s.exists() && (s.data().listado || []).length) || 0; }
                catch (_) { res[c.id] = 0; }
            }));
            if (vivo) setConteos(res);
        })();
        return () => { vivo = false; };
    }, [comunidad.id, cursosKey, abierto]);

    const mover = async (idx, dir) => {
        const arr = [...cursos];
        const j = idx + dir;
        if (j < 0 || j >= arr.length) return;
        [arr[idx], arr[j]] = [arr[j], arr[idx]];
        try { await Promise.all(arr.map((c, i) => updateDoc(doc(db, 'comunidades', comunidad.id, 'cursos', c.id), { orden: i }))); }
        catch (e) { alert('No se pudo reordenar: ' + e.message); }
    };

    const crear = async () => {
        const n = nuevo.trim();
        if (!n) return;
        setCreando(true);
        try {
            await addDoc(collection(db, 'comunidades', comunidad.id, 'cursos'), {
                nombre: n, creadoPor: usuario.uid, creadoPorNombre: usuario.displayName || 'Profesor/a', orden: cursos.length, fecha: serverTimestamp(),
            });
            setNuevo('');
        } catch (e) { alert('No se pudo crear: ' + e.message); }
        setCreando(false);
    };
    const borrar = async (c) => {
        try {
            const priv = await getDocs(collection(db, 'comunidades', comunidad.id, 'cursos', c.id, 'privado'));
            await Promise.all(priv.docs.map(d => deleteDoc(d.ref)));
            const evs = await getDocs(collection(db, 'comunidades', comunidad.id, 'eventos'));
            await Promise.all(evs.docs.filter(d => d.data().cursoId === c.id).map(d => deleteDoc(d.ref)));
            await deleteDoc(doc(db, 'comunidades', comunidad.id, 'cursos', c.id));
        } catch (e) { alert('No se pudo borrar: ' + e.message); }
        setConfirmarBorrar(null);
    };

    if (gruposCentro) return <GruposCentro usuario={usuario} comunidad={comunidad} cursos={cursos} onBack={() => setGruposCentro(false)} soloLectura={soloLectura} />;
    if (abierto) {
        const viva = cursos.find(c => c.id === abierto.id) || abierto;
        return <CursoDetalle usuario={usuario} comunidad={comunidad} curso={viva} cursos={cursos} onBack={() => setAbierto(null)} soloLectura={soloLectura} />;
    }

    return (
        <div>
            {cursos.length > 1 && (
                <button onClick={() => setGruposCentro(true)} style={{ ...st.btnSec, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={15} /> Grupos del centro <span style={{ fontWeight: 500, color: '#7f8c8d', fontSize: '0.78rem' }}>· mezclar alumnos de todos los cursos</span>
                </button>
            )}
            {!soloLectura && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                    <input value={nuevo} onChange={e => setNuevo(e.target.value)} onKeyDown={e => e.key === 'Enter' && crear()} placeholder="Nombre del curso (ej: 1º ESO A)" style={{ ...st.input, marginBottom: 0, flex: 1 }} />
                    <button onClick={crear} disabled={creando || !nuevo.trim()} style={st.btnPrimary}><Plus size={16} /> Curso</button>
                </div>
            )}
            {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                : cursos.length === 0 ? <div style={st.vacio}>{soloLectura ? 'Aún no hay cursos.' : 'Aún no hay cursos. Crea el primero arriba.'}</div>
                : (
                    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                        {cursos.map((c, idx) => (
                            <div key={c.id} style={{ ...st.tarjetaGrupo, borderLeft: `4px solid ${c.color || AZUL}` }}>
                                <div style={{ fontWeight: 700, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <GraduationCap size={16} color={c.color || AZUL} /> {c.nombre}
                                    {c.oculto && <span title="Oculto en la parte pública" style={{ marginLeft: 'auto', fontSize: '0.66rem', background: '#f1f3f7', color: '#95a5a6', padding: '1px 6px', borderRadius: 8, fontWeight: 700 }}>oculto</span>}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#95a5a6' }}>{conteos[c.id] ?? 0} alumnos</div>
                                <div style={{ display: 'flex', gap: 6, marginTop: 'auto', alignItems: 'center' }}>
                                    {soloLectura ? <button onClick={() => setAbierto(c)} style={{ ...st.miniBtn, color: AZUL, borderColor: '#cdd6ea' }}><Eye size={13} /> Abrir</button> : <>
                                    <button onClick={() => mover(idx, -1)} disabled={idx === 0} title="Subir" style={{ ...st.miniBtn, padding: '5px 7px', opacity: idx === 0 ? 0.4 : 1 }}>↑</button>
                                    <button onClick={() => mover(idx, 1)} disabled={idx === cursos.length - 1} title="Bajar" style={{ ...st.miniBtn, padding: '5px 7px', opacity: idx === cursos.length - 1 ? 0.4 : 1 }}>↓</button>
                                    <button onClick={() => setAbierto(c)} style={{ ...st.miniBtn, color: AZUL, borderColor: '#cdd6ea' }}><Eye size={13} /> Abrir</button>
                                    {confirmarBorrar === c.id ? (
                                        <>
                                            <button onClick={() => borrar(c)} style={{ ...st.miniBtn, color: 'white', background: '#e74c3c', borderColor: '#e74c3c' }}>Sí</button>
                                            <button onClick={() => setConfirmarBorrar(null)} style={st.miniBtn}>No</button>
                                        </>
                                    ) : <button onClick={() => setConfirmarBorrar(c.id)} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>}
                                    </>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
        </div>
    );
}

// ─── Panel: todos los calendarios con selector ────────────────────────────────
function PanelCalendarios({ usuario, comunidad, soloLectura, cursoInicial = null }) {
    const [cursos, setCursos]   = useState([]);
    const [sel, setSel]         = useState(cursoInicial || 'todos'); // enlace /comunidad/<id>/curso/<cursoId>
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const ref = collection(db, 'comunidades', comunidad.id, 'cursos');
        return onSnapshot(ref, snap => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || (a.nombre || '').localeCompare(b.nombre || '', 'es'));
            setCursos(docs); setCargando(false);
            setSel(prev => prev === 'todos' || docs.some(c => c.id === prev) ? prev : 'todos');
        }, () => setCargando(false));
    }, [comunidad.id]);

    const cursoSel = cursos.find(c => c.id === sel);
    const chip = (activo, color) => ({ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 20, border: `1.5px solid ${color}`, background: activo ? color : 'white', color: activo ? 'white' : color, cursor: 'pointer', fontWeight: 700, fontSize: '0.84rem', whiteSpace: 'nowrap' });
    const actualizarCurso = async (campos) => {
        try { await updateDoc(doc(db, 'comunidades', comunidad.id, 'cursos', sel), campos); }
        catch (e) { alert('No se pudo guardar el ajuste: ' + e.message); }
    };

    return (
        <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <button onClick={() => setSel('todos')} style={chip(sel === 'todos', AZUL)}>🗓️ Todos</button>
                {cursos.map(c => (
                    <button key={c.id} onClick={() => setSel(c.id)} style={chip(sel === c.id, c.color || AZUL)}>
                        <GraduationCap size={14} /> {c.nombre}
                    </button>
                ))}
            </div>
            {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                : cursos.length === 0 ? <div style={st.vacio}>No hay cursos con calendario. Créalos en la pestaña «Cursos».</div>
                : sel === 'todos'
                    ? <Calendario usuario={usuario} comunidad={comunidad} puedeEditar={!soloLectura} />
                    : cursoSel && (
                        <div>
                            {!soloLectura && <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12, padding: '10px 12px', background: '#f8f9fb', borderRadius: 10, fontSize: '0.82rem', color: '#555' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    🎨 Color <input type="color" value={cursoSel.color || '#1565C0'} onChange={e => actualizarCurso({ color: e.target.value })} style={{ width: 34, height: 24, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }} />
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                    <input type="checkbox" checked={!!cursoSel.sinFinde} onChange={e => actualizarCurso({ sinFinde: e.target.checked })} /> Ocultar fines de semana
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                    <input type="checkbox" checked={!!cursoSel.oculto} onChange={e => actualizarCurso({ oculto: e.target.checked })} /> Ocultar en la parte pública
                                </label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                    🖼️ Fondo <SelectorFondo value={cursoSel.fondoCalendario} onChange={id => actualizarCurso({ fondoCalendario: id })} />
                                </div>
                            </div>}
                            <Calendario usuario={usuario} comunidad={comunidad} cursoId={cursoSel.id} cursoNombre={cursoSel.nombre} acento={cursoSel.color} sinFinde={!!cursoSel.sinFinde} puedeEditar={!soloLectura} fondo={fondoUrl(cursoSel.fondoCalendario)} />
                        </div>
                    )}
        </div>
    );
}

// ═══ PROFESORES (directorio + guardias) ═══════════════════════════════════════
const CARGOS_COMUNES = ['Director/a', 'Jefe/a de estudios', 'Secretario/a', 'Jefe/a de departamento', 'Coordinador/a TIC', 'Coordinador/a de bienestar'];
const DEPARTAMENTOS = ['Matemáticas', 'Lengua', 'Inglés', 'Geografía e Historia', 'Biología y Geología', 'Física y Química', 'Tecnología', 'Educación Física', 'Orientación', 'Plástica', 'Francés', 'Música'];
const nombreProfe = (p) => `${p.nombre || ''} ${p.apellidos || ''}`.trim() || 'Profesor/a';
const sumarMin = (hhmm, min) => {
    const m = String(hhmm).match(/(\d{1,2}):(\d{2})/); if (!m) return '';
    let t = (+m[1]) * 60 + (+m[2]) + (min || 0);
    t = ((t % 1440) + 1440) % 1440;
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

// Selector de atención a familias: día (Lun-Vie) + hora; la hora fin = inicio + duración (config. del dispositivo)
function SelectorAtencion({ value, onChange, dur }) {
    const md = String(value || '').match(/(Lunes|Martes|Mi[eé]rcoles|Jueves|Viernes)/i);
    const mh = String(value || '').match(/(\d{1,2}):(\d{2})/);
    const [dia, setDia] = useState(md ? DIAS_SEM.find(d => d.toLowerCase() === md[1].toLowerCase()) || md[1] : '');
    const [hora, setHora] = useState(mh ? `${mh[1].padStart(2, '0')}:${mh[2]}` : '');
    useEffect(() => {
        const fin = hora ? sumarMin(hora, dur) : '';
        const txt = `${dia}${dia && hora ? ' ' : ''}${hora}${hora && fin ? '-' + fin : ''}`.trim();
        onChange(txt);
    }, [dia, hora, dur]);
    return (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
            <select value={dia} onChange={e => setDia(e.target.value)} style={{ ...st.input, width: 'auto', marginBottom: 0, background: 'white' }}>
                <option value="">— Día —</option>
                {DIAS_SEM.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="time" value={hora} onChange={e => setHora(e.target.value)} style={{ ...st.input, width: 'auto', marginBottom: 0 }} />
            {hora && <span style={{ fontSize: '0.82rem', color: '#7f8c8d' }}>→ {sumarMin(hora, dur)} <span style={{ color: '#b0bac9' }}>({dur} min)</span></span>}
        </div>
    );
}
export const gruposDe = (p) => Array.isArray(p.gruposClase) ? p.gruposClase : (p.gruposClase ? String(p.gruposClase).split(',').map(x => x.trim()).filter(Boolean) : []);

function ModalProfesor({ profe, cursos = [], miembros = [], onClose, onGuardar }) {
    const [p, setP] = useState(() => {
        const base = profe || { nombre: '', apellidos: '', departamento: '', gruposClase: [], atencionProf: '', esTutor: false, grupoTutor: '', atencionTutor: '', cargos: [], miembroUid: '', publico: false };
        return { ...base, gruposClase: gruposDe(base) };
    });
    const [otroDep, setOtroDep] = useState(!!(profe?.departamento && !DEPARTAMENTOS.includes(profe.departamento)));
    const [nuevoCargo, setNuevoCargo] = useState('');
    const [dur, setDur] = useState(() => { try { return parseInt(localStorage.getItem('pikt_duracion_clase')) || 50; } catch (_) { return 50; } });
    const cambiarDur = (v) => { const n = Math.max(5, Math.min(180, parseInt(v) || 50)); setDur(n); try { localStorage.setItem('pikt_duracion_clase', String(n)); } catch (_) {} };
    const set = (k, v) => setP(prev => ({ ...prev, [k]: v }));
    const toggleCargo = (c) => setP(prev => ({ ...prev, cargos: (prev.cargos || []).includes(c) ? prev.cargos.filter(x => x !== c) : [...(prev.cargos || []), c] }));
    const addCargo = () => { const c = nuevoCargo.trim(); if (!c) return; setP(prev => ({ ...prev, cargos: (prev.cargos || []).includes(c) ? prev.cargos : [...(prev.cargos || []), c] })); setNuevoCargo(''); };
    const toggleGrupo = (g) => setP(prev => ({ ...prev, gruposClase: (prev.gruposClase || []).includes(g) ? prev.gruposClase.filter(x => x !== g) : [...(prev.gruposClase || []), g] }));
    const nombresCursos = cursos.map(c => c.nombre).filter(Boolean);
    const cargosExtra = (p.cargos || []).filter(c => !CARGOS_COMUNES.includes(c));
    const vincularMiembro = (uid) => setP(prev => ({ ...prev, miembroUid: uid, miembroNombre: (miembros.find(m => m.uid === uid) || {}).nombre || '' }));
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 520 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}><UserCircle size={19} color={AZUL} /> {profe ? 'Editar' : 'Nuevo'} profesor/a</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 160 }}><div style={st.label}>Nombre</div><input autoFocus value={p.nombre} onChange={e => set('nombre', e.target.value)} style={st.input} /></div>
                    <div style={{ flex: 1, minWidth: 160 }}><div style={st.label}>Apellidos</div><input value={p.apellidos} onChange={e => set('apellidos', e.target.value)} style={st.input} /></div>
                </div>
                <div style={st.label}>Departamento</div>
                <select value={otroDep ? 'Otro' : (p.departamento || '')} onChange={e => { if (e.target.value === 'Otro') { setOtroDep(true); set('departamento', ''); } else { setOtroDep(false); set('departamento', e.target.value); } }} style={{ ...st.input, background: 'white' }}>
                    <option value="">— Elegir —</option>
                    {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
                    <option value="Otro">Otro…</option>
                </select>
                {otroDep && <input autoFocus value={p.departamento} onChange={e => set('departamento', e.target.value)} placeholder="Escribe el departamento" style={st.input} />}
                <div style={st.label}>Grupos en los que da clase</div>
                {nombresCursos.length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                        {nombresCursos.map(g => { const on = (p.gruposClase || []).includes(g); return <button key={g} onClick={() => toggleGrupo(g)} style={{ padding: '5px 10px', borderRadius: 16, border: `1.5px solid ${on ? AZUL : '#e0e4f0'}`, background: on ? AZUL : 'white', color: on ? 'white' : '#555', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>{g}</button>; })}
                    </div>
                ) : (
                    <input value={(p.gruposClase || []).join(', ')} onChange={e => set('gruposClase', e.target.value.split(',').map(x => x.trim()).filter(Boolean))} placeholder="Ej: 1ºA, 2ºB (crea cursos para elegirlos)" style={st.input} />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: '0.78rem', color: '#7f8c8d' }}>Duración de cada hora (este dispositivo):</span>
                    <input type="number" min={5} max={180} value={dur} onChange={e => cambiarDur(e.target.value)} style={{ ...st.input, width: 66, marginBottom: 0, padding: '4px 6px' }} />
                    <span style={{ fontSize: '0.78rem', color: '#b0bac9' }}>min</span>
                </div>
                <div style={st.label}>Atención a familias (profesor)</div>
                <SelectorAtencion value={p.atencionProf} onChange={v => set('atencionProf', v)} dur={dur} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: '4px 0 10px' }}>
                    <input type="checkbox" checked={!!p.esTutor} onChange={e => set('esTutor', e.target.checked)} /> Es tutor/a
                </label>
                {p.esTutor && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 150 }}><div style={st.label}>Grupo del que es tutor/a</div>
                            {nombresCursos.length > 0
                                ? <select value={p.grupoTutor || ''} onChange={e => set('grupoTutor', e.target.value)} style={{ ...st.input, background: 'white' }}><option value="">— Elegir —</option>{nombresCursos.map(g => <option key={g} value={g}>{g}</option>)}</select>
                                : <input value={p.grupoTutor} onChange={e => set('grupoTutor', e.target.value)} placeholder="Ej: 1ºA" style={st.input} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 150 }}><div style={st.label}>Atención a familias (tutoría)</div><SelectorAtencion value={p.atencionTutor} onChange={v => set('atencionTutor', v)} dur={dur} /></div>
                    </div>
                )}
                <div style={st.label}>Cargos</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                    {CARGOS_COMUNES.map(c => {
                        const on = (p.cargos || []).includes(c);
                        return <button key={c} onClick={() => toggleCargo(c)} style={{ padding: '5px 10px', borderRadius: 16, border: `1.5px solid ${on ? AZUL : '#e0e4f0'}`, background: on ? AZUL : 'white', color: on ? 'white' : '#555', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>{c}</button>;
                    })}
                    {cargosExtra.map(c => (
                        <button key={c} onClick={() => toggleCargo(c)} style={{ padding: '5px 10px', borderRadius: 16, border: `1.5px solid ${AZUL}`, background: AZUL, color: 'white', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>{c} <X size={12} /></button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <input value={nuevoCargo} onChange={e => setNuevoCargo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCargo(); } }} placeholder="Otro cargo…" style={{ ...st.input, flex: 1, marginBottom: 0 }} />
                    <button onClick={addCargo} disabled={!nuevoCargo.trim()} style={{ ...st.btnSec, whiteSpace: 'nowrap' }}><Plus size={14} /> Añadir</button>
                </div>
                <div style={st.label}>Vincular a un miembro de la comunidad</div>
                {miembros.length > 0 ? (
                    <select value={p.miembroUid || ''} onChange={e => vincularMiembro(e.target.value)} style={{ ...st.input, background: 'white' }}>
                        <option value="">— Sin vincular —</option>
                        {miembros.map(m => <option key={m.uid} value={m.uid}>{m.nombre}{m.esCreador ? ' (creador/a)' : ''}</option>)}
                    </select>
                ) : <div style={{ fontSize: '0.76rem', color: '#95a5a6', marginBottom: 10 }}>Cargando miembros…</div>}
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 4 }}>
                    <input type="checkbox" checked={!!p.publico} onChange={e => set('publico', e.target.checked)} /> <Globe size={14} /> Mostrar en la parte pública
                </label>
                <div style={st.btnRow}>
                    <button onClick={onClose} style={st.btnSec}>Cancelar</button>
                    <button onClick={() => { if ((p.nombre + p.apellidos).trim()) onGuardar(p); }} disabled={!(p.nombre + p.apellidos).trim()} style={st.btnPrimary}>Guardar</button>
                </div>
            </div>
        </div>
    );
}

// Parsea una lista pegada de profesores. Un profesor por línea.
// Campos separados por tabulador, ; o , en este orden: Nombre, Apellidos, Departamento, Grupos (separados por / o -)
function parsearListaProfes(texto, departamentosValidos = []) {
    const depSet = departamentosValidos.map(d => d.toLowerCase());
    return String(texto || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(linea => {
        let campos = linea.split(/\t|;/).map(x => x.trim()).filter(x => x !== '');
        if (campos.length === 1 && linea.includes(',')) campos = linea.split(',').map(x => x.trim()).filter(x => x !== '');
        let nombre = '', apellidos = '', departamento = '', gruposClase = [];
        if (campos.length >= 2) {
            [nombre, apellidos, departamento] = [campos[0], campos[1], campos[2] || ''];
            if (campos[3]) gruposClase = campos[3].split(/[\/\-,]/).map(x => x.trim()).filter(Boolean);
        } else {
            const t = (campos[0] || linea).split(/\s+/);
            nombre = t[0] || ''; apellidos = t.slice(1).join(' ');
        }
        // Normaliza el departamento si coincide (ignorando mayúsculas/acentos aproximados)
        if (departamento) { const hit = departamentosValidos.find(d => d.toLowerCase() === departamento.toLowerCase()); if (hit) departamento = hit; }
        return { nombre, apellidos, departamento, gruposClase, esTutor: false, grupoTutor: '', atencionProf: '', atencionTutor: '', cargos: [], publico: false };
    }).filter(p => (p.nombre + p.apellidos).trim());
}

function ModalPegarProfes({ onClose, onGuardar }) {
    const [texto, setTexto] = useState('');
    const [guardando, setGuardando] = useState(false);
    const previa = parsearListaProfes(texto, DEPARTAMENTOS);
    const guardar = async () => { if (!previa.length) return; setGuardando(true); await onGuardar(previa); setGuardando(false); };
    return (
        <div style={st.overlay} onClick={onClose}>
            <div style={{ ...st.panel, maxWidth: 560 }} onClick={e => e.stopPropagation()}>
                <div style={st.header}><div style={st.hTitle}><Users size={19} color={AZUL} /> Pegar lista de profesores</div><button onClick={onClose} style={st.closeBtn}><X size={18} /></button></div>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: 8 }}>
                    Un profesor por línea. Puedes pegar solo nombres, o separar campos con <strong>tabulador</strong>, <strong>;</strong> o <strong>,</strong> en este orden:<br />
                    <code style={{ background: '#f1f3f7', padding: '1px 5px', borderRadius: 4 }}>Nombre ; Apellidos ; Departamento ; Grupos (separados por /)</code>
                </div>
                <textarea autoFocus value={texto} onChange={e => setTexto(e.target.value)} rows={9}
                    placeholder={'Ana ; García López ; Matemáticas ; 1ºA/2ºB\nLuis Pérez Ruiz\nMarta ; Sanz ; Física y Química'}
                    style={{ ...st.input, fontFamily: 'monospace', fontSize: '0.82rem', resize: 'vertical' }} />
                {previa.length > 0 && (
                    <div style={{ marginTop: 6, marginBottom: 4, maxHeight: 160, overflowY: 'auto', border: '1px solid #eef2f9', borderRadius: 8, padding: 8 }}>
                        <div style={{ fontSize: '0.76rem', color: AZUL, fontWeight: 700, marginBottom: 4 }}>Se crearán {previa.length} profesor{previa.length === 1 ? '' : 'es'}:</div>
                        {previa.map((p, i) => (
                            <div key={i} style={{ fontSize: '0.78rem', color: '#2c3e50', padding: '2px 0' }}>
                                {nombreProfe(p)}{p.departamento && <span style={{ color: '#7f8c8d' }}> · {p.departamento}</span>}{p.gruposClase.length > 0 && <span style={{ color: '#95a5a6' }}> · {p.gruposClase.join(', ')}</span>}
                            </div>
                        ))}
                    </div>
                )}
                <div style={st.btnRow}>
                    <button onClick={onClose} style={st.btnSec}>Cancelar</button>
                    <button onClick={guardar} disabled={!previa.length || guardando} style={st.btnPrimary}>{guardando ? 'Creando…' : `Crear ${previa.length || ''} profesor${previa.length === 1 ? '' : 'es'}`}</button>
                </div>
            </div>
        </div>
    );
}

// Ficha/tarjeta de un profesor (reutilizable en interno y público)
export function FichaProfesor({ p }) {
    return (
        <div style={{ background: 'white', borderRadius: 12, padding: 14, boxShadow: '0 2px 6px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontWeight: 700, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <UserCircle size={16} color={AZUL} /> {nombreProfe(p)}
                {p.esTutor && <span style={{ fontSize: '0.66rem', background: '#e8f5e9', color: '#27ae60', padding: '1px 7px', borderRadius: 8, fontWeight: 700 }}>Tutor/a {p.grupoTutor || ''}</span>}
            </div>
            {p.departamento && <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>Dpto: {p.departamento}</div>}
            {(p.cargos || []).length > 0 && <div style={{ fontSize: '0.78rem', color: '#8e44ad', fontWeight: 600 }}>{p.cargos.join(' · ')}</div>}
            {gruposDe(p).length > 0 && <div style={{ fontSize: '0.78rem', color: '#555' }}>Da clase en: {gruposDe(p).join(', ')}</div>}
            {p.atencionProf && <div style={{ fontSize: '0.76rem', color: '#95a5a6' }}>Atención familias: {p.atencionProf}</div>}
            {p.esTutor && p.atencionTutor && <div style={{ fontSize: '0.76rem', color: '#95a5a6' }}>Atención tutoría: {p.atencionTutor}</div>}
            {p.miembroNombre && <div style={{ fontSize: '0.72rem', color: '#2980b9', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}><ShieldCheck size={12} /> Miembro: {p.miembroNombre}</div>}
        </div>
    );
}

function ProfesoradoLista({ usuario, comunidad, soloLectura }) {
    const [profes, setProfes]   = useState([]);
    const [cursos, setCursos]   = useState([]);
    const [miembros, setMiembros] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [editar, setEditar]   = useState(null);
    const [borrar, setBorrar]   = useState(null);
    const [pegar, setPegar]     = useState(false);

    useEffect(() => {
        let vivo = true;
        (async () => {
            const res = [];
            await Promise.all((comunidad.miembros || []).map(async u => {
                try { const s = await getDoc(doc(db, 'users', u)); res.push({ uid: u, nombre: (s.exists() && (s.data().displayName || s.data().nombre)) || 'Profesor/a', esCreador: u === comunidad.creadorUid }); }
                catch (_) { res.push({ uid: u, nombre: 'Profesor/a', esCreador: u === comunidad.creadorUid }); }
            }));
            res.sort((a, b) => (b.esCreador ? 1 : 0) - (a.esCreador ? 1 : 0) || a.nombre.localeCompare(b.nombre, 'es'));
            if (vivo) setMiembros(res);
        })();
        return () => { vivo = false; };
    }, [comunidad.miembros, comunidad.creadorUid]);

    useEffect(() => onSnapshot(collection(db, 'comunidades', comunidad.id, 'cursos'), snap => {
        const d = snap.docs.map(x => ({ id: x.id, ...x.data() }));
        d.sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || (a.nombre || '').localeCompare(b.nombre || '', 'es'));
        setCursos(d);
    }, () => {}), [comunidad.id]);

    useEffect(() => onSnapshot(collection(db, 'comunidades', comunidad.id, 'profesores'), snap => {
        const d = snap.docs.map(x => ({ id: x.id, ...x.data() }));
        d.sort((a, b) => (a.apellidos || '').localeCompare(b.apellidos || '', 'es') || (a.nombre || '').localeCompare(b.nombre || '', 'es'));
        setProfes(d); setCargando(false);
    }, () => setCargando(false)), [comunidad.id]);

    const guardar = async (p) => {
        try {
            if (p.id) { const { id, ...datos } = p; await setDoc(doc(db, 'comunidades', comunidad.id, 'profesores', id), datos, { merge: true }); }
            else await addDoc(collection(db, 'comunidades', comunidad.id, 'profesores'), { ...p, fecha: serverTimestamp() });
            setEditar(null);
        } catch (e) { alert('No se pudo guardar: ' + e.message); }
    };
    const eliminar = async (id) => { try { await deleteDoc(doc(db, 'comunidades', comunidad.id, 'profesores', id)); } catch (e) { alert('Error: ' + e.message); } setBorrar(null); };
    const guardarVarios = async (lista) => {
        try { await Promise.all(lista.map(p => addDoc(collection(db, 'comunidades', comunidad.id, 'profesores'), { ...p, fecha: serverTimestamp() }))); setPegar(false); }
        catch (e) { alert('No se pudieron crear: ' + e.message); }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>{profes.length} profesores · los marcados como públicos se ven fuera</div>
                {!soloLectura && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button onClick={() => setPegar(true)} style={st.btnSec}><ClipboardList size={15} /> Pegar lista</button>
                        <button onClick={() => setEditar({})} style={st.btnPrimary}><Plus size={15} /> Añadir profesor</button>
                    </div>
                )}
            </div>
            {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                : profes.length === 0 ? <div style={st.vacio}>Aún no hay profesores. Añade el primero.</div>
                : (
                    <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                        {profes.map(p => (
                            <div key={p.id} style={{ position: 'relative' }}>
                                <FichaProfesor p={p} />
                                <div style={{ display: 'flex', gap: 6, marginTop: 6, alignItems: 'center' }}>
                                    {p.publico && <span style={{ ...st.chipPub, fontSize: '0.64rem' }}><Globe size={11} /> Público</span>}
                                    {!soloLectura && <>
                                    <button onClick={() => setEditar(p)} style={{ ...st.miniBtn, marginLeft: 'auto' }}><Pencil size={13} /> Editar</button>
                                    {borrar === p.id ? (
                                        <><button onClick={() => eliminar(p.id)} style={{ ...st.miniBtn, color: 'white', background: '#e74c3c', borderColor: '#e74c3c' }}>Sí</button><button onClick={() => setBorrar(null)} style={st.miniBtn}>No</button></>
                                    ) : <button onClick={() => setBorrar(p.id)} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>}
                                    </>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            {editar && <ModalProfesor profe={editar.id ? editar : null} cursos={cursos} miembros={miembros} onClose={() => setEditar(null)} onGuardar={guardar} />}
            {pegar && <ModalPegarProfes onClose={() => setPegar(false)} onGuardar={guardarVarios} />}
        </div>
    );
}

// ─── Editor de guardias (rejilla con profesores + contador de guardias) ────────
export function GuardiasEditor({ usuario, comunidad, soloLectura }) {
    const gridRef = useRef();
    const [profes, setProfes] = useState([]);
    const [g, setG] = useState(null);       // { franjas, celdas: { "d_i": [{nombre,hechas}] } }
    const [sel, setSel] = useState(null);    // nombre de profe seleccionado en la paleta
    const [drag, setDrag] = useState(null);
    const [importar, setImportar] = useState(false);
    const gRef = doc(db, 'comunidades', comunidad.id, 'guardias', 'data');
    const esAdmin = (auth.currentUser?.email || '') === ADMIN_HORARIO;

    useEffect(() => onSnapshot(collection(db, 'comunidades', comunidad.id, 'profesores'), snap => {
        const d = snap.docs.map(x => ({ id: x.id, ...x.data() }));
        d.sort((a, b) => (a.apellidos || '').localeCompare(b.apellidos || '', 'es'));
        setProfes(d);
    }, () => {}), [comunidad.id]);
    useEffect(() => onSnapshot(gRef, s => setG(s.exists() ? s.data() : { franjas: ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'], celdas: {} }), () => setG({ franjas: ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª'], celdas: {} })), [comunidad.id]);

    if (!g) return <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>;
    const franjas = g.franjas || [];
    const celdas = g.celdas || {};
    const guardar = (nuevo) => setDoc(gRef, { franjas: nuevo.franjas ?? franjas, celdas: nuevo.celdas ?? celdas }).catch(e => alert('Error: ' + e.message));

    const setFranja = (i, v) => { const f = [...franjas]; f[i] = v; guardar({ franjas: f }); };
    const addFranja = () => guardar({ franjas: [...franjas, ''] });
    const delFranja = () => { if (franjas.length <= 1) return; const c = { ...celdas }; DIAS_SEM.forEach((_, d) => delete c[`${d}_${franjas.length - 1}`]); guardar({ franjas: franjas.slice(0, -1), celdas: c }); };
    const addProfe = (d, i, nombre) => {
        const key = `${d}_${i}`; const arr = celdas[key] || [];
        if (arr.some(x => x.nombre === nombre)) return;
        guardar({ celdas: { ...celdas, [key]: [...arr, { nombre, hechas: 0 }] } });
    };
    const cambiarHechas = (d, i, idx, delta) => {
        const key = `${d}_${i}`; const arr = (celdas[key] || []).map((x, j) => j === idx ? { ...x, hechas: Math.max(0, (x.hechas || 0) + delta) } : x);
        guardar({ celdas: { ...celdas, [key]: arr } });
    };
    const quitarProfe = (d, i, idx) => {
        const key = `${d}_${i}`; const arr = (celdas[key] || []).filter((_, j) => j !== idx);
        const nc = { ...celdas }; if (arr.length) nc[key] = arr; else delete nc[key];
        guardar({ celdas: nc });
    };
    const clicCelda = (d, i) => { if (sel && !soloLectura) addProfe(d, i, sel); };

    const editable = !soloLectura;

    return (
        <div>
            {editable && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.78rem', color: '#7f8c8d', fontWeight: 600 }}>🛡️ Guardias — toca un profesor y luego una celda:</span>
                    {esAdmin && <button onClick={() => setImportar(true)} style={st.miniBtn}>📷 Importar de foto</button>}
                    <div style={{ marginLeft: esAdmin ? 0 : 'auto' }}><ExportBar targetRef={gridRef} nombre="Guardias" pdfLandscape /></div>
                </div>
            )}
            {editable && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                    {profes.length === 0 ? <span style={{ fontSize: '0.8rem', color: '#bdc3c7' }}>Añade profesores en la pestaña Profesorado.</span>
                        : profes.map(p => { const nom = nombreProfe(p); const activo = sel === nom; return (
                            <button key={p.id} draggable onDragStart={() => setDrag(nom)} onDragEnd={() => setDrag(null)} onClick={() => setSel(activo ? null : nom)}
                                style={{ padding: '5px 11px', borderRadius: 16, border: `1.5px solid ${activo ? AZUL : '#cdd6ea'}`, background: activo ? AZUL : 'white', color: activo ? 'white' : '#2c3e50', cursor: 'grab', fontSize: '0.8rem', fontWeight: 600 }}>{nom}</button>
                        ); })}
                </div>
            )}

            <div style={{ overflowX: 'auto' }}>
                <div ref={gridRef} style={{ display: 'grid', gridTemplateColumns: '64px repeat(5, minmax(120px, 1fr))', gap: 3, minWidth: 640, background: 'white', padding: 6, borderRadius: 8 }}>
                    <div />
                    {DIAS_SEM.map(d => <div key={d} style={{ textAlign: 'center', fontWeight: 700, color: '#7f8c8d', fontSize: '0.76rem', padding: '4px 0' }}>{d}</div>)}
                    {franjas.map((f, i) => (
                        <React.Fragment key={i}>
                            {editable
                                ? <input value={f} onChange={e => setFranja(i, e.target.value)} style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #e0e4f0', borderRadius: 6, padding: '4px', fontSize: '0.7rem', textAlign: 'center', color: '#555', fontFamily: 'inherit', outline: 'none', background: '#f8f9fb' }} />
                                : <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#7f8c8d', background: '#f4f6f8', borderRadius: 6 }}>{f}</div>}
                            {DIAS_SEM.map((_, d) => {
                                const arr = celdas[`${d}_${i}`] || [];
                                return (
                                    <div key={d} onClick={() => clicCelda(d, i)}
                                        onDragOver={e => { if (drag && editable) e.preventDefault(); }}
                                        onDrop={e => { if (drag && editable) { e.preventDefault(); addProfe(d, i, drag); } }}
                                        style={{ minHeight: 46, borderRadius: 6, border: `1.5px ${(sel || drag) && editable ? 'dashed #94a3b8' : 'solid #eef1f6'}`, background: 'white', padding: 3, cursor: editable ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 3 }}>
                                        {arr.map((x, idx) => (
                                            <div key={idx} onClick={e => { e.stopPropagation(); if (editable) cambiarHechas(d, i, idx, 1); }}
                                                title={editable ? 'Clic: +1 guardia realizada' : ''}
                                                style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#eef4ff', border: '1px solid #d6e2f5', borderRadius: 6, padding: '2px 5px', fontSize: '0.72rem', color: '#2c3e50', cursor: editable ? 'pointer' : 'default' }}>
                                                <span style={{ flex: 1, wordBreak: 'break-word', fontWeight: 600 }}>{x.nombre}</span>
                                                {x.hechas > 0 && <span style={{ background: '#27ae60', color: 'white', borderRadius: 10, padding: '0 6px', fontSize: '0.66rem', fontWeight: 800 }}>{x.hechas}</span>}
                                                {editable && (
                                                    <span data-html2canvas-ignore="true" style={{ display: 'flex', gap: 2 }}>
                                                        <button onClick={e => { e.stopPropagation(); cambiarHechas(d, i, idx, -1); }} title="−1" style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#e67e22', fontWeight: 800, fontSize: '0.8rem', padding: 0, lineHeight: 1 }}>−</button>
                                                        <button onClick={e => { e.stopPropagation(); quitarProfe(d, i, idx); }} title="Quitar" style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#e74c3c', fontWeight: 700, fontSize: '0.72rem', padding: 0, lineHeight: 1 }}>✕</button>
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </div>
            {editable && (
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <button onClick={addFranja} style={st.miniBtn}><Plus size={13} /> Franja</button>
                    <button onClick={delFranja} disabled={franjas.length <= 1} style={st.miniBtn}>− Franja</button>
                    {sel && <span style={{ fontSize: '0.75rem', color: AZUL, alignSelf: 'center' }}>Toca una celda para poner a «{sel}» · <button onClick={() => setSel(null)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.75rem', padding: 0 }}>cancelar</button></span>}
                </div>
            )}
            <div style={{ fontSize: '0.72rem', color: '#bdc3c7', marginTop: 8 }}>Clic en un profesor de una celda: +1 a las guardias que ha hecho. Usa − para restar y ✕ para quitarlo.</div>

            {importar && <ModalImportarHorario onClose={() => setImportar(false)} onImport={(hor) => {
                const idToName = {}; (hor.materias || []).forEach(m => { idToName[m.id] = m.nombre; });
                const nc = {};
                Object.keys(hor.celdas || {}).forEach(k => {
                    const nombres = String(idToName[hor.celdas[k]] || '').split('/').map(x => x.trim()).filter(Boolean);
                    if (nombres.length) nc[k] = nombres.map(n => ({ nombre: n, hechas: 0 }));
                });
                guardar({ franjas: hor.franjas, celdas: nc });
                setImportar(false);
            }} />}
        </div>
    );
}

function ProfesoresPanel({ usuario, comunidad, soloLectura }) {
    const [sub, setSub] = useState('lista');
    return (
        <div>
            <div style={{ display: 'flex', gap: 4, marginBottom: 14, borderBottom: '2px solid #e0e4f0', flexWrap: 'wrap' }}>
                {[['lista', '👥 Profesorado'], ['guardias', '🛡️ Guardias']].map(([id, lbl]) => (
                    <button key={id} onClick={() => setSub(id)} style={{ ...st.tabBtn, color: sub === id ? AZUL : '#7f8c8d', borderBottom: sub === id ? `3px solid ${AZUL}` : '3px solid transparent', fontWeight: sub === id ? 700 : 500 }}>{lbl}</button>
                ))}
            </div>
            {sub === 'lista' && <ProfesoradoLista usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} />}
            {sub === 'guardias' && <GuardiasEditor usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} />}
        </div>
    );
}

// ─── Detalle de una comunidad (soy miembro) ───────────────────────────────────
function DetalleComunidad({ usuario, comunidad, onBack, onSalir, onCambio, tabInicial = 'cursos', cursoInicial = null, textoVolver = 'Comunidades', accionExtra = null }) {
    const [tab, setTab] = useState(tabInicial); // cursos | calendario | mensajes | miembros
    const [compartidos, setCompartidos] = useState([]);
    const [cargando, setCargando]       = useState(true);
    const [modalCompartir, setModalCompartir] = useState(false);
    const [viendo, setViendo]           = useState(null);
    const [copiando, setCopiando]       = useState(null);
    const [copiadoOk, setCopiadoOk]     = useState(null);
    const [borrando, setBorrando]       = useState(null);
    const [aviso, setAviso]             = useState('');
    const [confirmarBorrarCom, setConfirmarBorrarCom] = useState(false);
    const [borrandoCom, setBorrandoCom] = useState(false);
    const [editarCom, setEditarCom]     = useState(false);
    const esCreador = comunidad.creadorUid === usuario.uid;
    const soloLectura = esLector(comunidad, usuario.uid);

    const eliminarComunidad = async () => {
        setBorrandoCom(true); setAviso('');
        try {
            await eliminarComunidadCompleta(comunidad.id);
            onBack();
            onCambio && onCambio();
        } catch (e) {
            setAviso('No se pudo eliminar la comunidad: ' + e.message);
            setBorrandoCom(false);
        }
    };

    useEffect(() => {
        const ref = collection(db, 'comunidades', comunidad.id, 'grupos_compartidos');
        return onSnapshot(ref, snap => {
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.fechaCompartido?.seconds || 0) - (a.fechaCompartido?.seconds || 0));
            setCompartidos(docs); setCargando(false);
        }, err => { setAviso('No se pudieron cargar los grupos: ' + err.message); setCargando(false); });
    }, [comunidad.id]);

    const copiarAMisGrupos = async (c) => {
        setCopiando(c.id); setAviso('');
        try {
            await addDoc(collection(db, 'grupos_profesor'), {
                profesorUid: usuario.uid,
                nombre: `${c.nombre} (de ${c.compartidoPorNombre})`,
                alumnos: (c.alumnos || []).map(a => ({ ...a })),
                columnas: [], celdas: {},
                fechaCreacion: serverTimestamp(),
            });
            setCopiadoOk(c.id); setTimeout(() => setCopiadoOk(null), 2500);
        } catch (e) { setAviso('No se pudo copiar: ' + e.message); }
        setCopiando(null);
    };
    const borrarCompartido = async (c) => {
        setBorrando(c.id);
        try { await deleteDoc(doc(db, 'comunidades', comunidad.id, 'grupos_compartidos', c.id)); }
        catch (e) { setAviso('No se pudo eliminar: ' + e.message); }
        setBorrando(null);
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button onClick={onBack} style={st.backBtn}><ChevronLeft size={16} /> {textoVolver}</button>
                {accionExtra}
            </div>
            <div style={{ background: 'white', borderRadius: 14, padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    {comunidad.imagenUrl && <img src={comunidad.imagenUrl} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }} />}
                    <div style={{ flex: 1, minWidth: 180 }}>
                        <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 8 }}><Users size={20} color={AZUL} /> {comunidad.nombre}</h2>
                        {comunidad.descripcion && <p style={{ margin: '4px 0 0', color: '#7f8c8d', fontSize: '0.86rem' }}>{comunidad.descripcion}</p>}
                        <div style={{ marginTop: 6, fontSize: '0.76rem', color: '#95a5a6' }}>{comunidad.miembros?.length || 1} miembros{comunidad.webUrl && <> · <a href={comunidad.webUrl} target="_blank" rel="noreferrer" style={{ color: AZUL }}>web</a></>}</div>
                    </div>
                    {esCreador && !confirmarBorrarCom && <button onClick={() => setEditarCom(true)} style={{ ...st.btnSec, color: AZUL, borderColor: '#cdd6ea' }}><Pencil size={15} /> Editar</button>}
                    {!esCreador ? (
                        <button onClick={() => { if (window.confirm(`¿Seguro que quieres abandonar la comunidad «${comunidad.nombre}»? Para volver tendrás que pedir acceso de nuevo.`)) onSalir(); }} style={{ ...st.btnSec, color: '#e74c3c', borderColor: '#f3c9c4' }}><LogOut size={15} /> Abandonar la comunidad</button>
                    ) : confirmarBorrarCom ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                            <span style={{ fontSize: '0.76rem', color: '#e74c3c', fontWeight: 600 }}>¿Eliminar toda la comunidad?</span>
                            <div style={{ display: 'flex', gap: 6 }}>
                                <button onClick={eliminarComunidad} disabled={borrandoCom} style={{ ...st.btnSec, background: '#e74c3c', color: 'white', borderColor: '#e74c3c' }}>
                                    {borrandoCom ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Eliminando…</> : <><Trash2 size={14} /> Sí, eliminar</>}
                                </button>
                                <button onClick={() => setConfirmarBorrarCom(false)} disabled={borrandoCom} style={st.btnSec}>Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <button onClick={() => setConfirmarBorrarCom(true)} style={{ ...st.btnSec, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={15} /> Eliminar</button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '2px solid #e0e4f0', flexWrap: 'wrap' }}>
                {[['cursos', '📚 Cursos'], ['calendario', '📅 Calendario'], ['profesores', '👤 Profesores'], ['competiciones', '🏆 Competiciones'], ['recursos', '🗂️ Recursos'], ['equipos', '🖥️ Equipos'], ['mensajes', '💬 Mensajes'], ['miembros', '👤 Miembros']].map(([id, lbl]) => (
                    <button key={id} onClick={() => setTab(id)} style={{ ...st.tabBtn, color: tab === id ? AZUL : '#7f8c8d', borderBottom: tab === id ? `3px solid ${AZUL}` : '3px solid transparent', fontWeight: tab === id ? 700 : 500 }}>{lbl}</button>
                ))}
            </div>

            {aviso && <div style={{ ...st.error, marginBottom: 12 }}>{aviso}</div>}
            {soloLectura && tab !== 'mensajes' && tab !== 'miembros' && (
                <div style={{ ...st.aviso, marginBottom: 12 }}>
                    <Eye size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>Tienes acceso de <strong>&nbsp;solo lectura&nbsp;</strong>: puedes verlo todo, pero no hacer cambios.</span>
                </div>
            )}

            {tab === 'grupos' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ fontSize: '0.8rem', color: '#7f8c8d', display: 'flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={14} /> Solo se comparten nombres de alumnos, nunca notas.</div>
                        <button onClick={() => setModalCompartir(true)} style={st.btnPrimary}><Share2 size={15} /> Compartir grupo</button>
                    </div>
                    {cargando ? <div style={st.loader}><RefreshCw size={22} style={{ animation: 'spin 1s linear infinite' }} /></div>
                        : compartidos.length === 0 ? <div style={st.vacio}>Todavía no hay grupos compartidos.</div>
                        : (
                            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                                {compartidos.map(c => {
                                    const mio = c.compartidoPor === usuario.uid;
                                    return (
                                        <div key={c.id} style={st.tarjetaGrupo}>
                                            <div style={{ fontWeight: 700, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 6 }}><Users size={15} color={AZUL} /> {c.nombre}</div>
                                            <div style={{ fontSize: '0.76rem', color: '#95a5a6' }}>{c.alumnos?.length || 0} alumnos · por {mio ? 'ti' : c.compartidoPorNombre}</div>
                                            <div style={{ display: 'flex', gap: 6, marginTop: 'auto', flexWrap: 'wrap' }}>
                                                <button onClick={() => setViendo(c)} style={st.miniBtn}><Eye size={13} /> Ver</button>
                                                <button onClick={() => copiarAMisGrupos(c)} disabled={copiando === c.id} style={{ ...st.miniBtn, color: copiadoOk === c.id ? '#27ae60' : AZUL, borderColor: copiadoOk === c.id ? '#27ae60' : '#cdd6ea' }}>
                                                    {copiadoOk === c.id ? <><CheckCircle size={13} /> Copiado</> : copiando === c.id ? <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <><Copy size={13} /> Copiar</>}
                                                </button>
                                                {(mio || esCreador) && <button onClick={() => borrarCompartido(c)} disabled={borrando === c.id} style={{ ...st.miniBtn, color: '#e74c3c', borderColor: '#f3c9c4' }}><Trash2 size={13} /></button>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                </div>
            )}

            {tab === 'cursos' && <CursosPanel usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} />}
            {tab === 'profesores' && <ProfesoresPanel usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} />}
            {tab === 'calendario' && <PanelCalendarios usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} cursoInicial={cursoInicial} />}
            {tab === 'competiciones' && <CompeticionesComunidadPanel usuario={usuario} comunidad={comunidad} soloLectura={soloLectura} />}
            {/* Colección de recursos (juegos) públicos de los miembros + su Banco de recursos */}
            {tab === 'recursos' && (
                <>
                    {/* Fichas PDF y cabeceras de los miembros (solo miembros) */}
                    <Suspense fallback={<div style={st.vacioMini}>Cargando fichas…</div>}>
                        <RecursosPdfComunidad usuario={usuario} comunidad={comunidad} />
                    </Suspense>
                    <EscaparateMiembros comunidad={comunidad} soloSeccion="recursos" />
                </>
            )}
            {tab === 'equipos' && <GestionEquipos scope="comunidad" id={comunidad.id} esGestor={esCreador} />}
            {tab === 'mensajes' && <PanelMensajes usuario={usuario} comunidad={comunidad} />}
            {tab === 'miembros' && <PanelMiembros usuario={usuario} comunidad={comunidad} onCambio={onCambio} />}

            {modalCompartir && <ModalCompartirGrupo usuario={usuario} comunidad={comunidad} onClose={() => setModalCompartir(false)} onCompartido={() => setModalCompartir(false)} />}
            {viendo && <ModalVerGrupo compartido={viendo} onClose={() => setViendo(null)} />}
            {editarCom && <ModalCrearComunidad usuario={usuario} comunidad={comunidad} onClose={() => setEditarCom(false)} onCreada={() => { setEditarCom(false); onCambio?.(); }} />}
            <style>{spin}</style>
        </div>
    );
}

// ─── Vista de edición para miembros que entran por el enlace público ──────────
// Escucha la comunidad en vivo; si el usuario deja de ser miembro, llama a onNoMiembro.
export function DetalleComunidadMiembro({ usuario, comunidadId, tabInicial, cursoInicial = null, onBack, onNoMiembro, accionExtra }) {
    const [comunidad, setComunidad] = useState(null);
    const [error, setError]         = useState('');

    useEffect(() => onSnapshot(doc(db, 'comunidades', comunidadId),
        s => setComunidad(s.exists() ? { id: s.id, ...s.data() } : false),
        e => setError('No se pudo cargar la comunidad: ' + e.message)
    ), [comunidadId]);

    const esMiembro = comunidad && (comunidad.miembros || []).includes(usuario.uid);
    useEffect(() => { if (comunidad !== null && !esMiembro) onNoMiembro && onNoMiembro(); }, [comunidad, esMiembro]); // eslint-disable-line react-hooks/exhaustive-deps

    const salir = async () => {
        try { await updateDoc(doc(db, 'comunidades', comunidadId), { miembros: arrayRemove(usuario.uid) }); }
        catch (e) { setError('No se pudo salir: ' + e.message); }
    };

    if (error) return <div style={st.error}>{error}</div>;
    if (!esMiembro) return <div style={st.loader}><RefreshCw size={26} style={{ animation: 'spin 1s linear infinite' }} /><style>{spin}</style></div>;
    return <DetalleComunidad usuario={usuario} comunidad={comunidad} tabInicial={tabInicial} cursoInicial={cursoInicial} textoVolver="Todas las comunidades"
        accionExtra={accionExtra} onBack={onBack} onSalir={salir} onCambio={() => {}} />;
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function ComunidadesTab({ usuario }) {
    const [comunidades, setComunidades] = useState([]);
    const [cargando, setCargando]       = useState(true);
    const [busqueda, setBusqueda]       = useState('');
    const [modalCrear, setModalCrear]   = useState(false);
    const [abierta, setAbierta]         = useState(null);   // { id, publica }
    const [error, setError]             = useState('');

    const cargar = useCallback(async () => {
        setCargando(true); setError('');
        try {
            const snap = await getDocs(collection(db, 'comunidades'));
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));
            setComunidades(docs);
        } catch (e) { setError('No se pudieron cargar las comunidades: ' + e.message); }
        setCargando(false);
    }, []);

    useEffect(() => { cargar(); }, [cargar]);

    const esMiembro = (c) => (c.miembros || []).includes(usuario.uid);

    const salir = async (c) => {
        try {
            await updateDoc(doc(db, 'comunidades', c.id), { miembros: arrayRemove(usuario.uid) });
            setAbierta(null); cargar();
        } catch (e) { setError('No se pudo salir: ' + e.message); }
    };

    if (abierta) {
        const viva = comunidades.find(c => c.id === abierta.id);
        if (viva && esMiembro(viva)) {
            return <DetalleComunidad usuario={usuario} comunidad={viva} onBack={() => setAbierta(null)} onSalir={() => salir(viva)} onCambio={() => cargar()} />;
        }
        if (viva) {
            return <VistaPublicaComunidad usuario={usuario} comunidad={viva} onBack={() => setAbierta(null)} onCambio={() => cargar()} />;
        }
    }

    const filtro = norm(busqueda);
    const filtradas = comunidades.filter(c => !filtro || norm(c.nombre).includes(filtro) || norm(c.descripcion).includes(filtro));
    const mias  = filtradas.filter(esMiembro);
    const otras = filtradas.filter(c => !esMiembro(c));

    const Tarjeta = ({ c, mine }) => (
        <div style={st.card}>
            {c.imagenUrl && <img src={c.imagenUrl} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 10, marginBottom: 4 }} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={19} color={AZUL} />
                <div style={{ fontWeight: 700, color: '#2c3e50', flex: 1 }}>{c.nombre}</div>
                {mine ? <span style={st.chipMine}><CheckCircle size={12} /> Miembro</span> : <span style={st.chipPub}><Globe size={12} /> Pública</span>}
            </div>
            {c.descripcion && <p style={{ margin: 0, color: '#7f8c8d', fontSize: '0.83rem', minHeight: 18 }}>{c.descripcion}</p>}
            <div style={{ fontSize: '0.75rem', color: '#95a5a6' }}>{c.creadorNombre} · {c.miembros?.length || 1} miembros</div>
            <button onClick={() => setAbierta({ id: c.id })} style={{ ...(mine ? st.btnPrimary : st.btnSec), width: '100%', justifyContent: 'center', marginTop: 4, ...(mine ? {} : { color: AZUL, borderColor: '#cdd6ea' }) }}>
                {mine ? <><Eye size={15} /> Entrar</> : <><Search size={15} /> Ver</>}
            </button>
        </div>
    );

    return (
        <div style={{ maxWidth: 1600, margin: '0 auto', padding: '10px 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
                <h2 style={{ margin: 0, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 10 }}><Users size={28} color={AZUL} /> Comunidades</h2>
                <div style={{ flex: 1 }} />
                <div style={{ position: 'relative' }}>
                    <Search size={15} color="#95a5a6" style={{ position: 'absolute', left: 10, top: 10 }} />
                    <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar comunidad…" style={{ ...st.input, marginBottom: 0, paddingLeft: 32, width: 220 }} />
                </div>
                <button onClick={() => setModalCrear(true)} style={st.btnPrimary}><Plus size={16} /> Crear</button>
            </div>

            <div style={{ ...st.aviso, marginBottom: 18 }}>
                <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>Comparte <strong>grupos de alumnos</strong> (solo nombres) y mensajes con otros profesores. El contenido solo es visible para los <strong>miembros</strong>; para entrar hay que pedir acceso o ser invitado.</span>
            </div>

            {error && <div style={{ ...st.error, marginBottom: 12 }}>{error}</div>}

            {cargando ? <div style={st.loader}><RefreshCw size={26} style={{ animation: 'spin 1s linear infinite' }} /></div> : (
                <>
                    <h3 style={st.h3}>Mis comunidades</h3>
                    {mias.length === 0 ? <div style={st.vacioMini}>No perteneces a ninguna comunidad. Únete a una o crea la tuya.</div>
                        : <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', marginBottom: 24 }}>{mias.map(c => <Tarjeta key={c.id} c={c} mine />)}</div>}

                    <h3 style={st.h3}>Explorar comunidades</h3>
                    {otras.length === 0 ? <div style={st.vacioMini}>No hay más comunidades.</div>
                        : <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>{otras.map(c => <Tarjeta key={c.id} c={c} mine={false} />)}</div>}
                </>
            )}

            {modalCrear && <ModalCrearComunidad usuario={usuario} onClose={() => setModalCrear(false)} onCreada={() => { setModalCrear(false); cargar(); }} />}
            <style>{spin}</style>
        </div>
    );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const spin = `@keyframes spin{100%{transform:rotate(360deg)}}`;
const st = {
    overlay:    { position: 'fixed', inset: 0, zIndex: 4000, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
    panel:      { background: 'white', borderRadius: 20, width: '100%', padding: 28, boxShadow: '0 20px 50px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' },
    header:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    hTitle:     { fontWeight: 700, color: '#2c3e50', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 },
    closeBtn:   { background: 'none', border: 'none', cursor: 'pointer', color: '#95a5a6', padding: 4, flexShrink: 0 },
    label:      { fontSize: '0.78rem', fontWeight: 700, color: '#7f8c8d', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6, marginTop: 4 },
    input:      { padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e0e4f0', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: 12 },
    grupoBtn:   { display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 10, border: '1.5px solid #e0e4f0', background: 'white', cursor: 'pointer', fontSize: '0.9rem' },
    error:      { color: '#e74c3c', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4, background: '#fdecea', borderRadius: 8, padding: '8px 12px' },
    aviso:      { fontSize: '0.8rem', color: '#7f8c8d', background: '#f4f6f8', borderRadius: 10, padding: '10px 14px', marginBottom: 12, display: 'flex', gap: 8 },
    btnRow:     { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 },
    btnPrimary: { display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 9, border: 'none', background: AZUL, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.86rem' },
    btnSec:     { display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 9, border: '1.5px solid #e0e4f0', background: 'white', color: '#7f8c8d', fontWeight: 600, cursor: 'pointer', fontSize: '0.86rem' },
    backBtn:    { display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: AZUL, cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', marginBottom: 14, padding: 0 },
    miniBtn:    { display: 'flex', alignItems: 'center', gap: 4, padding: '5px 9px', borderRadius: 7, border: '1.5px solid #cdd6ea', background: 'white', color: '#555', cursor: 'pointer', fontSize: '0.76rem', fontWeight: 600 },
    tabBtn:     { padding: '9px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.9rem', marginBottom: -2 },
    chipMine:   { display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.68rem', background: '#e8f5e9', color: '#27ae60', padding: '2px 7px', borderRadius: 8, fontWeight: 700 },
    chipPub:    { display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.68rem', background: '#e8f0fe', color: AZUL, padding: '2px 7px', borderRadius: 8, fontWeight: 700 },
    chipPend:   { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', background: '#fff8e1', color: '#b8860b', padding: '7px 12px', borderRadius: 9, fontWeight: 600 },
    chipLink:   { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', background: '#e8f0fe', color: AZUL, padding: '6px 12px', borderRadius: 20, textDecoration: 'none', fontWeight: 600 },
    recCard:    { display: 'block', background: 'white', borderRadius: 10, padding: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', textDecoration: 'none' },
    card:       { background: 'white', borderRadius: 14, padding: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 8 },
    tarjetaGrupo:{ background: 'white', borderRadius: 12, padding: 14, boxShadow: '0 2px 6px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 8 },
    filaMiembro:{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderBottom: '1px solid #f0f0f0' },
    h3:         { color: '#2c3e50', fontSize: '1rem', margin: '4px 0 10px', display: 'flex', alignItems: 'center', gap: 6 },
    loader:     { textAlign: 'center', padding: 30, color: '#95a5a6' },
    vacio:      { textAlign: 'center', padding: 30, color: '#bdc3c7', fontSize: '0.9rem', background: 'white', borderRadius: 12 },
    vacioMini:  { color: '#bdc3c7', fontSize: '0.88rem', marginBottom: 16 },
    menuItemEv: { display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 12px', background: 'none', border: 'none', borderBottom: '1px solid #f3f3f3', cursor: 'pointer', fontSize: '0.82rem', color: '#2c3e50', textAlign: 'left' },
};
