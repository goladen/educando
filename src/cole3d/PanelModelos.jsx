import { useEffect, useMemo, useState } from 'react';
import { MODELOS_3D, leerModelosPublicados, leerModelosLocales, leerSalas } from '../modelos3d';

const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 9, padding: '5px 9px', font: '700 13px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: '#24323c' };
export const SITIOS_MODELO = { mesaProfe: { nombre: '🧑‍🏫 Mesa', altura: 0.3, max: 0.6 }, pedestal: { nombre: '🏛️ Pedestal', altura: 0.5, max: 1 }, suelo: { nombre: '⬜ Suelo', altura: 1, max: 1.9 } };
const ESTADO = { cargando: '⏳ cargando…', error: '⚠️ no se ha podido cargar' };

/** Lo que se guarda de cada modelo puesto en el aula (lo justo para cargarlo y citar al autor). */
export function modeloParaAula(m, sitio) {
    const s = SITIOS_MODELO[sitio] || SITIOS_MODELO.pedestal;
    const real = Number(m.escalaReal) || Number(m.altura) || 0;
    return {
        pid: Math.random().toString(36).slice(2, 10), url: m.url, nombre: m.nombre || 'Modelo', emoji: m.emoji || '🧊',
        autor: m.autor || '', licencia: m.licencia || '', fuente: m.fuente || '', sitio,
        altura: +(sitio === 'suelo' && real ? Math.min(s.max, Math.max(0.3, real)) : s.altura).toFixed(2), gira: true,
    };
}

/** Panel de la clase: elegir modelos del Visor 3D (o una sala entera) y ponerlos en el aula. */
export default function PanelModelos({ enAula, carga, sinSitio, onPoner, onPonerVarios, onQuitar, onCambiar, onIr, onExaminar, onCerrar }) {
    const [pestana, setPestana] = useState('modelos'), [busca, setBusca] = useState('');
    const [publicados, setPublicados] = useState(null), [salas, setSalas] = useState(null), [error, setError] = useState('');
    useEffect(() => {
        leerModelosPublicados().then(setPublicados).catch(() => { setPublicados([]); setError('No se ha podido leer el catálogo del Visor 3D.'); });
        leerSalas().then(s => setSalas(s.filter(x => x.publico !== false && x.piezas?.length))).catch(() => setSalas([]));
    }, []);
    const catalogo = useMemo(() => {
        const vistos = new Set();
        return [...MODELOS_3D, ...(publicados || []), ...leerModelosLocales()].filter(m => m?.url && !vistos.has(m.url) && vistos.add(m.url));
    }, [publicados]);
    const filtro = busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const lista = catalogo.filter(m => !filtro || `${m.nombre} ${m.categoria || ''} ${m.descripcion || ''}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(filtro));

    return (
        <div role="dialog" aria-label="Modelos 3D" style={{ position: 'absolute', top: 64, right: 12, bottom: 12, zIndex: 7, width: 'min(400px, calc(100vw - 24px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', display: 'flex', flexDirection: 'column', userSelect: 'text' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🧊 Modelos 3D</h2>
                <button style={{ ...boton, padding: '4px 10px' }} aria-label="Cerrar" onClick={onCerrar}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                {[['modelos', '🧊 Catálogo'], ['salas', '🏛️ Salas'], ['aula', `📍 En el aula (${enAula.length})`]].map(([id, t]) => (
                    <button key={id} aria-pressed={pestana === id} onClick={() => setPestana(id)} style={{ ...boton, flex: 1, background: pestana === id ? NARANJA : '#efe9de', color: pestana === id ? '#fff' : '#24323c' }}>{t}</button>
                ))}
            </div>
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                {pestana === 'modelos' && <>
                    <input aria-label="Buscar modelo" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar: corazón, volcán, esqueleto…" style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 10, border: '2px solid #ddd4c4', marginBottom: 8, font: '14px "Segoe UI", sans-serif' }} />
                    {publicados === null && <p style={{ fontSize: 14 }}>Cargando el catálogo…</p>}
                    {publicados !== null && !lista.length && <p style={{ fontSize: 14 }}>{catalogo.length ? 'Ningún modelo con ese nombre.' : 'El catálogo del Visor 3D está vacío.'}</p>}
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                        {lista.map(m => (
                            <li key={m.url} style={{ background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '6px 8px' }}>
                                <div style={{ fontWeight: 700 }}>{m.emoji || '🧊'} {m.nombre} {m.autor && <span style={{ fontWeight: 400, fontSize: 12.5, color: '#6b6457' }}>· {m.autor}</span>}</div>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                                    <span style={{ fontSize: 12.5, color: '#6b6457', alignSelf: 'center' }}>Poner en:</span>
                                    {Object.entries(SITIOS_MODELO).map(([id, s]) => <button key={id} style={boton} onClick={() => onPoner(m, id)}>{s.nombre}</button>)}
                                    <button style={{ ...boton, marginLeft: 'auto' }} onClick={() => onExaminar(m)}>🔍 Visor</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </>}
                {pestana === 'salas' && <>
                    <p style={{ margin: '0 0 8px', fontSize: 13.5, color: '#5b5548' }}>Las salas del Visor 3D: sus piezas se reparten por los pedestales de la clase y del pasillo.</p>
                    {salas === null && <p style={{ fontSize: 14 }}>Cargando salas…</p>}
                    {salas?.length === 0 && <p style={{ fontSize: 14 }}>No hay salas publicadas.</p>}
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                        {(salas || []).map(s => (
                            <li key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '6px 8px' }}>
                                <span style={{ flex: 1 }}><b>{s.emoji || '🏛️'} {s.titulo}</b> <span style={{ fontSize: 12.5, color: '#6b6457' }}>· {s.piezas.length} piezas</span></span>
                                <button style={{ ...boton, background: NARANJA, color: '#fff' }} onClick={() => { onPonerVarios(s.piezas.map(p => ({ ...modeloParaAula(p, 'pedestal'), altura: Math.min(0.9, Math.max(0.25, Number(p.altura) || 0.5)) }))); setPestana('aula'); }}>Traer al aula</button>
                            </li>
                        ))}
                    </ul>
                </>}
                {pestana === 'aula' && <>
                    {!enAula.length && <p style={{ fontSize: 14 }}>Aún no hay modelos en el aula. Elígelos en el catálogo.</p>}
                    {sinSitio > 0 && <p style={{ margin: '0 0 8px', fontSize: 13.5, color: '#92400e', background: '#fef3c7', borderRadius: 8, padding: '6px 8px' }}>{sinSitio} no caben (hay 1 sitio en la mesa y 6 pedestales). Quita alguno.</p>}
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                        {enAula.map(d => (
                            <li key={d.pid} style={{ background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '6px 8px', display: 'grid', gap: 4 }}>
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                    <b style={{ flex: 1 }}>{d.emoji} {d.nombre} <span style={{ fontWeight: 400, fontSize: 12.5, color: '#6b6457' }}>· {SITIOS_MODELO[d.sitio]?.nombre} {ESTADO[carga[d.pid]] || ''}</span></b>
                                    <button style={boton} onClick={() => onIr(d.pid)} title="Acercarme">📍</button>
                                    <button style={boton} onClick={() => onExaminar(d)} title="Examinar en el Visor 3D">🔍</button>
                                    <button style={boton} aria-label={'Quitar ' + d.nombre} onClick={() => onQuitar(d.pid)}>✕</button>
                                </div>
                                <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13 }}>
                                    Alto <input type="range" min={0.1} max={SITIOS_MODELO[d.sitio]?.max || 1} step={0.05} value={d.altura} onChange={e => onCambiar(d.pid, { altura: +e.target.value })} style={{ flex: 1, accentColor: NARANJA }} /> {Math.round(d.altura * 100)} cm
                                </label>
                                {d.sitio === 'pedestal' && <label style={{ fontSize: 13 }}><input type="checkbox" checked={d.gira !== false} onChange={e => onCambiar(d.pid, { gira: e.target.checked })} /> Que gire despacio</label>}
                            </li>
                        ))}
                    </ul>
                </>}
                {error && <p role="alert" style={{ color: '#b91c1c', fontSize: 14 }}>{error}</p>}
            </div>
            <div style={{ borderTop: '1px solid #e7dfd0', paddingTop: 8, marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <button style={{ ...boton, background: '#1f2937', color: '#fff' }} onClick={() => onExaminar(null)}>🧊 Abrir el Visor 3D completo</button>
                <span style={{ fontSize: 12, color: '#6b6457' }}>En las gafas, mejor pocos modelos: cada uno pesa.</span>
            </div>
        </div>
    );
}
