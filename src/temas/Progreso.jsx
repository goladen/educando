// «Mi progreso»: qué domina el alumno por contenidos, repaso de sus fallos y envío al profesor.
import React, { lazy, Suspense, useState } from 'react';
import { borrarPerfil, declararContenidos, fallosGuardados, NIVELES_DOMINIO, perfilActual, perfilDeCuenta, resumenContenidos } from '../utils/progreso';
import { opcionesSinAzar } from '../utils/normalizarPreguntas';
import { itemsDeRepaso, MIN_JUGABLES, recursoParaJugar } from './catalogoTemas';
import Practica from './Practica';
import { btn, card, ModalEnviar, SelectorPerfil } from './ui';
import { getResumenRegistros } from '../utils/registrosLocales';

const MisRegistros = lazy(() => import('../components/MisRegistros'));

/** Fallos como preguntas A-D; a las de escribir se les ponen respuestas de otras. */
function fallosJugables(fallos) {
    return fallos.map(f => {
        const mal = f.i.length >= 3 ? f.i : [...new Set([...f.i, ...fallos.map(x => x.r)])].filter(r => r !== f.r).slice(0, 3);
        return { pregunta: f.p, respuesta: f.r, incorrectas: opcionesSinAzar(f.r, mal).filter(o => o !== f.r), clave: f.c, nombre: f.n };
    }).filter(p => p.incorrectas.length >= 3);
}

export default function Progreso({ onJugar, onVolver }) {
    const [, refrescar] = useState(0);
    const [items, setItems] = useState(null);
    const [enviar, setEnviar] = useState(false);
    const [borrar, setBorrar] = useState(false);
    const [partidas, setPartidas] = useState(false);
    const redibujar = () => refrescar(v => v + 1);
    const contenidos = resumenContenidos();
    const fallos = fallosGuardados();
    const flojos = contenidos.filter(c => c.nivel !== 'dominado');
    const jugables = fallosJugables(fallos);
    const ok = contenidos.reduce((s, c) => s + c.ok, 0), tot = contenidos.reduce((s, c) => s + c.tot, 0);
    const hayRepaso = fallos.length > 0 || flojos.some(c => c.ej);
    const enCuenta = !!perfilActual() && perfilActual() === perfilDeCuenta();
    const nPartidas = getResumenRegistros().reduce((s, g) => s + g.count, 0);

    if (items) return <Practica items={items} onFin={() => { setItems(null); redibujar(); }} onSalir={() => { setItems(null); redibujar(); }} textoFin="Ver mi progreso" />;

    const informe = (nombre, curso) => ({
        tipo: 'PROGRESO', recursoTitulo: 'Progreso por contenidos',
        jugadores: [{
            nombre, curso, aciertos: ok, fallos: tot - ok, intentos: tot, porcentaje: tot ? Math.round((ok / tot) * 100) : 0,
            contenidos: contenidos.slice(0, 60).map(c => ({ clave: c.clave, n: c.nombre, pct: c.pct, ok: c.ok, tot: c.tot, nivel: c.nivel })),
        }],
    });

    return (
        <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}><button style={btn('#64748b', false)} onClick={onVolver}>← Temas</button><SelectorPerfil key={perfilActual()} onCambio={redibujar} /></div>
            <div style={card}>
                <h2 style={{ margin: '0 0 4px' }}>📈 {perfilActual() ? `Progreso de ${perfilActual()}` : 'Mi progreso'}</h2>
                <p style={{ margin: 0, color: '#64748b' }}>{enCuenta ? '☁️ Se guarda en tu cuenta de PiKT: lo tienes en cualquier dispositivo en el que entres.' : 'Se guarda solo en este dispositivo. Con una cuenta de alumno lo tendrías en cualquier dispositivo.'} Tu profe lo ve únicamente si se lo envías.</p>
                {nPartidas > 0 && <button style={{ ...btn('#0f766e', false), padding: '6px 12px', marginTop: 10 }} onClick={() => setPartidas(true)}>📋 Mis partidas ({nPartidas})</button>}
                {contenidos.length > 0 && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                    {Object.entries(NIVELES_DOMINIO).map(([k, n]) => <div key={k} style={{ background: n.fondo, color: n.color, borderRadius: 12, padding: '8px 14px', fontWeight: 800 }}>{n.emoji} {contenidos.filter(c => c.nivel === k).length} {n.label}</div>)}
                </div>}
            </div>
            <div style={card}>
                <h3 style={{ margin: '0 0 8px' }}>🔁 Repaso</h3>
                {hayRepaso ? <>
                    <p style={{ marginTop: 0 }}>{fallos.length ? `Tienes ${fallos.length} ${fallos.length === 1 ? 'pregunta' : 'preguntas'} por repasar. Cada una sale de la lista cuando la aciertas dos veces.` : 'Practica con ejercicios nuevos de los contenidos que te cuestan más.'}</p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button style={btn()} onClick={() => setItems(itemsDeRepaso(fallos, flojos.filter(c => c.nivel !== 'pocos' || !fallos.length), 10))}>✏️ Practicar</button>
                        {jugables.length >= MIN_JUGABLES && <button style={btn('#db2777')} onClick={() => { declararContenidos(jugables); onJugar(recursoParaJugar('repaso', 'Mis fallos', jugables)); }}>🎮 Jugar con mis fallos</button>}
                    </div>
                    {fallos.length > 0 && jugables.length < MIN_JUGABLES && <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: '0.85rem' }}>Con {MIN_JUGABLES} preguntas podrás jugar con ellas en cualquier juego.</p>}
                </> : <p style={{ margin: 0 }}>{contenidos.length ? '🎉 No tienes nada pendiente.' : 'Todavía no hay nada que repasar. Elige un tema y practica.'}</p>}
            </div>
            {contenidos.length > 0 && <div style={card}>
                <h3 style={{ margin: '0 0 8px' }}>Por contenidos</h3>
                {[...contenidos].sort((a, b) => ['reforzar', 'progreso', 'pocos', 'dominado'].indexOf(a.nivel) - ['reforzar', 'progreso', 'pocos', 'dominado'].indexOf(b.nivel) || a.pct - b.pct).map(c => {
                    const n = NIVELES_DOMINIO[c.nivel];
                    return <div key={c.clave} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><span>{c.nombre}</span><b style={{ color: n.color, whiteSpace: 'nowrap' }}>{n.emoji} {c.pct} %</b></div>
                        <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, marginTop: 4 }}><div style={{ width: `${c.pct}%`, height: '100%', background: n.color, borderRadius: 4 }} /></div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{c.ok} de {c.tot} aciertos en total</div>
                    </div>;
                })}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                    <button style={btn('#15803d')} onClick={() => setEnviar(true)}>📤 Enviar a mi profe</button>
                    {borrar ? <><span style={{ alignSelf: 'center', color: '#b91c1c', fontWeight: 700 }}>{enCuenta ? 'Se borran tu progreso y tus partidas, también de tu cuenta. ¿Seguro?' : 'Se borran tu progreso y tus partidas. No se puede deshacer. ¿Seguro?'}</span><button style={btn('#b91c1c')} onClick={() => { borrarPerfil(); setBorrar(false); redibujar(); }}>Sí, borrar mi progreso</button><button style={btn('#64748b', false)} onClick={() => setBorrar(false)}>No</button></>
                        : <button style={btn('#64748b', false)} onClick={() => setBorrar(true)}>🗑️ Borrar mi progreso</button>}
                </div>
                <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: 0 }}>El porcentaje cuenta las últimas 20 respuestas de cada contenido. Dominado: 80 % o más.</p>
            </div>}
            {partidas && <Suspense fallback={null}><MisRegistros onClose={() => { setPartidas(false); redibujar(); }} /></Suspense>}
            {enviar && <ModalEnviar preparar={informe} onClose={() => setEnviar(false)} />}
        </div>
    );
}
