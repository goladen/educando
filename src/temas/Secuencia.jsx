import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { perfilActual } from '../utils/progreso';
import { itemsDeTema, textoCurso } from './catalogoTemas';
import { codificarSecuencia, decodificarSecuencia, desbloqueado, enlaceSecuencia, guardarAvance, leerAvance, PASOS, superado } from './secuenciaDatos';
import Practica from './Practica';
import Teoria from './Teoria';
import { BotonCopiar, btn, campo, card, ModalEnviar, SelectorPerfil } from './ui';

const qr = (url) => `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(url)}`;
const temaPorId = (temas, id) => temas.find(t => t.id === id);

// ── Profesor: preparar y compartir ───────────────────────────────────────────
export function CrearSecuencia({ temas, temaInicial, onVolver }) {
    const t0 = temaPorId(temas, temaInicial);
    const base = (t) => ['teoria', 'practica', 'juego', ...(t.ficha ? ['ficha'] : []), 'prueba'].map(tipo => ({ tipo, tema: t.id, ...(PASOS[tipo].n ? { n: PASOS[tipo].n } : {}), ...(tipo === 'prueba' ? { min: PASOS.prueba.min } : {}) }));
    const [s, setS] = useState({ titulo: t0?.titulo || '', codigo: '', orden: true, pasos: t0 ? base(t0) : [] });
    const [nuevo, setNuevo] = useState({ tipo: 'practica', tema: t0?.id || temas[0]?.id });
    const [verQr, setVerQr] = useState(false);
    useEffect(() => {
        let vivo = true;
        // Al cargar la página la sesión tarda un momento en estar lista
        const parar = onAuthStateChanged(auth, u => {
            if (u) getDoc(doc(db, 'users', u.uid)).then(d => { const c = d.data()?.codigoProfesor; if (vivo && c) setS(x => (x.codigo ? x : { ...x, codigo: c })); }).catch(() => {});
        });
        return () => { vivo = false; parar(); };
    }, []);
    const cambiar = (k, v) => setS(x => ({ ...x, pasos: x.pasos.map((p, i) => (i === k ? { ...p, ...v } : p)) }));
    const mover = (k, d) => setS(x => { const p = [...x.pasos]; [p[k], p[k + d]] = [p[k + d], p[k]]; return { ...x, pasos: p }; });
    const temaNuevo = temaPorId(temas, nuevo.tema);
    const listo = s.titulo.trim() && s.pasos.length > 0;
    const enlace = listo ? enlaceSecuencia(s) : '';
    const numero = (k, campoN, min, max, texto) => <label style={{ fontSize: '0.85rem' }}>{texto} <input type="number" min={min} max={max} value={s.pasos[k][campoN]} onChange={e => cambiar(k, { [campoN]: Math.min(max, Math.max(min, parseInt(e.target.value, 10) || min)) })} style={{ ...campo, width: 72, padding: 6 }} /></label>;
    return (
        <div style={{ display: 'grid', gap: 14 }}>
            <div><button style={btn('#64748b', false)} onClick={onVolver}>← Volver</button></div>
            <div style={card}>
                <h2 style={{ marginTop: 0 }}>🧭 Crear una secuencia</h2>
                <p style={{ color: '#475569' }}>Prepara el recorrido y compártelo con un enlace. Tus alumnos no necesitan cuenta.</p>
                <label>Título<input value={s.titulo} maxLength={100} onChange={e => setS({ ...s, titulo: e.target.value })} style={campo} /></label>
                <label style={{ display: 'block', marginTop: 10 }}>Tu código de profesor <span style={{ color: '#64748b' }}>(para recibir los resultados en Informes)</span><input value={s.codigo} maxLength={12} onChange={e => setS({ ...s, codigo: e.target.value.toUpperCase().trim() })} style={campo} /></label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}><input type="checkbox" checked={s.orden} onChange={e => setS({ ...s, orden: e.target.checked })} /> Hay que hacer los pasos en orden</label>
            </div>
            <div style={card}>
                <h3 style={{ marginTop: 0 }}>Pasos</h3>
                {!s.pasos.length && <p>Añade el primer paso aquí abajo.</p>}
                {s.pasos.map((p, k) => (
                    <div key={k} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <b style={{ color: PASOS[p.tipo].color, minWidth: 110 }}>{k + 1}. {PASOS[p.tipo].emoji} {PASOS[p.tipo].nombre}</b>
                        <span style={{ flex: 1, minWidth: 150 }}>{temaPorId(temas, p.tema)?.titulo || 'Tema no disponible'}</span>
                        {PASOS[p.tipo].n && numero(k, 'n', 1, 30, 'Ejercicios')}
                        {p.tipo === 'prueba' && numero(k, 'min', 0, 100, 'Mínimo %')}
                        <button aria-label="Subir" disabled={!k} onClick={() => mover(k, -1)}>▲</button><button aria-label="Bajar" disabled={k === s.pasos.length - 1} onClick={() => mover(k, 1)}>▼</button>
                        <button aria-label="Quitar" onClick={() => setS({ ...s, pasos: s.pasos.filter((_, i) => i !== k) })}>✕</button>
                    </div>
                ))}
                {s.pasos.length < 20 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                    <select aria-label="Tipo de paso" value={nuevo.tipo} onChange={e => setNuevo({ ...nuevo, tipo: e.target.value })} style={{ ...campo, width: 'auto' }}>{Object.entries(PASOS).filter(([k]) => k !== 'ficha' || temaNuevo?.ficha).map(([k, p]) => <option key={k} value={k}>{p.emoji} {p.nombre}</option>)}</select>
                    <select aria-label="Tema" value={nuevo.tema} onChange={e => setNuevo({ tipo: nuevo.tipo === 'ficha' && !temaPorId(temas, e.target.value)?.ficha ? 'practica' : nuevo.tipo, tema: e.target.value })} style={{ ...campo, width: 'auto', flex: 1, minWidth: 180 }}>{temas.map(t => <option key={t.id} value={t.id}>{t.emoji} {t.titulo} · {textoCurso(t)}</option>)}</select>
                    <button style={btn()} onClick={() => { const b = base(temaNuevo).find(p => p.tipo === nuevo.tipo); if (b) setS({ ...s, pasos: [...s.pasos, b] }); }}>➕ Añadir</button>
                </div>}
            </div>
            <div style={card}>
                <h3 style={{ marginTop: 0 }}>Compartir</h3>
                {listo ? <>
                    {!s.codigo && <p style={{ color: '#b45309' }}>⚠ Sin código, tus alumnos tendrán que escribirlo para enviarte el resultado.</p>}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><BotonCopiar texto={enlace}>🔗 Copiar enlace</BotonCopiar><button style={btn('#0284c7', false)} onClick={() => setVerQr(v => !v)}>{verQr ? 'Ocultar QR' : '📱 Ver QR'}</button><a style={btn('#64748b', false)} href={enlace} target="_blank" rel="noopener noreferrer">👀 Probar</a></div>
                    {verQr && <img src={qr(enlace)} width={220} height={220} alt="Código QR de la secuencia" style={{ display: 'block', marginTop: 12 }} />}
                    <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: 0 }}>La secuencia va dentro del enlace: guárdalo. Si cambias algo, el enlace cambia.</p>
                </> : <p style={{ margin: 0 }}>Pon un título y al menos un paso.</p>}
            </div>
        </div>
    );
}

// ── Alumno: hacer la secuencia ───────────────────────────────────────────────
export function HacerSecuencia({ codigo, temas, onSalir }) {
    const { sec, error } = useMemo(() => { try { return { sec: decodificarSecuencia(codigo) }; } catch (e) { return { error: e.message }; } }, [codigo]);
    if (error) return <div style={card}><h2 style={{ marginTop: 0 }}>🧭 Secuencia</h2><p>{error}</p><button style={btn()} onClick={onSalir}>Ver los temas</button></div>;
    return <Recorrido key={codificarSecuencia(sec)} sec={sec} temas={temas} onSalir={onSalir} />;
}

function Recorrido({ sec, temas, onSalir }) {
    const [perfil, setPerfil] = useState(perfilActual());
    const [avance, setAvance] = useState(() => leerAvance(sec, perfilActual()));
    const [activo, setActivo] = useState(null); // { k, items? }
    const [enviar, setEnviar] = useState(false);
    const marcar = (k, datos) => setAvance(a => {
        const previo = a[k];
        const mejor = previo?.pct > (datos.pct ?? -1) ? previo : { hecho: true, ...datos }; // se conserva el mejor intento
        const n = { ...a, [k]: { ...mejor, intentos: (previo?.intentos || 0) + 1 } };
        guardarAvance(sec, perfil, n);
        return n;
    });
    const cambio = (p) => { setPerfil(p); setAvance(leerAvance(sec, p)); setActivo(null); };
    const hechos = sec.pasos.filter((p, k) => superado(p, avance[k])).length;
    const completa = hechos === sec.pasos.length;

    const informe = (nombre, curso) => {
        const notas = sec.pasos.map((p, k) => ({ p, a: avance[k] })).filter(x => PASOS[x.p.tipo].n && x.a?.hecho);
        const ok = notas.reduce((s, x) => s + (x.a.ok || 0), 0), tot = notas.reduce((s, x) => s + (x.a.total || 0), 0);
        const cont = {};
        notas.forEach(({ a }) => Object.entries(a.porContenido || {}).forEach(([clave, c]) => { const x = (cont[clave] ??= { clave, n: c.n, ok: 0, tot: 0 }); x.ok += c.ok; x.tot += c.tot; }));
        return {
            tipo: 'SECUENCIA', recursoTitulo: sec.titulo,
            jugadores: [{
                nombre, curso, aciertos: ok, fallos: tot - ok, intentos: tot, porcentaje: tot ? Math.round((ok / tot) * 100) : 0,
                completada: completa, pasosHechos: hechos, pasosTotal: sec.pasos.length,
                contenidos: Object.values(cont).slice(0, 60).map(c => ({ ...c, pct: Math.round((c.ok / c.tot) * 100) })),
                pasos: sec.pasos.map((p, k) => ({ tipo: p.tipo, tema: temaPorId(temas, p.tema)?.titulo || p.tema, hecho: superado(p, avance[k]), pct: avance[k]?.pct ?? null, intentos: avance[k]?.intentos || 0 })),
            }],
        };
    };

    if (activo) {
        const p = sec.pasos[activo.k], tema = temaPorId(temas, p.tema), salir = () => setActivo(null);
        if (p.tipo === 'teoria') return <div style={{ display: 'grid', gap: 14 }}><div><button style={btn('#64748b', false)} onClick={salir}>← Pasos</button></div><Teoria tema={tema} /><div style={{ textAlign: 'center' }}><button style={btn('#15803d')} onClick={() => { marcar(activo.k, {}); salir(); }}>✔ Ya lo he leído</button></div></div>;
        return <Practica items={activo.items} modo={p.tipo} onSalir={salir} textoFin="Continuar" onFin={r => { marcar(activo.k, r); salir(); }} />;
    }

    const abrir = (p, k, tema) => {
        if (p.tipo === 'juego') window.open(`/temas/${tema.id}/jugar`, '_blank', 'noopener');
        else if (p.tipo === 'ficha') window.open(tema.ficha, '_blank', 'noopener');
        else { window.scrollTo(0, 0); setActivo({ k, items: p.tipo === 'teoria' ? null : itemsDeTema(tema, p.n) }); }
    };
    return (
        <div style={{ display: 'grid', gap: 14, maxWidth: 720, margin: '0 auto', width: '100%' }}>
            <div style={card}>
                <h2 style={{ margin: '0 0 8px' }}>🧭 {sec.titulo}</h2>
                <SelectorPerfil onCambio={cambio} />
                <div style={{ height: 10, background: '#f1f5f9', borderRadius: 5, marginTop: 14 }}><div style={{ width: `${(hechos / sec.pasos.length) * 100}%`, height: '100%', background: '#15803d', borderRadius: 5 }} /></div>
                <div style={{ color: '#64748b', marginTop: 4 }}>{hechos} de {sec.pasos.length} pasos</div>
            </div>
            {sec.pasos.map((p, k) => {
                const tema = temaPorId(temas, p.tema), a = avance[k], ok = superado(p, a), abierto = desbloqueado(sec, avance, k), d = PASOS[p.tipo];
                const externo = p.tipo === 'juego' || p.tipo === 'ficha';
                return (
                    <div key={k} style={{ ...card, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', opacity: abierto ? 1 : 0.55, borderLeft: `6px solid ${ok ? '#15803d' : d.color}` }}>
                        <div style={{ fontSize: '1.8rem' }}>{ok ? '✅' : abierto ? d.emoji : '🔒'}</div>
                        <div style={{ flex: 1, minWidth: 160 }}><b>{k + 1}. {d.nombre}</b><div>{tema?.titulo || 'Este tema ya no está disponible'}</div>
                            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{p.n ? `${p.n} ejercicios` : ''}{p.tipo === 'prueba' ? ` · mínimo ${p.min} %` : ''}{a?.pct != null ? ` · mejor intento: ${a.pct} %` : ''}</div></div>
                        {abierto && tema && <button style={btn(d.color, !ok)} onClick={() => abrir(p, k, tema)}>{ok && !externo ? 'Repetir' : a?.hecho && !ok ? 'Intentar otra vez' : 'Abrir'}</button>}
                        {abierto && !ok && (externo || !tema) && <button style={btn('#15803d', false)} onClick={() => marcar(k, {})}>✔ Hecho</button>}
                    </div>
                );
            })}
            <div style={{ ...card, textAlign: 'center' }}>
                {completa && <p style={{ fontWeight: 800, color: '#15803d', marginTop: 0 }}>🎉 ¡Secuencia completada!</p>}
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}><button style={btn('#15803d', completa)} disabled={!hechos} onClick={() => setEnviar(true)}>📤 Enviar a mi profe</button><button style={btn('#64748b', false)} onClick={onSalir}>Ver los temas</button></div>
            </div>
            {enviar && <ModalEnviar codigoFijo={sec.codigo} preparar={informe} onClose={() => setEnviar(false)} />}
        </div>
    );
}
