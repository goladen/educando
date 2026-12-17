// ─────────────────────────────────────────────────────────────────────────────
//  /temas                      buscador por curso, materia y contenido
//  /temas/<id>                 teoría, práctica, juego, ficha y prueba del tema
//  /temas/<id>/<vista>         teoria | practica | jugar | prueba
//  /temas/progreso             progreso por contenidos y repaso
//  /temas/crear?tema=<id>      crear una secuencia · /temas/secuencia?s=… hacerla
// ─────────────────────────────────────────────────────────────────────────────
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { declararContenidos, perfilActual } from '../utils/progreso';
import { getRegistrosPorTipo, guardarRegistroLocal } from '../utils/registrosLocales';
import { CURSOS, ETAPAS, MIN_JUGABLES, cargarTemas, filtrarTemas, itemsDeTema, nombreEj, nombreMateria, preguntasDeTema, recursoParaJugar, rutaInvasores, textoCurso } from './catalogoTemas';
import Practica from './Practica';
import Progreso from './Progreso';
import { CrearSecuencia, HacerSecuencia } from './Secuencia';
import Teoria from './Teoria';
import { BotonCopiar, btn, card, chip, campo, C, PedirNombre, SelectorPerfil } from './ui';

const ModalPdfRecurso = lazy(() => import('../components/ModalPdfRecurso'));
const BotonFichas = lazy(() => import('../components/BotonFichas'));
const LS = 'pikt_temas_filtro';
const leerFiltro = () => { try { return { etapa: 'eso', curso: '', materia: '', ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { return { etapa: 'eso', curso: '', materia: '' }; } };
// En la Vista Alumno del profesor las rutas llevan delante /alumno (ver ProfesorDashboard)
const rutaSinAlumno = () => window.location.pathname.replace(/^\/alumno(?=\/|$)/i, '') || '/';
const partes = () => rutaSinAlumno().replace(/^\/+|\/+$/g, '').split('/').slice(1);
const PRESENTADOS = 60;

export default function Temas({ onExit, onJugar }) {
    const [temas, setTemas] = useState(null);
    const [ruta, setRuta] = useState(partes);
    useEffect(() => { let vivo = true; cargarTemas().then(t => vivo && setTemas(t)); return () => { vivo = false; }; }, []);
    useEffect(() => {
        const h = () => { if (/^\/temas(\/|$)/i.test(rutaSinAlumno())) setRuta(partes()); else onExit(); };
        window.addEventListener('popstate', h);
        return () => window.removeEventListener('popstate', h);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const ir = (r) => { window.history.pushState({}, '', `/temas${r ? `/${r}` : ''}`); setRuta(partes()); window.scrollTo(0, 0); };
    const [id, vista] = ruta;
    const tema = temas?.find(t => t.id === id);
    const params = new URLSearchParams(window.location.search);
    const [, nombreElegido] = useState(0);
    useEffect(() => { // datos que llegan de la cuenta, perfil borrado…
        const h = () => nombreElegido(v => v + 1);
        window.addEventListener('pikt-progreso', h);
        return () => window.removeEventListener('pikt-progreso', h);
    }, []);
    // Todo lo que guarda progreso pide antes el nombre de quien usa el dispositivo
    const guardaProgreso = id === 'progreso' || id === 'secuencia' || (!!tema && ['practica', 'prueba', 'jugar'].includes(vista));

    let contenido;
    if (!temas) contenido = <div style={card}>Cargando temas…</div>;
    else if (guardaProgreso && !perfilActual()) contenido = <PedirNombre onListo={() => nombreElegido(v => v + 1)} onCancelar={() => ir(tema ? tema.id : '')} motivo={id === 'secuencia' ? 'Para guardar tu avance en la secuencia' : 'Para guardar tu progreso en este dispositivo'} />;
    else if (!id) contenido = <Lista temas={temas} ir={ir} />;
    else if (id === 'progreso') contenido = <Progreso onJugar={onJugar} onVolver={() => ir('')} />;
    else if (id === 'crear') contenido = <CrearSecuencia temas={temas} temaInicial={params.get('tema')} onVolver={() => ir(params.get('tema') || '')} />;
    else if (id === 'secuencia') contenido = <HacerSecuencia codigo={params.get('s')} temas={temas} onSalir={() => ir('')} />;
    else if (!tema) contenido = <div style={card}><p>No encontramos este tema.</p><button style={btn()} onClick={() => ir('')}>Ver todos los temas</button></div>;
    else contenido = <PaginaTema key={tema.id} tema={tema} vista={vista} ir={ir} onJugar={onJugar} />;

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, Arial, sans-serif', color: '#1e293b', textAlign: 'left' }}>
            <header style={{ background: `linear-gradient(120deg, ${C}, #4338ca)`, color: 'white', padding: '14px 16px' }}>
                <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button onClick={onExit} style={{ background: 'rgba(255,255,255,0.18)', color: 'white', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontWeight: 700 }}>← PiKT</button>
                    <button onClick={() => ir('')} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', fontWeight: 800, cursor: 'pointer', flex: 1, textAlign: 'left', minWidth: 130 }}>📚 Temas</button>
                    <button onClick={() => ir('progreso')} style={{ background: 'white', color: C, border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontWeight: 800 }}>📈 Mi progreso</button>
                    <button onClick={() => ir('crear')} style={{ background: 'white', color: C, border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontWeight: 800 }}>🧭 Crear secuencia</button>
                </div>
            </header>
            <main style={{ maxWidth: 1080, margin: '0 auto', padding: '16px 16px 90px' }}>{contenido}</main>
        </div>
    );
}

// Color de cada materia en las tarjetas (las que no estén usan el morado de Temas)
const COLOR_MATERIA = {
    matematicas: '#7c3aed', lengua: '#dc2626', catalan: '#b91c1c', ingles: '#2563eb', frances: '#0891b2', historia: '#b45309',
    geografia: '#059669', biologia: '#16a34a', ciencias: '#0d9488', fyq: '#9333ea', tecnologia: '#475569', musica: '#db2777', arte: '#ea580c',
};
const colorDe = (m) => COLOR_MATERIA[m] || C;
const EMOJI_MATERIA = { matematicas: '🔢', lengua: '📖', catalan: '📕', ingles: '💂', frances: '🥐', historia: '🏛️', geografia: '🌍', biologia: '🧬', ciencias: '🔬', fyq: '⚗️', tecnologia: '⚙️', musica: '🎵', arte: '🎨' };
const emojiMateria = (m, temas) => EMOJI_MATERIA[m] || emojiVisible(temas.find(t => t.materia === m)?.emoji) || '📘';
const EMOJI_ETAPA = { pri: '🧒', eso: '🎒', bach: '🎓' };
const POR_SECCION = 8;
// Windows no pinta las banderas (sale «GB», «FR»): en las tarjetas se usa otro emoji
const SIN_BANDERA = { '🇬🇧': '💂', '🇫🇷': '🥐', '🇪🇸': '📖' };
const emojiVisible = (e) => SIN_BANDERA[e] || e;
const ESTILOS_LISTA = `
.pk-tema-card { transition: transform .15s ease, box-shadow .15s ease; }
.pk-tema-card:hover, .pk-tema-card:focus-visible { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,0.13) !important; }
.pk-tema-desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pk-temas-buscar::placeholder { color: #94a3b8; }
@media (prefers-reduced-motion: reduce) { .pk-tema-card { transition: none; } .pk-tema-card:hover { transform: none; } }
`;

function TarjetaTema({ t, ir }) {
    const col = colorDe(t.materia);
    const partes = [['📖', 'Teoría'], ['✏️', 'Práctica'], ['🎮', 'Juego'], ['🖨️', 'Ficha']];
    return (
        <button className="pk-tema-card" onClick={() => ir(t.id)} title={t.titulo}
            style={{ background: 'white', borderRadius: 18, border: '1px solid #e2e8f0', boxShadow: '0 3px 12px rgba(15,23,42,0.06)', padding: 0, overflow: 'hidden', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: 6, background: col }} />
            <div style={{ padding: '14px 16px 12px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 44, height: 44, borderRadius: 14, background: `${col}17`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.45rem', flexShrink: 0 }}>{emojiVisible(t.emoji)}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: col, background: `${col}12`, padding: '3px 9px', borderRadius: 999, lineHeight: 1.3 }}>{textoCurso(t)}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.04rem', lineHeight: 1.25, color: '#0f172a' }}>{t.titulo}</div>
                <div className="pk-tema-desc" style={{ color: '#64748b', fontSize: '0.84rem', lineHeight: 1.4 }}>{t.desc}</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 8, borderTop: '1px dashed #e2e8f0', fontSize: '0.95rem' }} aria-hidden="true">
                    {partes.map(([e, n]) => <span key={n} title={n} style={{ opacity: 0.85 }}>{e}</span>)}
                    <span style={{ marginLeft: 'auto', color: col, fontWeight: 800, fontSize: '0.82rem' }}>Abrir →</span>
                </div>
            </div>
        </button>
    );
}

const rejilla = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 14 };

function Lista({ temas, ir }) {
    const [f, setF] = useState(leerFiltro);
    const [texto, setTexto] = useState('');
    const [todos, setTodos] = useState(false);
    const cambiar = (c) => { const n = { ...f, ...c }; setF(n); setTodos(false); try { localStorage.setItem(LS, JSON.stringify(n)); } catch { /* nada */ } };
    const deCurso = useMemo(() => filtrarTemas(temas, { etapa: f.etapa, curso: f.curso }), [temas, f.etapa, f.curso]);
    const conteo = useMemo(() => { const m = new Map(); deCurso.forEach(t => m.set(t.materia, (m.get(t.materia) || 0) + 1)); return m; }, [deCurso]);
    const materias = [...conteo.keys()].sort((a, b) => conteo.get(b) - conteo.get(a));
    const materia = materias.includes(f.materia) ? f.materia : '';
    const lista = filtrarTemas(deCurso, { materia, texto });
    const visibles = todos ? lista : lista.slice(0, PRESENTADOS);
    // Sin materia ni búsqueda: una sección por materia (las primeras tarjetas y «Ver todos»)
    const porSecciones = !materia && !texto.trim();
    const secciones = porSecciones ? materias.map(m => [m, lista.filter(t => t.materia === m)]).filter(([, l]) => l.length) : [];
    const totalMaterias = new Set(temas.map(t => t.materia)).size;

    return (
        <>
            <style>{ESTILOS_LISTA}</style>
            <section style={{ position: 'relative', overflow: 'hidden', borderRadius: 24, padding: 'clamp(18px, 4vw, 30px)', marginBottom: 16, color: 'white', background: `linear-gradient(135deg, ${C} 0%, #4338ca 55%, #0ea5e9 100%)`, boxShadow: '0 12px 30px rgba(67,56,202,0.25)' }}>
                <div aria-hidden="true" style={{ position: 'absolute', right: -30, top: -40, fontSize: '9rem', opacity: 0.12, transform: 'rotate(12deg)', pointerEvents: 'none' }}>📚</div>
                <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.1rem)', fontWeight: 900, letterSpacing: '-0.01em' }}>¿Qué toca hoy?</h1>
                <p style={{ margin: '6px 0 14px', opacity: 0.92, maxWidth: 560, lineHeight: 1.45 }}>Elige curso y materia. Cada tema reúne teoría, práctica que se corrige sola, juegos, ficha en PDF y una prueba.</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                    {[[temas.length, 'temas'], [totalMaterias, 'materias'], ['12', 'cursos']].map(([n, l]) => (
                        <span key={l} style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 999, padding: '5px 12px', fontSize: '0.85rem' }}><b style={{ fontSize: '1rem' }}>{n}</b> {l}</span>
                    ))}
                </div>
                <input className="pk-temas-buscar" value={texto} onChange={e => { setTexto(e.target.value); setTodos(false); }} placeholder="🔍 Buscar: ecuaciones, fracciones, past simple, la célula…" aria-label="Buscar tema"
                    style={{ ...campo, border: 'none', borderRadius: 14, padding: '13px 16px', fontSize: '1.02rem', boxShadow: '0 4px 14px rgba(0,0,0,0.12)', maxWidth: 620, color: '#0f172a' }} />
            </section>

            <div style={{ ...card, marginBottom: 18, padding: 14, display: 'grid', gap: 10 }}>
                <div role="group" aria-label="Etapa" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, background: '#f1f5f9', borderRadius: 14, padding: 4 }}>
                    {Object.entries(ETAPAS).map(([k, n]) => (
                        <button key={k} aria-pressed={f.etapa === k} onClick={() => cambiar({ etapa: k, curso: '' })}
                            style={{ border: 'none', borderRadius: 11, padding: '9px 6px', fontWeight: 800, fontSize: '0.92rem', cursor: 'pointer', fontFamily: 'inherit', background: f.etapa === k ? 'white' : 'transparent', color: f.etapa === k ? C : '#475569', boxShadow: f.etapa === k ? '0 2px 8px rgba(15,23,42,0.1)' : 'none' }}>
                            {EMOJI_ETAPA[k]} {n}
                        </button>
                    ))}
                </div>
                <div role="group" aria-label="Curso" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', marginRight: 2 }}>Curso</span>
                    <button aria-pressed={!f.curso} style={chip(!f.curso, '#0284c7')} onClick={() => cambiar({ curso: '' })}>Todos</button>
                    {(CURSOS[f.etapa] || []).map(c => <button key={c} aria-pressed={f.curso === c} onClick={() => cambiar({ curso: c })}
                        style={{ ...chip(f.curso === c, '#0284c7'), width: 44, padding: '8px 0', textAlign: 'center' }}>{c}.º</button>)}
                </div>
                <div role="group" aria-label="Materia" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button aria-pressed={!materia} style={chip(!materia, '#0f172a')} onClick={() => cambiar({ materia: '' })}>✨ Todas <span style={{ opacity: 0.7 }}>{deCurso.length}</span></button>
                    {materias.map(m => {
                        const on = materia === m, col = colorDe(m);
                        return <button key={m} aria-pressed={on} onClick={() => cambiar({ materia: on ? '' : m })} style={chip(on, col)}>
                            {emojiMateria(m, temas)} {nombreMateria(m)} <span style={{ opacity: 0.7 }}>{conteo.get(m)}</span>
                        </button>;
                    })}
                </div>
            </div>

            {!lista.length && <div style={{ ...card, textAlign: 'center', color: '#64748b' }}><div style={{ fontSize: '2.2rem' }}>🔎</div>No hay temas con esta búsqueda. Prueba con otra palabra o con «Todos» los cursos.</div>}

            {porSecciones ? secciones.map(([m, l]) => (
                <section key={m} style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <span style={{ width: 6, height: 26, borderRadius: 4, background: colorDe(m) }} />
                        <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a' }}>{emojiMateria(m, temas)} {nombreMateria(m)}</h2>
                        <span style={{ color: '#94a3b8', fontWeight: 700, fontSize: '0.9rem' }}>{l.length}</span>
                        {l.length > POR_SECCION && <button onClick={() => { cambiar({ materia: m }); window.scrollTo(0, 0); }}
                            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: colorDe(m), fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem' }}>Ver los {l.length} →</button>}
                    </div>
                    <div style={rejilla}>{l.slice(0, POR_SECCION).map(t => <TarjetaTema key={t.id} t={t} ir={ir} />)}</div>
                </section>
            )) : <>
                <div style={rejilla}>{visibles.map(t => <TarjetaTema key={t.id} t={t} ir={ir} />)}</div>
                {lista.length > visibles.length && <div style={{ textAlign: 'center', marginTop: 18 }}><button style={btn(C, false)} onClick={() => setTodos(true)}>Ver los {lista.length} temas</button></div>}
            </>}
        </>
    );
}

function PaginaTema({ tema, vista, ir, onJugar }) {
    const [pdf, setPdf] = useState(null);
    const [fichas, setFichas] = useState(null); // generador PDF abierto encima: { coleccion, materia?, nuevaInicial? }
    const [fin, setFin] = useState(null);
    const [ronda, setRonda] = useState(0);
    const [aviso, setAviso] = useState('');
    const lanzado = useRef(false);
    const enPractica = vista === 'practica' || vista === 'prueba';
    const items = useMemo(() => (enPractica ? itemsDeTema(tema, 10) : []), [tema, vista, ronda, enPractica]); // eslint-disable-line react-hooks/exhaustive-deps
    const jugar = () => {
        const preguntas = preguntasDeTema(tema);
        if (preguntas.length >= MIN_JUGABLES) { declararContenidos(preguntas); onJugar(recursoParaJugar(tema.id, tema.titulo, preguntas)); return; }
        const r = rutaInvasores(tema);
        if (r) window.location.assign(r); else setAviso(tema.apps.length ? `Este tema todavía no tiene juego. Prueba la práctica o la herramienta «${tema.apps[0].nombre}».` : 'Este tema todavía no se puede jugar. Prueba con la práctica.');
    };
    useEffect(() => { setFin(null); }, [vista]);
    useEffect(() => { if (vista === 'jugar' && !lanzado.current) { lanzado.current = true; window.history.replaceState({}, '', `/temas/${tema.id}`); jugar(); } }, [vista]); // eslint-disable-line react-hooks/exhaustive-deps
    const volver = () => ir(tema.id);

    if (enPractica) {
        if (fin) return <div style={{ ...card, textAlign: 'center' }}><h2 style={{ marginTop: 0 }}>{fin.pct} % en {tema.titulo}</h2><div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}><button style={btn()} onClick={() => { setFin(null); setRonda(r => r + 1); }}>🔁 Otra vez</button><button style={btn('#0284c7')} onClick={() => ir('progreso')}>📈 Mi progreso</button><button style={btn('#64748b', false)} onClick={volver}>← Tema</button></div></div>;
        return <Practica key={`${vista}-${ronda}`} items={items} modo={vista} onSalir={volver} onFin={r => {
            guardarRegistroLocal('TEMAS', { titulo: `${tema.titulo} · ${vista === 'prueba' ? 'Prueba' : 'Práctica'}`, aciertos: r.ok, intentos: r.total, porcentaje: r.pct, via: 'juego' });
            // Al recargar se vuelve al tema (donde se ven los últimos resultados), no a una prueba nueva
            window.history.replaceState({}, '', `/temas/${tema.id}`);
            setFin(r);
        }} />;
    }
    if (vista === 'teoria') return <><div style={{ marginBottom: 14 }}><button style={btn('#64748b', false)} onClick={volver}>← {tema.titulo}</button></div><Teoria tema={tema} /><div style={{ textAlign: 'center', marginTop: 16 }}><button style={btn()} onClick={() => ir(`${tema.id}/practica`)}>✏️ Ahora, a practicar</button></div></>;

    const invasores = rutaInvasores(tema);
    const resultados = getRegistrosPorTipo('TEMAS').filter(r => String(r.titulo || '').startsWith(`${tema.titulo} · `)).slice(0, 5);
    const tarjeta = (emoji, titulo, desc, color, accion, texto) => <div style={{ ...card, borderTop: `5px solid ${color}`, display: 'flex', flexDirection: 'column' }}><div style={{ fontSize: '2rem' }}>{emoji}</div><h3 style={{ margin: '4px 0' }}>{titulo}</h3><p style={{ margin: '0 0 12px', color: '#475569', flex: 1 }}>{desc}</p>{typeof accion === 'string' ? <a href={accion} style={{ ...btn(color), textAlign: 'center' }}>{texto}</a> : <button style={btn(color)} onClick={accion}>{texto}</button>}</div>;
    return (
        <>
            <div style={{ ...card, marginBottom: 14 }}>
                <button style={{ ...btn('#64748b', false), padding: '6px 12px' }} onClick={() => ir('')}>← Todos los temas</button>
                <h1 style={{ margin: '12px 0 4px', fontSize: '1.6rem' }}>{tema.emoji} {tema.titulo}</h1>
                <div style={{ color: C, fontWeight: 700 }}>{nombreMateria(tema.materia)} · {textoCurso(tema)}</div>
                <p style={{ margin: '6px 0 12px', color: '#475569' }}>{tema.desc}</p>
                {tema.ejercicios && <p style={{ margin: '0 0 12px', fontSize: '0.88rem', color: '#64748b' }}>Contenidos: {[...new Set(tema.ejercicios.map(nombreEj))].join(' · ')}</p>}
                <SelectorPerfil />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
                {tarjeta('📖', tema.ejercicios || tema.teoria ? 'Teoría' : 'Ejemplos', tema.ejercicios || tema.teoria ? (tema.teoria ? 'Ideas clave, fórmulas y actividades con el simulador.' : 'Ideas clave y ejemplos resueltos paso a paso.') : 'Preguntas del tema ya resueltas.', '#0284c7', () => ir(`${tema.id}/teoria`), 'Ver')}
                {tarjeta('✏️', 'Práctica', 'Ejercicios que se corrigen al momento.', '#7c3aed', () => ir(`${tema.id}/practica`), 'Practicar')}
                {tarjeta('🎮', 'Juego', 'Elige el juego: todos usan preguntas de este tema.', '#db2777', () => (perfilActual() ? jugar() : ir(`${tema.id}/jugar`)), 'Jugar')}
                {tema.generador
                    ? <div style={{ ...card, borderTop: '5px solid #c2410c', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontSize: '2rem' }}>🖨️</div><h3 style={{ margin: '4px 0' }}>Ficha PDF</h3>
                        <p style={{ margin: '0 0 12px', color: '#475569', flex: 1 }}>Ejercicios nuevos cada vez, con soluciones. Puedes cambiarlos antes de imprimir.</p>
                        <div style={{ display: 'grid', gap: 6 }}>
                            <button style={btn('#c2410c')} onClick={() => setFichas(tema.generador)}>📄 Ficha lista</button>
                            <button style={btn('#c2410c', false)} onClick={() => setFichas({ ...tema.generador, nuevaInicial: true })}>✏️ Personalizar</button>
                        </div>
                    </div>
                    : tarjeta('🖨️', 'Ficha', 'PDF con soluciones, para imprimir o proyectar.', '#c2410c', () => setPdf(recursoParaJugar(tema.id, tema.titulo, preguntasDeTema(tema))), 'Abrir ficha')}
                {tarjeta('📝', 'Prueba', '10 preguntas y la nota al final.', '#15803d', () => ir(`${tema.id}/prueba`), 'Empezar')}
                {tema.apps.length > 0 && <div style={{ ...card, borderTop: '5px solid #0e7490', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '2rem' }}>{tema.simulador ? '🔬' : '🧰'}</div><h3 style={{ margin: '4px 0' }}>{tema.simulador ? 'Simulador' : 'Herramienta'}</h3>
                    <p style={{ margin: '0 0 12px', color: '#475569', flex: 1 }}>{tema.simulador ? 'Experimenta con el simulador de PiKT: cambia los valores y observa qué pasa.' : 'La app de PiKT para trabajar este tema con ayudas y pasos.'}</p>
                    <div style={{ display: 'grid', gap: 6 }}>{tema.apps.map(a => <a key={a.ruta} href={a.ruta} style={{ ...btn('#0e7490'), textAlign: 'center' }}>{a.nombre}</a>)}</div>
                </div>}
            </div>
            {aviso && <div style={{ ...card, marginTop: 14, color: '#b45309' }}>{aviso}</div>}
            {resultados.length > 0 && <div style={{ ...card, marginTop: 14 }}>
                <h3 style={{ marginTop: 0 }}>🏁 Tus últimos resultados</h3>
                {resultados.map(r => <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap' }}>
                    <span>{r.titulo.slice(tema.titulo.length + 3)} · <span style={{ color: '#64748b' }}>{new Date(r.fecha).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span></span>
                    <b style={{ color: r.porcentaje >= 80 ? '#15803d' : r.porcentaje >= 50 ? '#a16207' : '#b91c1c' }}>{r.porcentaje} % <span style={{ color: '#64748b', fontWeight: 500 }}>({r.aciertos}/{r.intentos})</span></b>
                </div>)}
                <div style={{ marginTop: 10 }}><button style={{ ...btn('#0284c7', false), padding: '6px 12px' }} onClick={() => ir('progreso')}>📈 Ver mi progreso</button></div>
            </div>}
            <div style={{ ...card, marginTop: 14 }}>
                <h3 style={{ marginTop: 0 }}>👩‍🏫 Para el profesor</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button style={btn()} onClick={() => ir(`crear?tema=${tema.id}`)}>🧭 Crear secuencia con este tema</button>
                    <BotonCopiar color="#0284c7" texto={`${window.location.origin}/temas/${tema.id}`}>🔗 Copiar enlace del tema</BotonCopiar>
                    <a style={btn('#c2410c', false)} href={`/pdf?tema=${encodeURIComponent(tema.id)}`}>🖨️ Ver en el generador PDF</a>
                    {invasores && <a style={btn('#0e7490', false)} href={invasores}>👾 Invasión Pi</a>}
                </div>
            </div>
            {pdf && <Suspense fallback={null}><ModalPdfRecurso recurso={pdf} onClose={() => setPdf(null)} /></Suspense>}
            {fichas && <Suspense fallback={null}><BotonFichas key={JSON.stringify(fichas)} abiertoInicial {...fichas} onCerrar={() => setFichas(null)} /></Suspense>}
        </>
    );
}
