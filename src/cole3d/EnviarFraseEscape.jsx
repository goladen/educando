import { useEffect, useState } from 'react';
import { validarNombre, textoInapropiado } from '../utils/filtroNombres';
import { limpiarPregunta } from './retosEscapeCole';
import { EditorPregunta, preguntaVacia } from './PreguntaRegalo';
import { enviarFraseEscape, leerConfigEnvios, cursosComunidad } from './escapeColeNube';

// ✉️ Enviar una frase o dicho + una pregunta o acertijo para los regalos del escape del instituto.
// Sin iniciar sesión (alumnos y profes). Va a escape_cole_envios como «pendiente»; el administrador la aprueba
// (EditorEscapeCole → «Envíos») y las aprobadas salen en los regalos con «Regalos con las frases enviadas».
// Los cursos son los de la comunidad que elige el administrador (escape_cole_config/envios).
const ORO = '#facc15';
const campo = { width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid rgba(255,255,255,.25)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '8px 10px', font: '15px "Segoe UI", sans-serif', userSelect: 'text' };
const btn = { border: 0, borderRadius: 12, padding: '10px 16px', font: '800 16px "Segoe UI", sans-serif', cursor: 'pointer', background: ORO, color: '#1a1300' };
const btn2 = { ...btn, background: 'rgba(255,255,255,.14)', color: '#fff' };
const lbl = { fontWeight: 800, fontSize: 14, margin: '10px 0 4px', display: 'block' };
const EMOJIS = ['💬', '🎄', '⛄', '🎅', '🦌', '🍪', '⭐', '🎁', '❄️', '🔔', '🕯️', '🧦'];

export default function EnviarFraseEscape({ onCerrar }) {
    const [cursos, setCursos] = useState(null), [comunidad, setComunidad] = useState('');
    const [nombre, setNombre] = useState(''), [curso, setCurso] = useState(''), [cursoOtro, setCursoOtro] = useState('');
    const [emoji, setEmoji] = useState('💬'), [frase, setFrase] = useState(''), [pregunta, setPregunta] = useState(preguntaVacia());
    const [error, setError] = useState(''), [estado, setEstado] = useState('');
    const [copiado, setCopiado] = useState(false);
    const enlace = `${window.location.origin}/escapecole?enviar=1`;
    const compartir = async () => {
        try {
            if (navigator.share && window.matchMedia?.('(any-pointer: coarse)').matches) { await navigator.share({ title: 'Envía tu frase para el escape de Navidad', url: enlace }); return; }
            await navigator.clipboard.writeText(enlace); setCopiado(true); setTimeout(() => setCopiado(false), 1800);
        } catch { /* cancelado */ }
    };

    useEffect(() => {
        let vivo = true;
        leerConfigEnvios().then(async c => {
            const l = await cursosComunidad(c.comunidadId).catch(() => []);
            if (vivo) { setCursos(l); setComunidad(c.comunidadNombre || ''); }
        }).catch(() => vivo && setCursos([]));
        return () => { vivo = false; };
    }, []);

    const cursoFinal = curso === 'OTRO' || !cursos?.length ? cursoOtro.trim() : curso;
    const enviar = async () => {
        setError('');
        const v = validarNombre(nombre); if (!v.ok) { setError(v.mensaje); return; }
        if (cursoFinal && !validarNombre(cursoFinal).ok) { setError('Ese curso no está permitido.'); return; }
        if (frase.trim().length < 5) { setError('Escribe la frase o el dicho que saldrá en el regalo.'); return; }
        const p = limpiarPregunta(pregunta);
        if (!p) { setError(pregunta.tipo === 'SELECCION' ? 'Escribe la pregunta, la respuesta correcta y las 3 incorrectas.' : 'Escribe la pregunta o el acertijo y su respuesta.'); return; }
        if (p.tipo === 'CORTA' && p.a.trim().split(/\s+/).length > 3) { setError('La respuesta tiene que ser corta: una palabra o un número.'); return; }
        if ([frase, p.q, p.a, ...(p.w || []), ...(p.alt || [])].some(t => textoInapropiado(t))) { setError('Hay alguna palabra que no está permitida. Revísalo, por favor.'); return; }
        setEstado('enviando');
        try { await enviarFraseEscape({ nombre, curso: cursoFinal, emoji, frase, pregunta: p }); setEstado('hecho'); }
        catch (e) { console.warn(e); setEstado(''); setError('No se ha podido enviar. Inténtalo otra vez.'); }
    };
    const otra = () => { setFrase(''); setPregunta(preguntaVacia()); setEstado(''); };

    return (
        <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(6,24,18,.94)', color: '#f8fafc', overflowY: 'auto', padding: 16, boxSizing: 'border-box' }}>
            <div style={{ margin: '0 auto', width: 'min(720px, 100%)', background: 'linear-gradient(180deg,#0f3d2e,#0b2a20)', border: `3px solid ${ORO}`, borderRadius: 22, padding: '18px 20px', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 style={{ margin: 0, flex: 1, color: ORO }}>✉️ Tu frase para un regalo</h2>
                    <button style={btn2} title={enlace} onClick={compartir}>{copiado ? '✅ Copiado' : '🔗 Copiar enlace'}</button>
                    <button style={btn2} onClick={onCerrar}>✕ Cerrar</button>
                </div>
                {estado === 'hecho' ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: 60 }}>🎁</div>
                        <h3 style={{ color: '#86efac' }}>¡Enviada! Gracias, {nombre.trim()}.</h3>
                        <p>Ahora la revisará el administrador. Si la aprueba, saldrá dentro de un regalo del escape con tu nombre{cursoFinal ? ` y tu curso (${cursoFinal})` : ''}.</p>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                            <button style={btn} onClick={otra}>✉️ Enviar otra</button>
                            <button style={btn2} onClick={onCerrar}>Volver al escape</button>
                        </div>
                    </div>
                ) : (<>
                    <p style={{ opacity: 0.9, marginTop: 6 }}>Escribe una frase, un dicho o un mensaje navideño y una pregunta o acertijo. Si el administrador lo aprueba, saldrá al abrir uno de los regalos del instituto: la clase que lo abra tendrá que responder tu pregunta para ganar una ⭐.</p>
                    {error && <div role="alert" style={{ background: '#7f1d1d', borderRadius: 10, padding: '8px 12px', margin: '8px 0' }}>{error}</div>}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10 }}>
                        <div>
                            <label style={lbl} htmlFor="ef-nombre">Tu nombre</label>
                            <input id="ef-nombre" style={campo} maxLength={30} value={nombre} placeholder="Nombre" onChange={e => setNombre(e.target.value)} />
                        </div>
                        <div>
                            <label style={lbl} htmlFor="ef-curso">Curso{comunidad ? ` (${comunidad})` : ''}</label>
                            {cursos === null ? <div style={{ opacity: 0.7, padding: 8 }}>Cargando cursos…</div> : cursos.length > 0 ? (
                                <select id="ef-curso" style={{ ...campo, background: '#0b2a20' }} value={curso} onChange={e => setCurso(e.target.value)}>
                                    <option value="">— Elige tu curso —</option>
                                    {cursos.map(c => <option key={c} value={c}>{c}</option>)}
                                    <option value="OTRO">Otro / soy profe…</option>
                                </select>
                            ) : null}
                            {(curso === 'OTRO' || cursos?.length === 0) && <input aria-label="Curso" style={{ ...campo, marginTop: cursos?.length ? 6 : 0 }} maxLength={40} value={cursoOtro} placeholder="Curso o «Profe»" onChange={e => setCursoOtro(e.target.value)} />}
                        </div>
                    </div>

                    <label style={lbl}>La frase o el dicho del regalo</label>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
                        {EMOJIS.map(e => <button key={e} type="button" aria-label={`Emoji ${e}`} onClick={() => setEmoji(e)} style={{ fontSize: 22, borderRadius: 8, padding: '2px 6px', cursor: 'pointer', background: emoji === e ? 'rgba(250,204,21,.25)' : 'transparent', border: `2px solid ${emoji === e ? ORO : 'transparent'}` }}>{e}</button>)}
                    </div>
                    <textarea aria-label="Frase o dicho" style={{ ...campo, minHeight: 64, resize: 'vertical' }} maxLength={240} value={frase} placeholder="Ej.: «Año de nieves, año de bienes» o un mensaje para la clase que abra el regalo" onChange={e => setFrase(e.target.value)} />
                    <div style={{ fontSize: 12, opacity: 0.7, textAlign: 'right' }}>{frase.length}/240</div>

                    <label style={lbl}>La pregunta o el acertijo</label>
                    <EditorPregunta valor={pregunta} onChange={p => setPregunta(p || preguntaVacia())} campo={campo} />

                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                        <button style={btn} disabled={estado === 'enviando'} onClick={enviar}>{estado === 'enviando' ? 'Enviando…' : '✉️ Enviar al administrador'}</button>
                    </div>
                </>)}
            </div>
        </div>
    );
}
