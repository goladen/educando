// Editor de la cabecera del centro para los PDF (ver cabeceraPdf.js).
//  · Sello/logo (o imagen de cabecera a todo lo ancho), nombre del centro y 2.ª línea.
//  · Datos de cada examen: tipo, curso, fecha, asignatura y qué casillas salen.
//  · Usar la cabecera de una comunidad o compartir la mía con ella.
import { useEffect, useRef, useState } from 'react';
import { auth } from '../firebase';
import CabeceraHtml from './CabeceraHtml';
import {
    CAMPOS, CONFIG_INICIAL, TIPOS_SUGERIDOS, cabeceraEnBlanco, leerCabecera, sincronizarCabecera, guardarCabecera,
    misComunidades, compartirConComunidad, prepararLogo, parteCentro,
} from './cabeceraPdf';

const AZUL = '#1e3a8a';

export default function EditorCabecera({ onClose }) {
    const user = auth.currentUser;
    const [cfg, setCfg] = useState(() => leerCabecera() || { ...CONFIG_INICIAL });
    const [cargando, setCargando] = useState(true);
    const [esAlumno, setEsAlumno] = useState(false);
    const [comunidades, setComunidades] = useState([]);
    const [estado, setEstado] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const fileRef = useRef(null);

    useEffect(() => {
        let vivo = true;
        (async () => {
            if (!user) { setCargando(false); return; }
            try {
                const [{ db }, { doc, getDoc }] = await Promise.all([import('../firebase'), import('firebase/firestore')]);
                const perfil = await getDoc(doc(db, 'users', user.uid));
                if (vivo && String(perfil.data()?.role || '').toLowerCase() === 'alumno') setEsAlumno(true);
                const c = await sincronizarCabecera();
                if (vivo && c) setCfg(c);
                const coms = await misComunidades();
                if (vivo) setComunidades(coms);
            } catch (e) { console.warn('[EditorCabecera]', e); }
            if (vivo) setCargando(false);
        })();
        return () => { vivo = false; };
    }, [user]);

    const cambiar = (p) => setCfg((c) => ({ ...c, ...p }));
    const cambiarCentro = (p) => setCfg((c) => ({ ...c, ...p, origen: 'propia', origenNombre: '', origenCab: null, origenAutor: '' }));

    const subir = async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        try { cambiarCentro(await prepararLogo(f, cfg.modo)); setEstado(''); }
        catch (err) { setEstado('⚠️ ' + err.message); }
    };

    const guardar = async () => {
        setOcupado(true); setEstado('');
        try { await guardarCabecera(cfg); setEstado('✅ Guardada. Saldrá en tus PDF de fichas y exámenes.'); }
        catch (e) { setEstado('⚠️ No se pudo guardar: ' + e.message); }
        setOcupado(false);
    };

    const usarCab = (com, cab) => {
        const mia = !cab.delCentro && cab.autorUid === user.uid;
        cambiar({ ...parteCentro(cab), activa: true, ...(mia
            ? { origen: 'propia', origenNombre: '', origenCab: null, origenAutor: '' }
            : { origen: com.id, origenNombre: com.nombre, origenCab: cab.origenCab || null, origenAutor: cab.autorNombre || '' }) });
        setEstado(mia ? 'Vuelves a usar tu cabecera. Pulsa Guardar.' : `Usando la cabecera de ${cab.delCentro ? 'el centro' : (cab.autorNombre || 'un miembro')} («${com.nombre}»). Pulsa Guardar.`);
    };

    const compartir = async (com) => {
        if (!cfg.logo && !cfg.centro) { setEstado('⚠️ Sube el sello o escribe el nombre del centro primero.'); return; }
        setOcupado(true); setEstado('');
        try {
            await compartirConComunidad(com.id, cfg);
            await guardarCabecera(cfg); // sigue siendo la tuya (y se comparte también como tuya)
            setComunidades((l) => l.map((x) => (x.id === com.id ? { ...x, cabecera: parteCentro(cfg), cabeceras: [{ id: 'centro', origenCab: null, delCentro: true, autorUid: user.uid, autorNombre: user.displayName || '', ...parteCentro(cfg) }, ...(x.cabeceras || []).filter((c) => !c.delCentro)] } : x)));
            setEstado(`✅ Compartida con «${com.nombre}»: los demás miembros ya pueden usarla.`);
        } catch (e) {
            setEstado('⚠️ No se pudo compartir: ' + (e.code === 'permission-denied' ? 'no tienes permiso de edición en esa comunidad.' : e.message));
        }
        setOcupado(false);
    };

    const S = {
        fondo: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 2147483000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 },
        caja: { background: 'white', borderRadius: 16, width: '100%', maxWidth: 680, maxHeight: '94vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: "'Segoe UI', sans-serif" },
        et: { fontSize: '0.78rem', fontWeight: 800, color: '#64748b', margin: '14px 0 6px' },
        input: { width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: 10, border: '2px solid #dbe3f0', fontSize: '0.9rem', fontFamily: 'inherit' },
        chip: (on) => ({ padding: '6px 12px', borderRadius: 20, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, border: `2px solid ${on ? AZUL : '#e2e8f0'}`, background: on ? AZUL : 'white', color: on ? 'white' : '#475569' }),
        btn: (bg, lleno = true) => ({ padding: '10px 16px', borderRadius: 10, border: `2px solid ${bg}`, background: lleno ? bg : 'white', color: lleno ? 'white' : bg, fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem', opacity: ocupado ? 0.6 : 1 }),
    };

    const contenido = () => {
        if (!user) return <p style={{ color: '#b91c1c' }}>Inicia sesión como profesor para poner la cabecera de tu centro en los PDF.</p>;
        if (esAlumno) return <p style={{ color: '#b91c1c' }}>La cabecera del centro es para cuentas de profesor.</p>;
        return (
            <>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, color: AZUL, cursor: 'pointer', marginTop: 10 }}>
                    <input type="checkbox" checked={!!cfg.activa} onChange={(e) => cambiar({ activa: e.target.checked })} style={{ width: 18, height: 18 }} />
                    Usar esta cabecera en mis PDF (fichas, recursos en papel y ficha mezclada)
                </label>

                {/* Vista previa */}
                <div style={S.et}>Vista previa</div>
                <div style={{ border: '1px dashed #cbd5e1', borderRadius: 10, padding: 10, background: '#fff' }}>
                    {cfg.logo || cfg.centro || cfg.linea2
                        ? <CabeceraHtml cfg={cfg} escala={0.8} />
                        : <div style={{ color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center', padding: 14 }}>Sube el sello del centro o escribe su nombre para ver la cabecera.</div>}
                </div>

                {/* Comunidades: la cabecera de cada miembro pertenece también a la comunidad y se puede elegir */}
                {comunidades.length > 0 && (
                    <>
                        <div style={S.et}>🏫 Cabeceras de mis comunidades</div>
                        {comunidades.map((com) => (
                            <div key={com.id} style={{ padding: '8px 10px', borderRadius: 10, background: cfg.origen === com.id ? '#eff6ff' : '#f8fafc', border: `1px solid ${cfg.origen === com.id ? '#93c5fd' : '#e2e8f0'}`, marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <b style={{ flex: 1, minWidth: 140, color: '#1e293b', fontSize: '0.88rem' }}>
                                        {com.nombre}
                                        <span style={{ display: 'block', fontWeight: 600, color: '#64748b', fontSize: '0.74rem' }}>
                                            {(com.cabeceras || []).length ? `${com.cabeceras.length} cabecera${com.cabeceras.length === 1 ? '' : 's'} para elegir · la tuya se comparte sola al guardarla` : 'Aún no hay cabeceras: la tuya se compartirá sola al guardarla'}
                                        </span>
                                    </b>
                                    {com.editor && <button onClick={() => compartir(com)} disabled={ocupado} style={S.btn('#0f766e', false)} title="La que sale primero, como cabecera oficial del centro">{com.cabecera ? 'Poner la mía como la del centro' : 'Marcar la mía como la del centro'}</button>}
                                </div>
                                {(com.cabeceras || []).map((cab) => {
                                    const mia = !cab.delCentro && cab.autorUid === user.uid;
                                    const enUso = mia ? cfg.origen === 'propia' : (cfg.origen === com.id && (cfg.origenCab || null) === (cab.origenCab || null));
                                    return (
                                        <div key={cab.id} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8, padding: 8, borderRadius: 8, background: 'white', border: `2px solid ${enUso ? AZUL : '#e2e8f0'}` }}>
                                            <div style={{ flex: '1 1 300px', minWidth: 0, overflow: 'hidden' }}><CabeceraHtml cfg={cabeceraEnBlanco(cab)} escala={0.5} /></div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                                                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569' }}>{cab.delCentro ? '⭐ Del centro' : mia ? '👤 La tuya' : `👤 ${cab.autorNombre || 'Un miembro'}`}</span>
                                                {enUso ? <span style={{ fontSize: '0.78rem', fontWeight: 800, color: AZUL }}>✔ En uso</span>
                                                    : <button onClick={() => usarCab(com, cab)} disabled={ocupado} style={S.btn(AZUL, false)}>Usar esta</button>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </>
                )}

                {/* Parte del centro */}
                <div style={S.et}>Sello o logo del centro</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    <button onClick={() => cambiarCentro({ modo: 'sello' })} style={S.chip(cfg.modo !== 'banda')}>Sello a la izquierda + datos al lado</button>
                    <button onClick={() => cambiarCentro({ modo: 'banda' })} style={S.chip(cfg.modo === 'banda')}>Imagen de cabecera completa (a lo ancho)</button>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={subir} style={{ display: 'none' }} />
                    <button onClick={() => fileRef.current?.click()} style={S.btn(AZUL)}>📷 {cfg.logo ? 'Cambiar imagen' : 'Subir imagen'}</button>
                    {cfg.logo && <button onClick={() => cambiarCentro({ logo: null, logoW: 0, logoH: 0 })} style={S.btn('#b91c1c', false)}>Quitar</button>}
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>PNG con fondo transparente queda mejor. Se reduce sola.</span>
                </div>
                {cfg.modo !== 'banda' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, marginTop: 8 }}>
                        <input value={cfg.centro} onChange={(e) => cambiarCentro({ centro: e.target.value })} placeholder="Nombre del centro (IES …)" maxLength={90} style={S.input} />
                        <input value={cfg.linea2} onChange={(e) => cambiarCentro({ linea2: e.target.value })} placeholder="2.ª línea: departamento, localidad…" maxLength={90} style={S.input} />
                    </div>
                )}

                {/* Parte de cada examen */}
                <div style={S.et}>Tipo de examen</div>
                <input value={cfg.tipoExamen} onChange={(e) => cambiar({ tipoExamen: e.target.value })} placeholder="Examen, Control, Recuperación…" maxLength={50} style={S.input} list="pikt-tipos-examen" />
                <datalist id="pikt-tipos-examen">{TIPOS_SUGERIDOS.map((t) => <option key={t} value={t} />)}</datalist>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                    {TIPOS_SUGERIDOS.map((t) => <button key={t} onClick={() => cambiar({ tipoExamen: t })} style={{ ...S.chip(cfg.tipoExamen === t), padding: '4px 10px', fontSize: '0.74rem' }}>{t}</button>)}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#475569' }}>Colocar el tipo de examen:</span>
                    {[['izquierda', '⬅️ Izquierda'], ['centro', '⬆️ Centrado'], ['derecha', '➡️ Derecha']].map(([k, l]) => (
                        <button key={k} onClick={() => cambiar({ alinTipo: k })} style={S.chip((cfg.alinTipo || 'derecha') === k)}>{l}</button>
                    ))}
                </div>

                <div style={S.et}>Rellenar ya (opcional; si lo dejas vacío sale una línea para que lo escriba el alumno)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                    <input value={cfg.asignatura} onChange={(e) => cambiar({ asignatura: e.target.value })} placeholder="Asignatura" maxLength={60} style={S.input} />
                    <input value={cfg.curso} onChange={(e) => cambiar({ curso: e.target.value })} placeholder="Curso (2.º ESO B)" maxLength={40} style={S.input} />
                    <input type="date" value={cfg.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} style={S.input} />
                </div>

                <div style={S.et}>Casillas de la cabecera</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {CAMPOS.map(([k, l]) => {
                        const on = cfg.campos?.[k] !== false;
                        return <button key={k} onClick={() => cambiar({ campos: { ...cfg.campos, [k]: !on } })} style={S.chip(on)}>{on ? '✔ ' : ''}{l}</button>;
                    })}
                </div>
            </>
        );
    };

    return (
        <div style={S.fondo} onClick={onClose}>
            <div style={S.caja} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: `linear-gradient(135deg, ${AZUL}, #1e40af)`, color: 'white' }}>
                    <div>
                        <b>🏫 Cabecera del centro para mis PDF</b>
                        <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Sello del centro + nombre, curso, fecha y tipo de examen</div>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.3rem' }}>✕</button>
                </div>
                <div style={{ padding: '4px 18px 14px', overflowY: 'auto' }}>
                    {cargando ? <p style={{ color: '#64748b' }}>Cargando…</p> : contenido()}
                </div>
                {user && !esAlumno && !cargando && (
                    <div style={{ padding: '10px 18px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ flex: 1, minWidth: 160, fontSize: '0.82rem', fontWeight: 700, color: estado.startsWith('⚠️') ? '#b91c1c' : '#0f766e' }}>{estado}</span>
                        <button onClick={onClose} style={S.btn('#64748b', false)}>Cerrar</button>
                        <button onClick={guardar} disabled={ocupado} style={S.btn(AZUL)}>{ocupado ? 'Guardando…' : '💾 Guardar'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}
