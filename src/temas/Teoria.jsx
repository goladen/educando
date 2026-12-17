import React, { useMemo, useState } from 'react';
import { ejemplosDeTema, motorTemas as motor } from './catalogoTemas';
import { IDEAS } from './ideasTeoria';
import { barajar } from '../utils/normalizarPreguntas';
import { btn, card } from './ui';

// Ideas clave + un ejemplo resuelto de cada tipo (Matemáticas) o preguntas resueltas (resto)
export default function Teoria({ tema }) {
    const [vuelta, setVuelta] = useState(0);
    const ejemplos = useMemo(() => (tema.ejercicios ? ejemplosDeTema(tema) : []), [tema, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps
    const resueltas = useMemo(() => (tema.clase === 'banco' ? barajar(tema.preguntas).slice(0, 5) : []), [tema, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps
    const fuentes = tema.ejercicios ? [...new Set(tema.ejercicios.map(e => e.fuente))].filter(f => IDEAS[f]) : [];
    const t = tema.teoria; // temas de Física y Química: teoría y actividades de la ficha del simulador
    return (
        <div style={{ display: 'grid', gap: 14 }}>
            {t && <div style={card}>
                <h3 style={{ margin: '0 0 8px' }}>💡 Ideas clave</h3>
                {t.objetivo && <p style={{ margin: '0 0 8px', color: '#475569' }}><b>Objetivo:</b> {t.objetivo}</p>}
                {t.ideas.map(x => <p key={x} style={{ margin: '0 0 8px', lineHeight: 1.6 }}>{x}</p>)}
                {t.formulas.length > 0 && <>
                    <h4 style={{ margin: '12px 0 8px' }}>📐 Fórmulas</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{t.formulas.map(x => <span key={x} style={{ background: '#f3e8ff', color: '#6b21a8', borderRadius: 8, padding: '5px 10px', fontWeight: 700, fontFamily: 'Georgia, serif' }}>{x}</span>)}</div>
                </>}
            </div>}
            {t?.actividades.length > 0 && <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>🔬 Experimenta con el simulador</h3>
                    {t.simulador && <a href={t.simulador.ruta} style={{ ...btn('#0e7490'), padding: '6px 12px' }}>{t.simulador.nombre}</a>}
                </div>
                <ol style={{ margin: '10px 0 0', paddingLeft: 22, lineHeight: 1.6 }}>{t.actividades.map(a => <li key={a.t} style={{ marginBottom: 8 }}>{a.t}
                    {a.s && <details style={{ marginTop: 4 }}><summary style={{ cursor: 'pointer', color: '#0284c7', fontWeight: 700 }}>Ver solución</summary><span style={{ color: '#15803d' }}>{a.s}</span></details>}</li>)}</ol>
            </div>}
            {fuentes.map(f => <div key={f} style={card}><h3 style={{ margin: '0 0 8px' }}>💡 {motor.fuentes[f].nombre}</h3><ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>{IDEAS[f].filter(x => !x.startsWith('Segundo grado') || tema.ejercicios.some(e => /segundoGrado|bicuad|probAreas|Avz/.test(e.tipo))).map(x => <li key={x}>{x}</li>)}</ul></div>)}
            <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}><h3 style={{ margin: 0 }}>✅ Ejemplos resueltos</h3><button style={{ ...btn('#0284c7', false), padding: '6px 12px' }} onClick={() => setVuelta(v => v + 1)}>🔄 Otros ejemplos</button></div>
                {ejemplos.map((e, k) => <div key={`${vuelta}-${k}`} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9', overflowX: 'auto' }}>
                    <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.85rem', marginBottom: 6 }}>{e.nombre}</div>
                    {e.titulo && <div style={{ marginBottom: 6 }}>{e.titulo}</div>}
                    <motor.Enunciado ap={e.ap} size="1.3rem" /><div style={{ marginTop: 6 }}><motor.Solucion ap={e.ap} /></div>
                </div>)}
                {resueltas.map(p => <div key={p.pregunta} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>{p.pregunta} <b style={{ color: '#15803d' }}>→ {p.respuesta}</b></div>)}
            </div>
        </div>
    );
}
