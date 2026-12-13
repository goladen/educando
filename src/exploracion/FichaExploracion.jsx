import React, { useMemo, useRef, useState } from 'react';
import { DESTINOS, irradiancia, G_TIERRA, R_TIERRA, IRRADIANCIA_TIERRA } from './destinos';
import { generarRetos, fmt, barajar, AMBITOS, FASES } from './retos';
import { generarPdfBloques } from '../utils/pdfBloques';

// ─── Misión Sistema Solar en papel ────────────────────────────────────────────
// Cuaderno de misión configurable: destinos, nivel, qué retos, ficha de campo para completar, fórmulas,
// espacio para cálculos, justificación de las decisiones y debate. PDF del alumno y PDF de soluciones aparte
// (mismos números: se generan una vez y se guardan hasta pulsar «🎲 Nuevos números»).
const FUENTE = "'Segoe UI', system-ui, sans-serif";
const MORADO = '#5b21b6';
const TIPOS_RETO = [
    { fase: 1, id: 'viaje', nombre: 'Tiempo de viaje' },
    { fase: 1, id: 'suministros', nombre: 'Comida / agua reciclada' },
    { fase: 1, id: 'comunicacion', nombre: 'Mensajes con la Tierra' },
    { fase: 1, id: 'descenso', nombre: 'Aproximación y descenso' },
    { fase: 2, id: 'luz', nombre: 'Luz solar / paneles' },
    { fase: 2, id: 'energia', nombre: 'Fuente de energía' },
    { fase: 2, id: 'alimentos', nombre: 'Alimentos en el destino' },
    { fase: 2, id: 'gravedad', nombre: 'Gravedad y peso' },
    { fase: 2, id: 'laboratorio', nombre: 'Emplazamiento del laboratorio' },
    { fase: 3, id: 'dia', nombre: 'Duración del día' },
    { fase: 3, id: 'anio', nombre: 'Duración del año' },
    { fase: 3, id: 'tamano', nombre: 'Tamaño / volumen comparado' },
    { fase: 3, id: 'tipo', nombre: 'Tipo de planeta' },
];
const ESPACIOS = { pequeno: 3, normal: 5, grande: 8 }; // líneas para los cálculos
const FORMULAS = [
    ['Velocidad y tiempo', 't = d / v'],
    ['Unidades de tiempo', '1 h = 3.600 s · 1 día = 24 h · 1 año = 365,25 días'],
    ['Velocidad de la luz', 'c = 299.792 km/s'],
    ['Peso', 'P = m · g   (g Tierra = 9,81 m/s²)'],
    ['Luz solar a d UA', 'I = 1.361 / d²  W/m²'],
    ['Potencia de paneles', 'P = I · área · rendimiento'],
    ['Volumen de una esfera', 'V = 4/3 · π · r³'],
    ['Porcentajes', 'parte = total · % / 100'],
];

function prepararRetos(d, nivel) {
    return generarRetos(d, { nivel, duracion: 'completa' }).map(r => ({
        ...r,
        datosHoja: nivel === 'avanzado' ? barajar([...(r.datos || []), ...(r.distractores || [])]) : (r.datos || []),
        formulasHoja: r.formulas ? barajar(r.formulas) : null,
    }));
}

// Filas de la ficha de campo: [etiqueta, valor, id del reto que la calcula (hueco si está incluido)]
function filasCampo(d, r) {
    const I = irradiancia(d);
    const busca = (id) => r.find(x => x.id === id);
    const val = (id, txt) => ({ id, txt, reto: busca(id) });
    // mismos resultados que piden los retos de la fase 3
    const H = d.diaSolarH;
    const dia = H < 24 ? `${fmt(H, 2)} h (caben ${fmt(24 / H, 2)} en un día terrestre)` : `${fmt(H / 24, 2)} días terrestres`;
    const anio = d.id === 'Luna' ? `27,3 días por vuelta a la Tierra (${fmt(365.25 / 27.3, 2)} vueltas al año)`
        : d.anioDias >= 365 ? `${fmt(d.anioDias / 365.25, 2)} años terrestres`
        : `${fmt(d.anioDias, 1)} días (${fmt(365.25 / d.anioDias, 2)} años de ${d.corto} por cada año terrestre)`;
    return [
        ['Tipo de cuerpo', val('tipo', d.tipoTxt)],
        ['Radio', { txt: `${fmt(d.radioKm, 0)} km` }],
        ['Tamaño comparado', val('tamano', busca('tamano') ? `${fmt(busca('tamano').respuesta, 2)} ${busca('tamano').unidad}` : `${fmt(d.radioKm / R_TIERRA, 2)} × radio terrestre`)],
        ['Gravedad', { txt: `${fmt(d.gravedad)} m/s² (${fmt(d.gravedad / G_TIERRA, 2)} × Tierra)` }],
        ['Duración del día', val('dia', dia)],
        ['Duración del año', val('anio', anio)],
        ['Distancia al Sol', { txt: `${fmt(d.ua, 2)} UA` }],
        ['Luz solar', val(d.id === 'Luna' ? '_' : 'luz', `${fmt(I, I < 10 ? 1 : 0)} W/m² (${fmt(I / IRRADIANCIA_TIERRA * 100, I < 10 ? 2 : 0)} % de la Tierra)`)],
        ['Temperatura', { txt: d.temp }],
        ['Atmósfera', { txt: `${d.atmosfera} · ${d.presion}` }],
        ['Laboratorio instalado', val('laboratorio', d.laboratorio.labTxt)],
    ];
}

const s = {
    hoja: { width: 760, background: 'white', color: '#1a1a1a', fontFamily: FUENTE, fontSize: 14, lineHeight: 1.45 },
    bloque: { padding: '6px 4px 8px' },
    tag: (c) => ({ display: 'inline-block', fontSize: 11, fontWeight: 800, color: c, border: `1.5px solid ${c}`, borderRadius: 10, padding: '0 7px', marginRight: 6 }),
    linea: { borderBottom: '1px dashed #b8b8c8', height: 26 },
    caja: { border: '1.5px solid #c9c9d6', borderRadius: 8, padding: '6px 10px' },
};

function Lineas({ n }) { return <div>{Array.from({ length: n }, (_, i) => <div key={i} style={s.linea} />)}</div>; }

function Planeta({ d, tam = 46 }) {
    return <div style={{ width: tam, height: tam, borderRadius: '50%', flexShrink: 0, backgroundImage: `url(${d.tex})`, backgroundSize: 'cover', backgroundPosition: 'center', boxShadow: 'inset -8px -6px 14px rgba(0,0,0,0.45)', border: '1px solid #999' }} />;
}

function Hoja({ cfg, sets, modo }) {
    const destinos = DESTINOS.filter(d => sets[d.id]);
    const lineas = ESPACIOS[cfg.espacio] || 5;
    const sol = modo === 'soluciones';
    return (
        <div style={s.hoja}>
            <div data-bloque="" style={{ ...s.bloque, paddingBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderBottom: `3px solid ${MORADO}`, paddingBottom: 8 }}>
                    <div style={{ fontSize: 40 }}>🚀</div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 24, fontWeight: 900, color: MORADO }}>{cfg.titulo || 'Misión Sistema Solar'}{sol ? ' · Soluciones' : ''}</div>
                        <div style={{ fontSize: 13, color: '#555' }}>Cuaderno de misión · {cfg.nivel === 'avanzado' ? 'Misión avanzada' : 'Nivel guiado'} · {destinos.map(d => d.corto.replace(/^la /, '')).join(', ')}</div>
                    </div>
                    <div style={{ fontSize: 11, color: '#888', textAlign: 'right' }}>pikt.es/exploracion</div>
                </div>
                {!sol && <>
                    <div style={{ display: 'flex', gap: 18, marginTop: 12, fontSize: 14 }}>
                        <div style={{ flex: 3 }}>Comandante: <span style={{ display: 'inline-block', width: '75%', borderBottom: '1px solid #333' }}>&nbsp;</span></div>
                        <div style={{ flex: 1.2 }}>Curso: <span style={{ display: 'inline-block', width: '55%', borderBottom: '1px solid #333' }}>&nbsp;</span></div>
                        <div style={{ flex: 1.2 }}>Fecha: <span style={{ display: 'inline-block', width: '55%', borderBottom: '1px solid #333' }}>&nbsp;</span></div>
                    </div>
                    <div style={{ marginTop: 10, fontSize: 13, color: '#333' }}>
                        Diriges el programa espacial. En cada destino: <b>1)</b> planifica el trayecto, <b>2)</b> decide cómo instalar el laboratorio y <b>3)</b> completa la ficha de campo.
                        Escribe las operaciones y no olvides las <b>unidades</b>. En las decisiones, marca una opción y justifícala.
                    </div>
                </>}
            </div>

            {!sol && cfg.formulas && (
                <div data-bloque="" style={s.bloque}>
                    <div style={{ ...s.caja, background: '#f6f3ff', borderColor: '#cbbdf5' }}>
                        <div style={{ fontWeight: 800, color: MORADO, marginBottom: 4 }}>🧰 Fórmulas y datos útiles</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 18, fontSize: 13 }}>
                            {FORMULAS.map(([k, v]) => <div key={k}><span style={{ color: '#666' }}>{k}:</span> <b style={{ fontFamily: 'Consolas, monospace' }}>{v}</b></div>)}
                        </div>
                    </div>
                </div>
            )}

            {destinos.map((d, di) => {
                const retos = sets[d.id].filter(r => cfg.tipos.includes(r.id));
                const filas = filasCampo(d, retos);
                let n = 0;
                return (
                    <React.Fragment key={d.id}>
                        <div data-bloque="" data-pagina={cfg.paginaDestino && di > 0 && !sol ? '1' : undefined} style={{ ...s.bloque, paddingTop: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e1b4b', color: 'white', borderRadius: 10, padding: '8px 14px' }}>
                                <Planeta d={d} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 12, opacity: 0.75 }}>Destino {DESTINOS.indexOf(d) + 1}</div>
                                    <div style={{ fontSize: 21, fontWeight: 900 }}>{d.nombre}</div>
                                </div>
                                <div style={{ fontSize: 12, textAlign: 'right', opacity: 0.9 }}>{d.tipoTxt}<br />{d.luna && d.laboratorio.lab === 'luna' ? `Base en ${d.luna}` : ''}</div>
                            </div>
                            {!sol && <div style={{ fontSize: 12.5, color: '#444', marginTop: 6 }}>✨ {d.curiosidad}</div>}
                        </div>

                        {FASES.map(f => {
                            const rf = retos.filter(r => r.fase === f.n);
                            if (!rf.length) return null;
                            return (
                                <React.Fragment key={f.n}>
                                    <div data-bloque="" style={{ ...s.bloque, paddingBottom: 2 }}>
                                        <div style={{ fontWeight: 900, color: MORADO, borderBottom: '2px solid #e2dcf7', paddingBottom: 2 }}>{f.icono} Fase {f.n} · {f.nombre}</div>
                                    </div>
                                    {rf.map(r => {
                                        n += 1;
                                        const amb = AMBITOS[r.ambito] || AMBITOS.Ciencias;
                                        const correcta = r.tipo === 'opc' ? r.opciones.findIndex(o => o.ok) : -1;
                                        return (
                                            <div key={r.id} data-bloque="" style={s.bloque}>
                                                <div style={{ marginBottom: 3 }}>
                                                    <b style={{ marginRight: 6 }}>{n}.</b>
                                                    <span style={s.tag(amb.color)}>{amb.icono} {r.ambito}</span>
                                                    <b>{r.titulo}</b>
                                                </div>
                                                <div>{r.enunciado}</div>
                                                {r.datosHoja.length > 0 && (
                                                    <div style={{ fontSize: 12.5, color: '#333', margin: '4px 0' }}>
                                                        📊 {r.datosHoja.map(([k, v]) => `${k}: ${v}`).join('  ·  ')}
                                                        {cfg.nivel === 'avanzado' && r.distractores?.length ? <i style={{ color: '#888' }}>  (no todos los datos hacen falta)</i> : null}
                                                    </div>
                                                )}
                                                {sol ? (
                                                    <div style={{ ...s.caja, marginTop: 4, background: '#f1f8f1', borderColor: '#a5d6a7' }}>
                                                        {r.tipo === 'num'
                                                            ? <><b>Resultado: {fmt(r.respuesta, 2)} {r.unidad}</b><div style={{ fontSize: 13 }}>{r.pasos}</div></>
                                                            : <><b>{'ABCD'[correcta]}) {r.opciones[correcta].t}</b><div style={{ fontSize: 13 }}>{r.opciones[correcta].por}</div></>}
                                                    </div>
                                                ) : r.tipo === 'num' ? (
                                                    <>
                                                        {cfg.nivel === 'avanzado' && r.formulasHoja ? (
                                                            <div style={{ margin: '4px 0', fontSize: 13 }}>Rodea la fórmula que necesitas:&nbsp;
                                                                {r.formulasHoja.map(fo => <span key={fo.t} style={{ display: 'inline-block', border: '1px solid #999', borderRadius: 6, padding: '0 8px', margin: '0 4px', fontFamily: 'Consolas, monospace' }}>{fo.t}</span>)}
                                                            </div>
                                                        ) : cfg.pistas ? <div style={{ fontSize: 12.5, color: '#6a4c00', margin: '3px 0' }}>💡 {r.formula}</div> : null}
                                                        <div style={{ ...s.caja, marginTop: 4, paddingTop: 0 }}>
                                                            <div style={{ fontSize: 11, color: '#999', paddingTop: 3 }}>Cálculos</div>
                                                            <Lineas n={lineas} />
                                                            <div style={{ textAlign: 'right', paddingTop: 6, fontWeight: 700 }}>Resultado: <span style={{ display: 'inline-block', width: 150, borderBottom: '1.5px solid #333' }}>&nbsp;</span> {r.unidad}</div>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 3, marginTop: 4 }}>
                                                            {r.opciones.map((o, i) => <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                                                                <span style={{ width: 14, height: 14, border: '1.5px solid #333', borderRadius: 3, flexShrink: 0, marginTop: 3 }} />
                                                                <span><b>{'ABCD'[i]})</b> {o.t}</span>
                                                            </div>)}
                                                        </div>
                                                        {cfg.justificar && <div style={{ marginTop: 4 }}><span style={{ fontSize: 12, color: '#777' }}>¿Por qué? (y por qué descartas otra opción)</span><Lineas n={2} /></div>}
                                                    </>
                                                )}
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            );
                        })}

                        {cfg.fichaCampo && (
                            <div data-bloque="" style={s.bloque}>
                                <div style={{ ...s.caja, borderColor: '#f0c36d', background: '#fffaf0' }}>
                                    <div style={{ fontWeight: 900, color: '#a15c00', marginBottom: 4 }}>📋 Ficha de campo: {d.nombre}{!sol && <span style={{ fontWeight: 400, fontSize: 12, color: '#7a5b2a' }}> · completa los huecos con tus resultados</span>}</div>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                        <tbody>
                                            {filas.map(([k, v]) => {
                                                const hueco = !sol && v.reto;
                                                return (
                                                    <tr key={k} style={{ borderTop: '1px solid #f0dfb8' }}>
                                                        <td style={{ padding: '4px 8px 4px 0', width: 170, color: '#7a5b2a', fontWeight: 600 }}>{k}</td>
                                                        <td style={{ padding: '4px 0', height: hueco ? 24 : undefined }}>
                                                            {hueco ? <span style={{ display: 'inline-block', width: '70%', borderBottom: '1px solid #999' }}>&nbsp;</span> : v.txt}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </React.Fragment>
                );
            })}

            {!sol && cfg.debate && (
                <div data-bloque="" style={{ ...s.bloque, paddingTop: 14 }}>
                    <div style={{ ...s.caja, borderColor: '#9fa8da' }}>
                        <div style={{ fontWeight: 900, color: '#283593' }}>🎙️ Debate final</div>
                        <div style={{ fontSize: 13.5 }}>¿Qué laboratorio fue el más difícil de instalar y por qué? Defiende tu respuesta con datos (gravedad, luz, temperatura, atmósfera…).</div>
                        <Lineas n={6} />
                    </div>
                </div>
            )}
        </div>
    );
}

const VisorPdf = ({ url, archivo, onClose }) => (
    <div style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(20,10,40,0.9)', display: 'flex', flexDirection: 'column', padding: 12, gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ color: 'white', fontWeight: 800, flex: 1, minWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📄 {archivo}</span>
            <a href={url} download={archivo} style={{ padding: '9px 16px', borderRadius: 20, background: '#27ae60', color: 'white', fontWeight: 800, textDecoration: 'none' }}>⬇️ Descargar</a>
            <a href={url} target="_blank" rel="noopener noreferrer" style={{ padding: '9px 16px', borderRadius: 20, background: '#3498db', color: 'white', fontWeight: 800, textDecoration: 'none' }}>↗ Abrir en pestaña</a>
            <button onClick={onClose} style={{ padding: '9px 16px', borderRadius: 20, border: 'none', background: 'white', color: '#2c3e50', fontWeight: 800, cursor: 'pointer' }}>✕ Cerrar</button>
        </div>
        <iframe src={url} title={archivo} style={{ flex: 1, width: '100%', border: 'none', borderRadius: 12, background: 'white' }} />
    </div>
);

export default function FichaExploracion({ onVolver, textoVolver = '← Volver' }) {
    const [cfg, setCfg] = useState({
        titulo: 'Misión Sistema Solar', destinos: ['Luna', 'Marte'], nivel: 'guiado', tipos: TIPOS_RETO.map(t => t.id),
        fichaCampo: true, formulas: true, pistas: true, justificar: true, debate: true, paginaDestino: true, espacio: 'normal',
    });
    const [semilla, setSemilla] = useState(0);
    const [vistaPrevia, setVistaPrevia] = useState('alumno');
    const [generando, setGenerando] = useState(null);
    const [visor, setVisor] = useState(null);
    const cache = useRef({});
    const oculto = useRef(null);
    const set = (k, v) => setCfg(c => ({ ...c, [k]: v }));
    const alterna = (k, id) => setCfg(c => ({ ...c, [k]: c[k].includes(id) ? c[k].filter(x => x !== id) : [...c[k], id] }));

    // Los retos de cada destino se generan una vez (por nivel y semilla) y se reutilizan: alumno y soluciones coinciden
    const sets = useMemo(() => {
        const r = {};
        DESTINOS.filter(d => cfg.destinos.includes(d.id)).forEach(d => {
            const k = `${d.id}_${cfg.nivel}_${semilla}`;
            if (!cache.current[k]) cache.current[k] = prepararRetos(d, cfg.nivel);
            r[d.id] = cache.current[k];
        });
        return r;
    }, [cfg.destinos, cfg.nivel, semilla]);
    const nRetos = cfg.destinos.length * cfg.tipos.length;
    const listo = cfg.destinos.length > 0 && cfg.tipos.length > 0;

    const generar = async (modo) => {
        if (!listo) return;
        setGenerando(modo);
        await new Promise(r => setTimeout(r, 120)); // deja que se pinte la hoja oculta
        try {
            const nombre = `${cfg.titulo || 'Mision Sistema Solar'}${modo === 'soluciones' ? ' - soluciones' : ''}`;
            const { pdf, archivo } = await generarPdfBloques(oculto.current, nombre);
            if (visor?.url) URL.revokeObjectURL(visor.url);
            setVisor({ url: URL.createObjectURL(pdf.output('blob')), archivo });
        } catch (e) { alert('No se pudo generar el PDF: ' + e.message); }
        setGenerando(null);
    };

    const chip = (on, color = MORADO) => ({ padding: '7px 12px', borderRadius: 20, border: `2px solid ${on ? color : '#d4d4e0'}`, background: on ? color : 'white', color: on ? 'white' : '#333', fontWeight: 700, cursor: 'pointer', fontSize: 13.5, fontFamily: FUENTE });
    const tituloSec = { fontWeight: 900, color: '#1e1b4b', margin: '14px 0 6px', fontSize: 14.5 };
    const check = (k, txt) => (
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer', fontSize: 14, padding: '3px 0' }}>
            <input type="checkbox" checked={!!cfg[k]} onChange={e => set(k, e.target.checked)} style={{ width: 17, height: 17 }} /> {txt}
        </label>
    );
    const estrecho = typeof window !== 'undefined' && window.innerWidth < 900;
    const zoom = estrecho ? Math.min(1, (window.innerWidth - 60) / 808) : Math.max(0.5, Math.min(1, (window.innerWidth - 520) / 808));

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9500, background: '#f4f3fb', overflowY: 'auto', fontFamily: FUENTE, color: '#1a1a1a' }}>
            <div style={{ position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'white', borderBottom: '1px solid #e2e0ef' }}>
                <button onClick={onVolver} style={{ padding: '8px 14px', borderRadius: 10, border: '1px solid #d4d4e0', background: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: FUENTE }}>{textoVolver}</button>
                <div style={{ flex: 1, fontWeight: 900, fontSize: '1.1rem', color: '#1e1b4b' }}>🖨️ Misión Sistema Solar en papel</div>
            </div>

            <div style={{ display: 'flex', flexDirection: estrecho ? 'column' : 'row', gap: 16, padding: 14, alignItems: 'flex-start' }}>
                {/* Configuración */}
                <div style={{ flex: estrecho ? '1 1 auto' : '0 0 400px', width: estrecho ? '100%' : 400, boxSizing: 'border-box', background: 'white', borderRadius: 16, padding: '6px 16px 16px', border: '1px solid #e2e0ef' }}>
                    <div style={tituloSec}>Título</div>
                    <input value={cfg.titulo} onChange={e => set('titulo', e.target.value.slice(0, 70))} style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: 10, border: '1.5px solid #d4d4e0', fontSize: 14 }} />

                    <div style={tituloSec}>🪐 Destinos</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {DESTINOS.map(d => <button key={d.id} onClick={() => alterna('destinos', d.id)} style={chip(cfg.destinos.includes(d.id))}>{d.emoji} {d.corto.replace(/^la /, '')}</button>)}
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 6, fontSize: 12.5 }}>
                        <a href="#todos" onClick={e => { e.preventDefault(); set('destinos', DESTINOS.map(d => d.id)); }} style={{ color: MORADO }}>Todos</a>
                        <a href="#ninguno" onClick={e => { e.preventDefault(); set('destinos', []); }} style={{ color: MORADO }}>Ninguno</a>
                    </div>

                    <div style={tituloSec}>🎚️ Nivel</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button onClick={() => set('nivel', 'guiado')} style={chip(cfg.nivel === 'guiado')}>🧭 Guiado (1.º-2.º ESO)</button>
                        <button onClick={() => set('nivel', 'avanzado')} style={chip(cfg.nivel === 'avanzado')}>🛰️ Avanzado (3.º-4.º ESO)</button>
                    </div>
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>{cfg.nivel === 'avanzado' ? 'Hay que rodear la fórmula correcta, hay datos de sobra y más conversiones (km/s, volumen, ida y vuelta).' : 'Datos justos y, si quieres, la fórmula como pista.'}</div>

                    <div style={tituloSec}>🧩 Retos de cada destino</div>
                    {FASES.map(f => (
                        <div key={f.n} style={{ marginBottom: 6 }}>
                            <div style={{ fontSize: 12.5, color: '#666', fontWeight: 700 }}>{f.icono} Fase {f.n} · {f.nombre}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 3 }}>
                                {TIPOS_RETO.filter(t => t.fase === f.n).map(t => <button key={t.id} onClick={() => alterna('tipos', t.id)} style={{ ...chip(cfg.tipos.includes(t.id), '#0e7490'), padding: '5px 10px', fontSize: 12.5 }}>{t.nombre}</button>)}
                            </div>
                        </div>
                    ))}

                    <div style={tituloSec}>⚙️ Opciones</div>
                    {check('fichaCampo', '📋 Ficha de campo de cada destino (con huecos para sus resultados)')}
                    {check('formulas', '🧰 Recuadro de fórmulas y datos útiles')}
                    {cfg.nivel === 'guiado' && check('pistas', '💡 Fórmula como pista en cada cálculo')}
                    {check('justificar', '✍️ Pedir que justifiquen las decisiones')}
                    {check('debate', '🎙️ Pregunta de debate al final')}
                    {check('paginaDestino', '📄 Cada destino en una página nueva')}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 14 }}>
                        Espacio para cálculos:
                        {[['pequeno', 'Poco'], ['normal', 'Normal'], ['grande', 'Mucho']].map(([k, t]) => <button key={k} onClick={() => set('espacio', k)} style={{ ...chip(cfg.espacio === k), padding: '4px 10px', fontSize: 12.5 }}>{t}</button>)}
                    </div>

                    <div style={{ marginTop: 16, padding: '10px 12px', background: '#f6f3ff', borderRadius: 12, fontSize: 13 }}>
                        {listo ? <>📝 <b>{nRetos}</b> retos en {cfg.destinos.length} destino{cfg.destinos.length > 1 ? 's' : ''}. Los números cambian con «🎲»; la ficha y las soluciones siempre coinciden.</> : '⚠️ Elige al menos un destino y un reto.'}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                        <button disabled={!listo || !!generando} onClick={() => generar('alumno')} style={{ ...chip(true), padding: '11px 16px', fontSize: 14.5, opacity: listo ? 1 : 0.5 }}>{generando === 'alumno' ? 'Generando…' : '🖨️ Ficha del alumno'}</button>
                        <button disabled={!listo || !!generando} onClick={() => generar('soluciones')} style={{ ...chip(true, '#2e7d32'), padding: '11px 16px', fontSize: 14.5, opacity: listo ? 1 : 0.5 }}>{generando === 'soluciones' ? 'Generando…' : '✅ Soluciones'}</button>
                        <button onClick={() => setSemilla(x => x + 1)} style={{ ...chip(false), padding: '11px 14px' }}>🎲 Nuevos números</button>
                    </div>
                </div>

                {/* Vista previa */}
                <div style={{ flex: 1, minWidth: 0, width: estrecho ? '100%' : undefined }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center' }}>
                        <span style={{ fontWeight: 800, color: '#1e1b4b', marginRight: 6 }}>Vista previa</span>
                        <button onClick={() => setVistaPrevia('alumno')} style={{ ...chip(vistaPrevia === 'alumno'), padding: '4px 12px', fontSize: 12.5 }}>Alumno</button>
                        <button onClick={() => setVistaPrevia('soluciones')} style={{ ...chip(vistaPrevia === 'soluciones', '#2e7d32'), padding: '4px 12px', fontSize: 12.5 }}>Soluciones</button>
                    </div>
                    <div style={{ background: '#d9d7e6', borderRadius: 14, padding: 14, overflow: 'auto', maxHeight: estrecho ? 520 : 'calc(100vh - 140px)' }}>
                        {listo
                            ? <div style={{ zoom, background: 'white', boxShadow: '0 4px 18px rgba(0,0,0,0.18)', padding: 24, width: 760 }}><Hoja cfg={cfg} sets={sets} modo={vistaPrevia} /></div>
                            : <div style={{ padding: 40, textAlign: 'center', color: '#555' }}>Elige destinos y retos para ver la ficha.</div>}
                    </div>
                </div>
            </div>

            {/* Copia a tamaño real fuera de la pantalla, solo mientras se genera el PDF */}
            {generando && <div style={{ position: 'fixed', left: -10000, top: 0 }}><div ref={oculto}><Hoja cfg={cfg} sets={sets} modo={generando} /></div></div>}
            {visor && <VisorPdf url={visor.url} archivo={visor.archivo} onClose={() => { URL.revokeObjectURL(visor.url); setVisor(null); }} />}
        </div>
    );
}
