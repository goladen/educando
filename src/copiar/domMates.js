// Lee las matemáticas que hay DIBUJADAS en pantalla → marcado de nucleoCopiar.js.
// Reconoce <sup>/<sub>, raíces de MathRender (data-raiz) y fracciones por su forma:
// columna de 2 cajas con raya entre ellas (borde o barrita), se haya hecho como se haya hecho.

const FUERA = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
const oculto = (cs) => cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0;
const esBarra = (e) => !e.textContent.trim() && !e.querySelector('input, svg, img, canvas') && e.offsetHeight > 0 && e.offsetHeight <= 5 && e.offsetWidth > 6;
const px = (v) => parseFloat(v) || 0;

// [numerador, denominador] si el elemento es una fracción vertical
function partesFraccion(el) {
    const hijos = [...el.children].filter((h) => !oculto(getComputedStyle(h)));
    if (hijos.length < 2 || hijos.length > 3 || el.offsetHeight > 220) return null;
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return null;
    const a = hijos[0], b = hijos[hijos.length - 1];
    let raya = false;
    if (hijos.length === 3) { if (!esBarra(hijos[1])) return null; raya = true; }
    else {
        const ca = getComputedStyle(a), cb = getComputedStyle(b);
        raya = (px(ca.borderBottomWidth) > 0) !== (px(cb.borderTopWidth) > 0) && !px(ca.borderLeftWidth) && !px(cb.borderLeftWidth);
    }
    if (!raya) return null;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    if (rb.top < ra.bottom - 4 || Math.abs((ra.left + ra.right) - (rb.left + rb.right)) > 12) return null; // una encima de otra y centradas
    const txt = (e) => e.textContent.trim() || e.matches('input') || e.querySelector('input');
    if (!txt(a) || !txt(b) || a.textContent.length > 40 || b.textContent.length > 40) return null;
    return [a, b];
}

const limpia = (s) => s.replace(/[{}]/g, (c) => (c === '{' ? '(' : ')')).replace(/​/g, '');

export function marcadoDe(nodo) {
    if (nodo.nodeType === 3) return limpia(nodo.textContent).replace(/\s+/g, ' ');
    if (nodo.nodeType !== 1 || FUERA.has(nodo.tagName)) return '';
    // KaTeX: guarda el original en MathML; basta con su parte accesible
    if (nodo.classList?.contains('katex-html') || nodo.hasAttribute('data-copiador')) return '';
    const cs = getComputedStyle(nodo);
    if (oculto(cs) && !nodo.closest('.katex-mathml')) return '';
    const tag = nodo.tagName.toUpperCase();
    if (tag === 'SVG' || tag === 'CANVAS' || tag === 'IMG' || tag === 'ANNOTATION') return '';
    if (tag === 'BR') return '\n';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return /^(checkbox|radio|range|button|submit)$/.test(nodo.type) ? '' : (limpia(nodo.value) || '___');
    if (tag === 'SELECT') return limpia(nodo.selectedOptions[0]?.textContent || '');
    const dentro = () => [...nodo.childNodes].map(marcadoDe).join('');
    if (tag === 'MFRAC') return `⁄{${marcadoDe(nodo.children[0])}}{${marcadoDe(nodo.children[1])}}`;
    if (tag === 'MSUP') return `${marcadoDe(nodo.children[0])}^{${marcadoDe(nodo.children[1])}}`;
    if (tag === 'MSUB') return `${marcadoDe(nodo.children[0])}_{${marcadoDe(nodo.children[1])}}`;
    if (tag === 'MSQRT') return `√{${dentro()}}`;
    if (tag === 'SUP') { const t = dentro().trim(); return t ? `^{${t}}` : ''; }
    if (tag === 'SUB') { const t = dentro().trim(); return t ? `_{${t}}` : ''; }
    if (nodo.hasAttribute('data-raiz')) {
        const h = [...nodo.children], ind = h.length === 3 ? h[0].textContent.trim() : '';
        return `√${ind ? `[${ind}]` : ''}{${marcadoDe(h[h.length - 1]).trim()}}`;
    }
    const f = partesFraccion(nodo);
    if (f) return ` ⁄{${marcadoDe(f[0]).trim()}}{${marcadoDe(f[1]).trim()}} `;
    if (/^(block|table|table-row|list-item)$/.test(cs.display)) return `\n${dentro()}\n`;
    if (/(flex|grid)$/.test(cs.display)) {
        const enFila = /flex$/.test(cs.display) && !/column/.test(cs.flexDirection);
        const trozos = [...nodo.childNodes].map((n) => marcadoDe(n).replace(/^\n+|\n+$/g, '')).filter((t) => t.trim());
        const junto = trozos.join(enFila ? ' ' : '\n');
        // inline-flex (p. ej. «−» + fracción): va dentro de la línea
        return cs.display.startsWith('inline') && enFila ? junto : `\n${junto}\n`;
    }
    return dentro();
}

// ¿Lleva algo que solo se puede copiar como imagen (figura, gráfica, foto)?
export const tieneFigura = (el) => [el, ...el.querySelectorAll('svg, canvas, img')].some((x) => {
    if (!/^(svg|canvas|img)$/i.test(x.tagName) || x.closest('[data-raiz]')) return false;
    const r = x.getBoundingClientRect();
    return r.width > 40 && r.height > 40;
});

// Elemento razonable bajo el dedo: sube desde el trocito tocado hasta su bloque
export function bloqueDe(el) {
    let e = el.closest('svg') || el;
    while (e.parentElement && e.parentElement !== document.body && e.tagName !== 'BUTTON') {
        const padre = e.parentElement, cp = getComputedStyle(padre);
        const enLinea = /^inline/.test(getComputedStyle(e).display) || /^(SUP|SUB|B|I|STRONG|EM)$/.test(e.tagName);
        const sueltoEnFila = cp.display.endsWith('flex') && !/column/.test(cp.flexDirection) && !e.matches('input, canvas, img, svg')
            && padre.getBoundingClientRect().height < 260 && e.textContent.trim().length < 40 && !padre.querySelector('button');
        if (!(enLinea || sueltoEnFila || partesFraccion(padre) || partesFraccion(e) || e.closest('[data-raiz]'))) break;
        if (/^svg$/i.test(e.tagName) && e.getBoundingClientRect().width > 40) break;
        e = padre;
    }
    return e;
}
