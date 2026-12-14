import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { crearTablero, jugar, buscarMovimiento, crearRng } from './motorMatch';
import { Particulas } from './particulas';
import * as S from './sonidosMatch';
import { despertarAudio } from '../utils/sonidosFeedback';
import { COLORES_CATEGORIA } from '../data/piktMatchPacks';
import Tile from './Tile';

const NEUTRO = '#94a3b8';
const ORO = '#fde68a';
const esperar = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * Tablero de PiKT Match. Reproduce los pasos que calcula el motor con transiciones CSS.
 * Eventos (onEvento): { tipo: 'movimiento' } · { tipo: 'grupos', grupos, combo, puntos } ·
 *                     { tipo: 'invalido' } · { tipo: 'fin' } (acabó la jugada con sus cascadas)
 */
export default function MatchBoard({ pack, filas, cols, estilo, semilla, bloqueado, pista, onEvento }) {
    const rng = useRef(null);
    if (!rng.current) rng.current = crearRng(semilla);
    const [tab, setTab] = useState(() => {
        const t = crearTablero(pack, filas, cols, rng.current);
        t.forEach((fila, r) => fila.forEach(f => { f.desde = r - filas - 1; })); // entrada: caen todas
        return t;
    });
    const tabRef = useRef(tab);
    const poner = (t) => { tabRef.current = t; setTab(t); };

    const [s, setS] = useState(56);
    const [sel, setSel] = useState(null);
    const [saliendo, setSaliendo] = useState([]);
    const [rebote, setRebote] = useState(null);
    const [pistaIds, setPistaIds] = useState(null);
    const [flotantes, setFlotantes] = useState([]);
    const [combo, setCombo] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [fase, setFase] = useState('');

    const zonaRef = useRef(null);
    const tableroRef = useRef(null);
    const canvasRef = useRef(null);
    const part = useRef(null);
    const ocupado = useRef(false);
    const vivo = useRef(true);
    const toque = useRef(null);
    const onEventoRef = useRef(onEvento);
    onEventoRef.current = onEvento;
    const bloqueadoRef = useRef(bloqueado);
    bloqueadoRef.current = bloqueado;
    const sRef = useRef(s);
    sRef.current = s;

    // Tamaño de casilla según el hueco disponible
    useLayoutEffect(() => {
        const el = zonaRef.current;
        if (!el) return undefined;
        const medir = () => {
            const w = el.clientWidth, h = el.clientHeight;
            setS(Math.max(30, Math.min(132, Math.floor(Math.min((w - 6) / cols, (h - 6) / filas)))));
        };
        medir();
        const ro = new ResizeObserver(medir);
        ro.observe(el);
        return () => ro.disconnect();
    }, [filas, cols]);

    useEffect(() => {
        vivo.current = true;
        part.current = new Particulas(canvasRef.current);
        return () => { vivo.current = false; part.current?.parar(); };
    }, []);
    useEffect(() => { part.current?.ajustar(cols * s, filas * s); }, [s, cols, filas]);

    // Pista: resaltar un movimiento posible
    useEffect(() => {
        if (!pista || ocupado.current) return undefined;
        const m = buscarMovimiento(tabRef.current);
        if (!m) return undefined;
        setPistaIds(m.map(p => tabRef.current[p.r][p.c].id));
        const t = setTimeout(() => setPistaIds(null), 1700);
        return () => clearTimeout(t);
    }, [pista]);

    const acento = (f) => {
        if (f.especial === 'nucleo') return ORO;
        if (estilo === 'guiado') return COLORES_CATEGORIA[f.cat % COLORES_CATEGORIA.length];
        if (estilo === 'trampa') return COLORES_CATEGORIA[f.tinte % COLORES_CATEGORIA.length];
        return NEUTRO;
    };
    const colorCat = (cat) => (cat >= 0 ? COLORES_CATEGORIA[cat % COLORES_CATEGORIA.length] : ORO);

    const flotar = (x, y, texto, color, tam = 1) => {
        const id = Math.random().toString(36).slice(2);
        setFlotantes(l => [...l, { id, x, y, texto, color, tam }]);
        setTimeout(() => { if (vivo.current) setFlotantes(l => l.filter(f => f.id !== id)); }, 1000);
    };

    function efectos(p) {
        const sz = sRef.current;
        const centro = (r, c) => [c * sz + sz / 2, r * sz + sz / 2];
        // Al explotar se ve el color REAL de la categoría (también en modo reto: así se aprende)
        p.borradas.forEach(({ ficha, r, c }) => {
            const [x, y] = centro(r, c);
            part.current?.estallido(x, y, colorCat(ficha.cat), 12);
        });
        p.activadas.forEach(a => {
            const [x, y] = centro(a.r, a.c);
            if (a.tipo === 'fila') part.current?.rayo('fila', y, sz, '#e0f2fe');
            else if (a.tipo === 'col') part.current?.rayo('col', x, sz, '#e0f2fe');
            else part.current?.estallido(x, y, ORO, 40);
        });
        if (p.borradas.length) {
            const mx = p.borradas.reduce((a, b) => a + b.c, 0) / p.borradas.length;
            const my = p.borradas.reduce((a, b) => a + b.r, 0) / p.borradas.length;
            const [x, y] = centro(my, mx);
            flotar(x, y, `+${p.puntos}`, colorCat(p.grupos[0]?.cat ?? -1), 1);
        }
        p.especiales.forEach(e => {
            const [x, y] = centro(e.r, e.c);
            flotar(x, y - sz * 0.5, e.tipo === 'nucleo' ? '✦ ¡Núcleo PiKT!' : '⚡ ¡Ficha cargada!', ORO, 0.85);
        });
        if (p.combo >= 2) setCombo({ n: p.combo, key: Date.now() });
        S.sTrio(p.combo);
        if (p.activadas.length || p.especiales.length) S.sEspecial();
    }

    async function intentar(a, b) {
        if (ocupado.current || bloqueadoRef.current) return;
        ocupado.current = true;
        setSel(null); setPistaIds(null);
        const original = tabRef.current;
        const res = jugar(original, a, b, pack, rng.current);
        S.sIntercambio();
        if (!res.valido) {
            const ids = [original[a.r][a.c].id, original[b.r][b.c].id];
            poner(res.pasos[0].tablero);
            await esperar(210);
            if (!vivo.current) return;
            poner(original);
            setRebote(ids);
            S.sError();
            await esperar(400);
            if (!vivo.current) return;
            setRebote(null);
            ocupado.current = false;
            onEventoRef.current?.({ tipo: 'invalido' });
            return;
        }
        onEventoRef.current?.({ tipo: 'movimiento' });
        for (const p of res.pasos) {
            if (!vivo.current) return;
            if (p.tipo === 'swap') {
                setFase('');
                poner(p.tablero);
                await esperar(210);
            } else if (p.tipo === 'borrar') {
                setFase('');
                setSaliendo(p.borradas);
                poner(p.tablero);
                efectos(p);
                onEventoRef.current?.({ tipo: 'grupos', grupos: p.grupos, combo: p.combo, puntos: p.puntos });
                await esperar(280);
                if (vivo.current) setSaliendo([]);
            } else if (p.tipo === 'caer') {
                setFase('cayendo');
                poner(p.tablero);
                await esperar(440 + cols * 18 + filas * 10);
            } else if (p.tipo === 'barajar') {
                setAviso('Reordenando tablero…');
                S.sBarajar();
                await esperar(700);
                if (!vivo.current) return;
                setFase('barajando');
                poner(p.tablero);
                await esperar(760);
                if (vivo.current) setAviso(null);
            }
        }
        if (!vivo.current) return;
        setFase('');
        ocupado.current = false;
        onEventoRef.current?.({ tipo: 'fin' });
    }

    // ---- Entrada: tocar-y-tocar y deslizar, con los mismos eventos de puntero ----
    const celdaDe = (e) => {
        const r0 = tableroRef.current.getBoundingClientRect();
        const c = Math.floor((e.clientX - r0.left) / s);
        const r = Math.floor((e.clientY - r0.top) / s);
        return r >= 0 && r < filas && c >= 0 && c < cols ? { r, c } : null;
    };
    const adyacentes = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;

    // Como en Racing 3D: cada tablero sigue UN dedo (pointerId); otro dedo a la vez se ignora
    const alPulsar = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        despertarAudio();
        if (toque.current) return;
        if (ocupado.current || bloqueadoRef.current) return;
        const celda = celdaDe(e);
        if (!celda) return;
        toque.current = { id: e.pointerId, celda, x: e.clientX, y: e.clientY, movido: false };
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* nada */ }
    };
    const alCancelar = (e) => { if (toque.current?.id === e.pointerId) toque.current = null; };
    const alMover = (e) => {
        const t = toque.current;
        if (!t || t.id !== e.pointerId || t.movido) return;
        const dx = e.clientX - t.x, dy = e.clientY - t.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < s * 0.35) return;
        t.movido = true;
        const destino = Math.abs(dx) > Math.abs(dy)
            ? { r: t.celda.r, c: t.celda.c + Math.sign(dx) }
            : { r: t.celda.r + Math.sign(dy), c: t.celda.c };
        if (destino.r >= 0 && destino.r < filas && destino.c >= 0 && destino.c < cols) intentar(t.celda, destino);
    };
    const alSoltar = (e) => {
        const t = toque.current;
        if (t && t.id !== e.pointerId) return;
        toque.current = null;
        if (!t || t.movido || ocupado.current) return;
        const celda = t.celda;
        if (sel && sel.r === celda.r && sel.c === celda.c) { setSel(null); return; }
        if (sel && adyacentes(sel, celda)) { intentar(sel, celda); return; }
        setSel(celda);
        S.sSeleccionar();
    };

    // ---- Dibujo ----
    const fichas = [];
    const delay = (r, c) => c * 18 + (filas - 1 - r) * 10;
    tab.forEach((fila, r) => fila.forEach((f, c) => {
        if (!f) return;
        fichas.push(
            <Tile key={f.id} ficha={f} x={c * s} y={r * s} s={s}
                acento={acento(f)}
                icono={estilo === 'guiado' && f.cat >= 0 ? pack.categorias[f.cat].icono : null}
                seleccionada={!!sel && sel.r === r && sel.c === c}
                rebote={!!rebote?.includes(f.id)}
                pista={!!pistaIds?.includes(f.id)}
                delay={delay(r, c)} />,
        );
    }));
    saliendo.forEach(({ ficha, r, c }) => {
        fichas.push(
            <Tile key={ficha.id} ficha={ficha} x={c * s} y={r * s} s={s} saliendo
                acento={acento(ficha)}
                icono={estilo === 'guiado' && ficha.cat >= 0 ? pack.categorias[ficha.cat].icono : null} />,
        );
    });

    return (
        <div className="pm-zona" ref={zonaRef}>
            <div
                ref={tableroRef}
                className={`pm-tablero ${fase}`}
                style={{ width: cols * s, height: filas * s }}
                onPointerDown={alPulsar}
                onPointerMove={alMover}
                onPointerUp={alSoltar}
                onPointerCancel={alCancelar}
                onLostPointerCapture={alCancelar}
            >
                {Array.from({ length: filas * cols }, (_, i) => (
                    <div key={`f${i}`} className="pm-celda-fondo"
                        style={{ left: (i % cols) * s + s * 0.05, top: Math.floor(i / cols) * s + s * 0.05, width: s * 0.9, height: s * 0.9 }} />
                ))}
                {fichas}
                <canvas ref={canvasRef} />
                {flotantes.map(f => (
                    <div key={f.id} className="pm-flota" style={{ left: f.x, top: f.y, '--c': f.color, fontSize: Math.max(14, s * 0.38 * f.tam) }}>{f.texto}</div>
                ))}
                {combo && <div key={combo.key} className="pm-combo">¡COMBO x{combo.n}!</div>}
                {aviso && <div className="pm-aviso"><div>🔀 {aviso}</div></div>}
            </div>
        </div>
    );
}
