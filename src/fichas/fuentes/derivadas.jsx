// ─────────────────────────────────────────────────────────────────────────────
//  Fichas · Derivadas (mismos generadores que la app: src/derivadas/)
//  Los ejercicios se guardan en Firestore: las funciones de las gráficas van
//  como texto (aParseable) y se vuelven a leer al dibujar.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { TIPOS } from '../../derivadas/ejercicios.js';
import { parsear, aParseable, aTexto } from '../../derivadas/simbolico.js';
import Grafica from '../../derivadas/Graficas.jsx';

const DERIVAR = ['potencias', 'polinomios', 'expLog', 'trigo', 'producto', 'cociente', 'cadenaPot', 'cadenaFun', 'mixtas', 'logaritmica'];
const TITULOS = {
    potencias: 'Deriva estas potencias y raíces', polinomios: 'Deriva estas funciones', expLog: 'Deriva estas funciones exponenciales y logarítmicas', trigo: 'Deriva estas funciones trigonométricas',
    producto: 'Deriva usando la regla del producto', cociente: 'Deriva usando la regla del cociente', cadenaPot: 'Deriva usando la regla de la cadena', cadenaFun: 'Deriva estas funciones compuestas',
    mixtas: 'Deriva estas funciones', logaritmica: 'Deriva por derivación logarítmica',
    pendiente: 'Lee en la gráfica el valor de la derivada', signo: 'Observa la gráfica y responde', graficaDerivada: 'Relaciona la gráfica de f con la de f′', tvm: 'Calcula la tasa de variación media',
    valor: 'Calcula el valor de la derivada en el punto', tangente: 'Halla la recta tangente', horizontal: 'Busca los puntos de tangente horizontal', monotonia: 'Estudia el crecimiento y los extremos relativos',
    movimiento: 'Velocidad y aceleración', optimizacion: 'Problemas de optimización',
};
const FORMATO = {
    pendiente: { cols: 2, alto: 40, max: 6 }, signo: { cols: 2, alto: 30, max: 6 }, graficaDerivada: { cols: 1, alto: 30, max: 4 }, tvm: { cols: 2, alto: 80, max: 6 },
    valor: { cols: 2, alto: 90, max: 10 }, tangente: { cols: 2, alto: 140, max: 8 }, horizontal: { cols: 2, alto: 120, max: 8 }, monotonia: { cols: 2, alto: 160, max: 6 },
    movimiento: { cols: 1, alto: 130, max: 6 }, optimizacion: { cols: 1, alto: 170, max: 6 },
};

// Gráfica guardable: funciones como texto
const grafTxt = (g) => g && { ...g, fns: g.fns.map(({ n, color, nombre, dash }) => ({ tx: aParseable(n), color, nombre: nombre || '', dash: !!dash })) };
const grafViva = (g) => ({ ...g, fns: (g.fns || []).map((f) => { try { return { ...f, n: parsear(f.tx) }; } catch { return { ...f, f: () => NaN }; } }) });

// Pasos de la app → pasos de las fichas ({ t, m: [...] })
const pasoFicha = (p) => (p.fin ? null : {
    t: `${p.niv ? `${'  '.repeat(p.niv - 1)}↳ ` : ''}${p.etq ? `${p.etq}: ` : ''}${p.t || ''}`,
    m: [...(p.m || []), ...(p.res ? [`= ${p.res}`] : [])],
});

const respuesta = (q) => {
    if (q.tipo === 'expr') return { etiqueta: q.etiqueta, tipo: 'expr', v: aParseable(q.v), placeholder: 'escribe la expresión' };
    if (q.tipo === 'num') return { etiqueta: q.etiqueta, tipo: 'num', v: Math.round(q.v * 10000) / 10000, unidad: q.unidad || '', tol: Number.isInteger(q.v) ? 0.01 : 0.011 };
    if (q.tipo === 'grafica') return { etiqueta: 'Gráfica', tipo: 'opcion', opciones: q.letras, v: q.v };
    return { etiqueta: q.etiqueta || '', tipo: 'opcion', opciones: q.opciones, v: q.v };
};

function aFicha(id, ej) {
    const pasos = (ej.pasos || []).map(pasoFicha).filter(Boolean);
    const r = ej.r.map(respuesta);
    const base = { sm: ej.sm || '', s: ej.s, pasos, r };
    if (DERIVAR.includes(id)) return { ...base, e: aTexto(ej.m), m: ej.m };
    const opciones = ej.r.find((q) => q.tipo === 'grafica')?.opciones.map((g) => ({ et: g.et, ...grafTxt(g) }));
    const v = { texto: ej.e, graf: grafTxt(ej.graf) || null, opciones: opciones || null, grafSol: grafTxt(ej.grafSol) || null, enSolucion: !!ej.grafSol };
    if (ej.m) return { ...base, e: `${ej.e} ${aTexto(ej.m)}`, m: ej.m, v };
    if (ej.graf || opciones) return { ...base, e: ej.e, v: { ...v, oculto: true } };
    return { ...base, e: ej.e, largo: true, v: { ...v, texto: '', soloSolucion: true } };
}
// Firestore no admite undefined
const guardable = (o) => JSON.parse(JSON.stringify(o));

const Visual = ({ ap, size = '1.3rem', solucion }) => {
    const v = ap.v || {};
    if (solucion) return v.grafSol ? <div style={{ maxWidth: 300 }}><Grafica graf={grafViva(v.grafSol)} ancho={300} alto={190} /></div> : null;
    return (
        // Ancho fijo: el texto no debe medir «a lo ancho» (el motor decidiría un apartado por línea)
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: v.opciones ? 540 : 300, maxWidth: '100%' }}>
            {v.texto && <div style={{ fontSize: `calc(${size} * 0.62)`, fontWeight: 700, color: '#2c3e50', lineHeight: 1.45 }}>{v.texto}</div>}
            {v.graf && <div style={{ maxWidth: 290 }}><Grafica graf={grafViva(v.graf)} ancho={290} alto={185} /></div>}
            {v.opciones && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{v.opciones.map((g) => (
                <div key={g.et} style={{ width: 170, textAlign: 'center' }}>
                    <div style={{ fontWeight: 900, color: '#7c3aed' }}>{g.et}</div>
                    <Grafica graf={grafViva(g)} ancho={170} alto={120} mini />
                </div>))}</div>}
        </div>
    );
};

export const DERIVADAS = {
    id: 'derivadas', nombre: 'Derivadas', emoji: '📈', color: '#ea580c', etapas: ['bach'],
    desc: 'Derivadas inmediatas, producto, cociente, regla de la cadena y derivación logarítmica; problemas con gráficas (pendiente, signo de f′, gráfica de f′, TVM), recta tangente, extremos, movimiento y optimización',
    Visual,
    tipos: Object.fromEntries(TIPOS.map((t) => {
        const f = FORMATO[t.id] || { cols: 2, alto: 75, max: 12 };
        return [t.id, {
            label: t.label, titulo: TITULOS[t.id] || t.label, cols: f.cols, alto: f.alto, max: f.max,
            niveles: t.id === 'logaritmica' ? false : undefined,
            gen: (nv) => guardable(aFicha(t.id, t.gen(nv))),
        }];
    })),
};
