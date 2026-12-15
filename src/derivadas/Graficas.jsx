import React, { useId, useRef } from 'react';
import { compilar } from './simbolico.js';
import { renderMath } from '../utils/MathRender';

// ─────────────────────────────────────────────────────────────────────────────
//  Gráfica SVG de funciones: curvas (con saltos en las asíntotas), puntos,
//  rectas (tangentes / secantes), cuadrícula y un punto arrastrable opcional.
//  graf = { fns:[{n|f, color, nombre, dash}], ventana:{x0,x1,y0,y1}, puntos:[{x,y,et,color}],
//           rectas:[{m,x,y,color,dash,corta}], cuadricula, escalon:{x,y,m}, ejes:['x','y'] }
// ─────────────────────────────────────────────────────────────────────────────
const paso = (r) => { const b = r / 10; const e = 10 ** Math.floor(Math.log10(b)); return [1, 2, 5, 10].map((k) => k * e).find((k) => k >= b) || e; };

export default function Grafica({ graf, ancho = 460, alto = 320, onArrastrar, onClick, mini = false }) {
    const ref = useRef(null);
    const idClip = `clip${useId().replace(/:/g, '')}`;
    const { x0, x1, y0, y1 } = graf.ventana;
    const px = (x) => ((x - x0) / (x1 - x0)) * ancho;
    const py = (y) => alto - ((y - y0) / (y1 - y0)) * alto;
    const dx = paso(x1 - x0), dy = paso(y1 - y0);
    const lineas = [];
    for (let x = Math.ceil(x0 / dx) * dx; x <= x1 + 1e-9; x += dx) lineas.push(<line key={`gx${x}`} x1={px(x)} x2={px(x)} y1={0} y2={alto} stroke={Math.abs(x) < 1e-9 ? '#334155' : '#e2e8f0'} strokeWidth={Math.abs(x) < 1e-9 ? 1.6 : 1} />);
    for (let y = Math.ceil(y0 / dy) * dy; y <= y1 + 1e-9; y += dy) lineas.push(<line key={`gy${y}`} y1={py(y)} y2={py(y)} x1={0} x2={ancho} stroke={Math.abs(y) < 1e-9 ? '#334155' : '#e2e8f0'} strokeWidth={Math.abs(y) < 1e-9 ? 1.6 : 1} />);
    const etiquetas = [];
    if (!mini) {
        const ejeY = Math.min(Math.max(py(0), 12), alto - 4), ejeX = Math.min(Math.max(px(0), 4), ancho - 24);
        for (let x = Math.ceil(x0 / dx) * dx; x <= x1 + 1e-9; x += dx) if (Math.abs(x) > 1e-9) etiquetas.push(<text key={`tx${x}`} x={px(x)} y={ejeY + 13} fontSize="11" textAnchor="middle" fill="#64748b">{+x.toFixed(4)}</text>);
        for (let y = Math.ceil(y0 / dy) * dy; y <= y1 + 1e-9; y += dy) if (Math.abs(y) > 1e-9) etiquetas.push(<text key={`ty${y}`} x={ejeX + 4} y={py(y) + 4} fontSize="11" fill="#64748b">{+y.toFixed(4)}</text>);
        const [ex, ey] = graf.ejes || ['x', 'y'];
        etiquetas.push(<text key="ex" x={ancho - 6} y={ejeY - 5} fontSize="13" fontWeight="800" textAnchor="end" fill="#334155">{ex}</text>);
        etiquetas.push(<text key="ey" x={ejeX + 6} y={13} fontSize="13" fontWeight="800" fill="#334155">{ey}</text>);
    }
    const curvas = (graf.fns || []).map((g, k) => {
        const f = g.f || compilar(g.n);
        let d = '', antes = null;
        const N = Math.round(ancho / 1.5);
        for (let i = 0; i <= N; i++) {
            const x = x0 + ((x1 - x0) * i) / N;
            let y; try { y = f(x); } catch { y = NaN; }
            const Y = py(y);
            if (!Number.isFinite(y) || Math.abs(Y) > alto * 6) { antes = null; continue; }
            if (antes !== null && Math.abs(Y - antes) > alto * 1.2) antes = null;
            d += `${antes === null ? 'M' : 'L'}${px(x).toFixed(1)},${Y.toFixed(1)}`;
            antes = Y;
        }
        return <path key={`f${k}`} d={d} fill="none" stroke={g.color || '#2563eb'} strokeWidth={mini ? 2.6 : 3} strokeDasharray={g.dash ? '7 5' : undefined} strokeLinejoin="round" />;
    });
    const rectas = (graf.rectas || []).map((r, k) => {
        const a = r.corta ? r.x - (x1 - x0) * 0.12 : x0, b = r.corta ? r.x + (x1 - x0) * 0.12 : x1;
        return <line key={`r${k}`} x1={px(a)} y1={py(r.y + r.m * (a - r.x))} x2={px(b)} y2={py(r.y + r.m * (b - r.x))} stroke={r.color || '#dc2626'} strokeWidth="2.4" strokeDasharray={r.dash ? '6 4' : undefined} />;
    });
    const esc = graf.escalon;
    const escalon = esc && (
        <g>
            <line x1={px(esc.x)} y1={py(esc.y)} x2={px(esc.x + 1)} y2={py(esc.y)} stroke="#16a34a" strokeWidth="3" />
            <line x1={px(esc.x + 1)} y1={py(esc.y)} x2={px(esc.x + 1)} y2={py(esc.y + esc.m)} stroke="#16a34a" strokeWidth="3" />
            <text x={px(esc.x + 0.5)} y={py(esc.y) + (esc.m > 0 ? 15 : -6)} fontSize="13" fontWeight="900" fill="#16a34a" textAnchor="middle">1</text>
            <text x={px(esc.x + 1) + 6} y={py(esc.y + esc.m / 2) + 4} fontSize="13" fontWeight="900" fill="#16a34a">{esc.m > 0 ? `+${esc.m}` : esc.m}</text>
        </g>
    );
    const puntos = (graf.puntos || []).map((p, k) => (
        <g key={`p${k}`}>
            <circle cx={px(p.x)} cy={py(p.y)} r={mini ? 4 : 6} fill={p.color || '#ea580c'} stroke="white" strokeWidth="2" />
            {p.et && <text x={px(p.x) + 8} y={py(p.y) - 8} fontSize="14" fontWeight="900" fill={p.color || '#ea580c'} stroke="white" strokeWidth="3" paintOrder="stroke">{p.et}</text>}
        </g>
    ));
    const mover = (e) => {
        if (!onArrastrar) return;
        if (e.type !== 'pointerdown' && e.buttons !== 1 && e.pointerType === 'mouse') return;
        const r = ref.current.getBoundingClientRect();
        const x = x0 + ((e.clientX - r.left) / r.width) * (x1 - x0);
        onArrastrar(Math.round(x * 100) / 100);
    };
    const leyenda = !mini && (graf.fns || []).filter((g) => g.nombre).map((g, k) => <span key={k} style={{ color: g.color || '#2563eb', fontWeight: 900, marginRight: 14 }}>{g.dash ? '┅' : '━'} {renderMath(g.nombre, false, '0.95rem')}</span>);
    return (
        <div style={{ width: '100%', maxWidth: ancho }}>
            <svg ref={ref} viewBox={`0 0 ${ancho} ${alto}`} width="100%" onPointerDown={mover} onPointerMove={mover} onClick={onClick}
                style={{ background: 'white', borderRadius: 12, border: '1.5px solid #cbd5e1', touchAction: onArrastrar ? 'none' : 'auto', cursor: onArrastrar ? 'crosshair' : onClick ? 'pointer' : 'default', display: 'block' }}>
                <defs><clipPath id={idClip}><rect x="0" y="0" width={ancho} height={alto} /></clipPath></defs>
                {lineas}{etiquetas}
                <g clipPath={`url(#${idClip})`}>{curvas}{rectas}{escalon}{puntos}</g>
            </svg>
            {leyenda && leyenda.length > 0 && <div style={{ marginTop: 4, fontSize: '0.9rem' }}>{leyenda}</div>}
        </div>
    );
}
