// 🧮 Cálculo PiKT (PiLive por defecto): elegir operaciones, nivel, nº de preguntas y tiempo.
import React, { useMemo, useState } from 'react';
import { CONFIG_CALCULO_DEFECTO, NIVELES_CALCULO, OPERACIONES_CALCULO, preguntaCalculo, recursoCalculo } from '../utils/calculoPiLive';

const LS = 'pikt_calculo_pilive';
const NUMS = [5, 8, 10, 15, 20, 30];
const TIEMPOS = [20, 30, 45, 60, 90, 120];
const leer = () => {
  try {
    const c = { ...CONFIG_CALCULO_DEFECTO, ...JSON.parse(localStorage.getItem(LS) || '{}') };
    c.ops = (Array.isArray(c.ops) ? c.ops : []).filter((o) => OPERACIONES_CALCULO.some(([k]) => k === o));
    if (![0, 1, 2].includes(c.nivel)) c.nivel = 1;
    if (!NUMS.includes(c.numPreguntas)) c.numPreguntas = 10;
    if (!TIEMPOS.includes(c.tiempo)) c.tiempo = 30;
    return c;
  } catch { return CONFIG_CALCULO_DEFECTO; }
};

export default function ModalCalculoPiLive({ color = '#9C27B0', t = (x) => x, onJugar, onClose }) {
  const [c, setC] = useState(leer);
  const pon = (x) => setC((p) => ({ ...p, ...x }));
  const ejemplos = useMemo(() => c.ops.map((o) => preguntaCalculo(o, c.nivel)).filter(Boolean).map((p) => p.pregunta), [c.ops, c.nivel]);
  const todas = c.ops.length === OPERACIONES_CALCULO.length;
  const jugar = () => {
    try { localStorage.setItem(LS, JSON.stringify(c)); } catch { /* sin almacenamiento */ }
    onJugar(recursoCalculo(c));
  };
  const chip = (on) => ({ padding: '9px 12px', borderRadius: 10, border: `2px solid ${on ? color : '#cbd5e1'}`, background: on ? `${color}18` : '#fff', color: '#0f172a', fontWeight: 700, fontSize: 14, cursor: 'pointer', textAlign: 'left' });
  return (
    <div style={st.fondo} onClick={onClose}>
      <div style={st.ventana} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h2 style={{ margin: 0, flex: 1, color }}>🧮 {t('Cálculo PiKT')}</h2>
          <button onClick={onClose} aria-label={t('Cerrar')} style={st.cerrar}>✕</button>
        </div>
        <p style={{ color: '#475569', fontSize: 14, margin: '8px 0 12px' }}>{t('Operaciones nuevas en cada partida. Todas las respuestas son números de 0 a 99: sirve en cualquier forma de jugar.')}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
          {OPERACIONES_CALCULO.map(([k, txt]) => {
            const on = c.ops.includes(k);
            return <button key={k} aria-pressed={on} style={chip(on)} onClick={() => pon({ ops: on ? c.ops.filter((o) => o !== k) : [...c.ops, k] })}>{on ? '✅' : '⬜'} {t(txt)}</button>;
          })}
        </div>
        <button onClick={() => pon({ ops: todas ? [] : OPERACIONES_CALCULO.map(([k]) => k) })} style={{ border: 'none', background: 'none', color, fontWeight: 700, cursor: 'pointer', padding: '8px 0' }}>{todas ? t('Quitar todas') : t('Marcar todas')}</button>
        <div style={{ display: 'flex', gap: 8 }}>
          {NIVELES_CALCULO.map((n, i) => <button key={n} aria-pressed={c.nivel === i} style={{ ...chip(c.nivel === i), flex: 1, textAlign: 'center' }} onClick={() => pon({ nivel: i })}>{t(n)}</button>)}
        </div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 12 }}>
          <label style={st.label}>{t('Preguntas')} <select style={st.sel} value={c.numPreguntas} onChange={(e) => pon({ numPreguntas: Number(e.target.value) })}>{NUMS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <label style={st.label}>{t('Tiempo por pregunta')} <select style={st.sel} value={c.tiempo} onChange={(e) => pon({ tiempo: Number(e.target.value) })}>{TIEMPOS.map((n) => <option key={n} value={n}>{n} s</option>)}</select></label>
        </div>
        {ejemplos.length > 0 && (
          <div style={st.ejemplos}><b>{t('Por ejemplo')}:</b> {ejemplos.map((e, i) => <span key={i} translate="no" style={{ display: 'inline-block', margin: '0 12px 2px 4px', whiteSpace: 'nowrap' }}>{e}</span>)}</div>
        )}
        <button disabled={!c.ops.length} onClick={jugar} style={{ ...st.boton, background: c.ops.length ? color : '#94a3b8', cursor: c.ops.length ? 'pointer' : 'not-allowed' }}>
          {c.ops.length ? t('Elegir forma de jugar →') : t('Marca al menos una operación')}
        </button>
      </div>
    </div>
  );
}

const st = {
  fondo: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 12 },
  ventana: { background: '#fff', color: '#0f172a', padding: 22, borderRadius: 20, width: '100%', maxWidth: 560, maxHeight: '94vh', overflowY: 'auto', boxSizing: 'border-box' },
  cerrar: { border: 'none', background: '#f1f5f9', color: '#0f172a', borderRadius: 10, width: 36, height: 36, cursor: 'pointer' },
  label: { fontWeight: 700, fontSize: 14 },
  sel: { padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 15, background: '#fff', color: '#0f172a' },
  ejemplos: { marginTop: 12, background: '#f1f5f9', borderRadius: 10, padding: '8px 12px', fontSize: 14, color: '#334155' },
  boton: { marginTop: 14, width: '100%', padding: 14, border: 'none', borderRadius: 12, color: '#fff', fontWeight: 800, fontSize: 17 },
};
