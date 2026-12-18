// ─────────────────────────────────────────────────────────────────────────────
//  Pestaña «🗂️ Recursos» de una comunidad (solo miembros): fichas PDF de todos los
//  miembros y sus cabeceras del centro para los PDF.
//  · Al abrir, se dejan al día en esta comunidad MIS fichas y MI cabecera.
//  · Fichas: se abren con su centro de fichas (PDF del alumno, soluciones, pizarra,
//    guardar una copia). Cabeceras: «Usar esta en mis PDF».
//  Ver fichas/fichasComunidad.js y cabeceraPdf/cabeceraPdf.js.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';
import BotonFichas from './BotonFichas';
import CabeceraHtml from '../cabeceraPdf/CabeceraHtml';
import {
    cabeceraEnBlanco, cabecerasDeComunidad, publicarMiCabecera, sincronizarCabecera, usarCabeceraDe, useCabeceraGuardada,
} from '../cabeceraPdf/cabeceraPdf';
import { fichasDeComunidad, sincronizarMisFichas } from '../fichas/fichasComunidad';

const MAX = 12;
const ms = (t) => t?.toMillis?.() || (t?.seconds ? t.seconds * 1000 : 0);
const sinTildes = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const CHIP = { fontSize: '0.72rem', padding: '2px 8px', borderRadius: 8, background: '#f1f5f9', color: '#475569', fontWeight: 700 };
const AZUL = '#1565C0';

export default function RecursosPdfComunidad({ usuario, comunidad }) {
    const uid = usuario?.uid;
    const miembros = comunidad.miembros || [];
    const [fichas, setFichas] = useState(null);
    const [cabeceras, setCabeceras] = useState(null);
    const [texto, setTexto] = useState('');
    const [autor, setAutor] = useState('');
    const [todas, setTodas] = useState(false);
    const [abierta, setAbierta] = useState(null);
    const [aviso, setAviso] = useState('');
    const miCab = useCabeceraGuardada();

    useEffect(() => {
        let vivo = true;
        (async () => {
            // 1) Lo mío al día en esta comunidad (no bloquea si falla)
            try { await sincronizarMisFichas(comunidad.id); } catch (e) { console.warn('[RecursosPdf] mis fichas', e); }
            try { const c = await sincronizarCabecera(); if (c) await publicarMiCabecera(c, [comunidad.id]); } catch (e) { console.warn('[RecursosPdf] mi cabecera', e); }
            // 2) Lo de todos
            const [fs, cs] = await Promise.all([
                fichasDeComunidad(comunidad.id, miembros).catch((e) => { console.warn(e); return []; }),
                cabecerasDeComunidad(comunidad.id, miembros).catch(() => []),
            ]);
            if (vivo) { setFichas(fs); setCabeceras(cs); }
        })();
        return () => { vivo = false; };
    }, [comunidad.id, miembros.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

    const autores = useMemo(() => {
        const m = new Map();
        (fichas || []).forEach((f) => m.set(f.uid, f.uid === uid ? 'Mis fichas' : (f.autor || 'Profesor/a')));
        return [...m.entries()];
    }, [fichas, uid]);

    const filtradas = useMemo(() => {
        const t = sinTildes(texto.trim());
        return (fichas || []).filter((f) => (!autor || f.uid === autor)
            && (!t || sinTildes(`${f.titulo} ${f.autor} ${f.centro.nombre}`).includes(t)));
    }, [fichas, texto, autor]);
    const visibles = todas || texto ? filtradas : filtradas.slice(0, MAX);

    const usar = async (cab) => {
        setAviso('');
        try {
            await usarCabeceraDe(comunidad, cab);
            setAviso(`✅ Desde ahora tus PDF salen con la cabecera de ${cab.delCentro ? 'el centro' : cab.autorUid === uid ? 'ti' : (cab.autorNombre || 'este miembro')}.`);
        } catch (e) { setAviso('⚠️ ' + e.message); }
    };
    const enUso = (cab) => {
        if (!miCab?.activa) return false;
        if (!cab.delCentro && cab.autorUid === uid) return miCab.origen === 'propia';
        return miCab.origen === comunidad.id && (miCab.origenCab || null) === (cab.origenCab || null);
    };

    const h3 = { display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem', color: '#2c3e50', margin: '6px 0 10px', fontWeight: 800 };
    const vacio = { color: '#94a3b8', fontSize: '0.88rem', padding: '10px 4px' };

    return (
        <div style={{ marginBottom: 24, paddingBottom: 18, borderBottom: '2px dashed #dfe6f2' }}>
            {/* ── Fichas PDF de los miembros ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ ...h3, flex: 1 }}>🖨️ Fichas PDF de los miembros {fichas && <span style={{ color: '#94a3b8', fontWeight: 700 }}>({fichas.length})</span>}</h3>
                {autores.length > 1 && (
                    <select value={autor} onChange={(e) => setAutor(e.target.value)} style={{ padding: '7px 10px', borderRadius: 10, border: '2px solid #dbe3f0', fontFamily: 'inherit', fontSize: '0.85rem' }}>
                        <option value="">Todos los profes</option>
                        {autores.map(([u, n]) => <option key={u} value={u}>{n}</option>)}
                    </select>
                )}
                {(fichas?.length || 0) > 6 && (
                    <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="🔎 Buscar ficha…"
                        style={{ flex: '0 1 220px', minWidth: 0, padding: '7px 11px', borderRadius: 10, border: '2px solid #dbe3f0', fontSize: '0.88rem', fontFamily: 'inherit' }} />
                )}
            </div>
            {!fichas && <div style={vacio}>Cargando las fichas de la comunidad…</div>}
            {fichas && !fichas.length && <div style={vacio}>Aún no hay fichas. Las que guarde cualquier miembro en los centros de fichas (Matemáticas, materias, Enigmic, pasatiempos…) aparecerán aquí.</div>}
            {fichas && fichas.length > 0 && !filtradas.length && <div style={vacio}>Ninguna ficha con ese filtro.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: 10 }}>
                {visibles.map((f) => (
                    <button key={f.id} onClick={() => setAbierta({ abrir: f.centro.abrir, id: f.fichaId })}
                        style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', background: 'white', borderRadius: 12, padding: '10px 12px', border: '1px solid #e2e8f0', borderLeft: `5px solid ${f.centro.color}`, cursor: 'pointer', fontFamily: 'inherit' }}>
                        <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>{f.titulo}</span>
                        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            <span style={{ ...CHIP, background: `${f.centro.color}18`, color: f.centro.color }}>{f.centro.emoji} {f.centro.nombre}</span>
                            <span style={CHIP}>👤 {f.uid === uid ? 'Tuya' : f.autor}</span>
                            {f.nApartados > 0 && <span style={CHIP}>{f.nEjercicios || 1} ej. · {f.nApartados} ap.</span>}
                            {ms(f.actualizada) > 0 && <span style={CHIP}>{new Date(ms(f.actualizada)).toLocaleDateString('es-ES')}</span>}
                        </span>
                        <span style={{ color: AZUL, fontWeight: 800, fontSize: '0.8rem' }}>📄 Abrir: PDF, soluciones{f.uid === uid ? ' o editar' : ' o guardar una copia'} ›</span>
                    </button>
                ))}
            </div>
            {!todas && !texto && filtradas.length > MAX && (
                <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <button onClick={() => setTodas(true)} style={{ padding: '7px 16px', borderRadius: 18, border: `2px solid ${AZUL}`, background: 'white', color: AZUL, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>Ver las {filtradas.length} fichas</button>
                </div>
            )}

            {/* ── Cabeceras del centro para los PDF ── */}
            <h3 style={{ ...h3, marginTop: 22 }}>🏫 Cabeceras para los PDF {cabeceras && <span style={{ color: '#94a3b8', fontWeight: 700 }}>({cabeceras.length})</span>}</h3>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: -4, marginBottom: 8 }}>La cabecera que crea un miembro (🏫 Cabecera del centro, en el Centro PDF o al generar fichas) pertenece también a la comunidad: cualquiera puede usarla en sus PDF.</div>
            {aviso && <div style={{ fontWeight: 700, fontSize: '0.85rem', color: aviso.startsWith('⚠️') ? '#b91c1c' : '#0f766e', marginBottom: 8 }}>{aviso}</div>}
            {!cabeceras && <div style={vacio}>Cargando…</div>}
            {cabeceras && !cabeceras.length && <div style={vacio}>Ningún miembro ha creado todavía la cabecera de su centro.</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))', gap: 10 }}>
                {(cabeceras || []).map((cab) => {
                    const uso = enUso(cab);
                    const mia = !cab.delCentro && cab.autorUid === uid;
                    return (
                        <div key={cab.id} style={{ background: 'white', borderRadius: 12, padding: 10, border: `2px solid ${uso ? AZUL : '#e2e8f0'}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div style={{ overflow: 'hidden' }}>
                                <CabeceraHtml cfg={cabeceraEnBlanco(cab)} escala={0.55} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <span style={{ flex: 1, fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>{cab.delCentro ? '⭐ Cabecera del centro' : mia ? '👤 La tuya' : `👤 ${cab.autorNombre || 'Un miembro'}`}</span>
                                {uso ? <span style={{ fontWeight: 800, color: AZUL, fontSize: '0.82rem' }}>✔ La usas en tus PDF</span>
                                    : <button onClick={() => usar(cab)} style={{ padding: '7px 13px', borderRadius: 10, border: `2px solid ${AZUL}`, background: 'white', color: AZUL, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.82rem' }}>Usar esta en mis PDF</button>}
                            </div>
                        </div>
                    );
                })}
            </div>

            {abierta && <BotonFichas key={abierta.id} abiertoInicial {...abierta.abrir} fichaPublicaId={abierta.id} onCerrar={() => setAbierta(null)} />}
        </div>
    );
}
