import React, { useMemo, useState } from 'react';
import { renderMath } from '../utils/MathRender';
import { derivar, simp, M } from './simbolico.js';
import { EntradaExpr, PasosD, ExploradorTangente, analizar, caja, chip, C } from './UIDerivadas.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  🧮 Calculadora de derivadas: escribe f(x) y sale la derivada paso a paso,
//  con la regla de cada paso, la segunda derivada y la gráfica con la tangente.
// ─────────────────────────────────────────────────────────────────────────────
const EJEMPLOS = ['3x^4 - 2x^2 + 5', 'x^2 sen x', '(x^2+1)/(x-1)', 'sqrt(3x+1)', 'e^(x^2)', 'ln(x^2+1)', '(2x-1)^3', 'x e^x', 'sen^2 x', 'x^x'];

export default function Calculadora({ inicial = 'x^2 sen x' }) {
    const [texto, setTexto] = useState(inicial);
    const [orden, setOrden] = useState(1);
    const [verGraf, setVerGraf] = useState(true);
    const { n, error } = analizar(texto);
    const res = useMemo(() => {
        if (!n) return null;
        try {
            const r1 = derivar(n);
            if (orden === 1) return { ...r1, f: n };
            const r2 = derivar(simp(r1.d));
            return { d: r2.d, pasos: r2.pasos.map((p) => (p.fin ? { ...p, m: [`f''(x) = ${M(r2.d)}`] } : p)), f: n, d1: r1.d };
        } catch (e) { return { error: e.message }; }
    }, [n, orden]);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={caja}>
                <EntradaExpr etiqueta="f(x) =" valor={texto} onCambio={setTexto} ancho={360} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{EJEMPLOS.map((e) => <button key={e} onClick={() => setTexto(e)} style={{ ...chip(false, '#7c3aed'), padding: '4px 10px' }}>{e}</button>)}</div>
                <p style={{ margin: '10px 0 0', fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Potencias con ^ (x^3), raíz con √ o sqrt( ), funciones sen, cos, tg, ln, log, e^( ), arcsen, arctg. Los paréntesis cuentan: e^(2x) no es lo mismo que e^2x.</p>
            </div>
            {n && res && !res.error && (
                <div style={caja}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                        <button onClick={() => setOrden(1)} style={chip(orden === 1, C)}>Primera derivada f′</button>
                        <button onClick={() => setOrden(2)} style={chip(orden === 2, C)}>Segunda derivada f″</button>
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 10, overflowX: 'auto' }}>{renderMath(`f(x) = ${M(n)}`, false, '1.3rem')}</div>
                    {orden === 2 && <div style={{ fontWeight: 700, color: '#475569', marginBottom: 8, overflowX: 'auto' }}>Se deriva la primera derivada: {renderMath(`f'(x) = ${M(res.d1)}`, false, '1.1rem')}</div>}
                    <PasosD key={`${texto}|${orden}`} pasos={res.pasos} inicial={99} />
                </div>
            )}
            {res?.error && <div style={{ ...caja, color: '#b91c1c', fontWeight: 700 }}>⚠ {res.error}</div>}
            {!n && !error && <div style={{ ...caja, color: '#64748b' }}>Escribe una función para derivarla.</div>}
            {n && res && !res.error && <div style={caja}>
                <button onClick={() => setVerGraf(!verGraf)} style={chip(verGraf, '#2563eb')}>📈 {verGraf ? 'Ocultar' : 'Ver'} la gráfica con la recta tangente</button>
                {verGraf && <div style={{ marginTop: 12 }}><ExploradorTangente key={texto} f={n} /></div>}
            </div>}
        </div>
    );
}
