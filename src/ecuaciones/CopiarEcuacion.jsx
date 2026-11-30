// ─────────────────────────────────────────────────────────────────────────────
//  «📋 Copiar» la ecuación o el problema que se está viendo, para pegarlo en
//  Word, Google Docs…:
//    🖼️ imagen PNG (vale en todas partes; captura del nodo con html2canvas)
//    ∑  ecuación editable para Word (MathML como texto: Word la convierte al pegar)
//    📝 texto (fracciones en línea, superíndices Unicode)
//  Entrada: el ast de la pregunta ({t:'text'|'m', v}, {t:'frac'|'mfrac', n, d},
//  {t:'enunciado', v}) con el marcado ^{…} _{…} √{…}.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { textoDeAst, mathMLDeAst, pngDeNodo } from '../copiar/nucleoCopiar';

// ─── Botón ───────────────────────────────────────────────────────────────────
// Se pone dentro de un [data-copiar-zona]; la imagen sale de su [data-copiable].
// soloTexto: sin MathML (p. ej. sistemas con emojis).
export default function CopiarEcuacion({ ast, oscuro = false, compacto = false, soloTexto = false }) {
    const [abierto, setAbierto] = useState(false);
    const [aviso, setAviso] = useState('');
    const caja = useRef(null), menu = useRef(null);
    const [pos, setPos] = useState(null);
    const esProblema = (ast || []).some((el) => el.t === 'enunciado');
    // menú y aviso en un portal: las tarjetas del juego recortan lo que sobresale
    const situar = () => {
        const r = caja.current.getBoundingClientRect();
        setPos({ left: Math.max(8, Math.min(window.innerWidth - 268, r.right - 260)), top: Math.max(8, Math.min(window.innerHeight - 250, r.bottom + 4)) });
    };
    useEffect(() => {
        if (!abierto) return undefined;
        const fuera = (e) => { if (!caja.current?.contains(e.target) && !menu.current?.contains(e.target)) setAbierto(false); };
        const cerrar = () => setAbierto(false);
        document.addEventListener('pointerdown', fuera);
        window.addEventListener('scroll', cerrar, true);
        return () => { document.removeEventListener('pointerdown', fuera); window.removeEventListener('scroll', cerrar, true); };
    }, [abierto]);
    const avisar = (t) => { setAviso(t); setTimeout(() => setAviso(''), 2200); };

    const copiarImagen = async () => {
        setAbierto(false);
        const nodo = caja.current?.closest('[data-copiar-zona]')?.querySelector('[data-copiable]');
        if (!nodo) return avisar('No se pudo copiar');
        try {
            if (!window.ClipboardItem || !navigator.clipboard?.write) throw new Error('sin portapapeles de imágenes');
            // la promesa va dentro del ClipboardItem (Safari exige crearlo en el mismo clic)
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': pngDeNodo(nodo) })]);
            avisar('✅ Imagen copiada: pégala con Ctrl+V');
        } catch {
            // Plan B: descargar la imagen
            try {
                const blob = await pngDeNodo(nodo);
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = 'ecuacion.png'; a.click();
                avisar('⬇️ Tu navegador no deja copiar imágenes: se ha descargado');
            } catch { avisar('No se pudo copiar'); }
        }
    };
    const copiarTexto = async (texto, msg) => {
        setAbierto(false);
        try { await navigator.clipboard.writeText(texto); avisar(msg); } catch { avisar('No se pudo copiar'); }
    };

    const bg = oscuro ? 'rgba(255,255,255,0.12)' : '#f0f3f6', tx = oscuro ? 'white' : '#34495e';
    const opcion = { display: 'block', width: '100%', textAlign: 'left', padding: '9px 12px', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.88rem', color: '#2c3e50', borderRadius: 8 };
    return (
        <span ref={caja} style={{ position: 'relative', display: 'inline-block' }}>
            <button type="button" onClick={() => { situar(); setAbierto((a) => !a); }} title="Copiar para pegar en Word, Google Docs…"
                style={{ padding: compacto ? '4px 10px' : '6px 12px', borderRadius: 20, border: 'none', background: bg, color: tx, cursor: 'pointer', fontWeight: 'bold', fontSize: compacto ? '0.75rem' : '0.82rem' }}>
                📋 Copiar
            </button>
            {abierto && pos && createPortal(
                <div ref={menu} style={{ position: 'fixed', ...pos, zIndex: 100003, fontFamily: 'system-ui, sans-serif', background: 'white', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', padding: 6, width: 260, textAlign: 'left' }}>
                    {!esProblema && !soloTexto && (
                        <button type="button" style={opcion} onClick={() => copiarTexto(mathMLDeAst(ast), '✅ Copiada: pégala en Word con Ctrl+V')}>
                            ∑ <b>Para Word</b><div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>Ecuación editable (solo en Word)</div>
                        </button>
                    )}
                    <button type="button" style={opcion} onClick={copiarImagen}>
                        🖼️ <b>Como imagen</b><div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>Google Docs, presentaciones… tal como se ve</div>
                    </button>
                    <button type="button" style={opcion} onClick={() => copiarTexto(textoDeAst(ast), '✅ Texto copiado')}>
                        📝 <b>Como texto</b><div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>{esProblema ? 'El enunciado, para editarlo' : 'Fracciones en línea: (2x − 1)/6'}</div>
                    </button>
                </div>, document.body)}
            {aviso && pos && createPortal(
                <span style={{ position: 'fixed', ...pos, zIndex: 100003, fontFamily: 'system-ui, sans-serif', whiteSpace: 'nowrap', background: '#2c3e50', color: 'white', borderRadius: 8, padding: '6px 10px', fontSize: '0.78rem', fontWeight: 'bold' }}>{aviso}</span>, document.body)}
        </span>
    );
}
