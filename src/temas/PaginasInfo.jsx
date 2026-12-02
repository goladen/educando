// /sobre y /primerospasos
import React, { useState } from 'react';
import { btn, card, C } from './ui';

const Marco = ({ titulo, sub, onExit, children }) => (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, Arial, sans-serif', color: '#1e293b', textAlign: 'left' }}>
        <header style={{ background: `linear-gradient(120deg, ${C}, #4338ca)`, color: 'white', padding: '24px 16px' }}><div style={{ maxWidth: 760, margin: '0 auto' }}><button onClick={onExit} style={{ background: 'rgba(255,255,255,0.18)', color: 'white', border: 'none', borderRadius: 10, padding: '8px 12px', cursor: 'pointer', fontWeight: 700 }}>← PiKT</button><h1 style={{ margin: '14px 0 4px' }}>{titulo}</h1><p style={{ margin: 0, opacity: 0.92 }}>{sub}</p></div></header>
        <main style={{ maxWidth: 760, margin: '0 auto', padding: '18px 16px 90px', display: 'grid', gap: 14, lineHeight: 1.6 }}>{children}</main>
    </div>
);

export function SobrePikt({ onExit }) {
    return (
        <Marco titulo="Sobre PiKT" sub="Juega, aprende y repite" onExit={onExit}>
            <section style={card}><h2 style={{ marginTop: 0 }}>Qué es</h2><p>PiKT es una plataforma educativa en español con juegos, herramientas de aula y recursos para Primaria, Secundaria y Bachillerato. Es gratuita y no tiene publicidad.</p></section>
            <section style={card}><h2 style={{ marginTop: 0 }}>Qué puedes hacer</h2><ul><li>Jugar y proyectar en clase sin crear una cuenta.</li><li>Preparar un <a href="/temas">tema completo</a>: teoría, práctica, juego, ficha y prueba.</li><li>Crear tus propios recursos y recibir los resultados de tus alumnos.</li><li><a href="/pdf">Generar fichas en PDF</a> con soluciones.</li></ul></section>
            <section style={card}><h2 style={{ marginTop: 0 }}>Privacidad</h2><p>Los alumnos pueden jugar y practicar sin registrarse. El progreso por contenidos se guarda solo en su dispositivo y llega al profesor únicamente si el alumno lo envía.</p><p style={{ marginBottom: 0 }}><a href="/politica.html">Política de privacidad</a></p></section>
            <section style={card}><h2 style={{ marginTop: 0 }}>Contacto y novedades</h2><p style={{ marginBottom: 0 }}><a href="https://www.instagram.com/pikt314/" target="_blank" rel="noopener noreferrer">Instagram: @pikt314</a> · <a href="/guia-pikt-es.html">Guía completa</a></p></section>
        </Marco>
    );
}

const PASOS = [
    { t: 'Consigue tu código', d: 'Entra con Google, elige «Profesor» y abre 📊 Informes: ahí ves y cambias tu código. Es lo que escriben tus alumnos para enviarte resultados.', a: '/?panel=informes', b: 'Abrir Informes' },
    { t: 'Lanza un tema', d: 'Elige curso y materia en Temas, entra en uno y pulsa «Crear secuencia con este tema». Pon tu código y comparte el enlace o el QR.', a: '/temas', b: 'Abrir Temas' },
    { t: 'Tus alumnos lo hacen', d: 'Abren el enlace, sin cuenta. En cada paso practican o juegan, y al terminar pulsan «Enviar a mi profe».' },
    { t: 'Mira el informe', d: 'En 📊 Informes ves qué contenidos domina cada alumno y cuáles conviene reforzar, también en la tabla de toda la clase.', a: '/?panel=informes', b: 'Ver Informes' },
];
const LS = 'pikt_primeros_pasos';

export function PrimerosPasos({ onExit }) {
    const [hechos, setHechos] = useState(() => { try { const v = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } });
    const marcar = (i) => { const n = hechos.includes(i) ? hechos.filter(x => x !== i) : [...hechos, i]; setHechos(n); try { localStorage.setItem(LS, JSON.stringify(n)); } catch { /* nada */ } };
    return (
        <Marco titulo="Primeros pasos" sub="De cero a tu primer informe en unos minutos" onExit={onExit}>
            {PASOS.map((p, i) => <section key={p.t} style={{ ...card, borderLeft: `6px solid ${hechos.includes(i) ? '#15803d' : C}` }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{i + 1}. {p.t}</h2><p>{p.d}</p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>{p.a && <a href={p.a} target="_blank" rel="noopener noreferrer" style={btn()}>{p.b}</a>}<label style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={hechos.includes(i)} onChange={() => marcar(i)} /> Hecho</label></div>
            </section>)}
            {hechos.length >= PASOS.length && <section style={{ ...card, background: '#f0fdf4' }}><b>🎉 ¡Listo!</b> Ya sabes lo básico. Si quieres más, mira la <a href="/guia-pikt-es.html">guía completa</a>.</section>}
        </Marco>
    );
}
