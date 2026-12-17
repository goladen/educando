import React, { useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { guardarRegistroLocal } from '../utils/registrosLocales';
import { validarNombre } from '../utils/filtroNombres';
import { fmtPts } from './datos.js';
import { chip } from './EjercicioPAU.jsx';
import { GRUPOS_PAU, ASIGNATURAS } from './categorias.js';

// Guardar el resultado (registro local, icono Pi ×N) o enviarlo al profesor
// (informes_juegos, tipo PAU; se ve con la tarjeta genérica de InformesJuegos2).
// datos: { titulo, puntos, max, porcentaje, detalle: [{ ok, enunciado, respuesta, solucion }], tipos }
export default function EnviarPAU({ datos, onClose, grupo = 'mates', asig }) {
    // El tipo sale de la asignatura (vale también desde la PAU conjunta de Herramientas de clase)
    const TIPO = (GRUPOS_PAU[ASIGNATURAS[asig]?.grupo] || GRUPOS_PAU[grupo] || GRUPOS_PAU.mates).tipoRegistro; // PAU, PAU_FQ, PAU_IDIOMAS, PAU_LENGUA, PAU_BIO
    const [d, setD] = useState({ nombre: '', curso: '', codigo: '' });
    const [estado, setEstado] = useState({ enviando: false, ok: '', error: '' });
    const redondo = (x) => Math.round(x * 100) / 100;
    const registro = (via, nombre = '', curso = '') => guardarRegistroLocal(TIPO, { titulo: datos.titulo, aciertos: redondo(datos.puntos), intentos: datos.max, porcentaje: datos.porcentaje, nombre, curso, via });
    const guardarLocal = () => { registro('local'); setEstado({ enviando: false, ok: 'local', error: '' }); };
    const enviar = async () => {
        const nombre = d.nombre.trim();
        if (!nombre) return setEstado((e) => ({ ...e, error: 'Escribe tu nombre.' }));
        const v = validarNombre(nombre);
        if (!v.ok) return setEstado((e) => ({ ...e, error: v.mensaje }));
        const code = d.codigo.trim().toUpperCase();
        if (!code) return setEstado((e) => ({ ...e, error: 'Escribe el código del profesor.' }));
        setEstado({ enviando: true, ok: '', error: '' });
        try {
            const c = await getDoc(doc(db, 'codigos_profesor', code));
            if (!c.exists()) return setEstado({ enviando: false, ok: '', error: 'Código no encontrado.' });
            await addDoc(collection(db, 'informes_juegos'), {
                tipo: TIPO, modalidad: 'Individual', fecha: new Date(), codigoProfesor: code,
                jugadores: [{ nombre, curso: d.curso.trim(), aciertos: redondo(datos.puntos), fallos: redondo(datos.max - datos.puntos), intentos: datos.max, porcentaje: datos.porcentaje, detalle: datos.detalle, config: { tipos: datos.tipos || [] } }],
            });
            registro('profesor', nombre, d.curso.trim());
            setEstado({ enviando: false, ok: 'profe', error: '' });
        } catch (e) { setEstado({ enviando: false, ok: '', error: `Error: ${e.message}` }); }
    };
    const campo = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid #cbd5e1', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }} onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 16, padding: 18, width: '100%', maxWidth: 390, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><h3 style={{ margin: 0, color: '#4338ca' }}>💾 Guardar resultado</h3><button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#94a3b8' }}>✕</button></div>
                <div style={{ fontWeight: 700, color: '#334155', marginBottom: 12 }}>{datos.titulo}: <b>{fmtPts(datos.puntos)} / {fmtPts(datos.max)}</b></div>
                {estado.ok ? (
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '2.4rem' }}>✅</div><b style={{ color: '#16a34a' }}>{estado.ok === 'profe' ? '¡Enviado al profesor!' : 'Guardado en este dispositivo'}</b><div><button onClick={onClose} style={{ ...chip(true, '#4338ca'), marginTop: 12 }}>Cerrar</button></div></div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        <button onClick={guardarLocal} style={chip(false, '#4338ca')}>💾 Solo guardar en este dispositivo</button>
                        <div style={{ textAlign: 'center', color: '#94a3b8', fontWeight: 700, fontSize: '0.8rem' }}>o envíaselo a tu profesor</div>
                        <input value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} placeholder="Nombre y apellido" style={campo} />
                        <input value={d.curso} onChange={(e) => setD({ ...d, curso: e.target.value })} placeholder="Curso (ej: 2.º Bach A)" style={campo} />
                        <input value={d.codigo} onChange={(e) => setD({ ...d, codigo: e.target.value.toUpperCase() })} placeholder="Código del profesor" maxLength={10} style={{ ...campo, letterSpacing: 2, fontWeight: 800 }} />
                        {estado.error && <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>⚠ {estado.error}</div>}
                        <button onClick={enviar} disabled={estado.enviando} style={chip(true, '#4338ca')}>{estado.enviando ? 'Enviando…' : '📤 Enviar al profesor'}</button>
                    </div>
                )}
            </div>
        </div>
    );
}
