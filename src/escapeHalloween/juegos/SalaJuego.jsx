import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ConectaPuntos, ConectaLibre, LEVELS } from '../../Retos';
import { SimuladorRelojes, SimuladorJarras, ESTILO_ANIM } from '../../pizarrasVerticales/SimuladoresProblema';
import { EnigmaPizarra, generarEnigma } from '../../EnigmicLogic';
import { juegoDe, cfgJuego, acertijoDeSala, RETOS_RELOJES, RETOS_JARRAS } from './catalogo';
import { PALABRAS_REVUELTAS } from './acertijos';
import { normalizar, barajar, rInt } from '../bancoEscape';
import { tr, idiomaEscape } from '../i18n';
import { temaEscape } from '../tema';

/**
 *  Sala de juego del escape room (modo pizarra): la clase resuelve un juego de la web en la pizarra digital.
 *  onResuelto() abre la puerta; onFallo() (intento fallido) lo usa la pizarra para restar tiempo.
 *  Los juegos que vienen de otras apps (unir puntos, relojes, jarras, Enigmic) se reutilizan tal cual.
 */
export default function SalaJuego({ prueba, onResuelto, onFallo }) {
    const juego = juegoDe(prueba);
    const cfg = cfgJuego(prueba);
    const hecho = useRef(false);
    // cada sala avisa una sola vez (algunos juegos repiten el aviso al volver a comprobar)
    const resuelto = () => { if (hecho.current) return; hecho.current = true; setTimeout(() => onResuelto?.(), 1400); };
    const props = { cfg, prueba, onResuelto: resuelto, onFallo: () => onFallo?.() };
    switch (juego.id) {
        case 'CONECTA': return <JuegoConecta {...props} />;
        case 'RELOJES': return <JuegoSimulador tipo="relojes" {...props} />;
        case 'JARRAS': return <JuegoSimulador tipo="jarras" {...props} />;
        case 'MATHLE': return <JuegoMathle {...props} />;
        case 'VANILA': return <JuegoLetras {...props} />;
        case 'ENIGMIC': return <JuegoEnigmic {...props} />;
        default: return <JuegoAcertijo {...props} />;
    }
}

const caja = { background: 'rgba(255,255,255,.06)', borderRadius: 16, padding: 14, border: '2px solid rgba(255,255,255,.12)' };

// ── Une los puntos (Retos) ───────────────────────────────────────────
function JuegoConecta({ cfg, onResuelto }) {
    const nivel = LEVELS.find(l => l.id === Number(cfg.nivel)) || LEVELS[0];
    const [clave, setClave] = useState(0);
    const Comp = nivel.type === 'free' ? ConectaLibre : ConectaPuntos;
    return (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 'min(520px, 62vh)' }}>
                <Comp key={clave} levelData={nivel} onWin={() => { }} onVolver={() => setClave(k => k + 1)} isLastLevel onComplete={onResuelto} />
            </div>
        </div>
    );
}

// ── Relojes de arena y jarras (Pizarras verticales) ─────────────────
function JuegoSimulador({ tipo, cfg, onResuelto }) {
    const reto = (tipo === 'relojes' ? RETOS_RELOJES : RETOS_JARRAS)[cfg.reto] || (tipo === 'relojes' ? RETOS_RELOJES.A : RETOS_JARRAS.A);
    return (
        <div style={{ ...caja, background: 'rgba(15,23,42,.85)' }}>
            <style>{ESTILO_ANIM}</style>
            {tipo === 'relojes'
                ? <SimuladorRelojes oscuro fijo config={reto} onLogrado={onResuelto} />
                : <SimuladorJarras oscuro fijo config={{ ...reto, nombre: 'Jarra' }} onLogrado={onResuelto} />}
        </div>
    );
}

// ── Enigmic ──────────────────────────────────────────────────────────
const CATS_ENIGMA = ['ANIMALES', 'COMIDAS', 'COLORES', 'PAISES', 'OBJETOS', 'PROFESIONES', 'VERBOS'];
function JuegoEnigmic({ cfg, onResuelto }) {
    const enigma = useMemo(() => generarEnigma({ N: Number(cfg.N) || 3, catIds: barajar(CATS_ENIGMA).slice(0, 3), nivel: cfg.nivel || 'FACIL' }), [cfg.N, cfg.nivel]);
    return <EnigmaPizarra enigma={enigma} lang={idiomaEscape()} size="1.25rem" onResuelto={onResuelto} />;
}

// ── MathLe: la caja fuerte de los números ───────────────────────────
const SIMBOLO = { SUMA: '+', RESTA: '−', MULTI: '×' };
const calcular = (a, b, o) => (o === 'RESTA' ? a - b : o === 'MULTI' ? a * b : a + b);
function nuevaCaja(operacion, cifras) {
    const lo = cifras === 1 ? 1 : 10, hi = cifras === 1 ? 9 : 99;
    let a = rInt(lo, hi), b = rInt(lo, hi);
    if (operacion === 'MULTI') { a = rInt(lo === 1 ? 2 : 11, hi); b = rInt(2, 9); }
    if (operacion === 'RESTA') { if (a === b) a = Math.min(hi, a + rInt(1, 5)); if (a < b) [a, b] = [b, a]; }
    return { a, b, la: String(a).length, lb: String(b).length, objetivo: calcular(a, b, operacion) };
}
function colores(intento, solucion) {
    const res = Array(intento.length).fill('gris');
    const quedan = {};
    [...solucion].forEach((d, i) => { if (intento[i] === d) res[i] = 'verde'; else quedan[d] = (quedan[d] || 0) + 1; });
    [...intento].forEach((d, i) => { if (res[i] !== 'verde' && quedan[d]) { res[i] = 'amarillo'; quedan[d]--; } });
    return res;
}
const FONDO_CELDA = { verde: '#16a34a', amarillo: '#ca8a04', gris: '#334155' };
function JuegoMathle({ cfg, onResuelto, onFallo }) {
    const operacion = cfg.operacion || 'SUMA', cifras = Number(cfg.cifras) || 2;
    const [cajaFuerte, setCaja] = useState(() => nuevaCaja(operacion, cifras));
    const [intentos, setIntentos] = useState([]);
    const [actual, setActual] = useState('');
    const [aviso, setAviso] = useState('');
    const largo = cajaFuerte.la + cajaFuerte.lb;
    const solucion = `${cajaFuerte.a}${cajaFuerte.b}`;
    const ganado = intentos.some(i => i === solucion);
    const perdido = !ganado && intentos.length >= 6;

    const pulsar = (d) => { if (ganado || perdido) return; setAviso(''); setActual(t => (t.length < largo ? t + d : t)); };
    const borrar = () => setActual(t => t.slice(0, -1));
    const enviar = () => {
        if (actual.length < largo || ganado || perdido) return;
        const a = actual.slice(0, cajaFuerte.la), b = actual.slice(cajaFuerte.la);
        if ((a.length > 1 && a[0] === '0') || (b.length > 1 && b[0] === '0')) { setAviso(tr('Los números no pueden empezar por 0.')); return; }
        if (calcular(Number(a), Number(b), operacion) !== cajaFuerte.objetivo) { setAviso(tr('{0} {1} {2} no da {3}.', [a, SIMBOLO[operacion], b, cajaFuerte.objetivo])); return; }
        const lista = [...intentos, actual];
        setIntentos(lista); setActual('');
        if (actual === solucion) onResuelto();
        else onFallo();
    };
    useEffect(() => {
        const k = (e) => { if (/^\d$/.test(e.key)) pulsar(e.key); else if (e.key === 'Backspace') borrar(); else if (e.key === 'Enter') enviar(); };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    });
    const otra = () => { setCaja(nuevaCaja(operacion, cifras)); setIntentos([]); setActual(''); setAviso(''); };

    const celda = (d, c, i) => (
        <div key={i} style={{ width: 'clamp(40px,5.5vw,62px)', height: 'clamp(46px,6.2vw,70px)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 'clamp(1.4rem,2.6vw,2.2rem)', background: c ? FONDO_CELDA[c] : 'rgba(0,0,0,.35)', border: '2px solid rgba(255,255,255,.25)', color: '#fff' }}>{d}</div>
    );
    const fila = (txt, cols, k) => {
        const ds = txt.padEnd(largo, ' ').split('');
        return (
            <div key={k} style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center' }}>
                {ds.slice(0, cajaFuerte.la).map((d, i) => celda(d.trim(), cols?.[i], i))}
                <span style={{ fontSize: '2rem', fontWeight: 900, width: 34, textAlign: 'center' }}>{SIMBOLO[operacion]}</span>
                {ds.slice(cajaFuerte.la).map((d, i) => celda(d.trim(), cols?.[cajaFuerte.la + i], cajaFuerte.la + i))}
                <span style={{ fontSize: '2rem', fontWeight: 900, width: 34, textAlign: 'center' }}>=</span>
                <span style={{ fontSize: 'clamp(1.6rem,3vw,2.4rem)', fontWeight: 900, color: '#ffde59', minWidth: 60 }}>{cajaFuerte.objetivo}</span>
            </div>
        );
    };
    return (
        <div style={{ ...caja, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
            {intentos.map((t, k) => fila(t, colores(t, solucion), k))}
            {!ganado && !perdido && fila(actual, null, 'act')}
            {aviso && <div style={{ color: '#fca5a5', fontWeight: 800 }}>{aviso}</div>}
            {perdido && (
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, color: '#fca5a5' }}>{tr('Sin intentos. La operación era {0} {1} {2}.', [cajaFuerte.a, SIMBOLO[operacion], cajaFuerte.b])}</div>
                    <button className="eh-btn" style={{ marginTop: 8 }} onClick={otra}>{tr('🔁 Otra caja fuerte')}</button>
                </div>
            )}
            {!ganado && !perdido && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 520 }}>
                    {'1234567890'.split('').map(d => <button key={d} className="eh-btn2" style={{ minWidth: 52, fontSize: '1.4rem', fontWeight: 900 }} onClick={() => pulsar(d)}>{d}</button>)}
                    <button className="eh-btn2" style={{ fontSize: '1.2rem' }} onClick={borrar}>⌫</button>
                    <button className="eh-btn" onClick={enviar} disabled={actual.length < largo}>{tr('✔ Probar')}</button>
                </div>
            )}
            <div style={{ fontSize: '.85rem', opacity: .75 }}>{tr('Intento {0} de 6', [Math.min(6, intentos.length + (ganado || perdido ? 0 : 1))])}</div>
        </div>
    );
}

// ── Letras revueltas (estilo VaniLa) ────────────────────────────────
function revolver(palabra) {
    const letras = [...palabra];
    for (let i = 0; i < 20; i++) { const b = barajar(letras); if (b.join('') !== palabra) return b; }
    return letras.reverse();
}
function JuegoLetras({ cfg, onResuelto, onFallo }) {
    const [ronda] = useState(() => {
        const lista = (PALABRAS_REVUELTAS[temaEscape()] || PALABRAS_REVUELTAS.NAVIDAD)[idiomaEscape() === 'en' ? 'en' : 'es'];
        const ok = lista.filter(([p]) => (cfg.largo === 'LARGA' ? p.length >= 7 : p.length <= 6));
        const [palabra, def] = (ok.length ? ok : lista)[rInt(0, (ok.length ? ok : lista).length - 1)];
        return { palabra, def, fichas: revolver(palabra).map((l, i) => ({ l, i })) };
    });
    const [elegidas, setElegidas] = useState([]);   // índices de ficha en orden
    const [pistas, setPistas] = useState(0);         // 1 = definición, 2+ = letras reveladas
    const [estado, setEstado] = useState('');        // '' | 'mal' | 'bien'
    const formada = elegidas.map(i => ronda.fichas[i].l).join('');
    const tocar = (i) => {
        if (estado === 'bien' || elegidas.includes(i)) return;
        const nueva = [...elegidas, i];
        setElegidas(nueva); setEstado('');
        if (nueva.length === ronda.palabra.length) {
            const txt = nueva.map(k => ronda.fichas[k].l).join('');
            if (normalizar(txt) === normalizar(ronda.palabra)) { setEstado('bien'); onResuelto(); }
            else { setEstado('mal'); onFallo(); setTimeout(() => { setElegidas([]); setEstado(''); }, 900); }
        }
    };
    const quitar = (pos) => { if (estado !== 'bien') setElegidas(e => e.filter((_, k) => k !== pos)); };
    const reveladas = Math.max(0, pistas - 1);
    const tam = 'clamp(46px,6vw,74px)';
    const ficha = (l, extra = {}) => ({ width: tam, height: tam, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 'clamp(1.5rem,3vw,2.4rem)', cursor: 'pointer', fontFamily: 'inherit', border: 'none', ...extra });
    return (
        <div style={{ ...caja, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <div className={estado === 'mal' ? 'eh-susto' : ''} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {[...ronda.palabra].map((_, k) => {
                    const l = formada[k];
                    const pista = !l && k < reveladas ? ronda.palabra[k] : '';
                    return (
                        <button key={k} onClick={() => l && quitar(k)} style={ficha(l, { background: estado === 'bien' ? '#16a34a' : estado === 'mal' ? '#991b1b' : l ? '#0e7490' : 'rgba(0,0,0,.35)', color: pista ? 'rgba(255,255,255,.35)' : '#fff', border: '2px dashed rgba(255,255,255,.3)' })}>
                            {l || pista}
                        </button>
                    );
                })}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                {ronda.fichas.map((f, i) => (
                    <button key={i} onClick={() => tocar(i)} disabled={elegidas.includes(i)} style={ficha(f.l, { background: elegidas.includes(i) ? 'rgba(255,255,255,.08)' : 'linear-gradient(180deg,#fde68a,#f59e0b)', color: elegidas.includes(i) ? 'transparent' : '#1a0700', boxShadow: elegidas.includes(i) ? 'none' : '0 4px 0 #92400e' })}>{f.l}</button>
                ))}
            </div>
            {pistas > 0 && <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>💡 {ronda.def}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button className="eh-btn2" onClick={() => { setElegidas([]); setEstado(''); }}>{tr('🧹 Borrar')}</button>
                {pistas < ronda.palabra.length && <button className="eh-btn2" onClick={() => { setPistas(p => p + 1); if (pistas > 0) onFallo(); }}>{pistas === 0 ? tr('💡 Ver la definición') : tr('🔍 Mostrar una letra (resta tiempo)')}</button>}
            </div>
        </div>
    );
}

// ── Acertijo o problema de ingenio ──────────────────────────────────
function JuegoAcertijo({ prueba, onResuelto, onFallo }) {
    const [a] = useState(() => acertijoDeSala(prueba));
    const l = idiomaEscape() === 'en' ? 'en' : 'es';
    const txt = a[l] || a.es;
    const [resp, setResp] = useState('');
    const [verPista, setVerPista] = useState(false);
    const [estado, setEstado] = useState('');
    const probar = () => {
        if (!resp.trim() || estado === 'bien') return;
        if ((a.respuestas[l] || a.respuestas.es).some(r => normalizar(r) === normalizar(resp))) { setEstado('bien'); onResuelto(); }
        else { setEstado('mal'); onFallo(); setTimeout(() => setEstado(e => (e === 'mal' ? '' : e)), 1000); }
    };
    return (
        <div className={estado === 'mal' ? 'eh-susto' : ''} style={{ ...caja, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ margin: 0, color: '#ffde59', fontSize: 'clamp(1.3rem,2.2vw,1.8rem)' }}>🤔 {txt.titulo}</h3>
            <div style={{ fontSize: 'clamp(1.2rem,2.2vw,1.8rem)', lineHeight: 1.5, whiteSpace: 'pre-wrap', fontWeight: 700 }}>{txt.texto}</div>
            {verPista && <div style={{ fontSize: '1.1rem', padding: '8px 12px', borderRadius: 12, background: 'rgba(255,222,89,.14)', border: '2px solid rgba(255,222,89,.5)' }}>💡 {txt.pista}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
                <input className="eh-input" value={resp} onChange={e => setResp(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') probar(); }} placeholder={tr('Respuesta de la clase')}
                    style={estado === 'bien' ? { borderColor: '#4ade80' } : estado === 'mal' ? { borderColor: '#f87171' } : undefined} />
                <button className="eh-btn" onClick={probar}>{tr('🗝️ Probar')}</button>
            </div>
            {!verPista && <button className="eh-btn2" style={{ alignSelf: 'flex-start' }} onClick={() => setVerPista(true)}>{tr('💡 Ver una pista')}</button>}
        </div>
    );
}
