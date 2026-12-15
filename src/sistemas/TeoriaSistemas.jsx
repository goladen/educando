// Teoría de sistemas de ecuaciones, de 2.º ESO a 2.º de Bachillerato. Los ejemplos salen
// del mismo motor que los ejercicios («🎲 Otro ejemplo») y cada tema enlaza con la práctica.
// Solo estilos en línea: así la impresión puede copiar el HTML tal cual.
import React, { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { generarSistema, pasosDe, textoSolucion, metodosDe, METODO_LABEL, CURSOS_SIS } from './motorSistemas.js';
import { GraficaSistema, Llave, Mates, Matriz, Pasos, Paso, VistaSistema, tieneGrafica } from './UISistemas.jsx';
import { fila } from './nucleo.js';

const Planos3D = lazy(() => import('./Planos3D.jsx'));
const filasPlanos = (A) => A.map((f) => fila(f.slice(0, 3), f[3], ['x', 'y', 'z']));
// Botón que despliega el visor 3D de los tres planos (three.js se carga solo al abrirlo)
function Ver3D({ A, nota, abierto = false }) {
    const [ver, setVer] = useState(abierto);
    return (
        <div style={{ marginTop: 10 }}>
            <button type="button" onClick={() => setVer((v) => !v)} style={{ padding: '6px 14px', borderRadius: 20, border: '2px solid #6c5ce7', background: ver ? '#6c5ce7' : 'white', color: ver ? 'white' : '#6c5ce7', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{ver ? '▲ Ocultar los planos' : '🧊 Ver los tres planos en 3D'}</button>
            {ver && (
                <div style={{ marginTop: 8 }}>
                    {nota && <div style={{ fontWeight: 800, marginBottom: 6 }}>{nota}</div>}
                    <Suspense fallback={<div style={{ padding: 30, textAlign: 'center', fontWeight: 800, color: '#6c5ce7' }}>Cargando el visor 3D…</div>}>
                        <Planos3D A={A} filas={filasPlanos(A)} alto={380} />
                    </Suspense>
                </div>
            )}
        </div>
    );
}
// Los tres casos posibles (generados con números nuevos): una solución, infinitas, ninguna
function CasosPlanos() {
    const [caso, setCaso] = useState('SCD');
    const [k, setK] = useState(0);
    const e = useMemo(() => generarSistema('clasif', 'dificil', caso), [caso, k]); // eslint-disable-line react-hooks/exhaustive-deps
    const chip = (on) => ({ padding: '6px 12px', borderRadius: 20, border: '2px solid #0984e3', background: on ? '#0984e3' : 'white', color: on ? 'white' : '#0984e3', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.85rem' });
    return (
        <div style={{ border: '2px solid #bfdbfe', background: '#f8fbff', borderRadius: 14, padding: 14, margin: '0 0 16px' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {[['SCD', '🎯 Una solución'], ['SCI', '♾️ Infinitas'], ['SI', '🚫 Ninguna']].map(([id, l]) => <button key={id} type="button" style={chip(caso === id)} onClick={() => setCaso(id)}>{l}</button>)}
                <button type="button" style={chip(false)} onClick={() => setK((n) => n + 1)}>🎲 Otro</button>
            </div>
            <Suspense fallback={<div style={{ padding: 30, textAlign: 'center', fontWeight: 800, color: '#0984e3' }}>Cargando el visor 3D…</div>}>
                <Planos3D key={`${caso}-${k}`} A={e.planos} filas={e.filas} alto={380} />
            </Suspense>
        </div>
    );
}

const P = ({ children }) => <p style={{ margin: '0 0 10px', lineHeight: 1.6 }}>{children}</p>;
const M = ({ children }) => <Mates v={children} size="1.08em" />;
const Lista = ({ items, ol }) => { const T = ol ? 'ol' : 'ul'; return <T style={{ margin: '0 0 12px', paddingLeft: 24, lineHeight: 1.65 }}>{items.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}</T>; };
const Sis = ({ filas }) => <div style={{ padding: '6px 0 12px 12px', overflowX: 'auto' }}><Llave filas={filas} size="1.25rem" /></div>;
const H = ({ children }) => <h3 style={{ margin: '18px 0 8px', color: '#6c5ce7', fontSize: '1.08rem' }}>{children}</h3>;
const Ojo = ({ children }) => <div style={{ background: '#fff4e6', borderRadius: 12, padding: '10px 14px', color: '#8a4b00', margin: '0 0 12px', lineHeight: 1.55 }}><b>⚠️ Cuidado: </b>{children}</div>;
const Tabla = ({ cab, filas }) => (
    <div style={{ overflowX: 'auto', marginBottom: 12 }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.95rem' }}>
            <thead><tr>{cab.map((c, i) => <th key={i} style={{ border: '1px solid #cfd4e8', padding: '6px 10px', background: '#eef0ff', textAlign: 'left' }}>{c}</th>)}</tr></thead>
            <tbody>{filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} style={{ border: '1px solid #cfd4e8', padding: '6px 10px', verticalAlign: 'top' }}>{c}</td>)}</tr>)}</tbody>
        </table>
    </div>
);

// Ejemplo resuelto, con otros números cada vez
function Ejemplo({ tipo, dif = 'facil', metodo, opc, grafica = false, imprimir, titulo = 'Ejemplo resuelto', comparar = false }) {
    const [k, setK] = useState(0);
    const [met, setMet] = useState(metodo);
    const e = useMemo(() => generarSistema(tipo, dif, opc), [tipo, dif, opc, k]); // eslint-disable-line react-hooks/exhaustive-deps
    const mets = comparar ? metodosDe(e) || [] : [];
    const pasos = useMemo(() => pasosDe(e, met), [e, met]);
    return (
        <div style={{ border: '2px solid #fbd38d', background: '#fffaf0', borderRadius: 14, padding: 14, margin: '0 0 16px', color: '#4a3a10', breakInside: 'avoid' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <b>{titulo}</b>
                {!imprimir && <button type="button" onClick={() => setK((n) => n + 1)} style={{ padding: '5px 12px', borderRadius: 20, border: '2px solid #b7791f', background: 'white', color: '#b7791f', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>🎲 Otro ejemplo</button>}
            </div>
            {e.enunciado ? <P><b>{e.enunciado}</b></P> : <div style={{ padding: '4px 0 10px 8px', overflowX: 'auto' }}>{e.pregunta && <P>{e.pregunta}</P>}<VistaSistema e={e} size="1.3rem" color="#4a3a10" /></div>}
            {mets.length > 1 && !imprimir && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8, fontSize: '0.85rem' }}>
                    <span>Resolverlo por:</span>
                    {mets.map((m) => <button key={m} type="button" onClick={() => setMet(m)} style={{ padding: '4px 10px', borderRadius: 20, border: '2px solid #b7791f', background: (mets.includes(met) ? met : mets[0]) === m ? '#b7791f' : 'white', color: (mets.includes(met) ? met : mets[0]) === m ? 'white' : '#b7791f', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem' }}>{METODO_LABEL[m]}</button>)}
                </div>
            )}
            {imprimir
                ? <ol style={{ margin: 0, paddingLeft: 24 }}>{pasos.map((p, i) => <li key={i} style={{ marginBottom: 6 }}><Paso p={p} /></li>)}</ol>
                : <Pasos key={`${k}-${met}`} pasos={pasos} inicial={pasos.length} />}
            <div style={{ marginTop: 8, fontWeight: 800, color: '#1b7a45' }}>✅ {e.explicacion || textoSolucion(e)}</div>
            {grafica && tieneGrafica(e) && <div style={{ maxWidth: 300, marginTop: 10 }}><GraficaSistema e={e} ancho={300} /></div>}
            {e.planos && !imprimir && <Ver3D key={k} A={e.planos} nota={e.planosNota} />}
        </div>
    );
}

const TEMAS = [
    { id: 'que', cursos: ['2', '3', '4'], titulo: '¿Qué es un sistema de ecuaciones?', modo: 'visual', cuerpo: (imp) => (<>
        <P>Un <b>sistema de ecuaciones</b> es un conjunto de ecuaciones que se tienen que cumplir <b>a la vez</b>. Resolverlo es hallar los valores de las incógnitas que las cumplen todas.</P>
        <Sis filas={['x + y = 7', 'x − y = 3']} />
        <P>La pareja <M>x = 5, y = 2</M> es solución porque <M>5 + 2 = 7</M> y <M>5 − 2 = 3</M>. En cambio <M>x = 4, y = 3</M> cumple la primera, pero no la segunda: no es solución del sistema.</P>
        <P>Una ecuación con dos incógnitas tiene infinitas soluciones; al exigir las dos ecuaciones a la vez normalmente queda una sola. Con dibujos funciona igual:</P>
        <Ejemplo tipo="visual" dif="medio" opc="cascada" imprimir={imp} />
    </>) },
    { id: 'reduccion', cursos: ['2', '3', '4', 'b1'], titulo: 'Método de reducción', modo: '2x2', metodo: 'reduccion', cuerpo: (imp) => (<>
        <P>Consiste en <b>sumar las dos ecuaciones para que desaparezca una incógnita</b>.</P>
        <Lista ol items={['Elige la incógnita que vas a eliminar.', 'Multiplica cada ecuación por un número para que los coeficientes de esa incógnita sean opuestos (por ejemplo, 6 y −6: su m.c.m.).', 'Suma las ecuaciones: queda una ecuación con una incógnita. Resuélvela.', 'Sustituye el valor en una de las ecuaciones iniciales para hallar la otra.', 'Comprueba la solución en las dos.']} />
        <Ojo>al multiplicar una ecuación por un número, multiplica <b>todos</b> los términos, también el de después del igual.</Ojo>
        <Ejemplo tipo="2x2" dif="medio" metodo="reduccion" imprimir={imp} />
    </>) },
    { id: 'sustitucion', cursos: ['2', '3', '4', 'b1'], titulo: 'Método de sustitución', modo: '2x2', metodo: 'sustitucion', cuerpo: (imp) => (<>
        <Lista ol items={['Despeja una incógnita en una de las ecuaciones (mejor la que tenga coeficiente 1 o −1).', 'Sustituye esa expresión, entre paréntesis, en la otra ecuación.', 'Resuelve la ecuación que queda.', 'Calcula la otra incógnita con el despeje del principio.']} />
        <Ojo>hay que sustituir en la <b>otra</b> ecuación. Si lo haces en la misma, te saldrá 0 = 0.</Ojo>
        <Ejemplo tipo="2x2" metodo="sustitucion" imprimir={imp} />
    </>) },
    { id: 'igualacion', cursos: ['2', '3', '4', 'b1'], titulo: 'Método de igualación', modo: '2x2', metodo: 'igualacion', cuerpo: (imp) => (<>
        <P>Se despeja la <b>misma</b> incógnita en las dos ecuaciones y se igualan las dos expresiones.</P>
        <Ejemplo tipo="2x2" dif="medio" metodo="igualacion" imprimir={imp} />
        <Tabla cab={['¿Qué método conviene?', 'Cuándo']} filas={[['Reducción', 'Casi siempre. Es el más corto si hay coeficientes iguales, opuestos o múltiplos.'], ['Sustitución', 'Si alguna incógnita tiene coeficiente 1 o −1, y en los sistemas no lineales.'], ['Igualación', 'Si la misma incógnita ya está despejada (o casi) en las dos ecuaciones.']]} />
    </>) },
    { id: 'grafico', cursos: ['2', '3', '4'], titulo: 'Método gráfico', modo: 'grafico', cuerpo: (imp) => (<>
        <P>Cada ecuación de primer grado con dos incógnitas es una <b>recta</b>. La solución del sistema es el <b>punto de corte</b>.</P>
        <Lista ol items={['Despeja y en cada ecuación.', 'Haz una tabla con dos o tres valores de x y calcula y.', 'Dibuja las dos rectas en los mismos ejes.', 'Lee las coordenadas del punto en el que se cortan.']} />
        <Ejemplo tipo="2x2" metodo="sustitucion" grafica imprimir={imp} />
    </>) },
    { id: 'denominadores', cursos: ['2', '3', '4'], titulo: 'Con paréntesis y denominadores', modo: '2x2pd', cuerpo: (imp) => (<>
        <P>Antes de aplicar un método hay que dejar las dos ecuaciones en la <b>forma general</b> <M>ax + by = c</M>:</P>
        <Lista ol items={[<>Quita denominadores: multiplica <b>todos</b> los términos de la ecuación por el m.c.m.</>, 'Quita paréntesis.', 'Lleva las incógnitas a la izquierda y los números a la derecha.', 'Simplifica si se puede y resuelve por el método que prefieras.']} />
        <Ojo>la raya de fracción hace de paréntesis. Si delante lleva un menos, cambian de signo <b>todos</b> los términos del numerador: <M>{'−FRAC(x − 3,2)'}</M> multiplicado por 2 es <M>−(x − 3) = −x + 3</M>.</Ojo>
        <Ejemplo tipo="2x2pd" dif="medio" imprimir={imp} />
    </>) },
    { id: 'clasificar', cursos: ['3', '4', 'b1'], titulo: 'Número de soluciones: clasificar sistemas', modo: 'clasif', cuerpo: (imp) => (<>
        <P>Para el sistema</P>
        <Sis filas={['ax + by = c', 'a′x + b′y = c′']} />
        <Tabla cab={['Tipo', 'Soluciones', 'Rectas', 'Coeficientes']} filas={[
            ['Compatible determinado', 'Una', 'Secantes (se cortan)', <M key="1">{'FRAC(a,a′) ≠ FRAC(b,b′)'}</M>],
            ['Compatible indeterminado', 'Infinitas', 'Coincidentes (la misma)', <M key="2">{'FRAC(a,a′) = FRAC(b,b′) = FRAC(c,c′)'}</M>],
            ['Incompatible', 'Ninguna', 'Paralelas', <M key="3">{'FRAC(a,a′) = FRAC(b,b′) ≠ FRAC(c,c′)'}</M>]]} />
        <P>Al resolverlo también se nota: si llegas a <M>0 = 0</M> hay infinitas soluciones, y si llegas a algo imposible, como <M>0 = 5</M>, no hay ninguna.</P>
        <Ejemplo tipo="clasif" dif="medio" grafica imprimir={imp} />
    </>) },
    { id: 'problemas', cursos: ['2', '3', '4'], titulo: 'Plantear problemas', modo: 'problemas', cuerpo: (imp) => (<>
        <Lista ol items={['Lee y decide qué es x y qué es y (lo que te preguntan).', 'Escribe una ecuación por cada dato que relacione las incógnitas: hacen falta tantas como incógnitas.', 'Resuelve el sistema.', 'Comprueba que la solución tiene sentido y contesta con su unidad.']} />
        <Tabla cab={['Tipo de problema', 'Cómo se plantea']} filas={[
            ['Cifras de un número', <>Decenas x, unidades y: el número es <M>10x + y</M> y, al invertirlo, <M>10y + x</M>. Con tres cifras: <M>100x + 10y + z</M>.</>],
            ['Edades', <>Hace n años: <M>x − n, y − n</M>. Dentro de n años: <M>x + n, y + n</M>. ¡Cambian las dos!</>],
            ['Mezclas y aleaciones', <>Una ecuación con las cantidades, <M>x + y = total</M>, y otra con el precio o la sustancia pura: cantidad · precio (o % o ley).</>],
            ['Móviles', <>Espacio = velocidad · tiempo. Si van al encuentro, los espacios suman la distancia; si se persiguen, son iguales.</>],
            ['Proporcionalidad inversa', <>El producto es constante. Si vienen k menos y pagan d más: <M>xy = (x − k)(y + d)</M>.</>],
            ['Grifos y trabajos', <>En una hora cada uno hace <M>{'FRAC(1,x)'}</M> y <M>{'FRAC(1,y)'}</M> del trabajo, y juntos, la suma.</>],
            ['Áreas y volúmenes', <>Perímetro <M>2x + 2y</M>, área <M>xy</M>, Pitágoras <M>x² + y² = d²</M>, cilindro <M>πr²h</M>.</>],
            ['Descuentos', <>Rebajar un 20 % es multiplicar por 0,8; subir un 20 %, por 1,2.</>],
            ['Física', <>Equilibrio de fuerzas y momentos, <M>v = v₀ + at</M>, <M>V = I·R</M>, conservación de la cantidad de movimiento…</>]]} />
        <Ejemplo tipo="problemas" opc="cifras" imprimir={imp} />
        <Ejemplo tipo="problemas" dif="medio" opc="inversa" imprimir={imp} />
        <Ejemplo tipo="problemas" dif="medio" opc="fisica" imprimir={imp} />
    </>) },
    { id: 'nolineales', cursos: ['3', '4', 'b1'], titulo: 'Sistemas no lineales: tres técnicas', modo: 'nlPot', cuerpo: (imp) => (<>
        <P>Son los que tienen <M>x²</M>, <M>xy</M>, raíces, incógnitas en el denominador, potencias… Pueden tener <b>varias soluciones</b> (cada una es una pareja) y algunas pueden ser <b>falsas</b>, así que hay que comprobarlas. Se resuelven con las mismas ideas que los lineales, aplicadas con cabeza:</P>
        <Tabla cab={['Técnica', 'En qué consiste', 'Cuándo conviene']} filas={[
            [<b key="1">1. Sustitución</b>, 'Despejar en una ecuación una incógnita, o una expresión entera, y sustituirla en la otra.', 'Si hay una ecuación de primer grado, o si una expresión (x + y, xy…) aparece en las dos.'],
            [<b key="2">2. Reducción</b>, 'Sumar o restar las ecuaciones, multiplicando antes alguna por un número, para que desaparezca un término.', <>Si los mismos términos (<M>x²</M> e <M>y²</M>, <M>{'SQRT(x)'}</M>, <M>xy</M>…) están en las dos ecuaciones.</>],
            [<b key="3">3. Cambio de variable</b>, <>Llamar <M>u</M>, <M>v</M> a los bloques que se repiten, resolver el sistema (lineal) en u y v y <b>deshacer el cambio</b>.</>, <>Si el sistema es «lineal en bloques»: <M>{'SQRT(x)'}</M> y <M>{'SQRT(y)'}</M>, <M>{'FRAC(1,x)'}</M> y <M>{'FRAC(1,y)'}</M>, <M>{'2^{x}'}</M> y <M>{'3^{y}'}</M>, log x y log y…</>]]} />

        <H>1. Despejar y sustituir</H>
        <P>Se despeja la incógnita más fácil (casi siempre en la ecuación de primer grado) y se sustituye en la otra; normalmente sale una ecuación de segundo grado. Después se calcula la otra incógnita <b>con el despeje</b> para cada solución.</P>
        <Ejemplo titulo="Despejando una incógnita" tipo="nlPot" dif="medio" opc="circ" grafica imprimir={imp} />
        <P>A veces no hace falta despejar una letra: se sustituye una <b>expresión</b> entera que aparece en las dos ecuaciones.</P>
        <Ejemplo titulo="Sustituyendo una expresión" tipo="nlPot" dif="medio" opc="factor" imprimir={imp} comparar />
        <Ojo>calcula la otra incógnita con el despeje (de primer grado). Si la calculas con una ecuación con cuadrados, aparecen soluciones que no son del sistema.</Ojo>

        <H>2. Sumar o restar las ecuaciones</H>
        <P>Si los términos difíciles son iguales en las dos ecuaciones, se multiplica una (o las dos) por un número y se suman o restan para que se vaya uno de ellos, como en el método de reducción.</P>
        <Ejemplo titulo="Con x² e y²" tipo="nlPot" dif="medio" opc="cuadrados" imprimir={imp} comparar />
        <Ejemplo titulo="Sumando el doble de una ecuación" tipo="nlPot" dif="medio" opc="simetrico" imprimir={imp} comparar />
        <Ojo>al final, la raíz cuadrada da <b>dos signos</b>: <M>x² = 9 ⇒ x = ±3</M>. Combinando signos puede haber hasta cuatro soluciones.</Ojo>

        <H>3. Cambio de variable</H>
        <Lista ol items={[<>Busca los bloques que se repiten y ponles nombre: <M>{'u = FRAC(1,x)'}</M>, <M>{'v = FRAC(1,y)'}</M>.</>, 'Escribe el sistema en u y v: suele quedar lineal.', 'Resuélvelo por el método que quieras.', <>Deshaz el cambio: si <M>{'u = FRAC(1,x) = 2'}</M>, entonces <M>{'x = FRAC(1,2)'}</M>.</>]} />
        <Ejemplo titulo="Con x en el denominador" tipo="nlFrac" dif="medio" opc="inversas" metodo="cambio" imprimir={imp} comparar />
        <Ejemplo titulo="Con raíces" tipo="nlRad" dif="dificil" opc="cambio" metodo="cambio" imprimir={imp} comparar />
        <Ejemplo titulo="Exponencial" tipo="nlExp" dif="medio" opc="cambio" metodo="cambio" imprimir={imp} comparar />
        <Ojo>no te olvides de deshacer el cambio: la solución del sistema es x, y, no u, v. Y revisa las condiciones: <M>{'t = SQRT(x)'}</M> no puede ser negativa.</Ojo>
        <P>Los tres caminos llevan a la misma solución. Con los botones «Resolverlo por» de los ejemplos puedes comparar las técnicas en el mismo sistema.</P>
    </>) },
    { id: 'raices', cursos: ['4', 'b1'], titulo: 'Sistemas con raíces', modo: 'nlRad', cuerpo: (imp) => (<>
        <Lista items={[<>Si cada raíz aparece igual en las dos ecuaciones, haz un <b>cambio de variable</b>: <M>{'u = SQRT(x)'}</M>, <M>{'v = SQRT(y)'}</M>.</>, 'Si no, aísla la raíz y eleva al cuadrado los dos miembros (o sustituye antes con la otra ecuación).']} />
        <Ojo>al elevar al cuadrado pueden aparecer <b>soluciones falsas</b>. Comprueba siempre en el sistema inicial: una raíz cuadrada nunca da un número negativo.</Ojo>
        <Ejemplo tipo="nlRad" dif="dificil" imprimir={imp} />
    </>) },
    { id: 'racionales', cursos: ['4', 'b1'], titulo: 'Con la incógnita en el denominador', modo: 'nlFrac', cuerpo: (imp) => (<>
        <Lista items={[<>Si en las dos ecuaciones se repiten los mismos denominadores, cambio de variable: <M>{'u = FRAC(1,x)'}</M>, <M>{'v = FRAC(1,y)'}</M>. Queda un sistema lineal.</>, 'Si solo hay una fracción, multiplica en cruz o por el denominador y después sustituye.']} />
        <Ojo>los valores que anulan un denominador no pueden ser solución.</Ojo>
        <Ejemplo tipo="nlFrac" dif="medio" imprimir={imp} />
    </>) },
    { id: 'explog', cursos: ['4', 'b1'], titulo: 'Sistemas exponenciales y logarítmicos', modo: 'nlExp', cuerpo: (imp) => (<>
        <P><b>Exponenciales.</b> Si cada miembro se puede escribir como una potencia de la misma base, se igualan los exponentes. Si hay sumas, cambio de variable <M>{'u = 2^{x}, v = 3^{y}'}</M>.</P>
        <Ejemplo tipo="nlExp" dif="medio" imprimir={imp} />
        <P><b>Logarítmicos.</b> Se agrupan con las propiedades y se quita el logaritmo:</P>
        <Lista items={[<M key="a">log A + log B = log (A·B)</M>, <M key="b">{'log A − log B = log FRAC(A,B)'}</M>, <M key="c">{'n·log A = log A^{n}'}</M>, <M key="d">{'log A = k   ⇔   A = 10^{k}'}</M>]} />
        <Ojo>solo existen logaritmos de números positivos: descarta las demás soluciones.</Ojo>
        <Ejemplo tipo="nlLog" dif="medio" imprimir={imp} />
    </>) },
    { id: 'gauss', cursos: ['4', 'b1', 'b2'], titulo: 'Tres incógnitas: método de Gauss', modo: '3x3', metodo: 'gaussEc', cuerpo: (imp) => (<>
        <P>La idea es <b>escalonar</b> el sistema: quitar una incógnita de cada ecuación hasta que la última tenga una sola. Después se despeja de abajo arriba.</P>
        <Sis filas={['ax + by + cz = d', 'ey + fz = g', 'hz = i']} />
        <H>Con ecuaciones (4.º de ESO)</H>
        <Lista ol items={['Numera las ecuaciones (1), (2), (3). Si conviene, cámbialas de orden para que la (1) tenga x con coeficiente 1.', 'Combina la (1) con la (2) y con la (3) para quitar la x de las dos: por ejemplo, (2) − 2·(1).', 'Combina las dos nuevas para quitar la y de la última.', 'Despeja z en la última, sustituye en la segunda para hallar y, y en la primera para hallar x.']} />
        <Ejemplo titulo="Gauss con ecuaciones" tipo="3x3" dif="facil" metodo="gaussEc" imprimir={imp} comparar />
        <H>Con matrices (Bachillerato)</H>
        <P>Es lo mismo, pero sin escribir las letras: se trabaja con la <b>matriz ampliada</b> (coeficientes y, tras la raya, los términos independientes). Se permiten tres transformaciones, que no cambian las soluciones: intercambiar filas, multiplicar una fila por un número distinto de 0 y sumar a una fila un múltiplo de otra.</P>
        <Ejemplo titulo="Gauss con matrices" tipo="3x3" dif="medio" metodo="gauss" imprimir={imp} comparar />
        <H>Con denominadores y paréntesis</H>
        <P>Igual que en los de dos incógnitas: primero se quitan los denominadores de cada ecuación (multiplicando por su m.c.m.) y los paréntesis, se deja el sistema en forma general y después se aplica Gauss.</P>
        <Ejemplo titulo="3×3 con denominadores" tipo="3x3c" dif="medio" metodo="gaussEc" imprimir={imp} comparar />
        <H>Interpretación geométrica: tres planos</H>
        <P>Cada ecuación con tres incógnitas es un <b>plano</b> del espacio. Resolver el sistema es buscar los puntos comunes a los tres planos. Dos planos que no son paralelos se cortan en una recta; la solución es el punto donde se cruzan esas rectas. Gira el dibujo para verlo desde todos los lados:</P>
        {!imp && <CasosPlanos />}
        <Tabla cab={['Posición de los planos', 'Soluciones']} filas={[['Se cortan en un punto', 'Una (compatible determinado)'], ['Pasan por una misma recta, o dos coinciden', 'Infinitas (compatible indeterminado)'], ['Se cortan dos a dos en tres rectas paralelas («prisma»)', 'Ninguna (incompatible)'], ['Dos (o los tres) son paralelos', 'Ninguna (incompatible)']]} />
        <P>Si al escalonar sale una fila <M>0 0 0 | 0</M> (la ecuación <M>0 = 0</M>), sobra una ecuación: infinitas soluciones. Si sale <M>0 0 0 | k</M> con <M>k ≠ 0</M> (<M>0 = k</M>), es incompatible.</P>
    </>) },
    { id: 'cramer', cursos: ['b1', 'b2'], titulo: 'Regla de Cramer', modo: '3x3', metodo: 'cramer', cuerpo: (imp) => (<>
        <P>Si hay tantas ecuaciones como incógnitas y el determinante de la matriz de coeficientes no es 0, el sistema es compatible determinado y cada incógnita es un cociente de determinantes:</P>
        <P><M>{'x = FRAC(Δx,|A|),   y = FRAC(Δy,|A|),   z = FRAC(Δz,|A|)'}</M></P>
        <P>donde en Δx se cambia la columna de x por los términos independientes (y lo mismo con y, z). Los determinantes se calculan así:</P>
        <P><Matriz mat={{ det: true, filas: [['a', 'b'], ['c', 'd']] }} /> <M>= ad − bc</M></P>
        <P><Matriz mat={{ det: true, filas: [['a', 'b', 'c'], ['d', 'e', 'f'], ['g', 'h', 'i']] }} /> <M>= aei + bfg + cdh − ceg − bdi − afh</M> (Sarrus)</P>
        <Ejemplo tipo="2x2" dif="medio" metodo="cramer" imprimir={imp} />
        <Ejemplo tipo="3x3" metodo="cramer" imprimir={imp} />
    </>) },
    { id: 'rouche', cursos: ['b2'], titulo: 'Teorema de Rouché-Frobenius y parámetros', modo: 'param', cuerpo: (imp) => (<>
        <P>Un sistema es compatible si y solo si el rango de la matriz de coeficientes A es igual al de la ampliada A*. Con n incógnitas:</P>
        <Tabla cab={['Rangos', 'Tipo de sistema']} filas={[['rg(A) = rg(A*) = n', 'Compatible determinado (una solución)'], ['rg(A) = rg(A*) < n', 'Compatible indeterminado (infinitas; dependen de n − rg(A) parámetros)'], ['rg(A) ≠ rg(A*)', 'Incompatible (ninguna)']]} />
        <P><b>Discutir según un parámetro m:</b></P>
        <Lista ol items={['Calcula |A| en función de m e iguálalo a 0.', 'Para los demás valores de m, |A| ≠ 0: compatible determinado.', 'Sustituye cada valor que anula |A| y compara los rangos de A y A*.']} />
        <Ejemplo tipo="param" dif="dificil" imprimir={imp} />
    </>) },
];

export default function TeoriaSistemas({ isMobile, onPracticar, onFichas }) {
    const [curso, setCurso] = useState('2');
    const [abierto, setAbierto] = useState('que');
    const [impTodo, setImpTodo] = useState(false);
    const hoja = useRef(null);
    const temas = TEMAS.filter((t) => !curso || t.cursos.includes(curso));
    const tema = temas.find((t) => t.id === abierto) || temas[0];
    const chip = (on) => ({ padding: '8px 14px', borderRadius: 20, border: '2px solid #6c5ce7', background: on ? '#6c5ce7' : 'white', color: on ? 'white' : '#6c5ce7', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.88rem' });

    // Imprime (o guarda en PDF desde el navegador) el tema abierto o los apuntes de todo el curso
    const imprimir = (todo) => {
        const v = window.open('', '_blank');
        if (!v) return;
        v.document.write('<!doctype html><meta charset="utf-8"><title>Teoría de sistemas de ecuaciones · PiKT</title><body style="font-family:Segoe UI,sans-serif;color:#222">Preparando los apuntes…</body>');
        const copiar = () => {
            const html = hoja.current?.innerHTML || '';
            v.document.body.innerHTML = `<style>@page{size:A4;margin:14mm}body{font-family:'Segoe UI',sans-serif;font-size:11.5pt;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}h2{color:#4b3db3;margin:14px 0 8px}</style>${html}`;
            setImpTodo(false);
            setTimeout(() => { v.focus(); v.print(); }, 350);
        };
        setImpTodo(todo ? 'curso' : 'tema');
        setTimeout(copiar, 250);
    };

    return (
        <div style={{ maxWidth: 1100, margin: '0 auto', color: '#2f3542', textAlign: 'left' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 14 }}>
                {CURSOS_SIS.map(([id, l]) => <button key={id} type="button" style={chip(curso === id)} onClick={() => setCurso(id)}>{l}</button>)}
                <button type="button" style={chip(!curso)} onClick={() => setCurso(null)}>Todo</button>
            </div>
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 16, alignItems: 'flex-start' }}>
                <nav aria-label="Temas" style={{ flex: isMobile ? 'none' : '0 0 250px', width: isMobile ? '100%' : undefined, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {temas.map((t, i) => (
                        <button key={t.id} type="button" onClick={() => setAbierto(t.id)} aria-current={t === tema}
                            style={{ textAlign: 'left', padding: '10px 14px', borderRadius: 12, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, background: t === tema ? '#6c5ce7' : 'white', color: t === tema ? 'white' : '#2f3542' }}>{i + 1}. {t.titulo}</button>
                    ))}
                </nav>
                <article style={{ flex: 1, minWidth: 0, width: isMobile ? '100%' : undefined, background: 'white', borderRadius: 20, border: '2px solid #e4e7eb', padding: isMobile ? 14 : 24, boxSizing: 'border-box' }}>
                    <h2 style={{ margin: '0 0 12px', color: '#4b3db3' }}>{tema.titulo}</h2>
                    <div key={tema.id} style={{ fontSize: '1.02rem' }}>{tema.cuerpo(false)}</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                        <button type="button" style={chip(true)} onClick={() => onPracticar(tema.modo, tema.metodo)}>✏️ Practicar esto</button>
                        <button type="button" style={chip(false)} onClick={onFichas}>🖨️ Ficha PDF de ejercicios</button>
                        <button type="button" style={chip(false)} onClick={() => imprimir(false)}>📄 Imprimir este tema</button>
                        <button type="button" style={chip(false)} onClick={() => imprimir(true)}>📚 Imprimir los apuntes {curso ? `de ${CURSOS_SIS.find(([c]) => c === curso)[1]}` : 'completos'}</button>
                    </div>
                </article>
            </div>
            {impTodo && (
                <div ref={hoja} style={{ position: 'absolute', left: -9999, top: 0, width: 700 }} aria-hidden="true">
                    {(impTodo === 'curso' ? temas : [tema]).map((t) => <section key={t.id}><h2>{t.titulo}</h2>{t.cuerpo(true)}</section>)}
                </div>
            )}
        </div>
    );
}
