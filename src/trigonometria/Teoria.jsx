import React, { useRef, useState } from 'react';
import { renderMath } from '../utils/MathRender';
import { generarPdfBloques } from '../utils/pdfBloques';
import { Paso } from '../sistemas/UISistemas.jsx';
import VisualTrigo, { Figura, Circunferencia, CircunferenciaNotables, GraficaFuncion } from './Dibujos.jsx';
import { f, raiz, exacto, exMat, radMat, cos, sen } from './nucleo.js';
import { dibTri, resolver } from './triangulos.js';
import { generar } from './motor.js';

// ─────────────────────────────────────────────────────────────────────────────
//  TEORÍA por temas (con ejemplos que cambian) y RESÚMENES de fórmulas en PDF.
//  Cada resumen es una tarjeta [data-bloque]: se imprimen las que se elijan.
// ─────────────────────────────────────────────────────────────────────────────
const M = ({ c, size = '1.15rem', color }) => <div style={{ padding: '3px 0', overflowX: 'auto', overflowY: 'hidden', color }}>{renderMath(c, false, size)}</div>;
const Caja = ({ t, color = '#0284c7', children }) => (
    <div style={{ border: `2px solid ${color}`, borderRadius: 12, padding: '8px 12px', background: 'white', minWidth: 0 }}>
        {t && <div style={{ fontWeight: 900, color, marginBottom: 3 }}>{t}</div>}
        {children}
    </div>
);
const Rej = ({ children, min = 230 }) => <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap: 10, alignItems: 'start', margin: '8px 0' }}>{children}</div>;
const T = ({ children }) => <p style={{ margin: '5px 0', lineHeight: 1.5 }}>{children}</p>;
const td = { border: '1.5px solid #94a3b8', padding: '4px 9px', textAlign: 'center', fontWeight: 700 };
const th = { ...td, background: '#e0f2fe', fontWeight: 900 };

const RECT = dibTri({ A: 90, B: 36.87, C: 53.13, a: 5, b: 3, c: 4 }, { a: 'a (hipotenusa)', b: 'b', c: 'c', B: 'B' });
const OBL = dibTri(resolver({ a: 6, b: 5, c: 7 }).soluciones[0].val, { a: 'a', b: 'b', c: 'c', A: 'A', B: 'B', C: 'C' });
OBL.nombres = [];
const ALTURA = { pts: { B: [0, 0], C: [13, 0], A: [4, 6], H: [4, 0] }, poli: [{ p: ['A', 'B', 'C'] }], nombres: ['A', 'B', 'C'], seg: [{ p: 'A', q: 'B', t: 'c' }, { p: 'A', q: 'C', t: 'b' }, { p: 'B', q: 'H', t: 'm' }, { p: 'H', q: 'C', t: 'n' }, { p: 'A', q: 'H', t: 'h', guion: true }], ang: [{ v: 'A', p: 'B', q: 'C', recto: true }, { v: 'H', p: 'A', q: 'C', recto: true }] };
const DOBLE = { pts: { A: [0, 0], B: [5, 0], P: [9, 0], Q: [9, 5] }, poli: [{ p: ['A', 'B', 'Q'] }, { p: ['B', 'P', 'Q'], fill: '#dbeafe' }], seg: [{ p: 'A', q: 'B', t: 'd' }, { p: 'B', q: 'P', t: 'x' }, { p: 'P', q: 'Q', t: 'h' }], ang: [{ v: 'A', p: 'P', q: 'Q', t: 'β' }, { v: 'B', p: 'P', q: 'Q', t: 'α' }, { v: 'P', p: 'A', q: 'Q', recto: true }] };
const POLI = (() => { const pts = { O: [0, 0] }, ids = []; for (let i = 0; i < 6; i++) { const a = 240 + i * 60; pts[`V${i}`] = [cos(a), sen(a)]; ids.push(`V${i}`); } pts.M = [0, pts.V0[1]]; return { pts, poli: [{ p: ids }], seg: [{ p: 'V0', q: 'V1', t: 'l' }, { p: 'O', q: 'M', t: 'ap', guion: true }, { p: 'O', q: 'V1', t: 'r' }], ang: [{ v: 'M', p: 'O', q: 'V1', recto: true }] }; })();
const PEND = { pts: { O: [0, 0], P: [10, 0], Q: [10, 3] }, poli: [{ p: ['O', 'P', 'Q'] }], seg: [{ p: 'O', q: 'P', t: 'avance' }, { p: 'P', q: 'Q', t: 'sube' }], ang: [{ v: 'O', p: 'P', q: 'Q', t: 'α' }, { v: 'P', p: 'O', q: 'Q', recto: true }] };

/** El esquema para resolver triángulos */
export function Esquema() {
    const b = (bg, col, t, sub) => <div style={{ background: bg, border: `2px solid ${col}`, borderRadius: 12, padding: '8px 10px', textAlign: 'center', fontWeight: 800, color: col, lineHeight: 1.35 }}>{t}{sub && <div style={{ color: '#334155', fontWeight: 600, fontSize: '0.88em', marginTop: 3 }}>{sub}</div>}</div>;
    const fl = (t) => <div style={{ textAlign: 'center', fontWeight: 900, color: '#475569', padding: '3px 0' }}>{t} ▼</div>;
    // En el móvil se desliza en horizontal
    return (
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 540 }}>
            {b('#fef9c3', '#a16207', '¿Es un triángulo rectángulo?', 'Dibújalo, ponle nombres y apunta los datos y lo que buscas')}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 12 }}>
                <div>{fl('SÍ')}{b('#e0f2fe', '#0369a1', 'Busca la ÚNICA razón que relaciona los dos datos con lo que quieres', 'opuesto e hipotenusa → seno · contiguo e hipotenusa → coseno · opuesto y contiguo → tangente')}
                    <div style={{ height: 6 }} />{b('#f0f9ff', '#0369a1', 'Y además…', 'Los agudos suman 90°. Con dos lados, el tercero sale por Pitágoras.')}</div>
                <div>{fl('NO')}{b('#f3e8ff', '#7e22ce', '¿Conozco una pareja ángulo – lado opuesto?', 'Si tengo dos ángulos, el tercero sale de los 180°')}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>{fl('SÍ')}{b('#dcfce7', '#15803d', 'Teorema del SENO', 'Si busco un ángulo, cuidado: puede haber dos (α y 180° − α)')}</div>
                        <div>{fl('NO')}{b('#ffedd5', '#c2410c', 'UNA vez el del COSENO', 'tres lados → el ángulo mayor; dos lados y su ángulo → el otro lado')}{fl('después')}{b('#dcfce7', '#15803d', 'Teorema del SENO', 'para el ángulo menor (seguro que es agudo)')}</div>
                    </div></div>
            </div>
        </div></div>
    );
}
const TablaNotables = () => (
    <table style={{ borderCollapse: 'collapse', background: 'white' }}><tbody>
        <tr><th style={th}>α</th>{[0, 30, 45, 60, 90].map((g) => <th key={g} style={th}>{g}°</th>)}</tr>
        <tr><th style={th}>rad</th>{[0, 30, 45, 60, 90].map((g) => <td key={g} style={td}>{renderMath(radMat(g), false, '0.95rem')}</td>)}</tr>
        {['sen', 'cos', 'tg'].map((z) => <tr key={z}><th style={th}>{z}</th>{[0, 30, 45, 60, 90].map((g) => <td key={g} style={td}>{renderMath(exMat(exacto(z, g)), false, '0.95rem')}</td>)}</tr>)}
    </tbody></table>
);
const TablaSignos = () => (
    <table style={{ borderCollapse: 'collapse', background: 'white' }}><tbody>
        <tr>{['', 'I', 'II', 'III', 'IV'].map((x) => <th key={x} style={th}>{x}</th>)}</tr>
        {[['sen', '++−−'], ['cos', '+−−+'], ['tg', '+−+−']].map(([z, s]) => <tr key={z}><th style={th}>{z}</th>{[...s].map((x, i) => <td key={i} style={{ ...td, color: x === '+' ? '#15803d' : '#dc2626', fontSize: '1.1rem', fontWeight: 900 }}>{x}</td>)}</tr>)}
    </tbody></table>
);
const s2 = 'sen^{2}α', c2 = 'cos^{2}α', t2 = 'tg^{2}α';
const FUND = [`${s2} + ${c2} = 1`, `tg α = ${f('sen α', 'cos α')}`, `1 + ${t2} = ${f('1', c2)}`];
const RECIP = [`sec α = ${f('1', 'cos α')}`, `cosec α = ${f('1', 'sen α')}`, `cotg α = ${f('1', 'tg α')} = ${f('cos α', 'sen α')}`, `1 + cotg^{2}α = ${f('1', s2)} = cosec^{2}α`];
const SUMA = ['sen (α + β) = sen α * cos β + cos α * sen β', 'sen (α − β) = sen α * cos β − cos α * sen β', 'cos (α + β) = cos α * cos β − sen α * sen β', 'cos (α − β) = cos α * cos β + sen α * sen β', `tg (α + β) = ${f('tg α + tg β', '1 − tg α * tg β')}`, `tg (α − β) = ${f('tg α − tg β', '1 + tg α * tg β')}`];
const DOBLES = ['sen 2α = 2 sen α * cos α', `cos 2α = ${c2} − ${s2} = 1 − 2${s2} = 2${c2} − 1`, `tg 2α = ${f('2tg α', `1 − ${t2}`)}`];
const MITAD = [`sen ${f('α', 2)} = ± ${raiz(f('1 − cos α', 2))}`, `cos ${f('α', 2)} = ± ${raiz(f('1 + cos α', 2))}`, `tg ${f('α', 2)} = ± ${raiz(f('1 − cos α', '1 + cos α'))}`];
const PROD = [`sen A + sen B = 2 sen ${f('A + B', 2)} * cos ${f('A − B', 2)}`, `sen A − sen B = 2 cos ${f('A + B', 2)} * sen ${f('A − B', 2)}`, `cos A + cos B = 2 cos ${f('A + B', 2)} * cos ${f('A − B', 2)}`, `cos A − cos B = −2 sen ${f('A + B', 2)} * sen ${f('A − B', 2)}`];
const SENO = `${f('a', 'sen A')} = ${f('b', 'sen B')} = ${f('c', 'sen C')} = 2R`;
const COS = ['a^{2} = b^{2} + c^{2} − 2bc * cos A', 'b^{2} = a^{2} + c^{2} − 2ac * cos B', 'c^{2} = a^{2} + b^{2} − 2ab * cos C'];
const RED = [['Complementarios', ['sen (90° − α) = cos α', 'cos (90° − α) = sen α', `tg (90° − α) = ${f('1', 'tg α')}`]], ['Suplementarios', ['sen (180° − α) = sen α', 'cos (180° − α) = −cos α', 'tg (180° − α) = −tg α']], ['Difieren en 180°', ['sen (180° + α) = −sen α', 'cos (180° + α) = −cos α', 'tg (180° + α) = tg α']], ['Opuestos', ['sen (−α) = −sen α', 'cos (−α) = cos α', 'tg (−α) = −tg α']], ['Difieren en 90°', ['sen (90° + α) = cos α', 'cos (90° + α) = −sen α', `tg (90° + α) = −${f('1', 'tg α')}`]]];
const L = ({ l, size }) => l.map((x) => <M key={x} c={x} size={size} />);

// ── Temas de teoría ──────────────────────────────────────────────────────────
// ej: [tipo, nivel, categoría?] → ejemplos resueltos que cambian con «Otro ejemplo»
const TEMAS = [
    { id: 'esquema', t: '🧭 Esquema para resolver triángulos', curso: '4.º ESO · 1.º Bach.', C: () => <><T>Resolver un triángulo es hallar sus tres lados y sus tres ángulos. Hacen falta <b>tres datos</b> (uno, al menos, un lado). El lado <b>a</b> está enfrente del vértice <b>A</b>, el <b>b</b> del <b>B</b> y el <b>c</b> del <b>C</b>.</T><Esquema /></>, ej: [['decide', 2], ['rectResolver', 1], ['resolver', 2]] },
    { id: 'angulos', t: 'Ángulos: suma de 180°, grados y radianes', curso: 'ESO · Bach.', C: () => <><T>Los tres ángulos de un triángulo <b>suman 180°</b>. En un rectángulo, los dos agudos suman 90°. Los de un polígono de n lados suman (n − 2) · 180°.</T><T>Un <b>radián</b> es el ángulo cuyo arco mide lo mismo que el radio. La vuelta completa son 2π rad.</T><Rej><Caja t="Grados ↔ radianes"><M c="180° = π rad" /><M c={`rad = grados * ${f('π', 180)}`} /><M c={`grados = rad * ${f('180', 'π')}`} /></Caja><Caja t="Arco y sector (α en radianes)"><M c="arco = α * r" /><M c={`área del sector = ${f('α * r^{2}', 2)}`} /></Caja></Rej></>, ej: [['suma', 2], ['radianes', 2]] },
    { id: 'pitagoras', t: 'Teoremas de Pitágoras, de la altura y del cateto', curso: '2.º – 4.º ESO', C: () => <><T>Solo valen en triángulos <b>rectángulos</b>. La hipotenusa es el lado opuesto al ángulo recto.</T><Rej><Caja t="Pitágoras"><Figura d={RECT} ancho={220} alto={150} /><M c="a^{2} = b^{2} + c^{2}" /></Caja><Caja t="Altura y cateto" color="#7c3aed"><Figura d={ALTURA} ancho={240} alto={150} /><T>m y n son las proyecciones de los catetos sobre la hipotenusa.</T><M c="h^{2} = m * n" /><M c="c^{2} = a * m        b^{2} = a * n" /></Caja></Rej><T>¿Es rectángulo? Compara el cuadrado del lado mayor con la suma de los otros dos: igual → rectángulo; mayor → obtusángulo; menor → acutángulo.</T></>, ej: [['pitagoras', 2], ['altura', 1, 'altura'], ['altura', 1, 'cateto']] },
    { id: 'razones', t: 'Razones trigonométricas de un ángulo agudo', curso: '4.º ESO', C: () => <><Rej><Figura d={RECT} ancho={240} alto={160} /><Caja t="Respecto al ángulo B"><M c={`sen B = ${f('cateto opuesto', 'hipotenusa')} = ${f('b', 'a')}`} /><M c={`cos B = ${f('cateto contiguo', 'hipotenusa')} = ${f('c', 'a')}`} /><M c={`tg B = ${f('cateto opuesto', 'cateto contiguo')} = ${f('b', 'c')}`} /></Caja><Caja t="Razones recíprocas" color="#7c3aed"><L l={RECIP.slice(0, 3)} /></Caja></Rej><T>No dependen del tamaño del triángulo, solo del ángulo. Para hallar el <b>ángulo</b> se usan arcsen, arccos y arctg (en la calculadora: SHIFT + sin, cos o tan, en modo D).</T></>, ej: [['razonesTri', 1], ['rectLado', 1], ['rectAngulo', 1]] },
    { id: 'rectangulos', t: 'Resolver triángulos rectángulos', curso: '4.º ESO', C: () => <><T>1. Dibuja y apunta los <b>dos datos</b> que conoces y <b>lo que buscas</b>. 2. Di qué es cada lado respecto al ángulo. 3. Solo hay <b>una razón</b> que los relaciona: escríbela y despeja.</T><Rej><Caja t="Lo que busco está arriba"><M c={`sen 30° = ${f('x', 8)}  →  x = 8 * sen 30°`} /></Caja><Caja t="Lo que busco está abajo"><M c={`cos 40° = ${f('5', 'x')}  →  x = ${f('5', 'cos 40°')}`} /></Caja><Caja t="Busco el ángulo"><M c={`tg α = ${f('3', '4')}  →  α = arctg 0,75`} /></Caja></Rej><T>Usa siempre que puedas los datos del enunciado (no los que has redondeado tú).</T></>, ej: [['rectLado', 2], ['rectAngulo', 2], ['rectResolver', 2]] },
    { id: 'doble', t: 'Doble medida de ángulo', curso: '4.º ESO · 1.º Bach.', C: () => <><T>Para medir alturas a cuya base no se puede llegar: se mide el ángulo desde <b>dos puntos</b> y se plantea un <b>sistema</b> con las dos tangentes.</T><Rej><Figura d={DOBLE} ancho={270} alto={160} /><Caja t="Sistema"><M c={`tg α = ${f('h', 'x')}   →   h = x * tg α`} /><M c={`tg β = ${f('h', 'x + d')}   →   h = (x + d) * tg β`} /><T>Se igualan, se despeja x y se sustituye.</T><M c={`x = ${f('d * tg β', 'tg α − tg β')}`} /></Caja></Rej><T>También se puede hacer con el teorema del seno en el triángulo no rectángulo: el ángulo de arriba es α − β.</T></>, ej: [['problemas', 2, 'doble']] },
    { id: 'pendiente', t: 'Pendientes', curso: '4.º ESO', C: () => <Rej><Figura d={PEND} ancho={260} alto={120} /><Caja t="La pendiente es la tangente"><M c={`pendiente = tg α = ${f('lo que sube', 'lo que avanza en horizontal')}`} /><T>Un 8 % significa que sube 8 m por cada 100 m en horizontal: tg α = 0,08. Lo recorrido por la carretera es la <b>hipotenusa</b>.</T></Caja></Rej>, ej: [['problemas', 2, 'pendiente']] },
    { id: 'seno', t: 'Teorema del seno', curso: '1.º Bach. (4.º ESO)', C: () => <><T>En <b>cualquier</b> triángulo, los lados son proporcionales a los senos de sus ángulos opuestos. Se aplica si se conoce una <b>pareja ángulo–lado opuesto</b>. (R es el radio de la circunferencia circunscrita).</T><Rej><Figura d={OBL} ancho={220} alto={150} /><Caja><M c={SENO} size="1.3rem" /></Caja></Rej><T><b>Caso dudoso</b> (dos lados y un ángulo opuesto a uno de ellos): sen B = sen (180° − B), así que puede haber <b>dos soluciones, una o ninguna</b>. Ninguna si sale sen B &gt; 1; y hay que descartar el ángulo obtuso si, sumado al que ya se conoce, llega a 180°.</T></>, ej: [['seno', 2, 'ala'], ['seno', 2, 'lla'], ['ambiguo', 2]] },
    { id: 'coseno', t: 'Teorema del coseno', curso: '1.º Bach. (4.º ESO)', C: () => <><T>Se usa <b>una sola vez</b>, cuando <b>no hay pareja</b>: con dos lados y el ángulo que forman, o con los tres lados. Después ya hay pareja y se sigue con el del seno. Si A = 90°, es el teorema de Pitágoras.</T><Rej><Caja t="Para hallar un lado"><L l={COS} /></Caja><Caja t="Para hallar un ángulo" color="#7c3aed"><M c={`cos A = ${f('b^{2} + c^{2} − a^{2}', '2bc')}`} /><T>Si sale negativo, el ángulo es obtuso (no hay duda posible).</T></Caja></Rej></>, ej: [['coseno', 2, 'lal'], ['coseno', 2, 'lll']] },
    { id: 'areas', t: 'Áreas con trigonometría', curso: '4.º ESO · Bach.', C: () => <Rej><Caja t="Triángulo"><M c={`S = ${f('b * h', 2)} = ${f('a * b * sen C', 2)}`} /><T>Herón, con p el semiperímetro:</T><M c={`S = ${raiz('p(p − a)(p − b)(p − c)')}`} /></Caja><Caja t="Polígono regular de n lados" color="#7c3aed"><Figura d={POLI} ancho={170} alto={130} /><M c={`ap = ${f('l', `2 tg ${f('180°', 'n')}`)}`} /><M c={`S = ${f('n * l * ap', 2)} = ${f(`n * r^{2} * sen ${f('360°', 'n')}`, 2)}`} /></Caja><Caja t="Otros" color="#ea580c"><M c="paralelogramo: S = a * b * sen A" /><M c={`segmento circular = sector − triángulo`} /><T>Un polígono cualquiera se divide en triángulos.</T></Caja></Rej>, ej: [['area', 2], ['problemas', 2, 'poligonos']] },
    { id: 'circunferencia', t: 'Circunferencia goniométrica, cuadrantes y signos', curso: '4.º ESO · 1.º Bach.', C: () => <><T>En la circunferencia de radio 1, el punto del ángulo α tiene coordenadas <b>(cos α, sen α)</b>. Así las razones valen para cualquier ángulo. Se mide en sentido contrario a las agujas del reloj; los negativos, al revés.</T><Rej><Circunferencia g={140} /><div><TablaSignos /><T><span style={{ color: '#2563eb', fontWeight: 800 }}>coseno</span> (horizontal), <span style={{ color: '#dc2626', fontWeight: 800 }}>seno</span> (vertical), <span style={{ color: '#16a34a', fontWeight: 800 }}>tangente</span>.</T><M c="−1 ≤ sen α ≤ 1      −1 ≤ cos α ≤ 1" /></div></Rej><TablaNotables /></>, ej: [['cuadrante', 2], ['exactos', 2, 'grados']] },
    { id: 'reduccion', t: 'Relación entre ángulos de distintos cuadrantes', curso: '4.º ESO · 1.º Bach.', C: () => <Rej min={210}>{RED.map(([t, l]) => <Caja key={t} t={t}><L l={l} /></Caja>)}<Caja t="Vueltas enteras"><M c="α y α + 360°k : mismas razones" /></Caja></Rej>, ej: [['reduccion', 2], ['exactos', 3, 'grados']] },
    { id: 'identidades', t: 'Identidades y cálculo de razones con el cuadrante', curso: '4.º ESO · 1.º Bach.', C: () => <><Rej><Caja t="Identidades fundamentales"><L l={FUND} size="1.3rem" /></Caja><Caja t="Recíprocas" color="#7c3aed"><L l={RECIP} /></Caja></Rej><T><b>Conozco el seno (o el coseno):</b> con sen² + cos² = 1 saco el otro, y la tangente es el cociente. <b>Conozco la tangente:</b> con 1 + tg² = 1/cos² saco el coseno y, después, sen = tg · cos.</T><T>Al hacer la raíz sale ±: <b>el cuadrante decide el signo</b>.</T></>, ej: [['cuadranteRazones', 2, 'sen'], ['cuadranteRazones', 2, 'tg'], ['cuadranteRazones', 3, 'cos']] },
    { id: 'demostrar', t: 'Simplificar expresiones y demostrar identidades', curso: '1.º Bach.', C: () => <><T>No hay una receta única, pero casi siempre ayuda:</T><ol style={{ lineHeight: 1.6, margin: '4px 0' }}><li>Empezar por el miembro más complicado y llegar al otro.</li><li>Pasar todo a senos y cosenos.</li><li>Cambiar 1 − sen² por cos² (y al revés), y el 1 por sen² + cos².</li><li>Suma por diferencia, factor común, sumar las fracciones.</li><li>Si hay 1 ± sen o 1 ± cos en un denominador, multiplicar por el conjugado.</li></ol></>, ej: [['simplificar', 2], ['demostrar', 2], ['demostrar', 3]] },
    { id: 'sumadoble', t: 'Suma, diferencia, ángulo doble y mitad', curso: '1.º Bach.', C: () => <><Rej min={300}><Caja t="Suma y diferencia"><L l={SUMA} size="1.05rem" /></Caja><Caja t="Ángulo doble" color="#7c3aed"><L l={DOBLES} size="1.05rem" /></Caja><Caja t="Ángulo mitad" color="#ea580c"><L l={MITAD} size="1.05rem" /></Caja><Caja t="Sumas en productos" color="#0d9488"><L l={PROD} size="1.05rem" /></Caja></Rej><T>En el ángulo mitad, el signo depende del cuadrante de α/2.</T></>, ej: [['sumaDoble', 2, 'exacto'], ['sumaDoble', 3, 'suma'], ['sumaDoble', 2, 'mitad']] },
    { id: 'ecuaciones', t: 'Ecuaciones trigonométricas', curso: '1.º Bach.', C: () => <><T>Hay que llegar a <b>una sola razón de un solo ángulo</b> igualada a un número, y buscar <b>todos</b> los ángulos.</T><Rej><Caja t="Soluciones en una vuelta"><M c="sen x = k :  α  y  180° − α" /><M c="cos x = k :  α  y  360° − α" /><M c="tg x = k :  α  y  180° + α" /><T>Todas las soluciones: se suma 360° · k (en la tangente, 180° · k).</T></Caja><Caja t="Estrategias" color="#7c3aed"><T>• Factor común (no dividas entre algo que puede ser 0).<br />• Ecuación de 2.º grado en sen x o cos x.<br />• Cambiar sen² por 1 − cos², o el ángulo doble.<br />• Sumas en productos.<br />• Si elevas al cuadrado, <b>comprueba</b> las soluciones.</T></Caja></Rej></>, ej: [['ecuaciones', 1], ['ecuaciones', 2], ['ecuaciones', 3]] },
    { id: 'funciones', t: 'Funciones trigonométricas', curso: '1.º Bach.', C: () => <><GraficaFuncion fs={[{ z: 'sen', a: 1, b: 1, nombre: 'sen x' }, { z: 'cos', a: 1, b: 1, nombre: 'cos x' }]} min={-180} max={540} ancho={540} /><GraficaFuncion fs={[{ z: 'tg', nombre: 'tg x', color: '#16a34a' }]} min={-180} max={540} ancho={540} rango={4} /><Rej><Caja t="Período y recorrido"><T>seno y coseno: período 360° (2π), recorrido [−1, 1]. El seno es impar y el coseno, par.<br />tangente: período 180° (π), recorrido ℝ, con asíntotas en 90° + 180°k. Es impar.</T></Caja><Caja t="y = A sen (bx + c) + d" color="#7c3aed"><M c={`amplitud |A| ,  período ${f('360°', 'b')}`} /><T>c la desplaza en horizontal y d en vertical.</T></Caja></Rej></>, ej: [['funciones', 2]] },
];

function Ejemplo({ def }) {
    const [a, setA] = useState(() => generar(...def));
    return (
        <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: 14, padding: '10px 14px', margin: '10px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><b style={{ color: '#b45309' }}>✏️ Ejemplo resuelto</b>
                <button type="button" data-html2canvas-ignore="true" onClick={() => setA(generar(...def, a.e))} style={{ padding: '4px 12px', borderRadius: 20, border: '2px solid #b45309', background: 'white', color: '#b45309', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>🎲 Otro ejemplo</button></div>
            <div style={{ fontWeight: 700, margin: '6px 0' }}>{a.m && !a.largo ? renderMath(a.m, false, '1.25rem') : a.e}</div>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {a.v && <VisualTrigo v={a.v} ancho={250} alto={180} />}
                <div style={{ flex: '1 1 260px', minWidth: 0 }}>{a.pasos.map((p, i) => <div key={i} style={{ marginBottom: 5 }}><Paso p={p} /></div>)}<b style={{ color: '#15803d' }}>✅ {a.sm ? renderMath(a.sm, false, '1.15rem') : a.s}</b></div>
            </div>
        </div>
    );
}

// ── Resúmenes para imprimir ──────────────────────────────────────────────────
const RESUMENES = [
    { id: 'esq', t: 'Esquema: cómo resolver un triángulo', C: () => <Esquema /> },
    { id: 'rec', t: 'Triángulos rectángulos', C: () => <Rej min={200}><div><Figura d={RECT} ancho={200} alto={140} /><M c="B + C = 90°" size="1rem" /></div><Caja t="Razones"><M c={`sen B = ${f('opuesto', 'hipotenusa')}`} size="1rem" /><M c={`cos B = ${f('contiguo', 'hipotenusa')}`} size="1rem" /><M c={`tg B = ${f('opuesto', 'contiguo')}`} size="1rem" /></Caja><Caja t="Pitágoras, altura y cateto" color="#7c3aed"><M c="a^{2} = b^{2} + c^{2}" size="1rem" /><M c="h^{2} = m * n" size="1rem" /><M c="c^{2} = a * m    b^{2} = a * n" size="1rem" /></Caja></Rej> },
    { id: 'obl', t: 'Triángulos cualesquiera', C: () => <Rej min={200}><div><Figura d={OBL} ancho={190} alto={130} /><M c="A + B + C = 180°" size="1rem" /></div><Caja t="Teorema del seno"><M c={SENO.replace(' = 2R', '')} size="1rem" /><T>(El cociente vale 2R)</T></Caja><Caja t="Teorema del coseno" color="#7c3aed"><L l={COS} size="0.98rem" /><M c={`cos A = ${f('b^{2} + c^{2} − a^{2}', '2bc')}`} size="0.98rem" /></Caja></Rej> },
    { id: 'area', t: 'Áreas, doble medida y pendientes', C: () => <Rej min={200}><Caja t="Áreas"><M c={`triángulo: S = ${f('a * b * sen C', 2)}`} size="0.98rem" /><M c={`S = ${raiz('p(p − a)(p − b)(p − c)')}`} size="0.98rem" /><M c={`polígono reg.: S = ${f('P * ap', 2)}`} size="0.98rem" /><M c={`ap = ${f('l', `2 tg ${f('180°', 'n')}`)}`} size="0.98rem" /></Caja><Caja t="Doble medida" color="#7c3aed"><Figura d={DOBLE} ancho={190} alto={115} /><M c="h = x * tg α" size="0.98rem" /><M c="h = (x + d) * tg β" size="0.98rem" /></Caja><Caja t="Pendiente" color="#ea580c"><M c={`tg α = ${f('subida', 'avance horizontal')}`} size="0.98rem" /><M c="pendiente (%) = 100 * tg α" size="0.98rem" /></Caja></Rej> },
    { id: 'not', t: 'Ángulos notables, radianes y signos', C: () => <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}><CircunferenciaNotables ancho={340} /><div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><TablaNotables /><TablaSignos /><M c={`180° = π rad        arco = α * r`} size="1rem" /></div></div> },
    { id: 'red', t: 'Relación entre cuadrantes', C: () => <Rej min={200}>{RED.map(([t, l]) => <Caja key={t} t={t}><L l={l} size="0.95rem" /></Caja>)}</Rej> },
    { id: 'ide', t: 'Identidades fundamentales', C: () => <Rej min={220}><Caja t="Fundamentales"><L l={FUND} size="1.05rem" /></Caja><Caja t="Recíprocas" color="#7c3aed"><L l={RECIP} size="1rem" /></Caja></Rej> },
    { id: 'sum', t: 'Suma, doble, mitad y sumas en productos', C: () => <Rej min={280}><Caja t="Suma y diferencia"><L l={SUMA} size="0.95rem" /></Caja><Caja t="Sumas en productos" color="#0d9488"><L l={PROD} size="0.95rem" /></Caja><Caja t="Ángulo doble" color="#7c3aed"><L l={DOBLES} size="0.9rem" /></Caja><Caja t="Ángulo mitad" color="#ea580c"><L l={MITAD} size="0.95rem" /></Caja></Rej> },
    { id: 'ecu', t: 'Ecuaciones trigonométricas', C: () => <Rej min={220}><Caja t="Soluciones"><M c="sen x = k :  α + 360°k ;  180° − α + 360°k" size="0.95rem" /><M c="cos x = k :  α + 360°k ;  360° − α + 360°k" size="0.95rem" /><M c="tg x = k :  α + 180°k" size="0.95rem" /></Caja><Caja t="Estrategias" color="#7c3aed"><T>Factor común · 2.º grado · sen² = 1 − cos² · ángulo doble · sumas en productos. Comprobar si se eleva al cuadrado.</T></Caja></Rej> },
    { id: 'fun', t: 'Funciones trigonométricas', C: () => <Rej min={280}><GraficaFuncion fs={[{ z: 'sen', a: 1, b: 1, nombre: 'sen x' }, { z: 'cos', a: 1, b: 1, nombre: 'cos x' }]} ancho={320} alto={140} /><GraficaFuncion fs={[{ z: 'tg', nombre: 'tg x', color: '#16a34a' }]} ancho={320} alto={140} rango={4} /><Caja t="y = A sen (bx + c) + d"><M c={`amplitud |A| ,  período ${f('360°', 'b')} = ${f('2π', 'b')}`} size="0.98rem" /><M c="máximo d + |A| ,  mínimo d − |A|" size="0.98rem" /></Caja></Rej> },
];
const PACKS = [['Todo', RESUMENES.map((r) => r.id)], ['4.º ESO', ['esq', 'rec', 'area', 'not', 'red', 'ide']], ['1.º Bach.: triángulos', ['esq', 'rec', 'obl', 'area']], ['1.º Bach.: identidades y ecuaciones', ['not', 'red', 'ide', 'sum', 'ecu', 'fun']]];

const boton = (on, c = '#0284c7') => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${c}`, background: on ? c : 'white', color: on ? 'white' : c, fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'inherit' });
function usePdf() {
    const [gen, setGen] = useState(false);
    const descargar = async (nodo, nombre) => { if (!nodo || gen) return; setGen(true); try { const { pdf, archivo } = await generarPdfBloques(nodo, nombre); pdf.save(archivo); } catch (e) { console.error(e); } setGen(false); };
    return [gen, descargar];
}

export function Resumenes() {
    const [sel, setSel] = useState(RESUMENES.map((r) => r.id));
    const ref = useRef(null);
    const [gen, descargar] = usePdf();
    const lista = RESUMENES.filter((r) => sel.includes(r.id));
    return (
        <div>
            <div style={{ background: 'white', borderRadius: 16, padding: 14, border: '1px solid #e2e8f0', marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>{PACKS.map(([t, ids]) => <button key={t} onClick={() => setSel(ids)} style={boton(ids.length === sel.length && ids.every((i) => sel.includes(i)), '#7c3aed')}>{t}</button>)}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>{RESUMENES.map((r) => <button key={r.id} onClick={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} style={boton(sel.includes(r.id))}>{sel.includes(r.id) ? '✓ ' : ''}{r.t}</button>)}</div>
                <button disabled={gen || !lista.length} onClick={() => descargar(ref.current, 'Formulario de trigonometría')} style={{ ...boton(true, '#16a34a'), padding: '11px 22px', fontSize: '1rem', opacity: lista.length ? 1 : 0.5 }}>{gen ? 'Preparando el PDF…' : '🖨️ Descargar PDF'}</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
                {/* Ancho fijo de hoja: el PDF sale igual en el móvil y en el ordenador */}
                <div ref={ref} style={{ width: 760, background: 'white', color: '#0f172a' }}>
                    <div data-bloque="" style={{ padding: '10px 14px', background: 'white', fontWeight: 900, fontSize: '1.3rem', color: '#0284c7' }}>📐 Trigonometría · Resumen de fórmulas <span style={{ float: 'right', fontSize: '0.8rem', color: '#94a3b8' }}>pikt.es</span></div>
                    {lista.map(({ id, t, C }) => <div key={id} data-bloque="" style={{ padding: '8px 14px', background: 'white' }}><div style={{ background: '#0284c7', color: 'white', fontWeight: 900, borderRadius: 8, padding: '5px 12px' }}>{t}</div><div style={{ padding: '4px 0', fontSize: '0.92rem' }}><C /></div></div>)}
                </div>
            </div>
        </div>
    );
}

export default function Teoria({ temaInicial = 'esquema', onPracticar }) {
    const [id, setId] = useState(temaInicial);
    const ref = useRef(null);
    const [gen, descargar] = usePdf();
    const t = TEMAS.find((x) => x.id === id) || TEMAS[0], i = TEMAS.indexOf(t);
    return (
        <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>{TEMAS.map((x) => <button key={x.id} onClick={() => setId(x.id)} style={boton(x.id === id)}>{x.t}</button>)}</div>
            <div ref={ref} style={{ background: 'white', borderRadius: 18, padding: '16px 18px', border: '1px solid #e2e8f0' }}>
                <div data-bloque="" style={{ background: 'white', padding: 2 }}>
                    <h2 style={{ margin: '0 0 2px', color: '#0369a1' }}>{t.t}</h2>
                    <div style={{ color: '#64748b', fontWeight: 700, fontSize: '0.85rem', marginBottom: 8 }}>{t.curso}</div>
                    <t.C />
                </div>
                {t.ej.map((d, k) => <div key={`${id}${k}`} data-bloque="" style={{ background: 'white', padding: 2 }}><Ejemplo def={d} /></div>)}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {i > 0 && <button onClick={() => setId(TEMAS[i - 1].id)} style={boton(false)}>← Anterior</button>}
                {i < TEMAS.length - 1 && <button onClick={() => setId(TEMAS[i + 1].id)} style={boton(false)}>Siguiente →</button>}
                <button onClick={() => onPracticar(t.ej.at(-1)[0], t.ej.at(-1)[2])} style={boton(true, '#ea580c')}>✏️ Practicar este tema</button>
                <button disabled={gen} onClick={() => descargar(ref.current, `Trigonometría ${t.t.replace(/[^\wáéíóúñ ]/gi, '')}`)} style={boton(true, '#16a34a')}>{gen ? 'Preparando…' : '🖨️ PDF de este tema'}</button>
            </div>
        </div>
    );
}
