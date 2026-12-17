// Casilla «🏫 Cabecera del centro» + botón «Editar» para las pantallas que generan PDF.
// La casilla la pone o la quita sin abrir el editor; si aún no hay cabecera, abre el editor.
// Solo aparece con la sesión iniciada; el editor va por portal (para que el clic no
// llegue a las tarjetas o modales de debajo).
import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { auth } from '../firebase';
import { sincronizarCabecera, useCabeceraGuardada, tieneContenido, guardarCabecera, guardarCabeceraLocal } from './cabeceraPdf';

const EditorCabecera = lazy(() => import('./EditorCabecera'));

export default function BotonCabecera({ estilo, compacto = false }) {
    const [user, setUser] = useState(() => auth.currentUser);
    const [abierto, setAbierto] = useState(false);
    const cfg = useCabeceraGuardada();
    const lista = tieneContenido(cfg);
    const activa = lista && !!cfg.activa;

    useEffect(() => auth.onAuthStateChanged(setUser), []);
    // Trae la cabecera de la cuenta (otro dispositivo) o la versión nueva de la comunidad
    useEffect(() => { if (user) sincronizarCabecera().catch(() => {}); }, [user]);

    if (!user) return null;

    const alternar = (e) => {
        e.stopPropagation();
        if (!lista) { setAbierto(true); return; }
        const nuevo = { ...cfg, activa: !activa };
        guardarCabeceraLocal({ ...nuevo, uid: user.uid });          // al momento
        guardarCabecera(nuevo).catch((err) => console.warn('[cabeceraPdf]', err)); // y en la cuenta
    };

    const tam = compacto ? '0.76rem' : '0.82rem';
    return (
        <span onClick={(e) => e.stopPropagation()} style={{ display: 'inline-flex', alignItems: 'stretch', borderRadius: 10, border: `2px solid ${activa ? '#1e3a8a' : '#cbd5e1'}`, background: activa ? '#eff6ff' : 'white', overflow: 'hidden', fontFamily: 'inherit', ...estilo }}>
            <label title="Sello del centro, nombre, curso, fecha y tipo de examen en la cabecera del PDF"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: compacto ? '5px 9px' : '7px 12px', cursor: 'pointer', fontWeight: 800, fontSize: tam, color: activa ? '#1e3a8a' : '#475569' }}>
                <input type="checkbox" checked={activa} onChange={() => {}} onClick={alternar} style={{ width: 16, height: 16, margin: 0, cursor: 'pointer' }} />
                🏫 Cabecera del centro{activa && cfg.campos?.tipo && cfg.tipoExamen ? `: ${cfg.tipoExamen}` : ''}
            </label>
            <button type="button" onClick={(e) => { e.stopPropagation(); setAbierto(true); }} title="Editar la cabecera del centro"
                style={{ border: 'none', borderLeft: `1px solid ${activa ? '#bfdbfe' : '#e2e8f0'}`, background: 'transparent', cursor: 'pointer', padding: compacto ? '0 9px' : '0 12px', fontWeight: 800, fontSize: tam, color: '#1e3a8a', fontFamily: 'inherit' }}>
                ✏️ {lista ? 'Editar' : 'Crear'}
            </button>
            {abierto && createPortal(
                <div onClick={(e) => e.stopPropagation()}>
                    <Suspense fallback={null}><EditorCabecera onClose={() => setAbierto(false)} /></Suspense>
                </div>,
                document.body,
            )}
        </span>
    );
}
