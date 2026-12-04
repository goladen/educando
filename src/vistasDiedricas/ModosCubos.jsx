// Modos con cubos de Vistas Diédricas:
//  · 'construir' → Construir desde ficha o PDF (ensamblaje 3D + retos por vistas)
//  · 'vistas'    → Alzado, planta y perfil (rellenar las vistas de una figura 3D)
// Pensado para pizarra digital: botones grandes, arrastrar para pintar celdas.
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import EscenaCubos from './EscenaCubos';
import {
  COLORES, COLOR_BASE, desdeLista, cajaDe, centrarEnBase, proyecciones,
  mismaForma, mismasVistas, diferencias, tamCuadricula,
} from './cubos';
import { sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';
import { guardarRegistroLocal } from '../utils/registrosLocales';

const FichasVistas = lazy(() => import('./FichasVistas'));

// Registro local (icono Pi ×N): una entrada por figura resuelta; intentos = comprobaciones hechas
const registrar = (titulo, intentos) => guardarRegistroLocal('VISTAS_DIDRICAS', { titulo, aciertos: 1, intentos: Math.max(1, intentos), via: 'juego' });

const FONDO = 'linear-gradient(135deg,#0f172a,#1e293b)';
const COL_VISTA = { alzado: '#60a5fa', planta: '#34d399', perfil: '#a78bfa' };

const CSS = `
.vdc-main{display:flex;gap:14px;padding:12px 14px;flex-wrap:wrap;align-items:flex-start}
.vdc-panel{flex:1 1 360px;min-width:0}
.vdc-escena{flex:1.4 1 420px;min-width:0}
.vdc-escena-caja{height:min(62vh,620px)}
.vdc-raiz{container-type:inline-size}
/* Según el ancho de la app (no de la pantalla): así también se adapta a una mitad de la pantalla dual */
@container (max-width:820px){.vdc-escena-caja{height:44vh}.vdc-panel,.vdc-escena{flex-basis:100%}}
.vdc-btn{min-height:48px;padding:0 16px;border-radius:12px;border:2px solid transparent;font-weight:700;font-size:1rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-family:inherit;touch-action:manipulation}
.vdc-btn:disabled{opacity:.45;cursor:default}
.vdc-fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
`;

function Boton({ activo, color = '#60a5fa', solido, children, style, ...r }) {
  const bg = solido ? color : activo ? color + '33' : 'rgba(255,255,255,0.06)';
  return (
    <button className="vdc-btn" {...r} style={{
      background: bg, color: solido ? '#fff' : activo ? '#fff' : '#cbd5e1',
      borderColor: activo ? color : 'rgba(255,255,255,0.10)', ...style,
    }}>{children}</button>
  );
}

function Cabecera({ titulo, onBack, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap' }}>
      {onBack && <Boton onClick={onBack}>← Volver</Boton>}
      <span style={{ color: '#f1f5f9', fontWeight: 800, fontSize: '1.15rem' }}>{titulo}</span>
      <div className="vdc-fila" style={{ marginLeft: 'auto' }}>{children}</div>
    </div>
  );
}

// Herramientas de la escena: poner / quitar / pintar + colores
function Herramientas({ herramienta, setHerramienta, color, setColor }) {
  return (
    <div className="vdc-fila">
      <Boton activo={herramienta === 'poner'} color="#22c55e" onClick={() => setHerramienta('poner')}>➕ Poner</Boton>
      <Boton activo={herramienta === 'quitar'} color="#ef4444" onClick={() => setHerramienta('quitar')}>➖ Quitar</Boton>
      <Boton activo={herramienta === 'pintar'} color="#f59e0b" onClick={() => setHerramienta('pintar')}>🖌️ Pintar</Boton>
      <div className="vdc-fila" style={{ gap: 6 }}>
        {COLORES.map(c => (
          <button key={c} onClick={() => { setColor(c); if (herramienta === 'quitar') setHerramienta('poner'); }} aria-label={`Color ${c}`}
            style={{ width: 44, height: 44, borderRadius: 10, background: c, cursor: 'pointer', touchAction: 'manipulation',
              border: color === c ? '4px solid #fff' : '2px solid rgba(255,255,255,0.2)', boxShadow: color === c ? '0 0 0 2px #0f172a inset' : 'none' }} />
        ))}
      </div>
    </div>
  );
}

function BotonesVista({ vista, setVista }) {
  const v = vista?.tipo || '3d';
  const ir = (tipo) => setVista(p => ({ tipo, n: (p?.n || 0) + 1 }));
  return (
    <div className="vdc-fila">
      <Boton activo={v === '3d'} color="#60a5fa" onClick={() => ir('3d')}>🧊 3D</Boton>
      <Boton activo={v === 'alzado'} color={COL_VISTA.alzado} onClick={() => ir('alzado')}>Alzado</Boton>
      <Boton activo={v === 'planta'} color={COL_VISTA.planta} onClick={() => ir('planta')}>Planta</Boton>
      <Boton activo={v === 'perfil'} color={COL_VISTA.perfil} onClick={() => ir('perfil')}>Perfil</Boton>
    </div>
  );
}

function SelectorPerfil({ perfilLado, setPerfilLado }) {
  return (
    <div className="vdc-fila" style={{ gap: 4 }}>
      <Boton activo={perfilLado === 'izq'} color={COL_VISTA.perfil} onClick={() => setPerfilLado('izq')}>Perfil izq.</Boton>
      <Boton activo={perfilLado === 'der'} color={COL_VISTA.perfil} onClick={() => setPerfilLado('der')}>Perfil dcho.</Boton>
    </div>
  );
}

const TEXTO_VISTA = {
  alzado: { titulo: 'Alzado', dir: 'Mirando desde el frente' },
  planta: { titulo: 'Planta', dir: 'Desde arriba · el frente queda abajo' },
  perfil_izq: { titulo: 'Perfil izquierdo', dir: 'Desde la izquierda · el frente queda a la derecha' },
  perfil_der: { titulo: 'Perfil derecho', dir: 'Desde la derecha · el frente queda a la izquierda' },
};
const textoVista = (v, lado) => TEXTO_VISTA[v === 'perfil' ? `perfil_${lado}` : v];

// Disposición del sistema europeo: alzado arriba, planta debajo, perfil izq. a la derecha (dcho. a la izquierda)
function DisposicionVistas({ perfilLado, render, extra }) {
  const celdas = perfilLado === 'izq'
    ? [render('alzado'), render('perfil'), render('planta'), extra]
    : [render('perfil'), render('alzado'), extra, render('planta')];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, max-content))', gap: 14, justifyContent: 'center' }}>
      {celdas.map((c, i) => <div key={i}>{c || <div />}</div>)}
    </div>
  );
}

// Vista de solo lectura (retos del modo construir)
function VistaMini({ vista, lado, celdas, S, estado, tam = 26 }) {
  const col = COL_VISTA[vista];
  const tx = textoVista(vista, lado);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color: col, fontWeight: 800, fontSize: '0.95rem' }}>
        {tx.titulo} {estado === true ? '✅' : estado === false ? '❌' : ''}
      </div>
      <div style={{ color: '#64748b', fontSize: '0.72rem', marginBottom: 4, maxWidth: S * tam + 10 }}>{tx.dir}</div>
      <div style={{ display: 'inline-grid', gridTemplateColumns: `repeat(${S}, ${tam}px)`, gap: 2, padding: 4, borderRadius: 8,
        background: 'rgba(255,255,255,0.03)', border: `2px solid ${estado === false ? '#ef4444' : estado === true ? '#22c55e' : 'rgba(255,255,255,0.08)'}` }}>
        {Array.from({ length: S * S }, (_, i) => {
          const k = `${Math.floor(i / S)},${i % S}`;
          return <div key={k} style={{ width: tam, height: tam, borderRadius: 3, background: celdas.has(k) ? col : 'rgba(255,255,255,0.05)' }} />;
        })}
      </div>
    </div>
  );
}

// Cuadrícula para pintar (tocar o arrastrar)
function GridPintar({ vista, lado, S, celdas, onCambio, estado, dif, solucion }) {
  const ref = useRef(null);
  const pintando = useRef(null);
  const col = COL_VISTA[vista];
  const tx = textoVista(vista, lado);
  const tam = Math.max(32, Math.min(50, Math.floor(220 / S)));

  const celdaDe = (ev) => {
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    return el && el.dataset && el.dataset.celda && ref.current && ref.current.contains(el) ? el.dataset.celda : null;
  };
  const aplicar = (k) => onCambio(prev => {
    if (prev.has(k) === pintando.current) return prev;
    const n = new Set(prev);
    if (pintando.current) n.add(k); else n.delete(k);
    return n;
  });
  const down = (ev) => {
    if (solucion) return;
    const k = celdaDe(ev); if (!k) return;
    ev.preventDefault();
    pintando.current = !celdas.has(k);
    aplicar(k);
  };
  const move = (ev) => { if (pintando.current === null) return; const k = celdaDe(ev); if (k) aplicar(k); };
  const fin = () => { pintando.current = null; };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color: col, fontWeight: 800, fontSize: '1.05rem' }}>
        {tx.titulo} {estado === true ? '✅' : estado === false ? '❌' : ''}
      </div>
      <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginBottom: 6, maxWidth: S * (tam + 3) + 12, minHeight: '2.6em', marginInline: 'auto' }}>👁 {tx.dir}</div>
      <div ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={fin} onPointerCancel={fin} onPointerLeave={fin}
        style={{ display: 'inline-grid', gridTemplateColumns: `repeat(${S}, ${tam}px)`, gap: 3, padding: 6, borderRadius: 10, touchAction: 'none', userSelect: 'none',
          background: solucion ? 'rgba(251,191,36,0.06)' : 'rgba(255,255,255,0.03)',
          border: `3px solid ${solucion ? '#fbbf24' : estado === false ? '#ef4444' : estado === true ? '#22c55e' : 'rgba(255,255,255,0.10)'}` }}>
        {Array.from({ length: S * S }, (_, i) => {
          const k = `${Math.floor(i / S)},${i % S}`;
          const lleno = solucion ? solucion.has(k) : celdas.has(k);
          const sobra = !solucion && dif && dif.sobran.has(k);
          const falta = !solucion && dif && dif.faltan.has(k);
          return (
            <div key={k} data-celda={k} style={{
              width: tam, height: tam, borderRadius: 5, cursor: solucion ? 'default' : 'pointer',
              background: lleno ? (solucion ? '#fbbf24' : sobra ? '#ef4444' : col) : 'rgba(255,255,255,0.06)',
              border: falta ? '3px dashed #fb923c' : '1px solid rgba(255,255,255,0.08)', boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: tam * 0.45, pointerEvents: 'auto',
            }} >{sobra ? '✕' : ''}</div>
          );
        })}
      </div>
      {!solucion && (
        <div><button onClick={() => onCambio(() => new Set())} className="vdc-btn" style={{ background: 'none', color: '#64748b', minHeight: 36, fontSize: '0.85rem' }}>🗑 Borrar</button></div>
      )}
    </div>
  );
}

// Lista de figuras / retos
function SelectorFiguras({ figuras, onElegir, onCerrar, conVacia }) {
  return (
    <div onClick={onCerrar} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#0f172a', border: '2px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: 18, width: 'min(900px, 100%)', maxHeight: '85vh', overflowY: 'auto' }}>
        <div className="vdc-fila" style={{ marginBottom: 14 }}>
          <span style={{ color: '#f1f5f9', fontWeight: 800, fontSize: '1.2rem' }}>Elige una figura</span>
          <Boton style={{ marginLeft: 'auto' }} onClick={onCerrar}>✕ Cerrar</Boton>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 10 }}>
          {conVacia && (
            <button className="vdc-btn" onClick={() => onElegir(null)} style={{ flexDirection: 'column', minHeight: 110, background: 'rgba(34,197,94,0.1)', borderColor: '#22c55e', color: '#86efac' }}>
              <span style={{ fontSize: '2rem' }}>➕</span>Construir la mía
            </button>
          )}
          {figuras.map(f => (
            <button key={f.id} className="vdc-btn" onClick={() => onElegir(f)} style={{ flexDirection: 'column', minHeight: 110, background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#f1f5f9' }}>
              <span style={{ fontSize: '2rem' }}>{f.emoji}</span>
              <span style={{ fontSize: '0.9rem' }}>{f.nombre}</span>
              <span style={{ fontSize: '0.75rem', color: '#fbbf24' }}>{'⭐'.repeat(f.dif)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function celebrar() {
  sonidoCorrecto();
  confetti({ particleCount: 130, spread: 80, origin: { y: 0.55 } });
}

// ══════════════════════════════════════════════════════════════════════════
// MODO 1 · Construir desde ficha o PDF
// ══════════════════════════════════════════════════════════════════════════
function ModoConstruir({ figuras, onBack, onSacarVistas }) {
  const [N, setN] = useState(4);
  const [cubos, setCubos] = useState({});
  const [hist, setHist] = useState([]);
  const [herramienta, setHerramienta] = useState('poner');
  const [color, setColor] = useState(COLOR_BASE);
  const [vista, setVista] = useState(null);
  const [perfilLado, setPerfilLado] = useState('izq');
  const [reto, setReto] = useState(null);          // { fig, cubos }
  const [verSol, setVerSol] = useState(false);
  const [resultado, setResultado] = useState(null); // { alzado, planta, perfil }
  const [ficha, setFicha] = useState(null);        // { url, pdf, nombre }
  const [pestana, setPestana] = useState('reto');
  const [selector, setSelector] = useState(false);
  const [fichaPdf, setFichaPdf] = useState(false);
  const inputRef = useRef(null);
  const intentos = useRef(0);

  useEffect(() => () => { if (ficha) URL.revokeObjectURL(ficha.url); }, [ficha]);

  const cambiar = (nuevos) => { setHist(h => [...h.slice(-80), cubos]); setCubos(nuevos); setResultado(null); };
  const deshacer = () => { if (!hist.length) return; setCubos(hist[hist.length - 1]); setHist(h => h.slice(0, -1)); setResultado(null); };
  const limpiar = () => { if (Object.keys(cubos).length) cambiar({}); };

  const cambiarN = (n) => {
    const c = cajaDe(cubos);
    if (c && (c.mx + c.W > n || c.my + c.D > n)) cambiar(centrarEnBase(cubos, n));
    setN(n);
  };

  const elegirReto = (f) => {
    setSelector(false);
    if (!f) return;
    const fc = normalizarFig(f);
    const c = cajaDe(fc);
    const n = Math.max(N, c.W, c.D);
    setN(n);
    setReto({ fig: f, cubos: centrarEnBase(fc, n) });
    intentos.current = 0;
    setVerSol(false); setResultado(null); setPestana('reto');
    if (Object.keys(cubos).length) cambiar({});
  };

  const subirFicha = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    if (!pdf && !f.type.startsWith('image/')) return;
    setFicha({ url: URL.createObjectURL(f), pdf, nombre: f.name });
    setPestana('ficha');
  };

  const comprobar = () => {
    if (!reto) return;
    if (!Object.keys(cubos).length) { sonidoIncorrecto(); setResultado({ alzado: false, planta: false, perfil: false }); return; }
    const r = mismasVistas(cubos, reto.cubos, perfilLado);
    setResultado(r);
    intentos.current += 1;
    if (r.alzado && r.planta && r.perfil) {
      celebrar();
      if (!verSol && intentos.current > 0) registrar(`Construir con cubos · ${reto.fig.nombre}`, intentos.current);
      intentos.current = -1000; // ya registrado este reto
    } else sonidoIncorrecto();
  };

  const S = reto ? tamCuadricula(reto.cubos) : 4;
  const vistasReto = useMemo(() => reto ? proyecciones(reto.cubos, S, perfilLado) : null, [reto, S, perfilLado]);
  const nCubos = Object.keys(cubos).length;
  const todoBien = resultado && resultado.alzado && resultado.planta && resultado.perfil;
  const hayPanel = reto || ficha;

  return (
    <div className="vdc-raiz" style={{ minHeight: '100vh', background: FONDO, fontFamily: 'system-ui,sans-serif' }}>
      <style>{CSS}</style>
      <Cabecera titulo="🧊 Construir con cubos" onBack={onBack}>
        <Boton color="#a78bfa" activo onClick={() => setSelector(true)}>🎯 Retos</Boton>
        <Boton color="#38bdf8" activo onClick={() => inputRef.current?.click()}>📄 Subir ficha o PDF</Boton>
        <input ref={inputRef} type="file" accept="application/pdf,image/*" onChange={subirFicha} style={{ display: 'none' }} />
      </Cabecera>

      <div className="vdc-main">
        {hayPanel && (
          <div className="vdc-panel" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 12 }}>
            {reto && ficha && (
              <div className="vdc-fila" style={{ marginBottom: 10 }}>
                <Boton activo={pestana === 'reto'} color="#a78bfa" onClick={() => setPestana('reto')}>🎯 Reto</Boton>
                <Boton activo={pestana === 'ficha'} color="#38bdf8" onClick={() => setPestana('ficha')}>📄 Ficha</Boton>
              </div>
            )}

            {(pestana === 'ficha' || !reto) && ficha && (
              <div>
                <div className="vdc-fila" style={{ marginBottom: 8 }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{ficha.nombre}</span>
                  <a href={ficha.url} target="_blank" rel="noreferrer" className="vdc-btn" style={{ background: 'rgba(255,255,255,0.06)', color: '#cbd5e1', textDecoration: 'none', marginLeft: 'auto', minHeight: 40 }}>↗ Abrir aparte</a>
                  <Boton style={{ minHeight: 40 }} onClick={() => setFicha(null)}>✕</Boton>
                </div>
                {ficha.pdf
                  ? <iframe title="Ficha" src={ficha.url} style={{ width: '100%', height: 'min(62vh,620px)', border: 'none', borderRadius: 10, background: '#fff' }} />
                  : <div style={{ maxHeight: 'min(62vh,620px)', overflow: 'auto', borderRadius: 10, background: '#fff' }}><img src={ficha.url} alt="Ficha" style={{ width: '100%', display: 'block' }} /></div>}
              </div>
            )}

            {(pestana === 'reto' || !ficha) && reto && (
              <div>
                <div className="vdc-fila" style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: '1.8rem' }}>{reto.fig.emoji}</span>
                  <div>
                    <div style={{ color: '#f1f5f9', fontWeight: 800 }}>{reto.fig.nombre} <span style={{ color: '#fbbf24', fontSize: '0.8rem' }}>{'⭐'.repeat(reto.fig.dif)}</span></div>
                    <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Construye una figura que tenga estas tres vistas</div>
                  </div>
                  <Boton style={{ marginLeft: 'auto', minHeight: 40 }} onClick={() => { setReto(null); setResultado(null); setVerSol(false); }}>✕</Boton>
                </div>
                <DisposicionVistas perfilLado={perfilLado}
                  render={(v) => <VistaMini vista={v} lado={perfilLado} celdas={vistasReto[v]} S={S} estado={resultado ? resultado[v] : null} />}
                  extra={null} />
                <div className="vdc-fila" style={{ marginTop: 12, justifyContent: 'center' }}>
                  <SelectorPerfil perfilLado={perfilLado} setPerfilLado={(l) => { setPerfilLado(l); setResultado(null); }} />
                </div>
                <div className="vdc-fila" style={{ marginTop: 12, justifyContent: 'center' }}>
                  <Boton solido color="#16a34a" onClick={comprobar} style={{ fontSize: '1.1rem', padding: '0 24px' }}>✓ Comprobar figura</Boton>
                  <Boton activo={verSol} color="#fbbf24" onClick={() => setVerSol(v => !v)}>{verSol ? '🙈 Ocultar solución' : '👁 Ver solución'}</Boton>
                </div>
                {resultado && (
                  <div style={{ marginTop: 10, textAlign: 'center', fontWeight: 700, color: todoBien ? '#4ade80' : '#fca5a5' }}>
                    {todoBien ? '🎉 ¡Correcto! Tu figura tiene las tres vistas.'
                      : nCubos ? `Revisa: ${['alzado', 'planta', 'perfil'].filter(v => !resultado[v]).join(', ')}` : 'Aún no has puesto ningún cubo'}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="vdc-escena">
          <div className="vdc-escena-caja">
            <EscenaCubos cubos={cubos} onChange={cambiar} herramienta={herramienta} color={color}
              N={N} altoMax={5} vista={vista} perfilLado={perfilLado} fantasma={verSol && reto ? reto.cubos : null} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
            <Herramientas herramienta={herramienta} setHerramienta={setHerramienta} color={color} setColor={setColor} />
            <BotonesVista vista={vista} setVista={setVista} />
            <div className="vdc-fila">
              <Boton onClick={deshacer} disabled={!hist.length}>↩ Deshacer</Boton>
              <Boton onClick={limpiar} disabled={!nCubos} color="#ef4444">🗑 Limpiar</Boton>
              <span style={{ color: '#94a3b8', fontWeight: 700 }}>Base:</span>
              {[3, 4, 5, 6].map(n => <Boton key={n} activo={N === n} color="#38bdf8" onClick={() => cambiarN(n)} style={{ minWidth: 60 }}>{n}×{n}</Boton>)}
              <span style={{ color: '#64748b', marginLeft: 6 }}>{nCubos} cubo{nCubos === 1 ? '' : 's'}</span>
              <Boton disabled={!nCubos} color="#a78bfa" activo={!!nCubos} onClick={() => onSacarVistas(cubos)} style={{ marginLeft: 'auto' }}>📏 Dibujar sus vistas</Boton>
              <Boton disabled={!nCubos} color="#c084fc" activo={!!nCubos} onClick={() => setFichaPdf(true)}>🖨️ Ficha con mi figura</Boton>
            </div>
            {!hayPanel && (
              <div style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Toca el suelo o la cara de un cubo para colocar otro encima o al lado. Arrastra para girar, pellizca para acercar.
                Sube la ficha o el PDF del ejercicio para verlo al lado mientras construyes, o elige un <b style={{ color: '#a78bfa' }}>🎯 Reto</b>.
              </div>
            )}
          </div>
        </div>
      </div>

      {selector && <SelectorFiguras figuras={figuras} onElegir={elegirReto} onCerrar={() => setSelector(false)} />}
      {fichaPdf && (
        <Suspense fallback={null}>
          <FichasVistas miFigura={cubos} onBack={() => setFichaPdf(false)} textoVolver="← Volver a construir" />
        </Suspense>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MODO 2 · Alzado, planta y perfil
// ══════════════════════════════════════════════════════════════════════════
const vacias = () => ({ alzado: new Set(), planta: new Set(), perfil: new Set() });

function ModoVistas({ figuras, onBack, inicial, indiceInicial = 0 }) {
  const f0 = figuras[indiceInicial % figuras.length];
  const [fig, setFig] = useState(inicial ? null : f0);
  const [cubos, setCubos] = useState(() => inicial ? centrarEnBase(inicial, baseDe(inicial)) : centrarEnBase(normalizarFig(f0), baseDe(normalizarFig(f0))));
  const [N, setN] = useState(() => baseDe(inicial || normalizarFig(f0)));
  const [editando, setEditando] = useState(false);
  const [herramienta, setHerramienta] = useState('poner');
  const [color, setColor] = useState(COLOR_BASE);
  const [vista, setVista] = useState(null);
  const [perfilLado, setPerfilLado] = useState('izq');
  const [dibujos, setDibujos] = useState(vacias);
  const [resultado, setResultado] = useState(null);
  const [verSol, setVerSol] = useState(false);
  const [selector, setSelector] = useState(false);
  const intentos = useRef(0);
  const vioSolucion = useRef(false);

  const S = tamCuadricula(cubos);
  const sol = useMemo(() => proyecciones(cubos, S, perfilLado), [cubos, S, perfilLado]);

  const reiniciarRespuestas = () => { setDibujos(vacias()); setResultado(null); setVerSol(false); intentos.current = 0; vioSolucion.current = false; };

  const elegir = (f) => {
    setSelector(false);
    if (!f) { setFig(null); setCubos({}); setN(4); setEditando(true); reiniciarRespuestas(); return; }
    const fc = normalizarFig(f), n = baseDe(fc);
    setFig(f); setN(n); setCubos(centrarEnBase(fc, n)); setEditando(false); reiniciarRespuestas();
  };
  const siguiente = (d) => {
    const i = fig ? figuras.findIndex(f => f.id === fig.id) : -1;
    elegir(figuras[(i + d + figuras.length) % figuras.length]);
  };

  const cambiarCubos = (c) => { setCubos(c); setResultado(null); setVerSol(false); intentos.current = 0; vioSolucion.current = false; };
  const cambiarDibujo = (v) => (fn) => { setDibujos(d => ({ ...d, [v]: fn(d[v]) })); setResultado(null); };

  const comprobar = () => {
    if (!Object.keys(cubos).length) return;
    const r = {};
    for (const v of ['alzado', 'planta', 'perfil']) r[v] = mismaForma(dibujos[v], sol[v]);
    setResultado(r);
    setVerSol(false);
    intentos.current += 1;
    if (r.alzado && r.planta && r.perfil) {
      celebrar();
      if (!vioSolucion.current) registrar(`Alzado, planta y perfil · ${fig ? fig.nombre : 'Mi figura'}`, intentos.current);
      vioSolucion.current = true; // ya registrada: no repetir hasta la próxima figura
    } else sonidoIncorrecto();
  };

  const difs = useMemo(() => {
    if (!resultado) return {};
    const o = {};
    for (const v of ['alzado', 'planta', 'perfil']) if (resultado[v] === false) o[v] = diferencias(dibujos[v], sol[v]);
    return o;
  }, [resultado, dibujos, sol]);

  const todoBien = resultado && resultado.alzado && resultado.planta && resultado.perfil;
  const nCubos = Object.keys(cubos).length;

  return (
    <div className="vdc-raiz" style={{ minHeight: '100vh', background: FONDO, fontFamily: 'system-ui,sans-serif' }}>
      <style>{CSS}</style>
      <Cabecera titulo="📏 Alzado, planta y perfil" onBack={onBack}>
        <Boton onClick={() => siguiente(-1)} aria-label="Anterior">◀</Boton>
        <Boton color="#a78bfa" activo onClick={() => setSelector(true)}>
          {fig ? `${fig.emoji} ${fig.nombre}` : '✏️ Mi figura'}
        </Boton>
        <Boton onClick={() => siguiente(1)} aria-label="Siguiente">▶</Boton>
      </Cabecera>

      <div className="vdc-main">
        <div className="vdc-escena">
          <div className="vdc-escena-caja">
            <EscenaCubos cubos={cubos} onChange={editando ? cambiarCubos : undefined} herramienta={herramienta} color={color}
              N={N} altoMax={5} vista={vista} perfilLado={perfilLado} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
            <BotonesVista vista={vista} setVista={setVista} />
            <div className="vdc-fila">
              <Boton activo={editando} color="#f59e0b" onClick={() => setEditando(e => !e)}>{editando ? '✅ Terminar de editar' : '✏️ Modificar figura'}</Boton>
              {editando && [3, 4, 5, 6].map(n => (
                <Boton key={n} activo={N === n} color="#38bdf8" style={{ minWidth: 60 }} onClick={() => { setN(n); cambiarCubos(centrarEnBase(cubos, n)); }}>{n}×{n}</Boton>
              ))}
            </div>
            {editando && <Herramientas herramienta={herramienta} setHerramienta={setHerramienta} color={color} setColor={setColor} />}
            {editando && !nCubos && <div style={{ color: '#94a3b8' }}>Toca el suelo para poner el primer cubo.</div>}
          </div>
        </div>

        <div className="vdc-panel">
          <div className="vdc-fila" style={{ justifyContent: 'center', marginBottom: 12 }}>
            <SelectorPerfil perfilLado={perfilLado} setPerfilLado={(l) => { setPerfilLado(l); setDibujos(d => ({ ...d, perfil: new Set() })); setResultado(null); }} />
          </div>
          <DisposicionVistas perfilLado={perfilLado}
            render={(v) => (
              <GridPintar vista={v} lado={perfilLado} S={S} celdas={dibujos[v]} onCambio={cambiarDibujo(v)}
                estado={resultado ? resultado[v] : null} dif={difs[v]} solucion={verSol ? sol[v] : null} />
            )}
            extra={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center', height: '100%', minWidth: 180 }}>
                <Boton solido color="#16a34a" disabled={!nCubos} onClick={comprobar} style={{ fontSize: '1.1rem', minHeight: 58 }}>✓ Comprobar vistas</Boton>
                <Boton activo={verSol} color="#fbbf24" disabled={!nCubos} onClick={() => { vioSolucion.current = true; setVerSol(v => !v); }}>{verSol ? '🙈 Ocultar solución' : '👁 Ver solución'}</Boton>
                <Boton color="#ef4444" onClick={reiniciarRespuestas}>🗑 Borrar todo</Boton>
              </div>
            } />
          {resultado && (
            <div style={{ marginTop: 14, textAlign: 'center', fontWeight: 700, fontSize: '1.05rem', color: todoBien ? '#4ade80' : '#fca5a5' }}>
              {todoBien ? '🎉 ¡Las tres vistas son correctas!' : <>Revisa: {['alzado', 'planta', 'perfil'].filter(v => !resultado[v]).join(', ')}
                <div style={{ color: '#94a3b8', fontWeight: 400, fontSize: '0.85rem', marginTop: 4 }}>
                  <span style={{ color: '#f87171', fontWeight: 800 }}>✕</span> sobra · <span style={{ color: '#fb923c', fontWeight: 800 }}>borde naranja</span> falta
                </div></>}
            </div>
          )}
          {verSol && <div style={{ marginTop: 10, textAlign: 'center', color: '#fbbf24', fontSize: '0.9rem' }}>Mostrando la solución. Púlsalo otra vez para volver a tu dibujo.</div>}
          {!resultado && !verSol && (
            <div style={{ marginTop: 12, textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
              Toca o arrastra sobre las celdas para pintarlas. No importa en qué parte de la cuadrícula dibujes cada vista.
            </div>
          )}
        </div>
      </div>

      {selector && <SelectorFiguras figuras={figuras} conVacia onElegir={elegir} onCerrar={() => setSelector(false)} />}
    </div>
  );
}

// ── Utilidades ──────────────────────────────────────────────────────────────
function normalizarFig(f) { return desdeLista(f.cubes || []); }
function baseDe(cubos) {
  const c = cajaDe(cubos);
  return c ? Math.min(6, Math.max(4, c.W, c.D)) : 4;
}

// ══════════════════════════════════════════════════════════════════════════
// enDual: dentro de una mitad de PantallaDual (sin «Volver»: la barra de la mitad tiene sus propios botones)
export default function ModosCubos({ modo: modoInicial, figuras, onBack, enDual = false, indiceInicial = 0 }) {
  const volver = enDual ? null : onBack;
  const figs = useMemo(() => (figuras || []).filter(f => f.type !== 'lines' && f.cubes?.length), [figuras]);
  const [modo, setModo] = useState(modoInicial);
  const [paraVistas, setParaVistas] = useState(null);

  // El constructor sigue montado (oculto) mientras se dibujan las vistas de su figura
  return (
    <>
      {modoInicial === 'construir' && (
        <div style={{ display: modo === 'construir' ? 'block' : 'none' }}>
          <ModoConstruir figuras={figs} onBack={volver} onSacarVistas={(c) => { setParaVistas(c); setModo('vistas'); }} />
        </div>
      )}
      {modo === 'vistas' && (
        <ModoVistas key={paraVistas ? 'mia' : 'lista'} figuras={figs} inicial={paraVistas} indiceInicial={indiceInicial}
          onBack={paraVistas ? () => { setParaVistas(null); setModo('construir'); } : volver} />
      )}
    </>
  );
}
