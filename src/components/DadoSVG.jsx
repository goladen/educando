// Dado SVG con animación y sonidos de tirada/salto (sin archivos de audio).
// Compartido por Trivial.jsx y «El juego de nuestras vidas».

// Dice roll: procedural noise bursts via Web Audio (no asset needed)
export const playDiceSound = () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        for (let i = 0; i < 7; i++) {
            const delay = i * 0.09;
            const bufSize = Math.floor(ctx.sampleRate * 0.045);
            const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let j = 0; j < bufSize; j++) {
                data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufSize * 0.35));
            }
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.28 - i * 0.02, ctx.currentTime + delay);
            src.connect(gain);
            gain.connect(ctx.destination);
            src.start(ctx.currentTime + delay);
        }
    } catch(e) {}
};

export const playJumpSound = () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    } catch(e) {}
};

// ─── DADO SVG ─────────────────────────────────────────────────────────────────
const DICE_DOTS = {
    1: [[50, 50]],
    2: [[30, 30], [70, 70]],
    3: [[30, 30], [50, 50], [70, 70]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
    6: [[30, 25], [70, 25], [30, 50], [70, 50], [30, 75], [70, 75]],
};

if (typeof document !== 'undefined' && !document.getElementById('dado-svg-css')) {
    const s = document.createElement('style');
    s.id = 'dado-svg-css';
    s.textContent = `
        @keyframes diceSpin {
            0%   { transform: rotate(-12deg) scale(1.08); }
            50%  { transform: rotate(12deg)  scale(0.94); }
            100% { transform: rotate(-12deg) scale(1.08); }
        }`;
    document.head.appendChild(s);
}

export function DiceFace({ value, rolling, size = 62 }) {
    const positions = DICE_DOTS[value] || [];
    return (
        <svg
            width={size} height={size} viewBox="0 0 100 100"
            style={{
                filter: rolling
                    ? 'drop-shadow(0 0 10px #38bdf8) drop-shadow(0 0 4px #7dd3fc)'
                    : value
                        ? 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))'
                        : 'none',
                animation: rolling ? 'diceSpin 0.12s linear infinite' : 'none',
                display: 'block',
            }}
        >
            <defs>
                <linearGradient id="dg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
            </defs>
            <rect x="5" y="5" width="90" height="90" rx="18" ry="18"
                fill={rolling ? '#0f172a' : 'url(#dg)'}
                stroke={rolling ? '#38bdf8' : '#94a3b8'}
                strokeWidth="2.5"
            />
            {positions.map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="9"
                    fill={rolling ? '#38bdf8' : '#1e293b'}
                />
            ))}
        </svg>
    );
}
