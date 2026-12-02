// ─────────────────────────────────────────────────────────────────────────────
//  TRIGONOMETRÍA · ángulos, razones, identidades, ecuaciones y funciones
//  Generadores en formato de apartado (fichas/fuenteTexto). Los que llevan
//  fracciones o raíces usan ap.m / ap.sm (notación de utils/MathRender).
// ─────────────────────────────────────────────────────────────────────────────
import { R, pick, barajar, n, f, raiz, simp, fTxt, fMat, P, sen, cos, tg, resp, opcion, ternas, exacto, exMat, radTxt, radMat, referencia, cuadranteDe, norm360, ROMANO, signoDe, red } from './nucleo.js';

const RZ = ['sen', 'cos', 'tg'];
const fr = (etiqueta, a, b) => ({ etiqueta, tipo: 'frac', v: a / b, tol: 0.006, vTxt: fTxt(a, b), distractores: [...new Set([fTxt(b, a), fTxt(-a, b), fTxt(a + 1, b), fTxt(a, b + 1), fTxt(b - a || 1, b)])].filter((x) => x !== fTxt(a, b)) });

// ── Grados y radianes ────────────────────────────────────────────────────────
export function genRadianes(nv) {
    const lista = nv === 1 ? [30, 45, 60, 90, 120, 135, 150, 180, 270, 360] : nv === 2 ? [15, 75, 105, 210, 225, 240, 300, 315, 330, 36, 72, 144] : [18, 20, 40, 80, 100, 165, 195, 255, 285, 450, 540, -60, -135, 630];
    const g = pick(lista);
    if (Math.random() < 0.5) return { e: `Pasa ${n(g)}° a radianes.`, s: `${radTxt(g)} rad`, sm: `${radMat(g)} rad`, pasos: [P('Se multiplica por π y se divide entre 180:', `${n(g)} * ${f('π', 180)} = ${radMat(g)} rad`)], r: [opcion(radTxt(g), barajar([...lista.filter((x) => x !== g).slice(0, 6)]).map(radTxt))], v: { circ: g } };
    return { e: `Pasa ${radTxt(g)} rad a grados.`, s: `${n(g)}°`, pasos: [P('π rad son 180°:', `${radMat(g).replace(/(\d)π/, '$1 * 180').replace('π', '180')} = ${n(g)}°`)], r: [{ ...resp('', g, '°', [], 0.01), v: g, vTxt: n(g), tol: 0.01, distractores: barajar(lista.filter((x) => x !== g)).slice(0, 3).map((x) => n(x)) }], v: { circ: g, soloSolucion: true, enSolucion: true } };
}
/** Reducir al primer giro, cuadrante y signos */
export function genCuadrante(nv) {
    const g = nv === 1 ? R(10, 350) : nv === 2 ? R(370, 1400) : -R(20, 1100);
    const x = norm360(g);
    if (x % 90 === 0) return null;
    const q = cuadranteDe(x), t = nv === 1 ? pick([0, 1]) : pick([0, 2]);
    const pasos = [...(g === x ? [] : [P('Se quitan (o se suman) vueltas enteras de 360°:', `${n(g)}° ${g > x ? '−' : '+'} 360° * ${Math.abs(Math.round((g - x) / 360))} = ${x}°`)]), P(`${x}° está en el cuadrante ${ROMANO[q]}. ${['', 'Todas positivas.', 'Solo el seno es positivo.', 'Solo la tangente es positiva.', 'Solo el coseno es positivo.'][q]}`)];
    if (t === 2) return { e: `¿A qué ángulo entre 0° y 360° equivale ${n(g)}°?`, s: `${x}°`, pasos: pasos.slice(0, 1), r: [{ ...resp('', x, '°', [360 - x, (x + 180) % 360], 0.01), tol: 0.01 }], v: { circ: x, soloSolucion: true, enSolucion: true } };
    if (t === 0) return { e: `¿En qué cuadrante está ${n(g)}°?`, s: ROMANO[q], pasos, r: [{ etiqueta: '', tipo: 'opcion', v: ROMANO[q], opciones: ROMANO.slice(1) }], v: { circ: x, soloSolucion: true, enSolucion: true } };
    const z = pick(RZ), s = signoDe(z, x) > 0 ? 'positivo' : 'negativo';
    return { e: `¿Qué signo tiene ${z} ${g}°?`, s, pasos, r: [{ etiqueta: '', tipo: 'opcion', v: s, opciones: ['positivo', 'negativo'] }], v: { circ: x, soloSolucion: true, enSolucion: true } };
}
/** Razones de un triángulo rectángulo */
export function genRazonesTri(nv) {
    const t = pick(ternas), k = nv === 1 ? 1 : pick([1, 2, 3]), [p, q, h] = barajar([t[0], t[1]]).concat(t[2]).map((x) => x * k);
    const ang = pick(['B', 'C']), b = p, c = q, op = ang === 'B' ? b : c, co = ang === 'B' ? c : b;
    const falta = nv === 1 ? null : pick(['a', 'b', 'c']), val = { a: h, b, c };
    const datos = ['a', 'b', 'c'].filter((x) => x !== falta);
    const B = Math.atan2(b, c) * 180 / Math.PI;
    return {
        e: `Triángulo rectángulo en A con ${datos.map((x) => `${x} = ${val[x]}`).join(', ')}. Calcula las razones de ${ang}.`, largo: true,
        s: `sen ${ang} = ${fTxt(op, h)} ; cos ${ang} = ${fTxt(co, h)} ; tg ${ang} = ${fTxt(op, co)}`,
        pasos: [...(falta ? [P('Pitágoras:', `${falta} = ${val[falta]}`)] : []), P(`Opuesto a ${ang}: ${op}; contiguo: ${co}; hipotenusa: ${h}.`, `sen ${ang} = ${fMat(op, h)}   cos ${ang} = ${fMat(co, h)}   tg ${ang} = ${fMat(op, co)}`)],
        r: [fr(`sen ${ang} =`, op, h), fr(`cos ${ang} =`, co, h), fr(`tg ${ang} =`, op, co)],
        v: { tri: { A: 90, B, C: 90 - B, a: h, b, c, et: Object.fromEntries(['a', 'b', 'c'].map((x) => [x, x === falta ? x : `${x} = ${val[x]}`])), ang } },
    };
}
/** Valores exactos. cat: grados | radianes */
export function genExactos(nv, cat) {
    const g = nv === 1 ? pick([0, 30, 45, 60, 90]) : nv === 2 ? pick([120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]) : pick([-30, -45, -60, -120, -150, 390, 405, 420, 480, 495, 510, 570, 585, 600, 660, 690, 750]);
    const z = pick(RZ), v = exacto(z, g), a = cat === 'radianes' ? radTxt(g) : `${n(g)}°`, aM = cat === 'radianes' ? (g < 0 ? `(${radMat(g)})` : radMat(g)) : g < 0 ? `(${n(g)}°)` : `${g}°`;
    const TODOS = z === 'tg' ? ['0', '√3/3', '1', '√3', '−√3/3', '−1', '−√3', 'no existe'] : ['0', '1/2', '√2/2', '√3/2', '1', '−1/2', '−√2/2', '−√3/2', '−1'];
    const contra = v.startsWith('−') ? v.slice(1) : `−${v}`;
    const ref = referencia(g), q = cuadranteDe(g);
    return {
        e: `${z} ${a}`, m: `${z} ${aM} =`, s: v, sm: exMat(v),
        pasos: [...(cat === 'radianes' ? [P('En grados:', `${aM} rad = ${n(g)}°`)] : []), ...(q && q > 1 ? [P(`${norm360(g)}° está en el cuadrante ${ROMANO[q]} y su ángulo de referencia es ${ref}°.`, `${z} ${norm360(g)}° = ${signoDe(z, g) < 0 ? '−' : ''}${z} ${ref}° = ${exMat(v)}`)] : [])],
        r: [opcion(v, [...(v === '0' || v === 'no existe' ? [] : TODOS.includes(contra) ? [contra] : []), ...barajar(TODOS.filter((x) => x !== v && x !== contra))])],
        v: { circ: norm360(g), soloSolucion: true, enSolucion: true },
    };
}
// ── Razones a partir de una y del cuadrante ──────────────────────────────────
// Raíz simplificada: √12 → [2, 3]
const sRaiz = (x) => { let k = 1, r = x; for (let i = Math.floor(Math.sqrt(x)); i > 1; i--) if (x % (i * i) === 0) { k = i; r = x / (i * i); break; } return [k, r]; };
const rM = (k, r) => (r === 1 ? `${k}` : `${k === 1 ? '' : k}${raiz(r)}`);
const rT = (k, r) => (r === 1 ? `${k}` : `${k === 1 ? '' : k}√${r}`);
const cocR = (s, k, r, d) => { const [a, b] = simp(k, d); const S = s < 0 ? '−' : ''; return { t: `${S}${rT(a, r)}${b === 1 ? '' : `/${b}`}`, m: `${S}${b === 1 ? rM(a, r) : f(rM(a, r), b)}`, v: s * k * Math.sqrt(r) / d }; };
// 1/(k√r) racionalizado con numerador p → p√r/(k r)
const divR = (s, p, k, r) => cocR(s, p, r, k * r);
const CUAD = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] }; // [signo cos, signo sen]
const INTERV = ['', '0° < α < 90°', '90° < α < 180°', '180° < α < 270°', '270° < α < 360°'];
export function genCuadranteRazones(nv, cat) {
    const q = nv === 1 ? pick([1, 2]) : R(1, 4), [sc, ss] = CUAD[q], dada = ['sen', 'cos', 'tg'].includes(cat) ? cat : pick(RZ);
    let S, C, T; // { t, m, v }
    const signos = P(`En el cuadrante ${ROMANO[q]}: seno ${ss > 0 ? 'positivo' : 'negativo'}, coseno ${sc > 0 ? 'positivo' : 'negativo'} y tangente ${ss * sc > 0 ? 'positiva' : 'negativa'}.`);
    if (nv < 3) {
        const t = pick(ternas), [p, r] = barajar([t[0], t[1]]), h = t[2];
        S = { t: fTxt(ss * p, h), m: fMat(ss * p, h), v: ss * p / h }; C = { t: fTxt(sc * r, h), m: fMat(sc * r, h), v: sc * r / h }; T = { t: fTxt(ss * sc * p, r), m: fMat(ss * sc * p, r), v: ss * sc * p / r };
       
    } else {
        let p, d, k, r;
        do { d = R(2, 7); p = R(1, d - 1); [k, r] = sRaiz(d * d - p * p); } while (r === 1 || simp(p, d)[1] !== d);
        if (dada === 'tg') { // tg = p/q0 → cos = q0/√(p²+q0²)
            let a, b, h2; do { a = R(1, 5); b = R(1, 4); [k, r] = sRaiz(a * a + b * b); h2 = k; } while (r === 1 || simp(a, b)[1] !== b);
            T = { t: fTxt(ss * sc * a, b), m: fMat(ss * sc * a, b), v: ss * sc * a / b }; C = divR(sc, b, h2, r); S = divR(ss, a, h2, r);
        } else if (dada === 'sen') { S = { t: fTxt(ss * p, d), m: fMat(ss * p, d), v: ss * p / d }; C = cocR(sc, k, r, d); T = divR(ss * sc, p, k, r); }
        else { C = { t: fTxt(sc * p, d), m: fMat(sc * p, d), v: sc * p / d }; S = cocR(ss, k, r, d); T = cocR(ss * sc, k, r, p); }
    }
    const V = { sen: S, cos: C, tg: T }, otras = RZ.filter((z) => z !== dada);
    const cuad = (x) => `(${x.m})^{2}`;
    const pasos = [signos];
    if (dada === 'sen') pasos.push(P('Identidad fundamental:', 'sen^{2}α + cos^{2}α = 1', `cos^{2}α = 1 − ${cuad(S)} = ${fMatCuad(1 - S.v ** 2)}`, `cos α = ${C.m}`), P('La tangente es el cociente:', `tg α = ${f('sen α', 'cos α')} = ${T.m}`));
    else if (dada === 'cos') pasos.push(P('Identidad fundamental:', 'sen^{2}α + cos^{2}α = 1', `sen^{2}α = 1 − ${cuad(C)} = ${fMatCuad(1 - C.v ** 2)}`, `sen α = ${S.m}`), P('La tangente es el cociente:', `tg α = ${f('sen α', 'cos α')} = ${T.m}`));
    else pasos.push(P('Identidad con la tangente:', `1 + tg^{2}α = ${f('1', 'cos^{2}α')}`, `${f('1', 'cos^{2}α')} = 1 + ${cuad(T)} = ${fMatCuad(1 + T.v ** 2)}`, `cos α = ${C.m}`), P('Despejo el seno:', `sen α = tg α * cos α = ${S.m}`));
    const op = (z) => { const v = V[z], neg = v.t.startsWith('−') ? v.t.slice(1) : `−${v.t}`; return { ...opcion(v.t, [neg, ...barajar([V[dada].t, ...otras.filter((x) => x !== z).map((x) => V[x].t), 'no existe'].filter((x) => x !== v.t && x !== neg))]), etiqueta: `${z} α =` }; };
    return {
        e: `Si ${dada} α = ${V[dada].t} y ${INTERV[q]}, halla ${otras[0]} α y ${otras[1]} α.`, m: `${dada} α = ${V[dada].m} ,  ${INTERV[q]}`,
        s: otras.map((z) => `${z} α = ${V[z].t}`).join(' ; '), sm: otras.map((z) => `${z} α = ${V[z].m}`).join('  ;  '), pasos,
        r: nv < 3 ? otras.map((z) => { const [a, b] = partes(V[z].t); return fr(`${z} α =`, a, b); }) : otras.map(op),
        v: { circ: red(Math.atan2(S.v, C.v) * 180 / Math.PI + 360, 1) % 360, sinValor: true, soloSolucion: true, enSolucion: true },
        largoJuego: true,
    };
}
const partes = (t) => { const s = t.startsWith('−') ? -1 : 1; const [a, b] = t.replace('−', '').split('/').map(Number); return [s * a, b || 1]; };
const fMatCuad = (v) => { for (let d = 1; d <= 2000; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return fMat(Math.round(v * d), d); return n(v, 4); };

// ── Reducción a otro cuadrante ───────────────────────────────────────────────
export function genReduccion(nv) {
    const a = R(12, 43), S = red(sen(a), 2), C = red(cos(a), 2), T = red(S / C, 2);
    const tipos = nv === 1 ? ['sup', 'comp'] : nv === 2 ? ['sup', 'mas', 'op'] : ['mas', 'op', 'comp', 'giro', 'noventa'];
    const t = pick(tipos), z = pick(t === 'comp' || t === 'noventa' ? ['sen', 'cos'] : RZ);
    const g = { sup: 180 - a, mas: 180 + a, op: pick([360 - a, -a]), comp: 90 - a, giro: 360 * R(1, 3) + a, noventa: 90 + a }[t];
    const gp = g < 0 ? `(${n(g)}°)` : `${g}°`;
    const cambia = t === 'comp' || t === 'noventa';
    const z2 = cambia ? (z === 'sen' ? 'cos' : 'sen') : z, sg = cambia ? (t === 'noventa' && z === 'cos' ? -1 : 1) : signoDe(z, g);
    const v = sg * { sen: S, cos: C, tg: T }[z2];
    const regla = { sup: 'Suplementarios (180° − α): mismo seno; coseno y tangente cambian de signo.', mas: 'Difieren en 180°: seno y coseno cambian de signo; la tangente, no.', op: 'Opuestos (−α o 360° − α): mismo coseno; seno y tangente cambian de signo.', comp: 'Complementarios (90° − α): el seno de uno es el coseno del otro.', giro: 'Difieren en vueltas enteras: las mismas razones.', noventa: 'Difieren en 90°: sen(90° + α) = cos α ; cos(90° + α) = −sen α.' }[t];
    const d = [...new Set([n(-v), n(v === S ? C : S), n(v === S ? -C : -S), n(T), n(-T)])].filter((x) => x !== n(v));
    return { e: `Sin calculadora: si sen ${a}° ≈ ${n(S)} y cos ${a}° ≈ ${n(C)}, ¿cuánto vale ${z} ${g < 0 ? `(${n(g)}°)` : `${g}°`}?`, largo: true, s: `${z} ${gp} ≈ ${n(v)}`, pasos: [P(regla, `${z} ${gp} = ${sg < 0 ? '−' : ''}${z2} ${a}° ≈ ${n(v)}`)], r: [{ etiqueta: '', tipo: 'num', v, tol: 0.016, vTxt: n(v), distractores: d }], v: { circ: norm360(g), ref: a, soloSolucion: true, enSolucion: true } };
}

// ── Suma, doble, mitad ───────────────────────────────────────────────────────
export function genSumaDoble(nv, cat) {
    const c = ['exacto', 'suma', 'doble', 'mitad'].includes(cat) ? cat : pick(nv === 1 ? ['exacto', 'doble'] : ['exacto', 'suma', 'doble', 'mitad']);
    if (c === 'exacto') {
        const [g, a, b, op] = pick([[75, 45, 30, '+'], [15, 45, 30, '−'], [105, 60, 45, '+'], [165, 120, 45, '+'], [195, 150, 45, '+']]);
        const z = pick(['sen', 'cos']), v = z === 'sen' ? sen(g) : cos(g);
        const OPS = { '(√6+√2)/4': (Math.sqrt(6) + Math.SQRT2) / 4, '(√6−√2)/4': (Math.sqrt(6) - Math.SQRT2) / 4, '(√2−√6)/4': (Math.SQRT2 - Math.sqrt(6)) / 4, '−(√6+√2)/4': -(Math.sqrt(6) + Math.SQRT2) / 4 };
        const ok = Object.keys(OPS).find((k) => Math.abs(OPS[k] - v) < 1e-9);
        const M = ok.startsWith('−') ? `−${f(`${raiz(6)} + ${raiz(2)}`, 4)}` : f(ok.slice(1, ok.indexOf(')')).replace(/√(\d)/g, 'SQRT($1)').replace(/([+−])/, ' $1 '), 4);
        const op2 = op === '+' ? '−' : '+';
        return { e: `Halla el valor exacto de ${z} ${g}° (${g}° = ${a}° ${op} ${b}°).`, s: ok, sm: M, pasos: [P('Fórmula de la suma o diferencia:', z === 'sen' ? `sen ${a}° * cos ${b}° ${op} cos ${a}° * sen ${b}°` : `cos ${a}° * cos ${b}° ${op2} sen ${a}° * sen ${b}°`, z === 'sen' ? `${exMat(exacto('sen', a))} * ${exMat(exacto('cos', b))} ${op} (${exMat(exacto('cos', a))}) * ${exMat(exacto('sen', b))}` : `(${exMat(exacto('cos', a))}) * ${exMat(exacto('cos', b))} ${op2} ${exMat(exacto('sen', a))} * ${exMat(exacto('sen', b))}`)], r: [opcion(ok, Object.keys(OPS).filter((k) => k !== ok))] };
    }
    const angulo = (q) => { const t = pick(ternas.slice(0, 5)), [p, r] = barajar([t[0], t[1]]); const [sc, ss] = CUAD[q]; return { s: ss * p, c: sc * r, h: t[2], q }; };
    const a = angulo(nv === 1 ? 1 : pick([1, 2])), z = pick(['sen', 'cos']);
    const F = (x, h) => fTxt(x, h), FM = (x, h) => fMat(x, h);
    const par = (x, h) => (x < 0 ? `(${FM(x, h)})` : FM(x, h));
    if (c === 'suma') {
        const b = angulo(nv === 3 ? R(1, 4) : 1), op = pick(['+', '−']), k = op === '+' ? 1 : -1, H = a.h * b.h;
        const num = z === 'sen' ? a.s * b.c + k * a.c * b.s : a.c * b.c - k * a.s * b.s;
        if (!num) return null;
        return { e: `Si sen α = ${F(a.s, a.h)} (α en el cuadrante ${ROMANO[a.q]}) y cos β = ${F(b.c, b.h)} (β en el ${ROMANO[b.q]}), halla ${z} (α ${op} β).`, largo: true, s: F(num, H), sm: FM(num, H), pasos: [P('Con la identidad fundamental y el signo de cada cuadrante:', `cos α = ${FM(a.c, a.h)}   sen β = ${FM(b.s, b.h)}`), P('Fórmula:', z === 'sen' ? `sen (α ${op} β) = sen α * cos β ${op} cos α * sen β` : `cos (α ${op} β) = cos α * cos β ${op === '+' ? '−' : '+'} sen α * sen β`, z === 'sen' ? `${par(a.s, a.h)} * ${par(b.c, b.h)} ${op} ${par(a.c, a.h)} * ${par(b.s, b.h)} = ${FM(num, H)}` : `${par(a.c, a.h)} * ${par(b.c, b.h)} ${op === '+' ? '−' : '+'} ${par(a.s, a.h)} * ${par(b.s, b.h)} = ${FM(num, H)}`)], r: [fr('', num, H)] };
    }
    if (c === 'doble') {
        const num = z === 'sen' ? 2 * a.s * a.c : a.c ** 2 - a.s ** 2, H = a.h ** 2;
        return { e: `Si sen α = ${F(a.s, a.h)} y α está en el cuadrante ${ROMANO[a.q]}, halla ${z} 2α.`, largo: true, s: F(num, H), sm: FM(num, H), pasos: [P('Coseno de α:', `cos α = ${FM(a.c, a.h)}`), P('Ángulo doble:', z === 'sen' ? `sen 2α = 2 * sen α * cos α = 2 * ${par(a.s, a.h)} * ${par(a.c, a.h)} = ${FM(num, H)}` : `cos 2α = cos^{2}α − sen^{2}α = (${FM(a.c, a.h)})^{2} − (${FM(a.s, a.h)})^{2} = ${FM(num, H)}`)], r: [fr('', num, H)] };
    }
    // mitad: cos α = c/h con (1 ± c/h)/2 = cuadrado perfecto
    const [cN, h] = pick([[7, 25], [-7, 25], [7, 9], [1, 9], [-1, 9], [-7, 9], [119, 169], [-119, 169], [1, 49], [17, 25], [-17, 25], [31, 49]]);
    const num2 = z === 'sen' ? h - cN : h + cN, [A, B] = simp(num2, 2 * h), [k, r] = sRaiz(A), ent = Math.sqrt(B);
    if (!Number.isInteger(ent)) { const [kb, rb] = sRaiz(B), [kk, rr] = sRaiz(r * rb); return mitad(z, cN, h, A, B, cocR(1, k * kk, rr, kb * rb)); }
    return mitad(z, cN, h, A, B, cocR(1, k, r, ent));
}
const mitad = (z, c, h, A, B, w) => ({ e: `Si cos α = ${fTxt(c, h)} y 0° < α < 180°, halla ${z} ${'α/2'}.`, largo: true, s: w.t, sm: w.m, pasos: [P('α/2 está entre 0° y 90°: todo positivo. Ángulo mitad:', `${z} ${f('α', 2)} = ${raiz(f(`1 ${z === 'sen' ? '−' : '+'} cos α`, 2))} = ${raiz(f(A, B))} = ${w.m}`)], r: [opcion(w.t, distRaiz(w.t, A, B))] });
const distRaiz = (t, A, B) => [`−${t}`, `${A}/${B}`, `√${B}/${A === 1 ? 2 : A}`, '1/2'].filter((x) => x !== t);

// ── Identidades ──────────────────────────────────────────────────────────────
// [nivel, enunciado, solución, opciones falsas, pasos] · se comprueban numéricamente
const s2 = 'sen^{2}x', c2 = 'cos^{2}x', t2 = 'tg^{2}x';
export const SIMPLIFICAR = [
    [1, `1 − ${s2}`, c2, [s2, '1', t2], ['Identidad fundamental: sen² + cos² = 1.']],
    [1, `1 − ${c2}`, s2, [c2, '1', t2], ['Identidad fundamental.']],
    [1, 'tg x * cos x', 'sen x', ['cos x', '1', 'tg x'], [P('La tangente es el cociente:', `${f('sen x', 'cos x')} * cos x = sen x`)]],
    [1, f('sen x', 'tg x'), 'cos x', ['sen x', '1', f('1', 'cos x')], [P('', `sen x : ${f('sen x', 'cos x')} = cos x`)]],
    [1, `1 + ${t2}`, f('1', c2), [f('1', s2), c2, '1'], [P('', `${f(`${c2} + ${s2}`, c2)} = ${f('1', c2)}`)]],
    [1, `${s2} + ${c2} + ${t2}`, f('1', c2), [f('1', s2), t2, '2'], [P('', `1 + ${t2} = ${f('1', c2)}`)]],
    [1, f('cos x', 'sen x') + ' * tg x', '1', ['0', 'sen x', t2], [P('', `${f('cos x', 'sen x')} * ${f('sen x', 'cos x')} = 1`)]],
    [2, f(`1 − ${s2}`, 'cos x'), 'cos x', ['sen x', '1', 'tg x'], [P('', `${f(c2, 'cos x')} = cos x`)]],
    [2, '(1 − sen x)(1 + sen x)', c2, [s2, '1', '1 − 2sen x'], [P('Suma por diferencia:', `1 − ${s2} = ${c2}`)]],
    [2, f(s2, '1 − cos x'), '1 + cos x', ['1 − cos x', 'cos x', 'sen x'], [P('', `${f(`1 − ${c2}`, '1 − cos x')} = ${f('(1 − cos x)(1 + cos x)', '1 − cos x')} = 1 + cos x`)]],
    [2, f(c2, '1 + sen x'), '1 − sen x', ['1 + sen x', 'sen x', 'cos x'], [P('', `${f('(1 − sen x)(1 + sen x)', '1 + sen x')} = 1 − sen x`)]],
    [2, '(sen x + cos x)^{2} − 2sen x * cos x', '1', ['0', '2', 'sen x + cos x'], [P('Cuadrado de una suma:', `${s2} + ${c2} + 2sen x * cos x − 2sen x * cos x = 1`)]],
    [2, '(sen x + cos x)^{2} + (sen x − cos x)^{2}', '2', ['1', '0', '4sen x * cos x'], [P('Los dobles productos se anulan:', `2(${s2} + ${c2}) = 2`)]],
    [2, 'sen^{3}x + sen x * cos^{2}x', 'sen x', ['cos x', s2, '1'], [P('Factor común:', `sen x (${s2} + ${c2}) = sen x`)]],
    [2, `${f('sen x', 'cos x')} + ${f('cos x', 'sen x')}`, f('1', 'sen x * cos x'), ['1', '2', 'sen x * cos x'], [P('', `${f(`${s2} + ${c2}`, 'sen x * cos x')} = ${f('1', 'sen x * cos x')}`)]],
    [2, 'cos^{4}x − sen^{4}x', `${c2} − ${s2}`, ['1', '0', s2], [P('Suma por diferencia:', `(${c2} + ${s2})(${c2} − ${s2}) = ${c2} − ${s2}`)]],
    [3, f('sen 2x', '2cos x'), 'sen x', ['cos x', 'tg x', '1'], [P('Ángulo doble:', `${f('2sen x * cos x', '2cos x')} = sen x`)]],
    [3, f('sen 2x', '1 + cos 2x'), 'tg x', ['sen x', '1', 'cos x'], [P('', `1 + cos 2x = 2${c2}`, `${f('2sen x * cos x', `2${c2}`)} = tg x`)]],
    [3, f('1 − cos 2x', 'sen 2x'), 'tg x', ['cos x', '1', 'sen x'], [P('', `1 − cos 2x = 2${s2}`, `${f(`2${s2}`, '2sen x * cos x')} = tg x`)]],
    [3, f('cos 2x', 'cos x − sen x'), 'cos x + sen x', ['cos x − sen x', '1', 'sen x'], [P('', `${f(`${c2} − ${s2}`, 'cos x − sen x')} = cos x + sen x`)]],
    [3, f('cos 2x', 'cos x + sen x'), 'cos x − sen x', ['cos x + sen x', '1', 'cos x'], [P('', `${f(`${c2} − ${s2}`, 'cos x + sen x')} = cos x − sen x`)]],
    [3, `cos 2x + 2${s2}`, '1', ['0', '2', 'cos x'], [P('', `${c2} − ${s2} + 2${s2} = 1`)]],
    [3, f('2tg x', `1 + ${t2}`), 'sen 2x', ['cos 2x', 'tg 2x', '1'], [P('', `2 * ${f('sen x', 'cos x')} * ${c2} = 2sen x * cos x = sen 2x`)]],
    [3, f(`1 − ${t2}`, `1 + ${t2}`), 'cos 2x', ['sen 2x', '1', 'tg 2x'], [P('', `(1 − ${f(s2, c2)}) * ${c2} = ${c2} − ${s2}`)]],
    [3, 'sen (x + 30°) + sen (x − 30°)', `${raiz(3)} sen x`, ['sen x', '2sen x', 'cos x'], [P('Suma y diferencia:', '2 * sen x * cos 30° = SQRT(3) sen x')]],
    [3, 'cos (x + 60°) + cos (x − 60°)', 'cos x', ['2cos x', 'sen x', '1'], [P('', '2 * cos x * cos 60° = cos x')]],
    [3, f('sen 3x + sen x', 'cos 3x + cos x'), 'tg 2x', ['tg x', 'tg 4x', '1'], [P('Sumas en productos:', `${f('2sen 2x * cos x', '2cos 2x * cos x')} = tg 2x`)]],
    [3, f('sen 5x − sen 3x', 'cos 5x + cos 3x'), 'tg x', ['tg 2x', 'tg 4x', 'sen x'], [P('Sumas en productos:', `${f('2cos 4x * sen x', '2cos 4x * cos x')} = tg x`)]],
];
// Notación en texto plano (para opciones y juegos)
export const aTxt = (m) => {
    let t = m;
    for (let i = 0; i < 6 && /FRAC\(/.test(t); i++) {
        const p = t.lastIndexOf('FRAC('); let d = 0, j = p + 4;
        for (; j < t.length; j++) { if (t[j] === '(') d++; else if (t[j] === ')') { d--; if (!d) break; } }
        const [x, y] = t.slice(p + 5, j).split('¦'); const g = (z) => (/[ +−*]/.test(z.trim()) && z.trim().split(' ').length > 1 && !/^\w+\S* x$/.test(z.trim()) ? `(${z})` : z);
        t = `${t.slice(0, p)}${g(x)}/${g(y)}${t.slice(j + 1)}`;
    }
    return t.replace(/SQRT\(([^()]*)\)/g, '√$1').replace(/\^\{2\}/g, '²').replace(/\^\{3\}/g, '³').replace(/\^\{4\}/g, '⁴').replace(/\*/g, '·');
};
export function genSimplificar(nv) {
    const [, m, s, malas, pasos] = pick(SIMPLIFICAR.filter((x) => x[0] === nv));
    return { e: aTxt(m), m: `${m} =`, s: aTxt(s), sm: s, pasos, r: [opcion(aTxt(s), malas.map(aTxt))] };
}
// [nivel, miembro izquierdo, derecho, pasos]
export const DEMOSTRAR = [
    [1, `${t2} − ${s2}`, `${t2} * ${s2}`, [P('', `${f(s2, c2)} − ${s2} = ${f(`${s2} − ${s2} * ${c2}`, c2)}`), P('Factor común:', `${f(`${s2} (1 − ${c2})`, c2)} = ${t2} * ${s2}`)]],
    [1, f('1', c2) + ` − ${t2}`, '1', [P('', `${f('1', c2)} − ${f(s2, c2)} = ${f(`1 − ${s2}`, c2)} = ${f(c2, c2)} = 1`)]],
    [1, `(1 − ${s2})(1 + ${t2})`, '1', [P('', `${c2} * ${f('1', c2)} = 1`)]],
    [1, `${f('1', 'cos x')} − cos x`, 'tg x * sen x', [P('', `${f(`1 − ${c2}`, 'cos x')} = ${f(s2, 'cos x')} = ${f('sen x', 'cos x')} * sen x = tg x * sen x`)]],
    [1, `${f('1', 'sen x')} − sen x`, f('cos x', 'tg x'), [P('', `${f(`1 − ${s2}`, 'sen x')} = ${f(c2, 'sen x')} = cos x * ${f('cos x', 'sen x')} = ${f('cos x', 'tg x')}`)]],
    [1, 'sen^{4}x − cos^{4}x', `2${s2} − 1`, [P('', `(${s2} + ${c2})(${s2} − ${c2}) = ${s2} − ${c2}`), P('', `${s2} − (1 − ${s2}) = 2${s2} − 1`)]],
    [2, f('sen x', '1 + cos x') + ' + ' + f('1 + cos x', 'sen x'), f('2', 'sen x'), [P('Denominador común:', f(`${s2} + (1 + cos x)^{2}`, 'sen x (1 + cos x)')), P('', `${f('2 + 2cos x', 'sen x (1 + cos x)')} = ${f('2', 'sen x')}`)]],
    [2, f('1 − sen x', 'cos x'), f('cos x', '1 + sen x'), [P('Multiplico arriba y abajo por 1 + sen x:', f(`1 − ${s2}`, 'cos x (1 + sen x)')), P('', `${f(c2, 'cos x (1 + sen x)')} = ${f('cos x', '1 + sen x')}`)]],
    [2, f('1', '1 − sen x') + ' + ' + f('1', '1 + sen x'), f('2', c2), [P('', `${f('1 + sen x + 1 − sen x', `1 − ${s2}`)} = ${f('2', c2)}`)]],
    [2, f(`1 − ${t2}`, `1 + ${t2}`), `1 − 2${s2}`, [P('', `(1 − ${f(s2, c2)}) * ${c2} = ${c2} − ${s2}`), P('', `1 − ${s2} − ${s2} = 1 − 2${s2}`)]],
    [2, f('cos x', '1 − sen x') + ' − tg x', f('1', 'cos x'), [P('', `${f('cos x', '1 − sen x')} − ${f('sen x', 'cos x')} = ${f(`${c2} − sen x + ${s2}`, 'cos x (1 − sen x)')}`), P('', `${f('1 − sen x', 'cos x (1 − sen x)')} = ${f('1', 'cos x')}`)]],
    [2, '(sen x + cos x)^{2}', '1 + 2sen x * cos x', [P('', `${s2} + 2sen x * cos x + ${c2} = 1 + 2sen x * cos x`)]],
    [3, f('sen 2x', '1 − cos 2x'), f('1', 'tg x'), [P('', `${f('2sen x * cos x', `2${s2}`)} = ${f('cos x', 'sen x')} = ${f('1', 'tg x')}`)]],
    [3, 'sen 3x', '3sen x − 4sen^{3}x', [P('', 'sen (2x + x) = sen 2x * cos x + cos 2x * sen x'), P('', `2sen x * ${c2} + (1 − 2${s2}) sen x`), P('', `2sen x (1 − ${s2}) + sen x − 2sen^{3}x = 3sen x − 4sen^{3}x`)]],
    [3, 'cos 3x', '4cos^{3}x − 3cos x', [P('', 'cos (2x + x) = cos 2x * cos x − sen 2x * sen x'), P('', `(2${c2} − 1) cos x − 2${s2} * cos x`), P('', `2cos^{3}x − cos x − 2cos x + 2cos^{3}x = 4cos^{3}x − 3cos x`)]],
    [3, 'sen (x + y) * sen (x − y)', 'sen^{2}x − sen^{2}y', [P('Suma por diferencia:', 'sen^{2}x * cos^{2}y − cos^{2}x * sen^{2}y'), P('', 'sen^{2}x (1 − sen^{2}y) − (1 − sen^{2}x) sen^{2}y = sen^{2}x − sen^{2}y')]],
    [3, f('1 + sen 2x', 'cos 2x'), f('cos x + sen x', 'cos x − sen x'), [P('', `${f('(cos x + sen x)^{2}', `${c2} − ${s2}`)}`), P('', `${f('(cos x + sen x)^{2}', '(cos x + sen x)(cos x − sen x)')} = ${f('cos x + sen x', 'cos x − sen x')}`)]],
    [3, 'cos^{4}x − sen^{4}x', 'cos 2x', [P('', `(${c2} + ${s2})(${c2} − ${s2}) = ${c2} − ${s2} = cos 2x`)]],
    [3, f('sen 4x', '4sen x * cos x'), 'cos 2x', [P('', `${f('2sen 2x * cos 2x', '2sen 2x')} = cos 2x`)]],
    [3, f('sen x', '1 + cos x'), `tg ${f('x', 2)}`, [P('', `${f(`2sen ${f('x', 2)} * cos ${f('x', 2)}`, `2cos^{2}${f('x', 2)}`)} = tg ${f('x', 2)}`)]],
];
export function genDemostrar(nv) {
    const [, a, b, pasos] = pick(DEMOSTRAR.filter((x) => x[0] === nv));
    return { e: `${aTxt(a)} = ${aTxt(b)}`, m: `${a} = ${b}`, s: 'Queda demostrado', pasos, noJuego: true, r: [] };
}

// ── Ecuaciones trigonométricas en [0°, 360°) ─────────────────────────────────
// La lista de soluciones se calcula comprobando los múltiplos de 5°.
const s = sen, c = cos;
export const ECUACIONES_T = [
    ...[['sen x', s], ['cos x', c]].flatMap(([t, g]) => [[1, `${t} = ${f(1, 2)}`, (x) => g(x) - 0.5], [1, `${t} = −${f(1, 2)}`, (x) => g(x) + 0.5], [1, `${t} = ${f(raiz(2), 2)}`, (x) => g(x) - Math.SQRT1_2], [1, `${t} = −${f(raiz(3), 2)}`, (x) => g(x) + Math.sqrt(3) / 2], [1, `${t} = ${f(raiz(3), 2)}`, (x) => g(x) - Math.sqrt(3) / 2], [1, `${t} = −1`, (x) => g(x) + 1], [1, `${t} = 0`, g]]),
    [1, 'tg x = 1', (x) => tg(x) - 1], [1, 'tg x = −1', (x) => tg(x) + 1], [1, `tg x = ${raiz(3)}`, (x) => tg(x) - Math.sqrt(3)], [1, `tg x = −${f(raiz(3), 3)}`, (x) => tg(x) + Math.sqrt(3) / 3],
    [2, `2${s2} − sen x − 1 = 0`, (x) => 2 * s(x) ** 2 - s(x) - 1, ['Ecuación de 2.º grado en sen x:', `sen x = 1  o  sen x = −${f(1, 2)}`]],
    [2, `2${c2} + cos x − 1 = 0`, (x) => 2 * c(x) ** 2 + c(x) - 1, ['Ecuación de 2.º grado en cos x:', `cos x = ${f(1, 2)}  o  cos x = −1`]],
    [2, `2${c2} − 3cos x + 1 = 0`, (x) => 2 * c(x) ** 2 - 3 * c(x) + 1, ['Ecuación de 2.º grado en cos x:', `cos x = 1  o  cos x = ${f(1, 2)}`]],
    [2, `2${s2} + 3sen x + 1 = 0`, (x) => 2 * s(x) ** 2 + 3 * s(x) + 1, ['Ecuación de 2.º grado en sen x:', `sen x = −1  o  sen x = −${f(1, 2)}`]],
    [2, 'sen x * cos x = 0', (x) => s(x) * c(x), ['Un producto es 0 si lo es algún factor:', 'sen x = 0  o  cos x = 0']],
    [2, '2sen x * cos x − cos x = 0', (x) => 2 * s(x) * c(x) - c(x), ['Factor común cos x:', `cos x = 0  o  sen x = ${f(1, 2)}`]],
    [2, '2sen x * cos x + sen x = 0', (x) => 2 * s(x) * c(x) + s(x), ['Factor común sen x:', `sen x = 0  o  cos x = −${f(1, 2)}`]],
    [2, `${t2} = 3`, (x) => tg(x) ** 2 - 3, ['Raíz cuadrada (dos signos):', `tg x = ${raiz(3)}  o  tg x = −${raiz(3)}`]],
    [2, `4${s2} = 3`, (x) => 4 * s(x) ** 2 - 3, ['Raíz cuadrada (dos signos):', `sen x = ${f(raiz(3), 2)}  o  sen x = −${f(raiz(3), 2)}`]],
    [2, `2${c2} = 1`, (x) => 2 * c(x) ** 2 - 1, ['Raíz cuadrada (dos signos):', `cos x = ${f(raiz(2), 2)}  o  cos x = −${f(raiz(2), 2)}`]],
    [2, 'sen x = cos x', (x) => s(x) - c(x), ['Divido entre cos x:', 'tg x = 1']],
    [2, `sen x = ${raiz(3)} cos x`, (x) => s(x) - Math.sqrt(3) * c(x), ['Divido entre cos x:', `tg x = ${raiz(3)}`]],
    [2, `${t2} − tg x = 0`, (x) => tg(x) ** 2 - tg(x), ['Factor común tg x:', 'tg x = 0  o  tg x = 1']],
    [2, `sen 2x = ${f(1, 2)}`, (x) => s(2 * x) - 0.5, ['2x recorre dos vueltas:', '2x = 30°, 150°, 390°, 510°']],
    [2, `cos 2x = ${f(1, 2)}`, (x) => c(2 * x) - 0.5, ['2x recorre dos vueltas:', '2x = 60°, 300°, 420°, 660°']],
    [2, `2${c2} + sen x − 1 = 0`, (x) => 2 * c(x) ** 2 + s(x) - 1, [`Cambio ${'cos²x'} por 1 − sen²x:`, `2${s2} − sen x − 1 = 0`, `sen x = 1  o  sen x = −${f(1, 2)}`]],
    [2, `2${s2} + cos x − 1 = 0`, (x) => 2 * s(x) ** 2 + c(x) - 1, ['Cambio sen²x por 1 − cos²x:', `2${c2} − cos x − 1 = 0`, `cos x = 1  o  cos x = −${f(1, 2)}`]],
    [3, `2${c2} + 3sen x = 3`, (x) => 2 * c(x) ** 2 + 3 * s(x) - 3, ['Cambio cos²x por 1 − sen²x:', `2${s2} − 3sen x + 1 = 0`, `sen x = 1  o  sen x = ${f(1, 2)}`]],
    [3, 'sen 2x = cos x', (x) => s(2 * x) - c(x), ['Ángulo doble y factor común:', 'cos x (2sen x − 1) = 0']],
    [3, 'sen 2x = sen x', (x) => s(2 * x) - s(x), ['Ángulo doble y factor común:', 'sen x (2cos x − 1) = 0']],
    [3, 'cos 2x = sen x', (x) => c(2 * x) - s(x), ['cos 2x = 1 − 2sen²x:', `2${s2} + sen x − 1 = 0`, `sen x = ${f(1, 2)}  o  sen x = −1`]],
    [3, 'cos 2x = cos x', (x) => c(2 * x) - c(x), ['cos 2x = 2cos²x − 1:', `2${c2} − cos x − 1 = 0`, `cos x = 1  o  cos x = −${f(1, 2)}`]],
    [3, 'cos 2x + 3sen x = 2', (x) => c(2 * x) + 3 * s(x) - 2, ['cos 2x = 1 − 2sen²x:', `2${s2} − 3sen x + 1 = 0`, `sen x = 1  o  sen x = ${f(1, 2)}`]],
    [3, 'cos 2x + cos x = 0', (x) => c(2 * x) + c(x), ['cos 2x = 2cos²x − 1:', `2${c2} + cos x − 1 = 0`]],
    [3, 'sen 2x = 2cos x', (x) => s(2 * x) - 2 * c(x), ['Ángulo doble y factor común:', '2cos x (sen x − 1) = 0']],
    [3, 'sen x + cos x = 1', (x) => s(x) + c(x) - 1, ['Elevo al cuadrado (y después compruebo):', '1 + 2sen x * cos x = 1', 'sen x = 0  o  cos x = 0']],
    [3, `${raiz(3)} sen x + cos x = 1`, (x) => Math.sqrt(3) * s(x) + c(x) - 1, ['Aíslo el coseno, elevo al cuadrado y compruebo:', 'cos x = 1 − SQRT(3) sen x', `4${s2} − 2${raiz(3)} sen x = 0`]],
    [3, 'sen 3x + sen x = 0', (x) => s(3 * x) + s(x), ['Suma en producto:', '2sen 2x * cos x = 0']],
    [3, 'cos 3x + cos x = 0', (x) => c(3 * x) + c(x), ['Suma en producto:', '2cos 2x * cos x = 0']],
    [3, 'tg x = 2sen x', (x) => tg(x) - 2 * s(x), ['Multiplico por cos x y saco factor común:', 'sen x (1 − 2cos x) = 0']],
    [3, 'tg 2x = 1', (x) => tg(2 * x) - 1, ['2x recorre dos vueltas:', '2x = 45°, 225°, 405°, 585°'], 22.5],
];
export const solucionesEc = ([, , fn, , paso]) => { const out = [], p = paso || 5; for (let x = 0; x < 360 - 1e-9; x += p) { const v = fn(x); if (Number.isFinite(v) && Math.abs(v) < 1e-9 && Math.abs(v) < 1e6) out.push(x); } return out; };
const simples = (m) => {
    const t = m.match(/^(sen|cos|tg) x = (.*)$/);
    if (!t) return [];
    const regla = { sen: 'Si x es una solución, también 180° − x.', cos: 'Si x es una solución, también 360° − x.', tg: 'Si x es una solución, también x + 180°.' }[t[1]];
    return [P(`Busco en la circunferencia los ángulos con ese valor. ${regla}`)];
};
export function genEcuacion(nv) {
    const e = pick(ECUACIONES_T.filter((x) => x[0] === nv)), sol = solucionesEc(e), txt = sol.map((x) => `${n(x)}°`).join(', ');
    const pasos = e[3] ? [P(e[3][0], ...e[3].slice(1)), P('Soluciones entre 0° y 360°:', txt)] : [...simples(e[1]), P('Soluciones entre 0° y 360°:', txt)];
    return { e: `${aTxt(e[1])}   (0° ≤ x < 360°)`, m: e[1], s: `x = ${txt}`, pasos, r: [{ etiqueta: 'x (en grados):', tipo: 'lista', v: sol, tol: 0.3, vTxt: sol.map((x) => `${n(x)}°`).join('; '), distractores: distLista(sol), placeholder: 'p. ej. 30; 150' }], v: { circs: sol, soloSolucion: true, enSolucion: true } };
}
const distLista = (sol) => { const g = (l) => [...new Set(l.map(norm360))].sort((a, b) => a - b).map((x) => `${n(x)}°`).join('; '); return [g(sol.map((x) => x + 30)), g(sol.length > 1 ? sol.slice(0, 1) : [...sol, sol[0] + 180]), g(sol.map((x) => 360 - x + 15)), g(sol.map((x) => x + 90))].filter((x, i, a) => x !== g(sol) && a.indexOf(x) === i); };

// ── Funciones trigonométricas ────────────────────────────────────────────────
export function genFuncion(nv) {
    const z = pick(['sen', 'cos']), a = R(1, 5), b = nv === 1 ? pick([1, 2]) : pick([1, 2, 3, 4, 0.5]), d = nv === 1 ? 0 : R(-3, 3), p = nv === 3 ? pick([0, 30, 45, 60, 90]) : 0;
    const ar = `${b === 1 ? '' : b === 0.5 ? '' : b}x${b === 0.5 ? '/2' : ''}`;
    const dentro = p ? `(${ar} − ${p}°)` : ar;
    const ex = `${a === 1 ? '' : `${a} `}${z} ${dentro}${d ? ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : ''}`;
    return { e: `y = ${ex}. Halla la amplitud, el período (en grados), el máximo y el mínimo.`, largo: true, s: `Amplitud ${a} ; período ${n(360 / b)}° ; máximo ${n(d + a)} ; mínimo ${n(d - a)}`, pasos: [P('En y = A sen (bx + c) + d:', `amplitud = |A| = ${a}`, `período = ${f('360°', 'b')} = ${n(360 / b)}°`, `máximo = d + A = ${n(d + a)} ;  mínimo = d − A = ${n(d - a)}`)], r: [resp2('Amplitud', a), { ...resp2('Período', 360 / b), unidad: '°' }, resp2('Máximo', d + a), resp2('Mínimo', d - a)], v: { fun: { z, a, b, d, p }, soloSolucion: true, enSolucion: true } };
}
const resp2 = (etiqueta, v) => ({ etiqueta, tipo: 'num', v, tol: 0.01, vTxt: n(v), distractores: etiqueta === 'Período' ? [180, 360, 720, 120, 90].filter((x) => x !== v).map((x) => n(x)) : [v + 1, v - 1, -v, v + 2].filter((x, i, l) => x !== v && l.indexOf(x) === i).map((x) => n(x)) });
