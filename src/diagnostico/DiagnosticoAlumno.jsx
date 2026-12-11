// Prueba de diagnóstico compartida por enlace (/diagnostico?reto=…): el alumno, sin login, hace UNA O VARIAS PARTES
// completas (cada pregunta con la situación de su parte), se corrige al terminar y la envía al profesor (tipo DIAGNOSTICO).
// Config en la URL (utils/retoLink.js): { v, prueba, partes: [ids] (antes: parte), minutos, soluciones, modo }.
import React, { useState, useEffect, useMemo } from 'react';
import { buscarPrueba } from './pruebas';
import ItemDiagnostico, { Situacion, corregirItem, respondido, btn, TINTA } from './ItemDiagnostico';
import ModalEnviarResultado from '../components/retos/ModalEnviarResultado';
import { leerRetoUrl } from '../utils/retoLink';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';

const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const leerLS = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export function resultadoParte(parte, resp) {
    let ok = 0, mal = 0;
    parte.items.forEach(q => { const c = corregirItem(q, resp[q.n]); if (c === true) ok++; else if (c === false) mal++; });
    const total = parte.items.length;
    return { ok, mal, blanco: total - ok - mal, total, nota: Math.round((ok / total) * 100) / 10 };
}

export default function DiagnosticoAlumno({ onExit }) {
    const [reto] = useState(() => leerRetoUrl());
    const cfg = reto?.config || {};
    const prueba = buscarPrueba(cfg.prueba);
    const idsPartes = Array.isArray(cfg.partes) ? cfg.partes : [cfg.parte];
    const partesSel = (prueba?.partes || []).filter(p => idsPartes.includes(p.id));
    // «parte» combinada: los ítems de todas las partes elegidas, cada uno con su parte (para la situación)
    const parte = useMemo(() => (partesSel.length ? {
        id: partesSel.map(p => p.id).join('+'),
        titulo: partesSel.map(p => p.titulo).join(' · '),
        emoji: partesSel.length === 1 ? partesSel[0].emoji : '📋',
        color: partesSel[0].color,
        items: partesSel.flatMap(p => p.items.map(q => ({ ...q, _parte: p }))),
    } : null), [cfg.prueba, idsPartes.join('+')]); // eslint-disable-line react-hooks/exhaustive-deps
    const minutos = Number(cfg.minutos) || 0;
    const practica = cfg.modo === 'practica';
    const soluciones = practica || cfg.soluciones !== false;

    const clave = useMemo(() => {
        try { const p = new URLSearchParams(window.location.search); return `pv_diag_reto_${hash(`${p.get('reto')}|${p.get('t')}`)}`; } catch { return 'pv_diag_reto_x'; }
    }, []);
    const [estado, setEstado] = useState(() => ({ fase: 'inicio', resp: {}, hechas: {}, inicio: null, ...leerLS(clave, {}) }));
    const act = c => setEstado(e => { const n = { ...e, ...c }; guardarLS(clave, n); return n; });
    const { fase, resp, inicio } = estado;
    const hechas = estado.hechas || {};
    const [idx, setIdx] = useState(0);
    const [ahora, setAhora] = useState(Date.now());
    const [confirmar, setConfirmar] = useState(false);
    const [enviar, setEnviar] = useState(false);

    const res = useMemo(() => (parte ? resultadoParte(parte, resp) : null), [parte, resp]);
    const restante = fase === 'prueba' && minutos ? Math.max(0, minutos * 60 - Math.floor((ahora - inicio) / 1000)) : null;
    const nombreJuego = parte ? `Diagnóstico ${prueba.curso} ${prueba.edicion} · ${parte.titulo}` : 'Prueba de diagnóstico';

    const terminar = () => {
        setConfirmar(false); setIdx(0);
        act({ fase: 'fin' });
        const r = resultadoParte(parte, resp);
        guardarRegistroLocal('DIAGNOSTICO', { titulo: nombreJuego, aciertos: r.ok, intentos: r.total, nombre: 'Prueba de diagnóstico', via: 'enlace' });
    };

    useEffect(() => {
        if (fase !== 'prueba' || !minutos) return undefined;
        const t = setInterval(() => setAhora(Date.now()), 1000);
        return () => clearInterval(t);
    }, [fase, minutos]);
    useEffect(() => { if (restante === 0) terminar(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [restante]);

    const color = parte?.color || '#0f766e';
    const marco = children => (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f1f5f9', overflowY: 'auto', fontFamily: "'Segoe UI', system-ui, sans-serif", color: TINTA }}>
            <div style={{ background: `linear-gradient(135deg, ${color}, #0f766e)`, color: 'white', padding: '12px 16px' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    {onExit && <button onClick={onExit} style={btn('rgba(255,255,255,0.2)')}>← Salir</button>}
                    <span style={{ fontSize: '1.8rem' }}>{parte?.emoji || '📋'}</span>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{reto?.titulo || parte?.titulo || 'Prueba de diagnóstico'}</div>
                        {prueba && <div style={{ fontSize: '0.82rem', opacity: 0.9 }}>{prueba.titulo} · {prueba.edicion}</div>}
                    </div>
                    {restante != null && <span style={{ fontWeight: 900, fontSize: '1.3rem', background: restante < 120 ? '#7f1d1d' : 'rgba(255,255,255,0.2)', borderRadius: 10, padding: '4px 12px' }}>⏱ {Math.floor(restante / 60)}:{String(restante % 60).padStart(2, '0')}</span>}
                </div>
            </div>
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '16px 16px 40px' }}>{children}</div>
        </div>
    );

    if (!parte) return marco(
        <div style={{ background: 'white', borderRadius: 16, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem' }}>🤔</div>
            <div style={{ fontWeight: 800 }}>Este enlace no es válido o está incompleto.</div>
            <div style={{ color: '#64748b', marginTop: 6 }}>Pide a tu profesor que te lo vuelva a enviar.</div>
        </div>,
    );

    if (fase === 'inicio') return marco(
        <div style={{ background: 'white', borderRadius: 18, padding: 22, maxWidth: 640, margin: '0 auto' }}>
            <h2 style={{ marginTop: 0 }}>{parte.emoji} {partesSel.length === 1 ? parte.titulo : `${partesSel.length} partes`}</h2>
            {partesSel.length > 1 && <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>{partesSel.map(p => <div key={p.id} style={{ fontWeight: 700, color: p.color }}>{p.emoji} {p.titulo} <span style={{ color: '#64748b', fontWeight: 500 }}>· {p.items.length} preguntas</span></div>)}</div>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                <span style={{ background: '#f1f5f9', borderRadius: 999, padding: '4px 10px', fontWeight: 700 }}>📝 {parte.items.length} preguntas</span>
                <span style={{ background: '#f1f5f9', borderRadius: 999, padding: '4px 10px', fontWeight: 700 }}>⏱ {minutos ? `${minutos} minutos` : 'Sin límite de tiempo'}</span>
            </div>
            <ul style={{ lineHeight: 1.6, paddingLeft: 20 }}>
                {practica && <li><b>Es una práctica:</b> comprueba cada pregunta al contestarla. Si fallas o no sabes hacerla, verás cómo se resuelve paso a paso.</li>}
                <li>Primero lee con atención la <b>situación</b>: la información sirve para varias preguntas. Puedes volver a abrirla siempre que quieras.</li>
                <li>Hay preguntas de elegir una respuesta, de escribir un número, de verdadero o falso y de señalar dos afirmaciones.</li>
                <li>Puedes ir y volver entre las preguntas y cambiar tus respuestas hasta que pulses <b>Terminar</b>.</li>
                <li>Usa papel y lápiz para hacer las operaciones.</li>
                {minutos ? <li>Cuando se acabe el tiempo, la prueba se corrige sola.</li> : null}
            </ul>
            <button onClick={() => { act({ fase: 'prueba', inicio: Date.now() }); setAhora(Date.now()); }} style={btn(color, 'white', { fontSize: '1.1rem', padding: '12px 26px' })}>▶ Empezar</button>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 16 }}>{prueba.credito}</div>
        </div>,
    );

    const item = parte.items[idx];
    const parteItem = item._parte;
    const corregida = fase === 'fin';
    const colorCasilla = q => {
        const r = resp[q.n];
        if (!corregida && !(practica && hechas[q.n])) return respondido(q, r) ? '#2563eb' : 'white';
        const c = corregirItem(q, r);
        if (c == null) return '#e5e7eb';
        if (!soluciones) return '#94a3b8';
        return c ? '#16a34a' : '#dc2626';
    };

    return marco(
        <>
            {corregida && (
                <div style={{ background: 'white', borderRadius: 18, padding: 18, marginBottom: 14, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: 700 }}>Tu resultado</div>
                    <div style={{ fontSize: 'clamp(2.4rem, 8vw, 4rem)', fontWeight: 900, color, lineHeight: 1.1 }}>{res.ok} <span style={{ fontSize: '0.45em', color: '#64748b' }}>/ {res.total} correctas</span></div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, margin: '4px 0 8px' }}>Nota: {String(res.nota).replace('.', ',')} / 10</div>
                    <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', fontWeight: 700 }}>
                        <span style={{ color: '#16a34a' }}>✅ {res.ok} correctas</span>
                        <span style={{ color: '#dc2626' }}>❌ {res.mal} incorrectas</span>
                        <span style={{ color: '#64748b' }}>⬜ {res.blanco} en blanco</span>
                    </div>
                    <button onClick={() => setEnviar(true)} style={btn('linear-gradient(135deg,#f1c40f,#e67e22)', 'white', { marginTop: 14, fontSize: '1.05rem', padding: '12px 24px' })}>📤 Enviar al profesor</button>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 8 }}>{soluciones ? 'Repasa abajo cada pregunta con su explicación.' : 'Tu profesor corregirá las preguntas en clase.'}</div>
                </div>
            )}

            <Situacion key={parteItem.id} parte={parteItem} abiertaInicial={(idx === 0 || parte.items[idx - 1]._parte !== parteItem) && !corregida} verTranscripcion={corregida} />

            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                {parte.items.map((q, i) => {
                    const bg = colorCasilla(q);
                    const nuevaParte = partesSel.length > 1 && (i === 0 || parte.items[i - 1]._parte !== q._parte);
                    return (
                        <React.Fragment key={q.n}>
                        {nuevaParte && <span title={q._parte.titulo} style={{ alignSelf: 'center', fontSize: '1.3rem', marginLeft: i ? 10 : 0 }}>{q._parte.emoji}</span>}
                        <button onClick={() => setIdx(i)} style={{
                            width: 40, height: 40, borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontFamily: 'inherit',
                            border: i === idx ? '3px solid #111827' : `2px solid ${q._parte.color}`,
                            background: bg, color: bg === 'white' || bg === '#e5e7eb' ? TINTA : 'white',
                        }}>{q.n}</button>
                        </React.Fragment>
                    );
                })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <b>Pregunta {item.n} ({idx + 1} de {parte.items.length})</b>
                <div style={{ flex: 1 }} />
                <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0} style={btn(idx === 0 ? '#cbd5e1' : '#475569')}>◀ Anterior</button>
                <button onClick={() => setIdx(i => Math.min(parte.items.length - 1, i + 1))} disabled={idx === parte.items.length - 1} style={btn(idx === parte.items.length - 1 ? '#cbd5e1' : '#475569')}>Siguiente ▶</button>
                {!corregida && <button onClick={() => setConfirmar(true)} style={btn('#16a34a')}>✔ Terminar</button>}
            </div>

            {confirmar && !corregida && (
                <div style={{ background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: 14, padding: '12px 16px', marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ flex: 1 }}>
                        {(() => { const b = parte.items.filter(q => !respondido(q, resp[q.n])).length; return b ? <>Te quedan <b>{b}</b> {b === 1 ? 'pregunta' : 'preguntas'} sin contestar. </> : null; })()}
                        ¿Seguro que quieres terminar? Después no podrás cambiar las respuestas.
                    </span>
                    <button onClick={() => setConfirmar(false)} style={btn('#e5e7eb', TINTA)}>Seguir</button>
                    <button onClick={terminar} style={btn('#16a34a')}>Sí, terminar</button>
                </div>
            )}

            <ItemDiagnostico key={item.n} item={item} r={resp[item.n]} corregido={corregida || (practica && !!hechas[item.n])} soluciones={soluciones}
                onCambiar={v => act({ resp: { ...resp, [item.n]: v } })} />

            {practica && !corregida && !hechas[item.n] && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                    <button onClick={() => { act({ hechas: { ...hechas, [item.n]: true } }); try { if (corregirItem(item, resp[item.n])) sonidoCorrecto(); else sonidoIncorrecto(); } catch { /* sin audio */ } }}
                        disabled={!respondido(item, resp[item.n])} style={{ ...btn(respondido(item, resp[item.n]) ? '#16a34a' : '#9ca3af'), fontSize: '1rem', padding: '10px 22px' }}>✔ Comprobar</button>
                    <button onClick={() => act({ resp: { ...resp, [item.n]: null }, hechas: { ...hechas, [item.n]: true } })} style={btn('#e2e8f0', TINTA)}>🆘 No lo sé: ver cómo se hace</button>
                </div>
            )}
            {practica && !corregida && hechas[item.n] && idx < parte.items.length - 1 && (
                <button onClick={() => setIdx(idx + 1)} style={{ ...btn('#475569'), marginTop: 12 }}>Siguiente pregunta ▶</button>
            )}

            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 16 }}>{prueba.credito}</div>

            {enviar && (
                <ModalEnviarResultado tipo="DIAGNOSTICO" nombreJuego={nombreJuego} reto={reto} onClose={() => setEnviar(false)}
                    datos={{
                        aciertos: res.ok, intentos: res.total, fallos: res.mal, blanco: res.blanco, nota: res.nota,
                        prueba: `${prueba.curso} · ${prueba.edicion}`, parte: parte.titulo, partes: partesSel.map(p => p.id), modo: practica ? 'practica' : 'prueba',
                        respuestas: parte.items.map(q => { const c = corregirItem(q, resp[q.n]); return { n: q.n, codigo: q.codigo, ok: c === true, blanco: c == null }; }),
                    }} />
            )}
        </>,
    );
}
