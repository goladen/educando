import { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { RETOS, FRASE, PALABRA, limpiarPregunta } from './retosEscapeCole';
import { EditorPregunta } from './PreguntaRegalo';
import RevisarEnviosEscape, { esAdminEscape } from './RevisarEnviosEscape';
import { leerEscape, guardarEscape, partidasDe, borrarPartida, limpiarCodigo, leerHonor, borrarHonor } from './escapeColeNube';

// ✏️ El profesor personaliza el escape del instituto: la sorpresa de cada regalo y su pregunta (los retos, la clave y las letras no cambian).
// Al administrador le sale además la revisión de las frases y preguntas que envían alumnos y profes (RevisarEnviosEscape).
// Se guarda con su código de profesor y le da el enlace directo (…/escapecole?c=CÓDIGO) y las partidas guardadas de sus clases.
const ORO = '#facc15';
const campo = { width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid rgba(255,255,255,.25)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '7px 9px', font: '15px "Segoe UI", sans-serif' };
const btn = { border: 0, borderRadius: 12, padding: '10px 16px', font: '800 16px "Segoe UI", sans-serif', cursor: 'pointer', background: ORO, color: '#1a1300' };
const btn2 = { ...btn, background: 'rgba(255,255,255,.14)', color: '#fff' };
const sorpresaEditable = r => ({ emoji: r.sorpresa.emoji, titulo: r.sorpresa.titulo, texto: r.sorpresa.texto, tiempo: r.sorpresa.efecto === 'tiempo', pregunta: r.sorpresa.pregunta || null });
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export default function EditorEscapeCole({ nombreClase, onCerrar, onGuardado, abrirEnvios = false }) {
    const [user, setUser] = useState(auth.currentUser);
    const [codigo, setCodigo] = useState(null); // null = cargando; '' = sin código
    const [nuevoCodigo, setNuevoCodigo] = useState('');
    const [sorpresas, setSorpresas] = useState(() => Object.fromEntries(RETOS.map(r => [r.aula, sorpresaEditable(r)])));
    const [estado, setEstado] = useState(''), [error, setError] = useState('');
    const [partidas, setPartidas] = useState([]), [borrando, setBorrando] = useState(null);
    const [copiado, setCopiado] = useState(false);
    const [honor, setHonor] = useState([]); // cuadro de honor de su código
    const [verEnvios, setVerEnvios] = useState(abrirEnvios); // administrador: revisar los envíos

    useEffect(() => onAuthStateChanged(auth, u => setUser(u || null)), []);
    useEffect(() => {
        if (!user) { setCodigo(''); return; }
        let vivo = true;
        (async () => {
            const u = await getDoc(doc(db, 'users', user.uid)).catch(() => null);
            const c = limpiarCodigo(u?.data()?.codigoProfesor);
            if (!vivo) return;
            setCodigo(c);
            if (c) cargar(c);
        })();
        return () => { vivo = false; };
    }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
    const cargar = async c => {
        try {
            const g = await leerEscape(c);
            if (g?.sorpresas) setSorpresas(s => Object.fromEntries(RETOS.map(r => [r.aula, g.sorpresas[r.aula] ? { ...s[r.aula], ...g.sorpresas[r.aula] } : s[r.aula]])));
            setPartidas(await partidasDe(c));
            setHonor(await leerHonor(c, 50));
        } catch (e) { setError('No se pudo leer lo guardado: ' + (e?.message || '')); }
    };

    const entrar = async () => { setError(''); try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { setError('No se pudo iniciar sesión.'); } };
    const crearCodigo = async () => {
        const c = limpiarCodigo(nuevoCodigo);
        if (c.length < 3) { setError('El código debe tener al menos 3 letras o números.'); return; }
        try {
            const ex = await getDoc(doc(db, 'codigos_profesor', c));
            if (ex.exists() && ex.data().uid !== user.uid) { setError(`El código «${c}» ya es de otro profesor. Elige otro.`); return; }
            await setDoc(doc(db, 'codigos_profesor', c), { uid: user.uid });
            await setDoc(doc(db, 'users', user.uid), { codigoProfesor: c }, { merge: true });
            setError(''); setCodigo(c); cargar(c);
        } catch (e) { setError('No se pudo guardar el código: ' + (e?.message || '')); }
    };

    const cambiar = (aula, k, v) => setSorpresas(s => ({ ...s, [aula]: { ...s[aula], [k]: v } }));
    const guardar = async () => {
        const malas = RETOS.filter(r => sorpresas[r.aula].pregunta && !limpiarPregunta(sorpresas[r.aula].pregunta));
        if (malas.length) { setError(`Revisad la pregunta de ${malas.map(r => nombreClase(r.aula)).join(', ')}: falta la pregunta, la respuesta o alguna opción incorrecta.`); return; }
        const limpias = Object.fromEntries(RETOS.map(r => {
            const s = sorpresas[r.aula];
            return [r.aula, { emoji: String(s.emoji || '🎁').slice(0, 8), titulo: String(s.titulo || '').trim().slice(0, 60), texto: String(s.texto || '').trim().slice(0, 240), tiempo: !!s.tiempo, pregunta: limpiarPregunta(s.pregunta) }];
        }));
        setEstado('guardando'); setError('');
        try {
            await guardarEscape(codigo, user.uid, { frase: FRASE, sorpresas: limpias });
            setEstado('guardado'); onGuardado?.(codigo, { frase: FRASE, sorpresas: limpias });
        } catch (e) { setEstado(''); setError('No se pudo guardar: ' + (e?.message || '')); }
    };
    const porDefecto = () => { setSorpresas(Object.fromEntries(RETOS.map(r => [r.aula, sorpresaEditable(r)]))); setEstado(''); };
    const enlace = codigo ? `${window.location.origin}/escapecole?c=${codigo}` : '';
    const copiar = () => { navigator.clipboard?.writeText(enlace).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800); }).catch(() => { }); };
    const borrar = async id => {
        if (borrando !== id) { setBorrando(id); return; } // segundo toque = confirmar (sin window.confirm)
        try { await borrarPartida(id); setPartidas(p => p.filter(x => x.id !== id)); } catch (e) { setError('No se pudo borrar: ' + (e?.message || '')); }
        setBorrando(null);
    };
    const borrarDelCuadro = async id => {
        if (borrando !== id) { setBorrando(id); return; }
        try { await borrarHonor(codigo, id); setHonor(h => h.filter(x => x.id !== id)); } catch (e) { setError('No se pudo borrar: ' + (e?.message || '')); }
        setBorrando(null);
    };

    return (
        <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(6,24,18,.94)', color: '#f8fafc', overflowY: 'auto', padding: 16, boxSizing: 'border-box' }}>
            <div style={{ margin: '0 auto', width: 'min(920px, 100%)', background: 'linear-gradient(180deg,#0f3d2e,#0b2a20)', border: `3px solid ${ORO}`, borderRadius: 22, padding: '18px 20px', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 style={{ margin: 0, flex: 1, color: ORO }}>✏️ Personalizar el escape</h2>
                    <button style={btn2} onClick={onCerrar}>✕ Cerrar</button>
                </div>
                <p style={{ opacity: 0.85, marginTop: 6 }}>Cambiad lo que sale de cada regalo y la pregunta que se hace al abrirlo (acertarla da una ⭐: 30 s menos al final). Los retos, la clave y las letras de cada clase son siempre los mismos. Se guarda con vuestro <b>código de profesor</b>: con él tenéis un enlace directo y cada clase guarda su progreso.</p>
                {esAdminEscape(user) && (
                    <div style={{ background: 'rgba(250,204,21,.12)', border: `2px solid ${ORO}`, borderRadius: 12, padding: '8px 12px', margin: '8px 0', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <b style={{ flex: 1 }}>🛡️ Administrador: frases y preguntas enviadas para los regalos</b>
                        <button style={btn} onClick={() => setVerEnvios(v => !v)}>{verEnvios ? 'Ocultar' : 'Revisar envíos'}</button>
                    </div>
                )}
                {verEnvios && esAdminEscape(user) && <RevisarEnviosEscape user={user} />}
                {error && <div role="alert" style={{ background: '#7f1d1d', borderRadius: 10, padding: '8px 12px', margin: '8px 0' }}>{error}</div>}

                {!user && (
                    <div style={{ textAlign: 'center', padding: 20 }}>
                        <p>Para guardar hace falta entrar con la cuenta de profesor.</p>
                        <button style={btn} onClick={entrar}>Entrar con Google</button>
                    </div>
                )}
                {user && codigo === null && <p>Cargando…</p>}
                {user && codigo === '' && (
                    <div style={{ padding: '10px 0' }}>
                        <p>Todavía no tenéis código de profesor. Elegid uno (letras y números, es el mismo que usan los alumnos para «Enviar al profesor»):</p>
                        <div style={{ display: 'flex', gap: 8, maxWidth: 420 }}>
                            <input style={campo} value={nuevoCodigo} maxLength={16} placeholder="Ej.: PROFEANA" onChange={e => setNuevoCodigo(e.target.value.toUpperCase())} />
                            <button style={btn} onClick={crearCodigo}>Crear</button>
                        </div>
                    </div>
                )}

                {user && codigo && (<>
                    <div style={{ background: 'rgba(0,0,0,.25)', borderRadius: 12, padding: 12, margin: '10px 0' }}>
                        <div style={{ fontWeight: 800 }}>🔗 Enlace directo · código <span style={{ color: ORO }}>{codigo}</span></div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                            <input readOnly style={{ ...campo, flex: 1, minWidth: 220 }} value={enlace} onFocus={e => e.target.select()} />
                            <button style={btn2} onClick={copiar}>{copiado ? '✅ Copiado' : '📋 Copiar'}</button>
                        </div>
                        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>Funciona sin iniciar sesión. Cada clase elige su grupo al empezar y su partida se guarda sola.</div>
                    </div>

                    <h3 style={{ margin: '16px 0 4px', color: ORO }}>🎁 Las sorpresas de los regalos</h3>
                    <div style={{ display: 'grid', gap: 10 }}>
                        {RETOS.map(r => {
                            const s = sorpresas[r.aula], letra = PALABRA[r.letra];
                            return (
                                <div key={r.aula} style={{ background: 'rgba(0,0,0,.22)', borderRadius: 12, padding: 10, display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: 8 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontWeight: 800, fontSize: 14 }}>{nombreClase(r.aula)}</div>
                                        <div style={{ fontSize: 28, fontWeight: 900, color: ORO }}>{letra}</div>
                                    </div>
                                    <div style={{ display: 'grid', gap: 6 }}>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <input aria-label="Emoji" style={{ ...campo, width: 58, textAlign: 'center', fontSize: 20 }} value={s.emoji} maxLength={8} onChange={e => cambiar(r.aula, 'emoji', e.target.value)} />
                                            <input aria-label="Título" style={campo} value={s.titulo} maxLength={60} placeholder="Título de la sorpresa" onChange={e => cambiar(r.aula, 'titulo', e.target.value)} />
                                        </div>
                                        <textarea aria-label="Texto" style={{ ...campo, minHeight: 52, resize: 'vertical' }} value={s.texto} maxLength={240} placeholder="Un chiste, una curiosidad, un mensaje para la clase…" onChange={e => cambiar(r.aula, 'texto', e.target.value)} />
                                        <label style={{ fontSize: 14, display: 'flex', gap: 6, alignItems: 'center' }}>
                                            <input type="checkbox" checked={!!s.tiempo} onChange={e => cambiar(r.aula, 'tiempo', e.target.checked)} /> ⏱ Regala un minuto más
                                        </label>
                                        <div style={{ fontSize: 13, fontWeight: 800, color: ORO, marginTop: 2 }}>❓ Pregunta o acertijo al abrir el regalo (acertar = ⭐)</div>
                                        <EditorPregunta valor={s.pregunta} opcional campo={campo} onChange={p => cambiar(r.aula, 'pregunta', p)} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', margin: '14px 0 4px' }}>
                        <button style={btn2} onClick={porDefecto}>↺ Volver a lo de Pikt</button>
                        <button style={btn} disabled={estado === 'guardando'} onClick={guardar}>{estado === 'guardando' ? 'Guardando…' : estado === 'guardado' ? '✅ Guardado' : '💾 Guardar'}</button>
                    </div>

                    <h3 style={{ margin: '16px 0 4px', color: ORO }}>💾 Partidas guardadas de vuestras clases</h3>
                    {!partidas.length && <p style={{ opacity: 0.8, margin: 0 }}>Aún no hay ninguna. Se crean al jugar con el enlace.</p>}
                    {partidas.map(p => (
                        <div key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
                            <b style={{ minWidth: 70 }}>{p.grupo}</b>
                            <span style={{ flex: 1, fontSize: 14 }}>{p.fin ? '🏆 ¡Escaparon!' : `🎁 ${(p.regalos || []).length}/${RETOS.length} letras · ${mmss(p.usado)} jugados`}</span>
                            <button style={{ ...btn2, padding: '6px 10px', fontSize: 14, background: borrando === p.id ? '#b91c1c' : btn2.background }} onClick={() => borrar(p.id)}>{borrando === p.id ? '¿Seguro? Toca otra vez' : '🗑 Borrar'}</button>
                        </div>
                    ))}

                    <h3 style={{ margin: '16px 0 4px', color: ORO }}>🏆 Cuadro de honor de vuestro código</h3>
                    {!honor.length && <p style={{ opacity: 0.8, margin: 0 }}>Aún no ha escapado nadie. Al ganar, cada equipo se apunta con su tiempo.</p>}
                    {honor.map((e, i) => (
                        <div key={e.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
                            <b style={{ width: 28 }}>{i + 1}.</b>
                            <span style={{ flex: 1, fontSize: 14 }}><b>{e.nombre}</b>{e.jugadores?.length ? ` · ${e.jugadores.join(', ')}` : ''}</span>
                            <span style={{ fontWeight: 800, color: ORO }}>⏱ {mmss(e.tiempo)}</span>
                            <button style={{ ...btn2, padding: '6px 10px', fontSize: 14, background: borrando === e.id ? '#b91c1c' : btn2.background }} onClick={() => borrarDelCuadro(e.id)}>{borrando === e.id ? '¿Seguro? Toca otra vez' : '🗑 Borrar'}</button>
                        </div>
                    ))}
                </>)}
            </div>
        </div>
    );
}
