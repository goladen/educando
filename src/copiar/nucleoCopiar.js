// ─────────────────────────────────────────────────────────────────────────────
//  Núcleo de «📋 Copiar»: marcado → texto lineal, MathML (Word) e imagen PNG.
//  Marcado: ^{…} _{…} √{…} √[3]{…} y ⁄{numerador}{denominador}.
//  Lo usan ecuaciones/CopiarEcuacion.jsx (a partir del ast) y
//  copiar/SelectorCopiar.jsx (a partir de lo que hay en pantalla, ver domMates.js).
// ─────────────────────────────────────────────────────────────────────────────
// ─── Marcado → árbol ─────────────────────────────────────────────────────────
const cierre = (s, i) => { // posición de la llave que cierra la que hay en i
    let d = 0;
    for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}') { d--; if (d === 0) break; } }
    return i;
};
const trocear = (s) => {
    const out = [];
    let i = 0, buf = '';
    while (i < s.length) {
        const ch = s[i];
        if (ch === '⁄' && s[i + 1] === '{') {
            const j = cierre(s, i + 1), k = cierre(s, j + 1);
            if (buf) { out.push(buf); buf = ''; }
            out.push({ k: ch, n: s.slice(i + 2, j), d: s.slice(j + 2, k) });
            i = k + 1; continue;
        }
        const ind = ch === '√' && s[i + 1] === '[' ? s.slice(i).match(/^√\[([^\]]*)\]\{/) : null;
        if (ind) {
            const a = i + ind[0].length - 1, j = cierre(s, a);
            if (buf) { out.push(buf); buf = ''; }
            out.push({ k: '√', inner: s.slice(a + 1, j), indice: ind[1] });
            i = j + 1; continue;
        }
        if ((ch === '^' || ch === '_' || ch === '√') && s[i + 1] === '{') {
            let depth = 0, j = i + 1;
            for (; j < s.length; j++) { if (s[j] === '{') depth++; else if (s[j] === '}') { depth--; if (depth === 0) break; } }
            if (buf) { out.push(buf); buf = ''; }
            out.push({ k: ch, inner: s.slice(i + 2, j) });
            i = j + 1;
        } else { buf += ch; i++; }
    }
    if (buf) out.push(buf);
    return out;
};

// ─── Texto lineal ────────────────────────────────────────────────────────────
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', x: 'ˣ', n: 'ⁿ', t: 'ᵗ' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const simple = (s) => /^[\w.,²³⁴]+$/.test(s.trim());
function lineal(s) {
    return trocear(String(s)).map((p) => {
        if (typeof p === 'string') return p;
        if (p.k === '⁄') return `${numTxt(lineal(p.n).trim())}/${denTxt(lineal(p.d).trim())}`;
        const inner = lineal(p.inner).trim();
        if (p.k === '^') return [...inner].every((c) => SUP[c]) ? [...inner].map((c) => SUP[c]).join('') : `^(${inner})`;
        if (p.k === '_') return [...inner].every((c) => SUB[c]) ? [...inner].map((c) => SUB[c]).join('') : `_(${inner})`;
        const idx = p.indice ? (p.indice === '3' ? '∛' : `${[...p.indice].map((c) => SUP[c] || c).join('')}√`) : '√';
        return simple(inner) ? `${idx}${inner}` : `${idx}(${inner})`;
    }).join('');
}
// ¿Todo el texto está dentro de UN solo paréntesis? («(x + 1)(x − 2)» no)
const envuelto = (s) => {
    if (s[0] !== '(') return false;
    let d = 0;
    for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d) return i === s.length - 1; } }
    return false;
};
// Numerador: 3x no lo necesita. Denominador: solo se libran un número o una x sueltos (1/2x sería ambiguo)
const numTxt = (s) => (simple(s) || envuelto(s) ? s : `(${s})`);
const denTxt = (s) => (/^(\d+|[a-z])$/.test(s) || envuelto(s) ? s : `(${s})`);
export function textoDeAst(ast = []) {
    return ast.map((el) => {
        if (el.t === 'enunciado') return el.v;
        if (el.t === 'sistema') return el.filas.join('\n');
        if (el.t === 'frac' || el.t === 'mfrac') return `${numTxt(lineal(el.n).trim())}/${denTxt(lineal(el.d).trim())}`;
        return lineal(el.v ?? '');
    }).join('').replace(/[^\S\n]+/g, ' ').trim();
}

// ─── MathML (para Word) ──────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SUP_INV = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−' };
const FUNCIONES = ['sen', 'cos', 'tg', 'tan', 'log', 'ln', 'sin'];
// Lista de nodos MathML de un texto con marcado; los paréntesis se agrupan en <mrow>
function nodosMathML(s) {
    const pila = [[]];
    const actual = () => pila[pila.length - 1];
    const ultimoA = (f) => { const a = actual(); const prev = a.pop() || '<mrow/>'; a.push(f(prev)); };
    for (const p of trocear(String(s))) {
        if (typeof p !== 'string') {
            if (p.k === '⁄') { actual().push(`<mfrac><mrow>${nodosMathML(p.n).join('')}</mrow><mrow>${nodosMathML(p.d).join('')}</mrow></mfrac>`); continue; }
            const inner = `<mrow>${nodosMathML(p.inner).join('')}</mrow>`;
            if (p.k === '√' && p.indice) actual().push(`<mroot>${inner}<mn>${esc(p.indice)}</mn></mroot>`);
            else if (p.k === '√') actual().push(`<msqrt>${inner}</msqrt>`);
            else if (p.k === '^') ultimoA((b) => `<msup>${b}${inner}</msup>`);
            else ultimoA((b) => `<msub>${b}${inner}</msub>`);
            continue;
        }
        let i = 0;
        while (i < p.length) {
            const c = p[i];
            if (/\s/.test(c)) { i++; continue; }
            if (/[0-9]/.test(c)) {
                let j = i; while (j < p.length && /[0-9.,]/.test(p[j])) j++;
                actual().push(`<mn>${esc(p.slice(i, j))}</mn>`); i = j; continue;
            }
            if (SUP_INV[c]) {
                let j = i, e = ''; while (j < p.length && SUP_INV[p[j]]) { e += SUP_INV[p[j]]; j++; }
                ultimoA((b) => `<msup>${b}<mn>${esc(e)}</mn></msup>`); i = j; continue;
            }
            const f = FUNCIONES.find((w) => p.startsWith(w, i) && !/[a-záéíóú]/i.test(p[i + w.length] || ''));
            if (f) { actual().push(`<mi mathvariant="normal">${f}</mi>`); i += f.length; continue; }
            if (/[a-zA-Zα-ωΔπ]/.test(c)) { actual().push(`<mi>${esc(c)}</mi>`); i++; continue; }
            if (c === '(') { pila.push(['<mo>(</mo>']); i++; continue; }
            if (c === ')' && pila.length > 1) {
                const g = pila.pop(); g.push('<mo>)</mo>');
                actual().push(`<mrow>${g.join('')}</mrow>`); i++; continue;
            }
            if (c === '√') { // √2 sin llaves
                let j = i + 1; while (j < p.length && /[0-9]/.test(p[j])) j++;
                if (j > i + 1) { actual().push(`<msqrt><mn>${p.slice(i + 1, j)}</mn></msqrt>`); i = j; continue; }
            }
            if (c === '/') { // x/2, 1/3 escritos en línea
                const m = p.slice(i + 1).match(/^\s*(\d+)/);
                if (m && actual().length) { ultimoA((b) => `<mfrac>${b}<mn>${m[1]}</mn></mfrac>`); i += 1 + m[0].length; continue; }
            }
            actual().push(`<mo>${esc(c === '-' ? '−' : c)}</mo>`); i++;
        }
    }
    while (pila.length > 1) { const g = pila.pop(); actual().push(...g); }
    return pila[0];
}
export function mathMLDeAst(ast = []) {
    const cuerpo = ast.filter((el) => el.t !== 'enunciado').map((el) => {
        if (el.t === 'frac' || el.t === 'mfrac') return `<mfrac><mrow>${nodosMathML(el.n).join('')}</mrow><mrow>${nodosMathML(el.d).join('')}</mrow></mfrac>`;
        if (el.t === 'sistema') return `<mrow><mo>{</mo><mtable columnalign="left">${el.filas.map((f) => `<mtr><mtd><mrow>${nodosMathML(f).join('')}</mrow></mtd></mtr>`).join('')}</mtable></mrow>`;
        return nodosMathML(el.v ?? '').join('');
    }).join('');
    return `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${cuerpo}</mrow></math>`;
}

// ─── Imagen ──────────────────────────────────────────────────────────────────
const ESCALA = 2;
// Quita el blanco sobrante alrededor
function recortar(canvas, margen = 8) {
    const { width: W, height: H } = canvas;
    const d = canvas.getContext('2d').getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return canvas;
    x0 = Math.max(0, x0 - margen); y0 = Math.max(0, y0 - margen);
    x1 = Math.min(W - 1, x1 + margen); y1 = Math.min(H - 1, y1 + margen);
    const c = document.createElement('canvas');
    c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(canvas, -x0, -y0);
    return c;
}
// Añade al PNG su resolución (bloque pHYs tras IHDR) para que no se pegue al doble de tamaño
export function insertarPHYs(png, ppp) {
    const ppm = Math.round(ppp / 0.0254);
    const b = new Uint8Array(21), v = new DataView(b.buffer);
    v.setUint32(0, 9);
    b.set([0x70, 0x48, 0x59, 0x73], 4);
    v.setUint32(8, ppm); v.setUint32(12, ppm); b[16] = 1;
    let crc = 0xffffffff;
    for (let i = 4; i < 17; i++) { crc ^= b[i]; for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1; }
    v.setUint32(17, (crc ^ 0xffffffff) >>> 0);
    const out = new Uint8Array(png.length + 21);
    out.set(png.subarray(0, 33)); out.set(b, 33); out.set(png.subarray(33), 54);
    return out;
}
const conResolucion = async (blob, ppp) => new Blob([insertarPHYs(new Uint8Array(await blob.arrayBuffer()), ppp)], { type: 'image/png' });

// Color de fondo real que se ve detrás de un nodo
const fondoDe = (n) => {
    for (let e = n; e; e = e.parentElement) {
        const c = getComputedStyle(e).backgroundColor;
        if (c && !/^rgba\(.*, 0\)$|transparent/.test(c)) return c.replace(/rgba\((.*), [\d.]+\)/, 'rgb($1)');
    }
    return '#ffffff';
};
const aPng = async (cv) => conResolucion(await new Promise((res, rej) => cv.toBlob((x) => (x ? res(x) : rej(new Error('sin imagen'))), 'image/png')), 96 * ESCALA);
// <svg> o <canvas> sueltos: se dibujan directamente (html2canvas no admite un SVG como raíz)
async function pngDeFigura(nodo) {
    const r = nodo.getBoundingClientRect();
    const cv = document.createElement('canvas');
    cv.width = Math.round(r.width * ESCALA); cv.height = Math.round(r.height * ESCALA);
    const x = cv.getContext('2d');
    const pinta = (img) => { x.fillStyle = fondoDe(nodo); x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height); };
    if (nodo.tagName === 'CANVAS') {
        // dentro de un fotograma: un lienzo WebGL se vacía después de pintarse
        await new Promise((res) => requestAnimationFrame(() => { pinta(nodo); res(); }));
        return aPng(cv);
    }
    const c = nodo.cloneNode(true), cs = getComputedStyle(nodo);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('width', r.width); c.setAttribute('height', r.height);
    Object.assign(c.style, { color: cs.color, fontFamily: cs.fontFamily, fontSize: cs.fontSize, width: `${r.width}px`, height: `${r.height}px`, transform: 'none' });
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('svg')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
    pinta(img);
    return aPng(cv);
}
// color: true → tal como se ve (figuras, gráficas); false → negro sobre blanco
export async function pngDeNodo(nodo, { color = false } = {}) {
    if (/^(svg|canvas)$/i.test(nodo.tagName)) return pngDeFigura(nodo);
    if (color) {
        const h2c = (await import('html2canvas')).default;
        const cv = await h2c(nodo, { scale: ESCALA, backgroundColor: fondoDe(nodo), logging: false, useCORS: true });
        const b = await new Promise((res, rej) => cv.toBlob((x) => (x ? res(x) : rej(new Error('sin imagen'))), 'image/png'));
        return conResolucion(b, 96 * ESCALA);
    }
    const html2canvas = (await import('html2canvas')).default;
    const canvas = await html2canvas(nodo, {
        scale: ESCALA, backgroundColor: '#ffffff', logging: false, useCORS: true,
        onclone: (_doc, el) => {
            // barras de fracción hechas con un elemento fino y sin texto: se quedan, en negro
            const barras = [...el.querySelectorAll('div, span')].filter((x) => !x.textContent.trim() && !x.children.length && x.offsetHeight > 0 && x.offsetHeight <= 5 && x.offsetWidth > 8);
            [el, ...el.querySelectorAll('*:not(svg):not(svg *)')].forEach((x) => {
                x.style.color = '#000000';
                x.style.textShadow = 'none';
                x.style.background = barras.includes(x) ? '#000000' : 'transparent';
                x.style.boxShadow = 'none';
            });
            // el símbolo de raíz es un SVG con currentColor: en negro y algo más grueso
            el.querySelectorAll('svg path').forEach((x) => { x.style.setProperty('stroke', '#000000', 'important'); x.style.setProperty('stroke-width', '2px', 'important'); });
            // sin el marco de la tarjeta (las barras de fracción y de raíz son bordes de <span>: no se tocan)
            [el, ...el.querySelectorAll('div')].forEach((x) => { x.style.border = 'none'; });
        },
    });
    const blob = await new Promise((res, rej) => recortar(canvas).toBlob((b) => (b ? res(b) : rej(new Error('sin imagen'))), 'image/png'));
    return conResolucion(blob, 96 * ESCALA);
}

// ─── A partir de un marcado (posiblemente de varias líneas) ──────────────────
export const textoDeMarcado = (m) => m.split('\n').map((l) => lineal(l).replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
export const mathMLDeMarcado = (m) => {
    const ls = m.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => `<mrow>${nodosMathML(l).join('')}</mrow>`);
    const c = ls.length === 1 ? ls[0] : `<mtable columnalign="left">${ls.map((l) => `<mtr><mtd>${l}</mtd></mtr>`).join('')}</mtable>`;
    return `<math xmlns="http://www.w3.org/1998/Math/MathML">${c}</math>`;
};
// ¿Es una expresión matemática (y no una frase)? Solo entonces se ofrece «Para Word»
export const esExpresion = (m) => {
    const t = m.replace(/[⁄√^_]\{|[{}]/g, ' ');
    const palabras = (t.match(/[a-záéíóúüñ]{2,}/gi) || []).filter((w) => !/^(sen|cos|tg|tan|log|ln|sin|xy|xyz|ab|abc|ac|bc)$/i.test(w) && !/^x+$|^[a-z]{2}$/i.test(w));
    return palabras.length === 0 && !/\p{Extended_Pictographic}/u.test(t) && /[0-9a-z]/i.test(t) && /[⁄√^=+\-−×·÷:/<>≤≥²³⁴⁵⁶⁷⁸⁹()]/.test(m);
};
