// Botón 📋 común de Math World (junto a la 🧮): se pulsa, se toca en la pantalla la
// expresión, el enunciado o la figura, y se copia para Word, como imagen o como texto.
// Se monta una vez en main.jsx y mira la URL, igual que CalculadoraGlobal. El selector
// va con lazy. Si la app ya tiene su propio «📋 Copiar» (data-copiar-zona), se oculta.
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { zonaDe, rutaActual } from '../calculadora/CalculadoraGlobal';

const SelectorCopiar = lazy(() => import('./SelectorCopiar'));
const OTRAS = /^(calculadora(\/.*)?|matesmandos|invasores|bingo)$/;

export default function CopiarGlobal() {
    const [visible, setVisible] = useState(false);
    const [activo, setActivo] = useState(false);
    useEffect(() => {
        const mirar = () => {
            const r = rutaActual().replace(/^alumno\//, '');
            setVisible((zonaDe(r) === 'mates' || OTRAS.test(r)) && !document.querySelector('[data-copiar-zona]'));
        };
        mirar();
        const t = setInterval(mirar, 800);
        window.addEventListener('popstate', mirar);
        return () => { clearInterval(t); window.removeEventListener('popstate', mirar); };
    }, []);
    useEffect(() => { if (!visible) setActivo(false); }, [visible]);
    if (!visible) return null;
    return (
        <>
            <button data-copiador="" onClick={() => setActivo((a) => !a)}
                title="Copiar para Word, como imagen o como texto" aria-label="Copiar"
                style={{
                    position: 'fixed', left: 68, bottom: 14, zIndex: 100000, width: 46, height: 46, borderRadius: '50%',
                    border: '2px solid #fff', background: activo ? '#1d4ed8' : '#2563eb', color: '#fff', fontSize: 20,
                    cursor: 'pointer', boxShadow: '0 4px 14px #0004', opacity: 0.88,
                }}>📋</button>
            {activo && <Suspense fallback={null}><SelectorCopiar onCerrar={() => setActivo(false)} /></Suspense>}
        </>
    );
}
