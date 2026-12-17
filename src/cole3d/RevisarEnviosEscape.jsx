import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { limpiarPregunta } from './retosEscapeCole';
import { EditorPregunta } from './PreguntaRegalo';
import { enviosTodos, decidirEnvio, borrarEnvio, actualizarEnvio, leerConfigEnvios, guardarConfigEnvios } from './escapeColeNube';

// 🛡️ Solo el administrador: revisa las frases o dichos + pregunta que envían alumnos y profes (EnviarFraseEscape),
// los corrige si hace falta y los aprueba o rechaza. Las aprobadas salen en los regalos con «Regalos con las frases
// enviadas» (?regalos=enviados). También elige la comunidad cuyos cursos aparecen en el formulario de envío.
export const ADMIN_ESCAPE = 'goladen@gmail.com';
export const esAdminEscape = u => !!u && u.email === ADMIN_ESCAPE;
const ORO = '#facc15';
const campo = { width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid rgba(255,255,255,.25)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '7px 9px', font: '15px "Segoe UI", sans-serif' };
const btn = { border: 0, borderRadius: 10, padding: '7px 12px', font: '800 14px "Segoe UI", sans-serif', cursor: 'pointer', background: ORO, color: '#1a1300' };
const btn2 = { ...btn, background: 'rgba(255,255,255,.14)', color: '#fff' };
const ESTADOS = [['pendiente', '⏳ Pendientes'], ['aprobada', '✅ Aprobadas'], ['rechazada', '❌ Rechazadas']];

export default function RevisarEnviosEscape({ user }) {
    const [envios, setEnvios] = useState(null), [filtro, setFiltro] = useState('pendiente'), [error, setError] = useState('');
    const [comunidades, setComunidades] = useState([]), [config, setConfig] = useState({}), [cfgGuardada, setCfgGuardada] = useState(false);
    const [editando, setEditando] = useState(null), [borrando, setBorrando] = useState(null), [copiado, setCopiado] = useState('');

    const cargar = () => enviosTodos().then(setEnvios).catch(e => { setEnvios([]); setError('No se pudieron leer los envíos (¿reglas publicadas?): ' + (e?.message || '')); });
    useEffect(() => {
        cargar();
        leerConfigEnvios().then(setConfig).catch(() => { });
        if (!user?.uid) return;
        getDocs(query(collection(db, 'comunidades'), where('miembros', 'array-contains', user.uid)))
            .then(s => setComunidades(s.docs.map(d => ({ id: d.id, nombre: d.data().nombre || 'Comunidad' })))).catch(() => { });
    }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

    const elegirComunidad = async id => {
        const c = { comunidadId: id, comunidadNombre: comunidades.find(x => x.id === id)?.nombre || '' };
        setConfig(c); setCfgGuardada(false);
        try { await guardarConfigEnvios(c); setCfgGuardada(true); } catch (e) { setError('No se pudo guardar la comunidad: ' + (e?.message || '')); }
    };
    const cambiarEstado = async (id, estado) => {
        try { await decidirEnvio(id, estado); setEnvios(l => l.map(x => (x.id === id ? { ...x, estado } : x))); } catch (e) { setError('No se pudo cambiar: ' + (e?.message || '')); }
    };
    const borrar = async id => {
        if (borrando !== id) { setBorrando(id); return; }
        try { await borrarEnvio(id); setEnvios(l => l.filter(x => x.id !== id)); } catch (e) { setError('No se pudo borrar: ' + (e?.message || '')); }
        setBorrando(null);
    };
    const guardarEdicion = async (aprobar) => {
        const p = limpiarPregunta(editando.pregunta);
        if (!p || !editando.frase.trim()) { setError('Falta la frase o la pregunta está incompleta.'); return; }
        const datos = { frase: editando.frase.trim().slice(0, 240), pregunta: p, ...(aprobar ? { estado: 'aprobada' } : {}) };
        try { await actualizarEnvio(editando.id, datos); setEnvios(l => l.map(x => (x.id === editando.id ? { ...x, ...datos } : x))); setEditando(null); setError(''); }
        catch (e) { setError('No se pudo guardar: ' + (e?.message || '')); }
    };
    const copiar = (k, url) => navigator.clipboard?.writeText(url).then(() => { setCopiado(k); setTimeout(() => setCopiado(''), 1600); }).catch(() => { });
    const enlaceEnviar = `${window.location.origin}/escapecole?enviar=1`, enlaceJugar = `${window.location.origin}/escapecole?regalos=enviados`;
    const lista = (envios || []).filter(e => (e.estado || 'pendiente') === filtro);
    const cuenta = est => (envios || []).filter(e => (e.estado || 'pendiente') === est).length;

    return (
        <div style={{ background: 'rgba(0,0,0,.25)', borderRadius: 12, padding: 12, margin: '8px 0 14px' }}>
            {error && <div role="alert" style={{ background: '#7f1d1d', borderRadius: 10, padding: '8px 12px', marginBottom: 8 }}>{error}</div>}
            <div style={{ display: 'grid', gap: 8 }}>
                <label style={{ fontSize: 14 }}>
                    <b>Cursos del formulario de envío:</b> los de la comunidad
                    <select value={config.comunidadId || ''} onChange={e => elegirComunidad(e.target.value)} style={{ ...campo, width: 'auto', marginLeft: 8, background: '#0b2a20' }}>
                        <option value="">— ninguna (curso a mano) —</option>
                        {comunidades.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                    {cfgGuardada && <span style={{ color: '#86efac', marginLeft: 6 }}>✓ guardado</span>}
                </label>
                {[['enviar', '✉️ Enlace para que envíen frases y preguntas', enlaceEnviar], ['jugar', '🎁 Enlace del escape con las aprobadas en los regalos', enlaceJugar]].map(([k, t, url]) => (
                    <div key={k} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', fontSize: 14 }}>
                        <span style={{ minWidth: 250 }}>{t}</span>
                        <input readOnly value={url} onFocus={e => e.target.select()} style={{ ...campo, flex: 1, minWidth: 200 }} />
                        <button style={btn2} onClick={() => copiar(k, url)}>{copiado === k ? '✅' : '📋'}</button>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 6, margin: '12px 0 8px', flexWrap: 'wrap' }}>
                {ESTADOS.map(([id, t]) => <button key={id} style={filtro === id ? btn : btn2} onClick={() => setFiltro(id)}>{t} ({cuenta(id)})</button>)}
                <button style={btn2} onClick={cargar}>↻</button>
            </div>
            {envios === null ? <p>Cargando…</p> : !lista.length ? <p style={{ opacity: 0.8 }}>No hay ninguno.</p> : (
                <div style={{ display: 'grid', gap: 8 }}>
                    {lista.map(e => {
                        const p = e.pregunta || {}, ed = editando?.id === e.id;
                        return (
                            <div key={e.id} style={{ background: 'rgba(0,0,0,.25)', borderRadius: 10, padding: 10 }}>
                                <div style={{ fontSize: 13, opacity: 0.8 }}>{e.nombre}{e.curso ? ` · ${e.curso}` : ''}{e.fecha?.toDate ? ` · ${e.fecha.toDate().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</div>
                                {ed ? (
                                    <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
                                        <textarea style={{ ...campo, minHeight: 50 }} maxLength={240} value={editando.frase} onChange={x => setEditando(d => ({ ...d, frase: x.target.value }))} />
                                        <EditorPregunta valor={editando.pregunta} campo={campo} onChange={q => setEditando(d => ({ ...d, pregunta: q }))} />
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button style={btn} onClick={() => guardarEdicion(true)}>💾 Guardar y aprobar</button>
                                            <button style={btn2} onClick={() => guardarEdicion(false)}>💾 Solo guardar</button>
                                            <button style={btn2} onClick={() => setEditando(null)}>Cancelar</button>
                                        </div>
                                    </div>
                                ) : (<>
                                    <div style={{ fontSize: 17, margin: '4px 0' }}>{e.emoji || '💬'} {e.frase}</div>
                                    <div style={{ fontSize: 14 }}>❓ {p.q} <b style={{ color: '#86efac' }}>→ {p.a}</b>
                                        {p.tipo === 'SELECCION' && <span style={{ color: '#fca5a5' }}> · ✗ {(p.w || []).join(' · ')}</span>}
                                        {p.alt?.length > 0 && <span style={{ opacity: 0.8 }}> · también: {p.alt.join(', ')}</span>}
                                    </div>
                                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                                        {e.estado !== 'aprobada' && <button style={{ ...btn, background: '#22c55e', color: '#fff' }} onClick={() => cambiarEstado(e.id, 'aprobada')}>✅ Aprobar</button>}
                                        {e.estado !== 'rechazada' && <button style={{ ...btn2, background: '#7f1d1d' }} onClick={() => cambiarEstado(e.id, 'rechazada')}>❌ Rechazar</button>}
                                        <button style={btn2} onClick={() => setEditando({ id: e.id, frase: e.frase || '', pregunta: { ...p, w: p.w || ['', '', ''], alt: p.alt || [] } })}>✏️ Corregir</button>
                                        <button style={{ ...btn2, background: borrando === e.id ? '#b91c1c' : btn2.background }} onClick={() => borrar(e.id)}>{borrando === e.id ? '¿Seguro? Toca otra vez' : '🗑'}</button>
                                    </div>
                                </>)}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
