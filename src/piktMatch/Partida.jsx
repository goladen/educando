import { useEffect, useRef, useState } from 'react';
import MatchBoard from './MatchBoard';
import { configNivel } from './motorMatch';
import { COLORES_CATEGORIA } from '../data/piktMatchPacks';
import { guardarResultado } from './almacen';
import { sNivel, sFin } from './sonidosMatch';
import { sonidoActivo, setSonidoActivo } from '../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../utils/registrosLocales';

const TAMANOS = { 6: [6, 6], 7: [7, 7], 8: [8, 8] };
const nombreGrupo = (n) => (n >= 5 ? 'Súper grupo' : n === 4 ? 'Cuarteto' : 'Trío');

// En el modo dual: semilla común (los dos jugadores tienen el mismo tablero), etiqueta del
// jugador, carrera = { [nivel]: etiqueta de quien lo superó antes } y onFin para avisar al padre.
export default function Partida({ pack, opciones, nivelInicial = 1, semilla, etiqueta, carrera, onFin, onSalir }) {
    const [filas, cols] = TAMANOS[opciones.tam] || TAMANOS[6];
    const numCats = pack.categorias.length;
    const [nivel, setNivel] = useState(nivelInicial);
    const conf = configNivel(nivel, numCats);
    const [partidaId, setPartidaId] = useState(1);
    const [movs, setMovs] = useState(conf.movimientos);
    const [usados, setUsados] = useState(0);
    const [puntos, setPuntos] = useState(0);
    const [progreso, setProgreso] = useState(() => Array(numCats).fill(0));
    const [pulso, setPulso] = useState(null);
    const [toast, setToast] = useState(null);
    const [finJugada, setFinJugada] = useState(0);
    const [fin, setFin] = useState(null); // null | { gana, estrellas, record }
    const [pista, setPista] = useState(0);
    const [sonido, setSonido] = useState(sonidoActivo());
    const toastT = useRef(null);
    const registrado = useRef(false);

    useEffect(() => () => clearTimeout(toastT.current), []);

    const empezar = (n) => {
        const c = configNivel(n, numCats);
        setNivel(n);
        setMovs(c.movimientos);
        setUsados(0);
        setPuntos(0);
        setProgreso(Array(numCats).fill(0));
        setFin(null);
        setToast(null);
        registrado.current = false;
        setPartidaId(id => id + 1);
    };

    const mostrarToast = (t) => {
        clearTimeout(toastT.current);
        setToast({ ...t, id: Date.now() });
        toastT.current = setTimeout(() => setToast(null), 2600);
    };

    const onEvento = (ev) => {
        if (ev.tipo === 'movimiento') {
            setUsados(u => u + 1);
            if (!opciones.libre) setMovs(m => m - 1);
        } else if (ev.tipo === 'grupos') {
            setPuntos(p => p + ev.puntos);
            setProgreso(prev => {
                const n = prev.slice();
                ev.grupos.forEach(g => {
                    if (g.todo) n.forEach((_, i) => { n[i]++; });
                    else if (g.cat >= 0) n[g.cat]++;
                });
                return n;
            });
            const g = ev.grupos.find(x => x.cat >= 0) || ev.grupos[0];
            if (g) {
                setPulso({ cat: g.cat, k: Date.now() });
                if (g.todo) mostrarToast({ color: '#fde68a', html: <>✦ <b>¡Doble Núcleo PiKT!</b> Tablero limpio</> });
                else {
                    const cat = pack.categorias[g.cat];
                    const muestra = [...new Set(g.textos)].slice(0, g.nucleo ? 4 : 5).join(', ');
                    mostrarToast({
                        color: COLORES_CATEGORIA[g.cat % COLORES_CATEGORIA.length],
                        html: g.nucleo
                            ? <>✦ Núcleo PiKT: fuera todas las de <b>{cat.nombre}</b> ({muestra}{g.textos.length > 4 ? '…' : ''})</>
                            : <>¡{nombreGrupo(g.n)} de <b>{cat.nombre}</b>: {muestra}!</>,
                    });
                }
            }
        } else if (ev.tipo === 'fin') {
            setFinJugada(f => f + 1);
        }
    };

    // Al terminar cada jugada (con sus cascadas) se mira si se ha ganado o perdido
    useEffect(() => {
        if (!finJugada || fin) return;
        const cumplido = progreso.every(v => v >= conf.porCat);
        const sinMovs = !opciones.libre && movs <= 0;
        if (!cumplido && !sinMovs) return;
        const gana = cumplido;
        const ratio = conf.movimientos ? movs / conf.movimientos : 0;
        const estrellas = !gana ? 0 : opciones.libre ? 3 : ratio >= 0.4 ? 3 : ratio >= 0.2 ? 2 : 1;
        // Bonus por movimientos sobrantes
        const bonus = gana && !opciones.libre ? movs * 50 : 0;
        const total = puntos + bonus;
        const prog = guardarResultado(pack.id, gana ? nivel : 0, total);
        if (!registrado.current) {
            registrado.current = true;
            const intentos = conf.porCat * numCats;
            const aciertos = progreso.reduce((a, v) => a + Math.min(v, conf.porCat), 0);
            guardarRegistroLocal('PIKT_MATCH', { titulo: `PiKT Match · ${pack.titulo} · nivel ${nivel}`, aciertos, intentos, via: 'juego' });
        }
        if (gana) sNivel(); else sFin();
        setFin({ gana, estrellas, bonus, total, record: total >= prog.mejor && total > 0 });
        onFin?.({ gana, nivel, puntos: total });
    }, [finJugada]); // eslint-disable-line react-hooks/exhaustive-deps

    const pantallaCompleta = () => {
        try {
            if (document.fullscreenElement) document.exitFullscreen();
            else document.documentElement.requestFullscreen?.();
        } catch { /* nada */ }
    };

    const pocos = !opciones.libre && movs <= 5;

    return (
        <div className="pm-partida">
            <div className="pm-barra">
                <button className="pm-btn pm-icono-btn" onClick={onSalir} title="Volver a los tableros">←</button>
                <div className="pm-barra-tit">{etiqueta && <span className="pm-jugador">{etiqueta}</span>}{pack.emoji} {pack.titulo} <span style={{ color: '#94a3b8', fontWeight: 500 }}>· Nivel {nivel}</span></div>
                <div className="pm-dato"><b>{puntos.toLocaleString('es-ES')}</b><small>Puntos</small></div>
                <div className={`pm-dato${pocos ? ' alerta' : ''}`}><b>{opciones.libre ? '∞' : Math.max(0, movs)}</b><small>{opciones.libre ? 'Libre' : 'Movimientos'}</small></div>
                <button className="pm-btn pm-icono-btn" onClick={() => setPista(p => p + 1)} title="Pista: enseña un movimiento">💡</button>
                <button className="pm-btn pm-icono-btn" onClick={() => setSonido(setSonidoActivo(!sonido))} title={sonido ? 'Silenciar' : 'Activar sonido'}>{sonido ? '🔊' : '🔇'}</button>
                {!etiqueta && <button className="pm-btn pm-icono-btn" onClick={pantallaCompleta} title="Pantalla completa">⛶</button>}
            </div>

            <div className="pm-objetivos">
                {pack.categorias.map((c, i) => {
                    const col = COLORES_CATEGORIA[i % COLORES_CATEGORIA.length];
                    const v = Math.min(progreso[i], conf.porCat);
                    return (
                        <div key={i} className={`pm-obj${progreso[i] >= conf.porCat ? ' hecho' : ''}`} style={{ borderColor: progreso[i] >= conf.porCat ? undefined : `${col}55` }}>
                            {pulso?.cat === i && <span key={pulso.k} className="pm-obj-flash" style={{ background: col }} />}
                            <div className="pm-obj-cab">
                                <span className="pm-obj-ico" style={{ background: `${col}33`, color: col }}>{c.icono || i + 1}</span>
                                <span className="pm-obj-nom" title={c.nombre}>{c.nombre}</span>
                                <span className="pm-obj-num">{v}/{conf.porCat}</span>
                            </div>
                            <div className="pm-obj-barra"><i style={{ width: `${(v / conf.porCat) * 100}%`, background: col, boxShadow: `0 0 8px ${col}` }} /></div>
                        </div>
                    );
                })}
            </div>

            <div className="pm-toast">
                {toast ? <div key={toast.id} style={{ '--c': toast.color }}>{toast.html}</div>
                    : <span className="pm-nota">{opciones.estilo === 'guiado' ? 'Junta 3 o más fichas de la misma categoría: toca dos fichas vecinas o desliza.' : 'Modo reto: lee cada ficha, todas se ven iguales. ¡Junta 3 de la misma categoría!'}</span>}
            </div>

            <MatchBoard
                key={partidaId}
                pack={pack}
                filas={filas}
                cols={cols}
                estilo={opciones.estilo}
                semilla={semilla != null ? (semilla + nivel * 7919) >>> 0 : (Date.now() ^ (partidaId * 7919)) >>> 0}
                bloqueado={!!fin}
                pista={pista}
                onEvento={onEvento}
            />

            {fin && (
                <div className="pm-modal-fondo">
                    <div className="pm-modal">
                        <div style={{ fontSize: '3rem' }}>{fin.gana ? '🏆' : '⌛'}</div>
                        <h2>{fin.gana ? `¡Nivel ${nivel} superado!` : 'Sin movimientos'}</h2>
                        {carrera?.[nivel] && (
                            <div className="pm-carrera">{carrera[nivel] === etiqueta ? '🥇 ¡Has ganado la carrera!' : `🥈 ${carrera[nivel]} terminó antes`}</div>
                        )}
                        {fin.gana && (
                            <div className="pm-estrellas">
                                {[1, 2, 3].map(i => <span key={i} className={i <= fin.estrellas ? '' : 'off'}>⭐</span>)}
                            </div>
                        )}
                        <div style={{ fontSize: '1.15rem' }}>
                            <b>{fin.total.toLocaleString('es-ES')}</b> puntos
                            {fin.bonus > 0 && <span className="pm-nota"> (incluye +{fin.bonus} por movimientos sobrantes)</span>}
                        </div>
                        {fin.record && <div style={{ color: '#fde68a', marginTop: 4 }}>✨ ¡Nuevo récord en este tablero!</div>}
                        <div className="pm-nota" style={{ marginTop: 6 }}>{usados} movimientos</div>
                        <div className="pm-resumen">
                            {pack.categorias.map((c, i) => (
                                <div key={i} className="pm-obj" style={{ borderColor: `${COLORES_CATEGORIA[i % COLORES_CATEGORIA.length]}66` }}>
                                    <div className="pm-obj-cab"><span className="pm-obj-nom">{c.nombre}</span><span className="pm-obj-num">{progreso[i]}</span></div>
                                </div>
                            ))}
                        </div>
                        {!fin.gana && <p className="pm-nota">Te faltaron algunos grupos. ¡Juega, aprende y repite!</p>}
                        <div className="pm-modal-acc">
                            {fin.gana && <button className="pm-btn pm-btn-pri" onClick={() => empezar(nivel + 1)}>Nivel {nivel + 1} →</button>}
                            <button className={`pm-btn${fin.gana ? '' : ' pm-btn-pri'}`} onClick={() => empezar(nivel)}>↻ Repetir nivel</button>
                            <button className="pm-btn" onClick={onSalir}>Elegir otro tablero</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
