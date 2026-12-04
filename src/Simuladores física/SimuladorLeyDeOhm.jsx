import { useState, useEffect, useRef, useMemo, createContext, useContext } from 'react';
import { sonidoActivo, despertarAudio, sonidoCorrecto, sonidoIncorrecto } from '../utils/sonidosFeedback';

// ─────────────────────────────────────────────────────────────────────────────
//  Laboratorio de electricidad (LEY_OHM, /fisica/leydeohm). Cuatro pestañas:
//    🔌 Ley de Ohm         · una pila, una bombilla y un interruptor
//    🔀 Serie y paralelo   · 2-3 bombillas, quitar una, intensidad por rama
//    🧩 Monta tu circuito  · huecos donde poner pila, bombilla, motor… + retos
//    🔋 Batería            · duración (mAh / I), cambiar la batería, cortocircuito
//                            → se calienta (efecto Joule en la resistencia interna) y explota
//  El test (PREGUNTAS_SIM) también lo usa la ficha PDF de los simuladores.
// ─────────────────────────────────────────────────────────────────────────────

// Test del simulador (también lo usa la ficha PDF de los simuladores)
export const PREGUNTAS_SIM = [
  { id: 1, text: "Según la Ley de Ohm, si duplicamos el voltaje (V) manteniendo la misma resistencia, la corriente (I)...", options: ["Se reduce a la mitad", "Se duplica", "Se mantiene igual"], correct: 1, exp: "I = V/R: con R fija, I es proporcional a V." },
  { id: 2, text: "¿Qué representa la resistencia (R) en un circuito eléctrico?", options: ["La fuerza que empuja a los electrones", "La cantidad de energía almacenada", "La oposición al paso de los electrones"], correct: 2, exp: "La resistencia se opone al paso de la corriente; se mide en ohmios (Ω)." },
  { id: 3, text: "Si aumentas mucho la resistencia de la bombilla, ¿qué le ocurre al brillo?", options: ["Aumenta, brilla más", "Disminuye, brilla menos", "Parpadea"], correct: 1, exp: "Con más R pasa menos corriente y la potencia P = V²/R es menor." },
  { id: 4, text: "¿Cuál es la unidad de medida de la Intensidad de Corriente?", options: ["Amperios (A)", "Voltios (V)", "Vatios (W)"], correct: 0, exp: "Intensidad en amperios (A), tensión en voltios (V) y potencia en vatios (W)." },
  { id: 5, text: "En este circuito, si el voltaje es 0 V, ¿qué ocurre con los electrones?", options: ["Se mueven a velocidad constante", "Dejan de avanzar por el circuito", "Cambian de dirección"], correct: 1, exp: "Sin tensión no hay nada que los empuje: I = 0/R = 0." },
  { id: 6, text: "Dos bombillas están en SERIE. Si quitas una, ¿qué le pasa a la otra?", options: ["Brilla más", "Se apaga", "Sigue igual"], correct: 1, exp: "En serie solo hay un camino: si se abre en un punto, deja de circular corriente por todo el circuito." },
  { id: 7, text: "Dos bombillas están en PARALELO. Si se funde una, ¿qué le pasa a la otra?", options: ["Se apaga", "Sigue encendida", "Explota"], correct: 1, exp: "Cada rama en paralelo es un camino independiente conectado a la misma tensión." },
  { id: 8, text: "¿Cuál es la resistencia equivalente de 10 Ω y 20 Ω en serie?", options: ["30 Ω", "6,67 Ω", "200 Ω", "10 Ω"], correct: 0, exp: "En serie se suman: Req = R₁ + R₂ = 30 Ω." },
  { id: 9, text: "¿Cuál es la resistencia equivalente de dos resistencias de 10 Ω en paralelo?", options: ["20 Ω", "10 Ω", "5 Ω", "100 Ω"], correct: 2, exp: "1/Req = 1/10 + 1/10 → Req = 5 Ω. En paralelo la Req es menor que la menor de ellas." },
  { id: 10, text: "En un circuito en serie, la intensidad de corriente...", options: ["Es la misma en todos los elementos", "Se reparte entre los elementos", "Solo circula por el primero"], correct: 0, exp: "En serie la misma corriente atraviesa todo; lo que se reparte es la tensión." },
  { id: 11, text: "En un circuito en paralelo, la tensión (voltaje)...", options: ["Se reparte entre las ramas", "Es la misma en todas las ramas", "Es cero en la última rama"], correct: 1, exp: "Todas las ramas están conectadas a los mismos dos puntos: misma tensión. Lo que se reparte es la intensidad." },
  { id: 12, text: "¿Por qué las lámparas y enchufes de una casa están conectados en paralelo?", options: ["Para que gasten menos", "Para que cada aparato funcione por separado con la misma tensión (230 V)", "Porque es más barato el cable"], correct: 1, exp: "Así puedes apagar uno sin apagar los demás y todos reciben 230 V." },
  { id: 13, text: "Si el interruptor está abierto...", options: ["El circuito está cerrado y circula corriente", "El circuito está abierto y no circula corriente", "La corriente pasa más deprisa"], correct: 1, exp: "Un interruptor abierto corta el camino: es como un hueco en el cable." },
  { id: 14, text: "Con la misma pila, ¿qué ocurre si pones más bombillas en SERIE?", options: ["Brillan menos", "Brillan más", "Brillan igual"], correct: 0, exp: "Aumenta la resistencia total, baja la corriente y cada bombilla recibe menos tensión." },
  { id: 15, text: "Con la misma pila, ¿qué ocurre si pones más bombillas en PARALELO?", options: ["Brillan menos", "Brillan igual, pero la pila se gasta antes", "Se apagan todas"], correct: 1, exp: "Cada una recibe la tensión de la pila, pero la corriente total aumenta y la pila dura menos." },
  { id: 16, text: "Una batería de 2000 mAh alimenta un aparato que consume 0,5 A (500 mA). ¿Cuánto dura aproximadamente?", options: ["1 hora", "4 horas", "10 horas", "40 horas"], correct: 1, exp: "t = capacidad / I = 2000 mAh / 500 mA = 4 h." },
  { id: 17, text: "¿En qué unidad se suele indicar la capacidad (carga) de una batería?", options: ["Voltios (V)", "Ohmios (Ω)", "Miliamperios hora (mAh)", "Grados (°C)"], correct: 2, exp: "mAh o Ah: la corriente que puede dar durante una hora." },
  { id: 18, text: "Si un aparato consume el doble de corriente, la batería dura...", options: ["El doble", "La mitad", "Lo mismo"], correct: 1, exp: "t = Q / I: si I se duplica, el tiempo se reduce a la mitad." },
  { id: 19, text: "¿Qué es un cortocircuito?", options: ["Un circuito muy corto", "Unir los polos de la pila con algo de resistencia casi nula", "Un interruptor abierto"], correct: 1, exp: "Al no haber casi resistencia, la intensidad se dispara (I = V/R con R ≈ 0)." },
  { id: 20, text: "¿Por qué una batería puede calentarse e incluso explotar en un cortocircuito?", options: ["Porque se queda sin voltaje", "Porque la corriente enorme calienta su resistencia interna (efecto Joule)", "Porque entra aire en la pila"], correct: 1, exp: "P = I²·r: con una corriente enorme, la resistencia interna genera mucho calor. En las de litio puede provocar fuego o explosión." },
  { id: 21, text: "Si conectas en serie dos pilas de 1,5 V bien orientadas, la tensión total es...", options: ["1,5 V", "3 V", "0 V", "2,25 V"], correct: 1, exp: "Pilas en serie: las tensiones se suman." },
  { id: 22, text: "Si conectas dos pilas iguales en PARALELO...", options: ["Se suma la tensión", "La tensión es la misma, pero duran más (se suma la capacidad)", "Se anulan"], correct: 1, exp: "En paralelo la tensión no cambia y la capacidad se suma: el conjunto dura más." },
  { id: 23, text: "Pones dos pilas de 4,5 V en serie, pero una está al revés (enfrentadas). ¿Qué tensión hay?", options: ["9 V", "4,5 V", "0 V"], correct: 2, exp: "Sus tensiones se oponen: 4,5 − 4,5 = 0 V. Nada se enciende." },
  { id: 24, text: "Una batería de coche es de 12 V y 60 Ah. ¿Cuánta energía almacena?", options: ["72 Wh", "720 Wh", "5 Wh", "60 Wh"], correct: 1, exp: "E = V·Q = 12 V · 60 Ah = 720 Wh." },
  { id: 25, text: "¿Para qué sirve un fusible en un circuito?", options: ["Para que la bombilla brille más", "Para cortar el circuito si pasa demasiada corriente", "Para guardar energía"], correct: 1, exp: "Se funde a propósito cuando la corriente es excesiva y así protege la instalación (por ejemplo, en un cortocircuito)." },
  { id: 26, text: "Una bombilla de 4,5 V se conecta a tres pilas de 4,5 V en serie (13,5 V). ¿Qué es lo más probable?", options: ["Que se funda", "Que brille menos", "Que no le pase nada"], correct: 0, exp: "Recibe el triple de tensión: la corriente y la potencia aumentan mucho y el filamento se funde." },
  { id: 27, text: "En el motor de una maqueta, si aumentas la tensión de la pila (sin pasarte)...", options: ["Gira más despacio", "Gira más deprisa", "Se para"], correct: 1, exp: "Más tensión → más corriente → más potencia: el motor gira más rápido." },
  { id: 28, text: "¿Qué potencia consume una bombilla de 10 Ω conectada a 12 V?", options: ["1,2 W", "14,4 W", "120 W", "22 W"], correct: 1, exp: "P = V²/R = 144/10 = 14,4 W." },
];

// ─── Utilidades ─────────────────────────────────────────────────────────────
const FONDO = '#0f172a';
const CABLE = '#475569';
const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toFixed(d).replace('.', ',') : '∞');
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const paralelo2 = (a, b) => (!Number.isFinite(a) ? b : !Number.isFinite(b) ? a : (a === 0 || b === 0) ? 0 : (a * b) / (a + b));
// Velocidad de la animación de electrones según la intensidad
const vel = (I) => (I <= 1e-6 ? 0 : Math.min(9, 0.4 + I * 1.6));
// Brillo de una bombilla según su potencia (ref. en vatios)
const brilloDe = (P, ref = 20) => clamp01(Math.sqrt(Math.max(0, P) / ref));

const duracionTexto = (horas) => {
  if (!Number.isFinite(horas)) return '—';
  if (horas < 1 / 60) return `${Math.max(1, Math.round(horas * 3600))} s`;
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  if (horas < 48) { const h = Math.floor(horas); const m = Math.round((horas - h) * 60); return m ? `${h} h ${m} min` : `${h} h`; }
  return `${fmt(horas / 24, 1)} días`;
};

// Sonidos sintetizados (sin ficheros), respetando el silencio común de Pikt
// cristal = true → estallido corto y agudo (bombilla)
function sonidoExplosion(cristal = false) {
  if (!sonidoActivo()) return;
  try {
    despertarAudio();
    const c = window.gameAudioCtx; if (!c) return;
    const len = Math.floor(c.sampleRate * (cristal ? 0.45 : 1.3));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, cristal ? 4 : 2.4);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = cristal ? 'highpass' : 'lowpass'; f.frequency.value = cristal ? 1800 : 800;
    const g = c.createGain(); g.gain.value = 0.9;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
  } catch { /* sin audio */ }
}
// Fases de la animación (una por tramo de cable): cada fotograma avanza según su velocidad
function useFases(vels) {
  const ref = useRef(vels);
  ref.current = vels;
  const [fases, setFases] = useState(() => vels.map(() => 0));
  useEffect(() => {
    let id;
    const paso = () => {
      setFases((f) => ref.current.map((v, i) => ((((f[i] || 0) + v) % 400) + 400) % 400));
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []);
  return fases;
}

// Temperatura de una pila: se calienta con (I / Imax)² y se enfría hacia 25 °C.
// A 130 °C explota (onExplota se llama una vez hasta reiniciar).
function useTemperatura(ratio, activo, onExplota) {
  const [temp, setTemp] = useState(25);
  const t = useRef(25), r = useRef(0), cb = useRef(onExplota), hecho = useRef(false);
  r.current = activo ? ratio : 0;
  cb.current = onExplota;
  useEffect(() => {
    const id = setInterval(() => {
      const k = r.current;
      let n = t.current + 0.1 * (3 * k * k - 0.15 * (t.current - 25));
      n = Math.min(160, n);
      if (Math.abs(n - t.current) < 0.005) return;
      t.current = n; setTemp(n);
      if (n >= 130 && !hecho.current) { hecho.current = true; cb.current?.(); }
    }, 100);
    return () => clearInterval(id);
  }, []);
  const reiniciar = () => { t.current = 25; hecho.current = false; setTemp(25); };
  return [temp, reiniciar];
}

// Calor de las bombillas (0 → 1). Si una recibe más potencia de la que aguanta (pmax),
// se calienta (más deprisa cuanto mayor es el exceso) y al llegar a 1 explota: onRompe([índices]).
// rotas[i] = true → esa bombilla ya está rota y no cuenta.
function useCalorBombillas(potencias, rotas, pmax, onRompe) {
  const [calor, setCalor] = useState([]);
  const st = useRef({});
  st.current = { P: potencias, R: rotas, cb: onRompe };
  const cRef = useRef([]);
  useEffect(() => {
    const id = setInterval(() => {
      const { P, R, cb } = st.current;
      const rompe = [];
      let cambio = false;
      const nc = P.map((p, i) => {
        const c0 = cRef.current[i] || 0;
        let c;
        if (R[i]) c = 0;
        else {
          const k = p / pmax;
          c = k > 1 ? Math.min(1, c0 + 0.015 * (k - 1) + 0.01) : Math.max(0, c0 - 0.04);
          if (c >= 1) { rompe.push(i); c = 0; }
        }
        if (c !== c0) cambio = true;
        return c;
      });
      if (cambio) { cRef.current = nc; setCalor(nc); }
      if (rompe.length) { sonidoExplosion(true); cb?.(rompe); }
    }, 100);
    return () => clearInterval(id);
  }, [pmax]);
  return calor;
}

// ¿Los puntos animados muestran la corriente (sentido convencional, de + a −) o los electrones (al revés)?
const ElectronesCtx = createContext({ electrones: false, setElectrones: () => {} });

const ESTILOS = `
.ohm-flash{transform-box:fill-box;transform-origin:center;animation:ohmFlash .7s ease-out forwards}
.ohm-flash2{transform-box:fill-box;transform-origin:center;animation:ohmFlash 1.1s ease-out forwards}
@keyframes ohmFlash{0%{transform:scale(.2);opacity:1}100%{transform:scale(3.5);opacity:0}}
.ohm-trozo{transform-box:fill-box;transform-origin:center;animation:ohmTrozo 1.1s ease-out forwards}
@keyframes ohmTrozo{0%{transform:translate(0,0) rotate(0deg);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
.ohm-humo{transform-box:fill-box;transform-origin:center;opacity:0;animation:ohmHumo 2.4s ease-out infinite}
@keyframes ohmHumo{0%{transform:translateY(0) scale(.5);opacity:.75}100%{transform:translateY(-70px) scale(2.2);opacity:0}}
.ohm-temblor{animation:ohmTemblor .12s linear infinite}
@keyframes ohmTemblor{0%{transform:translate(0,0)}25%{transform:translate(1.5px,-1px)}50%{transform:translate(-1.5px,1px)}75%{transform:translate(1px,1.5px)}100%{transform:translate(0,0)}}
.ohm-sacudida{animation:ohmSacudida .5s linear}
@keyframes ohmSacudida{0%,100%{transform:translate(0,0)}20%{transform:translate(-8px,4px)}40%{transform:translate(7px,-5px)}60%{transform:translate(-5px,-3px)}80%{transform:translate(4px,3px)}}
.ohm-parpadeo{animation:ohmParpadeo 1s steps(2) infinite}
@keyframes ohmParpadeo{50%{opacity:.35}}
`;

// ─── Piezas del circuito en SVG ──────────────────────────────────────────────
// Todas se dibujan sobre el cable (que pasa por y = 0 en coordenadas locales).

function Explosion({ x, y, escala = 1 }) {
  const trozos = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
    const d = 60 + Math.random() * 80;
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, c: ['#f97316', '#facc15', '#94a3b8', '#ef4444'][i % 4], w: 3 + Math.random() * 6 };
  }), []);
  return (
    <g transform={`translate(${x},${y}) scale(${escala})`} pointerEvents="none">
      <circle r="40" fill="#fff7ae" className="ohm-flash" />
      <circle r="28" fill="#f97316" className="ohm-flash2" />
      {trozos.map((t, i) => (
        <rect key={i} x={-t.w / 2} y={-t.w / 2} width={t.w} height={t.w} fill={t.c} className="ohm-trozo" style={{ '--dx': `${t.dx}px`, '--dy': `${t.dy}px` }} />
      ))}
      {[0, 1, 2].map((i) => <circle key={'h' + i} cx={(i - 1) * 12} cy={-10} r={12} fill="#64748b" className="ohm-humo" style={{ animationDelay: `${0.4 + i * 0.6}s` }} />)}
    </g>
  );
}

function Humo({ x, y, fuerte }) {
  return (
    <g transform={`translate(${x},${y})`} pointerEvents="none">
      {[0, 1].map((i) => <circle key={i} cx={(i - 0.5) * 10} r={fuerte ? 9 : 6} fill="#94a3b8" className="ohm-humo" style={{ animationDelay: `${i * 1.1}s` }} />)}
    </g>
  );
}

// Pila: el polo + mira hacia +x local. rot gira la pieza (‑90 = + arriba).
function Pila({ x, y, rot = 0, carga = 1, temp = 25, explotada, escala = 1 }) {
  const c = clamp01((temp - 40) / 80);
  const hinchar = 1 + clamp01((temp - 75) / 55) * 0.4;
  const borde = c > 0 ? `rgb(${Math.round(203 + 52 * c)},${Math.round(213 - 145 * c)},${Math.round(225 - 157 * c)})` : '#cbd5e1';
  const relleno = carga > 0.5 ? '#22c55e' : carga > 0.2 ? '#eab308' : '#ef4444';
  return (
    <g transform={`translate(${x},${y})`}>
      <g transform={`rotate(${rot}) scale(${escala})`}>
        <rect x="-34" y="-18" width="68" height="36" fill={FONDO} />
        {explotada ? (
          <g>
            <path d="M-28,-10 L-12,-14 L-4,-4 L-16,12 L-28,10 Z" fill="#292524" stroke="#57534e" />
            <path d="M6,-12 L26,-8 L28,8 L10,13 L2,2 Z" fill="#292524" stroke="#57534e" />
          </g>
        ) : (
          <g className={temp > 70 ? 'ohm-temblor' : undefined}>
            <g transform={`scale(1,${hinchar})`}>
              <rect x="-28" y="-13" width="56" height="26" rx="4" fill="#1e293b" stroke={borde} strokeWidth="2" />
              <rect x="-26" y="-11" width={52 * clamp01(carga)} height="22" rx="2" fill={relleno} opacity="0.8" />
              {c > 0 && <rect x="-28" y="-13" width="56" height="26" rx="4" fill="#ef4444" opacity={c * 0.45} />}
              <rect x="28" y="-6" width="5" height="12" fill="#cbd5e1" />
              <text x="19" y="5" fill="#fff" fontSize="14" fontWeight="bold" textAnchor="middle">+</text>
              <text x="-19" y="5" fill="#fff" fontSize="14" fontWeight="bold" textAnchor="middle">−</text>
            </g>
          </g>
        )}
      </g>
      {!explotada && temp > 60 && <Humo x={0} y={-20 * escala} fuerte={temp > 90} />}
      {explotada && <Explosion x={0} y={0} />}
    </g>
  );
}

// Bombilla. vertical: el cable va de arriba abajo (rodea el cristal por la derecha).
// calor (0-1): se sobrecalienta (más blanca, tiembla, humo). fundida: ha explotado (cristal roto).
function Bombilla({ x, y, brillo = 0, fundida, quitada, vertical, gid, onClick, titulo, calor = 0 }) {
  const encendida = brillo > 0.01 && !fundida && !quitada;
  const cal = encendida ? calor : 0;
  return (
    <g transform={`translate(${x},${y})`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      {titulo && <title>{titulo}</title>}
      {vertical && (
        <>
          <rect x="-5" y="-46" width="10" height="68" fill={FONDO} />
          <path d="M0,-46 V-42 H24 V0 H10" fill="none" stroke={CABLE} strokeWidth="6" strokeLinejoin="round" />
          <line x1="0" y1="22" x2="0" y2="6" stroke={CABLE} strokeWidth="6" />
        </>
      )}
      {onClick && <rect x="-22" y="-44" width="44" height="58" fill="transparent" />}
      {encendida && <circle cy="-20" r={16 + brillo * 46 + cal * 25} fill={`url(#${gid})`} opacity={brillo} />}
      {cal > 0.15 && <circle cy="-20" r={18 + cal * 14} fill="#ffffff" opacity={cal * 0.5} className="ohm-parpadeo" />}
      <rect x="-10" y="-6" width="20" height="12" rx="2" fill="#64748b" stroke="#94a3b8" />
      {quitada ? (
        <path d="M-7,-6 C-7,-10 -15,-14 -15,-22 A15,15 0 1 1 15,-22 C15,-14 7,-10 7,-6" fill="none" stroke="#64748b" strokeDasharray="3 3" />
      ) : fundida ? (
        <>
          <path d="M-7,-6 C-7,-10 -15,-14 -15,-20 L-11,-25 L-7,-17 L-2,-27 L3,-18 L8,-29 L15,-20 C15,-14 7,-10 7,-6 Z" fill="#1e293b" stroke="#57534e" strokeWidth="1.5" />
          <path d="M-5,-6 L-3,-20 L-1,-17 M5,-6 L3,-21 L1,-24" fill="none" stroke="#78716c" strokeWidth="1.5" />
          <Explosion x={0} y={-20} escala={0.45} />
        </>
      ) : (
        <g className={cal > 0.35 ? 'ohm-temblor' : undefined}>
          <path d="M-7,-6 C-7,-10 -15,-14 -15,-22 A15,15 0 1 1 15,-22 C15,-14 7,-10 7,-6 Z"
            fill={encendida ? `rgba(${254},${Math.round(240 + 15 * cal)},${Math.round(138 + 117 * cal)},${0.35 + 0.65 * brillo})` : 'rgba(226,232,240,0.22)'}
            stroke={cal > 0.15 ? '#f97316' : '#94a3b8'} strokeWidth="1.5" />
          <path d="M-5,-6 L-3,-24 L3,-24 L5,-6" fill="none" stroke={cal > 0.15 ? '#ffffff' : encendida ? '#f59e0b' : '#78716c'} strokeWidth="1.8" />
        </g>
      )}
      {cal > 0.5 && <Humo x={0} y={-40} fuerte={cal > 0.8} />}
    </g>
  );
}

function Interruptor({ x, y, rot = 0, abierto, onClick }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <title>{abierto ? 'Interruptor abierto (pulsa para cerrarlo)' : 'Interruptor cerrado (pulsa para abrirlo)'}</title>
      <rect x="-28" y="-30" width="56" height="44" fill="transparent" />
      <rect x="-21" y="-8" width="42" height="16" fill={FONDO} />
      <line x1="-16" y1="0" x2="16" y2="0" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" transform={abierto ? 'rotate(-35,-16,0)' : undefined} />
      <circle cx="-16" r="4.5" fill="#cbd5e1" />
      <circle cx="16" r="4.5" fill="#cbd5e1" />
    </g>
  );
}

function Resistencia({ x, y, rot = 0, caliente = 0 }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x="-22" y="-10" width="44" height="20" fill={FONDO} />
      <line x1="-22" y1="0" x2="-16" y2="0" stroke={CABLE} strokeWidth="6" />
      <line x1="16" y1="0" x2="22" y2="0" stroke={CABLE} strokeWidth="6" />
      <rect x="-16" y="-8" width="32" height="16" rx="2" fill={`rgba(239,68,68,${0.1 + 0.6 * caliente})`} stroke="#f87171" strokeWidth="2.5" />
    </g>
  );
}

function Motor({ x, y, rot = 0, angulo = 0 }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <circle r="19" fill={FONDO} />
      <circle r="16" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2.5" />
      <text y="6" fill="#c4b5fd" fontSize="16" fontWeight="bold" textAnchor="middle">M</text>
      <g transform={`translate(0,-30) rotate(${angulo})`}>
        {[0, 120, 240].map((a) => <ellipse key={a} cx="0" cy="-8" rx="4" ry="8" fill="#a78bfa" opacity="0.85" transform={`rotate(${a})`} />)}
        <circle r="3" fill="#e9d5ff" />
      </g>
      <line x1="0" y1="-16" x2="0" y2="-27" stroke="#a78bfa" strokeWidth="2" />
    </g>
  );
}

function Hueco({ x, y, rot = 0 }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x="-24" y="-8" width="48" height="16" fill={FONDO} />
      <circle cx="-18" r="4" fill="#64748b" />
      <circle cx="18" r="4" fill="#64748b" />
      <rect x="-14" y="-10" width="28" height="20" rx="4" fill="none" stroke="#64748b" strokeDasharray="3 3" />
    </g>
  );
}

function Amperimetro({ x, y, I }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r="17" fill="#052e16" stroke="#4ade80" strokeWidth="2.5" />
      <text y="6" fill="#4ade80" fontSize="16" fontWeight="bold" textAnchor="middle">A</text>
      <text x="24" y="-10" fill="#4ade80" fontSize="13" fontWeight="bold">{fmt(I)} A</text>
    </g>
  );
}

// Tramo de cable animado. Los trazados van en el sentido convencional de la corriente (de + a −):
// la corriente avanza con el trazado (dashoffset negativo); los electrones, al revés.
function Tramo({ d, fase, activo }) {
  const { electrones } = useContext(ElectronesCtx);
  return (
    <>
      <path d={d} fill="none" stroke={CABLE} strokeWidth="6" strokeLinejoin="round" />
      {activo && <path d={d} fill="none" stroke={electrones ? '#38bdf8' : '#facc15'} strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 19.9" strokeDashoffset={electrones ? fase : -fase} />}
    </>
  );
}

function Brillo({ gid }) {
  return (
    <radialGradient id={gid} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
      <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
    </radialGradient>
  );
}

function Leyenda() {
  const { electrones, setElectrones } = useContext(ElectronesCtx);
  return (
    <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem', margin: '0.5rem 0 0' }}>
      {electrones ? (
        <><span style={{ color: '#0ea5e9', fontWeight: 'bold' }}>●</span> Los puntos azules son los <b>electrones</b>: salen del polo − y van hacia el +, al revés que la corriente <b style={{ color: '#ef4444' }}>I</b>.</>
      ) : (
        <><span style={{ color: '#eab308', fontWeight: 'bold' }}>●</span> Los puntos amarillos muestran la <b>corriente</b> <b style={{ color: '#ef4444' }}>I</b>: sale del polo + de la pila y vuelve por el −.</>
      )}
      <label style={{ marginLeft: 10, cursor: 'pointer', whiteSpace: 'nowrap', color: '#334155', fontWeight: 600 }}>
        <input type="checkbox" checked={electrones} onChange={(e) => setElectrones(e.target.checked)} /> Ver los electrones
      </label>
    </div>
  );
}

// ─── Elementos de interfaz ──────────────────────────────────────────────────
function Medidor({ etq, valor, unidad, color }) {
  return (
    <div style={{ textAlign: 'center', minWidth: '120px', padding: '0.6rem', backgroundColor: '#0f172a', borderRadius: '8px', border: `2px solid ${color}`, flex: '1 1 120px', maxWidth: 200 }}>
      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 'bold' }}>{etq}</span>
      <div style={{ fontSize: '1.6rem', fontFamily: 'monospace', color, fontWeight: 'bold' }}>
        {valor} <span style={{ fontSize: '0.9rem', color: '#64748b' }}>{unidad}</span>
      </div>
    </div>
  );
}
const Medidores = ({ children }) => (
  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', backgroundColor: '#1e293b', padding: '0.8rem', color: '#fff', flexWrap: 'wrap' }}>{children}</div>
);
const Lienzo = ({ children, sacudida }) => (
  <div className={sacudida ? 'ohm-sacudida' : undefined} style={{ position: 'relative', width: '100%', backgroundColor: FONDO, borderRadius: '12px', border: '4px solid #334155', overflow: 'hidden' }}>{children}</div>
);
const Panel = ({ titulo, children, fondo = '#f8fafc', borde = '#cbd5e1' }) => (
  <div style={{ backgroundColor: fondo, padding: '1rem 1.1rem', borderRadius: '12px', border: `1px solid ${borde}` }}>
    {titulo && <h3 style={{ margin: '0 0 0.8rem 0', color: '#1e293b', fontSize: '1.1rem', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.4rem' }}>{titulo}</h3>}
    {children}
  </div>
);
function Deslizador({ etq, valor, set, min, max, step = 1, unidad, color = '#3b82f6' }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontWeight: 600, fontSize: '0.95rem' }}>
        {etq} <span style={{ color }}>{fmt(valor, step < 1 ? 1 : 0)} {unidad}</span>
      </label>
      <input type="range" min={min} max={max} step={step} value={valor} onChange={(e) => set(Number(e.target.value))} style={{ width: '100%', cursor: 'pointer', accentColor: color }} />
    </div>
  );
}
const boton = (activo, color = '#d97706') => ({
  padding: '0.5rem 0.9rem', borderRadius: 10, border: `2px solid ${color}`, background: activo ? color : 'white', color: activo ? 'white' : color,
  fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem',
});
const Formula = ({ nombre, f }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: '#fff', padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #fcd34d' }}>
    <span style={{ fontWeight: 'bold', color: '#475569', fontSize: '0.9rem' }}>{nombre}</span>
    <code style={{ fontSize: '1rem', color: '#d97706', fontWeight: 'bold', textAlign: 'right' }}>{f}</code>
  </div>
);
const Formulas = ({ lista }) => (
  <Panel titulo="📐 Fórmulas" fondo="#fef3c7" borde="#fde68a">
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>{lista.map(([n, f]) => <Formula key={n} nombre={n} f={f} />)}</div>
  </Panel>
);
const Aviso = ({ tipo = 'info', children }) => {
  const c = { info: ['#eff6ff', '#1e40af', '#93c5fd'], ok: ['#f0fdf4', '#166534', '#86efac'], mal: ['#fef2f2', '#991b1b', '#fca5a5'], ojo: ['#fffbeb', '#92400e', '#fcd34d'] }[tipo];
  return <div style={{ background: c[0], color: c[1], border: `1px solid ${c[2]}`, borderRadius: 10, padding: '0.6rem 0.9rem', fontWeight: 600, fontSize: '0.92rem' }}>{children}</div>;
};
const Columnas = ({ izq, der }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', padding: '1.25rem', gap: '1.5rem' }}>
    <div style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>{izq}</div>
    <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>{der}</div>
  </div>
);

// Bombillas de las pestañas Ohm, Serie/paralelo y Batería: aguantan hasta 30 W
const BOMBILLA_PMAX_OHM = 30;
function AvisoBombilla({ rota, calor, P, pmax, onCambiar, nombre = 'La bombilla' }) {
  if (rota) return (
    <Aviso tipo="mal">
      💥 ¡{nombre} ha explotado! Recibía más potencia de la que aguanta ({pmax} W): el filamento se calienta tanto que el cristal revienta y el circuito queda abierto.
      {onCambiar && <button onClick={onCambiar} style={{ ...boton(true, '#d97706'), marginLeft: 8, padding: '0.25rem 0.7rem' }}>💡 Poner una bombilla nueva</button>}
    </Aviso>
  );
  if (calor > 0.02) return <Aviso tipo="ojo"><span className="ohm-parpadeo">🔥</span> {nombre} se está sobrecalentando: recibe {fmt(P, 1)} W y solo aguanta {pmax} W. ¡Baja la tensión, sube la resistencia o abre el interruptor!</Aviso>;
  return null;
}

// ═══ 1. Ley de Ohm ══════════════════════════════════════════════════════════
function TabOhm() {
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(10);
  const [abierto, setAbierto] = useState(false);
  const [rota, setRota] = useState(false);
  const current = abierto || rota ? 0 : voltage / resistance;
  const power = voltage * current;
  const [fase] = useFases([vel(current)]);
  const brillo = brilloDe(power);
  const [calor = 0] = useCalorBombillas([power], [rota], BOMBILLA_PMAX_OHM, () => setRota(true));

  return (
    <>
      <Medidores>
        <Medidor etq="Voltaje (V)" valor={fmt(voltage)} unidad="V" color="#60a5fa" />
        <Medidor etq="Resistencia (R)" valor={fmt(resistance)} unidad="Ω" color="#f87171" />
        <Medidor etq="Corriente (I)" valor={fmt(current)} unidad="A" color="#4ade80" />
        <Medidor etq="Potencia (P)" valor={fmt(power)} unidad="W" color="#facc15" />
      </Medidores>
      <Columnas
        izq={<>
          <Lienzo>
            <svg width="100%" viewBox="0 0 600 340" style={{ display: 'block' }}>
              <defs><Brillo gid="ohmG1" /></defs>
              <Tramo d="M150,250 V100 H450 V250 H150" fase={fase} activo={current > 0} />
              <Pila x={150} y={175} rot={-90} escala={1.25} />
              <text x={110} y={180} fill="#60a5fa" fontSize="16" fontWeight="bold" textAnchor="end">{voltage} V</text>
              <Interruptor x={300} y={100} abierto={abierto} onClick={() => setAbierto((a) => !a)} />
              <text x={300} y={70} fill="#94a3b8" fontSize="12" textAnchor="middle">interruptor</text>
              <Bombilla x={450} y={175} vertical brillo={brillo} gid="ohmG1" calor={calor} fundida={rota}
                onClick={rota ? () => setRota(false) : undefined} titulo={rota ? 'Pulsa para poner una bombilla nueva' : undefined} />
              <text x={485} y={180} fill="#f87171" fontSize="16" fontWeight="bold">{resistance} Ω</text>
              {current > 0 && (
                <g transform="translate(300,268)">
                  <line x1="20" y1="0" x2="-20" y2="0" stroke="#ef4444" strokeWidth="3" />
                  <polygon points="-20,-5 -20,5 -28,0" fill="#ef4444" />
                  <text x="0" y="22" fill="#ef4444" fontSize="13" fontWeight="bold" textAnchor="middle">I</text>
                </g>
              )}
              {(abierto || rota) && <text x={300} y={320} fill="#fca5a5" fontSize="14" fontWeight="bold" textAnchor="middle">Circuito abierto: no circula corriente</text>}
            </svg>
          </Lienzo>
          <AvisoBombilla rota={rota} calor={calor} P={power} pmax={BOMBILLA_PMAX_OHM} onCambiar={() => setRota(false)} />
          <Leyenda />
        </>}
        der={<>
          <Panel titulo="🎛️ Controles">
            <Deslizador etq="Voltaje de la pila (V):" valor={voltage} set={setVoltage} min={0} max={24} unidad="V" />
            <Deslizador etq="Resistencia de la bombilla (R):" valor={resistance} set={setResistance} min={1} max={100} unidad="Ω" color="#ef4444" />
            <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '-0.6rem', marginBottom: '0.8rem' }}>💡 La bombilla aguanta hasta {BOMBILLA_PMAX_OHM} W. Si recibe más, se calienta… ¡y explota!</div>
            <button onClick={() => setAbierto((a) => !a)} style={{ ...boton(!abierto, '#16a34a'), width: '100%' }}>
              {abierto ? '🔴 Interruptor abierto · pulsa para cerrar' : '🟢 Interruptor cerrado · pulsa para abrir'}
            </button>
          </Panel>
          <Formulas lista={[['Ley de Ohm', 'I = V / R'], ['Tensión', 'V = I · R'], ['Potencia', 'P = V · I = V² / R']]} />
        </>}
      />
    </>
  );
}

// ═══ 2. Serie y paralelo ════════════════════════════════════════════════════
function TabSerieParalelo() {
  const [V, setV] = useState(12);
  const [modo, setModo] = useState('serie');
  const [n, setN] = useState(3);
  const [Rs, setRs] = useState([10, 10, 10]);
  const [quitadas, setQuitadas] = useState([false, false, false]);
  const [abierto, setAbierto] = useState(false);
  const [rotas, setRotas] = useState([false, false, false]);
  const idx = Array.from({ length: n }, (_, i) => i);
  const fuera = (i) => quitadas[i] || rotas[i]; // quitada o explotada → ese camino está abierto

  const c = useMemo(() => {
    const Ib = [0, 0, 0], Vb = [0, 0, 0];
    let I = 0, Req;
    if (modo === 'serie') {
      Req = idx.reduce((s, i) => s + Rs[i], 0);
      const cortado = abierto || idx.some(fuera);
      I = cortado ? 0 : V / Req;
      idx.forEach((i) => { Ib[i] = I; Vb[i] = I * Rs[i]; });
    } else {
      const pres = idx.filter((i) => !fuera(i));
      Req = pres.length ? 1 / pres.reduce((s, i) => s + 1 / Rs[i], 0) : Infinity;
      if (!abierto) pres.forEach((i) => { Ib[i] = V / Rs[i]; Vb[i] = V; });
      I = Ib.reduce((a, b) => a + b, 0);
    }
    const Pb = Ib.map((x, i) => x * Vb[i]);
    return { I, Ib, Vb, Pb, Req, P: Pb.reduce((a, b) => a + b, 0) };
  }, [V, modo, n, Rs, quitadas, rotas, abierto]); // eslint-disable-line react-hooks/exhaustive-deps
  const calor = useCalorBombillas(c.Pb.slice(0, n), rotas, BOMBILLA_PMAX_OHM,
    (lista) => setRotas((r) => r.map((x, i) => x || lista.includes(i))));
  const calorMax = Math.max(0, ...calor);
  const iCaliente = calor.indexOf(calorMax);

  // Tramos de cable con su intensidad
  const tramos = [];
  if (modo === 'serie') {
    tramos.push({ d: 'M80,290 V70 H560 V290 H80', I: c.I });
  } else {
    const xs = n === 3 ? [270, 410, 550] : [320, 550];
    const resto = (k) => idx.slice(k).reduce((s, i) => s + c.Ib[i], 0);
    tramos.push({ d: 'M80,290 V70', I: c.I });
    idx.forEach((k) => {
      const prev = k === 0 ? 80 : xs[k - 1];
      tramos.push({ d: `M${prev},70 H${xs[k]}`, I: resto(k) });
      tramos.push({ d: `M${xs[k]},70 V290`, I: c.Ib[k] });
      tramos.push({ d: `M${xs[k]},290 H${prev}`, I: resto(k) });
    });
  }
  const fases = useFases(tramos.map((t) => vel(t.I)));
  const xsSerie = n === 3 ? [280, 390, 500] : [320, 470];
  const xsPar = n === 3 ? [270, 410, 550] : [320, 550];
  // Pulsar una bombilla: si está rota se cambia por una nueva; si no, se quita o se pone
  const alternarBombilla = (i) => {
    if (rotas[i]) { setRotas((r) => r.map((x, k) => (k === i ? false : x))); return; }
    setQuitadas((q) => q.map((x, k) => (k === i ? !x : x)));
  };
  const tituloB = (i) => (rotas[i] ? 'Pulsa para poner una bombilla nueva' : quitadas[i] ? 'Pulsa para enroscar la bombilla' : 'Pulsa para quitar la bombilla');

  return (
    <>
      <Medidores>
        <Medidor etq="Pila (V)" valor={fmt(V, 0)} unidad="V" color="#60a5fa" />
        <Medidor etq="R equivalente" valor={fmt(c.Req)} unidad="Ω" color="#f87171" />
        <Medidor etq="I total" valor={fmt(c.I)} unidad="A" color="#4ade80" />
        <Medidor etq="P total" valor={fmt(c.P)} unidad="W" color="#facc15" />
      </Medidores>
      <Columnas
        izq={<>
          <Lienzo>
            <svg width="100%" viewBox="0 0 640 350" style={{ display: 'block' }}>
              <defs><Brillo gid="ohmG2" /></defs>
              {tramos.map((t, i) => <Tramo key={modo + i} d={t.d} fase={fases[i] || 0} activo={t.I > 0} />)}
              <Pila x={80} y={180} rot={-90} escala={1.15} />
              <text x={42} y={185} fill="#60a5fa" fontSize="15" fontWeight="bold" textAnchor="end">{V} V</text>
              <Interruptor x={modo === 'serie' ? 170 : 160} y={70} abierto={abierto} onClick={() => setAbierto((a) => !a)} />
              <Amperimetro x={modo === 'serie' ? 200 : 170} y={290} I={c.I} />
              {modo === 'serie'
                ? idx.map((i) => (
                  <g key={i}>
                    <Bombilla key={modo} x={xsSerie[i]} y={70} brillo={brilloDe(c.Pb[i])} quitada={quitadas[i]} fundida={rotas[i]} calor={calor[i] || 0} gid="ohmG2"
                      onClick={() => alternarBombilla(i)} titulo={tituloB(i)} />
                    <text x={xsSerie[i]} y={96} fill="#f87171" fontSize="13" fontWeight="bold" textAnchor="middle">{Rs[i]} Ω</text>
                    <text x={xsSerie[i]} y={112} fill="#94a3b8" fontSize="11" textAnchor="middle">{fmt(c.Vb[i])} V</text>
                  </g>
                ))
                : idx.map((i) => (
                  <g key={i}>
                    <Bombilla key={modo} x={xsPar[i]} y={180} vertical brillo={brilloDe(c.Pb[i])} quitada={quitadas[i]} fundida={rotas[i]} calor={calor[i] || 0} gid="ohmG2"
                      onClick={() => alternarBombilla(i)} titulo={tituloB(i)} />
                    <text x={xsPar[i] - 20} y={210} fill="#f87171" fontSize="13" fontWeight="bold" textAnchor="end">{Rs[i]} Ω</text>
                    <text x={xsPar[i] - 20} y={226} fill="#4ade80" fontSize="11" textAnchor="end">{fmt(c.Ib[i])} A</text>
                  </g>
                ))}
              <text x={320} y={338} fill="#94a3b8" fontSize="12" textAnchor="middle">Pulsa una bombilla para quitarla o volver a ponerla</text>
            </svg>
          </Lienzo>
          {rotas.slice(0, n).some(Boolean)
            ? <AvisoBombilla rota nombre={`La bombilla ${rotas.findIndex(Boolean) + 1}`} pmax={BOMBILLA_PMAX_OHM} onCambiar={() => setRotas([false, false, false])} />
            : <AvisoBombilla calor={calorMax} P={c.Pb[iCaliente] || 0} nombre={`La bombilla ${iCaliente + 1}`} pmax={BOMBILLA_PMAX_OHM} />}
          <Leyenda />
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'center' }}>
              <thead><tr style={{ background: '#1e293b', color: 'white' }}><th style={{ padding: 6 }}>Bombilla</th><th>R (Ω)</th><th>V (V)</th><th>I (A)</th><th>P (W)</th><th>Estado</th></tr></thead>
              <tbody>
                {idx.map((i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: 5 }}>💡 {i + 1}</td><td>{Rs[i]}</td><td>{fmt(c.Vb[i])}</td><td>{fmt(c.Ib[i])}</td><td>{fmt(c.Pb[i])}</td>
                    <td>{rotas[i] ? '💥 explotada' : quitadas[i] ? 'quitada' : (calor[i] || 0) > 0.02 ? '🔥 sobrecalentada' : c.Ib[i] > 0 ? 'encendida' : 'apagada'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>}
        der={<>
          <Panel titulo="🎛️ Controles">
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <button onClick={() => setModo('serie')} style={boton(modo === 'serie')}>➡️ En serie</button>
              <button onClick={() => setModo('paralelo')} style={boton(modo === 'paralelo')}>🔀 En paralelo</button>
              <span style={{ flex: 1 }} />
              <button onClick={() => setN(2)} style={boton(n === 2, '#0891b2')}>2 💡</button>
              <button onClick={() => setN(3)} style={boton(n === 3, '#0891b2')}>3 💡</button>
            </div>
            <Deslizador etq="Voltaje de la pila:" valor={V} set={setV} min={0} max={24} unidad="V" />
            {idx.map((i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <Deslizador etq={`Bombilla ${i + 1}:`} valor={Rs[i]} set={(v) => setRs((r) => r.map((x, k) => (k === i ? v : x)))} min={5} max={50} unidad="Ω" color="#ef4444" />
                </div>
                <button onClick={() => alternarBombilla(i)} style={{ ...boton(quitadas[i] || rotas[i], rotas[i] ? '#d97706' : '#64748b'), marginBottom: '1rem', padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>{rotas[i] ? 'Nueva' : quitadas[i] ? 'Poner' : 'Quitar'}</button>
              </div>
            ))}
            <button onClick={() => setAbierto((a) => !a)} style={{ ...boton(!abierto, '#16a34a'), width: '100%' }}>
              {abierto ? '🔴 Interruptor abierto' : '🟢 Interruptor cerrado'}
            </button>
          </Panel>
          {modo === 'serie' ? (
            <Aviso tipo="info">➡️ <b>En serie</b> hay un solo camino: la <b>misma intensidad</b> pasa por todas las bombillas y la tensión de la pila <b>se reparte</b> entre ellas. Si quitas una, se apagan todas.</Aviso>
          ) : (
            <Aviso tipo="info">🔀 <b>En paralelo</b> cada bombilla tiene su camino: todas reciben la <b>misma tensión</b> y la intensidad total <b>se reparte</b> entre las ramas. Si quitas una, las demás siguen encendidas (pero la pila da más corriente y dura menos).</Aviso>
          )}
          <Formulas lista={[['Serie', 'Req = R₁ + R₂ + R₃'], ['Paralelo', '1/Req = 1/R₁ + 1/R₂ + 1/R₃'], ['Intensidad total', 'I = V / Req']]} />
        </>}
      />
    </>
  );
}

// ═══ 3. Monta tu circuito ═══════════════════════════════════════════════════
const PILA_V = 4.5, PILA_R = 0.5, PILA_IMAX = 2, BOMBILLA_PMAX = 12;
const COMP = {
  vacio: { nombre: 'Hueco', emoji: '⬜' },
  cable: { nombre: 'Cable', emoji: '➖' },
  pila: { nombre: 'Pila 4,5 V', emoji: '🔋' },
  bombilla: { nombre: 'Bombilla 10 Ω', emoji: '💡' },
  resistencia: { nombre: 'Resistencia 22 Ω', emoji: '▭' },
  motor: { nombre: 'Motor 6 Ω', emoji: '⚙️' },
  interruptor: { nombre: 'Interruptor', emoji: '🔘' },
};
// Huecos alrededor del circuito, en el sentido de las agujas del reloj (rot = sentido de avance)
const HUECOS = [
  { id: 'A', x: 100, y: 180, rot: -90 },
  { id: 'B', x: 220, y: 80, rot: 0 },
  { id: 'C', x: 350, y: 80, rot: 0 },
  { id: 'D', x: 470, y: 180, rot: 90 },
  { id: 'E', x: 350, y: 280, rot: 180 },
  { id: 'F', x: 220, y: 280, rot: 180 },
];
const HUECO_P = { id: 'P', x: 580, y: 180, rot: 90 }; // rama en paralelo con D
const IDS_HUECOS = ['A', 'B', 'C', 'D', 'E', 'F', 'P'];
const INICIAL = {
  A: { tipo: 'pila' }, B: { tipo: 'interruptor', abierto: true }, C: { tipo: 'bombilla' },
  D: { tipo: 'cable' }, E: { tipo: 'vacio' }, F: { tipo: 'cable' }, P: { tipo: 'bombilla' },
};
const RETOS = [
  { id: 'luz', txt: 'Enciende una bombilla' },
  { id: 'serie2', txt: 'Enciende dos bombillas en serie' },
  { id: 'par2', txt: 'Enciende dos bombillas en paralelo (activa la rama en paralelo)' },
  { id: 'motor', txt: 'Haz girar un motor controlado por un interruptor' },
  { id: 'enfrentadas', txt: 'Pon dos pilas enfrentadas (una girada) y comprueba que nada funciona' },
  { id: 'fundir', txt: 'Haz explotar una bombilla poniendo demasiadas pilas' },
  { id: 'boom', txt: 'Provoca un cortocircuito… y mira qué le pasa a la pila' },
];

const rDe = (s) => {
  if (!s) return Infinity;
  switch (s.tipo) {
    case 'cable': case 'pila': return 0;
    case 'interruptor': return s.abierto ? Infinity : 0;
    case 'bombilla': return s.fundida ? Infinity : 10;
    case 'resistencia': return 22;
    case 'motor': return 6;
    default: return Infinity;
  }
};

function TabMonta() {
  const [piezas, setPiezas] = useState(INICIAL);
  const [rama, setRama] = useState(false);
  const [sel, setSel] = useState('E');
  const [explotada, setExplotada] = useState(false);
  const [sacudida, setSacudida] = useState(false);
  const [hechos, setHechos] = useState({});

  const huecos = rama ? [...HUECOS, HUECO_P] : HUECOS;
  const enSerie = HUECOS.filter((h) => !(rama && h.id === 'D')).map((h) => h.id);

  const c = useMemo(() => {
    let V = 0, nP = 0, Rs = 0;
    enSerie.forEach((id) => {
      const s = piezas[id];
      if (s.tipo === 'pila') { nP++; V += s.inv ? -PILA_V : PILA_V; }
      Rs += rDe(s);
    });
    const Ra = rama ? rDe(piezas.D) : 0, Rb = rama ? rDe(piezas.P) : Infinity;
    const Rp = rama ? paralelo2(Ra, Rb) : 0;
    const Rext = Rs + Rp;
    const rInt = nP * PILA_R;
    const cerrado = Number.isFinite(Rext) && !explotada;
    const I = cerrado && nP > 0 ? Math.abs(V) / (Rext + rInt) : 0;
    let Ia = I, Ib = 0;
    if (rama) {
      if (I === 0) { Ia = 0; Ib = 0; }
      else if (Rp === 0) { const za = Ra === 0, zb = Rb === 0; Ia = za && zb ? I / 2 : za ? I : 0; Ib = I - Ia; }
      else { const Vp = I * Rp; Ia = Number.isFinite(Ra) ? Vp / Ra : 0; Ib = Number.isFinite(Rb) ? Vp / Rb : 0; }
    }
    const Ide = (id) => (id === 'P' ? Ib : (rama && id === 'D') ? Ia : I);
    const corto = nP > 0 && cerrado && V !== 0 && Rext < 0.5;
    return { V, nP, Rext, I, Ia, Ib, Ide, corto, signo: V >= 0 ? 1 : -1, ratio: I / PILA_IMAX };
  }, [piezas, rama, explotada]); // eslint-disable-line react-hooks/exhaustive-deps

  const [temp, reiniciarTemp] = useTemperatura(c.ratio, !explotada && c.nP > 0, () => {
    setExplotada(true); setSacudida(true); sonidoExplosion();
    setHechos((h) => ({ ...h, boom: true }));
    setTimeout(() => setSacudida(false), 600);
  });

  // Bombillas que reciben demasiada potencia → se calientan y explotan
  const potB = IDS_HUECOS.map((id) => (piezas[id].tipo === 'bombilla' && (id !== 'P' || rama) ? c.Ide(id) ** 2 * 10 : 0));
  const rotasB = IDS_HUECOS.map((id) => piezas[id].tipo === 'bombilla' && !!piezas[id].fundida);
  const calorB = useCalorBombillas(potB, rotasB, BOMBILLA_PMAX, (lista) => {
    setPiezas((p) => { const q = { ...p }; lista.forEach((i) => { const id = IDS_HUECOS[i]; q[id] = { ...q[id], fundida: true }; }); return q; });
    setHechos((h) => ({ ...h, fundir: true }));
  });
  const calorDe = (id) => calorB[IDS_HUECOS.indexOf(id)] || 0;
  const calorMax = Math.max(0, ...calorB);

  // Retos conseguidos
  useEffect(() => {
    const lit = (id) => piezas[id].tipo === 'bombilla' && !piezas[id].fundida && c.Ide(id) > 0.05;
    const nuevos = {};
    if (huecos.some((h) => lit(h.id))) nuevos.luz = true;
    if (enSerie.filter(lit).length >= 2) nuevos.serie2 = true;
    if (rama && lit('D') && lit('P')) nuevos.par2 = true;
    const motorGira = huecos.some((h) => piezas[h.id].tipo === 'motor' && c.Ide(h.id) > 0.05);
    const conInterruptor = enSerie.some((id) => piezas[id].tipo === 'interruptor');
    if (motorGira && conInterruptor) nuevos.motor = true;
    const pilas = enSerie.filter((id) => piezas[id].tipo === 'pila');
    if (pilas.length >= 2 && c.V === 0) nuevos.enfrentadas = true;
    if (Object.keys(nuevos).some((k) => !hechos[k])) setHechos((h) => ({ ...h, ...nuevos }));
  }, [c, piezas, rama]); // eslint-disable-line react-hooks/exhaustive-deps

  const poner = (id, tipo) => {
    if (id === 'P' && tipo === 'pila') return;
    setPiezas((p) => ({ ...p, [id]: { tipo, abierto: tipo === 'interruptor' ? false : undefined } }));
  };
  const cambiar = (id, cambios) => setPiezas((p) => ({ ...p, [id]: { ...p[id], ...cambios } }));
  const pilasNuevas = () => { setExplotada(false); reiniciarTemp(); };

  // Tramos animados (sentido convencional = horario si V > 0)
  const tramos = rama
    ? [{ d: 'M470,280 H100 V80 H470', I: c.I }, { d: 'M470,80 V280', I: c.Ia }, { d: 'M470,80 H580 V280 H470', I: c.Ib }]
    : [{ d: 'M470,280 H100 V80 H470 V280', I: c.I }];
  const fases = useFases([...tramos.map((t) => vel(t.I) * c.signo), vel(c.I) * c.signo, vel(c.Ia) * c.signo, vel(c.Ib) * c.signo]);
  const nT = tramos.length;
  const angulo = (id) => (fases[nT + (id === 'P' ? 2 : (rama && id === 'D') ? 1 : 0)] || 0) * 9;

  // Diagnóstico
  let diag;
  const abiertos = enSerie.filter((id) => !Number.isFinite(rDe(piezas[id])));
  if (explotada) diag = <Aviso tipo="mal">💥 ¡La pila ha explotado! En un cortocircuito la corriente es enorme y calienta la pila por dentro. Pon pilas nuevas y no unas los polos sin nada en medio.</Aviso>;
  else if (c.nP === 0) diag = <Aviso tipo="ojo">🔋 Falta una pila: sin un generador no hay nada que empuje a los electrones.</Aviso>;
  else if (!Number.isFinite(c.Rext)) {
    const p = abiertos.map((id) => piezas[id]);
    const motivo = p.some((s) => s.tipo === 'vacio') ? 'hay un hueco sin conectar'
      : p.some((s) => s.tipo === 'interruptor') ? 'el interruptor está abierto'
        : p.some((s) => s.fundida) ? 'una bombilla ha explotado (selecciónala y cámbiala)' : 'la rama no está completa';
    diag = <Aviso tipo="ojo">⭕ Circuito abierto: {motivo}. La corriente necesita un camino cerrado.</Aviso>;
  } else if (c.V === 0) diag = <Aviso tipo="ojo">↔️ Las pilas están enfrentadas: sus tensiones se anulan ({fmt(PILA_V, 1)} − {fmt(PILA_V, 1)} = 0 V).</Aviso>;
  else if (c.corto) diag = <Aviso tipo="mal"><span className="ohm-parpadeo">⚠️</span> ¡CORTOCIRCUITO! Los polos de la pila están unidos sin resistencia: I = {fmt(c.I, 1)} A. La pila se está calentando ({Math.round(temp)} °C)…</Aviso>;
  else if (calorMax > 0.02) diag = <Aviso tipo="ojo"><span className="ohm-parpadeo">🔥</span> ¡Una bombilla se está sobrecalentando! Es de 4,5 V y le llegan {fmt(Math.abs(c.V), 1)} V: recibe más de {BOMBILLA_PMAX} W y va a explotar.</Aviso>;
  else diag = <Aviso tipo="ok">✅ Circuito cerrado: {fmt(Math.abs(c.V), 1)} V, R = {fmt(c.Rext, 1)} Ω, I = {fmt(c.I)} A</Aviso>;

  const pieza = (h) => {
    const s = piezas[h.id];
    const I = c.Ide(h.id);
    switch (s.tipo) {
      case 'pila': return <Pila x={h.x} y={h.y} rot={h.rot + (s.inv ? 180 : 0)} temp={temp} explotada={explotada} />;
      case 'bombilla': return <Bombilla x={h.x} y={h.y} vertical={Math.abs(h.rot) === 90} brillo={brilloDe(I * I * 10, 6)} fundida={s.fundida} calor={calorDe(h.id)} gid="ohmG3" />;
      case 'interruptor': return <Interruptor x={h.x} y={h.y} rot={h.rot} abierto={s.abierto} onClick={(e) => { e.stopPropagation(); setSel(h.id); cambiar(h.id, { abierto: !s.abierto }); }} />;
      case 'resistencia': return <Resistencia x={h.x} y={h.y} rot={h.rot} caliente={clamp01(I * I * 22 / 10)} />;
      case 'motor': return <Motor x={h.x} y={h.y} rot={h.rot === 180 ? 0 : h.rot} angulo={angulo(h.id)} />;
      case 'vacio': return <Hueco x={h.x} y={h.y} rot={h.rot} />;
      default: return null;
    }
  };
  const selPieza = piezas[sel];
  const nHechos = RETOS.filter((r) => hechos[r.id]).length;

  return (
    <>
      <Medidores>
        <Medidor etq="Tensión total" valor={fmt(Math.abs(c.V), 1)} unidad="V" color="#60a5fa" />
        <Medidor etq="R del circuito" valor={fmt(c.Rext, 1)} unidad="Ω" color="#f87171" />
        <Medidor etq="Intensidad" valor={fmt(c.I)} unidad="A" color="#4ade80" />
        <Medidor etq="Temp. pilas" valor={Math.round(temp)} unidad="°C" color={temp > 80 ? '#ef4444' : temp > 45 ? '#fb923c' : '#94a3b8'} />
      </Medidores>
      <Columnas
        izq={<>
          <Lienzo sacudida={sacudida}>
            <svg width="100%" viewBox="0 0 660 360" style={{ display: 'block' }}>
              <defs><Brillo gid="ohmG3" /></defs>
              {tramos.map((t, i) => <Tramo key={(rama ? 'r' : 's') + i} d={t.d} fase={fases[i] || 0} activo={t.I > 0} />)}
              {huecos.map((h) => (
                <g key={h.id} onClick={() => setSel(h.id)} style={{ cursor: 'pointer' }}>
                  <rect x={h.x - 34} y={h.y - 46} width={68} height={74} rx={10} fill={sel === h.id ? 'rgba(250,204,21,0.12)' : 'transparent'}
                    stroke={sel === h.id ? '#facc15' : 'transparent'} strokeWidth="2" strokeDasharray="6 4" />
                  {pieza(h)}
                </g>
              ))}
              {piezas.A.tipo === 'pila' && !explotada && <text x={58} y={185} fill="#60a5fa" fontSize="13" fontWeight="bold" textAnchor="end">4,5 V</text>}
              <text x={330} y={348} fill="#94a3b8" fontSize="12" textAnchor="middle">Pulsa un hueco del circuito y elige qué pieza poner</text>
            </svg>
          </Lienzo>
          {diag}
          <Leyenda />
        </>}
        der={<>
          <Panel titulo={`🧩 Hueco ${sel}: ${COMP[selPieza.tipo].emoji} ${COMP[selPieza.tipo].nombre}${selPieza.tipo === 'bombilla' && selPieza.fundida ? ' (explotada)' : ''}`}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 6 }}>
              {Object.entries(COMP).map(([k, v]) => {
                const prohibido = sel === 'P' && k === 'pila';
                return (
                  <button key={k} disabled={prohibido} onClick={() => poner(sel, k)}
                    title={prohibido ? 'En la rama en paralelo no se ponen pilas en este simulador' : ''}
                    style={{ ...boton(selPieza.tipo === k, '#7c3aed'), padding: '0.45rem', fontSize: '0.85rem', opacity: prohibido ? 0.4 : 1, cursor: prohibido ? 'not-allowed' : 'pointer' }}>
                    {v.emoji} {v.nombre}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              {selPieza.tipo === 'pila' && <button onClick={() => cambiar(sel, { inv: !selPieza.inv })} style={boton(false, '#2563eb')}>🔄 Girar la pila</button>}
              {selPieza.tipo === 'interruptor' && <button onClick={() => cambiar(sel, { abierto: !selPieza.abierto })} style={boton(!selPieza.abierto, '#16a34a')}>{selPieza.abierto ? '🔴 Abierto → cerrar' : '🟢 Cerrado → abrir'}</button>}
              {selPieza.tipo === 'bombilla' && selPieza.fundida && <button onClick={() => cambiar(sel, { fundida: false })} style={boton(true, '#d97706')}>💡 Poner una bombilla nueva</button>}
            </div>
          </Panel>
          <Panel>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button onClick={() => { setRama((r) => !r); if (rama && sel === 'P') setSel('D'); }} style={boton(rama, '#0891b2')}>{rama ? '🔀 Quitar rama en paralelo' : '🔀 Añadir rama en paralelo'}</button>
              {explotada && <button onClick={pilasNuevas} style={boton(true, '#16a34a')}>🔋 Poner pilas nuevas</button>}
              <button onClick={() => { setPiezas(INICIAL); setRama(false); setSel('E'); pilasNuevas(); }} style={boton(false, '#64748b')}>↺ Empezar de nuevo</button>
            </div>
          </Panel>
          <Panel titulo={`🏆 Retos (${nHechos}/${RETOS.length})`} fondo="#f0fdf4" borde="#bbf7d0">
            {RETOS.map((r) => (
              <div key={r.id} style={{ padding: '0.25rem 0', color: hechos[r.id] ? '#166534' : '#475569', fontWeight: hechos[r.id] ? 700 : 400 }}>
                {hechos[r.id] ? '✅' : '⬜'} {r.txt}
              </div>
            ))}
          </Panel>
        </>}
      />
    </>
  );
}

// ═══ 4. Batería: duración, cambio y explosión ═══════════════════════════════
const BATERIAS = [
  { id: 'aa', nombre: 'Pila AA alcalina', emoji: '🔋', v: 1.5, mah: 2500, r: 0.15, iMax: 2, nota: 'Mandos, juguetes, relojes de pared', litio: false },
  { id: 'petaca', nombre: 'Pila de petaca', emoji: '🔋', v: 4.5, mah: 1200, r: 0.6, iMax: 1.5, nota: 'Linternas y prácticas de Tecnología', litio: false },
  { id: '9v', nombre: 'Pila de 9 V', emoji: '🔋', v: 9, mah: 550, r: 1.7, iMax: 0.8, nota: 'Detectores de humo, pedales de guitarra', litio: false },
  { id: 'boton', nombre: 'Pila de botón CR2032', emoji: '🪙', v: 3, mah: 220, r: 10, iMax: 0.2, nota: 'Relojes, calculadoras, placas base', litio: true },
  { id: 'litio', nombre: 'Batería de litio (móvil)', emoji: '📱', v: 3.7, mah: 4000, r: 0.08, iMax: 6, nota: 'Móviles y patinetes. ¡Peligrosa en cortocircuito!', litio: true },
  { id: 'coche', nombre: 'Batería de coche', emoji: '🚗', v: 12, mah: 60000, r: 0.01, iMax: 300, nota: 'Arranque y luces del coche', litio: false },
];
const VELOCIDADES = [[1, 'Real'], [60, '1 s = 1 min'], [3600, '1 s = 1 h'], [36000, '1 s = 10 h']];
const CARGAS = [[0, '⚡ Cortocircuito (0 Ω)'], [2, 'Motor (2 Ω)'], [10, 'Bombilla (10 Ω)'], [150, 'LED (150 Ω)']];
// Tensión de la pila según lo que le queda: baja poco a poco y cae de golpe al final
const factorCarga = (soc) => (soc <= 0 ? 0 : Math.min(1, 0.86 + 0.14 * soc) * (soc < 0.08 ? 0.5 + (soc / 0.08) * 0.5 : 1));
const reloj = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

function TabBateria() {
  const [tipo, setTipo] = useState('aa');
  const [n, setN] = useState(2);
  const [asoc, setAsoc] = useState('serie');
  const [R, setR] = useState(10);
  const [encendido, setEncendido] = useState(false);
  const [veloc, setVeloc] = useState(3600);
  const [soc, setSoc] = useState(1);
  const [tiempo, setTiempo] = useState(0);
  const [explotada, setExplotada] = useState(false);
  const [sacudida, setSacudida] = useState(false);
  const [historia, setHistoria] = useState([]);
  const [bombillaRota, setBombillaRota] = useState(false);

  const b = BATERIAS.find((x) => x.id === tipo);
  const Vnom = asoc === 'serie' ? b.v * n : b.v;
  const C = asoc === 'serie' ? b.mah : b.mah * n; // mAh
  const rInt = asoc === 'serie' ? b.r * n : b.r / n;
  const iMax = asoc === 'serie' ? b.iMax : b.iMax * n;
  const fem = Vnom * factorCarga(soc);
  const hayBombilla = R >= 1;
  const activo = encendido && !explotada && soc > 0 && !(hayBombilla && bombillaRota);
  const I = activo ? fem / (R + rInt) : 0;
  const Vborne = fem - I * rInt;
  const P = I * I * R;
  const ratio = I / iMax;
  const Iest = Vnom / (R + rInt);
  const horas = (C / 1000) / Iest;
  const energiaWh = (Vnom * C) / 1000;
  const frenado = ratio > 1 && veloc > 60;
  const velEf = frenado ? 60 : veloc;

  const [temp, reiniciarTemp] = useTemperatura(ratio, activo, () => {
    setExplotada(true); setSacudida(true); sonidoExplosion();
    setTimeout(() => setSacudida(false), 600);
  });

  // Reloj de descarga
  const est = useRef({});
  const tRef = useRef(0);
  est.current = { activo, I, C, velEf, Vborne };
  useEffect(() => {
    const id = setInterval(() => {
      const e = est.current;
      if (!e.activo) return;
      const dt = 0.1 * e.velEf;
      const nt = tRef.current + dt;
      tRef.current = nt;
      setSoc((s) => Math.max(0, s - (e.I * dt) / 3600 / (e.C / 1000)));
      setTiempo(nt);
      setHistoria((h) => (h.length && nt - h[h.length - 1][0] < Math.max(1, nt / 150) ? h : [...h.slice(-299), [nt, e.Vborne]]));
    }, 100);
    return () => clearInterval(id);
  }, []);

  const bateriaNueva = () => { tRef.current = 0; setSoc(1); setTiempo(0); setHistoria([]); setExplotada(false); reiniciarTemp(); };
  const cambiarBateria = (cambio) => { cambio(); bateriaNueva(); };

  const [fase] = useFases([vel(I)]);
  const brillo = hayBombilla ? brilloDe(P) : 0;
  const [calorB = 0] = useCalorBombillas([hayBombilla ? P : 0], [bombillaRota], BOMBILLA_PMAX_OHM, () => setBombillaRota(true));

  let estadoTxt;
  if (explotada) estadoTxt = <Aviso tipo="mal">💥 ¡La batería ha explotado! {b.litio ? 'En las baterías de litio un cortocircuito provoca una «fuga térmica»: se calientan sin control, se hinchan y pueden arder o explotar.' : 'La corriente enorme del cortocircuito calentó su resistencia interna (efecto Joule) hasta reventarla. Las pilas alcalinas pueden soltar líquido corrosivo.'}</Aviso>;
  else if (hayBombilla && bombillaRota) estadoTxt = <AvisoBombilla rota pmax={BOMBILLA_PMAX_OHM} onCambiar={() => setBombillaRota(false)} />;
  else if (hayBombilla && calorB > 0.02) estadoTxt = <AvisoBombilla calor={calorB} P={P} pmax={BOMBILLA_PMAX_OHM} />;
  else if (soc <= 0) estadoTxt = <Aviso tipo="ojo">🪫 Batería agotada tras {duracionTexto(tiempo / 3600)}. Cámbiala por una nueva.</Aviso>;
  else if (!encendido) estadoTxt = <Aviso tipo="info">Cierra el interruptor para empezar a gastar la batería.</Aviso>;
  else if (temp > 80) estadoTxt = <Aviso tipo="mal"><span className="ohm-parpadeo">🔥</span> ¡Peligro! {Math.round(temp)} °C: la batería se hincha y echa humo. ¡Abre el interruptor!</Aviso>;
  else if (temp > 45) estadoTxt = <Aviso tipo="ojo">🌡️ La batería se está calentando ({Math.round(temp)} °C): le pides más corriente de la que aguanta ({fmt(iMax)} A).</Aviso>;
  else estadoTxt = <Aviso tipo="ok">✅ Funcionando. Duración estimada con esta carga: <b>{duracionTexto(horas)}</b></Aviso>;

  // Gráfica de descarga
  const gW = 300, gH = 110;
  const tMax = Math.max(tiempo, horas * 3600 * 1.05, 1);
  const puntos = historia.map(([t, v]) => `${(t / tMax) * gW},${gH - (v / (Vnom * 1.05)) * gH}`).join(' ');

  return (
    <>
      <Medidores>
        <Medidor etq="Tensión en bornes" valor={fmt(Vborne)} unidad="V" color="#60a5fa" />
        <Medidor etq="Intensidad" valor={fmt(I, I < 0.1 ? 3 : 2)} unidad="A" color="#4ade80" />
        <Medidor etq="Carga" valor={Math.round(soc * 100)} unidad="%" color={soc > 0.5 ? '#4ade80' : soc > 0.2 ? '#facc15' : '#f87171'} />
        <Medidor etq="Temperatura" valor={Math.round(temp)} unidad="°C" color={temp > 80 ? '#ef4444' : temp > 45 ? '#fb923c' : '#94a3b8'} />
        <Medidor etq="Tiempo" valor={reloj(tiempo)} unidad="" color="#c4b5fd" />
      </Medidores>
      <Columnas
        izq={<>
          <Lienzo sacudida={sacudida}>
            <svg width="100%" viewBox="0 0 600 330" style={{ display: 'block' }}>
              <defs><Brillo gid="ohmG4" /></defs>
              <Tramo d="M130,270 V70 H500 V270 H130" fase={fase} activo={I > 0} />
              <Pila x={130} y={170} rot={-90} escala={1.6} carga={soc} temp={temp} explotada={explotada} />
              <text x={70} y={150} fill="#e2e8f0" fontSize="22" textAnchor="middle">{b.emoji}</text>
              <text x={70} y={175} fill="#60a5fa" fontSize="14" fontWeight="bold" textAnchor="middle">{fmt(Vnom, 1)} V</text>
              <text x={70} y={193} fill="#94a3b8" fontSize="12" textAnchor="middle">{C >= 10000 ? `${fmt(C / 1000, 0)} Ah` : `${C} mAh`}</text>
              {/* Termómetro */}
              <g transform="translate(40,215)">
                <rect x="-5" y="0" width="10" height="70" rx="5" fill="#1e293b" stroke="#64748b" />
                <rect x="-3" y={70 - 66 * clamp01((temp - 20) / 120)} width="6" height={66 * clamp01((temp - 20) / 120)} rx="3" fill={temp > 80 ? '#ef4444' : temp > 45 ? '#fb923c' : '#38bdf8'} />
                <circle cy="76" r="8" fill={temp > 80 ? '#ef4444' : temp > 45 ? '#fb923c' : '#38bdf8'} />
              </g>
              <Interruptor x={290} y={70} abierto={!encendido} onClick={() => setEncendido((e) => !e)} />
              {R >= 1
                ? <Bombilla x={500} y={170} vertical brillo={brillo} gid="ohmG4" calor={calorB} fundida={bombillaRota}
                  onClick={bombillaRota ? () => setBombillaRota(false) : undefined} titulo={bombillaRota ? 'Pulsa para poner una bombilla nueva' : undefined} />
                : <text x={515} y={175} fill="#ef4444" fontSize="13" fontWeight="bold">cable directo</text>}
              <text x={540} y={210} fill="#f87171" fontSize="14" fontWeight="bold" textAnchor="middle">{fmt(R, R < 10 && R % 1 ? 1 : 0)} Ω</text>
              <Amperimetro x={320} y={270} I={I} />
              {frenado && activo && <text x={320} y={110} fill="#fca5a5" fontSize="12" textAnchor="middle">⏱️ Reloj frenado a 1 s = 1 min para ver qué pasa</text>}
            </svg>
          </Lienzo>
          {estadoTxt}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'stretch' }}>
            <div style={{ flex: '1 1 300px', background: FONDO, borderRadius: 10, padding: '8px 10px' }}>
              <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: 4 }}>📉 CURVA DE DESCARGA (tensión en bornes)</div>
              <svg width="100%" viewBox={`-30 -5 ${gW + 40} ${gH + 25}`} style={{ display: 'block' }}>
                <line x1="0" y1={gH} x2={gW} y2={gH} stroke="#475569" />
                <line x1="0" y1="0" x2="0" y2={gH} stroke="#475569" />
                <text x="-4" y="8" fill="#94a3b8" fontSize="10" textAnchor="end">{fmt(Vnom, 1)}V</text>
                <text x="-4" y={gH} fill="#94a3b8" fontSize="10" textAnchor="end">0</text>
                <text x={gW} y={gH + 14} fill="#94a3b8" fontSize="10" textAnchor="end">{duracionTexto(tMax / 3600)}</text>
                {historia.length > 1 && <polyline points={puntos} fill="none" stroke="#38bdf8" strokeWidth="2.5" />}
                {historia.length <= 1 && <text x={gW / 2} y={gH / 2} fill="#64748b" fontSize="11" textAnchor="middle">Cierra el interruptor para dibujarla</text>}
              </svg>
            </div>
            <div style={{ flex: '1 1 220px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: '8px 12px', fontSize: '0.9rem' }}>
              <div style={{ fontWeight: 'bold', marginBottom: 4 }}>🔎 Esta batería</div>
              <div>Capacidad: <b>{C >= 10000 ? `${fmt(C / 1000, 0)} Ah` : `${C} mAh`}</b></div>
              <div>Energía: <b>{fmt(energiaWh, energiaWh < 10 ? 2 : 0)} Wh</b></div>
              <div>Resistencia interna: <b>{fmt(rInt, rInt < 0.1 ? 3 : 2)} Ω</b></div>
              <div>Corriente máxima segura: <b>{fmt(iMax, iMax < 0.1 ? 3 : 1)} A</b></div>
              <div>Con {fmt(R, 1)} Ω dura: <b>{duracionTexto(horas)}</b></div>
              <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 4 }}>{b.nota}</div>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'center' }}>
              <thead><tr style={{ background: '#1e293b', color: 'white' }}><th style={{ padding: 6, textAlign: 'left' }}>Con una sola unidad y {fmt(R, 1)} Ω…</th><th>V</th><th>Capacidad</th><th>I</th><th>Duración</th></tr></thead>
              <tbody>
                {BATERIAS.map((x) => {
                  const Ix = x.v / (R + x.r);
                  const peligro = Ix > x.iMax * 2.5;
                  return (
                    <tr key={x.id} style={{ borderBottom: '1px solid #e2e8f0', background: x.id === tipo ? '#fef3c7' : 'white' }}>
                      <td style={{ padding: 5, textAlign: 'left' }}>{x.emoji} {x.nombre}</td>
                      <td>{fmt(x.v, 1)}</td>
                      <td>{x.mah >= 10000 ? `${x.mah / 1000} Ah` : `${x.mah} mAh`}</td>
                      <td>{fmt(Ix, Ix < 0.1 ? 3 : 2)} A</td>
                      <td>{peligro ? <span style={{ color: '#dc2626', fontWeight: 'bold' }}>💥 se calienta</span> : duracionTexto((x.mah / 1000) / Ix)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>}
        der={<>
          <Panel titulo="🔋 Cambia la batería">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {BATERIAS.map((x) => (
                <button key={x.id} onClick={() => cambiarBateria(() => setTipo(x.id))} style={{ ...boton(tipo === x.id, '#0891b2'), padding: '0.45rem', fontSize: '0.82rem' }}>
                  {x.emoji} {x.nombre}<br /><span style={{ fontWeight: 400 }}>{fmt(x.v, 1)} V · {x.mah >= 10000 ? `${x.mah / 1000} Ah` : `${x.mah} mAh`}</span>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Unidades:</span>
              {[1, 2, 3, 4].map((k) => <button key={k} onClick={() => cambiarBateria(() => setN(k))} style={{ ...boton(n === k, '#0891b2'), padding: '0.3rem 0.7rem' }}>{k}</button>)}
            </div>
            {n > 1 && (
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button onClick={() => cambiarBateria(() => setAsoc('serie'))} style={{ ...boton(asoc === 'serie', '#0891b2'), flex: 1, fontSize: '0.82rem' }}>En serie: + voltaje</button>
                <button onClick={() => cambiarBateria(() => setAsoc('paralelo'))} style={{ ...boton(asoc === 'paralelo', '#0891b2'), flex: 1, fontSize: '0.82rem' }}>En paralelo: + duración</button>
              </div>
            )}
            <button onClick={bateriaNueva} style={{ ...boton(explotada || soc <= 0, '#16a34a'), width: '100%', marginTop: 10 }}>🔄 Poner una batería nueva</button>
          </Panel>
          <Panel titulo="💡 Lo que conectas">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              {CARGAS.map(([r, t]) => <button key={r} onClick={() => setR(r)} style={{ ...boton(R === r, r === 0 ? '#dc2626' : '#d97706'), padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>{t}</button>)}
            </div>
            <Deslizador etq="Resistencia de la carga:" valor={R} set={setR} min={0} max={200} step={0.5} unidad="Ω" color="#ef4444" />
            <button onClick={() => setEncendido((e) => !e)} style={{ ...boton(encendido, '#16a34a'), width: '100%' }}>
              {encendido ? '🟢 Interruptor cerrado · pulsa para abrir' : '🔴 Interruptor abierto · pulsa para cerrar'}
            </button>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>⏱️ Velocidad:</span>
              {VELOCIDADES.map(([v, t]) => <button key={v} onClick={() => setVeloc(v)} style={{ ...boton(veloc === v, '#7c3aed'), padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>{t}</button>)}
            </div>
          </Panel>
          <Formulas lista={[['Duración', 't = Capacidad / I'], ['Energía', 'E = V · Capacidad'], ['Con resistencia interna', 'I = ε / (R + r)'], ['Calor en la pila', 'P = I² · r']]} />
          <Aviso tipo="ojo">⚠️ Nunca unas los dos polos de una pila o batería con un cable o un objeto metálico. En la vida real un cortocircuito puede provocar quemaduras, fuego o explosiones, sobre todo con baterías de litio.</Aviso>
        </>}
      />
    </>
  );
}

// ═══ Test ═══════════════════════════════════════════════════════════════════
const N_TEST = 10;
function Cuestionario() {
  const [qs, setQs] = useState(() => barajar(PREGUNTAS_SIM).slice(0, N_TEST));
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const score = qs.filter((q) => answers[q.id] === q.correct).length;
  const corregir = () => {
    setShowResults(true);
    const s = qs.filter((q) => answers[q.id] === q.correct).length;
    if (s >= qs.length * 0.6) sonidoCorrecto(); else sonidoIncorrecto();
  };
  const otras = () => { setQs(barajar(PREGUNTAS_SIM).slice(0, N_TEST)); setAnswers({}); setShowResults(false); };
  const completo = Object.keys(answers).length >= qs.length;

  return (
    <div style={{ backgroundColor: '#f0fdf4', padding: '1.5rem', borderTop: '2px solid #bbf7d0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 8 }}>
        <h3 style={{ margin: 0, color: '#15803d', fontSize: '1.4rem' }}>📝 Comprueba tus conocimientos <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 400 }}>({N_TEST} preguntas de {PREGUNTAS_SIM.length})</span></h3>
        {showResults && (
          <div style={{ padding: '0.5rem 1rem', backgroundColor: score >= qs.length * 0.6 ? '#dcfce7' : '#fee2e2', color: score >= qs.length * 0.6 ? '#166534' : '#991b1b', borderRadius: '8px', fontWeight: 'bold' }}>
            Puntuación: {score} / {qs.length}
          </div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {qs.map((q, n) => (
          <div key={q.id} style={{ backgroundColor: '#ffffff', padding: '1rem', borderRadius: '8px', border: '1px solid #86efac' }}>
            <p style={{ margin: '0 0 0.8rem 0', fontWeight: 600, color: '#1e293b' }}>{n + 1}. {q.text}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {q.options.map((opt, idx) => {
                const isSelected = answers[q.id] === idx;
                let bg = '#f8fafc', bd = '#cbd5e1';
                if (showResults) {
                  if (idx === q.correct) { bg = '#dcfce7'; bd = '#22c55e'; } else if (isSelected) { bg = '#fee2e2'; bd = '#ef4444'; }
                } else if (isSelected) { bg = '#dcfce7'; bd = '#4ade80'; }
                return (
                  <button key={idx} onClick={() => !showResults && setAnswers((a) => ({ ...a, [q.id]: idx }))} disabled={showResults}
                    style={{ padding: '0.6rem', textAlign: 'left', backgroundColor: bg, border: `1px solid ${bd}`, borderRadius: '6px', cursor: showResults ? 'default' : 'pointer', color: '#334155' }}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {showResults && q.exp && <div style={{ marginTop: 8, fontSize: '0.85rem', color: '#475569', background: '#f1f5f9', borderRadius: 6, padding: '0.4rem 0.6rem' }}>💡 {q.exp}</div>}
          </div>
        ))}
      </div>
      <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {!showResults ? (
          <button onClick={corregir} disabled={!completo}
            style={{ padding: '0.75rem 2rem', backgroundColor: completo ? '#16a34a' : '#cbd5e1', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 'bold', cursor: completo ? 'pointer' : 'not-allowed' }}>
            Corregir respuestas
          </button>
        ) : (
          <button onClick={() => { setAnswers({}); setShowResults(false); }}
            style={{ padding: '0.75rem 2rem', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 'bold', cursor: 'pointer' }}>
            Reintentar
          </button>
        )}
        <button onClick={otras} style={{ padding: '0.75rem 1.5rem', backgroundColor: 'white', color: '#15803d', border: '2px solid #16a34a', borderRadius: '8px', fontSize: '1.05rem', fontWeight: 'bold', cursor: 'pointer' }}>
          🔀 Otras preguntas
        </button>
      </div>
    </div>
  );
}

// ═══ Principal ══════════════════════════════════════════════════════════════
const PESTANAS = [
  { id: 'ohm', txt: '🔌 Ley de Ohm', comp: TabOhm },
  { id: 'serie', txt: '🔀 Serie y paralelo', comp: TabSerieParalelo },
  { id: 'monta', txt: '🧩 Monta tu circuito', comp: TabMonta },
  { id: 'bateria', txt: '🔋 Batería', comp: TabBateria },
];

const App = () => {
  const [tab, setTab] = useState('ohm');
  const [electrones, setElectrones] = useState(false);
  const ctxElectrones = useMemo(() => ({ electrones, setElectrones }), [electrones]);
  const Actual = PESTANAS.find((p) => p.id === tab).comp;
  return (
    <ElectronesCtx.Provider value={ctxElectrones}>
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '1rem', backgroundColor: '#fffbeb', minHeight: '100vh', color: '#1e293b' }}>
      <style>{ESTILOS}</style>
      <div style={{ maxWidth: '1250px', margin: '0 auto', backgroundColor: '#ffffff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
        <div style={{ padding: '1.25rem', backgroundColor: '#d97706', color: 'white', textAlign: 'center', borderBottom: '4px solid #b45309' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', fontWeight: 800 }}>Laboratorio de Electricidad</h1>
          <p style={{ margin: '0.4rem 0 0 0', opacity: 0.9, fontSize: '1.05rem' }}>Ley de Ohm, circuitos en serie y en paralelo, y baterías</p>
        </div>
        <div style={{ display: 'flex', gap: 6, padding: '0.6rem', background: '#fef3c7', flexWrap: 'wrap', justifyContent: 'center' }}>
          {PESTANAS.map((p) => (
            <button key={p.id} onClick={() => setTab(p.id)}
              style={{ padding: '0.6rem 1.1rem', borderRadius: 999, border: 'none', fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', background: tab === p.id ? '#b45309' : 'white', color: tab === p.id ? 'white' : '#92400e', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              {p.txt}
            </button>
          ))}
        </div>
        <Actual key={tab} />
        <Cuestionario />
      </div>
    </div>
    </ElectronesCtx.Provider>
  );
};

export default App;
