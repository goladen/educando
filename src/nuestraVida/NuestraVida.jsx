// «El juego de nuestras vidas» — solo por enlace, fuera de la portada de Pikt.
//   /nuestravida        → panel del creador (con Google), partida y PDF
//   /nuestravida/<id>   → ficha que rellena cada amigo (sin sesión)
// Las dos partes van en chunks separados: el amigo no descarga el tablero.
import { useEffect, lazy, Suspense } from 'react';
import { ID_VALIDO } from './datos';

const PanelCreador = lazy(() => import('./PanelCreador.jsx'));
const FormularioAmigo = lazy(() => import('./FormularioAmigo.jsx'));

export default function NuestraVida() {
    const partes = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/');
    const juegoId = partes[1] || '';

    useEffect(() => {
        // Que no lo indexen los buscadores: es privado de cada grupo.
        const meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex, nofollow';
        document.head.appendChild(meta);
        const tituloAntes = document.title;
        document.title = 'El juego de nuestras vidas';
        return () => { meta.remove(); document.title = tituloAntes; };
    }, []);

    return (
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fbefe1' }} />}>
            {juegoId && ID_VALIDO.test(juegoId) ? <FormularioAmigo juegoId={juegoId} /> : <PanelCreador />}
        </Suspense>
    );
}
