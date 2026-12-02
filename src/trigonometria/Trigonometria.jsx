import React, { lazy, Suspense, useEffect, useState } from 'react';
import BotonFichas from '../components/BotonFichas';
import ConversorVisual from '../unidades/ConversorVisual.jsx';
import { renderMath } from '../utils/MathRender';
import { Paso } from '../sistemas/UISistemas.jsx';
import { GRUPOS, NIVELES, TIPOS, tipoDe } from './motor.js';
import { CATS, N_PROBLEMAS } from './problemas.js';
import { n, gr, sen, cos, radMat, exacto, exMat, cuadranteDe, referencia, ROMANO } from './nucleo.js';
import { dibTri, resolver } from './triangulos.js';
import { Circunferencia, Figura, GraficaFuncion } from './Dibujos.jsx';
import Teoria, { Esquema, Resumenes } from './Teoria.jsx';
import Practica from './Practica.jsx';

const QuizMandos = lazy(() => import('../mandos/QuizMandos.jsx'));

// ─────────────────────────────────────────────────────────────────────────────
//  📐 TRIGONOMETRÍA (Math World, /trigonometria) · 4.º ESO y Bachillerato
//  Teoría, resúmenes PDF, esquema guiado, práctica por tipos, problemas reales,
//  resolutor paso a paso, circunferencia interactiva, fichas, mandos e Invasión Pi.
// ─────────────────────────────────────────────────────────────────────────────
const C = '#0284c7', LS = 'pikt_trigo_cfg';
const leer = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch { return {}; } };
const chip = (on, c) => ({ padding: '7px 13px', borderRadius: 999, border: `2px solid ${c}`, background: on ? c : 'white', color: on ? 'white' : c, fontWeight: 800, fontSize: '0.86rem', cursor: 'pointer', fontFamily: 'inherit' });
const caja = { background: 'white', borderRadius: 18, padding: 16, border: '1px solid #e2e8f0', boxShadow: '0 4px 14px rgba(15,23,42,0.06)' };
// Tipos que se pueden guiar con el esquema
const GUIADOS = ['rectLado', 'rectAngulo', 'pitagoras', 'seno', 'coseno', 'resolver', 'ambiguo'];

function Tarjeta({ emoji, titulo, texto, color, onClick }) {
    return (
        <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, border: `2px solid ${color}`, background: 'white', cursor: 'pointer', textAlign: 'left', boxShadow: '0 5px 16px rgba(15,23,42,0.07)', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' }}>
            <span style={{ fontSize: '2rem', background: `${color}18`, borderRadius: 14, width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{emoji}</span>
            <span><span style={{ display: 'block', fontWeight: 900, color, fontSize: '1.05rem' }}>{titulo}</span><span style={{ display: 'block', color: '#64748b', fontSize: '0.86rem', fontWeight: 600, marginTop: 2 }}>{texto}</span></span>
        </button>
    );
}

// ── Resolutor: cualquier triángulo a partir de tres datos, con el esquema ────
const EJEMPLOS = [['Rectángulo', { A: '90', B: '35', a: '12' }], ['Dos ángulos y un lado', { A: '50', B: '70', c: '8' }], ['Dos lados y su ángulo', { A: '60', b: '7', c: '10' }], ['Tres lados', { a: '7', b: '8', c: '11' }], ['Dos soluciones', { A: '40', a: '6', b: '8' }], ['Imposible', { A: '40', a: '3', b: '8' }]];
function Resolutor() {
    const [d, setD] = useState(EJEMPLOS[2][1]);
    const [vis, setVis] = useState(1);
    const [cual, setCual] = useState(0);
    const num = (t) => { const v = Number(String(t).trim().replace(',', '.').replace(/[°º]/g, '')); return String(t).trim() === '' ? undefined : v; };
    const datos = Object.fromEntries(Object.entries(d).map(([k, t]) => [k, num(t)]).filter(([, v]) => v !== undefined));
    const invalido = Object.values(datos).some((v) => !Number.isFinite(v));
    const r = invalido ? { soluciones: [], error: 'Escribe solo números.' } : resolver(datos);
    const s = r.soluciones[Math.min(cual, r.soluciones.length - 1)];
    const cambiar = (x) => { setD(x); setVis(1); setCual(0); };
    const et = s ? Object.fromEntries(['A', 'B', 'C', 'a', 'b', 'c'].map((k) => { const dado = datos[k] !== undefined, ver = dado || vis >= s.pasos.length; return [k, k < 'a' ? (ver ? gr(s.val[k]) : k) : ver ? `${k} = ${n(s.val[k])}` : k]; })) : {};
    return (
        <div style={caja}>
            <p style={{ margin: '0 0 8px', fontWeight: 600 }}>Escribe <b>tres datos</b> (uno, al menos, un lado). Los ángulos, en grados. El lado a está enfrente de A, el b de B y el c de C.</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>{EJEMPLOS.map(([t, x]) => <button key={t} onClick={() => cambiar(x)} style={chip(false, '#7c3aed')}>{t}</button>)}<button onClick={() => cambiar({})} style={chip(false, '#dc2626')}>🗑️ Vaciar</button></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 130px))', gap: 8 }}>{['A', 'B', 'C', 'a', 'b', 'c'].map((k) => <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, color: k < 'a' ? '#c2410c' : C }}>{k}<input value={d[k] ?? ''} inputMode="decimal" onChange={(e) => cambiar({ ...d, [k]: e.target.value })} style={{ width: '100%', minWidth: 0, padding: '8px 10px', borderRadius: 10, border: '2px solid #cbd5e1', fontSize: '1rem', fontWeight: 800, fontFamily: 'inherit', boxSizing: 'border-box' }} />{k < 'a' ? '°' : ''}</label>)}</div>
            {!s && <p style={{ background: '#fef2f2', border: '2px solid #fca5a5', borderRadius: 12, padding: '10px 14px', fontWeight: 700, color: '#b91c1c' }}>{r.error}</p>}
            {r.soluciones.length === 2 && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 12 }}><b style={{ color: '#b45309' }}>⚠ Caso dudoso: hay dos triángulos</b>{[0, 1].map((i) => <button key={i} onClick={() => { setCual(i); setVis(1); }} style={chip(cual === i, '#ea580c')}>Solución {i + 1}</button>)}</div>}
            {s && <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 14, alignItems: 'flex-start' }}>
                <Figura d={dibTri(s.val, et)} ancho={330} alto={250} />
                <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <div style={{ fontWeight: 900, color: '#7e22ce', marginBottom: 6 }}>{r.recto ? `Triángulo rectángulo en ${r.recto}: razones, Pitágoras y suma de ángulos` : s.tipo === 'seno' ? 'No es rectángulo y hay pareja → teorema del seno' : 'No es rectángulo y no hay pareja → una vez el coseno y después el seno'}</div>
                    <ol style={{ paddingLeft: 22, margin: 0 }}>{s.pasos.slice(0, vis).map((p, i) => <li key={i} style={{ marginBottom: 8, fontWeight: 600 }}><Paso p={p} /></li>)}</ol>
                    {vis < s.pasos.length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button onClick={() => setVis(vis + 1)} style={chip(true, C)}>Siguiente paso ({vis}/{s.pasos.length})</button><button onClick={() => setVis(99)} style={chip(false, C)}>Ver todos</button></div>
                        : <div style={{ background: '#f0fdf4', border: '2px solid #86efac', borderRadius: 12, padding: '8px 12px', fontWeight: 800 }}>A ≈ {gr(s.val.A)} · B ≈ {gr(s.val.B)} · C ≈ {gr(s.val.C)}<br />a ≈ {n(s.val.a)} · b ≈ {n(s.val.b)} · c ≈ {n(s.val.c)}<br />Área ≈ {n((s.val.a * s.val.b * sen(s.val.C)) / 2)}</div>}
                </div>
            </div>}
        </div>
    );
}

function Explorador() {
    const [g, setG] = useState(150);
    const x = ((g % 360) + 360) % 360, q = cuadranteDe(x), ref = referencia(x);
    const notable = x % 30 === 0 || x % 45 === 0;
    const val = (z, v) => <>{notable ? renderMath(exMat(exacto(z, x)), false, '1.15rem') : ''} {notable && exacto(z, x) === 'no existe' ? '' : `${notable ? '≈ ' : ''}${n(v, 4)}`}</>;
    const fila = (z, c, v) => <div style={{ fontWeight: 900, color: c, fontSize: '1.15rem', padding: '3px 0' }}>{z} {n(g)}° = {val(z, v)}</div>;
    return (
        <div style={{ ...caja, display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 300px', maxWidth: 420 }}><Circunferencia g={x} ancho={420} onArrastrar={setG} refe={q > 1 ? ref : null} /><p style={{ textAlign: 'center', margin: 0, color: '#64748b', fontWeight: 600 }}>Arrastra el punto naranja</p></div>
            <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                <label style={{ fontWeight: 900 }}>α = <input type="number" value={g} onChange={(e) => setG(Math.round(Number(e.target.value) || 0))} style={{ width: 90, padding: 6, fontSize: '1.1rem', fontWeight: 800, borderRadius: 10, border: '2px solid #cbd5e1' }} />° = {renderMath(`${radMat(g)} rad`, false, '1.15rem')}</label>
                {fila('sen', '#dc2626', sen(x))}{fila('cos', '#2563eb', cos(x))}{fila('tg', '#16a34a', sen(x) / cos(x))}
                <p style={{ fontWeight: 700 }}>{g !== x && `Equivale a ${x}°. `}{q ? <>Cuadrante {ROMANO[q]}. {q > 1 && <span style={{ color: '#7c3aed' }}>Ángulo de referencia: {ref}° (mismas razones, salvo el signo).</span>}</> : 'Está sobre un eje.'}</p>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{[0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].map((a) => <button key={a} onClick={() => setG(a)} style={{ ...chip(g === a, C), padding: '4px 9px' }}>{a}°</button>)}</div>
                <div style={{ marginTop: 10 }}><GraficaFuncion fs={[{ z: 'sen', a: 1, b: 1, nombre: 'sen' }, { z: 'cos', a: 1, b: 1, nombre: 'cos', color: '#2563eb' }]} ancho={380} alto={130} /></div>
            </div>
        </div>
    );
}

export default function Trigonometria({ onExit }) {
    const previo = leer();
    const [vista, setVista] = useState('menu');
    const [tema, setTema] = useState('esquema');
    const [nivel, setNivel] = useState(previo.nivel || 2);
    const [num, setNum] = useState(previo.num || 5);
    const [guiado, setGuiado] = useState(previo.guiado ?? true);
    const [cfg, setCfg] = useState(null);
    const [cat, setCat] = useState('todos');
    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ nivel, num, guiado })); } catch { /* sin localStorage */ } }, [nivel, num, guiado]);
    useEffect(() => { window.scrollTo?.(0, 0); }, [vista]);
    const practicar = (tipos, c, g = guiado) => { setCfg({ tipos: [].concat(tipos), cat: c, nivel, n: num, guiado: g, k: Date.now() }); setVista('practica'); };
    const abrirTeoria = (id) => { setTema(id); setVista('teoria'); };

    const TIT = { menu: '📐 Trigonometría', teoria: '📖 Teoría', resumen: '🖨️ Resúmenes de fórmulas', resolutor: '🧮 Resolutor de triángulos', circunferencia: '⭕ Circunferencia goniométrica', radianes: '🔁 Grados y radianes', problemas: '🌍 Problemas reales', esquema: '🧭 El esquema', practica: '✏️ Práctica' };
    const opciones = (
        <div style={{ ...caja, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14, padding: '10px 14px' }}>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b>Nivel:</b>{NIVELES.map(([k, t]) => <button key={k} onClick={() => setNivel(k)} style={chip(nivel === k, C)}>{t}</button>)}</span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b>Ejercicios:</b>{[3, 5, 10, 15].map((k) => <button key={k} onClick={() => setNum(k)} style={chip(num === k, '#16a34a')}>{k}</button>)}</span>
            <button onClick={() => setGuiado(!guiado)} style={chip(guiado, '#7e22ce')}>{guiado ? '✓ ' : ''}🧭 Guiar con el esquema</button>
        </div>
    );
    const cuerpo = () => {
        if (vista === 'teoria') return <Teoria temaInicial={tema} onPracticar={(t, c) => practicar(t, c)} />;
        if (vista === 'resumen') return <Resumenes />;
        if (vista === 'resolutor') return <Resolutor />;
        if (vista === 'circunferencia') return <Explorador />;
        if (vista === 'radianes') return <ConversorVisual magnitudes={['angulo']} magInicial="angulo" nivel={3} />;
        if (vista === 'practica') return <Practica key={cfg.k} cfg={cfg} onSalir={() => setVista('menu')} />;
        if (vista === 'esquema') return <><div style={{ ...caja, marginBottom: 14 }}><Esquema /></div>{opciones}<div style={{ ...caja }}><b>Practica el esquema paso a paso:</b><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}><button onClick={() => practicar(GUIADOS.filter((x) => x !== 'resolver' && x !== 'ambiguo'), null, true)} style={chip(true, '#7e22ce')}>🎲 De todo</button><button onClick={() => practicar(['rectLado', 'rectAngulo', 'pitagoras'], null, true)} style={chip(true, '#0284c7')}>📐 Rectángulos</button><button onClick={() => practicar(['seno', 'coseno'], null, true)} style={chip(true, '#7c3aed')}>🔺 No rectángulos</button><button onClick={() => practicar('resolver', null, true)} style={chip(true, '#be185d')}>🔺 Resolver enteros</button><button onClick={() => practicar('decide')} style={chip(true, '#ea580c')}>⚡ Solo decidir, sin calcular</button></div></div></>;
        if (vista === 'problemas') return <>{opciones}<div style={caja}><p style={{ margin: '0 0 10px', fontWeight: 600 }}>{N_PROBLEMAS} situaciones distintas, con números nuevos cada vez. En el nivel avanzado el dibujo no se ve: hay que hacerlo.</p><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>{[['todos', '🎲 De todo'], ...CATS].map(([k, t]) => <button key={k} onClick={() => setCat(k)} style={chip(cat === k, '#ea580c')}>{t}</button>)}</div><button onClick={() => practicar('problemas', cat)} style={{ ...chip(true, '#16a34a'), padding: '12px 26px', fontSize: '1.02rem' }}>▶ Empezar</button></div></>;
        return (
            <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 12, marginBottom: 18 }}>
                    <Tarjeta emoji="🧭" color="#7e22ce" titulo="El esquema, paso a paso" texto="¿Rectángulo? ¿Qué razón? ¿Hay pareja? ¿Seno o coseno? Decide antes de calcular." onClick={() => setVista('esquema')} />
                    <Tarjeta emoji="📖" color="#0284c7" titulo="Teoría" texto="17 temas de ESO y Bachillerato con ejemplos resueltos que cambian. PDF de cada tema." onClick={() => abrirTeoria('esquema')} />
                    <Tarjeta emoji="🖨️" color="#16a34a" titulo="Resúmenes de fórmulas" texto="Elige los bloques y descarga tu formulario en PDF." onClick={() => setVista('resumen')} />
                    <Tarjeta emoji="🌍" color="#ea580c" titulo="Problemas reales" texto="Alturas, doble medida, pendientes, construcciones, polígonos, navegación, topografía y física." onClick={() => setVista('problemas')} />
                    <Tarjeta emoji="🧮" color="#be185d" titulo="Resolutor de triángulos" texto="Escribe tres datos: lo dibuja y lo resuelve paso a paso con el esquema." onClick={() => setVista('resolutor')} />
                    <Tarjeta emoji="⭕" color="#0d9488" titulo="Circunferencia goniométrica" texto="Arrastra el ángulo: seno, coseno, tangente, cuadrante y ángulo de referencia." onClick={() => setVista('circunferencia')} />
                </div>
                <h2 style={{ margin: '0 0 8px', color: '#334155' }}>✏️ Practicar por contenidos</h2>
                {opciones}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 12 }}>
                    {GRUPOS.filter((g) => g.id !== 'prob').map((g) => {
                        const ts = TIPOS.filter((t) => t.grupo === g.id);
                        return (
                            <div key={g.id} style={{ ...caja, borderTop: `5px solid ${g.color}` }}>
                                <div style={{ fontWeight: 900, color: g.color, marginBottom: 8 }}>{g.label}</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    {ts.map((t) => <button key={t.id} onClick={() => practicar(t.id)} style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#f8fafc', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.92rem', color: '#0f172a' }}>{t.label}</button>)}
                                    <button onClick={() => practicar(ts.filter((t) => t.id !== 'demostrar').map((t) => t.id))} style={chip(true, g.color)}>🎲 Mezclar todo el bloque</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <h2 style={{ margin: '20px 0 8px', color: '#334155' }}>🎒 Para la clase</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 12 }}>
                    <BotonFichas tema="trigonometria" color={C} texto="🖨️ Fichas PDF de trigonometría" subtexto="Ejercicios y problemas con dibujo, soluciones paso a paso y pizarra" />
                    <Tarjeta emoji="🎮" color="#0369a1" titulo="Con mandos micro:bit" texto="Preguntas en la pizarra y cada alumno con su mando." onClick={() => setVista('mandos')} />
                    <Tarjeta emoji="👾" color="#16a34a" titulo="Invasión Pi" texto="El arcade con ejercicios de trigonometría del nivel elegido." onClick={() => window.location.assign(`/invasores?mates=trigonometria&nivel=${nivel}&tipos=${['suma', 'pitagoras', 'decide', 'radianes', 'cuadrante', 'exactos', 'simplificar'].join(',')}`)} />
                    <Tarjeta emoji="🔁" color="#0891b2" titulo="Grados y radianes" texto="Conversor visual de ángulos." onClick={() => setVista('radianes')} />
                </div>
            </>
        );
    };

    if (vista === 'mandos') return <div style={{ position: 'fixed', inset: 0, zIndex: 10010, overflowY: 'auto', background: '#f8fafc' }}><Suspense fallback={<div style={{ padding: 40, textAlign: 'center', fontWeight: 800 }}>Cargando…</div>}><QuizMandos soloMates onExit={() => setVista('menu')} matesIniciales={{ temas: ['trigonometria'], tipos: TIPOS.filter((t) => t.id !== 'demostrar').map((t) => t.id), nivel, titulo: '🎮 Trigonometría con mandos' }} /></Suspense></div>;
    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg,#e0f2fe 0%,#f8fafc 260px)', padding: '16px 14px 70px', boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif", color: '#0f172a', textAlign: 'left' }}>
            <div style={{ maxWidth: 1060, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                    <button onClick={vista === 'menu' ? onExit : () => setVista('menu')} style={{ padding: '8px 16px', borderRadius: 999, border: '1.5px solid #cbd5e1', background: 'white', fontWeight: 800, cursor: 'pointer', color: '#334155', fontFamily: 'inherit' }}>← {vista === 'menu' ? 'Volver' : 'Menú'}</button>
                    <div><h1 style={{ margin: 0, fontSize: '1.7rem', color: C }}>{TIT[vista]}</h1>{vista === 'menu' && <div style={{ color: '#64748b', fontWeight: 600 }}>ESO y Bachillerato · triángulos, problemas, identidades y ecuaciones</div>}{vista === 'practica' && <div style={{ color: '#64748b', fontWeight: 600 }}>{cfg.tipos.length === 1 ? tipoDe(cfg.tipos[0]).label : 'Mezcla de contenidos'}</div>}</div>
                </div>
                {cuerpo()}
            </div>
        </div>
    );
}
