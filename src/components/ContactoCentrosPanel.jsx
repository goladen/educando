// Panel 🏫 del admin: mensajes del formulario de /centros (colección contacto_centros).
import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

const fechaTxt = (f) => (f?.toDate ? f.toDate().toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }) : '');

export default function ContactoCentrosPanel({ onClose }) {
    const [msgs, setMsgs] = useState(null);
    const [error, setError] = useState('');
    const [borrar, setBorrar] = useState(null);

    useEffect(() => onSnapshot(query(collection(db, 'contacto_centros'), orderBy('fecha', 'desc'), limit(200)),
        s => setMsgs(s.docs.map(d => ({ id: d.id, ...d.data() }))),
        e => setError('No se pudieron leer los mensajes: ' + e.message + ' (¿están publicadas las reglas de contacto_centros?)')), []);

    const marcar = (m) => updateDoc(doc(db, 'contacto_centros', m.id), { leido: !m.leido }).catch(e => setError(e.message));
    const quitar = (m) => deleteDoc(doc(db, 'contacto_centros', m.id)).then(() => setBorrar(null)).catch(e => setError(e.message));
    const boton = { border: '1.5px solid #d9e2ec', background: 'white', borderRadius: 8, padding: '5px 10px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' };
    const esCorreo = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c || '');

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#f8fafc', borderRadius: 18, width: '100%', maxWidth: 820, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.35)' }}>
                <div style={{ background: 'linear-gradient(135deg,#4338ca,#6d28d9)', color: 'white', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h3 style={{ margin: 0, flex: 1, fontSize: '1.1rem' }}>🏫 Mensajes de centros</h3>
                    <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>{msgs ? `${msgs.filter(m => !m.leido).length} sin leer · ${msgs.length} en total` : 'Cargando…'}</span>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.22)', border: 'none', color: 'white', borderRadius: 9, padding: '6px 12px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
                </div>
                <div style={{ overflowY: 'auto', padding: 16, display: 'grid', gap: 10 }}>
                    {error && <p style={{ color: '#c0392b', margin: 0 }}>{error}</p>}
                    {msgs && !msgs.length && <p style={{ color: '#64748b', margin: 0 }}>Aún no ha llegado ningún mensaje desde <a href="/centros" target="_blank" rel="noreferrer">pikt.es/centros</a>.</p>}
                    {msgs?.map(m => (
                        <div key={m.id} style={{ background: 'white', border: `1px solid ${m.leido ? '#e2e8f0' : '#a5b4fc'}`, borderLeft: `5px solid ${m.leido ? '#cbd5e1' : '#4338ca'}`, borderRadius: 12, padding: '10px 14px' }}>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
                                <b style={{ fontSize: '0.95rem' }}>{m.nombre}</b>
                                {m.entidad && <span style={{ color: '#334155' }}>· {m.entidad}</span>}
                                <span style={{ marginLeft: 'auto', fontSize: '0.74rem', color: '#64748b' }}>{fechaTxt(m.fecha)}</span>
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#4338ca', fontWeight: 700, margin: '4px 0' }}>
                                {m.tipo} · {m.interes}{m.origen ? ` · llegó por ${m.origen}` : ''}
                            </div>
                            <p style={{ whiteSpace: 'pre-wrap', margin: '6px 0', fontSize: '0.88rem' }}>{m.mensaje}</p>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>📇 {esCorreo(m.contacto) ? <a href={`mailto:${m.contacto}?subject=${encodeURIComponent('PiKT para centros')}`}>{m.contacto}</a> : m.contacto}</span>
                                <span style={{ flex: 1 }} />
                                <button style={boton} onClick={() => marcar(m)}>{m.leido ? 'Marcar sin leer' : '✓ Marcar leído'}</button>
                                {borrar === m.id
                                    ? <><button style={{ ...boton, borderColor: '#c0392b', color: '#c0392b' }} onClick={() => quitar(m)}>Sí, borrar</button><button style={boton} onClick={() => setBorrar(null)}>No</button></>
                                    : <button style={boton} onClick={() => setBorrar(m.id)}>🗑️</button>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
