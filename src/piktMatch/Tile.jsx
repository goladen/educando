import { memo } from 'react';

// Parte el texto en líneas de ~10 caracteres (las operaciones cortas no se parten).
function partir(texto) {
    const t = String(texto ?? '');
    if (t.length <= 10 || !t.includes(' ')) return [t];
    const lineas = [];
    t.split(' ').forEach(p => {
        const ult = lineas[lineas.length - 1];
        if (ult && (ult + ' ' + p).length <= 11) lineas[lineas.length - 1] = ult + ' ' + p;
        else lineas.push(p);
    });
    return lineas.slice(0, 3);
}

// Tamaño de letra para que el texto quepa sin cortarse en una ficha de s px.
function letra(lineas, s, conIcono) {
    const largo = Math.max(...lineas.map(l => l.length), 1);
    const ancho = s * (conIcono ? 0.74 : 0.8);
    return Math.max(8, Math.min(s * 0.32, ancho / (largo * 0.58), (s * 0.7) / (lineas.length * 1.12)));
}

function Tile({ ficha, x, y, s, acento, icono, seleccionada, rebote, pista, saliendo, delay }) {
    const nucleo = ficha.especial === 'nucleo';
    const lineas = nucleo ? ['π'] : partir(ficha.texto);
    const fs = nucleo ? s * 0.46 : letra(lineas, s, !!icono);
    const clases = ['pm-ficha'];
    if (ficha.desde != null && !saliendo) clases.push('nueva');
    if (seleccionada) clases.push('sel');
    if (rebote) clases.push('rebote');
    if (pista) clases.push('pista');
    if (saliendo) clases.push('sale');
    return (
        <div
            className={clases.join(' ')}
            style={{
                width: s, height: s,
                transform: `translate(${x}px, ${y}px)`,
                '--x': `${x}px`,
                '--y0': `${(ficha.desde ?? 0) * s}px`,
                '--d': `${delay || 0}ms`,
                '--ac': acento,
                '--mini': `${Math.max(9, s * 0.18)}px`,
            }}
        >
            <div className={`pm-cap${ficha.especial ? ` esp-${ficha.especial}` : ''}`} style={{ fontSize: fs }}>
                {icono && !nucleo && <span className="pm-mini">{icono}</span>}
                {lineas.map((l, i) => <span key={i} className="pm-lin">{l}</span>)}
                {(ficha.especial === 'fila' || ficha.especial === 'col') && <span className="pm-flecha">{ficha.especial === 'fila' ? '⇆' : '⇅'}</span>}
            </div>
        </div>
    );
}

export default memo(Tile);
