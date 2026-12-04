import { useState } from 'react';
import { enlaceAula, classroomAula } from './nubeAula';

const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 10, padding: '7px 11px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: '#24323c', textDecoration: 'none', display: 'inline-block' };

/**
 * Compartir la clase por enlace (para Classroom): se guarda una «foto» de la clase y los alumnos la abren sin cuenta.
 * `disponible` = qué hay para incluir; `publicada` = { id, titulo, op } si ya hay enlace.
 */
export default function PanelCompartir({ user, disponible, publicada, onPublicar, onBorrar, onCerrar }) {
    const [titulo, setTitulo] = useState(publicada?.titulo || 'Nuestra clase');
    const [op, setOp] = useState(() => ({ leccion: true, pantalla: true, pizarra: true, modelos: true, objetos: true, ...(publicada?.op || {}) }));
    const [estado, setEstado] = useState(''), [copiado, setCopiado] = useState(false), [seguro, setSeguro] = useState(false);
    const publicar = async () => {
        setEstado('Guardando…');
        try { await onPublicar(titulo.trim() || 'Nuestra clase', op); setEstado(publicada ? '✔ Enlace actualizado: quien lo abra verá ya la versión nueva.' : '✔ Enlace creado.'); }
        catch (e) { console.warn('compartir clase', e); setEstado(e?.message?.includes('size') || e?.code === 'invalid-argument' ? 'Es demasiado grande para compartirla: quita la pizarra o algunos objetos.' : 'No se ha podido guardar (¿está publicada la regla «aulas3d_publicas»?).'); }
    };
    const copiar = async () => { try { await navigator.clipboard.writeText(enlaceAula(publicada.id)); setCopiado(true); } catch { /* se ve el enlace */ } };
    const casilla = (k, texto, hay = true) => (
        <label style={{ display: 'block', fontSize: 14, opacity: hay ? 1 : 0.45 }}><input type="checkbox" disabled={!hay} checked={hay && op[k]} onChange={e => setOp(o => ({ ...o, [k]: e.target.checked }))} /> {texto}</label>
    );
    return (
        <div role="dialog" aria-label="Compartir la clase" style={{ position: 'absolute', top: 64, right: 12, zIndex: 7, width: 'min(380px, calc(100vw - 24px))', maxHeight: 'calc(100% - 80px)', overflowY: 'auto', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', userSelect: 'text' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🔗 Compartir la clase</h2>
                <button style={{ ...boton, padding: '4px 10px' }} aria-label="Cerrar" onClick={onCerrar}>✕</button>
            </div>
            {!user ? <p style={{ fontSize: 14.5, margin: 0 }}>Para crear un enlace de tu clase, entra en Pikt con tu cuenta y vuelve aquí.</p> : <>
                <p style={{ margin: '0 0 10px', fontSize: 14, lineHeight: 1.45, color: '#5b5548' }}>Crea un enlace para ponerlo en <b>Classroom</b>: tus alumnos entran en esta clase 3D (sin cuenta, también con las gafas) y ven la presentación. Lo que hagan no cambia tu clase.</p>
                <label style={{ fontWeight: 700, fontSize: 14 }} htmlFor="cmp-titulo">Título</label>
                <input id="cmp-titulo" value={titulo} maxLength={80} onChange={e => setTitulo(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 10, border: '2px solid #ddd4c4', margin: '4px 0 8px', font: '15px "Segoe UI", sans-serif' }} />
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Qué se incluye <span style={{ fontWeight: 400, color: '#6b6457' }}>(la colocación y los alumnos, siempre)</span></div>
                {casilla('leccion', `🎓 La lección${disponible.leccion ? ` «${disponible.leccion}»` : ' (no hay ninguna abierta)'}`, !!disponible.leccion)}
                {casilla('pantalla', `📺 Lo que se ve en la pantalla${disponible.pantalla ? ` (${disponible.pantalla})` : ' (pikt.es)'}`, !!disponible.pantalla)}
                {casilla('pizarra', '✏️ La pizarra de tiza')}
                {casilla('modelos', `🧊 Los modelos 3D (${disponible.modelos})`, disponible.modelos > 0)}
                {casilla('objetos', `🧩 Los objetos de la clase conjunta y sus diálogos (${disponible.objetos})`, disponible.objetos > 0)}
                {disponible.leccion && disponible.pantalla && op.leccion && op.pantalla && <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#92400e' }}>Con lección, la pantalla enseña la lección; al terminarla, tu presentación.</p>}
                <button style={{ ...boton, background: NARANJA, color: '#fff', marginTop: 10 }} disabled={estado === 'Guardando…'} onClick={publicar}>{publicada ? '🔄 Actualizar el enlace' : '🔗 Crear el enlace'}</button>
                {estado && <p role="status" style={{ margin: '6px 0 0', fontSize: 13.5 }}>{estado}</p>}
                {publicada && (
                    <div style={{ marginTop: 12, borderTop: '1px solid #e7dfd0', paddingTop: 10 }}>
                        <input readOnly value={enlaceAula(publicada.id)} onFocus={e => e.target.select()} aria-label="Enlace de la clase" style={{ width: '100%', boxSizing: 'border-box', padding: '6px 8px', borderRadius: 8, border: '1px solid #ddd4c4', fontSize: 13 }} />
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            <a href={classroomAula(publicada.id, publicada.titulo)} target="_blank" rel="noopener noreferrer" style={{ ...boton, background: '#1e8e3e', color: '#fff' }}>🎓 Compartir en Classroom</a>
                            <button style={boton} onClick={copiar}>{copiado ? '✔ Copiado' : '📋 Copiar enlace'}</button>
                            <a href={enlaceAula(publicada.id)} target="_blank" rel="noopener noreferrer" style={boton}>👀 Probarlo</a>
                        </div>
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=${encodeURIComponent(enlaceAula(publicada.id))}`} alt="QR de la clase" width={130} height={130} style={{ marginTop: 8, borderRadius: 8 }} />
                        <div style={{ marginTop: 6 }}>
                            {seguro
                                ? <button style={{ ...boton, background: '#b91c1c', color: '#fff' }} onClick={async () => { setSeguro(false); try { await onBorrar(); } catch { setEstado('No se ha podido borrar.'); } }}>¿Seguro? El enlace dejará de funcionar</button>
                                : <button style={{ ...boton, fontSize: 13 }} onClick={() => setSeguro(true)}>🗑️ Dejar de compartir</button>}
                        </div>
                    </div>
                )}
            </>}
        </div>
    );
}
