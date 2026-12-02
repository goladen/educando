import React, { useEffect, useRef, useState } from 'react';
import { addDoc, collection, doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { validarNombre } from '../utils/filtroNombres';
import { borrarPerfil, cambiarPerfil, perfilActual, perfilDeCuenta, perfiles } from '../utils/progreso';

export const C = '#6d28d9';
export const card = { background: 'white', borderRadius: 18, padding: 18, boxShadow: '0 4px 16px rgba(15,23,42,0.07)', border: '1px solid #e2e8f0' };
export const btn = (color = C, lleno = true) => ({ padding: '10px 18px', borderRadius: 12, border: `2px solid ${color}`, background: lleno ? color : 'white', color: lleno ? 'white' : color, fontWeight: 800, fontSize: '0.93rem', cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none', display: 'inline-block' });
export const campo = { padding: '10px 12px', borderRadius: 10, border: '1.5px solid #cbd5e1', fontSize: '1rem', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
export const chip = (on, color = C) => ({ padding: '8px 14px', borderRadius: 20, border: `2px solid ${on ? color : '#e2e8f0'}`, background: on ? color : 'white', color: on ? 'white' : '#334155', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem' });

export async function copiarTexto(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch { window.prompt('Copia el enlace (Ctrl+C):', t); return false; }
}
export function BotonCopiar({ texto, children, color = C }) {
    const [ok, setOk] = useState(false);
    return <button style={btn(color)} onClick={async () => { if (await copiarTexto(texto)) { setOk(true); setTimeout(() => setOk(false), 2000); } }}>{ok ? '✓ Copiado' : children}</button>;
}

/**
 * Nombres guardados en este dispositivo: tocar para elegir; «Borrar un nombre» quita ese nombre
 * y todo su progreso (también su avance en secuencias). El de la cuenta con sesión no sale.
 */
function ListaPerfiles({ actual = '', onElegir, onBorrado }) {
    const [modo, setModo] = useState(''); // '' | 'borrar' | nombre a confirmar
    const cuenta = perfilDeCuenta();
    const lista = perfiles().filter(p => p !== cuenta);
    if (!lista.length) return null;
    if (modo && modo !== 'borrar') return (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <div style={{ marginBottom: 8 }}>¿Borrar <b>{modo}</b> con todo su progreso y sus partidas de este dispositivo? No se puede deshacer.</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button style={{ ...btn('#b91c1c'), padding: '6px 12px' }} onClick={() => { borrarPerfil(modo); setModo(''); onBorrado?.(modo); }}>Sí, borrar</button>
                <button style={{ ...btn('#64748b', false), padding: '6px 12px' }} onClick={() => setModo('borrar')}>No</button>
            </div>
        </div>
    );
    const borrando = modo === 'borrar';
    return (
        <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {lista.map(p => <button key={p} style={borrando ? { ...chip(false, '#b91c1c'), borderColor: '#fca5a5', color: '#b91c1c' } : chip(p === actual)} onClick={() => (borrando ? setModo(p) : onElegir(p))} aria-label={borrando ? `Borrar ${p}` : p}>{borrando ? '✕ ' : ''}{p}</button>)}
            </div>
            <button onClick={() => setModo(borrando ? '' : 'borrar')} style={{ background: 'none', border: 'none', color: borrando ? '#334155' : '#b91c1c', cursor: 'pointer', padding: '6px 0 0', fontSize: '0.85rem', fontFamily: 'inherit', textDecoration: 'underline' }}>{borrando ? 'Listo, no borrar más' : '🗑️ Borrar un nombre de este dispositivo'}</button>
            {borrando && <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: 4 }}>Toca el nombre que quieras quitar.</div>}
        </div>
    );
}

/** Quién usa este dispositivo (ordenadores compartidos). */
export function SelectorPerfil({ onCambio }) {
    const [editando, setEditando] = useState(false);
    const [nombre, setNombre] = useState('');
    const [error, setError] = useState('');
    const actual = perfilActual();
    if (actual && actual === perfilDeCuenta()) return <span style={{ ...chip(false), borderRadius: 12, cursor: 'default' }} title="Tu progreso se guarda en tu cuenta de PiKT">👤 {actual} <span style={{ color: '#0284c7' }}>· ☁️ en tu cuenta</span></span>;
    const elegir = (n) => {
        const limpio = n.trim();
        if (limpio) { const v = validarNombre(limpio); if (!v.ok) { setError(v.mensaje); return; } }
        cambiarPerfil(limpio); setEditando(false); setNombre(''); setError(''); onCambio?.(limpio);
    };
    if (!editando) return <button onClick={() => setEditando(true)} style={{ ...chip(false), borderRadius: 12 }}>👤 {actual || '¿Quién eres?'} <span style={{ color: '#94a3b8' }}>· cambiar</span></button>;
    return (
        <div style={{ ...card, padding: 12, width: '100%', boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>¿Quién usa este dispositivo?</div>
            <ListaPerfiles actual={actual} onElegir={elegir} onBorrado={(p) => { if (p === actual) { setEditando(false); onCambio?.(''); } }} />
            <form onSubmit={e => { e.preventDefault(); if (nombre.trim()) elegir(nombre); }} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <input autoFocus value={nombre} maxLength={40} onChange={e => { setNombre(e.target.value); setError(''); }} placeholder="Tu nombre" aria-label="Tu nombre" style={{ ...campo, flex: 1, minWidth: 140, width: 'auto' }} />
                <button type="submit" style={btn()}>Soy yo</button>
                <button type="button" style={btn('#64748b', false)} onClick={() => setEditando(false)}>Cancelar</button>
            </form>
            {error && <div style={{ color: '#dc2626', marginTop: 6 }}>⚠ {error}</div>}
        </div>
    );
}

/** Pide el nombre de quien usa el dispositivo antes de guardar progreso. onListo() al elegirlo. */
export function PedirNombre({ onListo, onCancelar, motivo = 'Para guardar tu progreso en este dispositivo' }) {
    const [nombre, setNombre] = useState('');
    const [error, setError] = useState('');
    const [, refrescar] = useState(0);
    const hayNombres = perfiles().some(p => p !== perfilDeCuenta());
    const elegir = (n) => {
        const limpio = String(n || '').trim();
        if (limpio.length < 2) { setError('Escribe tu nombre.'); return; }
        const v = validarNombre(limpio);
        if (!v.ok) { setError(v.mensaje); return; }
        cambiarPerfil(limpio); onListo?.(limpio);
    };
    return (
        <div style={{ ...card, maxWidth: 460, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div style={{ fontSize: '2.2rem' }}>👤</div>
            <h2 style={{ margin: '4px 0 6px', color: C }}>¿Cómo te llamas?</h2>
            <p style={{ margin: '0 0 12px', color: '#475569' }}>{motivo}. Si compartís el ordenador, cada uno con su nombre.</p>
            {hayNombres && <div style={{ fontWeight: 700, marginBottom: 6 }}>¿Eres…?</div>}
            <ListaPerfiles onElegir={elegir} onBorrado={() => refrescar(v => v + 1)} />
            <form onSubmit={e => { e.preventDefault(); elegir(nombre); }} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <input autoFocus value={nombre} maxLength={40} onChange={e => { setNombre(e.target.value); setError(''); }} placeholder="Tu nombre" aria-label="Tu nombre" style={{ ...campo, flex: 1, minWidth: 160, width: 'auto' }} />
                <button type="submit" style={btn()}>Continuar</button>
            </form>
            {error && <div style={{ color: '#dc2626', marginTop: 8 }}>⚠ {error}</div>}
            {onCancelar && <div style={{ marginTop: 10 }}><button style={{ ...btn('#64748b', false), padding: '6px 12px' }} onClick={onCancelar}>← Volver</button></div>}
        </div>
    );
}

/**
 * Tras enviar al profe: en un ordenador compartido el alumno decide si borra su progreso del
 * dispositivo. Con cuenta de alumno está en la nube: se ofrece cerrar sesión (y se quita de aquí).
 */
function DespuesDeEnviar({ onClose }) {
    const [hecho, setHecho] = useState('');
    const [perfil] = useState(perfilActual);
    const enCuenta = !!perfil && perfil === perfilDeCuenta();
    // Se aplica al cerrar el aviso (si no, la página pasa a pedir el nombre y el aviso se va sin leerlo)
    const pendiente = useRef(null);
    useEffect(() => () => {
        if (pendiente.current === 'borrar') borrarPerfil(perfil);
        if (pendiente.current === 'salir') signOut(auth).catch(() => {});
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    const ok = <><div style={{ fontSize: '2.6rem' }}>✅</div><b style={{ color: '#15803d' }}>¡Enviado!</b></>;
    if (hecho) return <div style={{ textAlign: 'center' }}>{ok}<p style={{ margin: '10px 0' }}>{hecho}</p><button onClick={onClose} style={btn()}>Cerrar</button></div>;
    if (enCuenta) return (
        <div style={{ textAlign: 'center' }}>{ok}
            <p style={{ margin: '10px 0', color: '#475569' }}>☁️ Tu progreso está guardado en tu cuenta. Si es un ordenador del centro, cierra sesión al terminar: así nadie más lo verá aquí.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button style={btn('#b91c1c')} onClick={() => { pendiente.current = 'salir'; setHecho('Al cerrar este aviso se cierra tu sesión. Tu progreso sigue en tu cuenta.'); }}>🚪 Cerrar sesión</button>
                <button style={btn('#64748b', false)} onClick={onClose}>Seguir aquí</button>
            </div>
        </div>
    );
    return (
        <div style={{ textAlign: 'center' }}>{ok}
            <p style={{ margin: '10px 0', color: '#475569' }}>¿Es un ordenador compartido? Puedes <b>borrar tu progreso y tus partidas</b> de aquí. Si lo dejas, otro alumno podría verlo o borrarlo.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button style={btn('#b91c1c')} onClick={() => { pendiente.current = 'borrar'; setHecho('Al cerrar este aviso se borran tu progreso y tus partidas de este dispositivo.'); }}>🗑️ Borrar de este ordenador</button>
                <button style={btn('#64748b', false)} onClick={onClose}>Dejarlo</button>
            </div>
        </div>
    );
}

/** Enviar a informes_juegos. preparar(nombre, curso) → campos del informe. */
export function ModalEnviar({ preparar, codigoFijo = '', onClose, onEnviado }) {
    const [d, setD] = useState({ nombre: perfilActual(), curso: '', codigo: codigoFijo });
    const [estado, setEstado] = useState('');
    const [error, setError] = useState('');
    const enviar = async () => {
        const nombre = d.nombre.trim(), code = d.codigo.trim().toUpperCase();
        if (!nombre) return setError('Escribe tu nombre.');
        const v = validarNombre(nombre);
        if (!v.ok) return setError(v.mensaje);
        if (!code) return setError('Escribe el código del profesor.');
        if (code.includes('/')) return setError('Código no encontrado.');
        setEstado('enviando'); setError('');
        try {
            const c = await getDoc(doc(db, 'codigos_profesor', code));
            if (!c.exists()) { setEstado(''); return setError('Código no encontrado.'); }
            await addDoc(collection(db, 'informes_juegos'), { modalidad: 'Individual', fecha: new Date(), codigoProfesor: code, ...preparar(nombre, d.curso.trim()) });
            setEstado('ok'); onEnviado?.(nombre, d.curso.trim());
        } catch (e) { setEstado(''); setError(`No se pudo enviar: ${e.message}`); }
        return undefined;
    };
    return (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
            <div style={{ ...card, width: '100%', maxWidth: 380 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><h3 style={{ margin: 0, color: C }}>📤 Enviar al profesor</h3><button aria-label="Cerrar" onClick={onClose} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer' }}>✕</button></div>
                {estado === 'ok' ? <DespuesDeEnviar onClose={onClose} /> : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input value={d.nombre} maxLength={60} onChange={e => setD({ ...d, nombre: e.target.value })} placeholder="Nombre y apellido" aria-label="Nombre y apellido" style={campo} />
                        <input value={d.curso} maxLength={30} onChange={e => setD({ ...d, curso: e.target.value })} placeholder="Curso (ej: 2.º ESO B)" aria-label="Curso" style={campo} />
                        {!codigoFijo && <input value={d.codigo} maxLength={12} onChange={e => setD({ ...d, codigo: e.target.value.toUpperCase() })} placeholder="Código del profesor" aria-label="Código del profesor" style={campo} />}
                        {error && <div style={{ color: '#dc2626' }}>⚠ {error}</div>}
                        <button disabled={estado === 'enviando'} onClick={enviar} style={btn()}>{estado === 'enviando' ? 'Enviando…' : '📤 Enviar'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}
