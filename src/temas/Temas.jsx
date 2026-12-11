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

function Lista({ temas, ir }) {
    const [f, setF] = useState(leerFiltro);
    const [texto, setTexto] = useState('');
    const [todos, setTodos] = useState(false);
    const cambiar = (c) => { const n = { ...f, ...c }; setF(n); setTodos(false); try { localStorage.setItem(LS, JSON.stringify(n)); } catch { /* nada */ } };
    const deCurso = useMemo(() => filtrarTemas(temas, { etapa: f.etapa, curso: f.curso }), [temas, f.etapa, f.curso]);
    const materias = [...new Set(deCurso.map(t => t.materia))];
    const materia = materias.includes(f.materia) ? f.materia : '';
    const lista = filtrarTemas(deCurso, { materia, texto });
    const visibles = todos ? lista : lista.slice(0, PRESENTADOS);
    return (
        <>
            <div style={{ ...card, marginBottom: 14 }}>
                <h1 style={{ margin: '0 0 4px', fontSize: '1.5rem' }}>¿Qué toca hoy?</h1>
                <p style={{ margin: '0 0 14px', color: '#475569' }}>Elige curso y materia: cada tema reúne teoría, práctica, juego, ficha y prueba.</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{Object.entries(ETAPAS).map(([k, n]) => <button key={k} aria-pressed={f.etapa === k} style={chip(f.etapa === k)} onClick={() => cambiar({ etapa: k, curso: '' })}>{n}</button>)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}><button aria-pressed={!f.curso} style={chip(!f.curso, '#0284c7')} onClick={() => cambiar({ curso: '' })}>Todos los cursos</button>{(CURSOS[f.etapa] || []).map(c => <button key={c} aria-pressed={f.curso === c} style={chip(f.curso === c, '#0284c7')} onClick={() => cambiar({ curso: c })}>{c}.º</button>)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}><button aria-pressed={!materia} style={chip(!materia, '#15803d')} onClick={() => cambiar({ materia: '' })}>Todas las materias</button>{materias.map(m => <button key={m} aria-pressed={materia === m} style={chip(materia === m, '#15803d')} onClick={() => cambiar({ materia: m })}>{nombreMateria(m)}</button>)}</div>
                <input value={texto} onChange={e => setTexto(e.target.value)} placeholder="🔍 Buscar: ecuaciones, fracciones, past simple…" aria-label="Buscar tema" style={{ ...campo, marginTop: 12 }} />
            </div>
            {!lista.length && <div style={card}>No hay temas con esta búsqueda.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 235px), 1fr))', gap: 12 }}>
                {visibles.map(t => <button key={t.id} onClick={() => ir(t.id)} style={{ ...card, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit' }}>
                    <div style={{ fontSize: '1.7rem' }}>{t.emoji}</div><div style={{ fontWeight: 800, fontSize: '1.02rem', margin: '4px 0' }}>{t.titulo}</div>
                    <div style={{ color: C, fontSize: '0.8rem', fontWeight: 700 }}>{nombreMateria(t.materia)} · {textoCurso(t)}</div><div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 4 }}>{t.desc}</div>
                </button>)}
            </div>
            {lista.length > visibles.length && <div style={{ textAlign: 'center', marginTop: 16 }}><button style={btn(C, false)} onClick={() => setTodos(true)}>Ver los {lista.length} temas</button></div>}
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
                {tarjeta('📖', tema.ejercicios ? 'Teoría' : 'Ejemplos', tema.ejercicios ? 'Ideas clave y ejemplos resueltos paso a paso.' : 'Preguntas del tema ya resueltas.', '#0284c7', () => ir(`${tema.id}/teoria`), 'Ver')}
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
                    <div style={{ fontSize: '2rem' }}>🧰</div><h3 style={{ margin: '4px 0' }}>Herramienta</h3>
                    <p style={{ margin: '0 0 12px', color: '#475569', flex: 1 }}>La app de PiKT para trabajar este tema con ayudas y pasos.</p>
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
