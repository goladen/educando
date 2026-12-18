import React, { useState, useRef, useMemo, useEffect, useLayoutEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import {
    PAPEL, TAU, add, sub, mul, dot, dist, norm, perp, mid, angulo, envolver, distSeg, dentro,
    FORMAS, vertices, bordes, pomo, girarPose, moverPose, partesCompas, COMPAS, enArco,
    puntosNotables, iman, imanRegla, buscarApoyo, imanBordePunto, imanGiro, aLocal, choque, choqueMax, moverConObstaculos,
    contactoActual, voltearApoyada, cambiarBordeApoyado,
} from './geometria.js';
import { Elemento, Instrumento, Compas, CSS_DIBUJO } from './Dibujo.jsx';

// ─────────────────────────────────────────────────────────────────────────────
//  🖊️ Tablero de dibujo técnico: escuadra, cartabón y regla que se arrastran,
//  giran y se apoyan unas en otras; compás que se pincha, se abre y se gira.
//  Las rectas solo se trazan con el lápiz pegado al borde de un instrumento.
// ─────────────────────────────────────────────────────────────────────────────

const INST_INICIAL = {
    escuadra: { x: 22, y: 222, ang: 0, flip: false, vis: true, fijo: false, piv: null },
    cartabon: { x: 334, y: 222, ang: -Math.PI / 2, flip: false, vis: true, fijo: false, piv: null },
    regla: { x: 35, y: 44, ang: 0, flip: false, vis: false, fijo: false, piv: null },
};
const COMPAS_INICIAL = { x: 268, y: 40, r: 40, th: Math.PI, vis: true };
const KEYS = ['escuadra', 'cartabon', 'regla'];
let _id = 1;
const nuevoId = () => `t${Date.now().toString(36)}${_id++}`;

const btnBase = { border: 'none', borderRadius: 10, padding: '7px 10px', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' };
const btn = (activo, color = '#334155') => ({ ...btnBase, background: activo ? color : 'white', color: activo ? 'white' : color, boxShadow: activo ? 'none' : 'inset 0 0 0 1.5px #cbd5e1' });

export const AYUDA = [
    ['✏️ Lápiz', 'Pon el puntero pegado al borde de la escuadra, el cartabón o la regla y arrastra: la línea sigue el borde. Lejos de un borde, dibujas a mano alzada (no cuenta como recta).'],
    ['✋ Mover instrumentos', 'Arrastra la escuadra, el cartabón o la regla desde dentro. Gíralos arrastrando el pomo ⟳ del centro (o con la rueda del ratón encima).'],
    ['🤝 Apoyar una en otra', 'Acerca un borde al de otro instrumento: se quedan pegados (borde verde) y al seguir arrastrando se DESLIZA apoyado. Sepárala tirando hacia fuera.'],
    ['📍 Pasar por un punto', 'Si un borde pasa cerca de un punto o de un cruce, el imán 🧲 lo ajusta. Después, al girar con el pomo, gira alrededor de ese punto (marca roja) hasta encajar en otro.'],
    ['🧭 Compás', 'Arrastra la aguja para pincharla en un punto. Arrastra la mina (punta amarilla) para abrirlo. Arrastra la cabeza (círculo oscuro) para girarlo y trazar el arco.'],
    ['👆 Pantalla táctil (monitor interactivo)', 'Con dos dedos sobre un instrumento lo mueves y lo giras a la vez. Un dedo quieto encima de un instrumento lo sujeta mientras con otro dedo deslizas la otra pieza o trazas por su borde. Dos dedos sobre el papel: zoom y desplazar.'],
    ['📌 Fijar', 'Fija el cartabón para que no se mueva mientras deslizas la escuadra sobre él. La pieza fijada es sólida: la otra choca, gira y se apoya en ella.'],
    ['⇋ Cómo cogerla', 'Según la inclinación que quieras trazar hay que coger el cartabón (o la escuadra) de una manera u otra. Si está apoyada en otra pieza, «⇋ Voltear» le da la vuelta SIN separarla (la inclinación pasa al otro lado) y «🔁 Apoyar otro lado» la gira para que se apoye por otro de sus lados.'],
    ['📍 Punto · 🧽 Goma', 'Con 📍 marcas puntos (se pegan a los cruces). Con 🧽 borras tus trazos. ↶ deshace.'],
];

export const Tablero = forwardRef(function Tablero({ datos = [], solucion = null, onCambio, alto = '100%', panel = null, barraExtra = null }, ref) {
    const svgRef = useRef(null);
    const cajaRef = useRef(null);
    const [inst, setInst] = useState(INST_INICIAL);
    const [compas, setCompas] = useState(COMPAS_INICIAL);
    const [orden, setOrden] = useState(['regla', 'cartabon', 'escuadra']);
    const [trazos, setTrazos] = useState([]);
    const [herr, setHerr] = useState('lapiz');
    const [sel, setSel] = useState('escuadra');
    const [imanOn, setImanOn] = useState(true);
    const [vista, setVista] = useState({ x: -8, y: -8, w: PAPEL.w + 16, h: PAPEL.h + 16 });
    const [prevs, setPrevs] = useState({});
    const [marcaIman, setMarcaIman] = useState(null);
    const [contactos, setContactos] = useState({}); // { k: borde en contacto }
    const [compasModo, setCompasModo] = useState(null);
    const [aviso, setAviso] = useState('');
    const [ayuda, setAyuda] = useState(false);
    const hist = useRef([]);
    const drags = useRef(new Map());
    const estado = useRef({});
    estado.current = { inst, compas, trazos, vista };

    const notables = useMemo(() => puntosNotables(datos, trazos), [datos, trazos]);

    const avisar = useCallback((t) => { setAviso(t); clearTimeout(avisar._t); avisar._t = setTimeout(() => setAviso(''), 2200); }, []);

    const confirmar = (nuevos) => {
        hist.current.push(estado.current.trazos);
        if (hist.current.length > 200) hist.current.shift();
        estado.current.trazos = nuevos;
        setTrazos(nuevos);
        onCambio?.(nuevos);
    };
    const deshacer = () => { if (!hist.current.length) return; const t = hist.current.pop(); setTrazos(t); onCambio?.(t); };
    const borrarTodo = () => { if (!estado.current.trazos.length) return; confirmar([]); };

    useImperativeHandle(ref, () => ({
        getTrazos: () => estado.current.trazos,
        limpiar: () => { hist.current = []; setTrazos([]); onCambio?.([]); },
        colocar: (cfg = {}) => {
            setInst((prev) => {
                const n = { ...prev };
                KEYS.forEach((k) => { if (cfg[k]) n[k] = { ...prev[k], ...cfg[k], vis: true, piv: null, fijo: false }; });
                return n;
            });
            if (cfg.compas) setCompas({ ...cfg.compas, vis: true });
        },
        reiniciarInstrumentos: () => { setInst(INST_INICIAL); setCompas(COMPAS_INICIAL); },
    }));

    // Proporción del visor = proporción de la caja
    useLayoutEffect(() => {
        const el = cajaRef.current; if (!el) return;
        const ajustar = () => {
            const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
            const asp = r.width / r.height;
            setVista((vv) => {
                const c = { x: vv.x + vv.w / 2, y: vv.y + vv.h / 2 };
                let w = vv.w, h = w / asp;
                if (!estado.current.ajustado) {
                    estado.current.ajustado = true;
                    const W = PAPEL.w + 16, H = PAPEL.h + 16;
                    if (W / H > asp) { w = W; h = W / asp; } else { h = H; w = H * asp; }
                    return { x: PAPEL.w / 2 - w / 2, y: PAPEL.h / 2 - h / 2, w, h };
                }
                return { x: c.x - w / 2, y: c.y - h / 2, w, h };
            });
        };
        ajustar();
        const ro = new ResizeObserver(ajustar); ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const ajustarVista = () => {
        const el = cajaRef.current; if (!el) return;
        const r = el.getBoundingClientRect(), asp = r.width / r.height;
        const W = PAPEL.w + 16, H = PAPEL.h + 16;
        let w, h; if (W / H > asp) { w = W; h = W / asp; } else { h = H; w = H * asp; }
        setVista({ x: PAPEL.w / 2 - w / 2, y: PAPEL.h / 2 - h / 2, w, h });
    };
    const zoom = (f, c = null) => setVista((vv) => {
        const w = Math.min(900, Math.max(40, vv.w * f)), k = w / vv.w, h = vv.h * k;
        const cc = c || { x: vv.x + vv.w / 2, y: vv.y + vv.h / 2 };
        return { x: cc.x - (cc.x - vv.x) * k, y: cc.y - (cc.y - vv.y) * k, w, h };
    });

    const aMundo = (ev) => {
        const svg = svgRef.current, pt = svg.createSVGPoint();
        pt.x = ev.clientX; pt.y = ev.clientY;
        const q = pt.matrixTransform(svg.getScreenCTM().inverse());
        return { x: q.x, y: q.y };
    };
    const pxmm = () => svgRef.current?.getScreenCTM()?.a || 3;
    const tolMM = (ev) => Math.min(9, Math.max(0.9, (ev?.pointerType === 'touch' ? 22 : ev?.pointerType === 'pen' ? 14 : 10) / pxmm()));

    const ponInst = (k, cambios) => setInst((prev) => ({ ...prev, [k]: { ...prev[k], ...cambios } }));
    const alFrente = (k) => setOrden((o) => [...o.filter((x) => x !== k), k]);
    // Cuenta como fijado si tiene 📌 o si hay un dedo quieto sujetándolo
    const sujetado = (x) => [...drags.current.values()].some((d) => d.k === x && (d.tipo === 'nada' || (d.tipo === 'mover' && !d.activo)));
    // Piezas fijadas o sujetas = obstáculos sólidos. Las que ya se solapaban al empezar el arrastre se ignoran hasta que se separan.
    const obstaculos = (k, d) => {
        const I = estado.current.inst;
        const actual = d.poseAct || d.pose0;
        const lista = KEYS.filter((x) => x !== k && I[x].vis && (I[x].fijo || sujetado(x)));
        if (!d.ignorar) d.ignorar = new Set(lista.filter((x) => choque(vertices(k, actual), vertices(x, I[x]))));
        return lista.filter((x) => {
            if (d.ignorar.has(x)) { if (choque(vertices(k, actual), vertices(x, I[x]))) return false; d.ignorar.delete(x); }
            return true;
        }).map((x) => ({ kind: x, pose: I[x] }));
    };
    const otrosVisibles = (k) => KEYS.filter((x) => x !== k && estado.current.inst[x].vis).map((x) => ({ key: x, kind: x, pose: { ...estado.current.inst[x], fijo: estado.current.inst[x].fijo || sujetado(x) } }));

    const snapPunto = (p, tol, excluir = null) => {
        if (!imanOn) return null;
        const q = iman(p, notables, tol, excluir);
        const ir = estado.current.inst.regla.vis ? imanRegla(p, estado.current.inst.regla, tol) : null;
        if (q && ir) return dist(q, p) <= dist(ir, p) ? q : ir;
        return q || ir;
    };

    const borrarCerca = (p, tol) => {
        const ts = estado.current.trazos;
        let mejor = -1, md = tol;
        ts.forEach((e, i) => {
            let d = Infinity;
            if (e.t === 's') d = distSeg(p, e.a, e.b).d;
            else if (e.t === 'p') d = dist(p, e);
            else if (e.t === 'arc') { const a = angulo(sub(p, e.c)); d = enArco(e, a) ? Math.abs(dist(p, e.c) - e.r) : Infinity; }
            else if (e.t === 'mano') e.pts.forEach((q, j) => { if (j) d = Math.min(d, distSeg(p, e.pts[j - 1], q).d); });
            if (d < md) { md = d; mejor = i; }
        });
        if (mejor >= 0) confirmar(ts.filter((_, i) => i !== mejor));
    };

    // ── Puntero (varios dedos a la vez) ──────────────────────────────────────
    // Cada dedo lleva su propio arrastre en `drags` (Map pointerId → arrastre):
    //  · un dedo quieto sobre un instrumento lo SUJETA (zona muerta: no lo mueve
    //    hasta que se desplaza unos píxeles) mientras otro dedo desliza otro;
    //  · dos dedos sobre el mismo instrumento lo mueven y lo GIRAN a la vez;
    //  · dos dedos sobre el papel hacen zoom y desplazan (pellizco).
    const esTactil = (ev) => ev.pointerType === 'touch' || ev.pointerType === 'pen';
    const ZONA_MUERTA = (ev) => (esTactil(ev) ? 9 : 3);
    const ponPrev = (id, e) => setPrevs((p) => { const n = { ...p }; if (e) n[id] = e; else delete n[id]; return n; });
    const ponContacto = (k, borde) => setContactos((c) => { const n = { ...c }; if (borde == null) delete n[k]; else n[k] = borde; return n; });
    const iniciar = (ev, obj) => { drags.current.set(ev.pointerId, { id: ev.pointerId, c0: { x: ev.clientX, y: ev.clientY }, cli: { x: ev.clientX, y: ev.clientY }, ...obj }); };
    const otros = (id) => [...drags.current.entries()].filter(([i]) => i !== id).map(([, d]) => d);

    const onDown = (ev) => {
        if (drags.current.has(ev.pointerId) || (ev.button !== undefined && ev.button > 1)) return;
        if (drags.current.size >= 4) return;
        const p = aMundo(ev), tol = tolMM(ev);
        const { inst: I, compas: C } = estado.current;
        try { svgRef.current.setPointerCapture(ev.pointerId); } catch { /* */ }
        const id = ev.pointerId;
        if (ev.button === 1) { iniciar(ev, { tipo: 'pan', v0: estado.current.vista, ult: p }); return; }

        // Compás
        if (C.vis && herr !== 'goma') {
            const cp = partesCompas(C);
            const yaEnCompas = otros(id).some((d) => ['girar', 'abrir', 'pinchar'].includes(d.tipo));
            if (dist(p, cp.cab) < Math.max(5.5, tol) && !otros(id).some((d) => d.tipo === 'girar')) { iniciar(ev, { tipo: 'girar', prevA: angulo(sub(p, cp.P)), th0: C.th, barrido: 0, ult: p }); setCompasModo('girar'); return; }
            if (dist(p, cp.L) < Math.max(3, tol) && !otros(id).some((d) => d.tipo === 'abrir' || d.tipo === 'girar')) { iniciar(ev, { tipo: 'abrir', ult: p }); setCompasModo('abrir'); return; }
            const piernas = Math.max(2.4, tol * 0.5);
            if (dist(p, cp.P) < Math.max(3, tol) || distSeg(p, cp.bis, cp.P).d < piernas || distSeg(p, cp.bis, cp.L).d < piernas || dist(p, cp.bis) < 4) {
                // con otro dedo ya en el compás, este solo lo sujeta
                iniciar(ev, yaEnCompas ? { tipo: 'nada', ult: p } : { tipo: 'pinchar', off: sub(p, cp.P), ult: p }); if (!yaEnCompas) setCompasModo('pinchar'); return;
            }
        }
        // Instrumentos (de arriba abajo)
        for (const k of [...orden].reverse()) {
            const it = I[k]; if (!it.vis) continue;
            const pm = pomo(k, it);
            const vs = vertices(k, it), dentroDe = dentro(p, vs);
            const enPomo = dist(p, pm) < Math.max(5.5, tol);
            let mejor = null;
            if (herr === 'lapiz' && !enPomo) {
                for (const e of bordes(k, it)) {
                    if (k === 'regla' && (e.i === 1 || e.i === 3)) continue;
                    const ds = distSeg(p, e.a, e.b);
                    const lim = dentroDe ? Math.min(2.6, tol * 0.6) : tol;
                    if (ds.d < lim && ds.tl > -2 && ds.tl < ds.l + 2 && (!mejor || ds.d < mejor.ds.d)) mejor = { e, ds };
                }
            }
            if (!mejor && (enPomo || (dentroDe && (herr === 'lapiz' || herr === 'mover')))) {
                // ¿Otro dedo ya está con este instrumento?
                const otro = otros(id).find((d) => d.k === k);
                if (otro) {
                    if (otro.tipo === 'trazar' || it.fijo) { iniciar(ev, { tipo: 'nada', ult: p }); return; } // lo sujeta mientras el otro dedo traza
                    if (otro.tipo === 'mover' || otro.tipo === 'rotar' || otro.tipo === 'nada') {
                        const g = { tipo: 'gesto', k, ids: [otro.id, id], q: { [otro.id]: otro.ult, [id]: p }, pts: { [otro.id]: otro.ult, [id]: p }, pose0: estado.current.inst[k], ult: p };
                        drags.current.set(otro.id, { ...g, id: otro.id, cli: otro.cli });
                        iniciar(ev, g);
                        ponContacto(k, null); setSel(k); alFrente(k);
                        return;
                    }
                }
            }
            if (enPomo) {
                if (it.fijo) { avisar(`📌 ${FORMAS[k].nombre} está fijada. Suéltala para girarla.`); return; }
                const piv = it.piv && pivoteValido(k, it) ? it.piv : null;
                const c = piv || pm;
                alFrente(k); setSel(k);
                iniciar(ev, { tipo: 'rotar', k, c, piv, prevA: angulo(sub(p, c)), acc: 0, pose0: it, ult: p });
                return;
            }
            {
                if (mejor) {
                    // el dedo que sujetaba este instrumento ya no lo puede mover mientras se traza
                    otros(id).forEach((o) => { if (o.k === k && (o.tipo === 'mover' || o.tipo === 'rotar')) { o.tipo = 'nada'; ponContacto(k, null); } });
                    const t0 = snapT(mejor.e, mejor.ds.t, tol);
                    iniciar(ev, { tipo: 'trazar', k, a: mejor.e.a, b: mejor.e.b, t0, t1: t0, ult: p });
                    const u = norm(sub(mejor.e.b, mejor.e.a));
                    ponPrev(id, { t: 's', a: add(mejor.e.a, mul(u, t0)), b: add(mejor.e.a, mul(u, t0)) });
                    return;
                }
            }
            if (dentroDe && (herr === 'lapiz' || herr === 'mover')) {
                if (it.fijo) { iniciar(ev, { tipo: 'nada', k, ult: p }); setSel(k); if (!esTactil(ev)) avisar(`📌 ${FORMAS[k].nombre} está fijada (pulsa 📌 para soltarla).`); return; }
                alFrente(k); setSel(k);
                iniciar(ev, { tipo: 'mover', k, ptr0: p, pose0: it, contacto: null, ult: p });
                return;
            }
        }
        // Papel: un segundo dedo sobre el papel → pellizco (zoom + desplazar)
        const compa = otros(id).find((d) => d.tipo === 'pan' || d.tipo === 'punto' || d.tipo === 'nada' && d.k == null || (d.tipo === 'mano' && d.pts.length < 12));
        if (compa && esTactil(ev)) {
            const rect = svgRef.current.getBoundingClientRect(), v0 = estado.current.vista;
            const c1 = compa.cli, c2 = { x: ev.clientX, y: ev.clientY };
            const cm = mid(c1, c2);
            const g = {
                tipo: 'pinch', ids: [compa.id, id], cl: { [compa.id]: c1, [id]: c2 }, d0: Math.max(10, dist(c1, c2)), v0,
                wm0: { x: v0.x + ((cm.x - rect.left) * v0.w) / rect.width, y: v0.y + ((cm.y - rect.top) * v0.h) / rect.height }, ult: p,
            };
            ponPrev(compa.id, null);
            drags.current.set(compa.id, { ...g, id: compa.id, cli: c1 });
            iniciar(ev, g);
            return;
        }
        if (herr === 'lapiz') { iniciar(ev, { tipo: 'mano', pts: [p], ult: p }); ponPrev(id, { t: 'mano', pts: [p] }); }
        else if (herr === 'mover') iniciar(ev, { tipo: 'pan', v0: estado.current.vista, ult: p });
        else if (herr === 'punto') { iniciar(ev, { tipo: 'punto', p, ult: p }); setMarcaIman(snapPunto(p, tol)); }
        else if (herr === 'goma') { iniciar(ev, { tipo: 'goma', ult: p }); borrarCerca(p, tol); }
    };

    const pivoteValido = (k, it) => {
        const e = bordes(k, it)[it.piv.borde]; if (!e) return false;
        return Math.abs(dot(sub(it.piv, e.a), perp(norm(sub(e.b, e.a))))) < 0.05;
    };

    const snapT = (e, t, tol) => {
        if (!imanOn) return t;
        const u = norm(sub(e.b, e.a)), n = perp(u), l = dist(e.a, e.b);
        let mejor = t, md = tol;
        for (const q of notables) {
            if (Math.abs(dot(sub(q, e.a), n)) > tol * 0.8) continue;
            const tq = dot(sub(q, e.a), u);
            if (tq < -0.5 || tq > l + 0.5) continue;
            if (Math.abs(tq - t) < md) { md = Math.abs(tq - t); mejor = Math.max(0, Math.min(l, tq)); }
        }
        return mejor;
    };

    const onMove = (ev) => {
        const d = drags.current.get(ev.pointerId); if (!d) return;
        const p = aMundo(ev), tol = tolMM(ev);
        d.cli = { x: ev.clientX, y: ev.clientY };
        d.ult = p;
        const { inst: I, compas: C } = estado.current;
        if (d.tipo === 'nada') return;
        // Zona muerta: un dedo apoyado (sujetando) no mueve nada hasta que se desplaza de verdad
        if (!d.activo && ['mover', 'rotar', 'pinchar', 'abrir'].includes(d.tipo)) {
            if (Math.hypot(ev.clientX - d.c0.x, ev.clientY - d.c0.y) < ZONA_MUERTA(ev)) return;
            d.activo = true;
        }
        if (d.tipo === 'pinch') {
            d.cl[ev.pointerId] = d.cli;
            const [a, b] = d.ids.map((i) => d.cl[i]);
            const rect = svgRef.current.getBoundingClientRect();
            const w = Math.min(900, Math.max(40, (d.v0.w * d.d0) / Math.max(10, dist(a, b)))), h = (d.v0.h * w) / d.v0.w;
            const cm = mid(a, b);
            setVista({ x: d.wm0.x - ((cm.x - rect.left) * w) / rect.width, y: d.wm0.y - ((cm.y - rect.top) * h) / rect.height, w, h });
            return;
        }
        if (d.tipo === 'gesto') {
            d.pts[ev.pointerId] = p;
            const [i1, i2] = d.ids;
            const Q1 = d.q[i1], Q2 = d.q[i2], P1 = d.pts[i1], P2 = d.pts[i2];
            const m = mid(P1, P2);
            let pose = girarPose(moverPose(d.pose0, sub(m, mid(Q1, Q2))), m, envolver(angulo(sub(P2, P1)) - angulo(sub(Q2, Q1))));
            if (imanOn) { const s = Math.round(pose.ang / (Math.PI / 12)) * (Math.PI / 12); if (Math.abs(pose.ang - s) < (1.5 * Math.PI) / 180) pose = girarPose(pose, m, s - pose.ang); }
            d.poseAct = d.poseAct || d.pose0;
            const obsG = obstaculos(d.k, d);
            if (obsG.length && choqueMax(d.k, pose, obsG)) return; // choca: se queda donde estaba
            d.poseAct = pose;
            ponInst(d.k, { x: pose.x, y: pose.y, ang: pose.ang, piv: null });
            return;
        }
        if (d.tipo === 'pan') {
            const k = estado.current.vista.w / (svgRef.current.getBoundingClientRect().width || 1);
            setVista({ ...d.v0, x: d.v0.x - (ev.clientX - d.c0.x) * k, y: d.v0.y - (ev.clientY - d.c0.y) * k });
            return;
        }
        if (d.tipo === 'trazar') {
            const ds = distSeg(p, d.a, d.b);
            d.t1 = snapT(d, ds.t, tol);
            const u = norm(sub(d.b, d.a));
            ponPrev(ev.pointerId, { t: 's', a: add(d.a, mul(u, d.t0)), b: add(d.a, mul(u, d.t1)) });
            return;
        }
        if (d.tipo === 'mano') {
            const ult = d.pts[d.pts.length - 1];
            if (dist(ult, p) > 0.7) { d.pts.push(p); ponPrev(ev.pointerId, { t: 'mano', pts: [...d.pts] }); }
            return;
        }
        if (d.tipo === 'punto') { setMarcaIman(snapPunto(p, tol)); d.p = p; return; }
        if (d.tipo === 'goma') { borrarCerca(p, tol); return; }
        if (d.tipo === 'pinchar') {
            let P = sub(p, d.off);
            const q = snapPunto(P, tol); if (q) P = q;
            setMarcaIman(q);
            setCompas((c) => ({ ...c, x: P.x, y: P.y }));
            return;
        }
        if (d.tipo === 'abrir') {
            let L = p;
            const q = snapPunto(L, tol, C); if (q) L = q;
            setMarcaIman(q);
            const r = Math.max(COMPAS.rMin, Math.min(COMPAS.rMax, dist(L, C)));
            if (dist(L, C) > COMPAS.rMax) avisar('El compás no se abre más.');
            setCompas((c) => ({ ...c, r, th: angulo(sub(L, c)) }));
            return;
        }
        if (d.tipo === 'girar') {
            const a = angulo(sub(p, C));
            d.barrido += envolver(a - d.prevA); d.prevA = a;
            const da = Math.max(-TAU, Math.min(TAU, d.barrido));
            setCompas((c) => ({ ...c, th: d.th0 + d.barrido }));
            ponPrev(ev.pointerId, { t: 'arc', c: { x: C.x, y: C.y }, r: C.r, a0: d.th0, da });
            return;
        }
        if (d.tipo === 'rotar') {
            const a = angulo(sub(p, d.c));
            d.acc += envolver(a - d.prevA); d.prevA = a;
            let pose = girarPose(d.pose0, d.c, d.acc);
            if (imanOn) {
                if (d.piv) { const df = imanGiro(d.k, pose, d.piv, notables, tol); if (df) pose = girarPose(pose, d.piv, df); }
                else { const m = Math.round(pose.ang / (Math.PI / 12)) * (Math.PI / 12); if (Math.abs(pose.ang - m) < (1.2 * Math.PI) / 180) pose = girarPose(pose, d.c, m - pose.ang); }
            }
            d.poseAct = d.poseAct || d.pose0;
            const obsR = obstaculos(d.k, d);
            if (obsR.length && choqueMax(d.k, pose, obsR)) return; // al girar choca con la pieza fijada
            d.poseAct = pose;
            ponInst(d.k, { x: pose.x, y: pose.y, ang: pose.ang });
            ponContacto(d.k, null);
            return;
        }
        if (d.tipo === 'mover') {
            const k = d.k;
            // punto de la pieza por el que se ha cogido (coordenadas locales)
            if (!d.gL) { d.poseAct = d.poseAct || d.pose0; d.gL = aLocal(d.poseAct, d.ptr0); }
            let pose = null, piv = null;
            if (d.contacto) {
                const c = d.contacto, dd = sub(p, c.ptr0);
                // Contra una pieza fijada no se puede empujar hacia dentro: solo se separa tirando hacia fuera
                const salida = dot(dd, c.n);
                c.minSal = Math.min(c.minSal ?? 0, salida); // lo que se haya empujado hacia dentro no cuenta
                if (c.fijo ? salida - c.minSal > Math.max(12, tol * 3.5) : Math.abs(salida) > Math.max(4, tol * 2.4)) {
                    // se separa: sigue libre desde donde estaba el contacto (ya alejada del borde)
                    d.poseAct = c.fijo ? moverPose(c.pose0, mul(c.u, dot(dd, c.u))) : moverPose(c.pose0, dd); // sale desde donde estaba pegada
                    d.gL = aLocal(d.poseAct, p);
                    d.contacto = null; d.sinApoyo = true; ponContacto(k, null);
                } else {
                    pose = moverPose(c.pose0, mul(c.u, dot(dd, c.u)));
                    if (imanOn) {
                        let mejor = null;
                        for (const e of bordes(k, pose)) {
                            if (e.i === c.borde || (k === 'regla' && (e.i === 1 || e.i === 3))) continue;
                            const ue = norm(sub(e.b, e.a)), ne = perp(ue), le = dist(e.a, e.b), kk = dot(c.u, ne);
                            if (Math.abs(kk) < 0.25) continue;
                            for (const q of notables) {
                                const t = dot(sub(q, e.a), ue); if (t < 2 || t > le - 2) continue;
                                const dq = dot(sub(q, e.a), ne);
                                if (Math.abs(dq) < tol && (!mejor || Math.abs(dq) < Math.abs(mejor.dq))) mejor = { dq, kk, q, i: e.i };
                            }
                        }
                        if (mejor) { pose = moverPose(pose, mul(c.u, mejor.dq / mejor.kk)); piv = { x: mejor.q.x, y: mejor.q.y, borde: mejor.i }; }
                    }
                    d.poseAct = pose; d.gL = aLocal(pose, p);
                }
            }
            if (!pose) {
                // sigue al puntero sin atravesar las piezas fijadas (choca, gira y desliza)
                pose = moverConObstaculos(k, d.poseAct, d.gL, p, obstaculos(k, d));
                d.poseAct = pose;
                const ap = d.sinApoyo ? null : buscarApoyo(k, pose, otrosVisibles(k), Math.max(2.2, tol * 0.9));
                if (d.sinApoyo && !buscarApoyo(k, pose, otrosVisibles(k), Math.max(2.2, tol * 0.9))) d.sinApoyo = false;
                if (ap) {
                    pose = ap.pose; d.poseAct = pose;
                    d.contacto = { u: ap.u, n: ap.n, pose0: ap.pose, ptr0: p, borde: ap.bordeA, fijo: ap.fijo };
                    if (ap.fijo && !estado.current.avisoDesliza) { estado.current.avisoDesliza = true; avisar(`🤝 Apoyada en ${{ escuadra: 'la escuadra', cartabon: 'el cartabón', regla: 'la regla' }[ap.oKey]}: ahora se desliza pegada a ese borde. Tira hacia fuera para separarla.`); }
                    ponContacto(k, ap.bordeA);
                } else if (imanOn) {
                    const m = imanBordePunto(k, pose, notables, tol * 0.8);
                    if (m) { pose = moverPose(pose, mul(m.n, m.d)); piv = { x: m.q.x, y: m.q.y, borde: m.i }; }
                }
            }
            ponInst(k, { x: pose.x, y: pose.y, ang: pose.ang, piv });
        }
    };

    const onUp = (ev) => {
        const id = ev.pointerId;
        const d = drags.current.get(id); if (!d) return;
        drags.current.delete(id);
        ponPrev(id, null);
        // Fin de un gesto de dos dedos: el dedo que queda sigue moviendo (o deja de hacer zoom)
        if (d.tipo === 'gesto' || d.tipo === 'pinch') {
            const otroId = d.ids.find((i) => i !== id);
            const o = drags.current.get(otroId);
            if (o) {
                if (d.tipo === 'gesto') drags.current.set(otroId, { id: otroId, tipo: 'mover', k: d.k, ptr0: o.ult, pose0: estado.current.inst[d.k], contacto: null, sinApoyo: true, activo: true, c0: o.cli, cli: o.cli, ult: o.ult });
                else drags.current.set(otroId, { id: otroId, tipo: 'nada', c0: o.cli, cli: o.cli, ult: o.ult });
            }
            return;
        }
        const { compas: C } = estado.current;
        const ts = estado.current.trazos;
        if (d.tipo === 'trazar') {
            const u = norm(sub(d.b, d.a));
            if (Math.abs(d.t1 - d.t0) > 1) confirmar([...ts, { id: nuevoId(), t: 's', a: add(d.a, mul(u, d.t0)), b: add(d.a, mul(u, d.t1)) }]);
        } else if (d.tipo === 'mano') {
            if (d.pts.length > 3 && ev.type !== 'pointercancel') {
                confirmar([...ts, { id: nuevoId(), t: 'mano', pts: d.pts }]);
                if (!estado.current.avisoMano) { estado.current.avisoMano = true; avisar('Eso es a mano alzada. Para una recta, pon el lápiz pegado al borde de un instrumento.'); }
            }
        } else if (d.tipo === 'girar') {
            if (Math.abs(d.barrido) > 0.02) confirmar([...ts, { id: nuevoId(), t: 'arc', c: { x: C.x, y: C.y }, r: C.r, a0: d.th0, da: Math.max(-TAU, Math.min(TAU, d.barrido)) }]);
        } else if (d.tipo === 'punto') {
            if (ev.type !== 'pointercancel') {
                const q = snapPunto(d.p, tolMM(ev)) || d.p;
                if (!ts.some((e) => e.t === 'p' && dist(e, q) < 0.3)) confirmar([...ts, { id: nuevoId(), t: 'p', x: q.x, y: q.y }]);
            }
        } else if (d.tipo === 'mover') {
            ponContacto(d.k, null);
        }
        if (!drags.current.size) { setMarcaIman(null); setCompasModo(null); }
    };

    const onWheel = (ev) => {
        const p = aMundo(ev);
        const { inst: I } = estado.current;
        for (const k of [...orden].reverse()) {
            const it = I[k]; if (!it.vis || !dentro(p, vertices(k, it))) continue;
            if (it.fijo) return;
            const piv = it.piv && pivoteValido(k, it) ? it.piv : null;
            const c = piv || pomo(k, it);
            const g = (Math.sign(ev.deltaY) * (ev.shiftKey ? 0.2 : 1) * Math.PI) / 180;
            const pose = girarPose(it, c, g);
            ponInst(k, { x: pose.x, y: pose.y, ang: pose.ang });
            return;
        }
        zoom(ev.deltaY > 0 ? 1.12 : 1 / 1.12, p);
    };
    // La rueda no debe desplazar la página
    useEffect(() => {
        const el = svgRef.current; if (!el) return;
        const f = (e) => e.preventDefault();
        el.addEventListener('wheel', f, { passive: false });
        return () => el.removeEventListener('wheel', f);
    }, []);

    // ── Acciones sobre el instrumento seleccionado ───────────────────────────
    const it = inst[sel];
    const girarSel = (grad) => {
        if (!it?.vis || it.fijo) return;
        const piv = it.piv && pivoteValido(sel, it) ? it.piv : null;
        const pose = girarPose(it, piv || pomo(sel, it), (grad * Math.PI) / 180);
        ponInst(sel, { x: pose.x, y: pose.y, ang: pose.ang });
    };
    // Apoyada en otra pieza: se voltea o se cambia de borde SIN separarla (como el cartabón de verdad)
    const contactoSel = it?.vis && !it.fijo ? contactoActual(sel, it, otrosVisibles(sel)) : null;
    const voltearSel = () => {
        if (!it?.vis || it.fijo) return;
        if (contactoSel) {
            const p = voltearApoyada(it, contactoSel);
            ponInst(sel, { x: p.x, y: p.y, ang: p.ang, flip: p.flip, piv: null });
            ponContacto(sel, contactoSel.bordeA);
            return;
        }
        // Voltear alrededor del eje del primer borde, manteniendo el pomo en su sitio aproximado
        const c0 = pomo(sel, it);
        const n = { ...it, flip: !it.flip };
        const c1 = pomo(sel, n);
        ponInst(sel, { flip: !it.flip, x: it.x + (c0.x - c1.x), y: it.y + (c0.y - c1.y), piv: null });
    };
    const otroBordeSel = () => {
        if (!contactoSel) return;
        const nb = FORMAS[sel].vert.length;
        const borde = (contactoSel.bordeA + 1) % nb;
        const p = cambiarBordeApoyado(sel, it, contactoSel, borde);
        ponInst(sel, { x: p.x, y: p.y, ang: p.ang, piv: null });
        ponContacto(sel, borde);
    };
    const toggleVis = (k) => {
        if (k === 'compas') { setCompas((c) => ({ ...c, vis: !c.vis })); return; }
        const cur = inst[k];
        if (!cur.vis) {
            // aparecer cerca del centro de la vista si estaba fuera
            const c = { x: vista.x + vista.w / 2, y: vista.y + vista.h / 2 };
            const pm = pomo(k, cur);
            const fuera = pm.x < vista.x || pm.x > vista.x + vista.w || pm.y < vista.y || pm.y > vista.y + vista.h;
            ponInst(k, fuera ? { vis: true, ...moverPose(cur, sub(c, pm)) } : { vis: true });
            alFrente(k); setSel(k);
        } else ponInst(k, { vis: false, fijo: false });
    };

    const herramientas = [['lapiz', '✏️', 'Lápiz'], ['punto', '📍', 'Punto'], ['goma', '🧽', 'Goma'], ['mover', '✋', 'Mover']];
    const cursor = herr === 'mover' ? 'grab' : herr === 'goma' ? 'cell' : 'crosshair';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: alto, minHeight: 0, background: '#e2e8f0' }}>
            <style>{CSS_DIBUJO + `
                .dt-cuerpo { display: flex; flex: 1; min-height: 0; }
                .dt-panel { width: 330px; flex-shrink: 0; overflow-y: auto; background: white; border-left: 1px solid #cbd5e1; }
                @media (pointer: coarse) { .dt-btn { padding: 11px 14px !important; font-size: 0.95rem !important; } }
                @media (max-width: 820px) { .dt-cuerpo { flex-direction: column; } .dt-panel { width: auto; max-height: 38vh; border-left: none; border-top: 1px solid #cbd5e1; } }
            `}</style>
            {/* Barra */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '7px 9px', background: '#f8fafc', borderBottom: '1px solid #cbd5e1', alignItems: 'center' }}>
                {barraExtra}
                <div style={{ display: 'flex', gap: 4 }}>
                    {herramientas.map(([id, e, t]) => <button key={id} onClick={() => setHerr(id)} className="dt-btn" style={btn(herr === id, '#1e40af')} title={t}>{e} <span className="dt-txt">{t}</span></button>)}
                </div>
                <span style={{ width: 1, height: 26, background: '#cbd5e1' }} />
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {KEYS.map((k) => <button key={k} onClick={() => toggleVis(k)} className="dt-btn" style={btn(inst[k].vis, FORMAS[k].color)} title={`Mostrar u ocultar ${FORMAS[k].nombre}`}>{FORMAS[k].emoji} {FORMAS[k].nombre}</button>)}
                    <button onClick={() => toggleVis('compas')} className="dt-btn" style={btn(compas.vis, '#7c3aed')}>🧭 Compás</button>
                </div>
                <span style={{ width: 1, height: 26, background: '#cbd5e1' }} />
                <button onClick={deshacer} className="dt-btn" style={btn(false)} title="Deshacer">↶</button>
                <button onClick={borrarTodo} className="dt-btn" style={btn(false, '#b91c1c')} title="Borrar mis trazos">🗑️</button>
                <button onClick={() => setImanOn((x) => !x)} className="dt-btn" style={btn(imanOn, '#0f766e')} title="Imán: pegar a puntos y cruces">🧲</button>
                <button onClick={() => zoom(1 / 1.25)} className="dt-btn" style={btn(false)} title="Acercar">＋</button>
                <button onClick={() => zoom(1.25)} className="dt-btn" style={btn(false)} title="Alejar">－</button>
                <button onClick={ajustarVista} className="dt-btn" style={btn(false)} title="Ver todo el papel">⤢</button>
                <button onClick={() => setAyuda(true)} className="dt-btn" style={btn(false, '#1e40af')}>❓</button>
            </div>
            {/* Instrumento seleccionado */}
            {it?.vis && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '5px 9px', background: 'white', borderBottom: '1px solid #e2e8f0', alignItems: 'center', fontSize: '0.8rem' }}>
                    <b style={{ color: FORMAS[sel].color }}>{FORMAS[sel].emoji} {FORMAS[sel].nombre}:</b>
                    <button onClick={() => ponInst(sel, { fijo: !it.fijo })} className="dt-btn" style={btn(it.fijo, '#b45309')}>📌 {it.fijo ? 'Fijada' : 'Fijar'}</button>
                    <button onClick={voltearSel} className="dt-btn" style={btn(false)} title={contactoSel ? 'Darle la vuelta sin separarla de la pieza en la que se apoya' : 'Darle la vuelta'}>⇋ Voltear</button>
                    {contactoSel && <button onClick={otroBordeSel} className="dt-btn" style={btn(false, '#15803d')} title="Apoyar otro lado en la misma pieza">🔁 Apoyar otro lado ({FORMAS[sel].bordes[(contactoSel.bordeA + 1) % FORMAS[sel].vert.length]})</button>}
                    <button onClick={() => girarSel(-15)} className="dt-btn" style={btn(false)}>↺ 15°</button>
                    <button onClick={() => girarSel(-1)} className="dt-btn" style={btn(false)}>↺ 1°</button>
                    <button onClick={() => girarSel(1)} className="dt-btn" style={btn(false)}>↻ 1°</button>
                    <button onClick={() => girarSel(15)} className="dt-btn" style={btn(false)}>↻ 15°</button>
                    {KEYS.filter((k) => k !== sel && inst[k].vis).map((k) => <button key={k} onClick={() => { setSel(k); alFrente(k); }} className="dt-btn" style={{ ...btn(false, FORMAS[k].color), padding: '5px 8px' }}>→ {FORMAS[k].nombre}</button>)}
                </div>
            )}
            <div className="dt-cuerpo">
                <div ref={cajaRef} style={{ flex: 1, position: 'relative', minHeight: 260, minWidth: 0 }}>
                    <svg ref={svgRef} viewBox={`${vista.x} ${vista.y} ${vista.w} ${vista.h}`} preserveAspectRatio="xMidYMid meet"
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor, userSelect: 'none', display: 'block' }}
                        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel} onContextMenu={(e) => e.preventDefault()}>
                        <defs>
                            <filter id="dtSombra" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.25" /></filter>
                        </defs>
                        <rect x={0} y={0} width={PAPEL.w} height={PAPEL.h} fill="#fffef8" filter="url(#dtSombra)" />
                        <rect x={8} y={8} width={PAPEL.w - 16} height={PAPEL.h - 16} fill="none" stroke="#cbd5e1" strokeWidth={0.3} />
                        {datos.map((e, i) => <Elemento key={`d${i}`} e={e} estilo="dato" />)}
                        {solucion && solucion.map((e, i) => <Elemento key={`s${i}`} e={e} estilo="sol" />)}
                        {trazos.map((e) => <Elemento key={e.id} e={e} estilo="alumno" />)}
                        {Object.entries(prevs).map(([i, e]) => <Elemento key={`pv${i}`} e={e} estilo="alumno" />)}
                        {orden.map((k) => inst[k].vis && <Instrumento key={k} kind={k} pose={inst[k]} fijo={inst[k].fijo} sel={sel === k} contacto={contactos[k] ?? -1} />)}
                        {KEYS.map((k) => inst[k].vis && inst[k].piv && <circle key={`pv${k}`} cx={inst[k].piv.x} cy={inst[k].piv.y} r={1.6} fill="none" stroke="#dc2626" strokeWidth={0.5} />)}
                        {compas.vis && <Compas c={compas} abriendo={compasModo === 'abrir' || compasModo === 'pinchar'} activo={!!compasModo} />}
                        {marcaIman && <circle cx={marcaIman.x} cy={marcaIman.y} r={2.2} fill="none" stroke="#0f766e" strokeWidth={0.5} />}
                    </svg>
                    {aviso && <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', background: 'rgba(15,23,42,0.88)', color: 'white', padding: '8px 14px', borderRadius: 12, fontWeight: 700, fontSize: '0.86rem', maxWidth: '90%', textAlign: 'center', pointerEvents: 'none' }}>{aviso}</div>}
                </div>
                {panel && <div className="dt-panel">{panel}</div>}
            </div>
            {ayuda && (
                <div onClick={() => setAyuda(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 10060, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: 18, padding: 20, maxWidth: 560, width: '100%', maxHeight: '86vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#1e3a8a' }}>❓ Cómo se usa el tablero</h3>
                            <button onClick={() => setAyuda(false)} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}>✕</button>
                        </div>
                        {AYUDA.map(([t, d]) => <div key={t} style={{ marginTop: 12 }}><b>{t}</b><div style={{ color: '#475569', fontSize: '0.92rem', marginTop: 2 }}>{d}</div></div>)}
                    </div>
                </div>
            )}
        </div>
    );
});

export default Tablero;
