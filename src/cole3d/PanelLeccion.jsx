import { useState } from 'react';
import { construirPromptLeccion, parsearLeccion, LECCION_EJEMPLO, CURSOS } from './leccion';

const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 12, padding: '10px 14px', font: '700 15px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: '#24323c' };
const campo = { width: '100%', boxSizing: 'border-box', font: '15px "Segoe UI", sans-serif', padding: '9px 10px', borderRadius: 10, border: '2px solid #ddd4c4', background: '#fff', color: '#24323c' };
const etiqueta = { display: 'block', fontWeight: 700, fontSize: 14, margin: '10px 0 4px' };
const paso = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: '50%', background: NARANJA, color: '#fff', fontSize: 14, marginRight: 8 };

/**
 * Crear una lección «con mi IA»: la web prepara el prompt, el profe lo pega en su IA y pega aquí la respuesta.
 * Ninguna llamada a IA sale de la web.
 */
export default function PanelLeccion({ guardadas, onCargar, onBorrar, onCerrar, enCuenta = false, onCompartir }) {
    const [d, setD] = useState({ tema: '', curso: '', pasos: 8, pregunta: true, actividad: true, extra: '' });
    const [copiado, setCopiado] = useState(false), [verPrompt, setVerPrompt] = useState(false);
    const [respuesta, setRespuesta] = useState(''), [error, setError] = useState(''), [borrando, setBorrando] = useState(null);
    const [enlace, setEnlace] = useState(null); // { id, url, copiado }
    const compartir = async (id, si) => {
        try {
            const url = await onCompartir(id, si);
            if (!url) { setEnlace(null); return; }
            let copiado = false; try { await navigator.clipboard.writeText(url); copiado = true; } catch { /* se enseña para copiar */ }
            setEnlace({ id, url, copiado });
        } catch { setEnlace({ id, url: '', copiado: false, error: true }); }
    };
    const prompt = construirPromptLeccion(d);
    const poner = (k, v) => { setD(x => ({ ...x, [k]: v })); setCopiado(false); };

    const copiar = async () => {
        try { await navigator.clipboard.writeText(prompt); setCopiado(true); }
        catch { setVerPrompt(true); } // sin permiso: se enseña para copiarlo a mano
    };
    const crear = () => {
        setError('');
        try { onCargar(parsearLeccion(respuesta)); } catch (e) { setError(e.message); }
    };

    return (
        <div role="dialog" aria-label="Crear una lección" style={{ position: 'absolute', inset: 0, zIndex: 8, background: 'rgba(18,40,56,.55)', display: 'flex', padding: 16, boxSizing: 'border-box', overflowY: 'auto' }}>
            <div style={{ margin: 'auto', width: 'min(640px, 100%)', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 22, padding: 22, color: '#24323c', userSelect: 'text' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h2 style={{ margin: 0, fontSize: 22, flex: 1 }}>🎓 Lección para la clase</h2>
                    <button aria-label="Cerrar" style={{ ...boton, padding: '4px 11px' }} onClick={onCerrar}>✕</button>
                </div>
                <p style={{ margin: '6px 0 4px', fontSize: 14.5, lineHeight: 1.45, color: '#5b5548' }}>
                    Cada paso pone una diapositiva en la pantalla digital, escribe en la pizarra de tiza y te deja tus notas para explicarlo.
                    Se hace con <b>tu propia IA</b> (ChatGPT, Gemini, Copilot, Claude…): copia el prompt, pégalo allí y trae la respuesta.
                </p>

                <h3 style={{ fontSize: 17, margin: '16px 0 4px' }}><span style={paso}>1</span>Prepara el prompt</h3>
                <label style={etiqueta} htmlFor="lec-tema">Tema de la clase</label>
                <input id="lec-tema" style={campo} value={d.tema} onChange={e => poner('tema', e.target.value)} placeholder="Ej.: El ciclo del agua, los verbos irregulares, la Reconquista…" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                        <label style={etiqueta} htmlFor="lec-curso">Curso</label>
                        <select id="lec-curso" style={campo} value={d.curso} onChange={e => poner('curso', e.target.value)}>
                            <option value="">Sin indicar</option>
                            {CURSOS.map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={etiqueta} htmlFor="lec-pasos">Pasos: {d.pasos}</label>
                        <input id="lec-pasos" type="range" min={4} max={14} value={d.pasos} onChange={e => poner('pasos', +e.target.value)} style={{ width: '100%', accentColor: NARANJA, marginTop: 10 }} />
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 10, fontSize: 14.5 }}>
                    <label><input type="checkbox" checked={d.pregunta} onChange={e => poner('pregunta', e.target.checked)} /> Pregunta de repaso</label>
                    <label><input type="checkbox" checked={d.actividad} onChange={e => poner('actividad', e.target.checked)} /> Actividad o dinámica con tiempo</label>
                </div>
                <label style={etiqueta} htmlFor="lec-extra">Indicaciones (opcional)</label>
                <textarea id="lec-extra" style={{ ...campo, resize: 'vertical' }} rows={2} value={d.extra} onChange={e => poner('extra', e.target.value)} placeholder="Ej.: alumnos con nivel bajo de lectura, que salgan ejemplos de fútbol, termina con un resumen…" />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
                    <button style={{ ...boton, background: NARANJA, color: '#fff' }} onClick={copiar}>📋 Copiar el prompt</button>
                    <button style={boton} onClick={() => setVerPrompt(v => !v)}>{verPrompt ? 'Ocultar' : 'Ver'} el prompt</button>
                    {copiado && <span role="status" style={{ color: '#15803d', fontWeight: 700, fontSize: 14 }}>✔ Copiado. Pégalo en tu IA.</span>}
                </div>
                {verPrompt && <textarea readOnly aria-label="Prompt" value={prompt} rows={8} onFocus={e => e.target.select()} style={{ ...campo, marginTop: 8, fontSize: 13, fontFamily: 'Consolas, monospace' }} />}

                <h3 style={{ fontSize: 17, margin: '20px 0 4px' }}><span style={paso}>2</span>Pega la respuesta de tu IA</h3>
                <textarea aria-label="Respuesta de la IA" style={{ ...campo, fontSize: 13, fontFamily: 'Consolas, monospace', resize: 'vertical' }} rows={5} value={respuesta}
                    onChange={e => { setRespuesta(e.target.value); setError(''); }} placeholder='{ "titulo": "…", "pasos": [ … ] }' />
                {error && <p role="alert" style={{ color: '#b91c1c', margin: '6px 0 0', fontSize: 14 }}>{error}</p>}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    <button style={{ ...boton, background: NARANJA, color: '#fff', opacity: respuesta.trim() ? 1 : 0.5 }} disabled={!respuesta.trim()} onClick={crear}>✨ Montar la lección</button>
                    <button style={boton} onClick={() => onCargar(LECCION_EJEMPLO)}>👀 Ver una de ejemplo</button>
                </div>

                {guardadas.length > 0 && <>
                    <h3 style={{ fontSize: 17, margin: '22px 0 6px' }}>📚 Mis lecciones <span style={{ fontWeight: 400, fontSize: 13, color: '#6b6457' }}>({enCuenta ? 'en tu cuenta' : 'en este dispositivo'})</span></h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                        {guardadas.map(g => (
                            <li key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', background: '#fff', border: '1px solid #e7dfd0', borderRadius: 12, padding: '6px 8px' }}>
                                <span style={{ flex: 1, minWidth: 180, fontWeight: 600 }}>{g.leccion.titulo} <span style={{ fontWeight: 400, color: '#6b6457', fontSize: 13 }}>· {g.leccion.pasos.length} pasos · {new Date(g.fecha).toLocaleDateString('es-ES')}{g.compartida ? ' · 🔗 compartida' : ''}</span></span>
                                <button style={{ ...boton, padding: '6px 10px' }} onClick={() => onCargar(g.leccion, g.id)}>Abrir</button>
                                {enCuenta && (g.compartida
                                    ? <>
                                        <button style={{ ...boton, padding: '6px 10px' }} onClick={() => compartir(g.id, true)}>🔗 Enlace</button>
                                        <button style={{ ...boton, padding: '6px 10px' }} onClick={() => compartir(g.id, false)}>Dejar de compartir</button>
                                    </>
                                    : <button style={{ ...boton, padding: '6px 10px' }} onClick={() => compartir(g.id, true)}>🔗 Compartir</button>)}
                                {borrando === g.id
                                    ? <button style={{ ...boton, padding: '6px 10px', background: '#b91c1c', color: '#fff' }} onClick={() => { onBorrar(g.id); setBorrando(null); }}>¿Borrar?</button>
                                    : <button aria-label={'Borrar ' + g.leccion.titulo} style={{ ...boton, padding: '6px 10px' }} onClick={() => setBorrando(g.id)}>🗑️</button>}
                                {enlace?.id === g.id && (enlace.error
                                    ? <p role="alert" style={{ flexBasis: '100%', margin: 0, color: '#b91c1c', fontSize: 13.5 }}>No se ha podido compartir. Vuelve a probar en un momento.</p>
                                    : <div style={{ flexBasis: '100%', fontSize: 13.5 }}>
                                        {enlace.copiado ? '✔ Enlace copiado. Quien lo abra verá la lección en su clase 3D (y se guarda una copia):' : 'Copia este enlace:'}
                                        <input readOnly value={enlace.url} onFocus={e => e.target.select()} aria-label="Enlace de la lección" style={{ ...campo, marginTop: 4, fontSize: 13 }} />
                                    </div>)}
                            </li>
                        ))}
                    </ul>
                </>}
            </div>
        </div>
    );
}
