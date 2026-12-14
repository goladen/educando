import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
    R, geometria, configNivelDisparo, crearDisparo, posCelda, nuevaBurbuja, catMunicion,
    moverBala, trayectoria, colocar, resolver, bajarTecho, perdido, vacio, contarPorCategoria,
} from './motorDisparo';
import { crearRng } from './motorMatch';
import { COLORES_CATEGORIA } from '../data/piktMatchPacks';
import { guardarResultado } from './almacen';
import * as S from './sonidosMatch';
import { sonidoActivo, setSonidoActivo, despertarAudio } from '../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../utils/registrosLocales';

// Modo «Disparo» de PiKT Match: lanza burbujas y junta 3 o más de la misma categoría.
// La física y el dibujo van en un bucle propio (canvas + refs); React solo pinta el marcador.

const COLS = 9;
const FILAS_MAX = 11;
const VELOCIDAD = 15;
const NEUTRO = '#94a3b8';
const GUIAS = ['larga', 'corta', 'no'];
const GUIA_TXT = { larga: '🎯 Guía completa', corta: '🎯 Guía corta', no: '🎯 Sin guía' };

// ---- Sprites de burbuja (se dibujan una vez por color + texto + tamaño) ----
function lineasDe(g, texto, maxW, fs) {
    g.font = `700 ${fs}px Fredoka, Nunito, system-ui, sans-serif`;
    if (g.measureText(texto).width <= maxW || !texto.includes(' ')) return [texto];
    const palabras = texto.split(' ');
    let mejor = [texto], peor = Infinity;
    for (let i = 1; i < palabras.length; i++) {
        const a = palabras.slice(0, i).join(' '), b = palabras.slice(i).join(' ');
        const w = Math.max(g.measureText(a).width, g.measureText(b).width);
        if (w < peor) { peor = w; mejor = [a, b]; }
    }
    return mejor;
}

function crearSprite(color, texto, radioPx, nucleo = false) {
    const pad = Math.ceil(radioPx * 0.18);
    const lado = Math.ceil(radioPx * 2 + pad * 2);
    const cv = document.createElement('canvas');
    cv.width = lado; cv.height = lado;
    const g = cv.getContext('2d');
    const cx = lado / 2, cy = lado / 2, r = radioPx * 0.96;
    // halo
    const halo = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r + pad);
    halo.addColorStop(0, `${color}55`); halo.addColorStop(1, `${color}00`);
    g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, r + pad, 0, Math.PI * 2); g.fill();
    // cuerpo de cristal
    const cuerpo = g.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r);
    cuerpo.addColorStop(0, nucleo ? '#ffffff' : `${color}aa`);
    cuerpo.addColorStop(0.45, nucleo ? color : `${color}55`);
    cuerpo.addColorStop(1, '#0b1226');
    g.fillStyle = cuerpo; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.lineWidth = Math.max(1.5, radioPx * 0.08); g.strokeStyle = color; g.stroke();
    // brillo
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.beginPath(); g.ellipse(cx - r * 0.3, cy - r * 0.52, r * 0.42, r * 0.2, -0.45, 0, Math.PI * 2); g.fill();
    // texto ajustado
    let fs = radioPx * 0.6;
    let lineas;
    for (;;) {
        lineas = lineasDe(g, texto, r * 1.62, fs);
        const ancho = Math.max(...lineas.map(l => g.measureText(l).width));
        if ((ancho <= r * 1.62 && fs * lineas.length * 1.05 <= r * 1.45) || fs <= radioPx * 0.24) break;
        fs *= 0.92;
    }
    g.font = `700 ${fs}px Fredoka, Nunito, system-ui, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f8fafc'; g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = Math.max(2, fs * 0.25);
    const alto = fs * 1.05;
    lineas.forEach((l, i) => g.fillText(l, cx, cy + (i - (lineas.length - 1) / 2) * alto + fs * 0.04));
    return { cv, lado };
}

export default function Disparo({ pack, opciones, nivelInicial = 1, semilla, etiqueta, carrera, onFin, onSalir }) {
    const numCats = pack.categorias.length;
    const geo = geometria(COLS, FILAS_MAX);
    const [nivel, setNivel] = useState(nivelInicial);
    const [partida, setPartida] = useState(1);
    const [puntos, setPuntos] = useState(0);
    const [quedan, setQuedan] = useState(() => Array(numCats).fill(0));
    const [paraBajar, setParaBajar] = useState(0);
    const [toast, setToast] = useState(null);
    const [fin, setFin] = useState(null);
    const [sonido, setSonido] = useState(sonidoActivo());
    const [guia, setGuia] = useState(opciones.estilo === 'guiado' ? 'larga' : 'corta');
    const [escala, setEscala] = useState(1);

    const zonaRef = useRef(null);
    const canvasRef = useRef(null);
    const juego = useRef(null);       // estado del bucle (no provoca repintados de React)
    const toastT = useRef(null);
    const guiaRef = useRef(guia);
    guiaRef.current = guia;
    const onFinRef = useRef(onFin);
    onFinRef.current = onFin;
    const escalaRef = useRef(escala);
    escalaRef.current = escala;

    const acento = (b) => {
        if (opciones.estilo === 'guiado') return COLORES_CATEGORIA[b.cat % COLORES_CATEGORIA.length];
        if (opciones.estilo === 'trampa') return COLORES_CATEGORIA[b.tinte % COLORES_CATEGORIA.length];
        return NEUTRO;
    };
    const colorCat = (cat) => COLORES_CATEGORIA[cat % COLORES_CATEGORIA.length];

    const mostrarToast = (t) => {
        clearTimeout(toastT.current);
        setToast({ ...t, id: Date.now() });
        toastT.current = setTimeout(() => setToast(null), 2600);
    };

    // ---- Nueva partida / nivel ----
    useEffect(() => {
        const cfg = configNivelDisparo(nivel);
        const rng = crearRng(((semilla ?? Date.now()) + nivel * 7919 + (semilla == null ? partida : 0)) >>> 0);
        const e = crearDisparo(pack, { cols: COLS, filasMax: FILAS_MAX, filasIniciales: cfg.filasIniciales }, rng);
        const j = {
            e, rng, cfg, fallos: 0, tiros: 0, grupos: 0, puntos: 0, racha: 0,
            actual: null, siguiente: null, bala: null, apunta: -Math.PI / 2,
            anims: [], parts: [], sprites: new Map(), terminado: false, entrada: 0,
        };
        j.actual = nuevaBurbuja(pack, catMunicion(e, pack, rng), e, rng);
        j.siguiente = nuevaBurbuja(pack, catMunicion(e, pack, rng), e, rng);
        juego.current = j;
        setPuntos(0);
        setQuedan(contarPorCategoria(e, numCats));
        setParaBajar(cfg.bajarCada);
        setFin(null);
        setToast(null);
    }, [nivel, partida]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => () => clearTimeout(toastT.current), []);

    // ---- Tamaño ----
    useLayoutEffect(() => {
        const el = zonaRef.current;
        if (!el) return undefined;
        const medir = () => setEscala(Math.max(0.3, Math.min((el.clientWidth - 4) / geo.ancho, (el.clientHeight - 4) / geo.alto)));
        medir();
        const ro = new ResizeObserver(medir);
        ro.observe(el);
        return () => ro.disconnect();
    }, [geo.ancho, geo.alto]);

    useEffect(() => {
        const cv = canvasRef.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(geo.ancho * escala * dpr);
        cv.height = Math.round(geo.alto * escala * dpr);
        cv.style.width = `${geo.ancho * escala}px`;
        cv.style.height = `${geo.alto * escala}px`;
        if (juego.current) juego.current.sprites = new Map();
    }, [escala, geo.ancho, geo.alto]);

    // ---- Disparar ----
    const disparar = () => {
        const j = juego.current;
        if (!j || j.bala || j.terminado || fin) return;
        const a = j.apunta;
        j.bala = { x: geo.cañon.x, y: geo.cañon.y, vx: Math.cos(a) * VELOCIDAD, vy: Math.sin(a) * VELOCIDAD, b: j.actual };
        j.actual = j.siguiente;
        j.siguiente = null;
        S.sIntercambio();
    };

    const cambiar = () => {
        const j = juego.current;
        if (!j || j.terminado || !j.siguiente) return;
        [j.actual, j.siguiente] = [j.siguiente, j.actual];
        S.sSeleccionar();
    };

    function alChocar(j) {
        const { e, rng } = j;
        const bala = j.bala;
        j.bala = null;
        j.tiros++;
        const { r, c } = colocar(e, bala.x, bala.y, bala.b);
        const res = resolver(e, r, c);
        if (res.explotadas.length) {
            j.grupos++;
            j.racha++;
            const pts = (res.explotadas.length * 10 + res.caidas.length * 20) * Math.min(j.racha, 5);
            j.puntos += pts;
            res.explotadas.forEach(x => {
                j.anims.push({ tipo: 'explota', ...x, t: 0 });
                for (let i = 0; i < 10; i++) {
                    const ang = Math.random() * Math.PI * 2, v = 1 + Math.random() * 4;
                    j.parts.push({ x: x.x, y: x.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 1, vida: 1, color: colorCat(x.b.cat) });
                }
            });
            res.caidas.forEach(x => j.anims.push({ tipo: 'cae', ...x, vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random() * 2, t: 0 }));
            const cat = pack.categorias[bala.b.cat];
            const textos = [...new Set(res.explotadas.map(x => x.b.texto))].slice(0, 5).join(', ');
            const n = res.explotadas.length;
            mostrarToast({
                color: colorCat(bala.b.cat),
                html: <>¡{n >= 5 ? 'Súper grupo' : n === 4 ? 'Cuarteto' : 'Trío'} de <b>{cat.nombre}</b>: {textos}!{res.caidas.length ? ` (+${res.caidas.length} caen)` : ''}</>,
            });
            j.anims.push({ tipo: 'texto', x: bala.x, y: bala.y, txt: `+${pts}`, color: colorCat(bala.b.cat), t: 0 });
            if (j.racha >= 2) j.anims.push({ tipo: 'texto', x: geo.ancho / 2, y: geo.linea * 0.55, txt: `¡RACHA x${Math.min(j.racha, 5)}!`, color: '#f0abfc', t: 0, grande: true });
            S.sTrio(Math.min(j.racha, 6));
            if (res.caidas.length >= 3) S.sEspecial();
            setPuntos(j.puntos);
        } else {
            j.racha = 0;
            j.fallos++;
            if (j.fallos >= j.cfg.bajarCada) {
                j.fallos = 0;
                bajarTecho(e, pack, rng);
                j.entrada = 1; // animación de bajada
                S.sBarajar();
            } else S.sSeleccionar();
        }
        setParaBajar(j.cfg.bajarCada - j.fallos);
        setQuedan(contarPorCategoria(e, numCats));

        // Munición: solo categorías que quedan en el tablero
        const presentes = new Set(contarPorCategoria(e, numCats).map((v, i) => (v ? i : -1)));
        if (j.actual && !presentes.has(j.actual.cat)) j.actual = nuevaBurbuja(pack, catMunicion(e, pack, rng), e, rng);
        j.siguiente = nuevaBurbuja(pack, catMunicion(e, pack, rng), e, rng);

        if (vacio(e)) terminar(j, true);
        else if (perdido(e)) terminar(j, false);
    }

    function terminar(j, gana) {
        j.terminado = true;
        const bonus = gana ? Math.max(0, 40 - j.tiros) * 25 : 0;
        const total = j.puntos + bonus;
        const prog = guardarResultado(`${pack.id}#disparo`, gana ? nivel : 0, total);
        guardarRegistroLocal('PIKT_MATCH', { titulo: `PiKT Match · Disparo · ${pack.titulo} · nivel ${nivel}`, aciertos: j.grupos, intentos: j.tiros, via: 'juego' });
        const estrellas = !gana ? 0 : j.tiros <= 18 ? 3 : j.tiros <= 30 ? 2 : 1;
        setTimeout(() => {
            if (gana) S.sNivel(); else S.sFin();
            setFin({ gana, estrellas, bonus, total, tiros: j.tiros, grupos: j.grupos, record: total >= prog.mejor && total > 0 });
            onFinRef.current?.({ gana, nivel, puntos: total });
        }, 700);
    }

    // ---- Bucle: física a 60 pasos/s fijos + dibujo ----
    useEffect(() => {
        let raf = 0, ultimo = performance.now(), acum = 0;
        const g = canvasRef.current.getContext('2d');
        const sprite = (j, color, texto, nucleo) => {
            const k = escalaRef.current * Math.min(window.devicePixelRatio || 1, 2);
            const clave = `${color}|${texto}|${nucleo ? 1 : 0}`;
            let s = j.sprites.get(clave);
            if (!s) { s = crearSprite(color, texto, R * k, nucleo); j.sprites.set(clave, s); }
            return s;
        };
        const pintarBurbuja = (j, b, x, y, escalaB = 1, alfa = 1) => {
            const k = escalaRef.current * Math.min(window.devicePixelRatio || 1, 2);
            const s = sprite(j, acento(b), b.texto);
            const lado = (s.lado / k) * escalaB;
            g.globalAlpha = alfa;
            g.drawImage(s.cv, x - lado / 2, y - lado / 2, lado, lado);
            g.globalAlpha = 1;
        };

        const paso = () => {
            const j = juego.current;
            if (!j) return;
            if (j.bala) {
                if (moverBala(j.e, j.bala, geo.ancho)) alChocar(j);
            }
            if (j.entrada > 0) j.entrada = Math.max(0, j.entrada - 0.06);
            j.anims = j.anims.filter(a => {
                a.t += 1 / 60;
                if (a.tipo === 'cae') { a.x += a.vx; a.y += a.vy; a.vy += 0.45; return a.y < geo.alto + R * 2; }
                if (a.tipo === 'explota') return a.t < 0.3;
                return a.t < 1;
            });
            j.parts = j.parts.filter(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vida -= 0.025; return p.vida > 0; });
            if (!j.siguiente && !j.terminado && !j.bala) j.siguiente = nuevaBurbuja(pack, catMunicion(j.e, pack, j.rng), j.e, j.rng);
        };

        const dibujar = () => {
            const j = juego.current;
            const k = escalaRef.current * Math.min(window.devicePixelRatio || 1, 2);
            g.setTransform(k, 0, 0, k, 0, 0);
            g.clearRect(0, 0, geo.ancho, geo.alto);
            if (!j) return;
            // techo
            const tg = g.createLinearGradient(0, 0, 0, R * 0.6);
            tg.addColorStop(0, 'rgba(129,140,248,0.55)'); tg.addColorStop(1, 'rgba(129,140,248,0)');
            g.fillStyle = tg; g.fillRect(0, 0, geo.ancho, R * 0.6);
            // línea de peligro
            g.setLineDash([10, 8]); g.lineWidth = 2;
            const cerca = j.e.filas.length >= j.e.filasMax - 1;
            g.strokeStyle = cerca ? 'rgba(248,113,113,0.9)' : 'rgba(244,114,182,0.45)';
            g.beginPath(); g.moveTo(0, geo.linea); g.lineTo(geo.ancho, geo.linea); g.stroke();
            g.setLineDash([]);

            // burbujas del tablero (al bajar el techo entran deslizando)
            const dy = -j.entrada * j.entrada * (R * Math.sqrt(3));
            j.e.filas.forEach((fila, r) => fila.forEach((b, c) => {
                if (!b) return;
                const p = posCelda(j.e, r, c);
                pintarBurbuja(j, b, p.x, p.y + dy);
            }));

            // guía
            if (!j.bala && !j.terminado && guiaRef.current !== 'no' && j.actual) {
                const pts = trayectoria(j.e, geo.cañon.x, geo.cañon.y, j.apunta, geo.ancho, guiaRef.current === 'larga' ? 2 : 0, guiaRef.current === 'larga' ? Infinity : geo.alto * 0.35);
                g.fillStyle = acento(j.actual);
                let resto = 0;
                for (let i = 1; i < pts.length; i++) {
                    const a = pts[i - 1], b = pts[i];
                    const d = Math.hypot(b.x - a.x, b.y - a.y);
                    for (let s = resto; s < d; s += 16) {
                        const t = s / d;
                        g.globalAlpha = 0.75;
                        g.beginPath(); g.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 2.6, 0, Math.PI * 2); g.fill();
                    }
                    resto = (resto + 16 - (d % 16)) % 16;
                }
                g.globalAlpha = 1;
            }

            // cañón: aro de luz + burbuja cargada + siguiente
            const cx = geo.cañon.x, cy = geo.cañon.y;
            g.save();
            g.translate(cx, cy); g.rotate(j.apunta + Math.PI / 2);
            const cg = g.createLinearGradient(0, -R * 2.1, 0, 0);
            cg.addColorStop(0, 'rgba(165,180,252,0.0)'); cg.addColorStop(1, 'rgba(165,180,252,0.55)');
            g.fillStyle = cg;
            g.beginPath(); g.moveTo(-R * 0.45, -R * 0.4); g.lineTo(-R * 0.18, -R * 2.1); g.lineTo(R * 0.18, -R * 2.1); g.lineTo(R * 0.45, -R * 0.4); g.closePath(); g.fill();
            g.restore();
            g.strokeStyle = 'rgba(165,180,252,0.8)'; g.lineWidth = 3;
            g.beginPath(); g.arc(cx, cy, R * 1.25, 0, Math.PI * 2); g.stroke();
            if (j.actual) pintarBurbuja(j, j.actual, cx, cy, 1.08);
            if (j.siguiente) {
                const nx = cx - R * 3.4, ny = cy + R * 0.55;
                pintarBurbuja(j, j.siguiente, nx, ny, 0.72, 0.9);
                g.fillStyle = 'rgba(148,163,184,0.9)'; g.font = `600 ${R * 0.36}px Fredoka, system-ui, sans-serif`; g.textAlign = 'center';
                g.fillText('siguiente ⇄', nx, ny + R * 1.05);
            }

            // bala
            if (j.bala) pintarBurbuja(j, j.bala.b, j.bala.x, j.bala.y);

            // animaciones
            j.anims.forEach(a => {
                if (a.tipo === 'explota') pintarBurbuja(j, a.b, a.x, a.y, 1 + a.t * 1.6, Math.max(0, 1 - a.t / 0.3));
                else if (a.tipo === 'cae') pintarBurbuja(j, a.b, a.x, a.y, 1, 0.9);
                else if (a.tipo === 'texto') {
                    g.globalAlpha = Math.max(0, 1 - a.t);
                    g.font = `800 ${a.grande ? R * 1.3 : R * 0.8}px Fredoka, system-ui, sans-serif`;
                    g.textAlign = 'center';
                    g.shadowColor = a.color; g.shadowBlur = 14;
                    g.fillStyle = a.grande ? a.color : '#fff';
                    g.fillText(a.txt, a.x, a.y - a.t * R * 1.8);
                    g.shadowBlur = 0; g.globalAlpha = 1;
                }
            });
            g.globalCompositeOperation = 'lighter';
            j.parts.forEach(p => { g.globalAlpha = p.vida; g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, 2.5 * p.vida + 1, 0, Math.PI * 2); g.fill(); });
            g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        };

        const bucle = (t) => {
            acum += Math.min(100, t - ultimo);
            ultimo = t;
            while (acum >= 1000 / 60) { paso(); acum -= 1000 / 60; }
            dibujar();
            raf = requestAnimationFrame(bucle);
        };
        raf = requestAnimationFrame(bucle);
        return () => cancelAnimationFrame(raf);
    }, [pack, opciones.estilo, geo.ancho, geo.alto, nivel, partida]); // eslint-disable-line react-hooks/exhaustive-deps

    // ---- Puntero: apuntar al mover/arrastrar, disparar al soltar ----
    const puntoLogico = (e) => {
        const r0 = canvasRef.current.getBoundingClientRect();
        return { x: (e.clientX - r0.left) / escala, y: (e.clientY - r0.top) / escala };
    };
    const apuntar = (p) => {
        const j = juego.current;
        if (!j) return;
        let a = Math.atan2(p.y - geo.cañon.y, p.x - geo.cañon.x);
        if (a > 0) a = p.x < geo.cañon.x ? -Math.PI : 0;
        j.apunta = Math.max(-Math.PI + 0.13, Math.min(-0.13, a));
    };
    // Como en Racing 3D: el cañón sigue UN dedo (pointerId); otro dedo a la vez se ignora
    const pulsado = useRef(null); // pointerId del dedo que apunta
    const esSiguiente = (p) => Math.hypot(p.x - (geo.cañon.x - R * 3.4), p.y - (geo.cañon.y + R * 0.55)) < R * 1.1;
    const alPulsar = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        despertarAudio();
        if (pulsado.current != null) return;
        const p = puntoLogico(e);
        if (esSiguiente(p)) { cambiar(); return; }
        pulsado.current = e.pointerId;
        apuntar(p);
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* nada */ }
    };
    const alMover = (e) => {
        if (pulsado.current === e.pointerId || (pulsado.current == null && e.pointerType === 'mouse')) apuntar(puntoLogico(e));
    };
    const alCancelar = (e) => { if (pulsado.current === e.pointerId) pulsado.current = null; };
    const alSoltar = (e) => {
        if (pulsado.current !== e.pointerId) return;
        pulsado.current = null;
        const p = puntoLogico(e);
        if (p.y < geo.cañon.y - R * 0.5) { apuntar(p); disparar(); }
    };

    // Teclado (fuera del modo dual): ← → apuntar, espacio disparar, C cambiar
    useEffect(() => {
        if (etiqueta) return undefined;
        const tecla = (ev) => {
            const j = juego.current;
            if (!j) return;
            if (ev.key === 'ArrowLeft') { j.apunta = Math.max(-Math.PI + 0.13, j.apunta - 0.05); ev.preventDefault(); }
            else if (ev.key === 'ArrowRight') { j.apunta = Math.min(-0.13, j.apunta + 0.05); ev.preventDefault(); }
            else if (ev.key === ' ' || ev.key === 'ArrowUp') { disparar(); ev.preventDefault(); }
            else if (ev.key === 'c' || ev.key === 'C') cambiar();
        };
        window.addEventListener('keydown', tecla);
        return () => window.removeEventListener('keydown', tecla);
    }); // se vuelve a enganchar en cada render: así usa siempre el estado actual

    const pantallaCompleta = () => {
        try {
            if (document.fullscreenElement) document.exitFullscreen();
            else document.documentElement.requestFullscreen?.();
        } catch { /* nada */ }
    };

    const resultadoCarrera = carrera?.[nivel];

    return (
        <div className="pm-partida">
            <div className="pm-barra">
                <button className="pm-btn pm-icono-btn" onClick={onSalir} title="Volver a los tableros">←</button>
                <div className="pm-barra-tit">
                    {etiqueta && <span className="pm-jugador">{etiqueta}</span>}
                    🎯 {pack.titulo} <span style={{ color: '#94a3b8', fontWeight: 500 }}>· Nivel {nivel}</span>
                </div>
                <div className="pm-dato"><b>{puntos.toLocaleString('es-ES')}</b><small>Puntos</small></div>
                <div className={`pm-dato${paraBajar <= 1 ? ' alerta' : ''}`}><b>{paraBajar}</b><small>Baja el techo</small></div>
                <button className="pm-btn pm-icono-btn" onClick={cambiar} title="Cambiar burbuja (C)">⇄</button>
                <button className="pm-btn pm-icono-btn" onClick={() => setGuia(GUIAS[(GUIAS.indexOf(guia) + 1) % GUIAS.length])} title={GUIA_TXT[guia]}>{guia === 'no' ? '⊘' : guia === 'corta' ? '⋯' : '🎯'}</button>
                <button className="pm-btn pm-icono-btn" onClick={() => setSonido(setSonidoActivo(!sonido))} title={sonido ? 'Silenciar' : 'Activar sonido'}>{sonido ? '🔊' : '🔇'}</button>
                {!etiqueta && <button className="pm-btn pm-icono-btn" onClick={pantallaCompleta} title="Pantalla completa">⛶</button>}
            </div>

            <div className="pm-objetivos">
                {pack.categorias.map((c, i) => {
                    const col = colorCat(i);
                    return (
                        <div key={i} className={`pm-obj${quedan[i] === 0 ? ' hecho' : ''}`} style={{ borderColor: quedan[i] === 0 ? undefined : `${col}55` }}>
                            <div className="pm-obj-cab">
                                <span className="pm-obj-ico" style={{ background: `${col}33`, color: col }}>{c.icono || i + 1}</span>
                                <span className="pm-obj-nom" title={c.nombre}>{c.nombre}</span>
                                <span className="pm-obj-num">{quedan[i] === 0 ? '0' : quedan[i]}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="pm-toast">
                {toast ? <div key={toast.id} style={{ '--c': toast.color }}>{toast.html}</div>
                    : <span className="pm-nota">Apunta y suelta para disparar: junta la burbuja con 2 o más de su misma categoría. {opciones.estilo !== 'guiado' && '¡Lee bien, todas se parecen!'}</span>}
            </div>

            <div className="pm-zona" ref={zonaRef}>
                <canvas
                    ref={canvasRef}
                    className="pm-disparo"
                    onPointerDown={alPulsar}
                    onPointerMove={alMover}
                    onPointerUp={alSoltar}
                    onPointerCancel={alCancelar}
                    onLostPointerCapture={alCancelar}
                />
            </div>

            {fin && (
                <div className="pm-modal-fondo">
                    <div className="pm-modal">
                        <div style={{ fontSize: '3rem' }}>{fin.gana ? '🏆' : '💥'}</div>
                        <h2>{fin.gana ? `¡Tablero limpio! Nivel ${nivel} superado` : 'Las burbujas han cruzado la línea'}</h2>
                        {resultadoCarrera && (
                            <div className="pm-carrera">{resultadoCarrera === etiqueta ? '🥇 ¡Has ganado la carrera!' : `🥈 ${resultadoCarrera} terminó antes`}</div>
                        )}
                        {fin.gana && <div className="pm-estrellas">{[1, 2, 3].map(i => <span key={i} className={i <= fin.estrellas ? '' : 'off'}>⭐</span>)}</div>}
                        <div style={{ fontSize: '1.15rem' }}>
                            <b>{fin.total.toLocaleString('es-ES')}</b> puntos
                            {fin.bonus > 0 && <span className="pm-nota"> (incluye +{fin.bonus} por pocos tiros)</span>}
                        </div>
                        {fin.record && <div style={{ color: '#fde68a', marginTop: 4 }}>✨ ¡Nuevo récord!</div>}
                        <div className="pm-nota" style={{ marginTop: 6 }}>{fin.tiros} tiros · {fin.grupos} grupos</div>
                        {!fin.gana && <p className="pm-nota">¡Juega, aprende y repite!</p>}
                        <div className="pm-modal-acc">
                            {fin.gana && <button className="pm-btn pm-btn-pri" onClick={() => setNivel(n => n + 1)}>Nivel {nivel + 1} →</button>}
                            <button className={`pm-btn${fin.gana ? '' : ' pm-btn-pri'}`} onClick={() => setPartida(p => p + 1)}>↻ Repetir nivel</button>
                            <button className="pm-btn" onClick={onSalir}>Elegir otro tablero</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
