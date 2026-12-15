// «El juego de nuestras vidas» — panel del creador (/nuestravida). Requiere
// iniciar sesión con Google: el juego y las fichas de los amigos son suyos.
import { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { collection, doc, setDoc, updateDoc, deleteDoc, getDocs, onSnapshot, query, where, serverTimestamp, Timestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { COLECCION, CAMPOS, MESES, generarIdJuego, nombrePais, contarDatos } from './datos';
import { E } from './estilos';
import { CATEGORIAS, generarPreguntas, preguntasCultura } from './generador';

const Partida = lazy(() => import('./Partida.jsx'));

const enlaceDe = (id) => `${window.location.origin}/nuestravida/${id}`;

function textoValor(campo, v) {
    if (v === undefined || v === null || v === '') return '';
    if (campo.tipo === 'cumple') { const [d, m] = String(v).split('-'); return `${Number(d)} de ${MESES[Number(m) - 1] || '?'}`; }
    if (campo.tipo === 'paises') return (v || []).map(nombrePais).join(', ');
    return String(v);
}

function FichaAmigo({ ficha, juegoId, esFotoMeta, onFotoMeta }) {
    const [abierta, setAbierta] = useState(false);
    const ref = doc(db, COLECCION, juegoId, 'fichas', ficha.id);
    const estado = ficha.estado || 'pendiente';
    const colorEstado = estado === 'aceptada' ? '#15803d' : estado === 'rechazada' ? '#b91c1c' : '#b45309';
    return (
        <div style={{ border: '1px solid #ead9c6', borderRadius: 14, padding: 12, marginTop: 10, background: estado === 'rechazada' ? '#fdf2f2' : '#fffaf4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ width: 54, height: 54, borderRadius: '50%', overflow: 'hidden', background: '#f3e8dc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
                    {ficha.fotoUrl ? <img src={ficha.fotoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🙂'}
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{ficha.nombre}</div>
                    <div style={{ fontSize: 13, color: '#7a6250' }}>
                        {contarDatos(ficha.datos)} datos · {(ficha.anecdotas || []).length} anécdotas · <b style={{ color: colorEstado }}>{estado}</b>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button style={E.botonSec} onClick={() => setAbierta(a => !a)}>{abierta ? 'Ocultar' : 'Ver'}</button>
                    {estado !== 'aceptada' && <button style={{ ...E.botonSec, borderColor: '#16a34a', color: '#15803d' }} onClick={() => updateDoc(ref, { estado: 'aceptada' })}>✓ Aceptar</button>}
                    {estado !== 'rechazada' && <button style={E.botonPeligro} onClick={() => updateDoc(ref, { estado: 'rechazada' })}>✕ Rechazar</button>}
                </div>
            </div>
            {abierta && (
                <div style={{ marginTop: 12, fontSize: 14 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                            {CAMPOS.filter(c => textoValor(c, ficha.datos?.[c.id])).map(c => (
                                <tr key={c.id} style={{ borderTop: '1px solid #f0e2d3' }}>
                                    <td style={{ padding: '5px 8px 5px 0', color: '#7a6250', width: '45%' }}>{c.emoji} {c.label}</td>
                                    <td style={{ padding: '5px 0', fontWeight: 600 }}>{textoValor(c, ficha.datos[c.id])}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {(ficha.anecdotas || []).length > 0 && (
                        <div style={{ marginTop: 10 }}>
                            <b>😂 Anécdotas</b>
                            <ol style={{ margin: '6px 0 0', paddingLeft: 22 }}>
                                {ficha.anecdotas.map((a, i) => (
                                    <li key={i} style={{ marginBottom: 6 }}>
                                        {a.pregunta} <span style={{ color: '#15803d', fontWeight: 700 }}>→ {a.respuesta}</span>
                                        {a.falsas?.length > 0 && <span style={{ color: '#9a8070' }}> (falsas: {a.falsas.join(' · ')})</span>}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}
                    {ficha.fotoGrupoUrl && (
                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                            <img src={ficha.fotoGrupoUrl} alt="Foto de grupo" style={{ width: 180, borderRadius: 10 }} />
                            {esFotoMeta
                                ? <span style={{ color: '#15803d', fontWeight: 700 }}>⭐ Es la foto de la meta</span>
                                : <button style={E.botonSec} onClick={() => onFotoMeta(ficha.fotoGrupoUrl)}>⭐ Usar en la meta del tablero</button>}
                        </div>
                    )}
                    <div style={{ marginTop: 12, textAlign: 'right' }}>
                        <button style={E.enlace} onClick={() => { if (window.confirm(`¿Borrar la ficha de ${ficha.nombre}? No se puede deshacer.`)) deleteDoc(ref); }}>Borrar ficha</button>
                    </div>
                </div>
            )}
        </div>
    );
}

function VistaJuego({ juego, usuario, onVolver }) {
    const [fichas, setFichas] = useState(null);
    const [copiado, setCopiado] = useState(false);
    const [verQr, setVerQr] = useState(false);
    const [borrando, setBorrando] = useState(false);
    const [jugando, setJugando] = useState(false);
    const [verPreguntas, setVerPreguntas] = useState(false);
    const enlace = enlaceDe(juego.id);
    const ref = doc(db, COLECCION, juego.id);

    useEffect(() => onSnapshot(collection(db, COLECCION, juego.id, 'fichas'),
        s => setFichas(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))),
        () => setFichas([])), [juego.id]);

    const copiar = async () => {
        try { await navigator.clipboard.writeText(enlace); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* sin portapapeles */ }
    };
    const compartir = () => {
        const texto = `¡Estoy preparando «${juego.titulo}», un juego de preguntas sobre nosotros! Rellena tu ficha aquí:`;
        if (navigator.share) navigator.share({ title: juego.titulo, text: texto, url: enlace }).catch(() => {});
        else window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${enlace}`)}`, '_blank', 'noopener');
    };

    const borrarJuego = async () => {
        if (!window.confirm(`¿Borrar «${juego.titulo}» con todas las fichas y fotos? No se puede deshacer.`)) return;
        setBorrando(true);
        try {
            const idToken = await usuario.getIdToken();
            const r = await fetch('/api/cloudinary', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` }, body: JSON.stringify({ accion: 'borrarNuestraVida', juegoId: juego.id }) });
            if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.error || `Error ${r.status} al borrar las fotos.`); }
            const s = await getDocs(collection(db, COLECCION, juego.id, 'fichas'));
            await Promise.all(s.docs.map(d => deleteDoc(d.ref)));
            await deleteDoc(ref);
            onVolver();
        } catch (e) {
            window.alert(e.message || 'No se pudo borrar el juego.');
            setBorrando(false);
        }
    };

    const aceptadas = useMemo(() => (fichas || []).filter(f => f.estado === 'aceptada'), [fichas]);
    const preguntas = useMemo(() => generarPreguntas(aceptadas), [aceptadas]);
    const porCat = useMemo(() => {
        const r = Object.fromEntries(CATEGORIAS.map(c => [c.id, 0]));
        preguntas.forEach(q => { r[q.cat] += 1; });
        r.cultura = preguntasCultura().length;
        return r;
    }, [preguntas]);
    const pendientes = (fichas || []).filter(f => (f.estado || 'pendiente') === 'pendiente');
    const aceptarTodas = () => pendientes.forEach(f => updateDoc(doc(db, COLECCION, juego.id, 'fichas', f.id), { estado: 'aceptada' }));

    if (jugando) return (
        <div style={{ margin: '-20px -12px -60px' }}>
            <Suspense fallback={<div style={E.caja}>Preparando el tablero…</div>}>
                <Partida juego={juego} fichas={aceptadas} onSalir={() => setJugando(false)} />
            </Suspense>
        </div>
    );

    // Objetivo orientativo: ~25 preguntas por jugador hacen una partida normal
    const objetivo = Math.max(60, aceptadas.length * 25);
    const pct = Math.min(100, Math.round((preguntas.length / objetivo) * 100));

    return (
        <>
            <div style={E.caja}>
                <button style={E.enlace} onClick={onVolver}>← Mis juegos</button>
                <h1 style={E.h1}>📖 {juego.titulo}</h1>
                <div style={{ fontSize: 14, color: '#7a6250' }}>
                    {juego.abierto ? '🟢 Abierto: tus amigos pueden enviar su ficha' : '🔴 Cerrado: no admite más fichas'}
                </div>

                <label style={{ ...E.label, marginTop: 16 }}>Enlace para tus amigos</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input readOnly value={enlace} onFocus={e => e.target.select()} style={{ ...E.input, flex: 1, minWidth: 220 }} />
                    <button style={E.botonSec} onClick={copiar}>{copiado ? '✓ Copiado' : '📋 Copiar'}</button>
                    <button style={E.botonSec} onClick={compartir}>📤 Compartir</button>
                    <button style={E.botonSec} onClick={() => setVerQr(v => !v)}>📱 QR</button>
                </div>
                {verQr && (
                    <div style={{ textAlign: 'center', marginTop: 12 }}>
                        <img alt="QR del enlace" width={220} height={220} src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(enlace)}`} />
                    </div>
                )}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                    <a href={enlace} target="_blank" rel="noopener noreferrer" style={{ ...E.botonSec, textDecoration: 'none' }}>✍️ Rellenar mi ficha</a>
                    <button style={E.botonSec} onClick={() => updateDoc(ref, { abierto: !juego.abierto })}>{juego.abierto ? '🔒 Cerrar respuestas' : '🔓 Volver a abrir'}</button>
                </div>
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>🎲 Preguntas y partida</h2>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#5b3a1e' }}>
                    {aceptadas.length < 2
                        ? 'Acepta al menos 2 fichas para poder jugar'
                        : `${aceptadas.length} amigos aceptados: ya tienes ${preguntas.length} preguntas sobre el grupo`}
                </div>
                <div style={{ height: 14, background: '#f3e8dc', borderRadius: 999, overflow: 'hidden', margin: '10px 0 6px' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: pct >= 100 ? '#16a34a' : '#d9622b', transition: 'width .4s' }} />
                </div>
                <p style={E.nota}>{pct >= 100 ? '¡De sobra para una partida larga!' : 'Cuantas más fichas y anécdotas, más variedad. Si una categoría se queda sin preguntas, sale una de cultura general.'}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {CATEGORIAS.map(c => (
                        <span key={c.id} style={{ fontSize: 13, color: '#fff', background: c.color, borderRadius: 999, padding: '3px 11px', opacity: porCat[c.id] ? 1 : 0.4 }}>
                            {c.emoji} {c.nombre}: <b>{porCat[c.id]}</b>
                        </span>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                    <button style={{ ...E.boton, opacity: aceptadas.length >= 2 ? 1 : 0.5 }} disabled={aceptadas.length < 2} onClick={() => setJugando(true)}>🎲 Jugar en el tablero</button>
                    {preguntas.length > 0 && <button style={E.botonSec} onClick={() => setVerPreguntas(v => !v)}>{verPreguntas ? 'Ocultar preguntas' : '👀 Ver las preguntas'}</button>}
                    <button style={{ ...E.botonSec, opacity: 0.5, cursor: 'not-allowed' }} disabled>🖨️ Imprimir (pronto)</button>
                </div>
                {verPreguntas && (
                    <div style={{ marginTop: 14, maxHeight: 420, overflowY: 'auto', border: '1px solid #ead9c6', borderRadius: 12, padding: '4px 12px' }}>
                        <p style={E.nota}>Muestra de cómo salen (las opciones falsas cambian en cada partida). Si algo está mal, corrige o rechaza la ficha de esa persona.</p>
                        {CATEGORIAS.filter(c => c.id !== 'cultura' && porCat[c.id]).map(c => (
                            <div key={c.id} style={{ marginTop: 10 }}>
                                <b style={{ color: c.color }}>{c.emoji} {c.nombre}</b>
                                <ol style={{ margin: '4px 0 0', paddingLeft: 22, fontSize: 14 }}>
                                    {preguntas.filter(q => q.cat === c.id).map(q => (
                                        <li key={q.id} style={{ marginBottom: 4 }}>
                                            {q.texto} <span style={{ color: '#15803d', fontWeight: 700 }}>→ {q.opciones[q.correcta].texto}</span>
                                            <span style={{ color: '#9a8070' }}> · {q.opciones.filter((_, i) => i !== q.correcta).map(o => o.texto).join(' · ')}</span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={E.caja}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <h2 style={{ ...E.h2, margin: 0 }}>👥 Fichas recibidas {fichas ? `(${fichas.length})` : ''}</h2>
                    {pendientes.length > 1 && <button style={{ ...E.botonSec, borderColor: '#16a34a', color: '#15803d' }} onClick={aceptarTodas}>✓ Aceptar las {pendientes.length} pendientes</button>}
                </div>
                <p style={E.nota}>{aceptadas.length} aceptadas. Solo las fichas aceptadas entrarán en la partida.</p>
                {fichas === null && <p>Cargando…</p>}
                {fichas?.length === 0 && <p style={{ color: '#7a6250' }}>Todavía no ha llegado ninguna. Manda el enlace al grupo (y rellena también la tuya).</p>}
                {(fichas || []).map(f => (
                    <FichaAmigo key={f.id} ficha={f} juegoId={juego.id}
                        esFotoMeta={!!f.fotoGrupoUrl && f.fotoGrupoUrl === juego.fotoGrupoUrl}
                        onFotoMeta={url => updateDoc(ref, { fotoGrupoUrl: url })} />
                ))}
            </div>

            <div style={{ ...E.caja, textAlign: 'right' }}>
                <button style={E.botonPeligro} onClick={borrarJuego} disabled={borrando}>{borrando ? 'Borrando…' : '🗑️ Borrar el juego, las fichas y las fotos'}</button>
            </div>
        </>
    );
}

export default function PanelCreador() {
    const [usuario, setUsuario] = useState(undefined);
    const [juegos, setJuegos] = useState(null);
    const [selId, setSelId] = useState(null);
    const [titulo, setTitulo] = useState('');
    const [miNombre, setMiNombre] = useState('');
    const [creando, setCreando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => onAuthStateChanged(auth, u => setUsuario(u || null)), []);

    useEffect(() => {
        if (!usuario) { setJuegos(null); return undefined; }
        return onSnapshot(query(collection(db, COLECCION), where('ownerUid', '==', usuario.uid)),
            s => setJuegos(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))),
            () => setJuegos([]));
    }, [usuario]);

    useEffect(() => { if (usuario?.displayName && !miNombre) setMiNombre(usuario.displayName.split(' ')[0]); }, [usuario]); // eslint-disable-line react-hooks/exhaustive-deps

    const crear = async () => {
        setError('');
        if (!titulo.trim()) { setError('Ponle un nombre al juego.'); return; }
        setCreando(true);
        try {
            const id = generarIdJuego();
            const caduca = new Date(); caduca.setFullYear(caduca.getFullYear() + 1);
            await setDoc(doc(db, COLECCION, id), {
                ownerUid: usuario.uid,
                titulo: titulo.trim().slice(0, 80),
                creadorNombre: (miNombre.trim() || 'Tu amigo').slice(0, 40),
                abierto: true,
                createdAt: serverTimestamp(),
                caducaEn: Timestamp.fromDate(caduca),
            });
            setTitulo('');
            setSelId(id);
        } catch (e) {
            setError(e?.code === 'permission-denied' ? 'Sin permiso para crear el juego (¿están publicadas las reglas?).' : 'No se pudo crear el juego.');
        }
        setCreando(false);
    };

    if (usuario === undefined) return <div style={E.pagina}><div style={E.caja}>Cargando…</div></div>;

    if (!usuario) return (
        <div style={E.pagina}>
            <div style={{ ...E.caja, textAlign: 'center' }}>
                <div style={{ fontSize: 60 }}>📖</div>
                <h1 style={E.h1}>El juego de nuestras vidas</h1>
                <p style={{ color: '#5b4636', lineHeight: 1.5 }}>
                    Crea un juego de preguntas sobre tu grupo de amigos o tu familia. Cada uno rellena su ficha
                    desde un enlace, tú aceptas las respuestas y a jugar en el tablero (o en papel).
                </p>
                <button style={{ ...E.boton, marginTop: 10 }} onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch(() => {})}>Entrar con Google para crear un juego</button>
                <p style={{ ...E.nota, marginTop: 14 }}>¿Te han mandado un enlace? Ábrelo tal cual: no hace falta entrar.</p>
            </div>
        </div>
    );

    const sel = selId && (juegos || []).find(j => j.id === selId);
    if (sel) return <div style={E.pagina}><VistaJuego juego={sel} usuario={usuario} onVolver={() => setSelId(null)} /></div>;

    return (
        <div style={E.pagina}>
            <div style={E.caja}>
                <div style={E.etiqueta}>📖 El juego de nuestras vidas</div>
                <h1 style={E.h1}>Crear un juego nuevo</h1>
                <label style={E.label}>Nombre del juego</label>
                <input value={titulo} onChange={e => setTitulo(e.target.value)} maxLength={80} placeholder="Ej.: Los del insti · La familia García · Cuadrilla 2025" style={E.input} />
                <label style={E.label}>Tu nombre (lo verán tus amigos)</label>
                <input value={miNombre} onChange={e => setMiNombre(e.target.value)} maxLength={40} style={E.input} />
                {error && <div style={{ color: '#b91c1c', marginTop: 8 }}>{error}</div>}
                <button style={{ ...E.boton, marginTop: 14 }} onClick={crear} disabled={creando}>{creando ? 'Creando…' : '✨ Crear y obtener el enlace'}</button>
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>Mis juegos</h2>
                {juegos === null && <p>Cargando…</p>}
                {juegos?.length === 0 && <p style={{ color: '#7a6250' }}>Aún no has creado ninguno.</p>}
                {(juegos || []).map(j => (
                    <button key={j.id} onClick={() => setSelId(j.id)} style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', background: '#fffaf4', border: '1px solid #ead9c6', borderRadius: 12, padding: '12px 14px', marginTop: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15, color: '#3b2a1c' }}>
                        <span><b>{j.titulo}</b></span>
                        <span style={{ fontSize: 13, color: j.abierto ? '#15803d' : '#b91c1c' }}>{j.abierto ? 'abierto' : 'cerrado'} ›</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
