// ─────────────────────────────────────────────────────────────────────────────
//  🔍 Buscador global de la portada: una sola caja para encontrar
//    · juegos, herramientas, apps de Math World y de Primaria (entradas de LandingGames3)
//    · materias (vista por materia)
//    · generadores de fichas PDF (catálogo ITEMS/ATAJOS de centroPdf/CentroPdf.jsx)
//    · temas por curso (/temas, temas/catalogoTemas.js; se cargan al escribir)
//    · recursos públicos de los profesores (se leen una vez por sesión los más jugados)
//    · códigos: sala en vivo (6 cifras), recurso (4-5) o ficha en papel (F + 6)
//  Se carga con React.lazy: no pesa en la carga inicial de la portada.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import { ITEMS, ATAJOS, BLOQUES } from '../centroPdf/CentroPdf';

const LS_RECIENTES = 'pikt_buscador_recientes';
const SUGERENCIAS = ['fracciones', 'ecuaciones', 'inglés', 'sopa de letras', 'en vivo', 'ficha PDF', 'primaria', '3D', 'historia', 'robótica'];
const VACIAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'o', 'en', 'para', 'con', 'un', 'una', 'unos', 'unas', 'a', 'al', 'por', 'que', 'mi', 'mis']);
// Palabras que llevan a un grupo concreto aunque no aparezcan en el texto de la entrada
const SINONIMOS = {
    pdf: ['ficha', 'imprimir', 'papel'], imprimir: ['pdf', 'ficha'], ficha: ['pdf'], fichas: ['pdf', 'ficha'],
    mates: ['matematicas'], matematicas: ['mates'], vivo: ['live', 'pilive'], live: ['vivo'],
    ingles: ['english', 'idiomas'], frances: ['francais', 'idiomas'], profe: ['profesor'], examen: ['test', 'corrector'],
};

const GRUPOS = [
    { id: 'APPS', titulo: '🎮 Juegos y herramientas', max: 8 },
    { id: 'MATERIAS', titulo: '📚 Materias', max: 3 },
    { id: 'PDF', titulo: '🖨️ Fichas y PDF', max: 5 },
    { id: 'TEMAS', titulo: '🎯 Temas por curso', max: 5 },
    { id: 'RECURSOS', titulo: '👩‍🏫 Recursos de profesores', max: 6 },
];
const FILTROS = [{ id: 'TODO', label: 'Todo' }, ...GRUPOS.map(g => ({ id: g.id, label: g.titulo }))];

const plano = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const trocear = (s) => plano(s).split(/[^a-z0-9ñ]+/).filter(Boolean);

function distancia(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const fila = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        let prev = fila[0]; fila[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const tmp = fila[j];
            fila[j] = Math.min(fila[j] + 1, fila[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = tmp;
        }
    }
    return fila[b.length];
}
// «fraciones» ≈ «fracciones»; compara con el principio de la palabra para admitir que esté a medias
const casi = (w, t) => w.length >= 4 && distancia(w, t.slice(0, w.length + 1)) <= (w.length >= 7 ? 2 : 1);

/** Puntuación de una entrada ya troceada ({ nom: [...], resto: [...], nombrePlano }). 0 = no casa. */
function puntuar(e, palabras, consulta) {
    let total = 0;
    for (const w of palabras) {
        const variantes = [w, ...(SINONIMOS[w] || [])];
        let p = 0;
        for (const v of variantes) {
            const peso = v === w ? 1 : 0.6;
            let q = 0;
            if (e.nom.includes(v)) q = 40;
            else if (e.nom.some(t => t.startsWith(v))) q = 30;
            else if (e.resto.some(t => t.startsWith(v))) q = 10;
            else if (e.nom.some(t => casi(v, t))) q = 18;
            else if (e.resto.some(t => casi(v, t))) q = 4;
            p = Math.max(p, q * peso);
        }
        if (!p) return 0;
        total += p;
    }
    if (e.nombrePlano.startsWith(consulta)) total += 50;
    else if (e.nombrePlano.includes(consulta)) total += 20;
    return total;
}
const preparar = (item, nombre, resto) => ({ item, nom: trocear(nombre), resto: trocear(resto), nombrePlano: plano(nombre) });

// Recursos públicos: una sola lectura por sesión (los más jugados), luego se filtra aquí
let recursosCache = null;

function leerRecientes() { try { return JSON.parse(localStorage.getItem(LS_RECIENTES) || '[]').slice(0, 6); } catch { return []; } }
function guardarReciente(texto) {
    const t = texto.trim();
    if (t.length < 2) return;
    try { localStorage.setItem(LS_RECIENTES, JSON.stringify([t, ...leerRecientes().filter(x => plano(x) !== plano(t))].slice(0, 6))); } catch { /* sin almacenamiento */ }
}

/** Código que se puede escribir en la caja: sala en vivo, recurso o ficha en papel. */
function tipoCodigo(texto) {
    const c = texto.trim().toUpperCase();
    if (/^\d{6}$/.test(c)) return { codigo: c, texto: 'Entrar en la sesión en vivo', fuerte: true };
    if (/^F[A-HJ-NP-Z2-9]{6}$/.test(c)) return { codigo: c, texto: 'Abrir la ficha en papel con este código', fuerte: true };
    if (/^[A-Z0-9]{4,5}$/.test(c)) return { codigo: c, texto: 'Abrir el juego con este código de acceso', fuerte: /\d/.test(c) };
    return null;
}

export default function BuscadorGlobal({ entradas, textoInicial = '', onCerrar, cargarRecursos, filtroTexto, onAbrirRecurso, onCodigo, onAbrirPdf, onBusquedaAvanzada }) {
    const [texto, setTexto] = useState(textoInicial);
    const [filtro, setFiltro] = useState('TODO');
    const [abiertos, setAbiertos] = useState({}); // grupos con «ver más»
    const [sel, setSel] = useState(-1);
    const [temas, setTemas] = useState(null); // { lista, nombreMateria, textoCurso }
    const [recursos, setRecursos] = useState(recursosCache);
    const [cargandoRecursos, setCargandoRecursos] = useState(false);
    const [recientes, setRecientes] = useState(leerRecientes);
    const inputRef = useRef(null);
    const listaRef = useRef(null);
    const movil = typeof window !== 'undefined' && window.innerWidth <= 640;

    useEffect(() => { inputRef.current?.focus(); }, []);
    useEffect(() => {
        const h = (e) => { if (e.key === 'Escape') onCerrar(); };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [onCerrar]);

    const consulta = plano(texto.trim());
    const palabras = useMemo(() => {
        const ws = trocear(texto);
        const utiles = ws.filter(w => !VACIAS.has(w));
        return utiles.length ? utiles : ws;
    }, [texto]);

    // Temas y recursos solo se cargan cuando se empieza a escribir
    useEffect(() => {
        if (consulta.length < 2) return;
        if (!temas) {
            import('../temas/catalogoTemas').then(m => m.cargarTemas().then(lista => setTemas({ lista, nombreMateria: m.nombreMateria, textoCurso: m.textoCurso }))).catch(e => console.warn('[Buscador] temas', e));
        }
        if (!recursosCache && !cargandoRecursos && consulta.length >= 3) {
            setCargandoRecursos(true);
            cargarRecursos().then(lista => { recursosCache = lista; setRecursos(lista); })
                .catch(e => { console.warn('[Buscador] recursos', e); setRecursos([]); })
                .finally(() => setCargandoRecursos(false));
        }
    }, [consulta]); // eslint-disable-line react-hooks/exhaustive-deps

    // Índices (se trocean una vez)
    const idxApps = useMemo(() => entradas.map(e => preparar(e, e.nombre, `${e.etiqueta} ${e.desc || ''} ${e.texto || ''} ${e.id.replace(/_/g, ' ')}`)), [entradas]);
    const idxPdf = useMemo(() => [...ATAJOS, ...ITEMS].map(i => preparar(i, i.nombre, `pdf ficha imprimir papel ${i.desc} ${i.estetica || ''} ${i.materias || ''} ${i.claves || ''} ${(i.etapas || []).join(' ')} ${BLOQUES.find(b => b.id === i.bloque)?.nombre || ''}`)), []);
    const idxTemas = useMemo(() => (temas ? temas.lista.map(t => preparar(t, t.titulo, `tema ${t.desc || ''} ${temas.nombreMateria(t.materia)} ${temas.textoCurso(t)} ${t.etapa === 'pri' ? 'primaria' : t.etapa}`)) : []), [temas]);

    const resultados = useMemo(() => {
        if (!palabras.length) return null;
        const ordenar = (idx) => idx.map(e => ({ e, p: puntuar(e, palabras, consulta) })).filter(x => x.p > 0).sort((a, b) => b.p - a.p).map(x => x.e.item);
        const filtroRec = recursos ? filtroTexto(texto.trim()) : null;
        return {
            APPS: ordenar(idxApps.filter(e => e.item.grupo === 'APPS')),
            MATERIAS: ordenar(idxApps.filter(e => e.item.grupo === 'MATERIAS')),
            PDF: ordenar(idxPdf),
            TEMAS: ordenar(idxTemas),
            RECURSOS: recursos ? recursos.filter(r => { try { return filtroRec(r); } catch { return false; } }) : [],
        };
    }, [palabras, consulta, idxApps, idxPdf, idxTemas, recursos]); // eslint-disable-line react-hooks/exhaustive-deps

    const codigo = tipoCodigo(texto);
    const nombreJuego = useMemo(() => Object.fromEntries(entradas.map(e => [e.id, e])), [entradas]);

    // Lista plana de lo que se ve (para las flechas del teclado)
    const visibles = useMemo(() => {
        const out = [];
        if (codigo?.fuerte) out.push({ tipo: 'CODIGO' });
        if (resultados) GRUPOS.forEach(g => {
            if (filtro !== 'TODO' && filtro !== g.id) return;
            const lista = resultados[g.id];
            const max = filtro === g.id || abiertos[g.id] ? 60 : g.max;
            lista.slice(0, max).forEach(item => out.push({ tipo: g.id, item }));
        });
        if (codigo && !codigo.fuerte) out.push({ tipo: 'CODIGO' });
        return out;
    }, [resultados, filtro, abiertos, codigo?.codigo]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => { setSel(-1); }, [texto, filtro]);
    useEffect(() => {
        if (sel < 0) return;
        listaRef.current?.querySelector(`[data-ix="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
    }, [sel]);

    const abrir = (v) => {
        guardarReciente(texto);
        if (v.tipo === 'CODIGO') { onCerrar(); onCodigo(codigo.codigo); return; }
        onCerrar();
        if (v.tipo === 'APPS' || v.tipo === 'MATERIAS') v.item.abrir();
        else if (v.tipo === 'PDF') onAbrirPdf(v.item);
        else if (v.tipo === 'TEMAS') window.location.assign(`/temas/${v.item.id}`);
        else if (v.tipo === 'RECURSOS') onAbrirRecurso(v.item);
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, visibles.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, -1)); }
        else if (e.key === 'Enter') {
            const v = visibles[sel >= 0 ? sel : 0];
            if (v) abrir(v);
            else if (texto.trim()) { guardarReciente(texto); onCerrar(); onBusquedaAvanzada(texto.trim()); }
        }
    };

    const total = resultados ? GRUPOS.reduce((n, g) => n + resultados[g.id].length, 0) : 0;
    let ix = -1; // índice en «visibles» mientras se pinta

    const fila = (v, contenido, clave) => {
        ix += 1;
        const mio = ix;
        return (
            <button key={clave} data-ix={mio} onClick={() => abrir(v)} onMouseEnter={() => setSel(mio)}
                style={{ ...S.fila, background: sel === mio ? '#eef2ff' : 'white', borderColor: sel === mio ? '#a5b4fc' : 'transparent' }}>
                {contenido}
            </button>
        );
    };
    const icono = (emoji, img, color) => (
        <span style={{ ...S.icono, background: `${color || '#64748b'}1f` }}>
            {img ? <img src={img} alt="" style={{ width: 30, height: 30, objectFit: 'contain', borderRadius: 6 }} /> : <span style={{ fontSize: 22, lineHeight: 1 }}>{emoji || '📦'}</span>}
        </span>
    );
    const textos = (nombre, desc, etiqueta, color) => (
        <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <b style={{ color: '#1e293b', fontSize: '0.98rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nombre}</b>
                {etiqueta && <span style={{ ...S.chip, color: color || '#475569', background: `${color || '#64748b'}18` }}>{etiqueta}</span>}
            </span>
            {desc && <span style={S.desc}>{desc}</span>}
        </span>
    );

    const pintarItem = (v) => {
        const it = v.item;
        if (v.tipo === 'APPS' || v.tipo === 'MATERIAS') return fila(v, <>{icono(it.emoji, it.img, it.color)}{textos(it.nombre, it.desc, it.etiqueta, it.color)}</>, `${v.tipo}-${it.id}`);
        if (v.tipo === 'PDF') {
            const bloque = BLOQUES.find(b => b.id === it.bloque);
            return fila(v, <>{icono(it.emoji, null, it.color)}{textos(it.nombre, it.donde || it.desc, bloque ? bloque.nombre : 'PDF', '#6D28D9')}</>, `PDF-${it.id}`);
        }
        if (v.tipo === 'TEMAS') return fila(v, <>{icono(it.emoji, null, '#4f46e5')}{textos(it.titulo, `${temas.nombreMateria(it.materia)} · ${temas.textoCurso(it)}`, 'Tema', '#4f46e5')}</>, `TEMA-${it.id}`);
        if (v.tipo === 'RECURSOS') {
            const j = nombreJuego[it.tipoJuego];
            const ciclo = Array.isArray(it.ciclo) ? it.ciclo.join(', ') : it.ciclo || '';
            const det = [it.profesorNombre, ciclo, it.temas].filter(Boolean).join(' · ');
            return fila(v, <>{icono(j?.emoji, j?.img, j?.color)}{textos(it.titulo || 'Sin título', det, j?.nombre || it.tipoJuego, j?.color)}</>, `REC-${it.id}`);
        }
        return null;
    };

    const pintarCodigo = () => fila({ tipo: 'CODIGO' }, <>
        <span style={{ ...S.icono, background: '#fef3c7' }}><span style={{ fontSize: 22 }}>🔑</span></span>
        {textos(`Código ${codigo.codigo}`, codigo.texto, 'Código', '#b45309')}
    </>, 'CODIGO');

    return (
        <div onClick={onCerrar} style={{ ...S.fondo, alignItems: movil ? 'stretch' : 'flex-start', padding: movil ? 0 : '6vh 16px 16px' }}>
            <div onClick={e => e.stopPropagation()} style={{ ...S.caja, maxHeight: movil ? '100%' : '84vh', height: movil ? '100%' : 'auto', borderRadius: movil ? 0 : 20 }}>
                {/* Caja de texto */}
                <div style={S.cabecera}>
                    <span style={{ fontSize: 20 }}>🔍</span>
                    <input ref={inputRef} value={texto} onChange={e => setTexto(e.target.value)} onKeyDown={onKeyDown}
                        placeholder="Busca juegos, herramientas, fichas PDF, temas, recursos o un código…"
                        style={S.input} aria-label="Buscar en PiKT" autoComplete="off" spellCheck={false} />
                    {texto && <button onClick={() => { setTexto(''); inputRef.current?.focus(); }} style={S.botonGris} title="Borrar">✕</button>}
                    <button onClick={onCerrar} style={{ ...S.botonGris, fontWeight: 800 }} title="Cerrar (Esc)">{movil ? '←' : 'Esc'}</button>
                </div>

                {/* Filtros por tipo */}
                {resultados && (
                    <div style={S.filtros}>
                        {FILTROS.map(f => {
                            const n = f.id === 'TODO' ? total : resultados[f.id]?.length || 0;
                            const activo = filtro === f.id;
                            return (
                                <button key={f.id} onClick={() => setFiltro(f.id)} disabled={!n && f.id !== 'TODO'}
                                    style={{ ...S.filtro, background: activo ? '#4f46e5' : '#f1f5f9', color: activo ? 'white' : n ? '#334155' : '#cbd5e1', cursor: n || f.id === 'TODO' ? 'pointer' : 'default' }}>
                                    {f.label} <span style={{ opacity: 0.7 }}>{n}</span>
                                </button>
                            );
                        })}
                    </div>
                )}

                <div ref={listaRef} style={S.lista}>
                    {/* Sin texto: recientes y sugerencias */}
                    {!resultados && (
                        <div style={{ padding: '6px 4px' }}>
                            {recientes.length > 0 && (<>
                                <div style={S.tituloGrupo}>🕘 Búsquedas recientes</div>
                                <div style={S.sugerencias}>
                                    {recientes.map(r => <button key={r} onClick={() => setTexto(r)} style={S.sugerencia}>{r}</button>)}
                                    <button onClick={() => { try { localStorage.removeItem(LS_RECIENTES); } catch { /* */ } setRecientes([]); }} style={{ ...S.sugerencia, background: 'none', color: '#94a3b8' }}>Borrar</button>
                                </div>
                            </>)}
                            <div style={S.tituloGrupo}>✨ Prueba con</div>
                            <div style={S.sugerencias}>
                                {SUGERENCIAS.map(s => <button key={s} onClick={() => setTexto(s)} style={S.sugerencia}>{s}</button>)}
                            </div>
                            <p style={{ color: '#64748b', fontSize: '0.86rem', margin: '18px 4px 4px', lineHeight: 1.5 }}>
                                También puedes escribir un <b>código</b>: 6 cifras para una sesión en vivo, 4-5 caracteres para un juego o el de una ficha en papel (empieza por F).
                            </p>
                        </div>
                    )}

                    {resultados && (<>
                        {codigo?.fuerte && pintarCodigo()}
                        {GRUPOS.map(g => {
                            if (filtro !== 'TODO' && filtro !== g.id) return null;
                            const lista = resultados[g.id];
                            const cargando = (g.id === 'TEMAS' && !temas) || (g.id === 'RECURSOS' && cargandoRecursos);
                            if (!lista.length && !cargando) return null;
                            const max = filtro === g.id || abiertos[g.id] ? 60 : g.max;
                            return (
                                <div key={g.id} style={{ marginBottom: 10 }}>
                                    <div style={S.tituloGrupo}>{g.titulo} <span style={{ color: '#94a3b8', fontWeight: 600 }}>{lista.length || ''}</span></div>
                                    {cargando && !lista.length && <div style={{ color: '#94a3b8', fontSize: '0.85rem', padding: '4px 10px' }}>Buscando…</div>}
                                    {lista.slice(0, max).map(item => pintarItem({ tipo: g.id, item }))}
                                    {lista.length > max && (
                                        <button onClick={() => setAbiertos(a => ({ ...a, [g.id]: true }))} style={S.verMas}>Ver {Math.min(lista.length, 60) - max} más</button>
                                    )}
                                </div>
                            );
                        })}
                        {codigo && !codigo.fuerte && pintarCodigo()}
                        {total === 0 && !codigo && !cargandoRecursos && temas && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '26px 10px' }}>
                                <div style={{ fontSize: 34 }}>🤔</div>
                                No hay nada con «{texto.trim()}». Prueba con otra palabra o busca en todos los recursos.
                            </div>
                        )}
                    </>)}
                </div>

                {/* Pie */}
                <div style={S.pie}>
                    <button onClick={() => { guardarReciente(texto); onCerrar(); onBusquedaAvanzada(texto.trim()); }} style={S.avanzada}>
                        🔎 Búsqueda avanzada de recursos (tipo de juego, ciclo, país, autor…)
                    </button>
                    {!movil && <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>↑↓ para moverte · Enter para abrir</span>}
                </div>
            </div>
        </div>
    );
}

const S = {
    fondo: { position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(15,23,42,0.6)', display: 'flex', justifyContent: 'center', backdropFilter: 'blur(3px)' },
    caja: { background: 'white', width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.45)', fontFamily: "'Segoe UI', Roboto, sans-serif", textAlign: 'left' },
    cabecera: { display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid #e2e8f0' },
    input: { flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: '1.1rem', padding: '6px 0', background: 'transparent', color: '#0f172a' },
    botonGris: { background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#475569', fontSize: '0.85rem', flexShrink: 0 },
    filtros: { display: 'flex', gap: 6, padding: '10px 14px', overflowX: 'auto', borderBottom: '1px solid #f1f5f9', flexShrink: 0 },
    filtro: { border: 'none', borderRadius: 999, padding: '6px 12px', fontWeight: 700, fontSize: '0.82rem', whiteSpace: 'nowrap', flexShrink: 0 },
    lista: { flex: 1, overflowY: 'auto', padding: '8px 10px 12px' },
    tituloGrupo: { fontSize: '0.78rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.4, margin: '10px 6px 6px' },
    fila: { display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '8px 10px', border: '1px solid transparent', borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' },
    icono: { width: 42, height: 42, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    chip: { fontSize: '0.7rem', fontWeight: 700, borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap', flexShrink: 0 },
    desc: { display: 'block', color: '#64748b', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 },
    verMas: { background: 'none', border: 'none', color: '#4f46e5', fontWeight: 700, cursor: 'pointer', padding: '4px 12px', fontSize: '0.85rem' },
    sugerencias: { display: 'flex', flexWrap: 'wrap', gap: 8, padding: '0 4px' },
    sugerencia: { background: '#eef2ff', color: '#3730a3', border: 'none', borderRadius: 999, padding: '7px 14px', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' },
    pie: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 14px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexWrap: 'wrap' },
    avanzada: { background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', fontSize: '0.86rem', padding: 0, textAlign: 'left' },
};
