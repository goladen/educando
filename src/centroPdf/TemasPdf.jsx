// ─────────────────────────────────────────────────────────────────────────────
//  Generador PDF «📚 Por temas»: los mismos temas de /temas (curso → materia →
//  tema). Matemáticas y materias abren el generador de fichas ya cargado con
//  los ejercicios del tema (lista o para personalizar); los temas de bancos de
//  preguntas, el PDF de preguntas (ModalPdfRecurso).
//  El filtro se comparte con /temas (localStorage pikt_temas_filtro).
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

const BotonFichas = lazy(() => import('../components/BotonFichas'));
const ModalPdfRecurso = lazy(() => import('../components/ModalPdfRecurso'));
const LS = 'pikt_temas_filtro';
const leerFiltro = () => { try { return { etapa: 'eso', curso: '', materia: '', ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { return { etapa: 'eso', curso: '', materia: '' }; } };
const PRESENTADOS = 48;

export default function TemasPdf({ temaInicial = null }) {
    const [cat, setCat] = useState(null); // módulo catalogoTemas
    const [temas, setTemas] = useState(null);
    const [error, setError] = useState('');
    const [f, setF] = useState(leerFiltro);
    const [texto, setTexto] = useState('');
    const [todos, setTodos] = useState(false);
    const [fichas, setFichas] = useState(null); // { coleccion, materia?, nuevaInicial? }
    const [pdf, setPdf] = useState(null);

    useEffect(() => {
        let vivo = true;
        import('../temas/catalogoTemas')
            .then(m => m.cargarTemas().then(t => { if (vivo) { setCat(m); setTemas(t); } }))
            .catch(e => { if (vivo) setError('No se han podido cargar los temas: ' + e.message); });
        return () => { vivo = false; };
    }, []);

    // Enlace /pdf?tema=<id>: se muestra ese tema arriba con sus filtros
    const elegido = temaInicial && temas?.find(t => t.id === temaInicial);
    useEffect(() => { if (elegido) setF(x => ({ ...x, etapa: elegido.etapa, curso: '', materia: elegido.materia })); }, [elegido]);

    const cambiar = (c) => { const n = { ...f, ...c }; setF(n); setTodos(false); try { localStorage.setItem(LS, JSON.stringify(n)); } catch { /* sin almacenamiento */ } };
    const deEtapa = useMemo(() => (temas && cat ? cat.filtrarTemas(temas, { etapa: f.etapa, curso: f.curso }) : []), [temas, cat, f.etapa, f.curso]);
    const materias = useMemo(() => [...new Set(deEtapa.map(t => t.materia))], [deEtapa]);
    const materia = materias.includes(f.materia) ? f.materia : '';
    const lista = useMemo(() => (cat ? cat.filtrarTemas(deEtapa, { materia, texto }).filter(t => t !== elegido) : []), [cat, deEtapa, materia, texto, elegido]);
    const visibles = todos ? lista : lista.slice(0, PRESENTADOS);

    if (error) return <div style={{ color: '#c62828', fontWeight: 700, textAlign: 'center', margin: 20 }}>{error}</div>;
    if (!temas || !cat) return <div style={{ textAlign: 'center', color: '#607d8b', margin: 30 }}>Cargando temas…</div>;

    const abrirPdfBanco = (t) => setPdf(cat.recursoParaJugar(t.id, t.titulo, cat.preguntasDeTema(t)));
    const Tarjeta = ({ t, destacado = false }) => (
        <div style={{ background: 'white', borderLeft: `5px solid ${destacado ? '#c2410c' : '#7b1fa2'}`, borderRadius: 12, padding: '12px 14px', boxShadow: destacado ? '0 4px 14px rgba(194,65,12,0.18)' : '0 2px 8px rgba(0,0,0,0.07)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>{t.emoji}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 800, color: '#263238' }}>{t.titulo}</span>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: '#7b1fa2', fontWeight: 700, marginTop: 2 }}>{cat.nombreMateria(t.materia)} · {cat.textoCurso(t)}</span>
                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#607d8b', marginTop: 2 }}>{t.desc}</span>
                </span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                {t.generador ? <>
                    <button onClick={() => setFichas(t.generador)} title="Ficha con ejercicios nuevos y sus soluciones, lista para descargar"
                        style={{ ...BTN, flex: '1 1 auto', background: '#7b1fa2', color: 'white', border: '2px solid #7b1fa2' }}>📄 Ficha lista</button>
                    <button onClick={() => setFichas({ ...t.generador, nuevaInicial: true })} title="Abre el editor con los ejercicios del tema para cambiarlos"
                        style={{ ...BTN, flex: '1 1 auto', background: 'white', color: '#7b1fa2', border: '2px solid #7b1fa2' }}>✏️ Personalizar</button>
                </> : (
                    <button onClick={() => abrirPdfBanco(t)} title="PDF con las preguntas del tema y sus soluciones"
                        style={{ ...BTN, flex: '1 1 auto', background: '#0e7490', color: 'white', border: '2px solid #0e7490' }}>🖨️ PDF de preguntas</button>
                )}
                <a href={`/temas/${t.id}`} title="Teoría, práctica, juego y prueba del tema" style={{ ...BTN, background: 'white', color: '#475569', border: '2px solid #cbd5e1', textDecoration: 'none' }}>📚 Tema</a>
            </div>
        </div>
    );

    return (
        <div>
            {elegido && <div style={{ marginBottom: 14 }}><Tarjeta t={elegido} destacado /></div>}
            <div style={{ background: 'white', padding: 12, borderRadius: 14, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: 16, display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {Object.entries(cat.ETAPAS).map(([k, l]) => <button key={k} onClick={() => cambiar({ etapa: k, curso: '' })} style={chip(f.etapa === k)}>{l}</button>)}
                    <span style={{ width: 8 }} />
                    <button onClick={() => cambiar({ curso: '' })} style={chip(!f.curso)}>Todos los cursos</button>
                    {(cat.CURSOS[f.etapa] || []).map(c => <button key={c} onClick={() => cambiar({ curso: c })} style={chip(f.curso === c)}>{c}.º</button>)}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button onClick={() => cambiar({ materia: '' })} style={chip(!materia, '#15803d')}>Todas las materias</button>
                    {materias.map(m => <button key={m} onClick={() => cambiar({ materia: m })} style={chip(materia === m, '#15803d')}>{cat.nombreMateria(m)}</button>)}
                </div>
                <input value={texto} onChange={e => { setTexto(e.target.value); setTodos(false); }} placeholder="🔎 Buscar tema: ecuaciones, célula, past simple…"
                    style={{ padding: '9px 11px', borderRadius: 10, border: '1.5px solid #cfd8dc', fontSize: '0.95rem', minWidth: 0 }} />
            </div>

            {lista.length === 0 && <div style={{ textAlign: 'center', color: '#607d8b', margin: 30 }}>No hay temas con estos filtros.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 10 }}>
                {visibles.map(t => <Tarjeta key={t.id} t={t} />)}
            </div>
            {lista.length > visibles.length && <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button onClick={() => setTodos(true)} style={{ ...BTN, background: 'white', color: '#7b1fa2', border: '2px solid #7b1fa2' }}>Ver los {lista.length} temas</button>
            </div>}

            {fichas && <Suspense fallback={null}><BotonFichas key={JSON.stringify(fichas)} abiertoInicial {...fichas} onCerrar={() => setFichas(null)} /></Suspense>}
            {pdf && <Suspense fallback={null}><ModalPdfRecurso recurso={pdf} onClose={() => setPdf(null)} /></Suspense>}
        </div>
    );
}

const BTN = { padding: '7px 10px', borderRadius: 18, fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center' };
const chip = (on, color = '#7b1fa2') => ({ padding: '6px 12px', borderRadius: 16, border: `2px solid ${color}`, background: on ? color : 'white', color: on ? 'white' : color, fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'inherit' });
