import React, { useMemo, useRef, useState } from 'react';
import { generarPdfBloques } from '../utils/pdfBloques';
import { renderMath } from '../utils/MathRender';
import { parsear, derivada, evaluar, M } from './simbolico.js';
import { tipoDe, fmt, ventanaDe } from './ejercicios.js';
import Grafica from './Graficas.jsx';
import { PasosD, ExploradorTangente, caja, chip, C } from './UIDerivadas.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  📖 TEORÍA de derivadas: de la tasa de variación a la optimización, con
//  gráficas que se mueven y ejemplos resueltos que cambian cada vez.
// ─────────────────────────────────────────────────────────────────────────────
const Mt = ({ children, size = '1.15rem' }) => <div style={{ margin: '6px 0 6px 10px', overflowX: 'auto' }}>{renderMath(children, false, size)}</div>;
const Recuadro = ({ children, color = C }) => <div style={{ background: `${color}12`, borderLeft: `5px solid ${color}`, borderRadius: 10, padding: '10px 14px', margin: '10px 0', fontWeight: 600 }}>{children}</div>;
const P = ({ children }) => <p style={{ margin: '8px 0', lineHeight: 1.55, fontWeight: 500 }}>{children}</p>;

// Ejemplo resuelto que cambia: usa los mismos generadores que la práctica
function Ejemplo({ tipo, nivel = 1, titulo = 'Ejemplo resuelto' }) {
    const [k, setK] = useState(0);
    const [nv, setNv] = useState(nivel);
    const ej = useMemo(() => tipoDe(tipo).gen(nv), [tipo, nv, k]); // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div style={{ border: '2px dashed #fdba74', borderRadius: 14, padding: 12, margin: '12px 0', background: '#fffbf5' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <b style={{ color: C, marginRight: 6 }}>✏️ {titulo}</b>
                {[1, 2, 3].map((l) => <button key={l} onClick={() => setNv(l)} style={{ ...chip(nv === l, '#94a3b8'), padding: '2px 9px', fontSize: '0.78rem' }}>{['Básico', 'Medio', 'Avanzado'][l - 1]}</button>)}
                <button onClick={() => setK(k + 1)} style={{ ...chip(false, C), padding: '3px 10px' }}>🎲 Otro</button>
            </div>
            <div style={{ fontWeight: 700 }}>{ej.e}</div>
            {ej.m && <Mt size="1.3rem">{ej.m}</Mt>}
            {ej.grafSol && <div style={{ maxWidth: 380, margin: '6px 0' }}><Grafica graf={ej.grafSol} ancho={380} alto={240} /></div>}
            <PasosD key={`${k}${nv}`} pasos={ej.pasos} />
        </div>
    );
}

// Secante → tangente: h se hace pequeño
const FUNCS_DEF = ['x^2/2', 'x^3/3 - x', 'sqrt(x+4)', 'sen x + 1'];
function SecanteTangente({ conH = true }) {
    const [txt, setTxt] = useState(FUNCS_DEF[0]);
    const f = useMemo(() => parsear(txt), [txt]);
    const d = useMemo(() => derivada(f), [f]);
    const [a, setA] = useState(1);
    const [h, setH] = useState(2);
    const fa = evaluar(f, a), fb = evaluar(f, a + h);
    const tvm = (fb - fa) / h;
    const vent = ventanaDe([f], -4, 4, [], 12);
    const graf = { fns: [{ n: f, color: '#2563eb', nombre: 'f(x)' }], ventana: vent, puntos: [{ x: a, y: fa, et: 'A', color: '#ea580c' }, { x: a + h, y: fb, et: 'B', color: '#7c3aed' }], rectas: [{ m: tvm, x: a, y: fa, color: '#7c3aed' }, ...(conH ? [{ m: evaluar(d, a), x: a, y: fa, color: '#dc2626', dash: true }] : [])] };
    return (
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start', margin: '10px 0' }}>
            <div style={{ flex: '1 1 320px', maxWidth: 480, minWidth: 0 }}><Grafica graf={graf} ancho={480} alto={300} /></div>
            <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>{FUNCS_DEF.map((t) => <button key={t} onClick={() => setTxt(t)} style={{ ...chip(txt === t, '#2563eb'), padding: '3px 9px' }}>{renderMath(M(parsear(t)), false, '0.9rem')}</button>)}</div>
                <label style={{ fontWeight: 800, display: 'block' }}>a = {fmt(a)}<input type="range" min={-3} max={3} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: '100%', accentColor: '#ea580c' }} /></label>
                <label style={{ fontWeight: 800, display: 'block' }}>h = {fmt(h)}<input type="range" min={0.01} max={3} step={0.01} value={h} onChange={(e) => setH(Number(e.target.value))} style={{ width: '100%', accentColor: '#7c3aed' }} /></label>
                <div style={{ fontWeight: 700, color: '#7c3aed' }}>{renderMath(`TVM = FRAC(f(${fmt(a + h)}) − f(${fmt(a)}),${fmt(h)}) = ${fmt(tvm)}`, false, '1.05rem')}</div>
                {conH && <div style={{ fontWeight: 800, color: '#dc2626', marginTop: 6 }}>{renderMath(`f'(${fmt(a)}) = ${fmt(evaluar(d, a))}`, false, '1.05rem')} (recta discontinua)</div>}
                {conH && <button onClick={() => { let v = h; const t = setInterval(() => { v = Math.max(0.01, v * 0.85); setH(Math.round(v * 100) / 100); if (v <= 0.01) clearInterval(t); }, 60); }} style={{ ...chip(true, '#7c3aed'), marginTop: 10 }}>▶ Hacer h cada vez más pequeño</button>}
                {conH && <table style={{ marginTop: 10, borderCollapse: 'collapse', fontSize: '0.88rem' }}><tbody>
                    <tr><th style={{ padding: '2px 10px', borderBottom: '1px solid #cbd5e1' }}>h</th>{['1', '0,5', '0,1', '0,01', '0,001'].map((x) => <td key={x} style={{ padding: '2px 8px', borderBottom: '1px solid #cbd5e1' }}>{x}</td>)}</tr>
                    <tr><th style={{ padding: '2px 10px' }}>TVM</th>{[1, 0.5, 0.1, 0.01, 0.001].map((x) => <td key={x} style={{ padding: '2px 8px' }}>{((evaluar(f, a + x) - fa) / x).toFixed(3).replace('.', ',')}</td>)}</tr>
                </tbody></table>}
            </div>
        </div>
    );
}

function TablaDerivadas() {
    const filas = [
        ['k (constante)', '0', ''],
        ['x', '1', ''],
        ['x^{n}', 'n·x^{n−1}', "n·u^{n−1}·u'"],
        ['SQRT(x)', 'FRAC(1,2SQRT(x))', "FRAC(u',2SQRT(u))"],
        ['ROOT(n,x)', 'FRAC(1,nROOT(n,x^{n−1}))', "FRAC(u',nROOT(n,u^{n−1}))"],
        ['e^{x}', 'e^{x}', "e^{u}·u'"],
        ['a^{x}', 'a^{x}·ln a', "a^{u}·ln a·u'"],
        ['ln x', 'FRAC(1,x)', "FRAC(u',u)"],
        ['logₐ x', 'FRAC(1,x·ln a)', "FRAC(u',u·ln a)"],
        ['sen x', 'cos x', "cos u·u'"],
        ['cos x', '−sen x', "−sen u·u'"],
        ['tg x', 'FRAC(1,cos^{2} x) = 1 + tg^{2} x', "FRAC(u',cos^{2} u)"],
        ['arcsen x', 'FRAC(1,SQRT(1 − x^{2}))', "FRAC(u',SQRT(1 − u^{2}))"],
        ['arccos x', '−FRAC(1,SQRT(1 − x^{2}))', "−FRAC(u',SQRT(1 − u^{2}))"],
        ['arctg x', 'FRAC(1,1 + x^{2})', "FRAC(u',1 + u^{2})"],
    ];
    const td = { padding: '6px 10px', borderBottom: '1px solid #e2e8f0' };
    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 480 }}>
                <thead><tr style={{ background: '#fff7ed', color: '#9a3412' }}><th style={td}>Función</th><th style={td}>Derivada</th><th style={td}>Compuesta (u = u(x))</th></tr></thead>
                <tbody>{filas.map(([a, b, c]) => <tr key={a}><td style={td}>{renderMath(a, false, '1.05rem')}</td><td style={td}>{renderMath(b, false, '1.05rem')}</td><td style={td}>{c && renderMath(c, false, '1.05rem')}</td></tr>)}</tbody>
            </table>
        </div>
    );
}

function FuncionDerivada() {
    const op = ['x^3/3 - x', 'x^2 - 2x', 'sen x', 'e^x', 'x^3 - 3x^2 + 2', 'ln x'];
    const [t, setT] = useState(op[0]);
    const f = useMemo(() => parsear(t), [t]);
    return <>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>{op.map((x) => <button key={x} onClick={() => setT(x)} style={{ ...chip(t === x, '#2563eb'), padding: '3px 9px' }}>{renderMath(M(parsear(x)), false, '0.9rem')}</button>)}</div>
        <ExploradorTangente key={t} f={f} a0={t === 'ln x' ? 1 : 0.5} />
    </>;
}

function Curvatura() {
    const f = useMemo(() => parsear('x^3/3 - x'), []);
    const d2 = useMemo(() => derivada(derivada(f)), [f]);
    const graf = { fns: [{ n: f, color: '#2563eb', nombre: 'f(x)' }, { n: d2, color: '#16a34a', nombre: "f''(x)", dash: true }], ventana: { x0: -3, x1: 3, y0: -3, y1: 3 }, puntos: [{ x: 0, y: 0, et: 'inflexión', color: '#16a34a' }] };
    return <div style={{ maxWidth: 440 }}><Grafica graf={graf} ancho={440} alto={260} /></div>;
}

// ── Formulario en PDF: se eligen los bloques ────────────────────────────────
const F = ({ children, size = '1.05rem' }) => <div style={{ margin: '3px 0 3px 8px' }}>{renderMath(children, false, size)}</div>;
const RESUMENES = [
    { id: 'def', t: 'Tasa de variación y definición', C: () => <>
        <F>{'TVM[a, b] = FRAC(f(b) − f(a),b − a)    (pendiente de la secante)'}</F>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>{renderMath("f'(a) =", false, '1.05rem')}<span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>lim<small style={{ fontSize: '0.6em' }}>h→0</small></span>{renderMath('FRAC(f(a + h) − f(a),h)    (pendiente de la tangente)', false, '1.05rem')}</div>
    </> },
    { id: 'tabla', t: 'Tabla de derivadas', C: () => <TablaDerivadas /> },
    { id: 'reglas', t: 'Reglas de derivación', C: () => <>
        <F>{"(f ± g)' = f' ± g'        (k·f)' = k·f'        (f·g)' = f'·g + f·g'"}</F>
        <F>{"(FRAC(f,g))' = FRAC(f'·g − f·g',g^{2})        Cadena: (f(u))' = f'(u)·u'"}</F>
        <F>{"Derivación logarítmica: y = f^{g}  →  ln y = g·ln f  →  y' = y·(g·ln f)'"}</F>
    </> },
    { id: 'tangente', t: 'Recta tangente', C: () => <F>{"y − f(a) = f'(a)·(x − a)        Tangente horizontal ⇔ f'(a) = 0"}</F> },
    { id: 'extremos', t: 'Crecimiento, extremos y curvatura', C: () => <div style={{ margin: '4px 8px', lineHeight: 1.6, fontWeight: 600 }}>
        f′ &gt; 0 → f crece · f′ &lt; 0 → f decrece · f′(a) = 0: punto crítico<br />
        f′(a) = 0 y f″(a) &lt; 0 → máximo relativo · f′(a) = 0 y f″(a) &gt; 0 → mínimo relativo<br />
        f″ &gt; 0 → convexa (∪) · f″ &lt; 0 → cóncava (∩) · f″ cambia de signo → punto de inflexión
    </div> },
    { id: 'aplic', t: 'Movimiento y optimización', C: () => <div style={{ margin: '4px 8px', lineHeight: 1.6, fontWeight: 600 }}>
        {renderMath("v(t) = s'(t)        a(t) = v'(t) = s''(t)", false, '1.05rem')}<br />
        Optimizar: 1) incógnitas y dibujo · 2) función a optimizar · 3) usar la ligadura para dejar una variable · 4) derivar e igualar a 0 · 5) comprobar máximo o mínimo y contestar.
    </div> },
];
export function Resumenes() {
    const [sel, setSel] = useState(RESUMENES.map((r) => r.id));
    const [gen, setGen] = useState(false);
    const ref = useRef(null);
    const lista = RESUMENES.filter((r) => sel.includes(r.id));
    const descargar = async () => { if (gen || !ref.current) return; setGen(true); try { const { pdf, archivo } = await generarPdfBloques(ref.current, 'Formulario de derivadas'); pdf.save(archivo); } catch (e) { console.error(e); } setGen(false); };
    return (
        <div>
            <div style={{ ...caja, marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>{RESUMENES.map((r) => <button key={r.id} onClick={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} style={chip(sel.includes(r.id), C)}>{sel.includes(r.id) ? '✓ ' : ''}{r.t}</button>)}</div>
                <button disabled={gen || !lista.length} onClick={descargar} style={{ ...chip(true, '#16a34a'), padding: '11px 22px', fontSize: '1rem', opacity: lista.length ? 1 : 0.5 }}>{gen ? 'Preparando el PDF…' : '🖨️ Descargar PDF'}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                {/* Ancho fijo de hoja: el PDF sale igual en el móvil y en el ordenador */}
                <div ref={ref} style={{ width: 760, background: 'white', color: '#0f172a' }}>
                    <div data-bloque="" style={{ padding: '10px 14px', background: 'white', fontWeight: 900, fontSize: '1.3rem', color: C }}>📈 Derivadas · Formulario <span style={{ float: 'right', fontSize: '0.8rem', color: '#94a3b8' }}>pikt.es</span></div>
                    {lista.map(({ id, t, C: Cuerpo }) => <div key={id} data-bloque="" style={{ padding: '8px 14px', background: 'white' }}><div style={{ background: C, color: 'white', fontWeight: 900, borderRadius: 8, padding: '5px 12px' }}>{t}</div><div style={{ padding: '4px 0', fontSize: '0.92rem' }}><Cuerpo /></div></div>)}
                </div>
            </div>
        </div>
    );
}

export const TEMAS = [
    { id: 'tvm', titulo: 'Tasa de variación media', nivel: '4.º ESO · 1.º Bach', practicar: ['tvm'] },
    { id: 'definicion', titulo: 'Derivada en un punto', nivel: '1.º Bach', practicar: ['pendiente', 'valor'] },
    { id: 'funcion', titulo: 'La función derivada', nivel: '1.º Bach', practicar: ['graficaDerivada', 'signo'] },
    { id: 'tabla', titulo: 'Tabla de derivadas', nivel: '1.º Bach', practicar: ['potencias', 'polinomios', 'expLog', 'trigo'] },
    { id: 'reglas', titulo: 'Suma, producto y cociente', nivel: '1.º Bach', practicar: ['polinomios', 'producto', 'cociente'] },
    { id: 'cadena', titulo: 'Regla de la cadena', nivel: '1.º Bach · 2.º Bach', practicar: ['cadenaPot', 'cadenaFun', 'mixtas'] },
    { id: 'tangente', titulo: 'Recta tangente', nivel: '1.º Bach', practicar: ['tangente', 'horizontal'] },
    { id: 'monotonia', titulo: 'Crecimiento, máximos y mínimos', nivel: '1.º Bach', practicar: ['monotonia', 'signo'] },
    { id: 'curvatura', titulo: 'Curvatura e inflexión', nivel: '2.º Bach', practicar: ['monotonia'] },
    { id: 'optimizacion', titulo: 'Optimización', nivel: '1.º · 2.º Bach', practicar: ['optimizacion'] },
    { id: 'movimiento', titulo: 'Velocidad y aceleración', nivel: '1.º Bach', practicar: ['movimiento'] },
    { id: 'logaritmica', titulo: 'Derivación logarítmica', nivel: '2.º Bach', practicar: ['logaritmica'] },
];

function Contenido({ id }) {
    switch (id) {
        case 'tvm': return <>
            <P>La <b>tasa de variación media</b> de una función en un intervalo [a, b] mide cuánto cambia f, de media, por cada unidad que avanza x.</P>
            <Mt>TVM[a, b] = FRAC(f(b) − f(a),b − a)</Mt>
            <Recuadro>Gráficamente es la <b>pendiente de la recta secante</b> que une A(a, f(a)) y B(b, f(b)).</Recuadro>
            <SecanteTangente conH={false} />
            <P>Ejemplos de la vida real: velocidad media (espacio / tiempo), crecimiento medio de una población por año, subida media de un precio por mes.</P>
            <Ejemplo tipo="tvm" />
        </>;
        case 'definicion': return <>
            <P>Si acercamos B a A (hacemos h cada vez más pequeño), la secante se convierte en la <b>recta tangente</b>. Su pendiente es la <b>derivada de f en a</b>:</P>
            <div style={{ margin: '6px 0 6px 10px', display: 'flex', alignItems: 'center', gap: 6, fontSize: '1.3rem' }}>{renderMath("f'(a) =", false, '1.3rem')}<span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>lim<small style={{ fontSize: '0.6em' }}>h→0</small></span>{renderMath('FRAC(f(a + h) − f(a),h)', false, '1.3rem')}</div>
            <Recuadro>f′(a) = pendiente de la recta tangente a la gráfica en x = a = <b>tasa de variación instantánea</b>.</Recuadro>
            <SecanteTangente />
            <P>Pulsa «Hacer h cada vez más pequeño» y mira la tabla: las TVM se acercan a f′(a).</P>
            <Ejemplo tipo="pendiente" titulo="Leer la derivada en la gráfica" />
        </>;
        case 'funcion': return <>
            <P>Si calculamos f′(a) en cada punto obtenemos una nueva función, la <b>función derivada</b> f′(x). Su valor en cada x es la pendiente de f en ese punto.</P>
            <Recuadro>f crece ⇔ f′ &gt; 0 (f′ por encima del eje) · f decrece ⇔ f′ &lt; 0 · máximo o mínimo de f ⇔ f′ = 0 (f′ corta el eje).</Recuadro>
            <FuncionDerivada />
            <Ejemplo tipo="graficaDerivada" titulo="¿Cuál es la gráfica de f′?" />
        </>;
        case 'tabla': return <>
            <P>No hace falta calcular el límite cada vez: usamos la tabla. La tercera columna es la misma regla cuando dentro hay una función u (regla de la cadena).</P>
            <TablaDerivadas />
            <Ejemplo tipo="potencias" titulo="Potencias y raíces" />
            <Ejemplo tipo="expLog" titulo="Exponenciales y logaritmos" />
        </>;
        case 'reglas': return <>
            <Mt>(f ± g)' = f' ± g'          (k·f)' = k·f'</Mt>
            <Mt>(f·g)' = f'·g + f·g'</Mt>
            <Mt size="1.3rem">{"(FRAC(f,g))' = FRAC(f'·g − f·g',g^{2})"}</Mt>
            <Recuadro>Truco: si el denominador es solo un número o una potencia de x, no hace falta la regla del cociente: {renderMath('FRAC(x^{3},5) = FRAC(1,5)x^{3}', false, '1.05rem')} y {renderMath('FRAC(4,x^{2}) = 4x^{−2}', false, '1.05rem')}.</Recuadro>
            <Ejemplo tipo="polinomios" titulo="Suma de términos" />
            <Ejemplo tipo="producto" titulo="Producto" />
            <Ejemplo tipo="cociente" titulo="Cociente" />
        </>;
        case 'cadena': return <>
            <P>Para derivar una función compuesta (una función «dentro» de otra) se deriva la de fuera, dejando igual lo de dentro, y se multiplica por la derivada de lo de dentro:</P>
            <Mt size="1.3rem">(f(u(x)))' = f'(u)·u'(x)</Mt>
            <Recuadro>Pregunta clave: ¿qué es lo último que haría la calculadora? Esa es la función de fuera. En sen(x²) se eleva al cuadrado y <b>después</b> se hace el seno: fuera seno, dentro u = x².</Recuadro>
            <Ejemplo tipo="cadenaPot" titulo="Potencia de una función" />
            <Ejemplo tipo="cadenaFun" nivel={2} titulo="Funciones compuestas" />
            <Ejemplo tipo="mixtas" nivel={2} titulo="Varias reglas a la vez" />
        </>;
        case 'tangente': return <>
            <P>La recta tangente a la gráfica de f en x = a pasa por el punto (a, f(a)) y tiene pendiente f′(a):</P>
            <Mt size="1.3rem">y − f(a) = f'(a)·(x − a)</Mt>
            <Recuadro>Pasos: 1) f(a) · 2) f′(x) · 3) f′(a) · 4) sustituir y despejar y. Tangente horizontal ⇔ f′(a) = 0.</Recuadro>
            <Ejemplo tipo="tangente" />
            <Ejemplo tipo="horizontal" nivel={2} titulo="Tangente horizontal" />
        </>;
        case 'monotonia': return <>
            <P>Para estudiar dónde crece y decrece f, y sus máximos y mínimos relativos:</P>
            <ol style={{ fontWeight: 600, lineHeight: 1.7 }}><li>Calcula f′(x).</li><li>Resuelve f′(x) = 0 (puntos críticos) y anota dónde no existe f.</li><li>Prueba un valor en cada intervalo para ver el signo de f′.</li><li>f′ &gt; 0 → crece ↗ · f′ &lt; 0 → decrece ↘. De ↗ a ↘ hay un máximo; de ↘ a ↗, un mínimo.</li></ol>
            <Recuadro>También con la segunda derivada: si f′(a) = 0 y f″(a) &lt; 0 → máximo; si f″(a) &gt; 0 → mínimo.</Recuadro>
            <Ejemplo tipo="monotonia" nivel={2} />
        </>;
        case 'curvatura': return <>
            <P>La segunda derivada f″ dice cómo se curva la gráfica:</P>
            <Recuadro>f″ &gt; 0 → <b>convexa</b> (forma ∪, la tangente queda por debajo) · f″ &lt; 0 → <b>cóncava</b> (forma ∩) · donde f″ cambia de signo hay un <b>punto de inflexión</b>.</Recuadro>
            <P>En f(x) = x³/3 − x: f″(x) = 2x. Es cóncava para x &lt; 0, convexa para x &gt; 0 y tiene inflexión en x = 0.</P>
            <Curvatura />
        </>;
        case 'optimizacion': return <>
            <P>Optimizar es buscar el valor que hace máxima (o mínima) una magnitud: área, volumen, beneficio, coste…</P>
            <ol style={{ fontWeight: 600, lineHeight: 1.7 }}><li>Dibuja y nombra las incógnitas.</li><li>Escribe la función que hay que optimizar.</li><li>Si tiene dos variables, usa el dato (la ligadura) para dejar solo una.</li><li>Deriva, iguala a 0 y resuelve.</li><li>Comprueba que es máximo o mínimo (f″ o signo de f′) y contesta a la pregunta.</li></ol>
            <Ejemplo tipo="optimizacion" nivel={2} />
        </>;
        case 'movimiento': return <>
            <P>Si s(t) es la posición de un móvil en el instante t:</P>
            <Mt>v(t) = s'(t)          a(t) = v'(t) = s''(t)</Mt>
            <Recuadro>La velocidad es la tasa de variación instantánea de la posición; la aceleración, la de la velocidad. Cuando v = 0 el móvil se para (por ejemplo, la altura máxima de una pelota).</Recuadro>
            <Ejemplo tipo="movimiento" nivel={2} />
        </>;
        case 'logaritmica': return <>
            <P>Si la x está en la base y en el exponente (como xˣ) no sirve ni la regla de la potencia ni la exponencial. Se toman logaritmos:</P>
            <Mt>{'y = f(x)^{g(x)}  →  ln y = g(x)·ln f(x)'}</Mt>
            <Mt>FRAC(y',y) = (g(x)·ln f(x))'  →  y' = y·(g(x)·ln f(x))'</Mt>
            <Ejemplo tipo="logaritmica" nivel={3} />
        </>;
        default: return null;
    }
}

export default function Teoria({ temaInicial = 'tvm', onPracticar }) {
    const [tema, setTema] = useState(temaInicial);
    const t = TEMAS.find((x) => x.id === tema) || TEMAS[0];
    return (
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ ...caja, flex: '0 1 240px', padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {TEMAS.map((x, i) => <button key={x.id} onClick={() => { setTema(x.id); window.scrollTo?.(0, 0); }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 10, border: 'none', background: x.id === tema ? '#ffedd5' : 'transparent', color: x.id === tema ? '#9a3412' : '#334155', fontWeight: x.id === tema ? 900 : 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem' }}>{i + 1}. {x.titulo}</button>)}
            </div>
            <div style={{ ...caja, flex: '1 1 480px', minWidth: 0 }}>
                <div style={{ color: '#94a3b8', fontWeight: 800, fontSize: '0.8rem' }}>{t.nivel}</div>
                <h2 style={{ margin: '2px 0 8px', color: C }}>{t.titulo}</h2>
                <Contenido key={tema} id={tema} />
                {onPracticar && <button onClick={() => onPracticar(t.practicar)} style={{ ...chip(true, '#16a34a'), padding: '10px 22px', marginTop: 12 }}>✏️ Practicar este tema</button>}
            </div>
        </div>
    );
}
