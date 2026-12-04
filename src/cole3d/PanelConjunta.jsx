import { useEffect, useState } from 'react';
import { crearClaseConjunta, misClasesConjuntas, abrirClaseConjunta, estadoObjeto, borrarObjeto, urlClaseConjunta, qrClaseConjunta, leerClaseConjunta } from '../objetos3d/claseConjunta';

const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 10, padding: '7px 11px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: '#24323c' };
const ESTADOS = { nuevo: ['🕓 Por revisar', '#92400e', '#fef3c7'], aprobado: ['✅ En la clase', '#065f46', '#d1fae5'], oculto: ['🙈 Oculto', '#4b5563', '#e5e7eb'] };

/**
 * Panel del profe: crear o elegir una clase conjunta, enseñar el código/QR y revisar los objetos que llegan.
 * Los objetos los escucha VisitaCole (para que sigan en la clase con el panel cerrado) y llegan en `objetos`.
 */
const IDIOMAS = [['es', '🇪🇸'], ['en', '🇬🇧'], ['fr', '🇫🇷'], ['it', '🇮🇹'], ['pt', '🇵🇹'], ['de', '🇩🇪'], ['ca', '🏴']];

export default function PanelConjunta({ user, codigo, onCodigo, objetos, auto, onAuto, sinSitio, onVer, onCerrar, escena }) {
    const [clases, setClases] = useState(null), [titulo, setTitulo] = useState(''), [info, setInfo] = useState(null);
    const [error, setError] = useState(''), [trabajando, setTrabajando] = useState(false), [borrando, setBorrando] = useState(null), [copiado, setCopiado] = useState(false);
    useEffect(() => {
        if (!user || codigo) return;
        misClasesConjuntas(user.uid).then(setClases).catch(() => { setClases([]); setError('No se han podido leer tus clases conjuntas (¿está publicada la regla «clases_conjuntas»?).'); });
    }, [user, codigo]);
    useEffect(() => { if (codigo) leerClaseConjunta(codigo).then(setInfo).catch(() => setInfo(null)); else setInfo(null); }, [codigo]);
    const accion = async (f, msg) => { setError(''); try { await f(); } catch (e) { console.warn('clase conjunta', e); setError(msg); } };

    const crear = () => accion(async () => { setTrabajando(true); try { onCodigo(await crearClaseConjunta(user.uid, titulo)); } finally { setTrabajando(false); } }, 'No se ha podido crear la clase. Comprueba la conexión (y que la regla «clases_conjuntas» esté publicada).');
    const abrirCerrar = () => accion(async () => { await abrirClaseConjunta(codigo, !info.abierta); setInfo({ ...info, abierta: !info.abierta }); }, 'No se ha podido cambiar.');
    const copiar = async () => { try { await navigator.clipboard.writeText(urlClaseConjunta(codigo)); setCopiado(true); } catch { /* se ve el enlace */ } };
    const enClase = objetos.filter(o => o.estado === 'aprobado').length, porRevisar = objetos.filter(o => o.estado === 'nuevo').length;

    return (
        <div role="dialog" aria-label="Clase conjunta" style={{ position: 'absolute', top: 64, right: 12, bottom: 12, zIndex: 7, width: 'min(380px, calc(100vw - 24px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', overflowY: 'auto', userSelect: 'text' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🧩 Clase conjunta</h2>
                <button style={{ ...boton, padding: '4px 10px' }} aria-label="Cerrar" onClick={onCerrar}>✕</button>
            </div>
            {!user && <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.45 }}>Cada alumno diseña un objeto 3D en <b>«Diseña tu objeto»</b> y lo envía a tu clase con un código. Para crear la clase conjunta, entra en Pikt con tu cuenta de profe y vuelve aquí.</p>}

            {user && !codigo && <>
                <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.45 }}>Crea una clase y da el código a tus alumnos. Cada uno diseña su objeto (a mano o con su IA) y lo envía: aparecerá aquí para que lo revises y, al aprobarlo, encima de un pupitre.</p>
                <label style={{ fontWeight: 700, fontSize: 14 }} htmlFor="cc-titulo">Título</label>
                <input id="cc-titulo" value={titulo} maxLength={60} onChange={e => setTitulo(e.target.value)} placeholder="Ej.: 4ºB · Inventos del futuro" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 10, border: '2px solid #ddd4c4', margin: '4px 0 8px', font: '15px "Segoe UI", sans-serif' }} />
                <button style={{ ...boton, background: NARANJA, color: '#fff' }} disabled={trabajando} onClick={crear}>{trabajando ? 'Creando…' : '➕ Crear clase conjunta'}</button>
                {clases?.length > 0 && <>
                    <h3 style={{ fontSize: 15, margin: '16px 0 6px' }}>Mis clases conjuntas</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                        {clases.map(c => (
                            <li key={c.codigo} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '6px 8px' }}>
                                <span style={{ flex: 1 }}><b>{c.titulo}</b> <span style={{ color: '#6b6457', fontSize: 13 }}>· {c.codigo}{c.abierta ? '' : ' · cerrada'}</span></span>
                                <button style={boton} onClick={() => onCodigo(c.codigo)}>Abrir</button>
                            </li>
                        ))}
                    </ul>
                </>}
            </>}

            {user && codigo && <>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <img src={qrClaseConjunta(codigo)} alt={'QR para entrar en la clase ' + codigo} width={110} height={110} style={{ borderRadius: 10, background: '#fff' }} />
                    <div>
                        <div style={{ fontSize: 13, color: '#6b6457' }}>{info?.titulo || 'Clase conjunta'}</div>
                        <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 3, color: NARANJA }}>{codigo}</div>
                        <div style={{ fontSize: 12.5, color: '#6b6457', wordBreak: 'break-all' }}>{urlClaseConjunta(codigo).replace(/^https?:\/\//, '')}</div>
                        <button style={{ ...boton, padding: '4px 8px', fontSize: 13, marginTop: 4 }} onClick={copiar}>{copiado ? '✔ Copiado' : '🔗 Copiar enlace'}</button>
                    </div>
                </div>
                <div style={{ display: 'grid', gap: 6, margin: '12px 0', fontSize: 14 }}>
                    {info && <label><input type="checkbox" checked={!!info.abierta} onChange={abrirCerrar} /> Abierta: los alumnos pueden enviar y corregir</label>}
                    <label><input type="checkbox" checked={auto} onChange={e => onAuto(e.target.checked)} /> Aprobar solos los que lleguen (sin revisar)</label>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{objetos.length} objetos · {enClase} en la clase{porRevisar ? ` · ${porRevisar} por revisar` : ''}</div>
                {sinSitio > 0 && <p style={{ margin: '0 0 8px', fontSize: 13.5, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '6px 8px' }}>{sinSitio} no caben: pon más alumnos (cada pupitre lleva uno) o usa una colocación con pupitres.</p>}
                {!objetos.length && <p style={{ fontSize: 14, color: '#6b6457' }}>Aún no ha llegado ninguno. Los alumnos entran en el enlace o el QR, diseñan su objeto y pulsan «📤 Enviar a la clase».</p>}
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                    {objetos.map(o => {
                        const [t, c, f] = ESTADOS[o.estado] || ESTADOS.nuevo;
                        return (
                            <li key={o.id} style={{ background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '6px 8px', display: 'grid', gap: 5 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ flex: 1 }}><b>{o.nombre}</b> <span style={{ fontSize: 13, color: '#6b6457' }}>· {o.autor}{o.dialogo?.length ? ` · 🗣️ ${o.dialogo.length}` : ''}</span></span>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: c, background: f, borderRadius: 8, padding: '2px 6px' }}>{t}</span>
                                </div>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                    {o.estado !== 'aprobado' && <button style={{ ...boton, padding: '4px 8px', fontSize: 13 }} onClick={() => accion(() => estadoObjeto(codigo, o.id, 'aprobado'), 'No se ha podido aprobar.')}>✅ Aprobar</button>}
                                    {o.estado === 'aprobado' && <button style={{ ...boton, padding: '4px 8px', fontSize: 13 }} onClick={() => onVer(o.id)}>📍 Ver</button>}
                                    {o.estado === 'aprobado' && escena && <>
                                        <button aria-label="Antes en la escena" style={{ ...boton, padding: '4px 8px', fontSize: 13 }} onClick={() => escena.mover(o.id, -1)}>↑</button>
                                        <button aria-label="Después en la escena" style={{ ...boton, padding: '4px 8px', fontSize: 13 }} onClick={() => escena.mover(o.id, 1)}>↓</button>
                                    </>}
                                    {o.estado !== 'oculto' && <button style={{ ...boton, padding: '4px 8px', fontSize: 13 }} onClick={() => accion(() => estadoObjeto(codigo, o.id, 'oculto'), 'No se ha podido ocultar.')}>🙈 Ocultar</button>}
                                    {borrando === o.id
                                        ? <button style={{ ...boton, padding: '4px 8px', fontSize: 13, background: '#b91c1c', color: '#fff' }} onClick={() => { setBorrando(null); accion(() => borrarObjeto(codigo, o.id), 'No se ha podido borrar.'); }}>¿Borrar del todo?</button>
                                        : <button style={{ ...boton, padding: '4px 8px', fontSize: 13 }} aria-label={'Borrar ' + o.nombre} onClick={() => setBorrando(o.id)}>🗑️</button>}
                                </div>
                                {o.dialogo?.length > 0 && <div style={{ fontSize: 13, color: '#4b5563', fontStyle: 'italic' }}>{o.dialogo.map(l => `«${l.texto}»`).join(' ')}</div>}
                            </li>
                        );
                    })}
                </ul>
                {escena && (
                    <div style={{ marginTop: 14, borderTop: '1px solid #e7dfd0', paddingTop: 10 }}>
                        <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>🎭 Escena de la clase</h3>
                        <p style={{ margin: '0 0 8px', fontSize: 13.5, lineHeight: 1.4, color: '#5b5548' }}>Cada alumno con diálogo se levanta en su pupitre, dice sus frases con voz y enseña su objeto. El orden se cambia con ↑ ↓ (los objetos aprobados).</p>
                        <label style={{ fontWeight: 700, fontSize: 13.5 }}>Presentación de la profe (opcional)</label>
                        <div style={{ display: 'flex', gap: 6, margin: '4px 0 8px' }}>
                            <select aria-label="Idioma de la presentación" value={escena.intro.idioma} onChange={e => escena.setIntro({ ...escena.intro, idioma: e.target.value })} style={{ borderRadius: 8, border: '2px solid #ddd4c4' }}>
                                {IDIOMAS.map(([id, b]) => <option key={id} value={id}>{b} {id}</option>)}
                            </select>
                            <input aria-label="Presentación de la profe" value={escena.intro.texto} maxLength={200} onChange={e => escena.setIntro({ ...escena.intro, texto: e.target.value })} placeholder="Welcome to our class! Let's meet our inventions." style={{ flex: 1, padding: '6px 8px', borderRadius: 8, border: '2px solid #ddd4c4' }} />
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {escena.estado === 'reproduciendo'
                                ? <button style={{ ...boton, background: '#b91c1c', color: '#fff' }} onClick={escena.parar}>⏹ Parar</button>
                                : <button style={{ ...boton, background: '#7c3aed', color: '#fff' }} disabled={escena.estado === 'preparando'} onClick={escena.reproducir}>▶ Reproducir la escena</button>}
                            <button style={boton} disabled={escena.estado !== 'parada'} onClick={escena.preparar}>🔊 Preparar voces</button>
                            {escena.estado === 'preparando' && <button style={boton} onClick={escena.saltar}>⏩ Empezar ya (voz del ordenador)</button>}
                        </div>
                        {escena.progreso && <p role="status" style={{ margin: '6px 0 0', fontSize: 13.5 }}>{escena.progreso}</p>}
                        {escena.idiomasSinGrabar.length > 0 && <p style={{ margin: '6px 0 0', fontSize: 13, color: '#92400e' }}>En {escena.idiomasSinGrabar.join(', ')} se usa la voz del ordenador: se oye, pero no sale en el vídeo grabado.</p>}
                        <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b6457' }}>Para hacer un vídeo: 🎬 Grabar vídeo → ⏺ Grabar → 🎭 Reproducir la escena.</p>
                    </div>
                )}
                <button style={{ ...boton, marginTop: 12 }} onClick={() => onCodigo(null)}>↩ Usar otra clase conjunta</button>
            </>}
            {error && <p role="alert" style={{ color: '#b91c1c', fontSize: 14 }}>{error}</p>}
        </div>
    );
}
