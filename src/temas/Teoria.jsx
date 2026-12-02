import React, { useMemo, useState } from 'react';
import { ejemplosDeTema, motorMathWorld as motor } from './catalogoTemas';
import { IDEAS } from './ideasTeoria';
import { barajar } from '../utils/normalizarPreguntas';
import { btn, card } from './ui';

// Ideas clave + un ejemplo resuelto de cada tipo (Matemáticas) o preguntas resueltas (resto)
export default function Teoria({ tema }) {
    const [vuelta, setVuelta] = useState(0);
    const ejemplos = useMemo(() => (tema.clase === 'mates' ? ejemplosDeTema(tema) : []), [tema, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps
    const resueltas = useMemo(() => (tema.clase === 'banco' ? barajar(tema.preguntas).slice(0, 5) : []), [tema, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps
    const fuentes = tema.clase === 'mates' ? [...new Set(tema.ejercicios.map(e => e.fuente))].filter(f => IDEAS[f]) : [];
    return (
        <div style={{ display: 'grid', gap: 14 }}>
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
