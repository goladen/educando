import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, getDocs, getDoc, doc, setDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import {
    Users, ArrowLeft, ChevronLeft, Share2, Globe, ExternalLink,
    RefreshCw, GraduationCap, Calendar, Lock, LayoutGrid, FileText,
    UserPlus, Check, Clock, LogIn, Trophy, Pencil, Eye
} from 'lucide-react';
import { Calendario, EscaparateMiembros, HorarioView, FichaProfesor, gruposDe, DetalleComunidadMiembro } from './ComunidadesTab';
import { fondoUrl } from '../utils/fondos';
import { CompeticionResumenPublico } from './CompeticionPublica';

const AZUL = '#1565C0';

function useIsMobile() {
    const [m, setM] = useState(typeof window !== 'undefined' && window.innerWidth < 640);
    useEffect(() => {
        const on = () => setM(window.innerWidth < 640);
        window.addEventListener('resize', on);
        return () => window.removeEventListener('resize', on);
    }, []);
    return m;
}

// Compartir con Web Share API o copiar al portapapeles
async function compartir(titulo, url) {
    try { if (navigator.share) { await navigator.share({ title: titulo, url }); return; } } catch (_) { return; }
    try { await navigator.clipboard.writeText(url); alert('Enlace copiado:\n' + url); }
    catch { window.prompt('Copia el enlace:', url); }
}

function BtnCompartir({ titulo, url, full }) {
    return (
        <button onClick={() => compartir(titulo, url)} title="Compartir enlace"
            style={{ display: full ? 'flex' : 'inline-flex', width: full ? '100%' : undefined, justifyContent: 'center', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 8, border: '1.5px solid #cdd6ea', background: 'white', color: AZUL, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
            <Share2 size={14} /> Compartir
        </button>
    );
}

// Interpreta la URL → { comId, tab, cursoId, unirse }
function parsePath() {
    const parts = window.location.pathname.split('/').filter(Boolean);
    if (parts[0] === 'comunidad' && parts[1]) {
        const comId = parts[1];
        if (parts[2] === 'curso') return { comId, tab: 'calendarios', cursoId: parts[3] || null, unirse: false };
        if (parts[2] === 'unirse') return { comId, tab: 'calendarios', cursoId: null, unirse: true };
        const tab = ['recursos', 'paginas', 'calendarios', 'profesores', 'competiciones'].includes(parts[2]) ? parts[2] : 'calendarios';
        return { comId, tab, cursoId: null, unirse: false };
    }
    return { comId: null, tab: 'calendarios', cursoId: null, unirse: false };
}

// Si el login con Google acaba recargando la app (móvil / navegadores integrados),
// App.jsx lee esta marca y vuelve a la comunidad en vez de abrir el dashboard.
const CLAVE_VOLVER = 'pikt_volver_comunidad';
function marcarVolverAComunidad() {
    try { localStorage.setItem(CLAVE_VOLVER, JSON.stringify({ ruta: window.location.pathname, t: Date.now() })); } catch (_) {}
}
function limpiarVolverAComunidad() {
    try { localStorage.removeItem(CLAVE_VOLVER); } catch (_) {}
}

// ─── Sección: solicitar unirse (con login si hace falta) ──────────────────────
function SolicitarUnirse({ comunidad, destacado, onVistaEdicion }) {
    const [user, setUser]   = useState(auth.currentUser);
    const [estado, setEstado] = useState('idle'); // idle | enviando | enviada
    const [error, setError] = useState('');
    const [avisoEnviada, setAvisoEnviada] = useState(false);

    useEffect(() => auth.onAuthStateChanged(setUser), []);

    const yaMiembro = user && (comunidad.miembros || []).includes(user.uid);

    // Si ya hay una solicitud previa, mostrarlo
    useEffect(() => {
        if (!user || yaMiembro) return;
        getDoc(doc(db, 'comunidades', comunidad.id, 'solicitudes', user.uid))
            .then(s => { if (s.exists()) setEstado('enviada'); }).catch(() => {});
    }, [user, yaMiembro, comunidad.id]);

    const solicitar = async () => {
        setError(''); setEstado('enviando');
        let u = auth.currentUser;
        if (!u) {
            // Por si el login acaba recargando la app en otra ruta: App.jsx nos devuelve aquí
            marcarVolverAComunidad();
            try { const r = await signInWithPopup(auth, new GoogleAuthProvider()); u = r.user; }
            catch { setEstado('idle'); return; }
        }
        try {
            // Ya era miembro (p. ej. acaba de iniciar sesión): no se envía solicitud;
            // ComunidadesPublico pasa sola a la vista interna al detectar la sesión.
            const fresca = await getDoc(doc(db, 'comunidades', comunidad.id));
            if ((fresca.data()?.miembros || []).includes(u.uid)) { setEstado('idle'); return; }
            const ref = doc(db, 'comunidades', comunidad.id, 'solicitudes', u.uid);
            const previa = await getDoc(ref).catch(() => null);
            if (!previa?.exists()) {
                await setDoc(ref, {
                    uid: u.uid,
                    nombre: u.displayName || 'Profesor/a',
                    email: u.email || '',
                    fecha: serverTimestamp(),
                });
            }
            setEstado('enviada');
            setAvisoEnviada(true);
        } catch (e) { setError('No se pudo enviar: ' + e.message); setEstado('idle'); }
    };

    // Tras enviar la solicitud: aviso y, al cerrarlo, a la parte interna (panel de comunidades)
    const modalEnviada = avisoEnviada && (
        <div style={st.overlay}>
            <div style={st.modal}>
                <div style={{ fontWeight: 800, color: AZUL, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}><Clock size={20} /> Solicitud enviada</div>
                <p style={{ margin: 0, color: '#2c3e50', lineHeight: 1.5 }}>
                    Recuerda al admin de la comunidad <strong>{comunidad.nombre}</strong> que acepte tu solicitud para poder hacer uso de todas las herramientas de la comunidad.
                </p>
                <button onClick={() => { limpiarVolverAComunidad(); window.location.href = '/?panel=comunidades'; }} style={{ ...st.btnPrimary, justifyContent: 'center' }}>Entendido</button>
            </div>
        </div>
    );

    if (yaMiembro) return (
        <div style={{ ...st.joinBox, background: '#e8f5e9', borderColor: '#b6e2c1' }}>
            <Check size={18} color="#27ae60" /> <span style={{ color: '#1e8449', fontWeight: 600, flex: 1 }}>Ya eres miembro de esta comunidad.</span>
            {onVistaEdicion && <button onClick={onVistaEdicion} style={{ ...st.btnPrimary, background: '#27ae60' }}><Pencil size={14} /> Vista de edición</button>}
        </div>
    );

    if (estado === 'enviada') return (
        <div style={{ ...st.joinBox, background: '#fff8e1', borderColor: '#ffe082' }}>
            <Clock size={18} color="#b8860b" /> <span style={{ color: '#8a6d00', fontWeight: 600 }}>Solicitud enviada. El creador de la comunidad la revisará.</span>
            {modalEnviada}
        </div>
    );

    return (
        <div style={{ ...st.joinBox, background: destacado ? '#eaf1fb' : 'white', borderColor: destacado ? AZUL : '#e0e4f0', flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
            {destacado && <div style={{ fontWeight: 800, color: AZUL, display: 'flex', alignItems: 'center', gap: 6 }}><UserPlus size={18} /> Te han invitado a unirte a {comunidad.nombre}</div>}
            <div style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>
                {user ? 'Solicita acceso; el creador aprobará tu entrada.' : 'Inicia sesión con Google para darte de alta y solicitar acceso. El creador aprobará tu entrada.'}
            </div>
            <button onClick={solicitar} disabled={estado === 'enviando'}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px 18px', borderRadius: 10, border: 'none', background: AZUL, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.92rem' }}>
                {estado === 'enviando' ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Enviando…</>
                    : user ? <><UserPlus size={16} /> Solicitar unirme</>
                    : <><LogIn size={16} /> Entrar con Google y solicitar unirme</>}
            </button>
            {error && <div style={{ color: '#e74c3c', fontSize: '0.82rem' }}>{error}</div>}
        </div>
    );
}

// Pone primero los elementos que cumplen `cond`, manteniendo el orden del resto
const primeroSi = (lista, cond) => [...lista.filter(cond), ...lista.filter(p => !cond(p))];
const esJefeDpto = (p) => (p.cargos || []).some(c => /jef[ea]|jefatura/i.test(c) && /dep(artamento|to)/i.test(c));

const TABS = [
    { id: 'calendarios', label: 'Calendarios', icon: Calendar },
    { id: 'profesores',  label: 'Profesorado', icon: Users },
    { id: 'recursos',    label: 'Recursos',    icon: LayoutGrid },
    { id: 'paginas',     label: 'Páginas',     icon: FileText },
    { id: 'competiciones', label: 'Competiciones', icon: Trophy },
];

// ─── Vista de un centro/comunidad ─────────────────────────────────────────────
function CentroPublico({ comunidadId, tab, cursoFoco, unirse, onTab, onCurso, onVolver, onVistaEdicion, origin, isMobile }) {
    const [comunidad, setComunidad] = useState(null);
    const [cursos, setCursos]       = useState([]);
    const [profes, setProfes]       = useState([]);
    const [comps, setComps]         = useState([]);
    const [ordenProf, setOrdenProf] = useState('departamento');
    const [cargando, setCargando]   = useState(true);
    const [error, setError]         = useState('');

    useEffect(() => {
        (async () => {
            setCargando(true); setError('');
            try {
                const s = await getDoc(doc(db, 'comunidades', comunidadId));
                if (!s.exists()) { setError('Esta comunidad no existe.'); setCargando(false); return; }
                setComunidad({ id: s.id, ...s.data() });
                const cs = await getDocs(collection(db, 'comunidades', comunidadId, 'cursos'));
                const docs = cs.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => !c.oculto || (c.horario && !c.horarioOculto));
                docs.sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || (a.nombre || '').localeCompare(b.nombre || '', 'es'));
                setCursos(docs);
                try {
                    const ps = await getDocs(query(collection(db, 'comunidades', comunidadId, 'profesores'), where('publico', '==', true)));
                    const pd = ps.docs.map(d => ({ id: d.id, ...d.data() }));
                    pd.sort((a, b) => (a.apellidos || '').localeCompare(b.apellidos || '', 'es'));
                    setProfes(pd);
                } catch (_) {}
                // Competiciones abiertas de la comunidad (clasificaciones por alias)
                try {
                    const cps = await getDocs(query(collection(db, 'competiciones'), where('comunidadId', '==', comunidadId)));
                    const cd = cps.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.abierta !== false);
                    cd.sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));
                    setComps(cd);
                } catch (_) {}
            } catch (e) { setError('No se pudo cargar: ' + e.message); }
            setCargando(false);
        })();
    }, [comunidadId]);

    if (cargando) return <div style={st.loader}><RefreshCw size={26} style={{ animation: 'spin 1s linear infinite' }} /></div>;
    if (error) return <div style={{ padding: 20 }}><button onClick={onVolver} style={st.backBtn}><ChevronLeft size={16} /> Comunidades</button><div style={st.aviso}>{error}</div></div>;

    const cursosMostrar = cursoFoco ? cursos.filter(c => c.id === cursoFoco) : cursos;

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile ? '0 2px 40px' : '0 4px 40px' }}>
            <button onClick={onVolver} style={st.backBtn}><ChevronLeft size={16} /> Todas las comunidades</button>

            {/* Cabecera del centro */}
            <div style={{ background: 'white', borderRadius: 16, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', marginBottom: 16 }}>
                {comunidad.imagenUrl && <img src={comunidad.imagenUrl} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: isMobile ? 110 : 160, objectFit: 'cover' }} />}
                <div style={{ padding: isMobile ? '14px 14px' : '18px 22px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <Users size={24} color={AZUL} />
                        <h1 style={{ margin: 0, fontSize: isMobile ? '1.2rem' : '1.5rem', color: '#2c3e50', flex: 1, minWidth: 120 }}>{comunidad.nombre}</h1>
                        <BtnCompartir titulo={comunidad.nombre} url={`${origin}/comunidad/${comunidad.id}`} />
                    </div>
                    {comunidad.descripcion && <p style={{ margin: '8px 0 0', color: '#7f8c8d' }}>{comunidad.descripcion}</p>}
                    <div style={{ marginTop: 10, fontSize: '0.8rem', color: '#95a5a6', display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span>{comunidad.creadorNombre}</span>
                        {comunidad.webUrl && <a href={comunidad.webUrl} target="_blank" rel="noreferrer" style={{ color: AZUL, display: 'flex', alignItems: 'center', gap: 3 }}><ExternalLink size={12} /> Web del centro</a>}
                    </div>
                </div>
            </div>

            {/* Solicitar unirse (enlace de invitación) */}
            <div style={{ marginBottom: 16 }}>
                <SolicitarUnirse comunidad={comunidad} destacado={unirse} onVistaEdicion={onVistaEdicion} />
            </div>

            {/* Menú de pestañas */}
            <div style={{ display: 'flex', gap: 2, marginBottom: 18, borderBottom: '2px solid #dfe6f2' }}>
                {TABS.map(t => {
                    const Ico = t.icon;
                    const activo = tab === t.id;
                    return (
                        <button key={t.id} onClick={() => onTab(t.id)}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flex: 1, padding: isMobile ? '9px 4px' : '10px 18px', border: 'none', background: 'none', cursor: 'pointer', fontSize: isMobile ? '0.82rem' : '0.92rem', marginBottom: -2, color: activo ? AZUL : '#7f8c8d', borderBottom: activo ? `3px solid ${AZUL}` : '3px solid transparent', fontWeight: activo ? 700 : 500, whiteSpace: 'nowrap' }}>
                            <Ico size={15} /> {t.label}
                        </button>
                    );
                })}
            </div>

            {/* Contenido según pestaña */}
            {(tab === 'recursos' || tab === 'paginas') && (
                <EscaparateMiembros comunidad={comunidad} soloSeccion={tab} />
            )}

            {tab === 'profesores' && (
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                        <h2 style={{ ...st.h2, margin: 0 }}><Users size={20} /> Profesorado</h2>
                        {profes.length > 0 && (
                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#7f8c8d' }}>
                                <span>Ordenar por:</span>
                                {[['departamento', 'Departamento'], ['grupo', 'Grupo']].map(([v, l]) => (
                                    <button key={v} onClick={() => setOrdenProf(v)}
                                        style={{ padding: '5px 12px', borderRadius: 20, border: `1.5px solid ${ordenProf === v ? AZUL : '#dfe6f2'}`, background: ordenProf === v ? AZUL : 'white', color: ordenProf === v ? 'white' : '#7f8c8d', cursor: 'pointer', fontWeight: ordenProf === v ? 700 : 500, fontSize: '0.82rem' }}>
                                        {l}
                                    </button>
                                ))}
                            </div>
                        )}
                        <div style={{ marginLeft: profes.length > 0 ? 0 : 'auto' }}>
                            <BtnCompartir titulo={`Profesorado de ${comunidad.nombre}`} url={`${origin}/comunidad/${comunidad.id}/profesores`} />
                        </div>
                    </div>
                    {profes.length === 0 ? <div style={st.vacio}>Este centro no ha publicado el profesorado.</div> : (() => {
                        const gridCols = `repeat(auto-fill, minmax(${isMobile ? 200 : 240}px, 1fr))`;
                        let grupos;
                        if (ordenProf === 'grupo') {
                            // Grupos ordenados: primero los cursos publicados, luego otros que aparezcan en los profes
                            const orden = cursos.map(c => c.nombre).filter(Boolean);
                            const setGrupos = new Set(orden);
                            profes.forEach(p => {
                                gruposDe(p).forEach(g => setGrupos.add(g));
                                if (p.grupoTutor) setGrupos.add(p.grupoTutor);
                            });
                            const nombres = [...orden, ...[...setGrupos].filter(g => !orden.includes(g)).sort((a, b) => a.localeCompare(b, 'es'))];
                            grupos = nombres.map(nombre => ({
                                titulo: nombre,
                                // El tutor/a del grupo, primero
                                lista: primeroSi(profes.filter(p => gruposDe(p).includes(nombre) || p.grupoTutor === nombre), p => p.grupoTutor === nombre),
                            })).filter(g => g.lista.length > 0);
                            const sinGrupo = profes.filter(p => gruposDe(p).length === 0 && !p.grupoTutor);
                            if (sinGrupo.length) grupos.push({ titulo: 'Sin grupo asignado', lista: sinGrupo });
                        } else {
                            const mapa = {};
                            profes.forEach(p => {
                                const d = (p.departamento || '').trim() || 'Sin departamento';
                                (mapa[d] = mapa[d] || []).push(p);
                            });
                            grupos = Object.keys(mapa).sort((a, b) => {
                                if (a === 'Sin departamento') return 1;
                                if (b === 'Sin departamento') return -1;
                                return a.localeCompare(b, 'es');
                            }).map(d => ({ titulo: d, lista: primeroSi(mapa[d], esJefeDpto) })); // jefe/a de dpto., primero
                        }
                        return grupos.map(g => (
                            <div key={g.titulo} style={{ marginBottom: 22 }}>
                                <h3 style={{ margin: '0 0 10px', fontSize: '1rem', color: AZUL, borderBottom: '2px solid #eef2f9', paddingBottom: 6 }}>{g.titulo} <span style={{ color: '#b0bac9', fontWeight: 500, fontSize: '0.85rem' }}>({g.lista.length})</span></h3>
                                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: gridCols }}>
                                    {g.lista.map(p => <FichaProfesor key={p.id} p={p} />)}
                                </div>
                            </div>
                        ));
                    })()}
                </div>
            )}

            {tab === 'competiciones' && (
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                        <h2 style={{ ...st.h2, margin: 0 }}><Trophy size={20} color="#f39c12" /> Competiciones abiertas</h2>
                        <div style={{ marginLeft: 'auto' }}>
                            <BtnCompartir titulo={`Competiciones de ${comunidad.nombre}`} url={`${origin}/comunidad/${comunidad.id}/competiciones`} />
                        </div>
                    </div>
                    {comps.length === 0
                        ? <div style={st.vacio}>Ahora mismo no hay ninguna competición abierta en este centro.</div>
                        : comps.map(c => <CompeticionResumenPublico key={c.id} comp={c} />)}
                </div>
            )}

            {tab === 'calendarios' && (
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                        <h2 style={{ ...st.h2, margin: 0 }}><Calendar size={20} /> Calendarios</h2>
                        {cursos.length > 0 && (
                            <select value={cursoFoco || 'todos'}
                                onChange={e => e.target.value === 'todos' ? onTab('calendarios') : onCurso(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: 9, border: '1.5px solid #cdd6ea', fontSize: '0.88rem', background: 'white', color: '#2c3e50', cursor: 'pointer', fontWeight: 600 }}>
                                <option value="todos">Todos los grupos</option>
                                {cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                            </select>
                        )}
                        <div style={{ marginLeft: 'auto' }}>
                            <BtnCompartir titulo={cursoFoco ? `Calendario de ${cursos.find(c => c.id === cursoFoco)?.nombre || ''}` : `Calendarios de ${comunidad.nombre}`} url={cursoFoco ? `${origin}/comunidad/${comunidad.id}/curso/${cursoFoco}` : `${origin}/comunidad/${comunidad.id}/calendarios`} />
                        </div>
                    </div>

                    {cursosMostrar.length === 0 ? (
                        <div style={st.vacio}>Este centro todavía no tiene grupos con calendario.</div>
                    ) : cursosMostrar.map(c => (
                        <div key={c.id} style={{ background: 'white', borderRadius: 14, padding: isMobile ? 8 : 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                                <GraduationCap size={20} color={AZUL} />
                                <h3 style={{ margin: 0, color: '#2c3e50', flex: 1, cursor: 'pointer' }} onClick={() => onCurso(c.id)}>{c.nombre}</h3>
                                <BtnCompartir titulo={`Calendario de ${c.nombre}`} url={`${origin}/comunidad/${comunidad.id}/curso/${c.id}`} />
                            </div>
                            {!c.oculto && <Calendario usuario={{}} comunidad={comunidad} cursoId={c.id} cursoNombre={c.nombre} puedeEditar={false} sinFinde={!!c.sinFinde} acento={c.color} fondo={fondoUrl(c.fondoCalendario)} />}
                            {c.horario && !c.horarioOculto && (
                                <div style={{ marginTop: c.oculto ? 0 : 14 }}>
                                    <h4 style={{ margin: '0 0 8px', color: '#2c3e50', fontSize: '0.92rem' }}>🕐 Horario</h4>
                                    <HorarioView horario={c.horario} fondo={fondoUrl(c.fondoHorario)} />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div style={{ ...st.aviso, margin: '18px 0 0' }}>
                <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                Los listados de alumnos, planos y mensajes solo son visibles para los profesores miembros de la comunidad.
            </div>
            <style>{spin}</style>
        </div>
    );
}

// ─── Lista de comunidades ─────────────────────────────────────────────────────
function ListaComunidades({ onAbrir, origin, isMobile }) {
    const [comunidades, setComunidades] = useState([]);
    const [cargando, setCargando]       = useState(true);

    useEffect(() => {
        getDocs(collection(db, 'comunidades'))
            .then(snap => {
                const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                docs.sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));
                setComunidades(docs);
            })
            .catch(() => {})
            .finally(() => setCargando(false));
    }, []);

    if (cargando) return <div style={st.loader}><RefreshCw size={26} style={{ animation: 'spin 1s linear infinite' }} /></div>;

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 4px 40px' }}>
            <div style={{ ...st.aviso, marginBottom: 20 }}>
                <Users size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                Comunidades de centros educativos. Puedes ver sus recursos, páginas y calendarios de grupos sin registrarte.
            </div>
            {comunidades.length === 0 ? <div style={st.vacio}>Todavía no hay comunidades públicas.</div> : (
                <div style={{ display: 'grid', gap: isMobile ? 10 : 14, gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? 150 : 240}px, 1fr))` }}>
                    {comunidades.map(c => (
                        <div key={c.id} style={{ background: 'white', borderRadius: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            {c.imagenUrl && <img src={c.imagenUrl} alt="" onError={e => { e.currentTarget.style.display = 'none'; }} style={{ width: '100%', height: 90, objectFit: 'cover' }} />}
                            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Users size={18} color={AZUL} />
                                    <div style={{ fontWeight: 700, color: '#2c3e50', flex: 1 }}>{c.nombre}</div>
                                </div>
                                {c.descripcion && <p style={{ margin: 0, color: '#7f8c8d', fontSize: '0.82rem', minHeight: 18 }}>{c.descripcion}</p>}
                                <div style={{ display: 'flex', gap: 6, marginTop: 'auto', flexDirection: isMobile ? 'column' : 'row' }}>
                                    <button onClick={() => onAbrir(c.id)} style={{ ...st.btnPrimary, ...(isMobile ? { width: '100%' } : { flex: 1 }), justifyContent: 'center' }}>Ver centro</button>
                                    <BtnCompartir titulo={c.nombre} url={`${origin}/comunidad/${c.id}`} full={isMobile} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <style>{spin}</style>
        </div>
    );
}

// Pestaña pública → pestaña equivalente de la vista de edición (DetalleComunidad)
const TAB_EDICION = { calendarios: 'calendario', profesores: 'profesores', competiciones: 'competiciones' };

// ─── Componente público principal ─────────────────────────────────────────────
export default function ComunidadesPublico({ onExit }) {
    const origin = window.location.origin;
    const isMobile = useIsMobile();
    const [estado, setEstado] = useState(parsePath); // { comId, tab, cursoId }
    const [user, setUser]     = useState(undefined); // undefined = comprobando sesión
    const [forzarPublica, setForzarPublica] = useState({}); // { [comId]: true } → vista pública aunque sea miembro

    useEffect(() => {
        // En navegadores integrados (WhatsApp, Instagram…) o con IndexedDB bloqueado, Firebase Auth
        // puede no responder nunca: tras 3 s se sigue como visitante (la vista pública no necesita sesión).
        const t = setTimeout(() => setUser(u => (u === undefined ? null : u)), 3000);
        const off = auth.onAuthStateChanged(u => {
            clearTimeout(t);
            setUser(u || null);
            if (u) limpiarVolverAComunidad(); // ya estamos de vuelta en la comunidad con sesión
        });
        return () => { clearTimeout(t); off(); };
    }, []);
    const verPublica = (id, si) => setForzarPublica(f => ({ ...f, [id]: si }));

    // ¿El usuario es miembro de la comunidad abierta? (en vivo). Se guarda junto a su comId para que,
    // al iniciar sesión desde la vista pública, esta siga montada hasta saberlo (no se pierde el aviso).
    const [miembro, setMiembro] = useState(null); // { comId, val }
    useEffect(() => {
        const comId = estado.comId;
        if (!comId || user === undefined) return;
        if (!user) { setMiembro({ comId, val: false }); return; }
        // Si la comprobación tarda demasiado, se muestra la vista pública; si luego resulta ser miembro, cambia sola
        const t = setTimeout(() => setMiembro(m => (m?.comId === comId ? m : { comId, val: false })), 4000);
        const off = onSnapshot(doc(db, 'comunidades', comId),
            s => { clearTimeout(t); setMiembro({ comId, val: (s.data()?.miembros || []).includes(user.uid) }); },
            () => { clearTimeout(t); setMiembro({ comId, val: false }); });
        return () => { clearTimeout(t); off(); };
        // OJO: user?.uid vale undefined tanto «comprobando» (undefined) como «sin sesión» (null);
        // sin distinguirlos el efecto no se repetía y la vista pública se quedaba cargando sin cuenta.
    }, [estado.comId, user === undefined ? '…' : (user?.uid || 'anonimo')]); // eslint-disable-line react-hooks/exhaustive-deps
    const esMiembro = miembro?.comId === estado.comId ? miembro.val : null; // null = comprobando

    // Sincroniza con navegación atrás/adelante del navegador
    useEffect(() => {
        const onPop = () => setEstado(parsePath());
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);

    const abrir       = (id) => { setEstado({ comId: id, tab: 'calendarios', cursoId: null }); window.history.pushState({}, '', `/comunidad/${id}`); };
    const cambiarTab  = (t)  => { setEstado(e => ({ ...e, tab: t, cursoId: null })); window.history.pushState({}, '', `/comunidad/${estado.comId}/${t}`); };
    const verCurso    = (cid)=> { setEstado(e => ({ ...e, tab: 'calendarios', cursoId: cid })); window.history.pushState({}, '', `/comunidad/${estado.comId}/curso/${cid}`); };
    const volverLista = ()   => { setEstado({ comId: null, tab: 'calendarios', cursoId: null }); window.history.pushState({}, '', '/comunidades'); };

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg,#eaf1fb,#f5f8fc)', paddingTop: 60 }}>
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 52, background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', zIndex: 100 }}>
                <button onClick={() => onExit()} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', color: AZUL, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
                    <ArrowLeft size={18} /> Inicio
                </button>
                <div style={{ fontWeight: 800, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: 8 }}><Users size={20} color={AZUL} /> Comunidades</div>
            </div>
            <div style={{ padding: isMobile ? '12px 6px' : '16px 12px' }}>
                {estado.comId && esMiembro === null
                    ? <div style={st.loader}><RefreshCw size={26} style={{ animation: 'spin 1s linear infinite' }} /><style>{spin}</style></div>
                    : estado.comId && user && esMiembro && !forzarPublica[estado.comId]
                    ? <div style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile ? '0 2px 40px' : '0 4px 40px' }}>
                        <DetalleComunidadMiembro key={estado.comId} usuario={user} comunidadId={estado.comId}
                            tabInicial={TAB_EDICION[estado.cursoId ? 'calendarios' : estado.tab] || 'cursos'}
                            cursoInicial={estado.cursoId}
                            onBack={volverLista}
                            accionExtra={<button onClick={() => verPublica(estado.comId, true)} style={{ ...st.btnSec, marginBottom: 14 }}><Eye size={14} /> Ver vista pública</button>} />
                      </div>
                    : estado.comId
                    ? <CentroPublico onVistaEdicion={user ? () => verPublica(estado.comId, false) : null} comunidadId={estado.comId} tab={estado.tab} cursoFoco={estado.cursoId} unirse={estado.unirse} onTab={cambiarTab} onCurso={verCurso} onVolver={volverLista} origin={origin} isMobile={isMobile} />
                    : <ListaComunidades onAbrir={abrir} origin={origin} isMobile={isMobile} />}
            </div>
        </div>
    );
}

const spin = `@keyframes spin{100%{transform:rotate(360deg)}}`;
const st = {
    loader:     { textAlign: 'center', padding: 50, color: '#95a5a6' },
    aviso:      { fontSize: '0.85rem', color: '#7f8c8d', background: '#eef4fb', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 8 },
    vacio:      { textAlign: 'center', padding: 30, color: '#bdc3c7', fontSize: '0.9rem', background: 'white', borderRadius: 12, marginBottom: 16 },
    backBtn:    { display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: AZUL, cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', margin: '4px 0 14px', padding: 0 },
    overlay:    { position: 'fixed', inset: 0, zIndex: 4000, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
    modal:      { background: 'white', borderRadius: 18, padding: 24, maxWidth: 420, width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: 14 },
    btnSec:     { display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 9, border: '1.5px solid #cdd6ea', background: 'white', color: AZUL, fontWeight: 600, cursor: 'pointer', fontSize: '0.82rem' },
    btnPrimary: { display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 9, border: 'none', background: AZUL, color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' },
    h2:         { color: '#2c3e50', fontSize: '1.15rem', margin: '10px 0 12px', display: 'flex', alignItems: 'center', gap: 8 },
    joinBox:    { display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: 12, border: '1.5px solid #e0e4f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
};
