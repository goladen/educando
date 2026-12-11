import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import { infoPrueba, pick } from './bancoEscape';
import { NARRACION, urlNarracion, narracionSala, textoNarracion, CON_RISA, textoRisa, urlsRisa } from './narracion';
import { idiomaEscape, IDIOMAS_ESCAPE } from './i18n';
import { useLanguage } from '../i18n/LanguageContext';
import { tr } from './i18n';
import { esNavidad, infoTema } from './tema';

// Piezas comunes del escape room (modo online y modo pizarra): sonido, estilos, ambiente, zombi 2D, barras, mapa y tarjeta de pregunta.

export const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// Sonido (efectos, música de suspense y narrador): en src/utils/audioTenebroso.js, compartido con La Mansión Pitagórica
import { crearAudio as crearAudioBase } from '../utils/audioTenebroso';
import { navidizarAudio } from '../utils/audioNavidad';
export { PROCESADO_VOZ } from '../utils/audioTenebroso';
/** Sonido del tema: Halloween (tenebroso) o Navidad (villancicos, cascabeles y la voz de Papá Noel menos procesada). */
export const crearAudio = () => (esNavidad() ? navidizarAudio(crearAudioBase({ procesadoVoz: 0.2 })) : crearAudioBase());

// =====================================================================
//  ESTILOS
// =====================================================================
export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Creepster&display=swap');
.eh-root { position: fixed; inset: 0; z-index: 9999; overflow-y: auto; color: #f5e9ff; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  background: radial-gradient(ellipse at 50% 0%, #3b1d5e 0%, #1a0b2e 45%, #07030f 100%); }
.eh-titulo { font-family: 'Creepster', 'Chiller', fantasy; letter-spacing: 2px; color: #ff8c1a; text-shadow: 0 0 12px rgba(255,120,0,.7), 0 3px 0 #4a1a00; margin: 0; }
.eh-luna { position: fixed; top: 4%; right: 6%; width: 110px; height: 110px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle at 35% 35%, #fff9e0, #f3dc8a 60%, #c9a54a); box-shadow: 0 0 60px 20px rgba(255,230,150,.25); opacity: .85; }
.eh-murcielago { position: fixed; font-size: 28px; pointer-events: none; animation: ehBat linear infinite; opacity: .8; z-index: 0; }
@keyframes ehBat { 0% { transform: translate(-10vw, 0) scaleX(1); } 25% { transform: translate(25vw, -4vh); } 50% { transform: translate(55vw, 3vh); } 75% { transform: translate(80vw, -3vh); } 100% { transform: translate(115vw, 0); } }
.eh-niebla { position: fixed; left: -20%; right: -20%; bottom: -40px; height: 180px; pointer-events: none; z-index: 0;
  background: radial-gradient(ellipse at 30% 80%, rgba(200,180,255,.18), transparent 60%), radial-gradient(ellipse at 70% 90%, rgba(200,180,255,.14), transparent 60%);
  animation: ehNiebla 14s ease-in-out infinite alternate; }
@keyframes ehNiebla { from { transform: translateX(-4%); } to { transform: translateX(4%); } }
.eh-panel { position: relative; z-index: 1; background: rgba(20, 8, 38, .78); border: 2px solid rgba(255,140,26,.35); border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0,0,0,.5), inset 0 0 30px rgba(120,40,200,.15); }
.eh-btn { border: none; border-radius: 14px; padding: 12px 20px; font-weight: 800; font-size: 1rem; cursor: pointer; font-family: inherit;
  background: linear-gradient(180deg, #ff9b2e, #e2650a); color: #1a0700; box-shadow: 0 4px 0 #8a3500, 0 0 18px rgba(255,120,0,.35); transition: transform .1s; }
.eh-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 #8a3500; }
.eh-btn:disabled { opacity: .45; cursor: not-allowed; }
.eh-btn2 { border: 2px solid rgba(255,255,255,.25); border-radius: 12px; padding: 9px 14px; font-weight: 700; font-size: .9rem; cursor: pointer;
  font-family: inherit; background: rgba(255,255,255,.08); color: #f5e9ff; }
.eh-btn2:hover { background: rgba(255,255,255,.16); }
.eh-btn2:disabled { opacity: .4; cursor: not-allowed; }
.eh-chip { border: 2px solid rgba(255,255,255,.2); border-radius: 12px; padding: 9px 12px; cursor: pointer; font-weight: 700; font-family: inherit;
  background: rgba(255,255,255,.06); color: #e9dcff; font-size: .9rem; }
.eh-chip.on { border-color: #ff8c1a; background: rgba(255,140,26,.22); color: #fff; box-shadow: 0 0 12px rgba(255,140,26,.35); }
.eh-opcion { width: 100%; text-align: center; border-radius: 14px; padding: 14px 12px; font-size: 1.05rem; font-weight: 800; cursor: pointer; font-family: inherit;
  border: 2px solid rgba(255,255,255,.18); background: rgba(70, 30, 110, .7); color: #fff; transition: transform .1s, background .2s; }
.eh-opcion:active { transform: scale(.97); }
.eh-opcion.ok { background: #15803d; border-color: #4ade80; }
.eh-opcion.mal { background: #991b1b; border-color: #f87171; }
.eh-input { width: 100%; box-sizing: border-box; padding: 14px; border-radius: 14px; border: 2px solid rgba(255,140,26,.5); background: rgba(0,0,0,.4);
  color: #fff; font-size: 1.3rem; font-weight: 800; text-align: center; letter-spacing: 3px; font-family: inherit; outline: none; }
.eh-barra { height: 26px; border-radius: 13px; background: rgba(255,255,255,.1); border: 2px solid rgba(255,140,26,.55); overflow: hidden; position: relative; }
.eh-barra > div { height: 100%; border-radius: 11px; transition: width .5s ease; background: linear-gradient(90deg, #ff6a00, #ffb347); box-shadow: 0 0 16px rgba(255,140,0,.7); }
.eh-vela { display: inline-block; animation: ehFlicker 1.6s ease-in-out infinite; }
@keyframes ehFlicker { 0%,100% { opacity: 1; transform: scale(1); } 40% { opacity: .75; transform: scale(.96) rotate(-2deg); } 60% { opacity: .9; transform: scale(1.03) rotate(2deg); } }
.eh-root.eh-3d { overflow: hidden; display: flex; flex-direction: column; }
.eh-layout3d { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0,1fr) min(420px, 34vw); gap: 12px; padding: 10px 12px 12px; position: relative; z-index: 1; }
.eh-escena3d { position: relative; min-height: 0; }
.eh-lateral { overflow-y: auto; overflow-x: hidden; scrollbar-gutter: stable; min-height: 0; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.eh-lateral .eh-latido { animation-name: ehLatidoSuave; }
@keyframes ehLatidoSuave { 0%,100% { opacity: 1; filter: drop-shadow(0 0 0 rgba(255,200,0,0)); } 50% { opacity: .75; filter: drop-shadow(0 0 10px rgba(255,200,0,.8)); } }
.eh-lateral .eh-aparece { animation-name: ehAparecerSuave; }
@keyframes ehAparecerSuave { from { opacity: 0; } to { opacity: 1; } }
.eh-banda { position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 2; background: rgba(20,8,38,.9); border: 2px solid rgba(255,140,26,.5); border-radius: 16px; padding: 10px 16px; }
@media (max-width: 900px) {
  .eh-root.eh-3d { overflow-y: auto; display: block; }
  .eh-layout3d { display: block; }
  .eh-escena3d { height: 48vh; margin-bottom: 12px; }
}
.eh-flota { animation: ehFlota 3s ease-in-out infinite; }
@keyframes ehFlota { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
.eh-latido { animation: ehLatido 1s ease-in-out infinite; }
@keyframes ehLatido { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
.eh-aparece { animation: ehAparece .5s ease both; }
@keyframes ehAparece { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
.eh-susto { animation: ehSusto .45s ease; }
@keyframes ehSusto { 0%,100% { transform: none; } 20% { transform: translateX(-10px) rotate(-2deg); } 40% { transform: translateX(10px) rotate(2deg); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }
.eh-flash-rojo { position: fixed; inset: 0; pointer-events: none; z-index: 50; animation: ehFlashRojo .9s ease forwards; background: radial-gradient(circle, transparent 30%, rgba(220,0,0,.65)); }
@keyframes ehFlashRojo { from { opacity: 1; } to { opacity: 0; } }
.eh-flash-azul { position: fixed; inset: 0; pointer-events: none; z-index: 50; animation: ehFlashRojo .9s ease forwards; background: radial-gradient(circle, transparent 35%, rgba(60,160,255,.55)); }
.eh-zombi { transform-origin: 50% 100%; }
.eh-zombi.idle { animation: ehZIdle 2.4s ease-in-out infinite; }
@keyframes ehZIdle { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg) translateY(-3px); } }
.eh-zombi.golpe { animation: ehZGolpe .35s ease; }
@keyframes ehZGolpe { 0% { transform: none; filter: none; } 30% { transform: translateX(14px) rotate(4deg); filter: brightness(2) saturate(0) sepia(1) hue-rotate(-50deg); } 100% { transform: none; filter: none; } }
.eh-zombi.ataque { animation: ehZAtaque .9s ease; }
@keyframes ehZAtaque { 0% { transform: scale(1); } 40% { transform: scale(1.35) translateY(20px); } 100% { transform: scale(1); } }
.eh-zombi.muerto { animation: ehZMuerto 1.6s ease forwards; }
@keyframes ehZMuerto { 0% { transform: none; opacity: 1; } 30% { transform: rotate(-8deg); } 100% { transform: translateY(70%) rotate(18deg); opacity: .15; } }
.eh-zombi.victoria { animation: ehZRisa .5s ease-in-out infinite; }
@keyframes ehZRisa { 0%,100% { transform: translateY(0) scale(1.05); } 50% { transform: translateY(-8px) scale(1.08); } }
.eh-golpe-num { position: absolute; font-weight: 900; font-size: 2rem; color: #ffde59; text-shadow: 0 0 10px #ff3b00, 0 2px 0 #000; animation: ehNum 1s ease forwards; pointer-events: none; }
@keyframes ehNum { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(-80px) scale(1.4); } }
.eh-puerta { animation: ehPuerta 1.4s ease forwards; transform-origin: 0% 50%; }
@keyframes ehPuerta { from { transform: perspective(600px) rotateY(0); } to { transform: perspective(600px) rotateY(-75deg); } }
.eh-confeti { position: fixed; top: -30px; font-size: 26px; animation: ehCae linear forwards; pointer-events: none; z-index: 60; }
@keyframes ehCae { to { transform: translateY(115vh) rotate(540deg); } }
`;

// 🎄 Navidad: mismos componentes con otros colores (se añade encima del CSS de Halloween)
export const CSS_NAVIDAD = `
@import url('https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&display=swap');
.eh-root { color: #f1f7ff; background: radial-gradient(ellipse at 50% 0%, #1e3a6e 0%, #0b1a3a 45%, #050b1c 100%); }
.eh-titulo { font-family: 'Mountains of Christmas', Georgia, serif; font-weight: 700; color: #ffe08a; text-shadow: 0 0 12px rgba(255,220,120,.6), 0 3px 0 #7f1d1d; }
.eh-panel { background: rgba(10,24,52,.82); border-color: rgba(239,68,68,.45); box-shadow: 0 10px 40px rgba(0,0,0,.5), inset 0 0 30px rgba(34,197,94,.12); }
.eh-btn { background: linear-gradient(180deg, #ef4444, #b91c1c); color: #fff; box-shadow: 0 4px 0 #7f1d1d, 0 0 18px rgba(239,68,68,.35); }
.eh-btn:active { box-shadow: 0 2px 0 #7f1d1d; }
.eh-btn2, .eh-chip { color: #eaf2ff; }
.eh-chip.on { border-color: #22c55e; background: rgba(34,197,94,.22); box-shadow: 0 0 12px rgba(34,197,94,.35); }
.eh-opcion { background: rgba(20,60,110,.75); }
.eh-input { border-color: rgba(34,197,94,.6); }
.eh-barra { border-color: rgba(250,204,21,.6); }
.eh-barra > div { background: linear-gradient(90deg, #16a34a, #facc15); box-shadow: 0 0 16px rgba(250,204,21,.6); }
.eh-banda { background: rgba(8,20,45,.9); border-color: rgba(239,68,68,.5); }
.eh-luna { background: radial-gradient(circle at 35% 35%, #ffffff, #dbe7ff 60%, #9fb6e0); box-shadow: 0 0 60px 20px rgba(200,220,255,.25); }
.eh-niebla { background: radial-gradient(ellipse at 30% 90%, rgba(255,255,255,.22), transparent 60%), radial-gradient(ellipse at 75% 95%, rgba(255,255,255,.18), transparent 60%); }
.eh-copo { position: fixed; top: -24px; color: #fff; pointer-events: none; z-index: 0; animation: ehNieve linear infinite; opacity: .85; text-shadow: 0 0 6px rgba(255,255,255,.6); }
@keyframes ehNieve { to { transform: translateY(112vh) translateX(40px) rotate(300deg); } }
.eh-trineo { position: fixed; left: 0; font-size: 30px; pointer-events: none; animation: ehTrineo linear infinite; opacity: .9; z-index: 0; white-space: nowrap; }
/* va de izquierda a derecha: se da la vuelta (scaleX(-1)) para que los renos tiren hacia delante */
@keyframes ehTrineo { 0% { transform: translate(-30vw, 0) scaleX(-1); } 25% { transform: translate(20vw, -3vh) scaleX(-1); } 50% { transform: translate(50vw, 2vh) scaleX(-1); } 75% { transform: translate(80vw, -2vh) scaleX(-1); } 100% { transform: translate(115vw, 0) scaleX(-1); } }
`;
export const cssTema = () => (esNavidad() ? CSS + CSS_NAVIDAD : CSS);

export function Ambiente({ murcielagos = 5, ligero = false }) {
    const copos = useMemo(() => Array.from({ length: 34 }, (_, i) => ({
        left: Math.random() * 100, dur: 9 + Math.random() * 12, delay: -Math.random() * 20, size: 10 + Math.random() * 16, id: i,
    })), []);
    const bats = useMemo(() => Array.from({ length: murcielagos }, (_, i) => ({
        top: 5 + Math.random() * 45, dur: 14 + Math.random() * 16, delay: -Math.random() * 20, size: 18 + Math.random() * 18, id: i,
    })), [murcielagos]);
    if (esNavidad()) {
        if (ligero) return <style>{cssTema()}</style>;
        return (
            <>
                <style>{cssTema()}</style>
                <div className="eh-luna" />
                {copos.map(c => <div key={c.id} className="eh-copo" style={{ left: `${c.left}%`, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s`, fontSize: c.size }}>❄</div>)}
                <div className="eh-trineo" style={{ top: '9%', animationDuration: '26s', animationDelay: '-6s' }}>🦌🦌🛷🎅</div>
                <div className="eh-niebla" />
            </>
        );
    }
    if (ligero) return <style>{cssTema()}</style>;
    return (
        <>
            <style>{cssTema()}</style>
            <div className="eh-luna" />
            {bats.map(b => (
                <div key={b.id} className="eh-murcielago" style={{ top: `${b.top}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, fontSize: b.size }}>🦇</div>
            ))}
            <div className="eh-niebla" />
        </>
    );
}

export function Confeti() {
    const piezas = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
        i, left: Math.random() * 100, dur: 3 + Math.random() * 3, delay: Math.random() * 2.5, e: pick(esNavidad() ? ['🎁', '❄️', '⭐', '🎄', '🍪', '🔔'] : ['🎃', '🍬', '🍭', '✨', '🦇', '⭐']),
    })), []);
    return piezas.map(p => <div key={p.i} className="eh-confeti" style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}>{p.e}</div>);
}

// =====================================================================
//  ZOMBI (SVG)
// =====================================================================
export function Zombi({ estado = 'idle', size = 260 }) {
    if (esNavidad()) return <Grinch estado={estado} size={size} />;
    return (
        <svg viewBox="0 0 220 260" width={size} height={size * 260 / 220} className={`eh-zombi ${estado}`} style={{ overflow: 'visible' }}>
            <defs>
                <radialGradient id="ehPiel" cx="45%" cy="40%" r="65%">
                    <stop offset="0%" stopColor="#a3c97a" /><stop offset="100%" stopColor="#5b8a3c" />
                </radialGradient>
                <linearGradient id="ehRopa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5a4a7a" /><stop offset="100%" stopColor="#2e2342" />
                </linearGradient>
            </defs>
            {/* brazos estirados */}
            <g>
                <rect x="10" y="132" width="78" height="26" rx="13" fill="url(#ehRopa)" transform="rotate(-12 50 145)" />
                <ellipse cx="14" cy="150" rx="16" ry="13" fill="url(#ehPiel)" />
                <path d="M2 142 l-10 -4 M0 150 l-12 0 M2 158 l-10 4" stroke="#5b8a3c" strokeWidth="5" strokeLinecap="round" />
                <rect x="132" y="132" width="78" height="26" rx="13" fill="url(#ehRopa)" transform="rotate(12 170 145)" />
                <ellipse cx="206" cy="150" rx="16" ry="13" fill="url(#ehPiel)" />
                <path d="M218 142 l10 -4 M220 150 l12 0 M218 158 l10 4" stroke="#5b8a3c" strokeWidth="5" strokeLinecap="round" />
            </g>
            {/* torso con camisa rota */}
            <path d="M62 128 Q110 112 158 128 L166 230 L54 230 Z" fill="url(#ehRopa)" />
            <path d="M54 230 l10 -14 l10 14 l12 -16 l10 16 l12 -12 l12 12 l12 -16 l10 16 l12 -14 l12 14 Z" fill="#1a0b2e" />
            <path d="M95 150 l6 18 l-8 10" stroke="#a3c97a" strokeWidth="6" fill="none" />
            <circle cx="132" cy="175" r="9" fill="#5b8a3c" />
            {/* cuello */}
            <rect x="96" y="104" width="28" height="26" fill="#6f9a4a" />
            {/* cabeza */}
            <path d="M58 60 Q58 8 110 8 Q164 8 162 62 Q162 108 110 112 Q58 108 58 60 Z" fill="url(#ehPiel)" />
            <ellipse cx="86" cy="40" rx="12" ry="8" fill="#6f9a4a" opacity=".7" />
            <ellipse cx="140" cy="86" rx="10" ry="6" fill="#4d7a30" opacity=".6" />
            {/* pelo */}
            <path d="M70 26 l-6 -14 M86 14 l-2 -14 M110 9 l2 -14 M132 13 l6 -12 M150 24 l10 -10" stroke="#2b1d12" strokeWidth="5" strokeLinecap="round" />
            {/* cicatriz */}
            <path d="M120 22 L150 40" stroke="#2f4a1d" strokeWidth="3" />
            {[0, 1, 2, 3].map(i => <path key={i} d={`M${124 + i * 8} ${20 + i * 5} l6 -8`} stroke="#2f4a1d" strokeWidth="2.5" />)}
            {/* ojos */}
            <circle cx="88" cy="60" r="17" fill="#fffbe6" />
            <circle cx="91" cy="62" r="7" fill="#d10000"><animate attributeName="r" values="7;5;7" dur="2s" repeatCount="indefinite" /></circle>
            <circle cx="134" cy="58" r="11" fill="#fffbe6" />
            <circle cx="132" cy="60" r="5" fill="#d10000" />
            <path d="M70 40 L104 48 M120 46 L150 40" stroke="#2b1d12" strokeWidth="5" strokeLinecap="round" />
            {/* boca */}
            <path d="M80 88 Q110 104 142 86 Q138 100 110 102 Q84 102 80 88 Z" fill="#2b0a0a" />
            <path d="M88 91 l4 7 l4 -6 l4 7 l4 -6 l4 7 l4 -6 l4 7 l4 -6 l4 6 l4 -7" stroke="#fffbe6" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
            {/* lápida delante */}
            <path d="M40 260 L40 214 Q40 190 70 190 L150 190 Q180 190 180 214 L180 260 Z" fill="#6b6f7a" stroke="#3d404a" strokeWidth="4" />
            <text x="110" y="232" textAnchor="middle" fontSize="26" fontWeight="900" fill="#3d404a" fontFamily="Creepster, fantasy">R.I.P.</text>
            <path d="M30 258 Q110 244 190 258" stroke="#3a2a12" strokeWidth="8" fill="none" />
        </svg>
    );
}

/** El Grinch (2D): pelo verde, ojos amarillos, traje de Papá Noel robado y el saco de los regalos. */
export function Grinch({ estado = 'idle', size = 260 }) {
    return (
        <svg viewBox="0 0 220 260" width={size} height={size * 260 / 220} className={`eh-zombi ${estado}`} style={{ overflow: 'visible' }}>
            <defs>
                <radialGradient id="ehPelo" cx="45%" cy="40%" r="65%"><stop offset="0%" stopColor="#9ccc65" /><stop offset="100%" stopColor="#558b2f" /></radialGradient>
                <linearGradient id="ehTraje" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e53935" /><stop offset="100%" stopColor="#9b1c1c" /></linearGradient>
            </defs>
            {/* brazos */}
            <rect x="14" y="134" width="74" height="24" rx="12" fill="url(#ehTraje)" transform="rotate(-18 50 145)" />
            <rect x="132" y="134" width="74" height="24" rx="12" fill="url(#ehTraje)" transform="rotate(18 170 145)" />
            <circle cx="22" cy="160" r="13" fill="#f8fafc" /><circle cx="198" cy="160" r="13" fill="#f8fafc" />
            <path d="M10 166 q-10 4 -12 14 M16 172 q-6 8 -4 16 M24 172 q0 8 4 14" stroke="url(#ehPelo)" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M210 166 q10 4 12 14 M204 172 q6 8 4 16 M196 172 q0 8 -4 14" stroke="url(#ehPelo)" strokeWidth="6" fill="none" strokeLinecap="round" />
            {/* cuerpo con traje rojo, ribete blanco y cinturón */}
            <path d="M60 126 Q110 110 160 126 L168 232 L52 232 Z" fill="url(#ehTraje)" />
            <rect x="104" y="122" width="12" height="110" fill="#f8fafc" />
            <rect x="54" y="186" width="112" height="16" fill="#111827" />
            <rect x="100" y="183" width="20" height="22" rx="3" fill="none" stroke="#facc15" strokeWidth="5" />
            <path d="M52 232 L168 232" stroke="#f8fafc" strokeWidth="12" strokeLinecap="round" />
            {/* cabeza peluda */}
            <path d="M58 64 Q52 16 110 14 Q168 16 162 64 Q166 104 110 112 Q54 104 58 64 Z" fill="url(#ehPelo)" />
            <path d="M58 70 l-10 6 l10 2 l-8 8 l12 -2 M162 70 l10 6 l-10 2 l8 8 l-12 -2" stroke="#558b2f" strokeWidth="4" fill="none" strokeLinejoin="round" />
            {/* cejas, ojos y sonrisa pícara */}
            <path d="M68 46 Q86 30 104 46" stroke="#33691e" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M116 44 Q134 26 154 40" stroke="#33691e" strokeWidth="7" fill="none" strokeLinecap="round" />
            <ellipse cx="88" cy="60" rx="15" ry="11" fill="#facc15" /><ellipse cx="134" cy="58" rx="15" ry="11" fill="#facc15" />
            <circle cx="92" cy="61" r="5" fill="#b91c1c"><animate attributeName="r" values="5;3.5;5" dur="2.4s" repeatCount="indefinite" /></circle>
            <circle cx="130" cy="59" r="5" fill="#b91c1c" />
            <path d="M74 84 Q110 112 150 80 Q140 104 110 104 Q82 102 74 84 Z" fill="#1b3a0e" />
            <path d="M84 88 Q110 104 140 86" stroke="#fffbe6" strokeWidth="4" fill="none" />
            {/* gorro de Papá Noel */}
            <path d="M58 40 Q100 -10 160 30 Q182 46 196 30 Q168 0 120 -6 Q74 -8 58 40 Z" fill="#dc2626" />
            <path d="M54 42 Q110 20 166 36" stroke="#f8fafc" strokeWidth="14" fill="none" strokeLinecap="round" />
            <circle cx="198" cy="30" r="12" fill="#f8fafc" />
            {/* saco de los regalos delante */}
            <path d="M44 260 Q34 214 70 196 L150 196 Q186 214 176 260 Z" fill="#a16207" stroke="#713f12" strokeWidth="4" />
            <rect x="74" y="178" width="30" height="26" fill="#22c55e" stroke="#14532d" strokeWidth="3" /><rect x="86" y="178" width="6" height="26" fill="#facc15" />
            <rect x="112" y="172" width="34" height="30" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" /><rect x="126" y="172" width="6" height="30" fill="#f8fafc" />
            <path d="M80 214 Q110 224 140 214" stroke="#713f12" strokeWidth="4" fill="none" />
        </svg>
    );
}

export function Corazones({ vidas, max }) {
    return (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
            {Array.from({ length: max }, (_, i) => (
                <span key={i} style={{ fontSize: '1.6rem', filter: i < vidas ? 'none' : 'grayscale(1) opacity(.3)', transition: 'filter .4s' }}>❤️</span>
            ))}
        </div>
    );
}

export function BarraVidaZombi({ hp, hpMax }) {
    const pct = hpMax ? Math.max(0, Math.min(100, (hp / hpMax) * 100)) : 0;
    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '.9rem', marginBottom: 4 }}>
                <span>{tr("🧟 Vida del zombi")}</span><span>{Math.max(0, hp)} / {hpMax}</span>
            </div>
            <div className="eh-barra"><div style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#16a34a,#84cc16)', boxShadow: '0 0 16px rgba(132,204,22,.7)' }} /></div>
        </div>
    );
}

export function MapaMansion({ pruebas = [], salaIdx, amuletos = [], fase }) {
    return (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
            {pruebas.map((p, i) => {
                const s = infoPrueba(p, i, pruebas);
                const hecho = amuletos.includes(p.id);
                const actual = i === salaIdx && !['BATALLA', 'VICTORIA', 'DERROTA', 'LOBBY', 'INTRO'].includes(fase);
                return (
                    <div key={p.id || i} title={s.nombre} style={{
                        width: 50, height: 60, borderRadius: '24px 24px 6px 6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                        background: hecho ? 'rgba(255,170,40,.25)' : actual ? 'rgba(160,80,255,.35)' : 'rgba(0,0,0,.35)',
                        border: `2px solid ${hecho ? '#ffb347' : actual ? '#c084fc' : 'rgba(255,255,255,.15)'}`,
                        boxShadow: actual ? '0 0 18px rgba(192,132,252,.7)' : hecho ? '0 0 12px rgba(255,170,40,.5)' : 'none',
                    }} className={actual ? 'eh-latido' : ''}>
                        {hecho ? s.amuleto.emoji : actual ? s.emoji : '🔒'}
                    </div>
                );
            })}
            <div style={{ fontSize: '1.4rem', opacity: .7 }}>➜</div>
            <div style={{
                width: 60, height: 60, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem',
                background: fase === 'BATALLA' ? 'rgba(220,0,0,.35)' : 'rgba(0,0,0,.35)', border: `2px solid ${fase === 'BATALLA' ? '#ef4444' : 'rgba(255,255,255,.15)'}`,
            }}>{infoTema().villano}</div>
        </div>
    );
}

// =====================================================================
//  TARJETA DE PREGUNTA (móvil)
// =====================================================================
export function TarjetaPregunta({ pregunta, feedback, onResponder, color = '#ff8c1a' }) {
    if (!pregunta) return null;
    return (
        <div className={`eh-panel eh-aparece ${feedback && !feedback.ok ? 'eh-susto' : ''}`} style={{ padding: 18, borderColor: color + '88' }}>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: 8, textAlign: 'center' }}>{pregunta.texto}</div>
            {pregunta.img && (
                <div style={{ textAlign: 'center', margin: '8px 0 12px' }}>
                    <img src={pregunta.img} alt="" style={{ maxWidth: '100%', maxHeight: 150, borderRadius: 10, border: '3px solid rgba(255,255,255,.3)', background: '#fff' }} />
                </div>
            )}
            {pregunta.detalle && (
                <div style={{
                    textAlign: 'center', margin: '6px 0 14px', padding: '10px 12px', borderRadius: 12, background: 'rgba(0,0,0,.35)',
                    fontSize: pregunta.grande ? '1.7rem' : '1rem', fontWeight: pregunta.grande ? 900 : 600, lineHeight: 1.35,
                }}>{pregunta.detalle}</div>
            )}
            {pregunta.frase && (
                <div style={{ textAlign: 'center', margin: '6px 0 14px', padding: '10px 12px', borderRadius: 12, background: 'rgba(0,0,0,.35)', fontSize: '1.15rem', lineHeight: 1.6 }}>
                    {pregunta.frase.tokens.map((t, i) => (
                        <span key={i} style={i === pregunta.frase.resaltar ? { background: '#ff8c1a', color: '#1a0700', borderRadius: 6, padding: '0 6px', fontWeight: 900 } : null}>{t}{' '}</span>
                    ))}
                </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: pregunta.opciones.length > 2 && pregunta.opciones.every(o => o.length < 18) ? '1fr 1fr' : '1fr', gap: 10 }}>
                {pregunta.opciones.map((o, i) => {
                    let cls = 'eh-opcion';
                    if (feedback) { if (i === pregunta.correcta) cls += ' ok'; else if (i === feedback.elegida) cls += ' mal'; }
                    return <button key={i} className={cls} disabled={!!feedback} onClick={() => onResponder(i)}>{o}</button>;
                })}
            </div>
        </div>
    );
}



// =====================================================================
//  NARRADOR: frase según la fase + subtítulo en la pantalla proyectada
// =====================================================================
/** Frase del narrador al entrar en una fase (null = ninguna). */
export function idNarracionFase(fase, salaIdx, total, agotado) {
    switch (fase) {
        case 'LOBBY': return 'bienvenida';
        case 'INTRO': return 'intro';
        case 'RETOS': case 'JUEGO': return narracionSala(salaIdx, total);
        case 'CANDADO': return 'candado';
        case 'ABIERTA': return 'abierta';
        case 'BATALLA': return agotado ? 'agotado' : 'batalla';
        case 'VICTORIA': return 'victoria';
        case 'DERROTA': return 'derrota';
        default: return null;
    }
}

export function useNarrador(audio, activo) {
    const [subtitulo, setSubtitulo] = useState('');
    const t = useRef(null);
    const activoRef = useRef(activo);
    activoRef.current = activo;
    const idioma = idiomaEscape();
    useEffect(() => { audio.precargarVoces([...Object.keys(NARRACION).map(urlNarracion), ...(esNavidad() ? urlsRisa() : [])]); }, [audio, idioma]);
    useEffect(() => () => clearTimeout(t.current), []);
    useEffect(() => { if (!activo) { audio.callarNarrador(); setSubtitulo(''); } }, [activo, audio]);
    const decir = useCallback((id, retraso = 0) => {
        const risa = esNavidad() && CON_RISA.includes(id);   // 🎅 «¡Jo, jo, jo!» grabado aparte, antes de la frase
        const texto = risa ? `${textoRisa()} ${textoNarracion(id)}` : textoNarracion(id);
        if (!texto || !activoRef.current) return;
        clearTimeout(t.current);
        t.current = setTimeout(async () => {
            if (!activoRef.current) return;
            setSubtitulo(texto);
            let durRisa = 0;
            if (risa) {
                // cada «jo» un poco más grave y más lento, sin los silencios de la grabación
                const urls = urlsRisa();
                for (let k = 0; k < urls.length && activoRef.current; k++) {
                    const d = await audio.narrar(urls[k], { recortar: true, velocidad: urls.length > 1 ? 0.92 - k * 0.05 : 0.9 });
                    if (d) { durRisa += d; await new Promise(r => setTimeout(r, d * 1000 + (k === urls.length - 1 ? 250 : 30))); }
                }
                if (!activoRef.current) return;
            }
            const dur = await audio.narrar(urlNarracion(id));
            clearTimeout(t.current);
            // sin audio (archivo ausente o bloqueado), el subtítulo se lee igualmente
            t.current = setTimeout(() => setSubtitulo(s => (s === texto ? '' : s)), dur ? dur * 1000 + 400 : 4000 + texto.length * 45);
        }, retraso);
    }, [audio]);
    return { decir, subtitulo };
}

export function Subtitulo({ texto }) {
    if (!texto) return null;
    return (
        <div style={{ position: 'fixed', left: 0, right: 0, top: 70, zIndex: 40, display: 'flex', justifyContent: 'center', padding: '0 12px', pointerEvents: 'none' }}>
        <div key={texto} className="eh-aparece" style={{
            boxSizing: 'border-box', width: '100%', maxWidth: 900,
            padding: '10px 18px', borderRadius: 14, background: 'rgba(8,2,18,.86)', border: '2px solid rgba(255,140,26,.45)',
            color: '#f5e9ff', fontStyle: 'italic', fontSize: 'clamp(1rem,1.7vw,1.35rem)', lineHeight: 1.4, textAlign: 'center',
            boxShadow: '0 8px 30px rgba(0,0,0,.6)', pointerEvents: 'none',
        }}>🕯️ {texto}</div>
        </div>
    );
}

/** Botones 🇪🇸 / 🇬🇧: el escape room solo está en español e inglés (cambia el idioma de toda la web). */
export function SelectorIdiomaEscape() {
    const { setIdioma } = useLanguage();
    const actual = idiomaEscape();
    return (
        <div style={{ display: 'inline-flex', gap: 4 }}>
            {Object.entries(IDIOMAS_ESCAPE).map(([l, info]) => (
                <button key={l} className={`eh-chip ${actual === l ? 'on' : ''}`} style={{ padding: '5px 10px', fontSize: '.85rem' }} title={info.etiqueta} onClick={() => setIdioma(l)}>
                    {info.bandera} {l.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
