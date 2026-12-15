// Botones flotantes que se encogen solos tras unos segundos (p. ej. «Entrar» de la
// portada o «Salir modo alumno») para no tapar la página. Al pasar el ratón o
// enfocar con teclado se vuelven a desplegar.
import { useEffect, useState } from 'react';

export default function useBotonPlegado(ms = 4000) {
    const [plegadoTiempo, setPlegadoTiempo] = useState(false);
    const [encima, setEncima] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setPlegadoTiempo(true), ms);
        return () => clearTimeout(t);
    }, [ms]);

    const plegado = plegadoTiempo && !encima;
    const eventos = {
        onMouseEnter: () => setEncima(true),
        onMouseLeave: () => setEncima(false),
        onFocus: () => setEncima(true),
        onBlur: () => setEncima(false),
    };
    return [plegado, eventos];
}

// Estilo del texto que se oculta al plegar (transición suave de anchura).
export const estiloTextoPlegable = (plegado) => ({
    display: 'inline-block',
    maxWidth: plegado ? 0 : 220,
    opacity: plegado ? 0 : 1,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    transition: 'max-width .35s ease, opacity .25s ease',
});
