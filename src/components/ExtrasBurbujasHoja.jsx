import { useState } from 'react';
import { Calculator, Star, Plus, X, CheckCircle, AlertOctagon, ChevronDown, ChevronRight } from 'lucide-react';

// Extras por hoja del editor de Burbujas (antes solo en el editor PRO de Burbujas/Pikatron):
//  · Generador de operaciones → hoja.mathConfig  (activo si mathCount > 0)
//  · Pregunta especial        → hoja.preguntaEspecial { activo, enunciado, correctas[], incorrectas[] }
// Mismo formato que EditorProBurbujasPikatron: lo leen CazaBurbujas, Pikatron, Bunker y Plataformas.

const MATH_DEFECTO = { mathCount: 0, mathTime: 30, mathPuntosMax: 30, mathPuntosMin: 20, mathMin: 1, mathMax: 10, mathTypes: ['POSITIVOS'], mathOps: ['SUMA'] };
const TIPOS = [['POSITIVOS', 'Positivos'], ['NEGATIVOS', 'Negativos'], ['DECIMALES', 'Decimales'], ['FRACCIONES', 'Fracciones']];
const OPS = [['SUMA', '+ Suma'], ['RESTA', '− Resta'], ['MULT', '× Multiplicación'], ['DIV', '÷ División']];

const num = v => (v === '' ? 0 : parseInt(v) || 0);

export default function ExtrasBurbujasHoja({ hoja, onChange }) {
    const [tempCorrecta, setTempCorrecta] = useState('');
    const [tempIncorrecta, setTempIncorrecta] = useState('');
    // Minimizados por defecto: la mayoría no los usa
    const [abiertoGen, setAbiertoGen] = useState(false);
    const [abiertoEsp, setAbiertoEsp] = useState(false);
    if (!hoja) return null;

    // ── Generador de operaciones ──
    const mc = hoja.mathConfig;
    const mcv = { ...MATH_DEFECTO, ...(mc || {}) };
    const nGen = parseInt(mcv.mathCount || 0) || 0;
    const setMath = (k, v) => onChange({ ...hoja, mathConfig: { ...MATH_DEFECTO, ...(mc || {}), [k]: v } });
    const toggleMath = (k, v) => {
        const arr = (mcv[k] || []);
        setMath(k, arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
    };

    // ── Pregunta especial ──
    const esp = hoja.preguntaEspecial || { activo: false, enunciado: '', correctas: [], incorrectas: [] };
    // Activa solo si tiene enunciado y al menos una correcta (si no, no sale en el juego)
    const setEsp = (cambios) => {
        const n = { enunciado: '', correctas: [], incorrectas: [], ...esp, ...cambios };
        n.activo = !!String(n.enunciado || '').trim() && (n.correctas || []).length > 0;
        onChange({ ...hoja, preguntaEspecial: n });
    };
    const addItem = (tipo) => {
        const raw = tipo === 'correctas' ? tempCorrecta : tempIncorrecta;
        const nuevos = raw.split(',').map(v => v.trim()).filter(Boolean);
        if (!nuevos.length) return;
        setEsp({ [tipo]: [...(esp[tipo] || []), ...nuevos] });
        if (tipo === 'correctas') setTempCorrecta(''); else setTempIncorrecta('');
    };
    const quitarItem = (tipo, i) => setEsp({ [tipo]: (esp[tipo] || []).filter((_, j) => j !== i) });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {/* GENERADOR */}
            <div style={{ ...st.bloque, background: abiertoGen ? '#EBF5FB' : 'white', borderColor: '#3498db', padding: abiertoGen ? 15 : 0 }}>
                <div onClick={() => setAbiertoGen(v => !v)} style={{ ...st.cabecera, cursor: 'pointer', marginBottom: abiertoGen ? 12 : 0, padding: abiertoGen ? 0 : '10px 14px' }}>
                    <b style={{ color: '#2471A3', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {abiertoGen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}<Calculator size={18} /> Generador de operaciones (opcional)
                    </b>
                    <span style={{ fontSize: 13, color: nGen > 0 ? '#2471A3' : '#999', fontWeight: 'bold' }}>{nGen > 0 ? `${nGen} operaciones` : 'Desactivado (0)'}</span>
                </div>
                {abiertoGen && (<>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 10 }}>
                        <Campo label="Operaciones a crear (0 = no)" value={mcv.mathCount} onChange={v => setMath('mathCount', Math.max(0, num(v)))} />
                        <Campo label="Tiempo (s)" value={mcv.mathTime} onChange={v => setMath('mathTime', num(v))} />
                        <Campo label="Pts máx" value={mcv.mathPuntosMax} onChange={v => setMath('mathPuntosMax', num(v))} />
                        <Campo label="Pts mín" value={mcv.mathPuntosMin} onChange={v => setMath('mathPuntosMin', num(v))} />
                    </div>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 10 }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <label style={st.label}>Tipos de números</label>
                            <div style={st.checks}>{TIPOS.map(([k, t]) => <label key={k}><input type="checkbox" checked={!!mcv.mathTypes?.includes(k)} onChange={() => toggleMath('mathTypes', k)} /> {t}</label>)}</div>
                        </div>
                        <div style={{ flex: 1, minWidth: 200 }}>
                            <label style={st.label}>Operaciones</label>
                            <div style={st.checks}>{OPS.map(([k, t]) => <label key={k}><input type="checkbox" checked={!!mcv.mathOps?.includes(k)} onChange={() => toggleMath('mathOps', k)} /> {t}</label>)}</div>
                        </div>
                    </div>
                    <label style={st.label}>Rango de números (mín - máx)</label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <input type="number" value={mcv.mathMin} onChange={e => setMath('mathMin', num(e.target.value))} style={{ ...st.input, width: 80 }} />
                        <span>a</span>
                        <input type="number" value={mcv.mathMax} onChange={e => setMath('mathMax', num(e.target.value))} style={{ ...st.input, width: 80 }} />
                    </div>
                </>)}
            </div>

            {/* PREGUNTA ESPECIAL */}
            <div style={{ ...st.bloque, background: abiertoEsp ? '#FEF5E7' : 'white', borderColor: '#e67e22', padding: abiertoEsp ? 15 : 0 }}>
                <div onClick={() => setAbiertoEsp(v => !v)} style={{ ...st.cabecera, cursor: 'pointer', marginBottom: abiertoEsp ? 12 : 0, padding: abiertoEsp ? 0 : '10px 14px' }}>
                    <b style={{ color: '#d35400', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {abiertoEsp ? <ChevronDown size={18} /> : <ChevronRight size={18} />}<Star size={18} fill={esp.activo ? '#e67e22' : 'none'} /> Pregunta especial (opcional): varias respuestas correctas
                    </b>
                    <span style={{ fontSize: 13, color: esp.activo ? '#d35400' : '#999', fontWeight: 'bold' }}>{esp.activo ? 'Activada' : 'Desactivada'}</span>
                </div>
                {abiertoEsp && (<>
                    {esp.activo && (
                        <button onClick={() => onChange({ ...hoja, preguntaEspecial: { activo: false, enunciado: '', correctas: [], incorrectas: [] } })} style={{ ...st.quitar, marginBottom: 8 }}>Vaciar pregunta especial</button>
                    )}
                    <p style={{ margin: '0 0 10px', fontSize: 12, color: '#7f8c8d' }}>Se activa sola al poner un enunciado y al menos una respuesta correcta.</p>
                    <label style={st.label}>Enunciado</label>
                    <input placeholder="Ej: Números primos, Múltiplos de 5, Palabras agudas..." value={esp.enunciado || ''} onChange={e => setEsp({ enunciado: e.target.value })}
                        style={{ ...st.input, fontWeight: 'bold', border: '2px solid #f39c12', marginBottom: 12 }} />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                        {[['correctas', 'Respuestas correctas', '#2ecc71', '#eafaf1', CheckCircle, tempCorrecta, setTempCorrecta],
                          ['incorrectas', 'Respuestas incorrectas', '#e74c3c', '#fdedec', AlertOctagon, tempIncorrecta, setTempIncorrecta]].map(([tipo, titulo, color, fondo, Icono, val, setVal]) => (
                            <div key={tipo} style={{ background: fondo, padding: 12, borderRadius: 10, border: `1px solid ${color}` }}>
                                <div style={{ fontWeight: 'bold', color, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}><Icono size={16} /> {titulo}</div>
                                <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
                                    <input placeholder="Añadir (separa con comas)..." value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && addItem(tipo)} style={st.input} />
                                    <button onClick={() => addItem(tipo)} style={{ background: color, color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', padding: '0 10px' }}><Plus size={18} /></button>
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                    {(esp[tipo] || []).map((txt, i) => (
                                        <span key={i} style={{ background: 'white', padding: '4px 10px', borderRadius: 15, fontSize: 13, border: `1px solid ${color}`, display: 'flex', alignItems: 'center', gap: 5 }}>
                                            {txt} <X size={14} style={{ cursor: 'pointer', color: '#aaa' }} onClick={() => quitarItem(tipo, i)} />
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </>)}
            </div>
        </div>
    );
}

function Campo({ label, value, onChange }) {
    return (
        <div>
            <label style={st.label}>{label}</label>
            <input type="number" value={value ?? ''} onChange={e => onChange(e.target.value)} style={st.input} />
        </div>
    );
}

const st = {
    bloque: { padding: 15, borderRadius: 12, border: '2px solid' },
    bloqueVacio: { padding: 12, borderRadius: 12, border: '2px dashed', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 'bold', opacity: 0.8, background: 'white' },
    cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    quitar: { background: 'none', border: 'none', color: '#c0392b', cursor: 'pointer', fontWeight: 'bold' },
    label: { display: 'block', fontSize: 12, fontWeight: 'bold', color: '#555', marginBottom: 4 },
    input: { width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box' },
    checks: { display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 14 },
};
