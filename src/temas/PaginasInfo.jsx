// /sobre, /primerospasos y /centros
import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { btn, card, campo, chip, C } from './ui';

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
            <section style={card}><h2 style={{ marginTop: 0 }}>Para centros y formación</h2><p style={{ marginBottom: 0 }}>Talleres para el profesorado, ayuda para empezar a usar PiKT en tu centro y adaptaciones a medida: <a href="/centros">PiKT para centros</a>.</p></section>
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

// ── /centros: formación, puesta en marcha y encargos (enlazada solo desde /sobre y el pie) ──
const SERVICIOS = [
    { e: '🎓', c: '#7c3aed', t: 'Formación para el profesorado', para: 'CEP, CFIE, CRIF, CEFIRE, seminarios', d: 'Talleres online o presenciales de 1 a 3 horas, o sesiones dentro de un seminario o grupo de trabajo. Cada docente sale con actividades listas para usar en su aula al día siguiente.' },
    { e: '🏫', c: '#0891b2', t: 'Puesta en marcha en tu centro', para: 'Claustros y departamentos', d: 'Una sesión para que todo el equipo empiece a la vez: códigos de profesor, recursos compartidos entre compañeros, informes de la clase y uso en la pizarra digital, con tablets o en el aula de informática.' },
    { e: '🛠️', c: '#ea580c', t: 'Adaptaciones a medida', para: 'Proyectos y programas del centro', d: 'Un juego, una herramienta o un banco de preguntas para un proyecto concreto, un programa educativo o una situación de aprendizaje.' },
    { e: '🤝', c: '#16a34a', t: 'Colaboraciones', para: 'Administraciones, fundaciones, editoriales', d: 'Para quienes quieran llevar PiKT a más aulas o trabajar en algo juntos.' },
];
const CIFRAS = [['240+', 'temas por curso'], ['0', 'cuentas para el alumnado'], ['100 %', 'gratis para docentes y alumnos'], ['3', 'etapas: Primaria, ESO y Bach.']];
const VERAN = [
    { e: '📚', t: 'Temas por curso', d: 'Teoría, práctica, juego, ficha y prueba de cada tema, con el progreso de cada alumno.', a: '/temas', c: '#6d28d9' },
    { e: '📡', t: 'Juegos en directo', d: 'Concursos en clase con móviles, o sin ellos con tarjetas impresas que lee la cámara.', a: '/pilive', c: '#db2777' },
    { e: '🖨️', t: 'Fichas en PDF', d: 'Generadas al momento y con soluciones, de decenas de temas.', a: '/pdf', c: '#0891b2' },
    { e: '🎮', t: 'Mandos micro:bit', d: 'Las micro:bit del centro convertidas en mandos de respuesta para toda la clase.', a: '/matesmandos', c: '#ea580c' },
];
const PASOS_FORMACION = [
    ['💬', 'Hablamos', 'Nos contáis etapa, materias, número de docentes y fechas, y adaptamos el contenido.'],
    ['🧑‍🏫', 'Taller práctico', 'Nada de teoría eterna: cada docente crea y lanza su primera actividad durante la sesión.'],
    ['🔁', 'Después', 'Recursos compartidos entre compañeros y resolución de dudas cuando empiecen a usarlo con sus alumnos.'],
];
const CSS_CENTROS = `
.pc-wrap{min-height:100vh;background:#f8fafc;font-family:system-ui,Arial,sans-serif;color:#1e293b;text-align:left;line-height:1.55}
.pc-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#1e1b4b 0%,#4338ca 55%,#7c3aed 100%);color:#fff;padding:22px 16px 70px}
.pc-burbuja{position:absolute;border-radius:50%;filter:blur(2px);opacity:.35;pointer-events:none}
.pc-in{max-width:1080px;margin:0 auto;position:relative}
.pc-hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:36px;align-items:center;margin-top:34px}
.pc-h1{font-size:clamp(2rem,5vw,3.3rem);line-height:1.08;margin:12px 0 14px;font-weight:900;letter-spacing:-.02em}
.pc-h1 span{background:linear-gradient(90deg,#fde68a,#f9a8d4);-webkit-background-clip:text;background-clip:text;color:transparent}
.pc-eyebrow{display:inline-block;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);padding:6px 12px;border-radius:999px;font-weight:700;font-size:.85rem}
.pc-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.pc-btn{display:inline-block;padding:13px 22px;border-radius:14px;font-weight:800;text-decoration:none;font-size:1rem;cursor:pointer;border:none;font-family:inherit;transition:transform .15s,box-shadow .15s}
.pc-btn:hover{transform:translateY(-2px)}
.pc-btn-1{background:#fde68a;color:#1e1b4b;box-shadow:0 8px 24px rgba(253,230,138,.35)}
.pc-btn-2{background:rgba(255,255,255,.14);color:#fff;border:1.5px solid rgba(255,255,255,.4)}
.pc-collage{position:relative;height:300px}
.pc-mini{position:absolute;background:#fff;color:#1e293b;border-radius:18px;padding:14px 16px;box-shadow:0 18px 40px rgba(15,23,42,.35);width:205px;animation:pc-flota 6s ease-in-out infinite}
.pc-mini b{display:block;font-size:1rem}.pc-mini small{color:#64748b}
.pc-mini .pc-ico{font-size:1.7rem}
@keyframes pc-flota{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-8px) rotate(var(--r))}}
.pc-cifras{max-width:1080px;margin:-42px auto 0;position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:0 16px}
.pc-cifra{background:#fff;border-radius:18px;padding:16px;box-shadow:0 10px 30px rgba(15,23,42,.10);border:1px solid #e2e8f0;text-align:center}
.pc-cifra b{display:block;font-size:1.9rem;font-weight:900;color:#4338ca;line-height:1.1}
.pc-cifra span{font-size:.85rem;color:#475569}
.pc-sec{max-width:1080px;margin:0 auto;padding:46px 16px 0}
.pc-h2{font-size:clamp(1.45rem,3vw,2rem);margin:0 0 6px;font-weight:900;letter-spacing:-.01em}
.pc-sub{color:#64748b;margin:0 0 20px}
.pc-grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.pc-card{background:#fff;border-radius:20px;padding:20px;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(15,23,42,.06);transition:transform .15s,box-shadow .15s;position:relative;overflow:hidden}
.pc-card:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(15,23,42,.12)}
.pc-icono{width:52px;height:52px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:1.6rem;margin-bottom:12px}
.pc-card h3{margin:0 0 6px;font-size:1.1rem}
.pc-card p{margin:0;color:#475569;font-size:.94rem}
.pc-para{display:inline-block;margin-top:12px;font-size:.76rem;font-weight:800;padding:4px 10px;border-radius:999px}
.pc-tile{text-decoration:none;color:inherit;display:block}
.pc-tile .pc-ir{margin-top:10px;font-weight:800;font-size:.88rem}
.pc-pasos{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;counter-reset:paso}
.pc-paso{background:linear-gradient(160deg,#eef2ff,#fff);border:1px solid #c7d2fe;border-radius:20px;padding:20px;position:relative}
.pc-paso .pc-num{position:absolute;top:14px;right:16px;font-size:2.4rem;font-weight:900;color:#c7d2fe;line-height:1}
.pc-paso h3{margin:6px 0;font-size:1.1rem}.pc-paso p{margin:0;color:#475569;font-size:.94rem}
.pc-autor{display:flex;gap:18px;align-items:center;background:#1e1b4b;color:#e0e7ff;border-radius:24px;padding:24px;flex-wrap:wrap}
.pc-autor .pc-pi{width:72px;height:72px;border-radius:50%;flex-shrink:0;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.pc-contacto{display:grid;grid-template-columns:.8fr 1.2fr;gap:22px;align-items:start}
.pc-lista{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:10px}
.pc-lista li{display:flex;gap:10px;align-items:flex-start}
.pc-pie{max-width:1080px;margin:0 auto;padding:40px 16px 70px;color:#64748b;font-size:.88rem;text-align:center}
@media (max-width:820px){.pc-hero-grid{grid-template-columns:1fr}.pc-collage{display:none}.pc-cifras{grid-template-columns:repeat(2,1fr)}.pc-pasos{grid-template-columns:1fr}.pc-contacto{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.pc-mini{animation:none}.pc-btn,.pc-card{transition:none}}
`;
const TIPOS = ['Centro educativo', 'Centro de formación del profesorado', 'Administración educativa', 'Editorial o empresa', 'Otro'];
const INTERESES = ['Formación', 'Puesta en marcha en el centro', 'Adaptación a medida', 'Colaboración', 'Otro'];
const LS_CONTACTO = 'pikt_contacto_centros';

function FormContacto() {
    const [f, setF] = useState({ nombre: '', entidad: '', tipo: '', interes: '', contacto: '', mensaje: '', web: '' });
    const [estado, setEstado] = useState(''); // '' | 'enviando' | 'ok' | mensaje de error
    const cambia = (k) => (e) => setF({ ...f, [k]: e.target.value });
    const enviar = async (e) => {
        e.preventDefault();
        if (f.web) { setEstado('ok'); return; } // campo trampa para robots
        if (!f.nombre.trim() || !f.contacto.trim() || !f.mensaje.trim()) { setEstado('Rellena tu nombre, cómo contactarte y el mensaje.'); return; }
        try { const u = Number(localStorage.getItem(LS_CONTACTO) || 0); if (Date.now() - u < 60000) { setEstado('Ya has enviado un mensaje hace un momento. Espera un minuto.'); return; } } catch { /* sin almacenamiento */ }
        setEstado('enviando');
        let origen = '';
        try { origen = (new URLSearchParams(location.search).get('utm_source') || '').slice(0, 40); } catch { /* */ }
        try {
            await addDoc(collection(db, 'contacto_centros'), {
                nombre: f.nombre.trim().slice(0, 100), entidad: f.entidad.trim().slice(0, 150),
                tipo: f.tipo || 'Otro', interes: f.interes || 'Otro',
                contacto: f.contacto.trim().slice(0, 150), mensaje: f.mensaje.trim().slice(0, 2000),
                origen, fecha: serverTimestamp(),
            });
            try { localStorage.setItem(LS_CONTACTO, String(Date.now())); } catch { /* */ }
            setEstado('ok');
        } catch {
            setEstado('No se ha podido enviar. Prueba más tarde o escríbenos por Instagram (@pikt314).');
        }
    };
    if (estado === 'ok') return <div style={{ ...card, background: '#f0fdf4', border: '1px solid #bbf7d0' }}><b>✅ ¡Mensaje enviado!</b><p style={{ marginBottom: 0 }}>Gracias por escribir. Te responderemos lo antes posible al contacto que has indicado.</p></div>;
    const etiqueta = { display: 'grid', gap: 4, fontWeight: 700, fontSize: '0.9rem' };
    return (
        <form onSubmit={enviar} style={{ display: 'grid', gap: 12, position: 'relative' }}>
            <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <label style={etiqueta}>Tu nombre *<input style={campo} value={f.nombre} onChange={cambia('nombre')} maxLength={100} autoComplete="name" /></label>
                <label style={etiqueta}>Centro o entidad<input style={campo} value={f.entidad} onChange={cambia('entidad')} maxLength={150} autoComplete="organization" /></label>
            </div>
            <div style={etiqueta}>Sois…
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontWeight: 400 }}>{TIPOS.map(t => <button type="button" key={t} style={chip(f.tipo === t)} onClick={() => setF({ ...f, tipo: t })}>{t}</button>)}</div>
            </div>
            <div style={etiqueta}>Os interesa…
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontWeight: 400 }}>{INTERESES.map(t => <button type="button" key={t} style={chip(f.interes === t)} onClick={() => setF({ ...f, interes: t })}>{t}</button>)}</div>
            </div>
            <label style={etiqueta}>Correo o teléfono de contacto *<input style={campo} value={f.contacto} onChange={cambia('contacto')} maxLength={150} autoComplete="email" /></label>
            <label style={etiqueta}>Mensaje *<textarea style={{ ...campo, minHeight: 110, resize: 'vertical' }} value={f.mensaje} onChange={cambia('mensaje')} maxLength={2000} placeholder="Qué necesitáis, para cuántos docentes, fechas aproximadas…" /></label>
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.web} onChange={cambia('web')} style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} />
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Usaremos estos datos solo para responderte. <a href="/politica.html">Política de privacidad</a>.</p>
            {estado && estado !== 'enviando' && <p style={{ margin: 0, color: '#b91c1c', fontWeight: 700 }}>{estado}</p>}
            <div><button type="submit" style={btn()} disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : '✉️ Enviar'}</button></div>
        </form>
    );
}

export function PaginaCentros({ onExit }) {
    const irAContacto = () => document.getElementById('pc-contacto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const minis = [
        { e: '📚', t: '240+ temas', s: 'Primaria · ESO · Bach.', top: 0, left: 10, r: '-4deg', d: '0s' },
        { e: '📡', t: 'En directo', s: 'con o sin móviles', top: 70, left: 190, r: '3deg', d: '1.2s' },
        { e: '🖨️', t: 'Fichas PDF', s: 'con soluciones', top: 165, left: 0, r: '2deg', d: '2.1s' },
        { e: '📈', t: 'Progreso', s: 'de cada alumno', top: 215, left: 200, r: '-3deg', d: '3s' },
    ];
    return (
        <div className="pc-wrap">
            <style>{CSS_CENTROS}</style>
            <header className="pc-hero">
                <div className="pc-burbuja" style={{ width: 320, height: 320, background: '#f472b6', top: -120, right: -80 }} />
                <div className="pc-burbuja" style={{ width: 260, height: 260, background: '#22d3ee', bottom: -140, left: -60 }} />
                <div className="pc-in">
                    <button onClick={onExit} className="pc-btn pc-btn-2" style={{ padding: '8px 14px', fontSize: '0.9rem' }}>← PiKT</button>
                    <div className="pc-hero-grid">
                        <div>
                            <span className="pc-eyebrow">🏫 Para centros, formación del profesorado y administraciones</span>
                            <h1 className="pc-h1">Lleva PiKT a <span>todo tu claustro</span></h1>
                            <p style={{ fontSize: '1.12rem', opacity: 0.92, margin: 0, maxWidth: 560 }}>
                                Formación práctica, puesta en marcha en el centro y adaptaciones a medida.
                                PiKT sigue siendo <b>gratis para docentes y alumnos</b>, sin suscripciones.
                            </p>
                            <div className="pc-cta">
                                <button className="pc-btn pc-btn-1" onClick={irAContacto}>✉️ Pedir información</button>
                                <a className="pc-btn pc-btn-2" href="/temas">Ver PiKT por dentro →</a>
                            </div>
                        </div>
                        <div className="pc-collage" aria-hidden="true">
                            {minis.map(m => (
                                <div key={m.t} className="pc-mini" style={{ top: m.top, left: m.left, '--r': m.r, animationDelay: m.d }}>
                                    <span className="pc-ico">{m.e}</span><b>{m.t}</b><small>{m.s}</small>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </header>

            <div className="pc-cifras">
                {CIFRAS.map(([n, t]) => <div key={t} className="pc-cifra"><b>{n}</b><span>{t}</span></div>)}
            </div>

            <section className="pc-sec">
                <h2 className="pc-h2">Cómo podemos trabajar juntos</h2>
                <p className="pc-sub">Elige lo que encaje con tu centro, o cuéntanos una idea distinta.</p>
                <div className="pc-grid4">
                    {SERVICIOS.map(s => (
                        <div key={s.t} className="pc-card" style={{ borderTop: `5px solid ${s.c}` }}>
                            <div className="pc-icono" style={{ background: s.c + '1a' }}>{s.e}</div>
                            <h3>{s.t}</h3>
                            <p>{s.d}</p>
                            <span className="pc-para" style={{ background: s.c + '14', color: s.c }}>Para: {s.para}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="pc-sec">
                <h2 className="pc-h2">Así es una formación</h2>
                <p className="pc-sub">Online o presencial, de 1 a 3 horas, adaptada a vuestra etapa y materias.</p>
                <div className="pc-pasos">
                    {PASOS_FORMACION.map(([e, t, d], i) => (
                        <div key={t} className="pc-paso"><span className="pc-num">{i + 1}</span><div style={{ fontSize: '1.8rem' }}>{e}</div><h3>{t}</h3><p>{d}</p></div>
                    ))}
                </div>
            </section>

            <section className="pc-sec">
                <h2 className="pc-h2">Lo que verá vuestro profesorado</h2>
                <p className="pc-sub">Todo está ya en la web: pulsa y pruébalo.</p>
                <div className="pc-grid4">
                    {VERAN.map(v => (
                        <a key={v.t} href={v.a} className="pc-card pc-tile">
                            <div className="pc-icono" style={{ background: v.c + '1a' }}>{v.e}</div>
                            <h3>{v.t}</h3>
                            <p>{v.d}</p>
                            <div className="pc-ir" style={{ color: v.c }}>Probar →</div>
                        </a>
                    ))}
                </div>
            </section>

            <section className="pc-sec">
                <div className="pc-autor">
                    <img src="/icon-192.png?v=2" alt="" className="pc-pi" />
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <b style={{ color: 'white', fontSize: '1.15rem' }}>Hecho desde el aula, para el aula</b>
                        <p style={{ margin: '6px 0 0' }}>PiKT lo crea y lo mantiene un docente en activo. Cada herramienta nace de una necesidad real de clase y mejora con lo que cuentan los profesores que la usan.</p>
                    </div>
                </div>
            </section>

            <section className="pc-sec" id="pc-contacto" style={{ scrollMarginTop: 16 }}>
                <div className="pc-contacto">
                    <div>
                        <h2 className="pc-h2">Cuéntanos qué necesitáis</h2>
                        <p className="pc-sub" style={{ marginBottom: 0 }}>Sin compromiso: te respondemos personalmente con una propuesta para vuestro caso.</p>
                        <ul className="pc-lista">
                            <li><span>🎯</span><span>Formación adaptada a vuestra etapa y materias</span></li>
                            <li><span>💻</span><span>Online o presencial</span></li>
                            <li><span>🆓</span><span>PiKT sigue siendo gratis para vuestro profesorado y alumnado</span></li>
                            <li><span>📸</span><span>¿Prefieres verlo antes? <a href="/primerospasos">Primeros pasos</a> · <a href="https://www.instagram.com/pikt314/" target="_blank" rel="noopener noreferrer">@pikt314</a></span></li>
                        </ul>
                    </div>
                    <div className="pc-card" style={{ padding: 22 }}>
                        <FormContacto />
                    </div>
                </div>
            </section>

            <footer className="pc-pie">PiKT © {new Date().getFullYear()} · <a href="/sobre">Sobre PiKT</a> · <a href="/politica.html">Política de privacidad</a></footer>
        </div>
    );
}
