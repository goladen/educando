// Un ejercicio de sistemas: enunciado, respuesta, corrección, resolución paso a paso y gráfica.
// Lo usan el modo normal, el dual, el tirón de cuerda (competitivo, con mandos) y la partida.
import React, { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react';
import correctSoundFile from '../assets/correct-choice-43861.mp3';
import wrongSoundFile from '../assets/negative_beeps-6008.mp3';
import { useMandoPregunta, LetraMando } from '../components/MandosCuerda';
import CopiarEcuacion from '../ecuaciones/CopiarEcuacion';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { generarSistema, pasosDe, corregir, textoSolucion, opcionesMC, metodosDe, METODO_LABEL } from './motorSistemas.js';
import { CLASICOS } from './problemas.js';
import { aCopiar, pick, T, fila } from './nucleo.js';
import { EntradaSistema, GraficaSistema, Llave, Pasos, VistaSistema, tieneGrafica } from './UISistemas.jsx';

const Planos3D = lazy(() => import('./Planos3D.jsx'));

export const sonar = (ok) => {
    try {
        const a = new Audio(ok ? correctSoundFile : wrongSoundFile);
        a.volume = 0.6;
        a.play().catch(() => {});
        if (ok) setTimeout(() => a.pause(), 1500);
    } catch { /* sin sonido */ }
};

// ── Progreso de los 15 problemas clásicos (en el dispositivo) ────────────────
const PROG_KEY = 'pikt_sistemas_problemas_v1';
const leerProgreso = () => {
    try { const o = JSON.parse(localStorage.getItem(PROG_KEY) || '{}'); return { solved: Array.isArray(o.solved) ? o.solved : [], correctCount: Number(o.correctCount) || 0 }; } catch { return { solved: [], correctCount: 0 }; }
};
const guardarProgreso = (p) => { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch { /* silencioso */ } };

const astDe = (e) => {
    if (e.enunciado) return [{ t: 'enunciado', v: e.enunciado }];
    const filas = (e.picto ? [...e.filas, ...(e.extra ? [e.extra] : [])] : e.filas).map(aCopiar);
    return [{ t: 'sistema', filas }];
};
const vacias = (e) => [e.vars.map(() => '')];
const btn = (bg, sombra) => ({ padding: '12px 20px', fontSize: 15, fontWeight: 800, color: 'white', background: bg, border: 'none', borderRadius: 14, cursor: 'pointer', boxShadow: `0 4px 0 ${sombra}`, fontFamily: 'inherit' });

// modo: id de tipo o 'mezcla' (con `mezcla` = lista de ids) · autoSiguiente: pasa solo al acertar
export default function PanelEjercicio({
    modo = '2x2', mezcla = null, dificultad = 'facil', metodo = 'reduccion', opc = null, isMobile = false, compact = false,
    panelLabel = null, panelColor = '#6c5ce7', reportar = null, competitivo = false, onResultado = null, bloqueado = false, autoSiguiente = false,
}) {
    const nuevo = useCallback(() => {
        const id = modo === 'mezcla' ? pick(mezcla?.length ? mezcla : ['2x2']) : modo;
        return generarSistema(id, dificultad, opc || undefined);
    }, [modo, mezcla, dificultad, opc]);
    const clasicos = modo === 'problemas' && opc === 'clasicos';
    const idx = useRef(0);
    const [e, setE] = useState(() => (clasicos ? { ...CLASICOS[0] } : nuevo()));
    const [filas, setFilas] = useState(() => vacias(e));
    const [fb, setFb] = useState(null); // { ok, …corregir }
    const [terminal, setTerminal] = useState(null); // null | 'acierto' | 'revelado'
    const [verPasos, setVerPasos] = useState(false);
    const [graf, setGraf] = useState(false);
    const [ver3d, setVer3d] = useState(false);
    const [met, setMet] = useState(metodo);
    const [progreso, setProgreso] = useState(leerProgreso);
    const mets = metodosDe(e) || [];
    const metVisto = mets.includes(met) ? met : mets[0];
    const prob = e.tipo === 'problemas';

    const poner = (x) => { setE(x); setFilas(vacias(x)); setFb(null); setTerminal(null); setVerPasos(false); setGraf(false); setVer3d(false); };
    const irClasico = (i) => { idx.current = i; poner({ ...CLASICOS[i] }); };
    const siguiente = () => (clasicos ? irClasico((idx.current + 1) % CLASICOS.length) : poner(nuevo()));
    const informar = (resultado) => reportar?.({ modo: e.tipo, dificultad: e.id?.startsWith('p') && e.cat === 'clasicos' ? null : dificultad, resultado, problemaId: e.cat === 'clasicos' ? e.id : e.titulo });

    const registrar = () => {
        if (e.cat !== 'clasicos') return;
        const ya = progreso.solved.includes(e.id);
        const n = { solved: ya ? progreso.solved : [...progreso.solved, e.id], correctCount: progreso.correctCount + 1 };
        guardarProgreso(n); setProgreso(n);
        if (!ya) guardarRegistroLocal('ECUACION_SISTEMAS', { titulo: e.titulo, aciertos: 1, intentos: 1, porcentaje: 100, via: 'problema' });
    };
    const acabar = (ok, detalle = {}) => {
        setFb({ ...detalle, ok });
        sonar(ok);
        if (ok) registrar();
        if (competitivo) { onResultado?.(ok); setTimeout(siguiente, 800); return; }
        if (ok) {
            setTerminal('acierto'); informar('acierto'); onResultado?.(true);
            if (autoSiguiente) setTimeout(siguiente, 1100);
        } else onResultado?.(false);
    };
    const parado = !!terminal || bloqueado || (competitivo && !!fb);
    const comprobar = () => {
        if (parado) return;
        const c = corregir(e, filas);
        if (c.ilegible && !competitivo) { setFb({ ok: false, aviso: true }); return; }
        acabar(c.ok, c);
    };
    const elegir = (i) => {
        if (parado || (e.opciones && fb && !fb.ok && fb.elegida === i)) return;
        acabar(i === (e.opciones ? e.correcta : mc.correcta), { elegida: i });
    };
    const revelar = () => {
        if (!terminal) { setTerminal('revelado'); informar('revelado'); }
        setVerPasos(true);
    };

    // Mandos micro:bit (tirón de cuerda): el equipo vota entre 4 opciones
    const mc = useMemo(() => (competitivo ? opcionesMC(e) : null), [e, competitivo]);
    const { conMandos } = useMandoPregunta({ clave: e, n: mc ? mc.opciones.length : 0, correcta: mc?.correcta, elegir, activa: !!mc && !fb && !bloqueado && !terminal });
    const verMC = (conMandos && !!mc) || !!e.opciones;
    const opciones = e.opciones || mc?.opciones || [];

    const pasos = useMemo(() => pasosDe(e, metVisto), [e, metVisto]);
    const tam = compact || isMobile ? '1.35rem' : '1.75rem';
    const tarjeta = { background: 'white', padding: compact || isMobile ? 14 : 24, borderRadius: 20, boxShadow: '0 10px 20px rgba(0,0,0,0.05)', border: '2px solid #e4e7eb', flex: 1, minWidth: 0, color: '#2f3542', textAlign: 'left', fontFamily: 'inherit' };
    return (
        <div style={tarjeta}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ background: panelColor, color: 'white', padding: '6px 12px', borderRadius: 10, fontSize: 12, fontWeight: 'bold' }}>{panelLabel ? `${panelLabel} · ` : ''}{e.titulo}</span>
                {!competitivo && <button type="button" onClick={siguiente} style={{ background: '#ffa502', border: 'none', padding: '8px 14px', borderRadius: 10, color: 'white', fontWeight: 'bold', cursor: 'pointer', fontFamily: 'inherit' }}>Siguiente ➡️</button>}
            </div>

            {clasicos && (
                <div style={{ background: '#f8f9ff', border: '2px solid #e4e7fb', borderRadius: 16, padding: '10px 14px', marginBottom: 12 }}>
                    <div style={{ fontWeight: 800, color: '#4b3db3', fontSize: 14, marginBottom: 8 }}>🏆 Resueltos: {progreso.solved.length}/{CLASICOS.length}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {CLASICOS.map((p, i) => {
                            const ya = progreso.solved.includes(p.id);
                            return <button key={p.id} type="button" onClick={() => irClasico(i)} title={p.titulo} style={{ width: 30, height: 30, borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 800, border: p.id === e.id ? '3px solid #2f3542' : '2px solid transparent', background: ya ? '#2ed573' : '#dfe4ea', color: ya ? 'white' : '#57606f' }}>{ya ? '✓' : i + 1}</button>;
                        })}
                    </div>
                    {progreso.solved.length > 0 && <button type="button" onClick={() => { const n = { solved: [], correctCount: 0 }; setProgreso(n); guardarProgreso(n); }} style={{ marginTop: 8, background: 'none', border: 'none', color: '#8395a7', fontSize: 11, cursor: 'pointer', textDecoration: 'underline' }}>Reiniciar progreso</button>}
                </div>
            )}

            <p style={{ fontSize: 15, color: '#57606f', fontWeight: 600, margin: '4px 0' }}>
                {prob ? 'Lee el problema, plantea el sistema y halla las incógnitas.' : e.pregunta || (e.picto ? '¿Cuánto vale cada dibujo? Al final, calcula la última línea.' : e.opciones ? 'Clasifica el sistema.' : 'Resuelve el sistema.')}
            </p>

            <div data-copiar-zona="">
                <div style={{ textAlign: 'right' }}><CopiarEcuacion ast={astDe(e)} compacto soloTexto={!!e.picto} /></div>
                {prob
                    ? <div data-copiable="" style={{ background: '#eef2ff', border: '2px solid #c7d2fe', borderLeft: '6px solid #6c5ce7', borderRadius: 16, padding: '16px 18px', margin: '8px 0 14px', fontSize: compact || isMobile ? 15 : 18, lineHeight: 1.55, fontWeight: 600 }}>{e.enunciado}</div>
                    : <div style={{ overflowX: 'auto', margin: '8px 0 14px', borderRadius: 16, background: e.picto ? '#fffaf0' : '#f8f9ff', border: '2px solid #e4e7fb', textAlign: 'center' }}><div data-copiable="" style={{ display: 'inline-block', padding: compact ? 12 : 20 }}><VistaSistema e={e} size={tam} /></div></div>}
            </div>

            {verMC ? (
                <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
                    {opciones.map((o, i) => {
                        const acierto = terminal && i === (e.opciones ? e.correcta : mc?.correcta), fallo = fb && !fb.ok && fb.elegida === i;
                        return <button key={i} type="button" onClick={() => elegir(i)} disabled={parado} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '11px 14px', borderRadius: 12, border: `2px solid ${acierto ? '#27ae60' : fallo ? '#ff4757' : `${panelColor}66`}`, background: acierto ? '#e1f7ec' : fallo ? '#ffebeb' : 'white', fontWeight: 800, fontSize: '1.02rem', color: '#2f3542', cursor: parado ? 'default' : 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>{competitivo && <LetraMando i={i} />}{o}</button>;
                    })}
                </div>
            ) : (
                <div style={{ background: '#f1f2f6', padding: 14, borderRadius: 16, border: '1px solid #ced4da', marginBottom: 10 }}>
                    <EntradaSistema e={e} filas={filas} setFilas={(f) => { setFilas(f); if (fb && !fb.ok && !competitivo) setFb(null); }} onEnter={comprobar} disabled={parado} mal={fb && !fb.ok ? fb.mal : []} color={panelColor} compacto={compact} />
                </div>
            )}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {!verMC && <button type="button" onClick={comprobar} disabled={parado} style={{ ...btn(parado ? '#b2bec3' : '#27ae60', parado ? '#8d99a3' : '#1b7a45'), cursor: parado ? 'not-allowed' : 'pointer' }}>✅ Comprobar</button>}
                {!competitivo && !verPasos && <button type="button" onClick={terminal ? () => setVerPasos(true) : revelar} style={btn('#6c5ce7', '#4b3db3')}>{terminal ? '📋 Ver resolución' : '💡 Ver resolución paso a paso'}</button>}
                {terminal && !competitivo && <button type="button" onClick={siguiente} style={btn('#ffa502', '#b37402')}>Siguiente ➡️</button>}
            </div>

            {fb && (
                <div role="status" style={{ padding: 12, borderRadius: 14, marginTop: 14, fontWeight: 'bold', textAlign: 'center', background: fb.ok ? '#e1f7ec' : fb.aviso ? '#fff4e6' : '#ffebeb', color: fb.ok ? '#1b7a45' : fb.aviso ? '#b35c00' : '#c0392b', border: `2px solid ${fb.ok ? '#2ed573' : fb.aviso ? '#ffa502' : '#ff4757'}` }}>
                    {fb.ok ? `🎉 ¡Correcto! ${textoSolucion(e)}`
                        : fb.aviso ? 'Completa todas las casillas con números (3, −2, 1,5 o 3/2).'
                            : competitivo ? '¡Fallo! El rival tira de la cuerda.'
                                : fb.bien > 0 ? `Vas bien: ${fb.bien} ${fb.bien === 1 ? 'solución correcta' : 'soluciones correctas'}.${fb.mal?.length ? ' La marcada en rojo no lo es.' : ''}${fb.faltan > 0 && !fb.mal?.length ? ` ${fb.faltan === 1 ? 'Te falta una' : `Te faltan ${fb.faltan}`}.` : ''}`
                                    : e.descartadas?.some((d) => filas.some((f) => f.length === d.length && f.every((t, i) => String(t).replace('-', '−') === T(d[i])))) ? 'Esa pareja sale al operar, pero no cumple el sistema inicial: compruébala.'
                                        : 'No es correcto. Revísalo o mira la resolución paso a paso.'}
                </div>
            )}
            {terminal === 'revelado' && <p style={{ margin: '10px 0 0', color: '#b35c00', fontWeight: 700, fontSize: 13 }}>🔒 Has visto la solución: cuenta como visto sin resolver.</p>}

            {verPasos && (
                <div style={{ marginTop: 16, padding: compact ? 12 : 16, background: '#fffaf0', color: '#5c4408', borderRadius: 16, border: '2px solid #fbd38d', lineHeight: 1.6, fontSize: compact ? 14 : 15 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                        <b style={{ fontSize: 16 }}>📋 Resolución</b>
                        {mets.length > 1 && <span style={{ fontSize: 12, fontWeight: 700 }}>Técnica:</span>}
                        {mets.length > 1 && mets.map((m) => <button key={m} type="button" onClick={() => setMet(m)} style={{ padding: '5px 12px', borderRadius: 20, border: '2px solid #b7791f', cursor: 'pointer', fontWeight: 800, fontSize: 12, fontFamily: 'inherit', background: metVisto === m ? '#b7791f' : 'white', color: metVisto === m ? 'white' : '#b7791f' }}>{METODO_LABEL[m]}</button>)}
                    </div>
                    {e.cat === 'clasicos' && <div style={{ marginBottom: 10, overflowX: 'auto' }}><Llave filas={e.filas} size="1.15rem" /></div>}
                    <Pasos key={`${e.id}-${metVisto}`} pasos={pasos} />
                    <div style={{ marginTop: 12, background: '#e1f7ec', border: '2px solid #2ed573', borderRadius: 12, padding: '10px 14px', color: '#1b7a45', fontWeight: 700 }}>✅ {e.explicacion || textoSolucion(e)}{e.descartadas?.length ? `  (se descarta ${e.descartadas.map((s) => `(${s.map(T).join(' ; ')})`).join(', ')})` : ''}</div>
                </div>
            )}
            {(terminal || (competitivo === false && fb && e.opciones)) && e.planos && (
                <div style={{ marginTop: 12 }}>
                    <div style={{ textAlign: 'center' }}>
                        <button type="button" onClick={() => setVer3d((v) => !v)} style={{ background: 'none', border: 'none', color: '#6c5ce7', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: 15 }}>{ver3d ? '▲ Ocultar los planos' : '🧊 Ver los tres planos en 3D'}</button>
                    </div>
                    {ver3d && (
                        <Suspense fallback={<div style={{ textAlign: 'center', padding: 30, color: '#6c5ce7', fontWeight: 800 }}>Cargando el visor 3D…</div>}>
                            {e.planosNota && <div style={{ fontWeight: 800, marginBottom: 6 }}>{e.planosNota}</div>}
                            <Planos3D A={e.planos} filas={e.planos.map((f) => fila(f.slice(0, 3), f[3], ['x', 'y', 'z']))} alto={compact ? 320 : 440} />
                        </Suspense>
                    )}
                </div>
            )}
            {terminal && tieneGrafica(e) && (
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <button type="button" onClick={() => setGraf((g) => !g)} style={{ background: 'none', border: 'none', color: '#6c5ce7', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{graf ? '▲ Ocultar gráfica' : '📈 Ver solución gráfica'}</button>
                    {graf && <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6 }}><GraficaSistema e={e} /></div>}
                </div>
            )}
        </div>
    );
}
