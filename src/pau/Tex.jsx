import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

// Texto con fórmulas KaTeX: $…$ en línea y $$…$$ en bloque (centrado y con
// desplazamiento horizontal si no cabe en el móvil). Los saltos de línea del
// texto se respetan. Lo usan todas las vistas de la PAU y su PDF (html2canvas
// captura bien el HTML de KaTeX).
const trozos = (txt) => {
    const out = []; const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let last = 0, m;
    while ((m = re.exec(txt)) !== null) {
        if (m.index > last) out.push({ t: 'txt', v: txt.slice(last, m.index) });
        out.push(m[1] != null ? { t: 'bloque', v: m[1] } : { t: 'linea', v: m[2] });
        last = m.index + m[0].length;
    }
    if (last < txt.length) out.push({ t: 'txt', v: txt.slice(last) });
    return out;
};
const render = (v, bloque) => { try { return katex.renderToString(v, { throwOnError: false, displayMode: bloque, strict: false }); } catch { return v; } };

export default function Tex({ children, style, as = 'div' }) {
    const txt = String(children ?? '');
    const partes = useMemo(() => trozos(txt), [txt]);
    const Tag = as;
    return (
        <Tag style={{ lineHeight: 1.6, ...style }}>
            {partes.map((p, i) => {
                if (p.t === 'txt') return <span key={i} style={{ whiteSpace: 'pre-line' }}>{p.v}</span>;
                if (p.t === 'bloque') return <span key={i} style={{ display: 'block', overflowX: 'auto', overflowY: 'hidden', margin: '6px 0', textAlign: 'center' }} dangerouslySetInnerHTML={{ __html: render(p.v, true) }} />;
                return <span key={i} dangerouslySetInnerHTML={{ __html: render(p.v, false) }} />;
            })}
        </Tag>
    );
}
