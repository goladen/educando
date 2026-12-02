// Partida configurable de Sistemas de ecuaciones: presets por curso o mezcla propia,
// contrarreloj o sin tiempo, y de 1 a 4 pantallas a la vez con su marcador.
import React, { useCallback, useEffect, useState } from 'react';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import winSoundFile from '../assets/applause-small-audience-97257.mp3';
import { FAMILIAS } from './motorSistemas.js';
import { DIFICULTADES, PRESETS, TIPOS_MEZCLA } from './configSistemas.js';
import PanelEjercicio from './PanelEjercicio.jsx';

const COLORES = ['#3498db', '#e74c3c', '#27ae60', '#8e44ad'];
const TIEMPOS = [120, 300, 600, 900, 1800, 0];
const chip = (on, color) => ({ padding: '8px 14px', borderRadius: 20, border: `2px solid ${color}`, background: on ? color : 'white', color: on ? 'white' : color, fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'inherit' });
const caja = { background: 'white', borderRadius: 20, padding: 18, border: '2px solid #e4e7eb', marginBottom: 14, textAlign: 'center' };
const tit = { fontWeight: 800, color: '#57606f', fontSize: '0.85rem', marginBottom: 10 };
const fila = { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' };
const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function PartidaSistemas({ isMobile, reportar }) {
    const [cfg, setCfg] = useState({ mezcla: PRESETS[0].mezcla, dif: 'facil', tiempo: 600, pantallas: 1, preset: 'p2' });
    const [fase, setFase] = useState('config'); // config | jugando | fin
    const [seg, setSeg] = useState(0);
    const [marcas, setMarcas] = useState([]); // [{ ok, mal }]
    const set = (o) => setCfg((c) => ({ ...c, ...o }));

    const empezar = () => { setMarcas(Array.from({ length: cfg.pantallas }, () => ({ ok: 0, mal: 0 }))); setSeg(0); setFase('jugando'); };
    const fin = useCallback(() => setFase('fin'), []);
    useEffect(() => {
        if (fase !== 'jugando') return undefined;
        const t = setInterval(() => setSeg((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, [fase]);
    useEffect(() => { if (fase === 'jugando' && cfg.tiempo && seg >= cfg.tiempo) fin(); }, [seg, fase, cfg.tiempo, fin]);
    useEffect(() => {
        if (fase !== 'fin') return;
        const ok = marcas.reduce((s, m) => s + m.ok, 0), tot = ok + marcas.reduce((s, m) => s + m.mal, 0);
        try { const a = new Audio(winSoundFile); a.volume = 0.5; a.play().catch(() => {}); } catch { /* sin sonido */ }
        if (tot) guardarRegistroLocal('ECUACION_SISTEMAS', { titulo: 'Partida de sistemas', aciertos: ok, intentos: tot, porcentaje: Math.round((ok / tot) * 100), via: 'partida' });
    }, [fase]); // eslint-disable-line react-hooks/exhaustive-deps
    const marcar = (i) => (ok) => setMarcas((l) => l.map((m, k) => (k === i ? { ok: m.ok + (ok ? 1 : 0), mal: m.mal + (ok ? 0 : 1) } : m)));

    if (fase === 'config') return (
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
            <div style={caja}>
                <div style={tit}>Elige un curso (o monta tu propia mezcla más abajo)</div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${isMobile ? 140 : 190}px, 1fr))`, gap: 10 }}>
                    {PRESETS.map((p) => (
                        <button key={p.id} type="button" onClick={() => set({ preset: p.id, mezcla: p.mezcla, dif: p.dif })}
                            style={{ padding: 12, borderRadius: 16, border: `3px solid ${p.color}`, background: cfg.preset === p.id ? p.color : 'white', color: cfg.preset === p.id ? 'white' : p.color, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.6rem' }}>{p.icon}</div>
                            <div style={{ fontWeight: 900 }}>{p.label}</div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{p.desc}</div>
                        </button>
                    ))}
                </div>
            </div>
            <div style={caja}>
                <div style={tit}>Tipos de sistemas</div>
                {FAMILIAS.map((f) => {
                    const ts = TIPOS_MEZCLA.filter((t) => t.fam === f.id);
                    return <div key={f.id} style={{ ...fila, marginBottom: 8 }}>{ts.map((t) => <button key={t.id} type="button" style={chip(cfg.mezcla.includes(t.id), f.color)} onClick={() => set({ preset: null, mezcla: cfg.mezcla.includes(t.id) ? cfg.mezcla.filter((m) => m !== t.id) : [...cfg.mezcla, t.id] })}>{t.label}</button>)}</div>;
                })}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 14 }}>
                <div style={caja}><div style={tit}>Dificultad</div><div style={fila}>{DIFICULTADES.map((d) => <button key={d.id} type="button" style={chip(cfg.dif === d.id, d.color)} onClick={() => set({ dif: d.id })}>{d.label}</button>)}</div></div>
                <div style={caja}><div style={tit}>Tiempo</div><div style={fila}>{TIEMPOS.map((t) => <button key={t} type="button" style={chip(cfg.tiempo === t, '#0984e3')} onClick={() => set({ tiempo: t })}>{t ? `${t / 60} min` : '∞ Sin tiempo'}</button>)}</div></div>
                {!isMobile && <div style={caja}><div style={tit}>Pantallas a la vez</div><div style={fila}>{[1, 2, 3, 4].map((n) => <button key={n} type="button" style={chip(cfg.pantallas === n, '#6c5ce7')} onClick={() => set({ pantallas: n })}>{n}</button>)}</div></div>}
            </div>
            <div style={{ textAlign: 'center' }}>
                <button type="button" disabled={!cfg.mezcla.length} onClick={empezar} style={{ padding: '16px 44px', fontSize: '1.15rem', fontWeight: 900, color: 'white', background: cfg.mezcla.length ? '#6c5ce7' : '#b2bec3', border: 'none', borderRadius: 18, cursor: cfg.mezcla.length ? 'pointer' : 'not-allowed', boxShadow: '0 5px 0 #4b3db3', fontFamily: 'inherit' }}>▶ Empezar</button>
            </div>
        </div>
    );

    if (fase === 'fin') {
        const mejor = Math.max(...marcas.map((m) => m.ok));
        return (
            <div style={{ ...caja, maxWidth: 560, margin: '0 auto' }}>
                <h2 style={{ margin: '0 0 6px', color: '#2f3542' }}>🏁 Partida terminada</h2>
                <div style={{ color: '#57606f', marginBottom: 14 }}>Tiempo: {reloj(seg)}</div>
                {marcas.map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', borderRadius: 12, background: `${COLORES[i]}18`, color: '#2f3542', fontWeight: 800, marginBottom: 8 }}>
                        <span>{marcas.length > 1 ? `Pantalla ${i + 1}` : 'Resultado'}{marcas.length > 1 && m.ok === mejor && mejor > 0 ? ' 🏆' : ''}</span>
                        <span>✅ {m.ok} resueltos · ❌ {m.mal} fallos</span>
                    </div>
                ))}
                <div style={{ ...fila, marginTop: 12 }}>
                    <button type="button" style={chip(true, '#6c5ce7')} onClick={empezar}>🔁 Otra partida</button>
                    <button type="button" style={chip(false, '#6c5ce7')} onClick={() => setFase('config')}>⚙️ Cambiar opciones</button>
                </div>
            </div>
        );
    }

    const n = isMobile ? 1 : cfg.pantallas;
    return (
        <div>
            <div style={{ ...fila, alignItems: 'center', marginBottom: 12, fontWeight: 900, color: '#2f3542', fontSize: '1.1rem' }}>
                <span style={{ background: 'white', padding: '8px 18px', borderRadius: 20, border: '2px solid #e4e7eb', color: cfg.tiempo && cfg.tiempo - seg <= 20 ? '#d63031' : '#2f3542' }}>⏱ {reloj(cfg.tiempo ? Math.max(0, cfg.tiempo - seg) : seg)}</span>
                {marcas.map((m, i) => <span key={i} style={{ background: COLORES[i], color: 'white', padding: '8px 16px', borderRadius: 20 }}>{n > 1 ? `${i + 1}: ` : ''}✅ {m.ok} · ❌ {m.mal}</span>)}
                <button type="button" style={chip(false, '#d63031')} onClick={fin}>🏁 Terminar</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: n === 1 ? '1fr' : n === 3 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))', gap: 14, alignItems: 'start', maxWidth: n === 1 ? 800 : 'none', margin: '0 auto' }}>
                {Array.from({ length: n }, (_, i) => (
                    <PanelEjercicio key={i} modo="mezcla" mezcla={cfg.mezcla} dificultad={cfg.dif} compact={n > 1} isMobile={isMobile} panelLabel={n > 1 ? `Pantalla ${i + 1}` : null} panelColor={COLORES[i]} reportar={n === 1 ? reportar : null} onResultado={marcar(i)} autoSiguiente />
                ))}
            </div>
        </div>
    );
}
