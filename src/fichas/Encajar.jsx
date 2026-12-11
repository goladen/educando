// Encaja su contenido en el ancho disponible: si algo no cabe (una ecuación
// larga, unos pasos que no se pueden partir…) lo reduce con transform: scale
// lo justo para que se vea ENTERO, sin cortarse ni sacar barra de scroll.
// Si cabe, no toca nada. Lo usan las fichas imprimibles (hoja del PDF, modo
// pizarra del monitor) y la ficha mezclada del centro de PDF.
// html2canvas respeta el transform, así que también vale para el PDF.
import { useLayoutEffect, useRef } from 'react';

export default function Encajar({ children, min = 0.35, style }) {
    const caja = useRef(null);
    const dentro = useRef(null);

    useLayoutEffect(() => {
        const c = caja.current, d = dentro.current;
        if (!c || !d) return undefined;
        const medir = () => {
            // Se mide con el tamaño natural (sin escalar)
            d.style.transform = ''; d.style.width = ''; c.style.height = ''; c.style.overflow = '';
            const disp = c.clientWidth, nat = d.scrollWidth;
            if (!disp || nat <= disp + 1) return;
            const e = Math.max(min, disp / nat);
            // Ancho real = el que necesita: el texto que sí se puede partir se reparte en ese ancho
            d.style.width = `${nat}px`;
            d.style.transform = `scale(${e})`;
            c.style.height = `${Math.ceil(d.offsetHeight * e)}px`;
            c.style.overflow = 'hidden';
        };
        medir();
        let raf = 0;
        const ro = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(medir); })
            : null;
        ro?.observe(c);
        // Imágenes o fuentes que cargan después cambian el tamaño
        const imgs = [...d.querySelectorAll('img')];
        imgs.forEach((i) => i.addEventListener('load', medir));
        document.fonts?.ready?.then(medir).catch(() => {});
        return () => { ro?.disconnect(); cancelAnimationFrame(raf); imgs.forEach((i) => i.removeEventListener('load', medir)); };
    });

    return (
        <div ref={caja} style={{ width: '100%', minWidth: 0, ...style }}>
            <div ref={dentro} style={{ transformOrigin: 'top left' }}>{children}</div>
        </div>
    );
}
