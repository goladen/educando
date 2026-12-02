// ─────────────────────────────────────────────────────────────────────────────
//  Sistemas de ecuaciones · piezas de interfaz compartidas (app, teoría y fichas):
//  llave con fracciones y raíces bien escritas, matrices, pasos, cuadrícula de
//  dibujos, gráfica de las dos curvas y casillas de respuesta.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { renderMath } from '../utils/MathRender';
import { compilarFila, dec, T } from './nucleo.js';
import { leerValor } from './motorSistemas.js';

export const Mates = ({ v, size = '1em' }) => renderMath(v, false, size);

// ── Sistema con su llave ─────────────────────────────────────────────────────
export function Llave({ filas, size = '1.4rem', hueco = '0.25em' }) {
    return (
        <span style={{ position: 'relative', display: 'inline-block', paddingLeft: '0.85em', fontSize: size, textAlign: 'left', verticalAlign: 'middle' }}>
            <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '0.6em' }}>
                <svg viewBox="0 0 12 100" preserveAspectRatio="none" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }} aria-hidden="true">
                    <path d="M11,1 C2,1 9,48 1,50 C9,52 2,99 11,99" fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                </svg>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: hueco, alignItems: 'flex-start' }}>
                {filas.map((f, i) => <span key={i} style={{ display: 'block', whiteSpace: 'nowrap' }}>{renderMath(f, false, '1em')}</span>)}
            </span>
        </span>
    );
}

// ── Matriz ampliada o determinante ───────────────────────────────────────────
export function Matriz({ mat, size = '1.1em' }) {
    const { filas, pre, det, amp } = mat;
    const n = filas[0].length;
    const borde = '1.6px solid currentColor';
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4em', fontSize: size, fontFamily: '"Cambria Math", "Times New Roman", Georgia, serif', margin: '3px 0' }}>
            {pre && <span>{pre}</span>}
            <span style={{ display: 'inline-block', borderLeft: borde, borderRight: borde, borderRadius: det ? 0 : 9, padding: '1px 5px' }}>
                <span style={{ display: 'table', borderCollapse: 'collapse' }}>
                    {filas.map((f, i) => (
                        <span key={i} style={{ display: 'table-row' }}>
                            {f.map((v, j) => (
                                <span key={j} style={{ display: 'table-cell', padding: '1px 8px', textAlign: 'right', borderLeft: amp && j === n - 1 ? '1px solid currentColor' : 'none' }}>{typeof v === 'number' ? dec(v) : v}</span>
                            ))}
                        </span>
                    ))}
                </span>
            </span>
        </span>
    );
}

// ── Pasos de la resolución ───────────────────────────────────────────────────
export function Paso({ p, size = '1.12em', textoStyle }) {
    if (typeof p === 'string') return <div style={textoStyle}>{p}</div>;
    return (
        <div>
            {p.t && <div style={textoStyle}>{p.t}</div>}
            {p.mat && <div style={{ overflowX: 'auto' }}><Matriz mat={p.mat} size={size} /></div>}
            {(p.m || []).map((l, i) => <div key={i} style={{ padding: '1px 0 1px 14px', overflowX: 'auto' }}>{renderMath(l, false, size)}</div>)}
            {p.sis && <div style={{ padding: '4px 0 4px 14px', overflowX: 'auto' }}><Llave filas={p.sis} size={size} /></div>}
        </div>
    );
}
// De uno en uno (para proyectar y razonar) o todos a la vez
export function Pasos({ pasos, inicial = 1, color = '#b7791f' }) {
    const [vis, setVis] = useState(inicial);
    const boton = { padding: '7px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 800, fontSize: '0.85rem', fontFamily: 'inherit' };
    return (
        <div>
            <ol style={{ margin: 0, paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pasos.slice(0, vis).map((p, i) => <li key={i} style={{ borderBottom: '1px dashed #e2c48a', paddingBottom: 8 }}><Paso p={p} /></li>)}
            </ol>
            {vis < pasos.length && (
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setVis((v) => v + 1)} style={{ ...boton, background: color, color: 'white' }}>Siguiente paso ({vis}/{pasos.length})</button>
                    <button type="button" onClick={() => setVis(pasos.length)} style={{ ...boton, background: 'white', color, border: `2px solid ${color}` }}>Ver todos</button>
                </div>
            )}
        </div>
    );
}

// ── Dibujos en cuadrícula (sumas de filas y columnas) ────────────────────────
export function CuadriculaPicto({ tabla, size = '1.6rem', color = '#2f3542' }) {
    const c = { border: `1.5px solid ${color}`, padding: '0.12em 0.35em', textAlign: 'center', lineHeight: 1.3, minWidth: '1.6em' };
    const s = { ...c, border: 'none', fontWeight: 800, fontSize: '0.8em' };
    return (
        <table style={{ borderCollapse: 'collapse', fontSize: size, color, width: 'auto' }}>
            <tbody>
                {tabla.celdas.map((f, i) => <tr key={i}>{f.map((o, j) => <td key={j} style={c}>{o}</td>)}<td style={s}>= {tabla.filas[i]}</td></tr>)}
                <tr>{tabla.cols.map((v, j) => <td key={j} style={s}>{v}</td>)}<td /></tr>
            </tbody>
        </table>
    );
}
// Lo que hay que resolver (todo menos el texto de los problemas)
export function VistaSistema({ e, size = '1.6rem', color = '#2f3542' }) {
    if (e.picto) {
        return (
            <div style={{ display: 'inline-block', textAlign: 'left', color }}>
                {e.tabla
                    ? <CuadriculaPicto tabla={e.tabla} size={size} color={color} />
                    : e.filas.map((f, i) => <div key={i} style={{ fontSize: size, fontWeight: 700, padding: '0.08em 0', lineHeight: 1.35 }}>{f}</div>)}
                {e.extra && <div style={{ fontSize: size, fontWeight: 800, marginTop: '0.2em', paddingTop: '0.2em', borderTop: `2px dashed ${color}66` }}>{e.extra}</div>}
            </div>
        );
    }
    return <span style={{ color }}><Llave filas={e.filas} size={size} /></span>;
}

// ── Gráfica: cada ecuación es una curva y las soluciones, los puntos de corte ─
export const tieneGrafica = (e) => !e.picto && !e.sinGrafica && !e.tol && e.vars.length === 2 && e.vars[0] === 'x' && e.filas.length === 2;
const COL = ['#2980b9', '#e67e22'];
export function GraficaSistema({ e, ancho = 360, marcar = true }) {
    const g = useMemo(() => {
        try {
            const fs = e.filas.map(compilarFila);
            const pts = [...e.sols, ...(marcar ? e.descartadas || [] : [])];
            const xs = [0, ...pts.map((p) => p[0])], ys = [0, ...pts.map((p) => p[1])];
            let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
            // si las escalas se parecen, la misma en los dos ejes (para que las circunferencias sean redondas)
            const lx = Math.max(x1 - x0, 2), ly = Math.max(y1 - y0, 2), r = lx / ly;
            const [mx, my] = r > 0.1 && r < 10 ? [Math.max(lx, ly), Math.max(lx, ly)] : [lx, ly];
            const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
            x0 = cx - mx * 0.85 - 0.5; x1 = cx + mx * 0.85 + 0.5; y0 = cy - my * 0.85 - 0.5; y1 = cy + my * 0.85 + 0.5;
            const n = 110, X = (i) => x0 + ((x1 - x0) * i) / n, Y = (j) => y0 + ((y1 - y0) * j) / n;
            // curvas de nivel 0 (cuadrados en marcha)
            const curvas = fs.map((f) => {
                const v = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (__, j) => f({ x: X(i) + 1e-7, y: Y(j) + 1e-7 })));
                let d = '';
                const corte = (i, j, i2, j2) => {
                    const a = v[i][j], b = v[i2][j2];
                    if (!Number.isFinite(a) || !Number.isFinite(b) || (a > 0) === (b > 0)) return null;
                    const t = a / (a - b), x = X(i) + t * (X(i2) - X(i)), y = Y(j) + t * (Y(j2) - Y(j));
                    // salto de asíntota: la función no se acerca a 0 en el punto de corte
                    const m = f({ x, y });
                    return Math.abs(m) > Math.max(Math.abs(a), Math.abs(b)) * 0.9 ? null : [x, y];
                };
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                    const p = [corte(i, j, i + 1, j), corte(i + 1, j, i + 1, j + 1), corte(i, j + 1, i + 1, j + 1), corte(i, j, i, j + 1)].filter(Boolean);
                    for (let k = 0; k + 1 < p.length; k += 2) d += `M${p[k][0].toFixed(3)} ${p[k][1].toFixed(3)} ${p[k + 1][0].toFixed(3)} ${p[k + 1][1].toFixed(3)}`;
                }
                return d;
            });
            return { x0, x1, y0, y1, curvas };
        } catch { return null; }
    }, [e, marcar]);
    if (!g) return null;
    const W = 360, H = 360, sx = (x) => ((x - g.x0) / (g.x1 - g.x0)) * W, sy = (y) => H - ((y - g.y0) / (g.y1 - g.y0)) * H;
    const camino = (d) => d.replace(/(M?)(-?[\d.]+) (-?[\d.]+)/g, (_, m, x, y) => `${m || 'L'}${sx(+x).toFixed(1)},${sy(+y).toFixed(1)}`);
    const paso = (l) => { const p = 10 ** Math.floor(Math.log10(l / 6)), k = l / 6 / p; return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * p; };
    const marcas = (a, b) => { const p = Math.max(paso(b - a), b - a > 4 ? 1 : 0), o = []; for (let v = Math.ceil(a / p) * p; v <= b; v += p) o.push(+v.toFixed(6)); return o; };
    const ejeX = Math.min(H - 1, Math.max(1, sy(0))), ejeY = Math.min(W - 1, Math.max(1, sx(0)));
    return (
        <div style={{ width: '100%', maxWidth: ancho }}>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', background: 'white', border: '1px solid #dfe4ea', borderRadius: 8 }}>
                {marcas(g.x0, g.x1).map((v) => <g key={`x${v}`}><line x1={sx(v)} x2={sx(v)} y1={0} y2={H} stroke="#eef0f3" />{v !== 0 && <text x={sx(v)} y={Math.min(H - 4, ejeX + 13)} fontSize="11" fill="#777" textAnchor="middle">{dec(v)}</text>}</g>)}
                {marcas(g.y0, g.y1).map((v) => <g key={`y${v}`}><line y1={sy(v)} y2={sy(v)} x1={0} x2={W} stroke="#eef0f3" />{v !== 0 && <text x={Math.max(22, ejeY - 4)} y={sy(v) + 4} fontSize="11" fill="#777" textAnchor="end">{dec(v)}</text>}</g>)}
                <line x1={0} x2={W} y1={ejeX} y2={ejeX} stroke="#555" strokeWidth="1.3" />
                <line y1={0} y2={H} x1={ejeY} x2={ejeY} stroke="#555" strokeWidth="1.3" />
                {g.curvas.map((d, i) => <path key={i} d={camino(d)} fill="none" stroke={COL[i]} strokeWidth="2.4" strokeLinecap="round" strokeDasharray={e.correcta === 1 && i ? '1 6' : undefined} />)}
                {marcar && (e.descartadas || []).map((s, i) => <text key={`d${i}`} x={sx(s[0])} y={sy(s[1]) + 6} fontSize="18" fill="#e74c3c" textAnchor="middle">✘</text>)}
                {marcar && e.sols.map((s, i) => {
                    const x = sx(s[0]), y = sy(s[1]), der = x < W * 0.68;
                    return <g key={i}><circle cx={x} cy={y} r="5.5" fill="#27ae60" stroke="white" strokeWidth="1.5" /><text x={x + (der ? 8 : -8)} y={y < 24 ? y + 18 : y - 8} fontSize="13" fontWeight="800" fill="#1e8449" textAnchor={der ? 'start' : 'end'} stroke="white" strokeWidth="3" paintOrder="stroke">({T(s[0])} ; {T(s[1])})</text></g>;
                })}
            </svg>
            <div style={{ fontSize: '0.75rem', color: '#57606f', marginTop: 4, textAlign: 'center' }}>
                <b style={{ color: COL[0] }}>━ 1.ª ecuación</b>{'   '}<b style={{ color: COL[1] }}>━ 2.ª ecuación</b>{marcar && <>{'   '}<b style={{ color: '#27ae60' }}>● solución</b></>}
            </div>
        </div>
    );
}

// ── Casillas de respuesta ────────────────────────────────────────────────────
// filas: [[txt por incógnita], …] — una fila por solución
export function EntradaSistema({ e, filas, setFilas, onEnter, disabled, mal = [], color = '#6c5ce7', compacto = false }) {
    const varias = !e.incognitas && !e.picto && /^nl/.test(e.tipo);
    const cambiar = (i, j, v) => setFilas(filas.map((f, k) => (k === i ? f.map((t, n) => (n === j ? v : t)) : f)));
    const vacia = () => e.vars.map(() => '');
    const caja = (i, j) => {
        const t = filas[i][j], rara = t && Number.isNaN(leerValor(t));
        return (
            <input type="text" inputMode="text" value={t} disabled={disabled} placeholder="?" aria-label={e.incognitas?.[j] || e.vars[j]}
                onChange={(ev) => cambiar(i, j, ev.target.value)} onKeyDown={(ev) => ev.key === 'Enter' && onEnter?.()}
                style={{ width: compacto ? 70 : 88, padding: compacto ? 7 : 10, fontSize: compacto ? 16 : 18, textAlign: 'center', borderRadius: 12, border: `3px solid ${mal.includes(i) ? '#ff4757' : rara ? '#ffa502' : '#ced4da'}`, background: 'white', color: '#2f3542', fontWeight: 'bold', outline: 'none', boxSizing: 'border-box' }} />
        );
    };
    if (e.incognitas) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {e.vars.map((v, j) => (
                    <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontWeight: 700, color: '#2f3542' }}>
                        <span style={{ flex: '1 1 150px' }}>{e.incognitas[j]}:</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>{caja(0, j)}<span style={{ minWidth: 38, color: '#57606f' }}>{e.unidades?.[j] || ''}</span></span>
                    </label>
                ))}
            </div>
        );
    }
    return (
        <div>
            {varias && <div style={{ fontSize: 13, color: '#57606f', marginBottom: 8 }}>Puede haber varias soluciones: escribe cada pareja en una línea (en cualquier orden). Valen fracciones (3/2) y decimales.</div>}
            {filas.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                    {e.vars.map((v, j) => (
                        <label key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, color: '#2f3542', fontSize: compacto ? 16 : 19 }}>
                            <span style={e.picto ? undefined : { fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>{v}</span> = {caja(i, j)}
                        </label>
                    ))}
                    {varias && filas.length > 1 && !disabled && <button type="button" onClick={() => setFilas(filas.filter((_, k) => k !== i))} title="Quitar esta solución" style={{ border: 'none', background: 'none', color: '#ff4757', fontSize: 18, cursor: 'pointer' }}>✕</button>}
                </div>
            ))}
            {varias && !disabled && filas.length < 6 && (
                <button type="button" onClick={() => setFilas([...filas, vacia()])} style={{ padding: '6px 14px', borderRadius: 20, border: `2px solid ${color}`, background: 'white', color, fontWeight: 800, cursor: 'pointer' }}>＋ Otra solución</button>
            )}
        </div>
    );
}
