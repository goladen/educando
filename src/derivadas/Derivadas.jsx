import React, { useEffect, useMemo, useState } from 'react';
import { parsear } from './simbolico.js';
import { GRUPOS, NIVELES, TIPOS, tipoDe } from './ejercicios.js';
import Teoria, { Resumenes } from './Teoria.jsx';
import BotonFichas from '../components/BotonFichas';
import Practica from './Practica.jsx';
import Calculadora from './Calculadora.jsx';
import { ExploradorTangente, EntradaExpr, analizar, caja, chip, C } from './UIDerivadas.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  📈 DERIVADAS (Math World, /derivadas) · 1.º y 2.º de Bachillerato (y 4.º ESO)
//  Teoría con gráficas interactivas, calculadora paso a paso (con la regla de
//  cada paso), explorador de la tangente, práctica por tipos y problemas con
//  gráficas: leer pendientes, signo de f′, gráfica de f′, tangentes,
//  extremos, movimiento y optimización. Motor simbólico propio (simbolico.js).
// ─────────────────────────────────────────────────────────────────────────────
const LS = 'pikt_derivadas_cfg';
const leer = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null') || {}; } catch { return {}; } };

function Tarjeta({ emoji, titulo, texto, color, onClick }) {
    return (
        <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, border: `2px solid ${color}`, background: 'white', cursor: 'pointer', textAlign: 'left', boxShadow: '0 5px 16px rgba(15,23,42,0.07)', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' }}>
            <span style={{ fontSize: '2rem', background: `${color}18`, borderRadius: 14, width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{emoji}</span>
            <span><span style={{ display: 'block', fontWeight: 900, color, fontSize: '1.05rem' }}>{titulo}</span><span style={{ display: 'block', color: '#64748b', fontSize: '0.86rem', fontWeight: 600, marginTop: 2 }}>{texto}</span></span>
        </button>
    );
}

function Explorador() {
    const [t, setT] = useState('x^3/3 - x');
    const { n } = analizar(t);
    const [f, setF] = useState(() => parsear('x^3/3 - x'));
    useEffect(() => { if (n) setF(n); }, [t]); // eslint-disable-line react-hooks/exhaustive-deps
    const ej = ['x^3/3 - x', 'x^2 - 4x + 3', 'sen x', 'e^x', 'ln x', 'x^3 - 3x', '1/x', 'x e^(-x)'];
    const clave = useMemo(() => JSON.stringify(f), [f]);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={caja}>
                <EntradaExpr etiqueta="f(x) =" valor={t} onCambio={setT} ancho={300} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{ej.map((e) => <button key={e} onClick={() => setT(e)} style={{ ...chip(false, '#2563eb'), padding: '4px 10px' }}>{e}</button>)}</div>
            </div>
            <div style={caja}><ExploradorTangente key={clave} f={f} /></div>
        </div>
    );
}

export default function Derivadas({ onExit }) {
    const previo = leer();
    const [vista, setVista] = useState('menu');
    const [tema, setTema] = useState('tvm');
    const [nivel, setNivel] = useState(previo.nivel || 1);
    const [num, setNum] = useState(previo.num || 10);
    const [cfg, setCfg] = useState(null);
    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify({ nivel, num })); } catch { /* sin localStorage */ } }, [nivel, num]);
    useEffect(() => { window.scrollTo?.(0, 0); }, [vista]);
    const practicar = (tipos) => { setCfg({ tipos: [].concat(tipos), nivel, n: num, k: Date.now() }); setVista('practica'); };

    const TIT = { resumen: '🖨️ Formulario en PDF', menu: '📈 Derivadas', teoria: '📖 Teoría', calculadora: '🧮 Calculadora paso a paso', explorador: '🔎 Explorador de la tangente', graficas: '📊 Problemas con gráficas', practica: '✏️ Práctica' };
    const opciones = (
        <div style={{ ...caja, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14, padding: '10px 14px' }}>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b>Nivel:</b>{NIVELES.map(([k, t]) => <button key={k} onClick={() => setNivel(k)} style={chip(nivel === k, C)}>{t}</button>)}</span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}><b>Ejercicios:</b>{[5, 10, 15, 20].map((k) => <button key={k} onClick={() => setNum(k)} style={chip(num === k, '#16a34a')}>{k}</button>)}</span>
        </div>
    );
    const bloque = (g) => {
        const ts = TIPOS.filter((t) => t.grupo === g.id);
        return (
            <div key={g.id} style={{ ...caja, borderTop: `5px solid ${g.color}` }}>
                <div style={{ fontWeight: 900, color: g.color, marginBottom: 8 }}>{g.label}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {ts.map((t) => <button key={t.id} onClick={() => practicar(t.id)} style={{ textAlign: 'left', padding: '8px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#f8fafc', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.92rem', color: '#0f172a' }}>{t.label}</button>)}
                    <button onClick={() => practicar(ts.filter((t) => t.id !== 'logaritmica' || nivel === 3).map((t) => t.id))} style={chip(true, g.color)}>🎲 Mezclar todo el bloque</button>
                </div>
            </div>
        );
    };
    const cuerpo = () => {
        if (vista === 'teoria') return <Teoria temaInicial={tema} onPracticar={practicar} />;
        if (vista === 'calculadora') return <Calculadora />;
        if (vista === 'resumen') return <Resumenes />;
        if (vista === 'explorador') return <Explorador />;
        if (vista === 'practica') return <Practica key={cfg.k} cfg={cfg} onSalir={() => setVista('menu')} />;
        if (vista === 'graficas') return <>
            {opciones}
            <div style={{ ...caja, marginBottom: 14 }}><p style={{ margin: 0, fontWeight: 600 }}>Problemas en los que la gráfica es la protagonista: leer la pendiente de una tangente, saber dónde f′ es positiva o negativa, reconocer la gráfica de f′, la tasa de variación media, las rectas tangentes, los máximos y mínimos… Al corregir siempre aparece la gráfica de la solución.</p></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 12 }}>{GRUPOS.filter((g) => g.id === 'graf' || g.id === 'apl').map(bloque)}</div>
            <button onClick={() => practicar(TIPOS.filter((t) => t.grupo === 'graf' || t.grupo === 'apl').map((t) => t.id))} style={{ ...chip(true, '#ea580c'), padding: '12px 26px', fontSize: '1.02rem', marginTop: 14 }}>🎲 Mezcla de todos los problemas con gráficas</button>
        </>;
        return (
            <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 12, marginBottom: 18 }}>
                    <Tarjeta emoji="📖" color="#ea580c" titulo="Teoría" texto="12 temas: de la tasa de variación a la optimización, con gráficas que se mueven y ejemplos que cambian." onClick={() => { setTema('tvm'); setVista('teoria'); }} />
                    <Tarjeta emoji="🧮" color="#7c3aed" titulo="Calculadora paso a paso" texto="Escribe cualquier función: la deriva diciendo qué regla usa en cada paso. También f″ y su gráfica." onClick={() => setVista('calculadora')} />
                    <Tarjeta emoji="🔎" color="#2563eb" titulo="Explorador de la tangente" texto="Mueve el punto: la recta tangente, su pendiente y la gráfica de f′ a la vez." onClick={() => setVista('explorador')} />
                    <Tarjeta emoji="📊" color="#16a34a" titulo="Problemas con gráficas" texto="Pendientes, signo de f′, gráfica de f′, tangentes, extremos, movimiento y optimización." onClick={() => setVista('graficas')} />
                    <Tarjeta emoji="📋" color="#0891b2" titulo="Tabla de derivadas" texto="Simples y compuestas, con la regla de la cadena en cada fila." onClick={() => { setTema('tabla'); setVista('teoria'); }} />
                    <Tarjeta emoji="🔗" color="#db2777" titulo="La regla de la cadena" texto="Qué es lo de fuera y qué lo de dentro, con ejemplos resueltos que cambian." onClick={() => { setTema('cadena'); setVista('teoria'); }} />
                </div>
                <h2 style={{ margin: '0 0 8px', color: '#334155' }}>✏️ Practicar por contenidos</h2>
                {opciones}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 12 }}>{GRUPOS.map(bloque)}</div>
                <h2 style={{ margin: '20px 0 8px', color: '#334155' }}>🎒 Para la clase</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 12 }}>
                    <BotonFichas tema="derivadas" color={C} texto="🖨️ Fichas PDF de derivadas" subtexto="Ejercicios y problemas con gráficas, soluciones paso a paso y pizarra" />
                    <Tarjeta emoji="📄" color="#16a34a" titulo="Formulario en PDF" texto="Tabla de derivadas, reglas, tangente, extremos y optimización: elige los bloques." onClick={() => setVista('resumen')} />
                </div>
            </>
        );
    };
    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg,#ffedd5 0%,#f8fafc 260px)', padding: '16px 14px 70px', boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif", color: '#0f172a', textAlign: 'left' }}>
            <div style={{ maxWidth: 1080, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                    <button onClick={vista === 'menu' ? onExit : () => setVista('menu')} style={{ padding: '8px 16px', borderRadius: 999, border: '1.5px solid #cbd5e1', background: 'white', fontWeight: 800, cursor: 'pointer', color: '#334155', fontFamily: 'inherit' }}>← {vista === 'menu' ? 'Volver' : 'Menú'}</button>
                    <div><h1 style={{ margin: 0, fontSize: '1.7rem', color: C }}>{TIT[vista]}</h1>{vista === 'menu' && <div style={{ color: '#64748b', fontWeight: 600 }}>Bachillerato · calcular, entender y aplicar derivadas</div>}{vista === 'practica' && <div style={{ color: '#64748b', fontWeight: 600 }}>{cfg.tipos.length === 1 ? tipoDe(cfg.tipos[0]).label : 'Mezcla de contenidos'}</div>}</div>
                </div>
                {cuerpo()}
            </div>
        </div>
    );
}
