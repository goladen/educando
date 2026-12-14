import { useMemo, useRef, useState } from 'react';
import { COLORES_CATEGORIA } from '../data/piktMatchPacks';
import { validarPack } from './validarPack';
import { limpiarPack, descargarJSON } from './almacen';

const catVacia = () => ({ nombre: '', icono: '', texto: '' });
const aTexto = (items) => (items || []).join(', ');
// Separar por comas, punto y coma o saltos de línea
const aItems = (texto) => String(texto || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);

function desdePack(p) {
    return {
        id: p?.id || null,
        titulo: p?.titulo || '',
        materia: p?.materia || '',
        emoji: p?.emoji || '🧩',
        cats: p?.categorias?.length
            ? p.categorias.map(c => ({ nombre: c.nombre || '', icono: c.icono || '', texto: aTexto(c.items) }))
            : [catVacia(), catVacia(), catVacia(), catVacia()],
    };
}

export default function CustomPackEditor({ inicial, onGuardar, onProbar, onCancelar }) {
    const [ed, setEd] = useState(() => desdePack(inicial));
    const [msg, setMsg] = useState(null);
    const fichero = useRef(null);

    const pack = useMemo(() => limpiarPack({
        id: ed.id || undefined,
        titulo: ed.titulo, materia: ed.materia, emoji: ed.emoji,
        categorias: ed.cats.map(c => ({ nombre: c.nombre, icono: c.icono, items: aItems(c.texto) })),
    }), [ed]);
    const val = useMemo(() => validarPack(pack), [pack]);

    const cambiarCat = (i, campo, v) => setEd(e => ({ ...e, cats: e.cats.map((c, j) => (j === i ? { ...c, [campo]: v } : c)) }));

    const importar = async (ev) => {
        const f = ev.target.files?.[0];
        ev.target.value = '';
        if (!f) return;
        try {
            const datos = JSON.parse(await f.text());
            if (!Array.isArray(datos?.categorias)) throw new Error('formato');
            setEd({ ...desdePack(limpiarPack(datos)), id: ed.id });
            setMsg({ ok: true, txt: `Importado «${datos.titulo || 'tablero'}».` });
        } catch {
            setMsg({ ok: false, txt: 'Ese archivo no es un tablero de PiKT Match (.json).' });
        }
    };

    const guardar = () => {
        if (!val.ok) { setMsg({ ok: false, txt: 'Corrige los errores antes de guardar.' }); return; }
        const guardado = onGuardar(pack);
        if (guardado?.id) setEd(e => ({ ...e, id: guardado.id }));
        setMsg({ ok: true, txt: '💾 Guardado en «Mis tableros» de este dispositivo.' });
    };

    return (
        <div className="pm-editor">
            <div className="pm-cabecera">
                <button className="pm-btn pm-icono-btn" onClick={onCancelar} title="Volver">←</button>
                <h1 className="pm-logo" style={{ fontSize: '1.8rem', flex: 1 }}>Crear mi tablero</h1>
            </div>
            <p className="pm-nota">Escribe de 3 a 6 categorías con sus palabras separadas por comas (mejor 8 o más por categoría). Evita palabras que puedan ir en dos categorías: el juego te avisa si repites alguna.</p>

            <div className="pm-ed-cab">
                <input className="pm-campo" value={ed.emoji} maxLength={4} onChange={e => setEd({ ...ed, emoji: e.target.value })} title="Emoji del tablero" style={{ textAlign: 'center', fontSize: '1.4rem', padding: 4 }} />
                <input className="pm-campo" value={ed.titulo} placeholder="Título (p. ej. Seres vivos)" maxLength={80} onChange={e => setEd({ ...ed, titulo: e.target.value })} />
                <input className="pm-campo" value={ed.materia} placeholder="Materia (opcional)" maxLength={40} onChange={e => setEd({ ...ed, materia: e.target.value })} />
            </div>

            <div className="pm-ed-cats">
                {ed.cats.map((c, i) => {
                    const col = COLORES_CATEGORIA[i % COLORES_CATEGORIA.length];
                    const n = aItems(c.texto).length;
                    return (
                        <div key={i} className="pm-ed-cat" style={{ borderColor: `${col}66` }}>
                            <div className="pm-ed-fila">
                                <input className="pm-campo" value={c.icono} maxLength={3} placeholder="🔹" title="Icono corto (opcional)" style={{ width: 56, textAlign: 'center', padding: 6 }} onChange={e => cambiarCat(i, 'icono', e.target.value)} />
                                <input className="pm-campo" value={c.nombre} placeholder={`Categoría ${i + 1}`} maxLength={40} style={{ borderColor: `${col}88` }} onChange={e => cambiarCat(i, 'nombre', e.target.value)} />
                                {ed.cats.length > 3 && <button className="pm-btn pm-btn-peq" title="Quitar categoría" onClick={() => setEd(e => ({ ...e, cats: e.cats.filter((_, j) => j !== i) }))}>✕</button>}
                            </div>
                            <textarea className="pm-campo" value={c.texto} placeholder="palabra, palabra, palabra…" onChange={e => cambiarCat(i, 'texto', e.target.value)} />
                            <div className="pm-ed-cuenta" style={{ color: n < 3 ? '#fca5a5' : n < 6 ? '#fcd34d' : '#94a3b8' }}>{n} elementos</div>
                        </div>
                    );
                })}
            </div>
            {ed.cats.length < 6 && <button className="pm-btn" style={{ marginTop: 10 }} onClick={() => setEd(e => ({ ...e, cats: [...e.cats, catVacia()] }))}>✚ Añadir categoría</button>}

            <div className="pm-msgs">
                {val.errores.slice(0, 8).map((e, i) => <div key={`e${i}`} className="err">✖ {e}</div>)}
                {val.errores.length > 8 && <div className="err">… y {val.errores.length - 8} más</div>}
                {val.avisos.slice(0, 5).map((a, i) => <div key={`a${i}`} className="av">⚠ {a}</div>)}
                {val.ok && !val.avisos.length && <div className="ok">✔ Tablero listo para jugar.</div>}
                {msg && <div className={msg.ok ? 'ok' : 'err'} style={{ marginTop: 6 }}>{msg.txt}</div>}
            </div>

            <div className="pm-modal-acc" style={{ justifyContent: 'flex-start' }}>
                <button className="pm-btn pm-btn-pri" disabled={!val.ok} onClick={() => onProbar(pack, ed)}>▶ Probar</button>
                <button className="pm-btn" disabled={!val.ok} onClick={guardar}>💾 Guardar</button>
                <button className="pm-btn" disabled={!val.ok} onClick={() => descargarJSON(pack)}>⬇ Exportar JSON</button>
                <button className="pm-btn" onClick={() => fichero.current?.click()}>⬆ Importar JSON</button>
                <input ref={fichero} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={importar} />
            </div>
        </div>
    );
}
