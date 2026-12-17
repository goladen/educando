import React from 'react';

// Figuras SVG de la PAU: región factible de programación lineal (en la
// solución) y la finca entre el río y el camino (CCSS 2025 extraordinaria).
const fmt = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const paso = (m) => { const b = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000]; return b.find((s) => m / s <= 8) || 1000; };

// pl: { restr: [[a, b, '<=' | '>=', c]], vert: [[x, y]], opt: [x, y], max: [xMax, yMax] }
export function RegionPL({ pl, ancho = 340 }) {
    const [xM, yM] = pl.max;
    const W = ancho, H = Math.round(ancho * 0.82), m = 34;
    const sx = (x) => m + (x / xM) * (W - m - 10), sy = (y) => H - m - (y / yM) * (H - m - 10);
    const cx = pl.vert.reduce((s, v) => s + v[0], 0) / pl.vert.length, cy = pl.vert.reduce((s, v) => s + v[1], 0) / pl.vert.length;
    const orden = [...pl.vert].sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
    const colores = ['#2563eb', '#db2777', '#ea580c', '#7c3aed'];
    // Recta a·x + b·y = c recortada al rectángulo [0, xM] × [0, yM]
    const segmento = ([a, b, , c]) => {
        const pts = [];
        if (b !== 0) { [0, xM].forEach((x) => { const y = (c - a * x) / b; if (y >= -1e-9 && y <= yM + 1e-9) pts.push([x, y]); }); }
        if (a !== 0) { [0, yM].forEach((y) => { const x = (c - b * y) / a; if (x >= -1e-9 && x <= xM + 1e-9) pts.push([x, y]); }); }
        const u = pts.filter((p, i) => pts.findIndex((q) => Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) === i);
        return u.length >= 2 ? [u[0], u[1]] : null;
    };
    const px = paso(xM), py = paso(yM);
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, background: 'white', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            {Array.from({ length: Math.floor(xM / px) + 1 }, (_, i) => i * px).map((x) => <g key={`x${x}`}><line x1={sx(x)} x2={sx(x)} y1={sy(0)} y2={sy(yM)} stroke="#f1f5f9" /><text x={sx(x)} y={H - m + 14} fontSize="10" textAnchor="middle" fill="#64748b">{x}</text></g>)}
            {Array.from({ length: Math.floor(yM / py) + 1 }, (_, i) => i * py).map((y) => <g key={`y${y}`}><line x1={sx(0)} x2={sx(xM)} y1={sy(y)} y2={sy(y)} stroke="#f1f5f9" /><text x={m - 5} y={sy(y) + 3} fontSize="10" textAnchor="end" fill="#64748b">{y}</text></g>)}
            <polygon points={orden.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill="#14b8a633" stroke="#0d9488" strokeWidth="2" />
            {pl.restr.map((r, i) => { const s = segmento(r); return s && <line key={i} x1={sx(s[0][0])} y1={sy(s[0][1])} x2={sx(s[1][0])} y2={sy(s[1][1])} stroke={colores[i % 4]} strokeWidth="1.6" strokeDasharray="5 3" />; })}
            <line x1={sx(0)} y1={sy(0)} x2={sx(xM)} y2={sy(0)} stroke="#334155" strokeWidth="1.4" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(yM)} stroke="#334155" strokeWidth="1.4" />
            <text x={sx(xM) - 2} y={sy(0) - 5} fontSize="12" textAnchor="end" fontStyle="italic" fill="#334155">x</text>
            <text x={sx(0) + 6} y={sy(yM) + 11} fontSize="12" fontStyle="italic" fill="#334155">y</text>
            {pl.vert.map(([x, y], i) => {
                const opt = pl.opt && x === pl.opt[0] && y === pl.opt[1];
                return <g key={i}><circle cx={sx(x)} cy={sy(y)} r={opt ? 6 : 4} fill={opt ? '#dc2626' : '#0f172a'} /><text x={x > xM * 0.75 ? sx(x) - 7 : sx(x) + 7} y={sy(y) - 6} textAnchor={x > xM * 0.75 ? 'end' : 'start'} fontSize="11" fontWeight={opt ? 800 : 600} fill={opt ? '#dc2626' : '#0f172a'}>({fmt(x)}, {fmt(y)})</text></g>;
            })}
        </svg>
    );
}

// Finca entre y = (x − 2)² + 1 (río) e y = 2x (camino)
export function Finca({ ancho = 260 }) {
    const W = ancho, H = Math.round(ancho * 0.9), m = 22, xM = 6, yM = 12;
    const sx = (x) => m + (x / xM) * (W - m - 8), sy = (y) => H - m - (y / yM) * (H - m - 8);
    const rio = Array.from({ length: 61 }, (_, i) => i * 0.1).map((x) => [x, (x - 2) ** 2 + 1]).filter(([, y]) => y <= yM);
    const zona = [...Array.from({ length: 41 }, (_, i) => 1 + i * 0.1).map((x) => [x, (x - 2) ** 2 + 1]), ...Array.from({ length: 41 }, (_, i) => 5 - i * 0.1).map((x) => [x, 2 * x])];
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, background: 'white' }}>
            <polygon points={zona.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill="#1d4ed8" opacity="0.85" />
            <polyline points={rio.map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} fill="none" stroke="#334155" strokeWidth="1.4" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(6)} y2={sy(12)} stroke="#334155" strokeWidth="1.4" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(xM)} y2={sy(0)} stroke="#334155" /><line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(yM)} stroke="#334155" />
            <text x={sx(xM) - 4} y={sy(0) + 14} fontSize="11">x</text><text x={sx(0) - 12} y={sy(yM) + 8} fontSize="11">y</text>
            <text x={sx(2.2)} y={sy(6.2)} fontSize="11" fill="#be123c" transform={`rotate(-50 ${sx(2.2)} ${sy(6.2)})`}>Camino</text>
            <text x={sx(4.6)} y={sy(3.2)} fontSize="11" fill="#be123c" transform={`rotate(-45 ${sx(4.6)} ${sy(3.2)})`}>Río</text>
        </svg>
    );
}

// ── Física y Química ─────────────────────────────────────────────────────────
// Cargas y puntos en una cuadrícula: puntos = [{ x, y, l, tipo: 'carga' | 'punto' }]
function Cargas({ puntos, xM = 4, yM = 3 }) {
    const W = 260, H = 200, m = 28;
    const sx = (x) => m + (x / xM) * (W - m - 14), sy = (y) => H - m - (y / yM) * (H - m - 14);
    return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W, background: 'white' }}>
            {Array.from({ length: xM + 1 }, (_, i) => <line key={`v${i}`} x1={sx(i)} y1={sy(0)} x2={sx(i)} y2={sy(yM)} stroke="#e2e8f0" />)}
            {Array.from({ length: yM + 1 }, (_, i) => <line key={`h${i}`} x1={sx(0)} y1={sy(i)} x2={sx(xM)} y2={sy(i)} stroke="#e2e8f0" />)}
            <line x1={sx(0)} y1={sy(0)} x2={sx(xM)} y2={sy(0)} stroke="#334155" strokeWidth="1.5" /><line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(yM)} stroke="#334155" strokeWidth="1.5" />
            {Array.from({ length: xM }, (_, i) => <text key={`tx${i}`} x={sx(i + 1)} y={sy(0) + 14} fontSize="11" textAnchor="middle">{i + 1}</text>)}
            {Array.from({ length: yM }, (_, i) => <text key={`ty${i}`} x={sx(0) - 8} y={sy(i + 1) + 4} fontSize="11" textAnchor="end">{i + 1}</text>)}
            <text x={sx(xM)} y={sy(0) - 6} fontSize="11" textAnchor="end">x (m)</text><text x={sx(0) + 4} y={sy(yM) + 10} fontSize="11">y (m)</text>
            {puntos.map((p) => (
                <g key={p.l}>
                    {p.tipo === 'punto'
                        ? <text x={sx(p.x)} y={sy(p.y) + 5} fontSize="15" textAnchor="middle" fontWeight="700">×</text>
                        : <circle cx={sx(p.x)} cy={sy(p.y)} r="5" fill="#0f172a" />}
                    <text x={sx(p.x) + 8} y={sy(p.y) - 7} fontSize="13" fontStyle="italic" fill="#1d4ed8">{p.l}</text>
                </g>
            ))}
        </svg>
    );
}

// Dos hilos verticales con corriente hacia arriba separados d
function Cables() {
    return (
        <svg viewBox="0 0 260 170" style={{ width: '100%', maxWidth: 260, background: 'white' }}>
            {[70, 200].map((x, i) => (
                <g key={x}>
                    <line x1={x} y1={150} x2={x} y2={18} stroke="#0f172a" strokeWidth="2" />
                    <polygon points={`${x - 6},26 ${x},12 ${x + 6},26`} fill="#0f172a" />
                    <text x={x + 8} y={95} fontSize="14" fontStyle="italic">I{i + 1}</text>
                </g>
            ))}
            <line x1={70} y1={140} x2={200} y2={140} stroke="#475569" strokeDasharray="5 4" />
            <text x={135} y={160} fontSize="13" fontStyle="italic" textAnchor="middle">d = 12 cm</text>
            <line x1={18} y1={150} x2={40} y2={150} stroke="#334155" /><line x1={18} y1={150} x2={18} y2={128} stroke="#334155" />
            <text x={42} y={154} fontSize="11">x</text><text x={14} y={124} fontSize="11">y</text>
        </svg>
    );
}

// Pila con dos electrodos y puente salino
function Pila({ izq, der }) {
    return (
        <svg viewBox="0 0 300 190" style={{ width: '100%', maxWidth: 300, background: 'white' }}>
            <rect x="105" y="8" width="90" height="22" rx="4" fill="#f1f5f9" stroke="#334155" /><text x="150" y="23" fontSize="11" textAnchor="middle" fontWeight="700">Voltímetro</text>
            <polyline points="60,60 60,19 105,19" fill="none" stroke="#334155" /><polyline points="240,60 240,19 195,19" fill="none" stroke="#334155" />
            {[[20, izq], [180, der]].map(([x, t], i) => (
                <g key={x}>
                    <path d={`M${x},70 L${x},150 L${x + 100},150 L${x + 100},70`} fill="none" stroke="#334155" strokeWidth="1.5" />
                    <rect x={x + 1} y="95" width="98" height="54" fill="#bfdbfe" opacity="0.6" />
                    <rect x={x + 32} y="60" width="16" height="75" fill="#94a3b8" stroke="#334155" />
                    <text x={x + 50} y="168" fontSize="11" textAnchor="middle" fontWeight="700">Electrodo {i + 1}</text>
                    <text x={x + 50} y="182" fontSize="11" textAnchor="middle">{t}</text>
                </g>
            ))}
            <path d="M95,128 L95,62 L205,62 L205,128" fill="none" stroke="#64748b" strokeWidth="9" opacity="0.6" />
            <text x="150" y="56" fontSize="10" textAnchor="middle">Puente salino</text>
        </svg>
    );
}

// Tabla periódica (periodos 1-5) con letras en algunas casillas: letras = { 'periodo,grupo': 'A' }
function TablaPeriodica({ letras }) {
    const c = 15, x0 = 6, y0 = 6;
    const existe = (p, g) => (p === 1 ? g === 1 || g === 18 : p <= 3 ? g <= 2 || g >= 13 : true);
    const celdas = [];
    for (let p = 1; p <= 5; p++) for (let g = 1; g <= 18; g++) if (existe(p, g)) celdas.push([p, g]);
    return (
        <svg viewBox={`0 0 ${18 * c + 12} ${5 * c + 12}`} style={{ width: '100%', maxWidth: 320, background: 'white' }}>
            {celdas.map(([p, g]) => {
                const l = letras[`${p},${g}`];
                return (
                    <g key={`${p}-${g}`}>
                        <rect x={x0 + (g - 1) * c} y={y0 + (p - 1) * c} width={c} height={c} fill={l ? '#fde68a' : 'white'} stroke="#475569" strokeWidth="0.8" />
                        {l && <text x={x0 + (g - 1) * c + c / 2} y={y0 + (p - 1) * c + c - 4} fontSize="10" fontWeight="800" textAnchor="middle">{l}</text>}
                    </g>
                );
            })}
        </svg>
    );
}

export function FiguraEnunciado({ fig }) {
    if (!fig) return null;
    const caja = (el, max = 300) => <div style={{ maxWidth: max, margin: '8px auto' }}>{el}</div>;
    if (fig.tipo === 'cargas') return caja(<Cargas puntos={fig.puntos} />, 260);
    if (fig.tipo === 'cables') return caja(<Cables />, 260);
    if (fig.tipo === 'pila') return caja(<Pila izq={fig.izq} der={fig.der} />);
    if (fig.tipo === 'tablaPeriodica') return caja(<TablaPeriodica letras={fig.letras} />, 320);
    if (fig.tipo === 'tablero') return <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>{[1, 2, 3].map((n) => <div key={n} style={{ width: 64, height: 64, border: '3px solid #0f172a', marginLeft: n > 1 ? -3 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 600, background: 'white' }}>{n}</div>)}</div>;
    // Imagen recortada del examen oficial (Biología): public/pau/…
    if (fig.tipo === 'img') return <div style={{ maxWidth: fig.ancho || 420, margin: '10px auto', textAlign: 'center' }}><img src={fig.src} alt={fig.alt || 'Figura del examen'} style={{ width: '100%', height: 'auto', borderRadius: 8, border: '1px solid #e2e8f0', background: 'white' }} />{fig.pie && <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 2 }}>{fig.pie}</div>}</div>;
    if (fig.tipo === 'finca') return <div style={{ maxWidth: 260, margin: '8px auto' }}><Finca /></div>;
    return null;
}
