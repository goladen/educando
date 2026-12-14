import { useMemo, useState } from 'react';
import { respuestaCorrecta } from './retosEscapeCole';
import { barajar } from '../escapeHalloween/bancoEscape';

// ❓ La pregunta o acertijo de un regalo del escape del instituto (retosEscapeCole.js → sorpresa.pregunta).
//  · EditorPregunta: la escribe el profe (EditorEscapeCole) o quien envía una frase (EnviarFraseEscape).
//  · PreguntaRegalo: se juega al abrir el regalo; un solo intento; acertar = ⭐.
const ORO = '#facc15';
const campoBase = { width: '100%', boxSizing: 'border-box', borderRadius: 8, border: '1px solid rgba(255,255,255,.25)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '7px 9px', font: '15px "Segoe UI", sans-serif', userSelect: 'text' };
const chip = on => ({ border: `2px solid ${on ? ORO : 'rgba(255,255,255,.25)'}`, background: on ? 'rgba(250,204,21,.18)' : 'transparent', color: '#fff', borderRadius: 10, padding: '6px 10px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer' });

export const preguntaVacia = () => ({ tipo: 'CORTA', q: '', a: '', w: ['', '', ''], alt: [] });

/** valor = { tipo, q, a, w, alt } · con `opcional`, se puede dejar sin pregunta (valor null). */
export function EditorPregunta({ valor, onChange, opcional = false, campo = campoBase }) {
    const p = valor || null;
    const set = (k, v) => onChange({ ...(p || preguntaVacia()), [k]: v });
    return (
        <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {opcional && <button type="button" style={chip(!p)} onClick={() => onChange(null)}>Sin pregunta</button>}
                <button type="button" style={chip(p?.tipo === 'CORTA')} onClick={() => onChange({ ...(p || preguntaVacia()), tipo: 'CORTA' })}>✏️ Respuesta de una palabra</button>
                <button type="button" style={chip(p?.tipo === 'SELECCION')} onClick={() => onChange({ ...(p || preguntaVacia()), tipo: 'SELECCION', w: p?.w?.length === 3 ? p.w : ['', '', ''] })}>🔘 Elegir entre 4 opciones</button>
            </div>
            {p && (<>
                <textarea aria-label="Pregunta o acertijo" style={{ ...campo, minHeight: 44, resize: 'vertical' }} maxLength={200} value={p.q || ''} placeholder="Pregunta o acertijo" onChange={e => set('q', e.target.value)} />
                <input aria-label="Respuesta correcta" style={{ ...campo, borderColor: '#22c55e' }} maxLength={60} value={p.a || ''} placeholder={p.tipo === 'CORTA' ? 'Respuesta (una palabra o un número)' : 'Respuesta correcta'} onChange={e => set('a', e.target.value)} />
                {p.tipo === 'SELECCION'
                    ? [0, 1, 2].map(i => <input key={i} aria-label={`Respuesta incorrecta ${i + 1}`} style={{ ...campo, borderColor: '#ef4444' }} maxLength={60} value={p.w?.[i] || ''} placeholder={`Incorrecta ${i + 1}`} onChange={e => { const w = [...(p.w || ['', '', ''])]; w[i] = e.target.value; set('w', w); }} />)
                    : <input aria-label="Otras respuestas válidas" style={campo} maxLength={200} value={(p.alt || []).join(', ')} placeholder="Otras respuestas que también valen, separadas por comas (opcional)" onChange={e => set('alt', e.target.value.split(',').map(x => x.trimStart()))} />}
                {p.tipo === 'CORTA' && <div style={{ fontSize: 12, opacity: 0.75 }}>Da igual que escriban con mayúsculas, sin tildes o con espacios.</div>}
            </>)}
        </div>
    );
}

/** Al abrir el regalo: un intento. onFin(acierto) cuando pulsan «Seguir». */
export function PreguntaRegalo({ pregunta, onFin, btn }) {
    const opciones = useMemo(() => (pregunta.tipo === 'SELECCION' ? barajar([pregunta.a, ...pregunta.w]) : []), [pregunta]);
    const [resp, setResp] = useState(''), [hecho, setHecho] = useState(null); // null | { ok, elegida }
    const responder = r => { if (hecho || !String(r).trim()) return; setHecho({ ok: respuestaCorrecta(pregunta, r), elegida: r }); };
    return (
        <div style={{ background: 'rgba(0,0,0,.3)', borderRadius: 14, padding: '12px 14px', margin: '10px auto', maxWidth: 640, textAlign: 'center' }}>
            <div style={{ fontWeight: 900, color: ORO, fontSize: 15 }}>⭐ PREGUNTA DEL REGALO · si la acertáis, os lleváis una estrella</div>
            <p style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 10px', lineHeight: 1.35 }}>{pregunta.q}</p>
            {pregunta.tipo === 'SELECCION' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 8 }}>
                    {opciones.map(o => {
                        const bien = hecho && o === pregunta.a, mal = hecho && o === hecho.elegida && !hecho.ok;
                        return <button key={o} disabled={!!hecho} onClick={() => responder(o)} style={{ ...btn, background: bien ? '#16a34a' : mal ? '#b91c1c' : 'rgba(255,255,255,.14)', color: '#fff', fontSize: 18, opacity: hecho && !bien && !mal ? 0.5 : 1 }}>{o}</button>;
                    })}
                </div>
            ) : (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <input aria-label="Respuesta" autoFocus value={resp} disabled={!!hecho} maxLength={60} onChange={e => setResp(e.target.value)} onKeyDown={e => e.key === 'Enter' && responder(resp)}
                        style={{ ...campoBase, width: 'min(320px,100%)', fontSize: 20, textAlign: 'center' }} placeholder="Vuestra respuesta" />
                    {!hecho && <button style={btn} onClick={() => responder(resp)}>Comprobar</button>}
                </div>
            )}
            {hecho && (
                <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 20, fontWeight: 900, color: hecho.ok ? '#86efac' : '#fca5a5' }}>
                        {hecho.ok ? '✅ ¡Correcto! +1 ⭐' : `❌ No era esa. La respuesta era: ${pregunta.a}`}
                    </div>
                    <button style={{ ...btn, marginTop: 8 }} onClick={() => onFin(hecho.ok)}>Ver la letra 🎁</button>
                </div>
            )}
        </div>
    );
}
