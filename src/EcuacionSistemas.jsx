import { validarNombre } from './utils/filtroNombres';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from './firebase';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import correctSoundFile from './assets/correct-choice-43861.mp3';
import wrongSoundFile from './assets/negative_beeps-6008.mp3';
import winSoundFile from './assets/applause-small-audience-97257.mp3';
import { CompeticionCuerda } from './components/TironCuerdaEscena';
import BotonFichas from './components/BotonFichas';
import PantallaDual, { dualDisponible } from './components/PantallaDual';
import { leerRetoUrl, limpiarRetoUrl } from './utils/retoLink';
import PantallaReto, { textoBotonEnvio } from './components/retos/PantallaReto';
import ModalEnviarCompeticion from './components/ModalEnviarCompeticion';
import { CURSOS_SIS, FAMILIAS, METODO_LABEL, TIPOS_SIS, tipoSis } from './sistemas/motorSistemas.js';
import { DEFAULT_RETO_SIS, DIFICULTADES, DIF_LABEL, MODOS_CON_DIFICULTAD, OPCIONES_DE, TIPO_LABEL, resumenSistemas } from './sistemas/configSistemas.js';
import { rInt, suma, F } from './sistemas/nucleo.js';
import { Llave, Mates } from './sistemas/UISistemas.jsx';
import PanelEjercicio from './sistemas/PanelEjercicio.jsx';
import PartidaSistemas from './sistemas/PartidaSistemas.jsx';
import TeoriaSistemas from './sistemas/TeoriaSistemas.jsx';

// Sistemas de ecuaciones (2.º ESO – 2.º Bach). Generadores, teoría, partida y piezas de
// interfaz en src/sistemas/; las fichas PDF (fichas/fuentes/sistemas.jsx) usan el mismo motor.

// ─── Sonidos (mismos archivos que Ecuaciones / CazaBurbujas) ──────────────────
const playSound = (type) => {
  try {
    let file = null;
    if (type === 'correct') file = correctSoundFile;
    else if (type === 'incorrect') file = wrongSoundFile;
    else if (type === 'win') file = winSoundFile;
    if (!file) return;
    const audio = new Audio(file);
    audio.volume = 0.6;
    audio.play().catch(() => {});
    if (type === 'correct') setTimeout(() => { audio.pause(); audio.currentTime = 0; }, 1500);
  } catch (e) { /* noop */ }
};

// ─── Paleta ────────────────────────────────────────────────────────────────────
const colors = {
  gradientHeader: 'linear-gradient(135deg, #6c5ce7, #a29bfe)',
  accentBlue: '#74b9ff',
  neonGreen: '#2ed573',
  neonRed: '#ff4757',
  darkCard: '#2f3542',
  bgApp: '#f1f2f6',
  white: '#ffffff',
  textDark: '#2f3542',
  warnYellow: '#ffa502',
};

// ─── Retos por enlace (utils/retoLink.js) ─────────────────────────────────────
export const RUTA_SISTEMAS = '/ecuacion_sistemas';
export { resumenSistemas, DEFAULT_RETO_SIS };

// ─── Estilos compartidos ──────────────────────────────────────────────────────
const makeStyles = (isMobile, isCanvasOpen) => ({
  container: {
    fontFamily: '"Comfortaa", "Nunito", "Segoe UI", sans-serif',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: isMobile ? '10px' : '20px',
    backgroundColor: colors.bgApp,
    borderRadius: '24px',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  header: {
    background: colors.gradientHeader,
    padding: '20px 15px',
    borderRadius: '20px',
    textAlign: 'center',
    color: colors.white,
    marginBottom: '20px',
    boxShadow: '0 8px 16px rgba(108,92,231,0.2)',
    position: 'relative',
  },
  title: { margin: 0, fontSize: isMobile ? '22px' : '32px', fontWeight: '800', letterSpacing: '0.5px' },
  subtitle: { margin: '6px 0 0 0', fontSize: isMobile ? '13px' : '16px', opacity: 0.9 },
  navTabs: {
    display: 'flex',
    flexDirection: isMobile ? 'column' : 'row',
    gap: '10px',
    marginBottom: '15px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  tabButton: (isActive) => ({
    padding: '14px 20px',
    fontSize: '15px',
    fontWeight: 'bold',
    cursor: 'pointer',
    backgroundColor: isActive ? '#6c5ce7' : colors.white,
    color: isActive ? colors.white : '#6c5ce7',
    border: '3px solid #6c5ce7',
    borderRadius: '16px',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: isActive ? '0 6px 12px rgba(108,92,231,0.3)' : '0 2px 4px rgba(0,0,0,0.05)',
  }),
  subNavTabs: {
    display: 'flex',
    gap: '8px',
    backgroundColor: '#dfe4ea',
    padding: '6px',
    borderRadius: '12px',
    maxWidth: '100%',
    margin: '0 auto 20px auto',
  },
  subTabButton: (isActive) => ({
    flex: 1,
    padding: '10px 12px',
    fontSize: '13px',
    fontWeight: 'bold',
    cursor: 'pointer',
    backgroundColor: isActive ? '#6c5ce7' : 'transparent',
    color: isActive ? colors.white : '#57606f',
    border: 'none',
    borderRadius: '10px',
    transition: 'all 0.2s ease',
  }),
  mainGrid: {
    display: 'flex',
    flexDirection: (isMobile || !isCanvasOpen) ? 'column' : 'row',
    gap: '20px',
    alignItems: 'stretch',
  },
  card: {
    backgroundColor: colors.white,
    padding: isMobile ? '16px' : '24px',
    borderRadius: '20px',
    boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
    flex: 1,
    border: '2px solid #e4e7eb',
  },
  equationBox: {
    background: 'linear-gradient(135deg, #2f3542, #1e222b)',
    color: '#2ed573',
    fontFamily: '"Courier New", Courier, monospace',
    padding: '20px',
    borderRadius: '16px',
    textAlign: 'center',
    fontSize: isMobile ? '20px' : '28px',
    fontWeight: 'bold',
    margin: '20px 0',
    boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.3)',
    borderLeft: '6px solid #2ed573',
    lineHeight: '1.6',
  },
  inputSection: {
    marginTop: '20px',
    backgroundColor: '#f1f2f6',
    padding: '16px',
    borderRadius: '16px',
    border: '1px solid #ced4da',
  },
  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    marginBottom: '12px',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  inputField: {
    width: '90px',
    padding: '10px',
    fontSize: '18px',
    textAlign: 'center',
    borderRadius: '12px',
    border: '3px solid #ced4da',
    backgroundColor: colors.white,
    color: colors.textDark,
    outline: 'none',
    transition: 'border-color 0.2s',
    fontWeight: 'bold',
  },
  buttonAction: (bg, shadowColor) => ({
    padding: '14px 22px',
    fontSize: '15px',
    fontWeight: '800',
    color: colors.white,
    backgroundColor: bg,
    border: 'none',
    borderRadius: '14px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: `0 5px 0px ${shadowColor}`,
    marginBottom: '5px',
    transition: 'transform 0.1s',
    flex: isMobile ? '1 1 100%' : 'initial',
  }),
  feedbackBanner: (type) => ({
    padding: '16px',
    borderRadius: '14px',
    marginTop: '20px',
    fontSize: '15px',
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: type === 'correct' ? '#e1f7ec' : '#ffebeb',
    color: type === 'correct' ? colors.neonGreen : colors.neonRed,
    border: `2px solid ${type === 'correct' ? colors.neonGreen : colors.neonRed}`,
  }),
  stepsBox: {
    marginTop: '20px',
    padding: '16px',
    backgroundColor: '#fffaf0',
    color: '#b7791f',
    borderRadius: '16px',
    border: '2px solid #fbd38d',
    lineHeight: '1.6',
    fontSize: '14px',
  },
  canvasContainer: {
    backgroundColor: colors.white,
    padding: '16px',
    borderRadius: '20px',
    boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
    border: '3px dashed #6c5ce7',
    flex: isMobile ? 'initial' : '0 0 420px',
    display: isCanvasOpen ? 'block' : 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  canvasArea: {
    backgroundColor: '#f8f9fa',
    border: '2px solid #dfe4ea',
    borderRadius: '14px',
    cursor: 'crosshair',
    touchAction: 'none',
    width: '100%',
    height: '320px',
  },
});

// ─── Modo Gráfico: tablas de valores + plano de coordenadas ───────────────────
const G_RANGE = 7; // ejes de -7 a 7
const G_TOL = 0.01; // tolerancia para admitir decimales
// Formatea una ecuación en forma implícita: ax + by = c
const fmtImplicita = (a, b, c) => `${suma([a, 'x'], [b, 'y'])} = ${F(c)}`;
// Puntos con coordenadas enteras que están sobre la recta ax+by=c dentro del plano
const puntosEnterosDe = (a, b, c) => {
  const pts = [];
  for (let x = -G_RANGE; x <= G_RANGE; x++) {
    if (b === 0) continue;
    const y = (c - a * x) / b;
    if (Number.isInteger(y) && Math.abs(y) <= G_RANGE) pts.push({ x, y });
  }
  return pts;
};

// Genera un sistema en forma ax+by=c con intersección entera dentro del plano
const generarSistemaGrafico = () => {
  const coef = [-2, -1, 1, 2];
  let a1, b1, c1, a2, b2, c2, sx, sy, lat1, lat2;
  for (let intento = 0; intento < 400; intento++) {
    sx = rInt(-3, 3); sy = rInt(-3, 3);
    a1 = coef[rInt(0, 3)]; b1 = coef[rInt(0, 3)];
    a2 = coef[rInt(0, 3)]; b2 = coef[rInt(0, 3)];
    if (a1 * b2 - a2 * b1 === 0) continue; // rectas paralelas → sin solución única
    c1 = a1 * sx + b1 * sy; c2 = a2 * sx + b2 * sy;
    lat1 = puntosEnterosDe(a1, b1, c1);
    lat2 = puntosEnterosDe(a2, b2, c2);
    if (lat1.length >= 3 && lat2.length >= 3) break;
  }
  return { id: 'graf', title: 'Sistema gráfico 📈', a1, b1, c1, a2, b2, c2, sx, sy, lat1, lat2 };
};

function GraficoSistema({ isMobile, compact = false, panelLabel = null, panelColor = '#6c5ce7', reportar = null, competitivo = false, onResultado = null, bloqueado = false }) {
  const size = compact || isMobile ? 300 : 360;
  const scale = size / (G_RANGE * 2);
  const OX = size / 2, OY = size / 2;
  const toCanvas = (mx, my) => ({ x: OX + mx * scale, y: OY - my * scale });
  const toMath = (cx, cy) => ({ x: (cx - OX) / scale, y: (OY - cy) / scale });

  const canvasRef = useRef(null);
  const [sys, setSys] = useState(generarSistemaGrafico);
  const [valores, setValores] = useState({}); // clave `${linea}_${x}` → string
  const [puntos, setPuntos] = useState([]);    // [{x,y}] plotados por el alumno
  const [rectas, setRectas] = useState({ 1: [], 2: [] }); // 2 extremos por recta
  const [herramienta, setHerramienta] = useState('punto'); // 'punto' | 'recta1' | 'recta2'
  const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect'
  const [errores, setErrores] = useState([]);
  const [resuelto, setResuelto] = useState(false); // muestra las rectas correctas
  const [terminal, setTerminal] = useState(null);   // null | 'acierto' | 'revelado'

  const nuevo = () => {
    setSys(generarSistemaGrafico());
    setValores({}); setPuntos([]); setRectas({ 1: [], 2: [] }); setHerramienta('punto');
    setFeedback(null); setErrores([]); setResuelto(false); setTerminal(null);
  };

  const informar = (resultado) => {
    if (typeof reportar === 'function') reportar({ modo: 'grafico', dificultad: null, resultado, problemaId: sys.id });
  };

  // Dibujo del plano
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#f8f9ff'; ctx.fillRect(0, 0, size, size);
    // rejilla fina a los 0,5 (precisión de clic)
    ctx.strokeStyle = '#eef0fb'; ctx.lineWidth = 0.6;
    for (let i = -G_RANGE; i <= G_RANGE - 0.5; i += 0.5) {
      if (Number.isInteger(i)) continue;
      const px = toCanvas(i, 0).x, py = toCanvas(0, i).y;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(size, py); ctx.stroke();
    }
    // cuadrícula entera
    ctx.strokeStyle = '#dde1f5'; ctx.lineWidth = 0.8;
    for (let i = -G_RANGE; i <= G_RANGE; i++) {
      const px = toCanvas(i, 0).x, py = toCanvas(0, i).y;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(size, py); ctx.stroke();
    }
    // ejes
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, OY); ctx.lineTo(size, OY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(OX, 0); ctx.lineTo(OX, size); ctx.stroke();
    ctx.fillStyle = '#7f8c8d'; ctx.font = '10px Georgia,serif'; ctx.textAlign = 'center';
    for (let i = -G_RANGE + 1; i <= G_RANGE - 1; i++) { if (i === 0) continue; ctx.fillText(i, toCanvas(i, 0).x, OY + 13); }
    ctx.textAlign = 'right';
    for (let i = -G_RANGE + 1; i <= G_RANGE - 1; i++) { if (i === 0) continue; ctx.fillText(i, OX - 5, toCanvas(0, i).y + 4); }
    // rectas correctas (solo al resolver)
    if (resuelto) {
      [[sys.a1, sys.b1, sys.c1, '#3498db'], [sys.a2, sys.b2, sys.c2, '#e74c3c']].forEach(([a, b, c, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2.5;
        if (b === 0) { const p = toCanvas(c / a, -G_RANGE), q = toCanvas(c / a, G_RANGE); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        else { const p = toCanvas(-G_RANGE, (c - a * -G_RANGE) / b), q = toCanvas(G_RANGE, (c - a * G_RANGE) / b); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      });
      const s = toCanvas(sys.sx, sys.sy);
      ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, Math.PI * 2); ctx.fillStyle = '#2ecc71'; ctx.fill();
      ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.stroke();
    }
    // rectas trazadas por el alumno (mientras no se ha resuelto)
    if (!resuelto) {
      [[1, '#3498db'], [2, '#e74c3c']].forEach(([idx, col]) => {
        const pr = rectas[idx];
        if (!pr || pr.length === 0) return;
        // extremos marcados
        pr.forEach((p) => {
          const c = toCanvas(p.x, p.y);
          ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
          ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.stroke();
        });
        if (pr.length === 2) {
          const [p, q] = pr;
          ctx.strokeStyle = col; ctx.lineWidth = 2.5;
          if (p.x === q.x) { // recta vertical (no válida para estos sistemas, pero se dibuja)
            const a = toCanvas(p.x, -G_RANGE), b = toCanvas(p.x, G_RANGE);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          } else {
            const m = (q.y - p.y) / (q.x - p.x), n = p.y - m * p.x;
            const a = toCanvas(-G_RANGE, m * -G_RANGE + n), b = toCanvas(G_RANGE, m * G_RANGE + n);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      });
    }
    // puntos del alumno
    puntos.forEach((p) => {
      const c = toCanvas(p.x, p.y);
      ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#8e44ad'; ctx.fill();
      ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.stroke();
    });
  }, [sys, puntos, rectas, resuelto, size]);

  const handleCanvasClick = (e) => {
    if (terminal || bloqueado) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (size / rect.width);
    const cy = (e.clientY - rect.top) * (size / rect.height);
    const { x, y } = toMath(cx, cy);
    const snap = (v) => Math.round(v * 2) / 2; // precisión 0,5
    const sx = snap(x), sy = snap(y);
    if (Math.abs(sx) > G_RANGE || Math.abs(sy) > G_RANGE) return;

    if (herramienta === 'punto') {
      setPuntos((prev) => {
        const existe = prev.find((p) => p.x === sx && p.y === sy);
        return existe ? prev.filter((p) => !(p.x === sx && p.y === sy)) : [...prev, { x: sx, y: sy }];
      });
    } else {
      const idx = herramienta === 'recta1' ? 1 : 2;
      setRectas((prev) => {
        const actual = prev[idx] || [];
        // dos extremos por recta; al 3er clic se empieza de nuevo
        const nuevos = actual.length >= 2 ? [{ x: sx, y: sy }] : [...actual, { x: sx, y: sy }];
        return { ...prev, [idx]: nuevos };
      });
    }
  };

  const G_ROWS = 3; // filas por tabla
  const num = (v) => parseFloat((v || '').toString().replace(',', '.'));
  const setVal = (linea, row, campo, v) => setValores((prev) => ({ ...prev, [`${linea}_${row}_${campo}`]: v }));

  // Filas (x,y) válidas y distintas de una tabla que cumplen ax+by=c
  const filasValidas = (linea, a, b, c) => {
    const vistos = [];
    for (let r = 0; r < G_ROWS; r++) {
      const x = num(valores[`${linea}_${r}_x`]);
      const y = num(valores[`${linea}_${r}_y`]);
      if (isNaN(x) || isNaN(y)) continue;
      if (Math.abs(a * x + b * y - c) > G_TOL) continue;
      if (!vistos.some((p) => Math.abs(p.x - x) < G_TOL && Math.abs(p.y - y) < G_TOL)) vistos.push({ x, y });
    }
    return vistos;
  };

  const comprobar = () => {
    if (terminal || bloqueado) return;
    const errs = [];
    const tabla1Ok = filasValidas(1, sys.a1, sys.b1, sys.c1).length >= 2;
    const tabla2Ok = filasValidas(2, sys.a2, sys.b2, sys.c2).length >= 2;
    if (!tabla1Ok) errs.push('En la tabla de la 1.ª ecuación necesitas al menos 2 pares (x, y) correctos.');
    if (!tabla2Ok) errs.push('En la tabla de la 2.ª ecuación necesitas al menos 2 pares (x, y) correctos.');

    // rectas trazadas: 2 extremos distintos (precisión 0,5) que estén sobre la recta ax+by=c
    const rectaOk = (idx, a, b, c) => {
      const pr = rectas[idx];
      if (!pr || pr.length !== 2) return false;
      const [p, q] = pr;
      if (p.x === q.x && p.y === q.y) return false;
      return Math.abs(a * p.x + b * p.y - c) <= G_TOL && Math.abs(a * q.x + b * q.y - c) <= G_TOL;
    };
    const recta1Ok = rectaOk(1, sys.a1, sys.b1, sys.c1);
    const recta2Ok = rectaOk(2, sys.a2, sys.b2, sys.c2);
    if (!recta1Ok) errs.push('Traza la recta azul (1) uniendo dos de sus puntos.');
    if (!recta2Ok) errs.push('Traza la recta roja (2) uniendo dos de sus puntos.');

    const correcto = tabla1Ok && tabla2Ok && recta1Ok && recta2Ok;

    if (competitivo) {
      setFeedback(correcto ? 'correct' : 'incorrect');
      playSound(correcto ? 'correct' : 'incorrect');
      if (typeof onResultado === 'function') onResultado(correcto);
      setTimeout(() => { setFeedback(null); nuevo(); }, 900);
      return;
    }

    if (correcto) {
      setFeedback('correct'); setErrores([]); setResuelto(true); playSound('correct');
      setTerminal('acierto'); informar('acierto');
    } else {
      setFeedback('incorrect'); setErrores(errs); playSound('incorrect');
    }
  };

  const verSolucion = () => {
    if (!terminal) { setTerminal('revelado'); informar('revelado'); }
    // rellena las tablas con puntos enteros de cada recta y traza las rectas
    const nuevosVal = {};
    [[1, sys.lat1], [2, sys.lat2]].forEach(([linea, lat]) => {
      for (let r = 0; r < G_ROWS; r++) {
        const p = lat[r] || lat[lat.length - 1];
        nuevosVal[`${linea}_${r}_x`] = String(p.x);
        nuevosVal[`${linea}_${r}_y`] = String(p.y);
      }
    });
    setValores(nuevosVal);
    setRectas({ 1: [sys.lat1[0], sys.lat1[sys.lat1.length - 1]], 2: [sys.lat2[0], sys.lat2[sys.lat2.length - 1]] });
    setResuelto(true);
    setFeedback(null);
    setErrores([]);
  };

  const card = { backgroundColor: colors.white, padding: compact ? (isMobile ? '12px' : '16px') : (isMobile ? '16px' : '24px'),
    borderRadius: '20px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', border: '2px solid #e4e7eb' };

  const inCell = { width: '100%', boxSizing: 'border-box', padding: '6px', textAlign: 'center', borderRadius: '8px',
    border: '2px solid #ced4da', fontWeight: 700, fontSize: '15px', outline: 'none' };
  const renderTabla = (linea, a, b, c, color) => (
    <div style={{ background: '#f8f9fa', border: `2px solid ${color}33`, borderRadius: '14px', padding: '10px 12px', flex: 1, minWidth: 150 }}>
      <div style={{ fontWeight: 800, color, fontSize: '15px', marginBottom: '8px', textAlign: 'center', }}>
        <Mates v={fmtImplicita(a, b, c)} size="1.15em" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, textAlign: 'center', color: '#57606f', borderBottom: '2px solid #ced4da', paddingBottom: 4 }}>x</div>
        <div style={{ fontWeight: 700, textAlign: 'center', color: '#57606f', borderBottom: '2px solid #ced4da', paddingBottom: 4 }}>y</div>
        {Array.from({ length: G_ROWS }, (_, r) => (
          <React.Fragment key={r}>
            <input type="number" step="any" value={valores[`${linea}_${r}_x`] || ''} disabled={!!terminal || bloqueado}
              onChange={(e) => setVal(linea, r, 'x', e.target.value)} placeholder="x" style={inCell} />
            <input type="number" step="any" value={valores[`${linea}_${r}_y`] || ''} disabled={!!terminal || bloqueado}
              onChange={(e) => setVal(linea, r, 'y', e.target.value)} placeholder="y" style={inCell} />
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  return (
    <div style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <span style={{ backgroundColor: panelColor, color: 'white', padding: '6px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }}>
          {panelLabel ? `${panelLabel} · Gráfico` : 'Sistema Gráfico 📈'}
        </span>
        <button onClick={nuevo}
          style={{ background: '#ffa502', border: 'none', padding: '8px 14px', borderRadius: '10px', color: 'white', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 3px 0 #d68902' }}>
          Siguiente ➡️
        </button>
      </div>

      <p style={{ fontSize: '14px', color: '#57606f', fontWeight: 600, margin: '4px 0 10px' }}>
        1️⃣ Elige valores de <b>x</b> y calcula su <b>y</b> en cada tabla (mín. 2 pares por ecuación; se admiten decimales) · 2️⃣ Traza cada recta uniendo dos de sus puntos en el plano.
      </p>

      <div style={{ textAlign: 'center', margin: '4px 0 14px' }}><Llave filas={[fmtImplicita(sys.a1, sys.b1, sys.c1), fmtImplicita(sys.a2, sys.b2, sys.c2)]} size={compact || isMobile ? '1.3rem' : '1.6rem'} /></div>

      {/* Tablas de valores */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {renderTabla(1, sys.a1, sys.b1, sys.c1, '#3498db')}
        {renderTabla(2, sys.a2, sys.b2, sys.c2, '#e74c3c')}
      </div>

      {/* Selector de herramienta */}
      {!terminal && !bloqueado && (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
          {[
            { id: 'punto', label: '📍 Puntos', color: '#8e44ad' },
            { id: 'recta1', label: '📏 Recta azul', color: '#3498db' },
            { id: 'recta2', label: '📏 Recta roja', color: '#e74c3c' },
          ].map((h) => {
            const activo = herramienta === h.id;
            return (
              <button key={h.id} onClick={() => setHerramienta(h.id)}
                style={{ padding: '7px 12px', borderRadius: '10px', cursor: 'pointer', fontWeight: 800, fontSize: '13px',
                  border: `2px solid ${h.color}`, background: activo ? h.color : 'white', color: activo ? 'white' : h.color }}>
                {h.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Plano de coordenadas */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
        <canvas ref={canvasRef} width={size} height={size} onClick={handleCanvasClick}
          style={{ width: size, height: size, cursor: (terminal || bloqueado) ? 'default' : 'crosshair', borderRadius: 10,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            border: feedback === 'correct' ? '3px solid #2ecc71' : feedback === 'incorrect' ? '3px solid #e74c3c' : '3px solid #e0e4f0' }} />
      </div>

      {!terminal && !bloqueado && (
        <p style={{ textAlign: 'center', fontSize: '12px', color: '#8395a7', margin: '0 0 12px', fontWeight: 600 }}>
          {herramienta === 'punto'
            ? '📍 Haz clic para marcar/quitar puntos.'
            : `📏 Haz clic en 2 puntos de la ${herramienta === 'recta1' ? 'recta azul' : 'recta roja'} para trazarla.`}
        </p>
      )}

      {/* Botones */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={comprobar} disabled={!!terminal || bloqueado}
          style={{ padding: '13px 22px', fontSize: '15px', fontWeight: 800, color: 'white', border: 'none', borderRadius: '14px',
            cursor: (terminal || bloqueado) ? 'not-allowed' : 'pointer',
            background: (terminal || bloqueado) ? '#b2bec3' : colors.neonGreen, boxShadow: `0 5px 0px ${(terminal || bloqueado) ? '#8d99a3' : '#1b9e49'}` }}>
          ✅ Comprobar
        </button>
        {!competitivo && !terminal && (
          <button onClick={verSolucion}
            style={{ padding: '13px 22px', fontSize: '15px', fontWeight: 800, color: 'white', border: 'none', borderRadius: '14px', cursor: 'pointer', background: '#6c5ce7', boxShadow: '0 5px 0px #4b3db3' }}>
            💡 Ver solución
          </button>
        )}
      </div>

      {feedback === 'correct' && (
        <div style={{ padding: '14px', borderRadius: '14px', marginTop: '14px', fontWeight: 'bold', textAlign: 'center', background: '#e1f7ec', color: colors.neonGreen, border: `2px solid ${colors.neonGreen}` }}>
          🎉 ¡Perfecto! Las dos rectas se cortan en el punto solución <b>({sys.sx}, {sys.sy})</b>.
        </div>
      )}
      {feedback === 'incorrect' && (
        <div style={{ padding: '14px', borderRadius: '14px', marginTop: '14px', fontWeight: 'bold', background: '#ffebeb', color: colors.neonRed, border: `2px solid ${colors.neonRed}` }}>
          👾 Aún no está del todo bien:
          <ul style={{ margin: '6px 0 0', paddingLeft: 20, fontWeight: 600 }}>
            {errores.map((er, i) => <li key={i}>{er}</li>)}
          </ul>
        </div>
      )}
      {terminal === 'revelado' && (
        <div style={{ padding: '10px 14px', borderRadius: '12px', marginTop: '12px', background: '#fff4e6', color: '#e67e22', border: '2px solid #ffd8a8', fontWeight: 700 }}>
          🔒 Solución mostrada: la intersección es ({sys.sx}, {sys.sy}). Pulsa «Siguiente» para otro sistema.
        </div>
      )}
    </div>
  );
}

// ─── Lienzo (bloc de notas) ───────────────────────────────────────────────────
function NotebookCanvas({ styles }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);
  const [strokeColor, setStrokeColor] = useState('#ff4757');
  const [lineWidth, setLineWidth] = useState(4);

  const getCoordinates = (e) => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const startDrawing = (e) => {
    const coords = getCoordinates(e);
    if (!coords) return;
    isDrawingRef.current = true;
    lastXRef.current = coords.x;
    lastYRef.current = coords.y;
  };
  const draw = (e) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const coords = getCoordinates(e);
    if (!coords) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastXRef.current, lastYRef.current);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    lastXRef.current = coords.x;
    lastYRef.current = coords.y;
  };
  const stopDrawing = () => { isDrawingRef.current = false; };
  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  return (
    <div style={styles.canvasContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontWeight: 'bold', fontSize: '14px', color: colors.textDark }}>📝 Lienzo de operaciones</span>
        <button onClick={clearCanvas} style={{ padding: '6px 12px', background: colors.neonRed, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
          Borrar
        </button>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
        {['#ff4757', '#2ed573', '#1e90ff', '#2f3542'].map((color) => (
          <div key={color}
            style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: color, cursor: 'pointer',
              border: strokeColor === color ? '3px solid #6c5ce7' : '2px solid transparent',
              transform: strokeColor === color ? 'scale(1.15)' : 'none', transition: 'transform 0.1s' }}
            onClick={() => setStrokeColor(color)} />
        ))}
        <input type="range" min="2" max="8" value={lineWidth}
          onChange={(e) => setLineWidth(parseInt(e.target.value))} style={{ width: '70px', marginLeft: 'auto' }} />
      </div>
      <canvas ref={canvasRef} width={380} height={320} style={styles.canvasArea}
        onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
        onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
    </div>
  );
}

// ─── Columna independiente para el modo dual ──────────────────────────────────
function DualColumn({ isMobile, initialMode, panelLabel, panelColor, reportar, competitivo = false, onResultado = null, bloqueado = false }) {
  const [mode, setMode] = useState(initialMode);
  const [difficulty, setDifficulty] = useState('facil');
  const [opc, setOpc] = useState('todos');
  const sel = { flex: 1, minWidth: 130, padding: '9px 10px', fontSize: '13px', fontWeight: 'bold', color: '#2f3542', border: `3px solid ${panelColor}`, borderRadius: '12px', backgroundColor: '#ffffff', cursor: 'pointer', outline: 'none' };
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Selector de tipo por jugador */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 'bold', color: panelColor, fontSize: '14px', whiteSpace: 'nowrap' }}>{panelLabel}</span>
        <select value={mode} onChange={(e) => { setMode(e.target.value); setOpc('todos'); }} style={sel}>
          {FAMILIAS.map((f) => <optgroup key={f.id} label={f.label}>{TIPOS_SIS.filter((t) => t.fam === f.id).map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</optgroup>)}
        </select>
        {OPCIONES_DE[mode] && <select value={opc} onChange={(e) => setOpc(e.target.value)} style={sel}>{OPCIONES_DE[mode].map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>}
      </div>

      {MODOS_CON_DIFICULTAD.includes(mode) && <DificultadSelector value={difficulty} onChange={setDifficulty} />}

      {mode === 'grafico' ? (
        <GraficoSistema key={`g-${mode}`} isMobile={isMobile} compact panelLabel={panelLabel} panelColor={panelColor}
          reportar={reportar} competitivo={competitivo} onResultado={onResultado} bloqueado={bloqueado} />
      ) : (
        <PanelEjercicio key={`${mode}-${difficulty}-${opc}`} modo={mode} opc={opc} isMobile={isMobile} dificultad={difficulty} compact
          panelLabel={panelLabel} panelColor={panelColor} reportar={reportar} competitivo={competitivo} onResultado={onResultado} bloqueado={bloqueado} />
      )}
    </div>
  );
}

// ─── Selector de dificultad (chips) ───────────────────────────────────────────
function DificultadSelector({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '14px', flexWrap: 'wrap' }}>
      {DIFICULTADES.map((d) => {
        const active = value === d.id;
        return (
          <button key={d.id} onClick={() => onChange(d.id)}
            style={{ padding: '8px 14px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer',
              backgroundColor: active ? d.color : colors.white, color: active ? colors.white : d.color,
              border: `3px solid ${d.color}`, borderRadius: '12px', transition: 'all 0.15s',
              boxShadow: active ? `0 4px 10px ${d.color}55` : '0 2px 4px rgba(0,0,0,0.05)' }}>
            {d.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Tirón de cuerda por EQUIPOS (componente compartido: escenario, metas, personajes y mandos) ───
function CompeticionDual({ isMobile, onSalir }) {
  return (
    <CompeticionCuerda nombre="Sistemas de ecuaciones" metaInicial={7} isMobile={isMobile} onSalir={onSalir}
      renderPanel={(equipo, { key, aplicar, bloqueado }) => (
        <DualColumn key={key} isMobile={isMobile} initialMode="2x2" panelLabel={equipo === 1 ? '🔵 Equipo 1' : '🔴 Equipo 2'}
          panelColor={equipo === 1 ? '#3498db' : '#e74c3c'} competitivo onResultado={aplicar} bloqueado={bloqueado} />
      )} />
  );
}

// ─── Resumen de la sesión para el informe ─────────────────────────────────────
const resumirEjercicios = (ejercicios) => {
  const total = ejercicios.length;
  const aciertos = ejercicios.filter((e) => e.resultado === 'acierto').length;
  const revelados = total - aciertos;

  const agrupar = (keyFn, labelFn) => {
    const map = {};
    ejercicios.forEach((e) => {
      const k = keyFn(e);
      if (k == null) return;
      if (!map[k]) map[k] = { key: k, label: labelFn(k), total: 0, aciertos: 0 };
      map[k].total += 1;
      if (e.resultado === 'acierto') map[k].aciertos += 1;
    });
    return Object.values(map);
  };

  const porTipo = agrupar((e) => e.modo, (k) => TIPO_LABEL[k] || k);
  const porDificultad = agrupar((e) => e.dificultad, (k) => DIF_LABEL[k] || k);
  const problemasResueltos = ejercicios
    .filter((e) => e.modo === 'problemas' && e.resultado === 'acierto')
    .map((e) => e.problemaId);

  return { total, aciertos, revelados, porTipo, porDificultad, problemasResueltos };
};

// ─── Modal "Enviar al profesor" ───────────────────────────────────────────────
function ModalEnviarProfe({ ejercicios, onClose, reto = null }) {
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [curso, setCurso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const r = resumirEjercicios(ejercicios);
  const porcentaje = r.total > 0 ? Math.round((r.aciertos / r.total) * 100) : 0;

  const enviar = async () => {
    const code = codigo.trim().toUpperCase();
    if (!nombre.trim()) { setError('Escribe tu nombre.'); return; }
    if (!validarNombre(nombre).ok) { setError(validarNombre(nombre).mensaje); return; }
    if (!code) { setError('Escribe el código del profesor.'); return; }
    if (r.total === 0) { setError('Todavía no has hecho ningún ejercicio.'); return; }
    setEnviando(true); setError('');
    try {
      const snap = await getDoc(doc(db, 'codigos_profesor', code));
      if (!snap.exists()) { setError('Código de profesor no encontrado.'); setEnviando(false); return; }
      await addDoc(collection(db, 'informes_juegos'), {
        tipo: 'ECUACION_SISTEMAS',
        modalidad: 'Individual',
        fecha: new Date(),
        codigoProfesor: code,
        jugadores: [{
          nombre: nombre.trim(),
          curso: curso.trim(),
          aciertos: r.aciertos,
          intentos: r.total,
          porcentaje,
          revelados: r.revelados,
          porTipo: r.porTipo,
          porDificultad: r.porDificultad,
          problemasResueltos: r.problemasResueltos,
          ...(reto ? { reto } : {}),
        }],
      });
      setEnviado(true);
    } catch (e) { setError('Error al enviar: ' + e.message); }
    setEnviando(false);
  };

  const inp = { padding: '9px 12px', borderRadius: 9, border: '1.5px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9rem', outline: 'none',
    width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
      <div style={{ background: '#1e272e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20, width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto', padding: '24px 26px', color: 'white', fontFamily: "'Segoe UI',sans-serif" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#f1c40f' }}>📤 Enviar al profesor</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '1.2rem' }}>✕</button>
        </div>

        {enviado ? (
          <div style={{ textAlign: 'center', padding: '18px 0' }}>
            <div style={{ fontSize: '3rem' }}>✅</div>
            <div style={{ color: '#2ecc71', fontWeight: 700 }}>¡Informe enviado!</div>
            <div style={{ color: '#aaa', fontSize: '0.88rem', marginTop: 8 }}>{r.aciertos}/{r.total} ejercicios correctos ({porcentaje}%)</div>
            <button onClick={onClose} style={{ marginTop: 16, padding: '9px 22px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', color: 'white' }}>Cerrar</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Resumen de la sesión */}
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '12px 14px', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#aaa' }}>Ejercicios realizados</span>
                <span style={{ fontWeight: 700 }}>{r.total}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#aaa' }}>Correctos / Vistos sin resolver</span>
                <span style={{ fontWeight: 700 }}><span style={{ color: '#2ecc71' }}>{r.aciertos}</span> / <span style={{ color: '#e67e22' }}>{r.revelados}</span></span>
              </div>
              {r.porTipo.length > 0 && (
                <div style={{ marginTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
                  <div style={{ color: '#aaa', marginBottom: 4 }}>Por tipo:</div>
                  {r.porTipo.map((t) => (
                    <div key={t.key} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{t.label}</span><span style={{ fontWeight: 700 }}>{t.aciertos}/{t.total} ✓</span>
                    </div>
                  ))}
                </div>
              )}
              {r.porDificultad.length > 0 && (
                <div style={{ marginTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
                  <div style={{ color: '#aaa', marginBottom: 4 }}>Dificultad:</div>
                  {r.porDificultad.map((d) => (
                    <div key={d.key} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{d.label}</span><span style={{ fontWeight: 700 }}>{d.aciertos}/{d.total} ✓</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Nombre y apellidos</label>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre completo" style={inp} /></div>
            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Curso</label>
              <input value={curso} onChange={(e) => setCurso(e.target.value)} placeholder="Ej: 3º ESO B" style={inp} /></div>
            <div><label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>Código del profesor</label>
              <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="Ej: PROF01" maxLength={10} style={{ ...inp, letterSpacing: 2, fontWeight: 700 }} /></div>

            {error && <div style={{ color: '#e74c3c', fontSize: '0.8rem' }}>⚠ {error}</div>}
            <div style={{ display: 'flex', gap: 9, marginTop: 4 }}>
              <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', cursor: 'pointer', color: 'white' }}>Cancelar</button>
              <button onClick={enviar} disabled={enviando} style={{ flex: 2, padding: '10px', borderRadius: 10, border: 'none', background: enviando ? '#555' : 'linear-gradient(135deg,#3498db,#2980b9)', color: 'white', fontWeight: 700, cursor: enviando ? 'default' : 'pointer' }}>
                {enviando ? 'Enviando…' : '📤 Enviar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function EcuacionSistemas({ onExit }) {
  // Reto por enlace: tipo, método y dificultad fijos + nº de ejercicios
  const [reto, setReto] = useState(() => leerRetoUrl());
  const cfgReto = reto ? { ...DEFAULT_RETO_SIS, ...(reto.config || {}) } : null;
  const esRetoCompeticion = !!(reto?.compId && reto?.catId);
  const [retoIniciado, setRetoIniciado] = useState(false);
  const [vista, setVista] = useState('practicar'); // practicar | teoria | partida
  const [curso, setCurso] = useState(null); // filtro de tipos por curso
  const [fichas, setFichas] = useState(false);
  const [tactil, setTactil] = useState(false); // dos alumnos en un monitor interactivo
  const [activeMode, setActiveMode] = useState(() => cfgReto?.modo || 'visual');
  const [opc, setOpc] = useState(() => cfgReto?.opc || 'todos');
  const [subMode, setSubMode] = useState(() => cfgReto?.subMode || 'reduccion');
  const [isMobile, setIsMobile] = useState(false);
  const [isCanvasOpen, setIsCanvasOpen] = useState(false);
  const [dualMode, setDualMode] = useState(false);
  const [competicion, setCompeticion] = useState(false);
  const [difficulty, setDifficulty] = useState(() => cfgReto?.dificultad || 'facil');

  // Registro de ejercicios de la sesión para el informe al profesor
  const [ejercicios, setEjercicios] = useState([]); // [{ modo, dificultad, resultado, problemaId }]
  const [mostrarEnvio, setMostrarEnvio] = useState(false);
  const reportarEjercicio = useCallback((e) => setEjercicios((prev) => [...prev, e]), []);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // El modo dual no tiene sentido en móvil (dos columnas): lo desactivamos.
  useEffect(() => { if (isMobile && dualMode) setDualMode(false); }, [isMobile, dualMode]);
  // La competición solo existe dentro del modo dual
  useEffect(() => { if (!dualMode && competicion) setCompeticion(false); }, [dualMode, competicion]);

  const styles = makeStyles(isMobile, isCanvasOpen && !dualMode);
  const elegirModo = (m) => { setActiveMode(m); setOpc('todos'); };
  const metodos = tipoSis(activeMode).metodos;
  const metodo = metodos?.includes(subMode) ? subMode : metodos?.[0];
  const verPractica = !!reto || vista === 'practicar';

  // En el reto solo cuentan los N primeros ejercicios
  const ejerciciosEnvio = cfgReto ? ejercicios.slice(0, cfgReto.n) : ejercicios;
  const retoCompleto = !!cfgReto && ejercicios.length >= cfgReto.n;
  const aciertosReto = ejerciciosEnvio.filter((e) => e.resultado === 'acierto').length;

  if (reto && !retoIniciado) return (
    <div style={{ ...styles.container, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <PantallaReto reto={reto} nombreJuego="Sistemas de ecuaciones" emoji="🚀" color="#6c5ce7"
        chips={resumenSistemas(cfgReto)}
        onEmpezar={() => { setEjercicios([]); setRetoIniciado(true); }}
        onLibre={() => { limpiarRetoUrl(); setReto(null); }}
        onSalir={typeof onExit === 'function' ? onExit : undefined} />
    </div>
  );

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        {typeof onExit === 'function' && (
          <button onClick={onExit}
            style={{ position: 'absolute', top: '14px', left: '14px', background: 'rgba(255,255,255,0.25)', border: 'none', color: 'white', padding: '8px 14px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
            ← Volver
          </button>
        )}
        {(!reto || retoCompleto) && <button onClick={() => setMostrarEnvio(true)}
          style={{ position: 'absolute', top: '14px', right: '14px', background: 'linear-gradient(135deg,#f1c40f,#e67e22)', border: 'none', color: 'white', padding: '8px 14px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', boxShadow: '0 3px 8px rgba(230,126,34,0.35)' }}>
          {reto ? textoBotonEnvio(reto) : `📤 Enviar al profesor${ejercicios.length > 0 ? ` (${ejercicios.length})` : ''}`}
        </button>}
        <h1 style={{ ...styles.title, paddingTop: isMobile ? 34 : 0 }}>🚀 Sistemas de ecuaciones</h1>
        <p style={styles.subtitle}>Teoría, ejercicios, problemas y fichas en PDF, de 2.º de ESO a Bachillerato</p>
      </div>

      {mostrarEnvio && esRetoCompeticion && (
        <ModalEnviarCompeticion compId={reto.compId} catId={reto.catId} puntos={aciertosReto}
          detalle={{ aciertos: aciertosReto, total: ejerciciosEnvio.length }} nombreJuego="Sistemas de ecuaciones" tituloReto={reto.titulo || ''}
          onClose={() => setMostrarEnvio(false)} />
      )}
      {mostrarEnvio && !esRetoCompeticion && (
        <ModalEnviarProfe ejercicios={ejerciciosEnvio} reto={reto ? (reto.titulo || 'Reto') : null} onClose={() => setMostrarEnvio(false)} />
      )}

      {/* Progreso del reto */}
      {cfgReto && (
        <div style={{ maxWidth: 700, margin: '0 auto 18px', padding: '12px 18px', borderRadius: 14, background: retoCompleto ? '#ecfdf5' : '#f3f0ff', border: `2px solid ${retoCompleto ? '#10b981' : '#6c5ce7'}`, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{ fontWeight: 800, color: retoCompleto ? '#059669' : '#6c5ce7' }}>🎯 {reto.titulo || 'Reto'} · {Math.min(ejercicios.length, cfgReto.n)}/{cfgReto.n} ejercicios</span>
          {retoCompleto && <>
            <span style={{ fontWeight: 700, color: '#0f172a' }}>✅ {aciertosReto} correctos</span>
            <button onClick={() => setMostrarEnvio(true)} style={{ padding: '9px 18px', borderRadius: 10, border: 'none', background: esRetoCompeticion ? 'linear-gradient(135deg,#f39c12,#e67e22)' : 'linear-gradient(135deg,#27ae60,#2ecc71)', color: 'white', fontWeight: 800, cursor: 'pointer' }}>{textoBotonEnvio(reto)}</button>
          </>}
        </div>
      )}

      {/* Secciones */}
      {!reto && (
        <div style={styles.navTabs}>
          {[['practicar', '✏️ Practicar'], ['teoria', '📚 Teoría'], ['partida', '🎯 Partida'], ['fichas', '🖨️ Fichas PDF']].map(([id, l]) => (
            <button key={id} style={styles.tabButton(vista === id)} onClick={() => (id === 'fichas' ? setFichas(true) : (setVista(id), setDualMode(false)))}>{l}</button>
          ))}
        </div>
      )}
      {fichas && <BotonFichas abiertoInicial tema="sistemas" onCerrar={() => setFichas(false)} />}
      {tactil && (
        <PantallaDual onSalir={() => setTactil(false)} render={(lado, { salir, pantallaCompleta }) => (
          <div style={{ background: '#f1f2f6', minHeight: '100%', padding: 14, boxSizing: 'border-box', fontFamily: '"Comfortaa", "Nunito", "Segoe UI", sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 8 }}>
              <button onClick={pantallaCompleta} style={{ padding: '6px 12px', borderRadius: 10, border: 'none', background: '#dfe4ea', color: '#2f3542', fontWeight: 800, cursor: 'pointer' }}>⛶ Completa</button>
              <button onClick={salir} style={{ padding: '6px 12px', borderRadius: 10, border: 'none', background: '#dfe4ea', color: '#2f3542', fontWeight: 800, cursor: 'pointer' }}>⇤ Salir</button>
            </div>
            <DualColumn isMobile={false} initialMode="2x2" panelLabel={lado} panelColor={lado === 'Izquierda' ? '#8e44ad' : '#2980b9'} reportar={reportarEjercicio} />
          </div>
        )} />
      )}

      {!reto && vista === 'teoria' && (
        <TeoriaSistemas isMobile={isMobile} onFichas={() => setFichas(true)}
          onPracticar={(modo, m) => { elegirModo(modo); if (m) setSubMode(m); setVista('practicar'); }} />
      )}
      {!reto && vista === 'partida' && <PartidaSistemas isMobile={isMobile} reportar={reportarEjercicio} />}

      {/* Tipos de sistemas por familias (en dual cada jugador elige el suyo) */}
      {!reto && vista === 'practicar' && !dualMode && (
        <div style={{ background: 'white', borderRadius: 20, border: '2px solid #e4e7eb', padding: isMobile ? 12 : 16, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 12 }}>
            {[[null, 'Todos los cursos'], ...CURSOS_SIS].map(([id, l]) => (
              <button key={l} onClick={() => setCurso(id)} style={{ padding: '6px 12px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: 13, fontFamily: 'inherit', background: curso === id ? '#2f3542' : '#f1f2f6', color: curso === id ? 'white' : '#57606f' }}>{l}</button>
            ))}
          </div>
          {FAMILIAS.map((f) => {
            const ts = TIPOS_SIS.filter((t) => t.fam === f.id && (!curso || t.cursos.includes(curso)));
            if (!ts.length) return null;
            return (
              <div key={f.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ flex: isMobile ? '1 1 100%' : '0 0 215px', fontWeight: 800, color: f.color, fontSize: 14 }}>{f.label}</span>
                {ts.map((t) => (
                  <button key={t.id} onClick={() => elegirModo(t.id)} style={{ padding: '8px 14px', borderRadius: 12, border: `2px solid ${f.color}`, cursor: 'pointer', fontWeight: 800, fontSize: 14, fontFamily: 'inherit', background: activeMode === t.id ? f.color : 'white', color: activeMode === t.id ? 'white' : f.color }}>{t.label}</button>
                ))}
              </div>
            );
          })}
          {OPCIONES_DE[activeMode] && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12, paddingTop: 12, borderTop: '2px dashed #e4e7eb' }}>
              {OPCIONES_DE[activeMode].map((o) => (
                <button key={o.id} onClick={() => setOpc(o.id)} style={{ padding: '6px 12px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: 13, fontFamily: 'inherit', background: opc === o.id ? '#00806a' : '#e6f5f1', color: opc === o.id ? 'white' : '#00664f' }}>{o.label}</button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Toggles modo dual y competición (solo escritorio) */}
      {!isMobile && !reto && vista === 'practicar' && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '18px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setDualMode((d) => !d)}
            style={{ padding: '10px 18px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
              backgroundColor: dualMode ? '#27ae60' : colors.white, color: dualMode ? colors.white : '#27ae60',
              border: '3px solid #27ae60', borderRadius: '14px', fontFamily: 'inherit' }}>
            👥 {dualMode ? 'Modo dual activado (2 jugadores)' : 'Modo dual (2 jugadores)'}
          </button>
          {dualDisponible() && !dualMode && (
            <button onClick={() => setTactil(true)} title="Dos alumnos a la vez en un monitor interactivo, cada uno con su teclado"
              style={{ padding: '10px 18px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: colors.white, color: '#8e44ad', border: '3px solid #8e44ad', borderRadius: '14px', fontFamily: 'inherit' }}>
              ◧◨ Pantalla dual táctil
            </button>
          )}
          {dualMode && (
            <button
              onClick={() => setCompeticion((c) => !c)}
              style={{ padding: '10px 18px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
                backgroundColor: competicion ? '#f5576c' : colors.white, color: competicion ? colors.white : '#d63031',
                border: '3px solid #f5576c', borderRadius: '14px', fontFamily: 'inherit' }}>
              🪢 {competicion ? 'Competición activada' : 'Modo competición (tirón de cuerda)'}
            </button>
          )}
        </div>
      )}

      {/* Dificultad y método (modo simple) */}
      {!dualMode && !reto && vista === 'practicar' && MODOS_CON_DIFICULTAD.includes(activeMode) && opc !== 'clasicos' && (
        <DificultadSelector value={difficulty} onChange={setDifficulty} />
      )}
      {!dualMode && !reto && vista === 'practicar' && metodos && (
        <div style={styles.subNavTabs}>
          {metodos.map((m) => <button key={m} style={styles.subTabButton(metodo === m)} onClick={() => setSubMode(m)}>{METODO_LABEL[m]}</button>)}
        </div>
      )}

      {!verPractica ? null : dualMode && competicion ? (
        /* ── MODO COMPETICIÓN: tirón de cuerda ── */
        <CompeticionDual isMobile={isMobile} onSalir={() => setCompeticion(false)} />
      ) : dualMode ? (
        /* ── MODO DUAL: dos jugadores independientes (cada uno elige su tipo) ── */
        <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start' }}>
          <DualColumn isMobile={isMobile} initialMode="visual" panelLabel="🔵 Jugador 1" panelColor="#3498db" reportar={reportarEjercicio} />
          <div style={{ width: 4, background: '#dfe4ea', alignSelf: 'stretch', borderRadius: 4 }} />
          <DualColumn isMobile={isMobile} initialMode="2x2" panelLabel="🔴 Jugador 2" panelColor="#e74c3c" reportar={reportarEjercicio} />
        </div>
      ) : (
        /* ── MODO SIMPLE: panel + lienzo ── */
        <div style={styles.mainGrid}>
          {activeMode === 'grafico' ? (
            <GraficoSistema key="solo-grafico" isMobile={isMobile} reportar={reportarEjercicio} />
          ) : (
            <PanelEjercicio key={`solo-${activeMode}-${difficulty}-${opc}-${metodo}`} modo={activeMode} mezcla={cfgReto?.mezcla} opc={activeMode === 'mezcla' ? null : opc} metodo={metodo} isMobile={isMobile} dificultad={difficulty} reportar={reportarEjercicio} />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {!isCanvasOpen && (
              <button style={{ ...styles.buttonAction('#6c5ce7', '#4b3db3'), width: '100%' }} onClick={() => setIsCanvasOpen(true)}>
                📝 Abrir Cuaderno
              </button>
            )}
            {isCanvasOpen && (
              <>
                <NotebookCanvas styles={styles} />
                <button style={{ ...styles.buttonAction('#6c5ce7', '#4b3db3'), width: '100%' }} onClick={() => setIsCanvasOpen(false)}>
                  Ocultar Cuaderno
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
