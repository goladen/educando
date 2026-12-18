// ─────────────────────────────────────────────────────────────────────────────
//  Fuentes de NÚMEROS para las fichas de Math World:
//  potencias y raíces · divisibilidad · números (Primaria)
// ─────────────────────────────────────────────────────────────────────────────
import { R, pick, N, P, mcd, mcm, sup, frac } from '../fuenteTexto';
import {
    datosSimplificar, problemasCientifica, problemasMedidas, datosRadPotencia, datosPotRadical, datosExtraer, datosIntroducir,
    datosSimpRaiz, datosSumar, datosIndiceComun, datosComparar, datosRaizRaiz, datosRacionalizar,
} from '../../utils/potenciasRadicales';
import { rad as radM, potStr as potM } from '../../utils/MathRender';
import { datosLogCalc, datosLogFrac, datosLogIncog, datosLogProp, datosLogConocidos } from '../../utils/logaritmos';

const noCero = (a, b) => { let v; do { v = R(a, b); } while (v === 0); return v; };

// ═════════════════════════════════════════════════════════════════════════════
//  POTENCIAS Y RAÍCES
// ═════════════════════════════════════════════════════════════════════════════
// Radical en texto: √x, ∛x, ∜x, ⁵√x (entre paréntesis si el radicando no es un número)
const raizTxt = (n, x) => {
    const t = String(x), simple = /^\d+$/.test(t);
    return (n === 2 ? '√' : n === 3 ? '∛' : n === 4 ? '∜' : `${sup(n)}√`) + (simple ? t : `(${t})`);
};
// «√7 = √7» → «√7»: la igualdad solo si los dos lados difieren
const igual = (a, b) => (a === b ? a : `${a} = ${b}`);
const potS = (a, m) => (m === 1 ? `${a}` : `${a}${sup(m)}`);
const sci10 = (t) => t.replace(/10\^\{(-?\d+)\}/g, (_, n) => `10${sup(n)}`);
const terminoTxt = (t) => {
    if (t.tipo === 'negbase') return `(−${t.b})${sup(t.e)}`;
    if (t.tipo === 'powpow') return `(${t.b}${sup(t.m)})${sup(t.e)}`;
    if (t.tipo === 'frac') return `(${t.p}/${t.q})${sup(t.e)}`;
    return potS(t.b, t.e);
};
const radNum = (etiqueta, v) => ({ etiqueta, tipo: 'num', v });
// Versiones en notación matemática (utils/MathRender): raíz extendida y fracción con barra larga
const terminoM = (t) => {
    if (t.tipo === 'negbase') return `(−${t.b})^{${t.e}}`;
    if (t.tipo === 'powpow') return `(${t.b}^{${t.m}})^{${t.e}}`;
    if (t.tipo === 'frac') return `(FRAC(${t.p},${t.q}))^{${t.e}}`;
    return potM(t.b, t.e);
};
const fracM = (n, d) => { const g = mcd(n, d) || 1, a = Math.abs(n) / g, b = d / g; return `${n < 0 ? '−' : ''}${b === 1 ? a : `FRAC(${a},${b})`}`; };
const igualM = (a, b) => (a === b ? a : `${a} = ${b}`);
const coefM = (c) => (c === 1 ? '' : c);
const potTxt = (b, e) => `${b < 0 ? `(${N(b)})` : b}${sup(e)}`;
// Logaritmo → apartado de ficha (texto + notación MathRender)
const fichaLog = (d, etiqueta = null, conDato = false) => {
    const igualYa = /=/.test(d.t);
    const pre = conDato ? `Si ${d.datoT}: ` : '';
    const preM = conDato ? `${d.dato}  ⟶  ` : '';
    return { e: `${pre}${d.t}${igualYa ? '' : ' ='}`, s: d.st, m: `${preM}${d.m}${igualYa ? '' : ' ='}`, sm: d.sm,
        r: [{ ...(etiqueta ? { etiqueta } : {}), tipo: 'frac', v: d.val, tol: d.tol || 1e-9, placeholder: d.tol ? '0,000' : 'a/b' }], pasos: d.pasos };
};
export const POTENCIAS = {
    id: 'potencias', nombre: 'Potencias y raíces', emoji: '🔺', color: '#d35400', etapas: ['primaria', 'eso'],
    desc: 'Calcular potencias, propiedades, notación científica, raíces, radicales y logaritmos',
    tipos: {
        calcular: {
            label: 'Calcular potencias', titulo: 'Calcula las siguientes potencias.', cols: 3, alto: 40,
            gen: (nv) => {
                const b = nv === 1 ? R(2, 10) : noCero(-6, 10), e = nv === 1 ? R(2, 3) : R(0, 4);
                const v = Math.pow(b, e);
                return { e: `${potTxt(b, e)} =`, s: N(v), r: [{ tipo: 'num', v }],
                    pasos: [e === 0 ? 'Todo número (≠ 0) elevado a 0 es 1' : `${Array(e).fill(P(b)).join(' · ')} = ${N(v)}`] };
            },
        },
        propiedades: {
            label: 'Propiedades', titulo: 'Expresa como una sola potencia.', cols: 3, alto: 45,
            gen: () => {
                const b = R(2, 9), m = R(2, 8), n = R(2, 6), t = R(0, 2);
                if (t === 0) return { e: `${b}${sup(m)} · ${b}${sup(n)} =`, s: `${b}${sup(m + n)}`, r: [{ tipo: 'texto', v: `${b}^${m + n}`, placeholder: `${b}^…` }], pasos: ['Misma base: se suman los exponentes'] };
                if (t === 1) { const mm = m + n; return { e: `${b}${sup(mm)} : ${b}${sup(n)} =`, s: `${b}${sup(m)}`, r: [{ tipo: 'texto', v: `${b}^${m}`, placeholder: `${b}^…` }], pasos: ['Misma base: se restan los exponentes'] }; }
                return { e: `(${b}${sup(m)})${sup(n)} =`, s: `${b}${sup(m * n)}`, r: [{ tipo: 'texto', v: `${b}^${m * n}`, placeholder: `${b}^…` }], pasos: ['Potencia de una potencia: se multiplican los exponentes'] };
            },
        },
        simplificar: {
            label: 'Simplificar (bases distintas)', titulo: 'Calcula descomponiendo en factores primos y aplicando las propiedades de las potencias (resultado entero o fracción).', cols: 1, alto: 55, niveles: false,
            gen: () => {
                const d = datosSimplificar();
                const num = d.num.map(terminoTxt).join(' · '), den = d.den.map(terminoTxt).join(' · ');
                const v = (d.neg ? -1 : 1) * d.N / d.D;
                const agrupado = Object.entries(d.exps).filter(([, e]) => e !== 0).map(([p, e]) => potS(p, e)).join(' · ') || '1';
                const numM = d.num.map(terminoM).join(' * '), denM = d.den.map(terminoM).join(' * ');
                const agrupadoM = Object.entries(d.exps).filter(([, e]) => e !== 0).map(([p, e]) => potM(p, e)).join(' * ') || '1';
                return { e: `${den ? `(${num}) : (${den})` : num} =`, s: frac(d.neg ? -d.N : d.N, d.D),
                    m: `${denM ? `FRAC(${numM},${denM})` : numM} =`, sm: fracM(d.neg ? -d.N : d.N, d.D),
                    r: [{ tipo: 'frac', v, tol: 1e-9, placeholder: 'a/b' }],
                    pasos: ['Descompón cada base en factores primos (6 = 2·3, 12 = 2²·3…)', 'Agrupa las potencias de la misma base:', { m: `${agrupadoM} = ${fracM(d.neg ? -d.N : d.N, d.D)}` }] };
            },
        },
        cientifica: {
            label: 'Notación científica', titulo: 'Escribe en notación científica.', cols: 2, alto: 45, niveles: false,
            gen: () => {
                const cifras = R(11, 99) / 10, grande = Math.random() < 0.6, e = grande ? R(3, 9) : -R(2, 6);
                const num = cifras * Math.pow(10, e);
                const escrito = grande ? Math.round(num).toLocaleString('es-ES') : num.toFixed(-e + 1).replace('.', ',');
                return { e: `${escrito} =`, s: `${N(cifras)} · 10${sup(e)}`,
                    r: [{ tipo: 'texto', v: [`${N(cifras)}·10^${e}`, `${String(cifras)}·10^${e}`], placeholder: '4,5·10^7' }],
                    pasos: [`Coloca la coma detrás de la primera cifra: ${N(cifras)}`, `${grande ? 'Se ha movido' : 'Se ha movido'} la coma ${Math.abs(e)} lugares → 10${sup(e)}`] };
            },
        },
        cientificaProb: {
            label: '🌌 Problemas: universo y átomos', titulo: 'Resuelve y da el resultado en notación científica a · 10ⁿ (redondea a con 2 decimales).', cols: 1, alto: 110, max: 6, niveles: false,
            gen: () => {
                const [p] = problemasCientifica(1);
                return { e: `${p.emoji} ${sci10(p.enun)}`, largo: true, s: `${N(p.mant)} · 10${sup(p.exp)}`,
                    r: [{ etiqueta: 'a =', tipo: 'frac', v: p.mant, tol: 0.011, placeholder: '4,25' }, { etiqueta: 'n =', tipo: 'frac', v: p.exp, tol: 0, placeholder: '−9' }],
                    pasos: [`Operación: ${sci10(p.op)}`, 'Ajusta el resultado para que 1 ≤ a < 10'] };
            },
        },
        // Problemas de áreas y volúmenes (generadores compartidos con la app)
        medidasPot: {
            label: '📐 Problemas: áreas y volúmenes (² y ³)', titulo: 'Resuelve elevando al cuadrado o al cubo. Si hay decimales, redondea a 2 (usa π = 3,14).', cols: 1, alto: 95, max: 8, niveles: false,
            gen: () => {
                const [p] = problemasMedidas(1, 'potencia');
                return { e: `${p.emoji} ${p.enun}`, largo: true, s: `${N(p.v)} ${p.unidad}`,
                    r: [{ tipo: 'frac', v: p.v, tol: 0.011, unidad: p.unidad, placeholder: '0' }], pasos: [p.op] };
            },
        },
        medidasRaiz: {
            label: '📏 Problemas: lado, arista y radio (√ y ∛)', titulo: 'Resuelve con la raíz cuadrada o cúbica (usa π = 3,14).', cols: 1, alto: 95, max: 8, niveles: false,
            gen: () => {
                const [p] = problemasMedidas(1, 'raiz');
                return { e: `${p.emoji} ${p.enun}`, largo: true, s: `${N(p.v)} ${p.unidad}`,
                    r: [{ tipo: 'frac', v: p.v, tol: 0.011, unidad: p.unidad, placeholder: '0' }], pasos: [p.op] };
            },
        },
        raices: {
            label: 'Raíces exactas', titulo: 'Calcula las siguientes raíces.', cols: 3, alto: 40,
            gen: (nv) => {
                if (nv === 3 && Math.random() < 0.5) { const r = R(2, 6); return { e: `∛${r ** 3} =`, m: `ROOT(3,${r ** 3}) =`, s: N(r), r: [{ tipo: 'num', v: r }], pasos: [`${r}³ = ${r ** 3}`] }; }
                const r = nv === 1 ? R(2, 10) : R(4, 20);
                return { e: `√${r * r} =`, m: `SQRT(${r * r}) =`, s: N(r), r: [{ tipo: 'num', v: r }], pasos: [`${r}² = ${r * r}`] };
            },
        },
        extraer: {
            // nivel 1: raíces cuadradas · 2: también cúbicas · 3: también cuartas
            label: 'Extraer factores', titulo: 'Extrae factores del radical.', cols: 3, alto: 45,
            gen: (nv) => {
                const d = datosExtraer(nv === 1 ? [2] : nv === 2 ? [2, 2, 3] : [2, 2, 3, 3, 4]);
                return { e: `${raizTxt(d.idx, d.radicando)} =`, s: `${d.f}${raizTxt(d.idx, d.r)}`,
                    m: `${radM(d.idx, d.radicando)} =`, sm: `${d.f}${radM(d.idx, d.r)}`,
                    r: [radNum('Fuera', d.f), radNum('Dentro', d.r)],
                    pasos: [`${d.radicando} = ${potS(d.f, d.idx)} · ${d.r}`, { m: `${radM(d.idx, `${potM(d.f, d.idx)} * ${d.r}`)} = ${d.f}${radM(d.idx, d.r)}` }] };
            },
        },
        sumaRadicales: {
            label: 'Sumar radicales', titulo: 'Opera los radicales semejantes.', cols: 2, alto: 45, niveles: false,
            gen: () => {
                const b = pick([2, 3, 5, 7]), a = R(1, 9), c = R(1, 9), d = R(1, 9), k = a + c - d;
                if (k === 0) return null;
                return { e: `${a}√${b} + ${c}√${b} − ${d}√${b} =`, s: `${N(k)}√${b}`, m: `${coefM(a)}SQRT(${b}) + ${coefM(c)}SQRT(${b}) − ${coefM(d)}SQRT(${b}) =`, sm: `${coefM(k)}SQRT(${b})`, r: [{ tipo: 'texto', v: [`${k}√${b}`], placeholder: '…√…' }], pasos: [`Son semejantes: ${a} + ${c} − ${d} = ${N(k)}`] };
            },
        },
        // ── Radicales (4.º ESO): generadores compartidos con la app de Potencias y Raíces ──
        radPotencia: {
            label: 'Radical → potencia', titulo: 'Escribe en forma de potencia de exponente fraccionario.', cols: 3, alto: 45, niveles: false,
            gen: () => {
                const d = datosRadPotencia(), r = raizTxt(d.idx, potS(d.a, d.m)), ex = frac(d.inv ? -d.m : d.m, d.idx);
                const g = mcd(d.m, d.idx), mm = d.m / g, nn = d.idx / g, rm = radM(d.idx, potM(d.a, d.m));
                const expM = `${d.inv ? '−' : ''}${nn === 1 ? mm : `FRAC(${mm},${nn})`}`;
                return { e: `${d.inv ? `1/${r}` : r} =`, s: `${d.a}^(${ex})`, m: `${d.inv ? `FRAC(1,${rm})` : rm} =`, sm: `${d.a}^{${expM}}`,
                    r: [{ etiqueta: `Exponente de ${d.a}`, tipo: 'frac', v: d.exp, tol: 1e-9, placeholder: 'm/n' }],
                    pasos: [d.inv ? `1/ⁿ√aᵐ = a^(−m/n)` : 'ⁿ√aᵐ = a^(m/n): el exponente arriba y el índice abajo'] };
            },
        },
        potRadical: {
            label: 'Potencia → radical', titulo: 'Escribe en forma de radical.', cols: 3, alto: 50, niveles: false,
            gen: () => {
                const d = datosPotRadical();
                return { e: `${d.a}^(${d.m}/${d.idx}) =`, s: igual(raizTxt(d.idx, potS(d.a, d.m)), raizTxt(d.idx, d.rad)),
                    m: `${d.a}^{FRAC(${d.m},${d.idx})} =`, sm: igualM(radM(d.idx, potM(d.a, d.m)), radM(d.idx, d.rad)),
                    r: [radNum('Índice', d.idx), radNum('Radicando', d.rad)], pasos: ['a^(m/n) = ⁿ√aᵐ: el denominador es el índice'] };
            },
        },
        introducir: {
            label: 'Introducir factores', titulo: 'Introduce el factor dentro del radical.', cols: 3, alto: 45, niveles: false,
            gen: () => {
                const d = datosIntroducir();
                return { e: `${d.c}${raizTxt(d.idx, d.r)} =`, s: raizTxt(d.idx, d.rad), r: [radNum('Radicando', d.rad)],
                    m: `${d.c}${radM(d.idx, d.r)} =`, sm: radM(d.idx, d.rad),
                    pasos: [`El ${d.c} entra elevado al índice:`, { m: `${radM(d.idx, `${potM(d.c, d.idx)} * ${d.r}`)} = ${radM(d.idx, d.rad)}` }] };
            },
        },
        simpRaiz: {
            label: 'Simplificar radicales', titulo: 'Simplifica los radicales.', cols: 3, alto: 50, niveles: false,
            gen: () => {
                const d = datosSimpRaiz();
                return { e: `${raizTxt(d.idx * d.k, potS(d.a, d.m * d.k))} =`, s: igual(raizTxt(d.idx, potS(d.a, d.m)), raizTxt(d.idx, d.rad)),
                    m: `${radM(d.idx * d.k, potM(d.a, d.m * d.k))} =`, sm: igualM(radM(d.idx, potM(d.a, d.m)), radM(d.idx, d.rad)),
                    r: [radNum('Índice', d.idx), radNum('Radicando', d.rad)], pasos: [`Divide índice y exponente entre m.c.d.(${d.idx * d.k}, ${d.m * d.k}) = ${d.k}`] };
            },
        },
        sumaExtraer: {
            label: 'Sumar radicales (extrayendo)', titulo: 'Extrae factores y opera los radicales semejantes.', cols: 2, alto: 55, niveles: false,
            gen: () => {
                const d = datosSumar(), R1 = d.f1 ** d.idx * d.r, R2 = d.f2 ** d.idx * d.r;
                const t = (c, x) => `${c === 1 ? '' : c}${raizTxt(d.idx, x)}`;
                return { e: `${t(d.c1, R1)} ${d.minus ? '−' : '+'} ${t(d.c2, R2)} =`, s: `${d.total}${raizTxt(d.idx, d.r)}`,
                    m: `${coefM(d.c1)}${radM(d.idx, R1)} ${d.minus ? '−' : '+'} ${coefM(d.c2)}${radM(d.idx, R2)} =`, sm: `${coefM(d.total)}${radM(d.idx, d.r)}`,
                    r: [radNum('Coeficiente', d.total), radNum('Radicando', d.r)],
                    pasos: [{ m: `${radM(d.idx, R1)} = ${coefM(d.f1)}${radM(d.idx, d.r)}` }, { m: `${radM(d.idx, R2)} = ${coefM(d.f2)}${radM(d.idx, d.r)}` }, `${d.c1 * d.f1} ${d.minus ? '−' : '+'} ${d.c2 * d.f2} = ${d.total}`] };
            },
        },
        indiceComun: {
            label: 'Producto y cociente de radicales', titulo: 'Reduce a índice común y da el resultado con un único radical.', cols: 2, alto: 60, niveles: false,
            gen: () => {
                const d = datosIndiceComun();
                const e = d.tipo === 'prod'
                    ? `${raizTxt(d.n1, d.a)} · ${raizTxt(d.n2, d.b)}`
                    : `${raizTxt(d.n1, potS(d.a, d.p1))} : ${raizTxt(d.n2, potS(d.a, d.p2))}`;
                const m = d.tipo === 'prod'
                    ? `${radM(d.n1, d.a)} * ${radM(d.n2, d.b)}`
                    : `FRAC(${radM(d.n1, potM(d.a, d.p1))},${radM(d.n2, potM(d.a, d.p2))})`;
                return { e: `${e} =`, s: raizTxt(d.ans.idx, d.ans.rad), r: [radNum('Índice', d.ans.idx), radNum('Radicando', d.ans.rad)],
                    m: `${m} =`, sm: radM(d.ans.idx, d.ans.rad),
                    pasos: [`Índice común: m.c.m.(${d.n1}, ${d.n2}) = ${d.ans.idx}`, 'Eleva cada radicando a (índice común : su índice) y opera'] };
            },
        },
        comparar: {
            label: 'Comparar radicales', titulo: '¿Cuál es mayor? Sin calculadora: reduce a índice común.', cols: 2, alto: 50, niveles: false,
            gen: () => {
                const d = datosComparar(), r1 = raizTxt(d.n1, d.a), r2 = raizTxt(d.n2, d.b), mayor = d.mayor === 'A' ? r1 : r2;
                const m1 = radM(d.n1, d.a), m2 = radM(d.n2, d.b);
                return { e: `${r1}   ó   ${r2}`, s: `${mayor} es mayor`, r: [{ etiqueta: 'Mayor', tipo: 'opcion', v: mayor, opciones: [r1, r2] }],
                    m: `${m1}    ó    ${m2}`, sm: `${d.mayor === 'A' ? m1 : m2}  es mayor`,
                    pasos: [{ m: `${m1} = ${radM(d.L, d.A)}` }, { m: `${m2} = ${radM(d.L, d.B)}` }] };
            },
        },
        raizRaiz: {
            label: 'Raíz de una raíz', titulo: 'Escribe con un único radical.', cols: 3, alto: 50, niveles: false,
            gen: () => {
                const d = datosRaizRaiz();
                const e = d.tipo === 'simple' ? raizTxt(d.k1, raizTxt(d.k2, d.a))
                    : d.tipo === 'coef' ? raizTxt(d.k1, `${d.c}${raizTxt(d.k2, d.b)}`)
                        : `√(${d.a}√(${d.a}√${d.a}))`;
                const m = d.tipo === 'simple' ? radM(d.k1, radM(d.k2, d.a))
                    : d.tipo === 'coef' ? radM(d.k1, `${d.c}${radM(d.k2, d.b)}`)
                        : `SQRT(${d.a}SQRT(${d.a}SQRT(${d.a})))`;
                return { e: `${e} =`, s: raizTxt(d.ans.idx, d.ans.rad), r: [radNum('Índice', d.ans.idx), radNum('Radicando', d.ans.rad)],
                    m: `${m} =`, sm: radM(d.ans.idx, d.ans.rad),
                    pasos: [d.tipo === 'simple' ? 'Se multiplican los índices' : 'Mete los factores en la raíz interior y multiplica los índices'] };
            },
        },
        racionalizar: {
            label: 'Racionalizar', titulo: 'Racionaliza y simplifica.', cols: 2, alto: 70, niveles: false,
            gen: () => {
                const d = datosRacionalizar();
                if (d.tipo === 'mono') {
                    const den = raizTxt(d.idx, potS(d.a, d.m)), mult = raizTxt(d.idx, potS(d.a, d.idx - d.m));
                    const sol = `${d.k === 1 ? '' : d.k}${raizTxt(d.idx, d.radNum)}${d.d === 1 ? '' : `/${d.d}`}`;
                    const denM = radM(d.idx, potM(d.a, d.m)), multM = radM(d.idx, potM(d.a, d.idx - d.m)), solRad = `${coefM(d.k)}${radM(d.idx, d.radNum)}`;
                    return { e: `${d.c}/${den} =`, s: sol, r: [radNum('Coeficiente', d.k), radNum('Radicando', d.radNum), radNum('Denominador', d.d)],
                        m: `FRAC(${d.c},${denM}) =`, sm: d.d === 1 ? solRad : `FRAC(${solRad},${d.d})`,
                        pasos: ['Multiplica arriba y abajo por la raíz que falta:', { m: `FRAC(${d.c} * ${multM},${denM} * ${multM})` }] };
                }
                const op = d.mas ? '−' : '+';
                const numC = d.k === 1 ? `SQRT(${d.a}) ${op} SQRT(${d.b})` : `${d.k}(SQRT(${d.a}) ${op} SQRT(${d.b}))`;
                return { e: `${d.c}/(√${d.a} ${d.mas ? '+' : '−'} √${d.b}) =`, s: `${d.k === 1 ? '' : d.k}(√${d.a} ${op} √${d.b})${d.d === 1 ? '' : `/${d.d}`}`,
                    m: `FRAC(${d.c},SQRT(${d.a}) ${d.mas ? '+' : '−'} SQRT(${d.b})) =`, sm: d.d === 1 ? numC : `FRAC(${numC},${d.d})`,
                    r: [radNum('Coeficiente', d.k), { etiqueta: 'Signo del paréntesis', tipo: 'opcion', v: op, opciones: ['+', '−'] }, radNum('Denominador', d.d)],
                    pasos: [`Multiplica por el conjugado: √${d.a} ${op} √${d.b}`, `Abajo: ${d.a} − ${d.b} = ${d.a - d.b}`] };
            },
        },
        // Logaritmos (generadores compartidos con la app: utils/logaritmos.js)
        logCalc: {
            label: '🪵 Logaritmos: calcular', titulo: 'Calcula los siguientes logaritmos (escribe el argumento como potencia de la base).', cols: 3, alto: 45, niveles: false,
            gen: () => fichaLog(datosLogCalc()),
        },
        logFrac: {
            label: '🪵 Logaritmos: exponentes fraccionarios', titulo: 'Calcula pasando las raíces a potencia o escribiendo base y argumento como potencias del mismo número (resultado en fracción).', cols: 2, alto: 55, niveles: false,
            gen: () => fichaLog(datosLogFrac()),
        },
        logIncog: {
            label: '🪵 Logaritmos: hallar la base o el argumento', titulo: 'Aplica la definición de logaritmo y halla x.', cols: 3, alto: 50, niveles: false,
            gen: () => fichaLog(datosLogIncog(), 'x ='),
        },
        logProp: {
            label: '🪵 Logaritmos: propiedades', titulo: 'Junta los logaritmos en uno solo aplicando las propiedades y calcula.', cols: 2, alto: 55, niveles: false,
            gen: () => fichaLog(datosLogProp()),
        },
        logConocidos: {
            label: '🪵 Logaritmos: sabiendo log 2 y log 3', titulo: 'Sabiendo que log 2 = 0,301 y log 3 = 0,477, calcula (3 decimales).', cols: 3, alto: 50, niveles: false,
            gen: () => fichaLog(datosLogConocidos('decimal')),
        },
        logLetras: {
            label: '🪵 Logaritmos: conocidos logₐ x y logₐ y', titulo: 'Con los datos de cada apartado, calcula aplicando las propiedades (entero o fracción).', cols: 2, alto: 70, niveles: false,
            gen: () => fichaLog(datosLogConocidos('letras'), null, true),
        },
    },
};

// ═════════════════════════════════════════════════════════════════════════════
//  DIVISIBILIDAD
// ═════════════════════════════════════════════════════════════════════════════
const factoriza = (n) => { const f = {}; let d = 2; while (n > 1) { while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } d++; } return f; };
const factTxt = (n) => Object.entries(factoriza(n)).map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : p)).join(' · ');
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const divisores = (n) => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };

export const DIVISIBILIDAD = {
    id: 'divisibilidad', nombre: 'Divisibilidad', emoji: '🧩', color: '#27ae60', etapas: ['primaria', 'eso'],
    desc: 'Múltiplos, divisores, primos, descomposición, m.c.d. y m.c.m.',
    tipos: {
        multiplos: {
            label: 'Múltiplos', titulo: 'Escribe los cinco primeros múltiplos (sin contar el 0).', cols: 2, alto: 45,
            gen: (nv) => { const n = nv === 1 ? R(2, 10) : R(6, 25); return { e: `Múltiplos de ${n}:`, s: [1, 2, 3, 4, 5].map(k => k * n).join(', '), pasos: [`${n} · 1, ${n} · 2, ${n} · 3…`] }; },
        },
        divisores: {
            label: 'Divisores', titulo: 'Escribe todos los divisores de cada número.', cols: 2, alto: 50,
            gen: (nv) => { const n = pick(nv === 1 ? [6, 8, 10, 12, 15, 16, 18, 20] : [24, 28, 30, 36, 40, 42, 45, 48, 60, 72]); const d = divisores(n); return { e: `Divisores de ${n}:`, s: d.join(', '), r: [{ etiqueta: '¿Cuántos divisores tiene?', tipo: 'num', v: d.length }], pasos: [`Busca parejas que multiplicadas den ${n}`] }; },
        },
        primos: {
            label: '¿Primo o compuesto?', titulo: 'Indica si cada número es primo o compuesto.', cols: 3, alto: 35,
            gen: (nv) => {
                const n = R(nv === 1 ? 2 : 20, nv === 1 ? 40 : 120), p = esPrimo(n);
                const div = p ? null : divisores(n).find(d => d > 1);
                return { e: `${n}`, s: p ? 'Primo' : 'Compuesto', r: [{ tipo: 'opcion', v: p ? 'Primo' : 'Compuesto', opciones: ['Primo', 'Compuesto'] }],
                    pasos: [p ? `Solo es divisible entre 1 y ${n}` : `Es divisible entre ${div}: ${n} = ${div} · ${n / div}`] };
            },
        },
        factorizar: {
            label: 'Descomposición factorial', titulo: 'Descompón en factores primos.', cols: 3, alto: 90,
            gen: (nv) => {
                let n; do { n = nv === 1 ? R(12, 100) : R(60, 600); } while (esPrimo(n));
                return { e: `${n} =`, s: factTxt(n), r: [{ tipo: 'texto', v: [factTxt(n), factTxt(n).replace(/ · /g, '·')], placeholder: '2^3 · 3' }], pasos: ['Divide entre 2, 3, 5, 7… hasta llegar a 1'] };
            },
        },
        mcdMcm: {
            label: 'm.c.d. y m.c.m.', titulo: 'Calcula el m.c.d. y el m.c.m.', cols: 2, alto: 100,
            gen: (nv) => {
                const g = R(2, nv === 1 ? 6 : 12), a = g * R(2, 9), b = g * R(2, 9);
                if (a === b) return null;
                const d = mcd(a, b), m = mcm(a, b);
                return { e: `${a} y ${b}`, s: `m.c.d. = ${d},  m.c.m. = ${m}`,
                    r: [{ etiqueta: 'm.c.d. =', tipo: 'num', v: d }, { etiqueta: 'm.c.m. =', tipo: 'num', v: m }],
                    pasos: [`${a} = ${factTxt(a)}`, `${b} = ${factTxt(b)}`, 'm.c.d.: factores comunes con el menor exponente · m.c.m.: comunes y no comunes con el mayor'] };
            },
        },
        problemas: {
            label: '📖 Problemas', titulo: 'Resuelve los siguientes problemas.', cols: 1, alto: 150, max: 8, niveles: false,
            gen: () => {
                const t = R(0, 2);
                if (t === 0) {
                    const a = pick([10, 12, 15, 20]), b = pick([8, 18, 24, 30].filter(x => x !== a)), m = mcm(a, b);
                    return { largo: true, e: `Un autobús pasa por una parada cada ${a} minutos y otro cada ${b} minutos. Si acaban de coincidir, ¿dentro de cuántos minutos volverán a coincidir?`, s: `Dentro de ${m} minutos (m.c.m.)`, r: [{ tipo: 'num', v: m, unidad: 'min' }], pasos: [`m.c.m.(${a}, ${b}) = ${m}`] };
                }
                if (t === 1) {
                    const g = pick([4, 5, 6, 8, 10, 12]), a = g * R(3, 8), b = g * R(3, 8);
                    if (a === b) return null;
                    const d = mcd(a, b);
                    return { largo: true, e: `Tenemos dos cuerdas de ${a} m y ${b} m. Queremos cortarlas en trozos iguales lo más largos posible, sin que sobre nada. ¿Cuánto medirá cada trozo? ¿Cuántos trozos saldrán?`, s: `${d} m cada trozo, ${a / d + b / d} trozos (m.c.d.)`, r: [{ etiqueta: 'Longitud de cada trozo:', tipo: 'num', v: d, unidad: 'm' }, { etiqueta: 'Número de trozos:', tipo: 'num', v: a / d + b / d }], pasos: [`m.c.d.(${a}, ${b}) = ${d}`, `${a} : ${d} + ${b} : ${d} = ${a / d + b / d}`] };
                }
                const a = pick([2, 3, 4]), b = pick([5, 6]), c = pick([8, 10, 12]), m = mcm(mcm(a, b), c);
                return { largo: true, e: `Tres faros se encienden cada ${a}, ${b} y ${c} segundos. Si se encienden a la vez, ¿cuántos segundos pasarán hasta que vuelvan a coincidir?`, s: `${m} segundos (m.c.m.)`, r: [{ tipo: 'num', v: m, unidad: 's' }], pasos: [`m.c.m.(${a}, ${b}, ${c}) = ${m}`] };
            },
        },
    },
};

// ═════════════════════════════════════════════════════════════════════════════
//  NÚMEROS (Primaria)
// ═════════════════════════════════════════════════════════════════════════════
const ROMANOS = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const aRomano = (n) => { let s = ''; for (const [v, l] of ROMANOS) while (n >= v) { s += l; n -= v; } return s; };
const miles = (n) => n.toLocaleString('es-ES');
const NOMBRES_ORDEN = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar', 'unidades de millón'];

export const NUMEROS = {
    id: 'numeros', nombre: 'Números', emoji: '🔢', color: '#2c3e50', etapas: ['primaria'],
    desc: 'Valor posicional, descomposición, redondeo, comparar y números romanos',
    tipos: {
        valorPosicional: {
            label: 'Valor posicional', titulo: '¿Cuánto vale la cifra destacada?', cols: 2, alto: 40,
            gen: (nv) => {
                const n = R(nv === 1 ? 100 : 10000, nv === 1 ? 9999 : nv === 2 ? 99999 : 9999999);
                const s = String(n), i = R(0, s.length - 2), cifra = Number(s[i]);
                if (!cifra) return null;
                const orden = s.length - 1 - i, valor = cifra * Math.pow(10, orden);
                return { e: `En ${miles(n)}, la cifra ${cifra} (posición de las ${NOMBRES_ORDEN[orden]})`, s: `Vale ${miles(valor)}`, r: [{ tipo: 'num', v: valor }], pasos: [`${cifra} ${NOMBRES_ORDEN[orden]} = ${miles(valor)}`] };
            },
        },
        descomponer: {
            label: 'Descomponer', titulo: 'Descompón los siguientes números.', cols: 2, alto: 50,
            gen: (nv) => {
                const n = R(nv === 1 ? 100 : 1000, nv === 1 ? 999 : nv === 2 ? 9999 : 99999);
                const partes = String(n).split('').map((c, i, a) => Number(c) * Math.pow(10, a.length - 1 - i)).filter(Boolean);
                return { e: `${miles(n)} =`, s: partes.map(miles).join(' + '), pasos: [`Cada cifra por el valor de su posición`] };
            },
        },
        redondear: {
            label: 'Redondear', titulo: 'Redondea cada número.', cols: 2, alto: 40,
            gen: (nv) => {
                const [nombre, pot] = pick(nv === 1 ? [['decena', 10], ['centena', 100]] : [['decena', 10], ['centena', 100], ['millar', 1000]]);
                const n = R(pot + 1, pot * 100 - 1), r = Math.round(n / pot) * pot;
                return { e: `${miles(n)} a la ${nombre}`, s: miles(r), r: [{ tipo: 'num', v: r }], pasos: [`Mira la cifra de la derecha de las ${nombre}s: si es 5 o más, se sube`] };
            },
        },
        comparar: {
            label: 'Comparar', titulo: 'Escribe >, < o =.', cols: 3, alto: 35,
            gen: (nv) => {
                const decimal = nv > 1 && Math.random() < 0.5;
                const a = decimal ? R(100, 999) / 100 : R(100, nv === 1 ? 999 : 99999);
                const b = Math.random() < 0.15 ? a : decimal ? R(100, 999) / 100 : a + R(-50, 50);
                const sig = a > b ? '>' : a < b ? '<' : '=';
                const f = (x) => (decimal ? N(x) : miles(x));
                return { e: `${f(a)}  ___  ${f(b)}`, s: `${f(a)} ${sig} ${f(b)}`, r: [{ tipo: 'opcion', v: sig, opciones: ['<', '=', '>'] }], pasos: ['Compara cifra a cifra empezando por la izquierda'] };
            },
        },
        romanos: {
            label: 'Números romanos', titulo: 'Escribe en números romanos o en cifras.', cols: 3, alto: 35,
            gen: (nv) => {
                const n = R(1, nv === 1 ? 50 : nv === 2 ? 500 : 3999), r = aRomano(n);
                return Math.random() < 0.5
                    ? { e: `${n} =`, s: r, r: [{ tipo: 'texto', v: r, placeholder: 'XIV' }], pasos: ['I=1, V=5, X=10, L=50, C=100, D=500, M=1000'] }
                    : { e: `${r} =`, s: String(n), r: [{ tipo: 'num', v: n }], pasos: ['I=1, V=5, X=10, L=50, C=100, D=500, M=1000'] };
            },
        },
    },
};
