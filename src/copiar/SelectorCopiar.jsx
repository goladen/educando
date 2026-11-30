// Modo «toca lo que quieres copiar»: resalta el bloque bajo el puntero, al tocarlo lo
// elige y muestra el menú (Para Word / Como imagen / Como texto, y más grande / más pequeño).
// Mientras está activo, los toques NO llegan al juego (se paran en captura); el
// desplazamiento con rueda o dedo sigue funcionando.
import React, { useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { textoDeMarcado, mathMLDeMarcado, esExpresion, pngDeNodo } from './nucleoCopiar';
import { marcadoDe, tieneFigura, bloqueDe } from './domMates';

const EVENTOS = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'dblclick', 'contextmenu'];
const nuestro = (e) => !!e.target?.closest?.('[data-copiador]');

export default function SelectorCopiar({ onCerrar }) {
    const [encima, setEncima] = useState(null);
    const [camino, setCamino] = useState([]); // [elegido más pequeño, …, actual]
    const [aviso, setAviso] = useState('');
    const [, repintar] = useReducer((n) => n + 1, 0);
    const cerrar = useRef(onCerrar); cerrar.current = onCerrar;
    const elegido = camino[camino.length - 1] || null;

    useEffect(() => {
        const parar = (e) => { if (!nuestro(e)) e.stopImmediatePropagation(); };
        const mover = (e) => { if (!nuestro(e)) setEncima(e.target?.nodeType === 1 ? bloqueDe(e.target) : null); else setEncima(null); };
        const clic = (e) => {
            if (nuestro(e)) return;
            e.preventDefault(); e.stopImmediatePropagation();
            if (e.target?.nodeType === 1) { setCamino([bloqueDe(e.target)]); setEncima(null); }
        };
        const tecla = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); cerrar.current(); } };
        // en window y captura: antes que los manejadores de React y de cada juego
        EVENTOS.forEach((t) => window.addEventListener(t, parar, true));
        window.addEventListener('pointermove', mover, true);
        window.addEventListener('click', clic, true);
        window.addEventListener('keydown', tecla, true);
        window.addEventListener('scroll', repintar, true);
        window.addEventListener('resize', repintar);
        return () => {
            EVENTOS.forEach((t) => window.removeEventListener(t, parar, true));
            window.removeEventListener('pointermove', mover, true);
            window.removeEventListener('click', clic, true);
            window.removeEventListener('keydown', tecla, true);
            window.removeEventListener('scroll', repintar, true);
            window.removeEventListener('resize', repintar);
        };
    }, []);

    const vivo = elegido && elegido.isConnected ? elegido : null;
    const marca = vivo || (encima?.isConnected ? encima : null);
    const r = marca?.getBoundingClientRect();
    const marcado = vivo ? marcadoDe(vivo) : '';
    const texto = vivo ? textoDeMarcado(marcado) : '';
    const padre = vivo?.parentElement;
    const puedeMas = padre && padre !== document.body && padre.id !== 'root';

    const avisar = (t, fin = true) => { setAviso(t); setTimeout(() => (fin ? cerrar.current() : setAviso('')), 1600); };
    const copiar = async (t, msg) => {
        try { await navigator.clipboard.writeText(t); avisar(msg); } catch { avisar('No se pudo copiar', false); }
    };
    const copiarImagen = async () => {
        const op = { color: tieneFigura(vivo) };
        try {
            if (!window.ClipboardItem || !navigator.clipboard?.write) throw new Error('sin portapapeles de imágenes');
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': pngDeNodo(vivo, op) })]);
            avisar('✅ Imagen copiada: pégala con Ctrl+V');
        } catch {
            try {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(await pngDeNodo(vivo, op)); a.download = 'pikt.png'; a.click();
                avisar('⬇️ Tu navegador no deja copiar imágenes: se ha descargado');
            } catch { avisar('No se pudo copiar', false); }
        }
    };

    const opcion = { display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, color: '#2c3e50', borderRadius: 8 };
    const nota = { fontSize: 12, color: '#7f8c8d' };
    const chico = { flex: 1, padding: '6px 8px', border: '1px solid #cbd5e1', background: '#f8fafc', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#334155' };
    const base = { position: 'fixed', zIndex: 2147483000, fontFamily: 'system-ui, sans-serif' };
    const ALTO = 270;
    const menuPos = vivo && {
        left: Math.max(8, Math.min(window.innerWidth - 278, r.left)),
        top: r.bottom + 8 + ALTO < window.innerHeight ? r.bottom + 8 : Math.max(56, Math.min(r.top - ALTO - 8, window.innerHeight - ALTO - 8)),
    };
    return createPortal(
        <div data-copiador="">
            {r && <div style={{ ...base, left: r.left - 3, top: r.top - 3, width: r.width + 6, height: r.height + 6, border: `3px ${vivo ? 'solid' : 'dashed'} #2563eb`, background: 'rgba(37,99,235,0.08)', borderRadius: 8, pointerEvents: 'none', boxSizing: 'border-box' }} />}
            <div style={{ ...base, top: 10, left: '50%', transform: 'translateX(-50%)', background: '#1e3a8a', color: 'white', borderRadius: 30, padding: '8px 10px 8px 16px', display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, fontWeight: 700, boxShadow: '0 6px 20px #0005', maxWidth: '94vw' }}>
                {aviso || '📋 Toca lo que quieres copiar'}
                <button onClick={() => cerrar.current()} style={{ border: 'none', borderRadius: 20, padding: '4px 10px', background: '#ffffff30', color: 'white', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
            {vivo && !aviso && (
                <div style={{ ...base, ...menuPos, width: 270, boxSizing: 'border-box', background: 'white', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.28)', padding: 6 }}>
                    {esExpresion(marcado) && (
                        <button style={opcion} onClick={() => copiar(mathMLDeMarcado(marcado), '✅ Copiada: pégala en Word con Ctrl+V')}>
                            ∑ <b>Para Word</b><div style={nota}>Ecuación editable (solo en Word)</div>
                        </button>
                    )}
                    <button style={opcion} onClick={copiarImagen}>🖼️ <b>Como imagen</b><div style={nota}>Google Docs, presentaciones… tal como se ve</div></button>
                    {texto && (
                        <button style={opcion} onClick={() => copiar(texto, '✅ Texto copiado')}>
                            📝 <b>Como texto</b><div style={{ ...nota, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{texto.replace(/\n/g, ' · ')}</div>
                        </button>
                    )}
                    <div style={{ display: 'flex', gap: 6, padding: '6px 4px 2px' }}>
                        <button style={{ ...chico, opacity: puedeMas ? 1 : 0.4 }} disabled={!puedeMas} onClick={() => {
                            // sube hasta un bloque que de verdad sea mayor
                            let p = padre;
                            const t = (x) => { const q = x.getBoundingClientRect(); return q.width * q.height; };
                            while (p.parentElement && p.parentElement !== document.body && p.parentElement.id !== 'root' && t(p) <= t(vivo) * 1.03) p = p.parentElement;
                            setCamino((c) => [...c, p]);
                        }}>➕ Coger más</button>
                        <button style={{ ...chico, opacity: camino.length > 1 ? 1 : 0.4 }} disabled={camino.length < 2} onClick={() => setCamino((c) => c.slice(0, -1))}>➖ Coger menos</button>
                    </div>
                </div>
            )}
        </div>, document.body);
}
