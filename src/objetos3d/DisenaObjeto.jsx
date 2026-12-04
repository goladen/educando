import { useEffect, useMemo, useRef, useState } from 'react';
import Vista3D from './Vista3D';
import { leerCodigo, escribirPieza, cambiarLinea, anadirLinea, EJEMPLO, PIEZAS, COLORES, SITIOS, SIEMPRE, ACCIONES, SONIDOS, MAX_PIEZAS } from './lenguaje';
import { promptCrear, promptMejorar, codigoDeRespuesta } from './prompts';
import { textoInapropiado, validarNombre } from '../utils/filtroNombres';
import { leerClaseConjunta, enviarObjeto, leerMiObjeto } from './claseConjunta';

const CLAVE_MIOS = 'objetos3d_mios_v1', CLAVE_ACTUAL = 'objetos3d_actual_v1';
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardarLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lleno */ } };

const NARANJA = '#c2410c', TINTA = '#24323c';
const boton = { border: 0, borderRadius: 10, padding: '8px 12px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: TINTA };
const LINEA = 20; // alto de línea del editor de código (px)
const ICONOS = { caja: '⬛', esfera: '⚪', cilindro: '🥫', cono: '🔺', piramide: '◭', toro: '🍩', capsula: '💊' };
const NOMBRE_MEDIDA = { ancho: 'Ancho', alto: 'Alto', fondo: 'Fondo', radio: 'Radio', lado: 'Lado', grosor: 'Grosor' };
const cm = v => `${Math.round(v * 100)} cm`;

function Deslizador({ etiqueta, valor, min, max, paso = 0.005, onChange, unidad = 'm' }) {
    return (
        <label style={{ display: 'grid', gridTemplateColumns: '62px 1fr 58px', alignItems: 'center', gap: 6, fontSize: 13.5 }}>
            <span style={{ fontWeight: 700 }}>{etiqueta}</span>
            <input type="range" min={min} max={max} step={paso} value={Math.min(max, Math.max(min, valor))} onChange={e => onChange(+e.target.value)} style={{ accentColor: NARANJA, width: '100%' }} />
            <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{unidad === 'º' ? `${Math.round(valor)}º` : cm(valor)}</span>
        </label>
    );
}

/** «Diseña tu objeto»: código (a mano o de la IA) + moldear con el ratón + probar sus animaciones. */
export default function DisenaObjeto({ onExit }) {
    const [codigo, setCodigo] = useState(() => leer(CLAVE_ACTUAL, null)?.codigo ?? EJEMPLO);
    const [idActual, setIdActual] = useState(() => leer(CLAVE_ACTUAL, null)?.id ?? null);
    const modelo = useMemo(() => leerCodigo(codigo), [codigo]);
    const [modo, setModo] = useState('moldear');
    const [sel, setSel] = useState(null); // línea de la pieza elegida
    const [tamano, setTamano] = useState(null), [encuadrar, setEncuadrar] = useState(0);
    const [burbuja, setBurbuja] = useState(null), [panel, setPanel] = useState(null); // 'ia' | 'mios' | 'ayuda'
    const [mios, setMios] = useState(() => leer(CLAVE_MIOS, []));
    const [aviso, setAviso] = useState('');
    // ?clase=CÓDIGO: viene del enlace o del QR de una clase conjunta
    const [claseURL] = useState(() => (new URLSearchParams(window.location.search).get('clase') || '').toUpperCase().slice(0, 6));
    const historia = useRef({ atras: [], adelante: [], t: 0 }), area = useRef(null), gutter = useRef(null);
    const pieza = modelo.piezas.find(p => p.linea === sel) || null;
    const sitio = SITIOS[modelo.sitio] || SITIOS.mesa;
    const lineas = codigo.split('\n').length;
    const lineasError = new Map(modelo.errores.filter(e => e.linea >= 0).map(e => [e.linea, e.msg]));

    useEffect(() => { guardarLocal(CLAVE_ACTUAL, { id: idActual, codigo }); }, [codigo, idActual]);
    useEffect(() => { if (!burbuja) return undefined; const t = setTimeout(() => setBurbuja(null), 3500); return () => clearTimeout(t); }, [burbuja]);
    useEffect(() => { if (!aviso) return undefined; const t = setTimeout(() => setAviso(''), 3000); return () => clearTimeout(t); }, [aviso]);

    /** Cambia el código guardando historia (los cambios seguidos de un deslizador cuentan como uno). */
    const cambiar = (nuevo, agrupar = false) => {
        const h = historia.current, ahora = Date.now();
        if (!agrupar || ahora - h.t > 700) { h.atras.push(codigo); if (h.atras.length > 150) h.atras.shift(); h.adelante = []; }
        h.t = ahora; setCodigo(nuevo);
    };
    const deshacer = () => { const h = historia.current; if (!h.atras.length) return; h.adelante.push(codigo); setCodigo(h.atras.pop()); h.t = 0; };
    const rehacer = () => { const h = historia.current; if (!h.adelante.length) return; h.atras.push(codigo); setCodigo(h.adelante.pop()); h.t = 0; };
    useEffect(() => {
        const k = e => {
            if (!(e.ctrlKey || e.metaKey)) return; // también en el código: el deshacer nativo no va bien con React
            if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) rehacer(); else deshacer(); }
            if (e.key.toLowerCase() === 'y') { e.preventDefault(); rehacer(); }
        };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    });

    const editar = cambios => { if (!pieza) return; cambiar(cambiarLinea(codigo, pieza.linea, escribirPieza({ ...pieza, ...cambios })), true); };
    const ponerEje = (campo, i, v) => {
        const a = [...pieza[campo]]; a[i] = v;
        if (campo !== 'medidas' || pieza.giro.some(g => g)) { editar({ [campo]: a }); return; }
        // al cambiar el alto, la base se queda donde estaba (la posición es el centro de la pieza)
        const mitad = m => (pieza.tipo === 'esfera' ? m[0] : pieza.tipo === 'toro' ? m[0] + m[1] : pieza.tipo === 'caja' ? m[1] / 2 : m[1] / 2);
        editar({ medidas: a, en: [pieza.en[0], +(pieza.en[1] + mitad(a) - mitad(pieza.medidas)).toFixed(3), pieza.en[2]] });
    };
    const ultimaLinea = () => Math.max(-1, ...modelo.piezas.map(p => p.linea)); // la pieza nueva va detrás de la última
    const anadir = tipo => {
        const def = PIEZAS[tipo], medidas = def.def.map(v => (modelo.sitio === 'mesa' ? v : v * 2.5));
        const alto = tipo === 'caja' ? medidas[1] : tipo === 'esfera' ? medidas[0] * 2 : tipo === 'toro' ? medidas[1] * 2 : medidas[1] ?? medidas[0];
        const p = { tipo, medidas, color: COLORES.naranja, en: [0, +(alto / 2).toFixed(3), 0], giro: [0, 0, 0], brillo: false, nombre: '', repetir: { n: 1, cada: [0, 0, 0], girando: 0 } };
        const tras = ultimaLinea(), nuevo = anadirLinea(codigo, escribirPieza(p), tras);
        cambiar(nuevo); setSel(tras + 1); setModo('moldear');
    };
    const duplicar = () => { if (!pieza) return; cambiar(anadirLinea(codigo, escribirPieza({ ...pieza, en: [pieza.en[0] + 0.05, pieza.en[1], pieza.en[2]] }), pieza.linea)); setSel(pieza.linea + 1); };
    const borrar = () => { if (!pieza) return; cambiar(cambiarLinea(codigo, pieza.linea, null)); setSel(null); };

    // Elegir en el 3D → resalta la línea; poner el cursor en una línea → elige esa pieza
    const elegir = linea => {
        setSel(linea);
        if (linea != null && area.current) area.current.scrollTop = Math.max(0, linea * LINEA - 60);
    };
    const cursorEnLinea = () => {
        const a = area.current; if (!a) return;
        const l = a.value.slice(0, a.selectionStart).split('\n').length - 1;
        if (modelo.piezas.some(p => p.linea === l)) setSel(l);
    };

    const guardar = () => {
        const id = idActual || Date.now().toString(36);
        const lista = [{ id, nombre: modelo.nombre, codigo, fecha: Date.now() }, ...mios.filter(o => o.id !== id)].slice(0, 40);
        setMios(lista); guardarLocal(CLAVE_MIOS, lista); setIdActual(id); setAviso('💾 Guardado en «Mis objetos»');
    };
    const nuevoObjeto = () => { cambiar(`objeto "Mi objeto" ${modelo.sitio}\n`); setIdActual(null); setSel(null); };
    const decir = t => setBurbuja(textoInapropiado(t) ? '…' : t);

    const ancho = typeof window !== 'undefined' && window.innerWidth < 900;
    const maxMedida = sitio.max, maxPos = modelo.sitio === 'mesa' ? 0.3 : 0.8;
    const grande = tamano && Math.max(tamano.x, tamano.y, tamano.z) > sitio.max + 0.001;
    const total = modelo.piezas.reduce((s, p) => s + p.repetir.n, 0);

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f6f1e7', color: TINTA, fontFamily: '"Segoe UI", sans-serif', display: 'flex', flexDirection: 'column' }}>
            {/* barra */}
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', padding: '8px 10px', background: '#fffcf5', borderBottom: '1px solid #e3dccd' }}>
                <button style={boton} onClick={onExit}>← Salir</button>
                <b style={{ fontSize: 18, marginRight: 6 }}>🧩 Diseña tu objeto</b>
                <button style={boton} onClick={nuevoObjeto}>📄 Nuevo</button>
                <button style={boton} onClick={guardar}>💾 Guardar</button>
                <button style={boton} onClick={() => setPanel('mios')}>📂 Mis objetos</button>
                <button style={{ ...boton, background: NARANJA, color: '#fff' }} onClick={() => setPanel('ia')}>🤖 Con mi IA</button>
                <button style={boton} onClick={() => setPanel('ayuda')}>📖 El lenguaje</button>
                <button style={{ ...boton, background: '#065f46', color: '#fff' }} onClick={() => setPanel('enviar')}>📤 Enviar a la clase</button>
                {claseURL && <span style={{ fontSize: 13.5, background: '#d1fae5', color: '#065f46', borderRadius: 8, padding: '4px 8px', fontWeight: 700 }}>Clase conjunta {claseURL}</span>}
                <span style={{ flex: 1 }} />
                <button style={boton} disabled={!historia.current.atras.length} onClick={deshacer} title="Deshacer (Ctrl+Z)">↶</button>
                <button style={boton} disabled={!historia.current.adelante.length} onClick={rehacer} title="Rehacer (Ctrl+Y)">↷</button>
            </div>

            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: ancho ? 'column' : 'row' }}>
                {/* vista 3D */}
                <div style={{ position: 'relative', flex: ancho ? '0 0 46%' : 1, minHeight: 0 }}>
                    <Vista3D modelo={modelo} modo={modo} seleccion={sel} onElegir={elegir} onDecir={decir} onTamano={setTamano} encuadrar={encuadrar} />
                    <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: '#fff', borderRadius: 12, padding: 3, boxShadow: '0 2px 8px rgba(0,0,0,.15)' }}>
                            {[['moldear', '🎨 Moldear'], ['probar', '▶ Probar']].map(([id, t]) => (
                                <button key={id} aria-pressed={modo === id} onClick={() => setModo(id)} style={{ ...boton, background: modo === id ? NARANJA : 'transparent', color: modo === id ? '#fff' : TINTA }}>{t}</button>
                            ))}
                        </div>
                        <button style={{ ...boton, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.15)' }} onClick={() => setEncuadrar(n => n + 1)}>🎯 Encuadrar</button>
                    </div>
                    <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,255,255,.92)', borderRadius: 10, padding: '6px 10px', fontSize: 13, textAlign: 'right' }}>
                        <b>{modelo.nombre}</b> · {sitio.nombre.toLowerCase()}<br />
                        {tamano && <span style={{ color: grande ? '#b91c1c' : TINTA }}>{cm(tamano.x)} × {cm(tamano.y)} × {cm(tamano.z)}{grande ? ` · ¡más de ${cm(sitio.max)}!` : ''}</span>}
                        <br /><span style={{ color: total > MAX_PIEZAS ? '#b91c1c' : '#6b6457' }}>{total} / {MAX_PIEZAS} piezas</span>
                    </div>
                    {modo === 'probar' && <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(36,50,60,.85)', color: '#fff', borderRadius: 10, padding: '6px 12px', fontSize: 14 }}>{modelo.alTocar.length ? 'Toca el objeto para ver qué hace' : 'Este objeto no hace nada al tocarlo: añade una línea «al tocar …»'}</div>}
                    {modo === 'moldear' && !pieza && <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(36,50,60,.85)', color: '#fff', borderRadius: 10, padding: '6px 12px', fontSize: 14, whiteSpace: 'nowrap' }}>Toca una pieza para moldearla · arrastra para girar la vista</div>}
                    {burbuja && <div role="status" style={{ position: 'absolute', top: '18%', left: '50%', transform: 'translateX(-50%)', background: '#fff', borderRadius: 18, padding: '10px 16px', fontSize: 18, fontWeight: 700, boxShadow: '0 6px 20px rgba(0,0,0,.25)', maxWidth: '80%' }}>💬 {burbuja}</div>}
                    {aviso && <div role="status" style={{ position: 'absolute', bottom: 54, left: '50%', transform: 'translateX(-50%)', background: '#ecfdf5', color: '#065f46', borderRadius: 10, padding: '6px 12px', fontWeight: 700 }}>{aviso}</div>}
                </div>

                {/* panel derecho: pieza elegida + código */}
                <div style={{ width: ancho ? '100%' : 430, flex: ancho ? 1 : 'none', minHeight: 0, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e3dccd', background: '#fffcf5' }}>
                    <div style={{ padding: 10, borderBottom: '1px solid #e3dccd' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Añadir pieza</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {Object.keys(PIEZAS).map(t => <button key={t} style={{ ...boton, padding: '6px 9px', fontSize: 13 }} onClick={() => anadir(t)}>{ICONOS[t]} {t}</button>)}
                        </div>
                    </div>
                    {pieza && (
                        <div style={{ padding: 10, borderBottom: '1px solid #e3dccd', display: 'grid', gap: 5, maxHeight: ancho ? 'none' : '48%', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <b style={{ flex: 1 }}>{ICONOS[pieza.tipo]} {pieza.tipo} <span style={{ fontWeight: 400, color: '#6b6457', fontSize: 13 }}>· línea {pieza.linea + 1}{pieza.repetir.n > 1 ? ` · ×${pieza.repetir.n}` : ''}</span></b>
                                <button style={{ ...boton, padding: '5px 9px' }} onClick={duplicar} title="Duplicar">📄</button>
                                <button style={{ ...boton, padding: '5px 9px' }} onClick={borrar} title="Borrar">🗑️</button>
                                <button style={{ ...boton, padding: '5px 9px' }} onClick={() => setSel(null)} aria-label="Cerrar">✕</button>
                            </div>
                            {PIEZAS[pieza.tipo].medidas.map((n, i) => <Deslizador key={n} etiqueta={NOMBRE_MEDIDA[n]} valor={pieza.medidas[i]} min={0.005} max={maxMedida} onChange={v => ponerEje('medidas', i, v)} />)}
                            <Deslizador etiqueta="↔ X" valor={pieza.en[0]} min={-maxPos} max={maxPos} onChange={v => ponerEje('en', 0, v)} />
                            <Deslizador etiqueta="↕ Altura" valor={pieza.en[1]} min={0} max={maxMedida * 1.2} onChange={v => ponerEje('en', 1, v)} />
                            <Deslizador etiqueta="⤢ Z" valor={pieza.en[2]} min={-maxPos} max={maxPos} onChange={v => ponerEje('en', 2, v)} />
                            {['Giro X', 'Giro Y', 'Giro Z'].map((n, i) => <Deslizador key={n} etiqueta={n} valor={pieza.giro[i]} min={-180} max={180} paso={5} unidad="º" onChange={v => ponerEje('giro', i, v)} />)}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
                                {Object.entries(COLORES).map(([n, c]) => (
                                    <button key={n} title={n} aria-label={'Color ' + n} onClick={() => editar({ color: c })}
                                        style={{ width: 24, height: 24, borderRadius: 6, cursor: 'pointer', background: c, border: pieza.color === c ? '3px solid ' + TINTA : '1px solid #bbb' }} />
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, flexWrap: 'wrap' }}>
                                <label><input type="checkbox" checked={pieza.brillo} onChange={e => editar({ brillo: e.target.checked })} /> ✨ Brilla</label>
                                <label>Nombre <input value={pieza.nombre} maxLength={20} onChange={e => editar({ nombre: e.target.value.replace(/"/g, '') })} placeholder="(para animarla sola)" style={{ width: 150, padding: '3px 6px', borderRadius: 6, border: '1px solid #ccc' }} /></label>
                            </div>
                        </div>
                    )}
                    {/* código con números de línea */}
                    <div style={{ flex: 1, minHeight: 160, position: 'relative', display: 'flex', background: '#1f2933', fontFamily: 'Consolas, "Cascadia Mono", monospace', fontSize: 14 }}>
                        <div ref={gutter} aria-hidden style={{ width: 38, overflow: 'hidden', padding: '8px 0', color: '#7b8794', textAlign: 'right', userSelect: 'none', lineHeight: LINEA + 'px' }}>
                            {Array.from({ length: lineas }, (_, i) => (
                                <div key={i} title={lineasError.get(i) || ''} style={{ paddingRight: 6, height: LINEA, background: lineasError.has(i) ? '#7f1d1d' : i === sel ? '#9a3412' : 'transparent', color: lineasError.has(i) || i === sel ? '#fff' : undefined }}>{i + 1}</div>
                            ))}
                        </div>
                        <textarea ref={area} value={codigo} spellCheck={false} aria-label="Código del objeto"
                            onChange={e => cambiar(e.target.value, true)} onClick={cursorEnLinea} onKeyUp={cursorEnLinea}
                            onScroll={e => { if (gutter.current) gutter.current.scrollTop = e.target.scrollTop; }}
                            style={{ flex: 1, resize: 'none', border: 0, outline: 'none', padding: '8px 10px', background: 'transparent', color: '#e4e7eb', font: 'inherit', lineHeight: LINEA + 'px', whiteSpace: 'pre', overflow: 'auto', tabSize: 2 }} />
                    </div>
                    {modelo.errores.length > 0 && (
                        <div role="alert" style={{ maxHeight: 110, overflowY: 'auto', background: '#fef2f2', color: '#991b1b', fontSize: 13.5, padding: '6px 10px' }}>
                            {modelo.errores.map((e, i) => <div key={i}>{e.linea >= 0 ? <b>Línea {e.linea + 1}: </b> : null}{e.msg}</div>)}
                        </div>
                    )}
                </div>
            </div>

            {panel && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 5, background: 'rgba(18,40,56,.5)', display: 'flex', padding: 16, overflowY: 'auto' }} onClick={e => { if (e.target === e.currentTarget) setPanel(null); }}>
                    <div role="dialog" style={{ margin: 'auto', width: 'min(640px, 100%)', background: '#fffcf5', borderRadius: 20, padding: 20, boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <h2 style={{ margin: 0, fontSize: 21, flex: 1 }}>{panel === 'ia' ? '🤖 Con mi IA' : panel === 'mios' ? '📂 Mis objetos' : panel === 'enviar' ? '📤 Enviar a la clase' : '📖 El lenguaje'}</h2>
                            <button style={boton} onClick={() => setPanel(null)} aria-label="Cerrar">✕</button>
                        </div>
                        {panel === 'ia' && <PanelIA codigo={codigo} sitioActual={modelo.sitio} onUsar={c => { cambiar(c); setSel(null); setPanel(null); setEncuadrar(n => n + 1); }} />}
                        {panel === 'mios' && (mios.length ? (
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                                {mios.map(o => (
                                    <li key={o.id} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#fff', border: '1px solid #e7dfd0', borderRadius: 12, padding: '6px 10px' }}>
                                        <span style={{ flex: 1, fontWeight: 600 }}>{o.nombre} <span style={{ fontWeight: 400, fontSize: 13, color: '#6b6457' }}>· {new Date(o.fecha).toLocaleDateString('es-ES')}</span></span>
                                        <button style={boton} onClick={() => { cambiar(o.codigo); setIdActual(o.id); setSel(null); setPanel(null); setEncuadrar(n => n + 1); }}>Abrir</button>
                                        <button style={boton} aria-label={'Borrar ' + o.nombre} onClick={() => { const l = mios.filter(x => x.id !== o.id); setMios(l); guardarLocal(CLAVE_MIOS, l); if (idActual === o.id) setIdActual(null); }}>🗑️</button>
                                    </li>
                                ))}
                            </ul>
                        ) : <p>Aún no has guardado ningún objeto. Pulsa «💾 Guardar» cuando tengas uno.</p>)}
                        {panel === 'ayuda' && <Ayuda />}
                        {panel === 'enviar' && <PanelEnviar modelo={modelo} codigo={codigo} grande={grande} claseInicial={claseURL} />}
                    </div>
                </div>
            )}
        </div>
    );
}

function PanelIA({ codigo, sitioActual, onUsar }) {
    const [desc, setDesc] = useState(''), [sitio, setSitio] = useState(sitioActual), [cambio, setCambio] = useState('');
    const [resp, setResp] = useState(''), [copiado, setCopiado] = useState('');
    const campo = { width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 10, border: '2px solid #ddd4c4', font: '15px "Segoe UI", sans-serif' };
    const copiar = async (texto, cual) => { try { await navigator.clipboard.writeText(texto); setCopiado(cual); } catch { setCopiado('error'); } };
    return (
        <div style={{ display: 'grid', gap: 10, fontSize: 14.5 }}>
            <p style={{ margin: 0, color: '#5b5548' }}>Copia el prompt, pégalo en tu IA (ChatGPT, Gemini, Copilot…) y pega aquí lo que te conteste. Después puedes moldearlo con el ratón o tocar el código.</p>
            <fieldset style={{ border: '1px solid #e3dccd', borderRadius: 12, padding: 10 }}>
                <legend style={{ fontWeight: 700 }}>✨ Un objeto nuevo</legend>
                <textarea style={campo} rows={2} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ej.: un robot con antenas que salude al tocarlo, una maceta con una flor que gire…" />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {Object.entries(SITIOS).map(([id, s]) => <label key={id}><input type="radio" checked={sitio === id} onChange={() => setSitio(id)} /> {s.nombre} (hasta {Math.round(s.max * 100)} cm)</label>)}
                </div>
                <button style={{ ...boton, background: NARANJA, color: '#fff', marginTop: 8 }} onClick={() => copiar(promptCrear({ descripcion: desc, sitio }), 'nuevo')}>📋 Copiar el prompt</button>
                {copiado === 'nuevo' && <span style={{ color: '#15803d', fontWeight: 700, marginLeft: 8 }}>✔ Copiado</span>}
            </fieldset>
            <fieldset style={{ border: '1px solid #e3dccd', borderRadius: 12, padding: 10 }}>
                <legend style={{ fontWeight: 700 }}>🔧 Mejorar el que tengo</legend>
                <textarea style={campo} rows={2} value={cambio} onChange={e => setCambio(e.target.value)} placeholder="Ej.: ponle ruedas, que las luces parpadeen, hazlo más alto…" />
                <button style={{ ...boton, background: NARANJA, color: '#fff', marginTop: 8 }} onClick={() => copiar(promptMejorar({ codigo, cambio, sitio: sitioActual }), 'mejorar')}>📋 Copiar el prompt con mi código</button>
                {copiado === 'mejorar' && <span style={{ color: '#15803d', fontWeight: 700, marginLeft: 8 }}>✔ Copiado</span>}
            </fieldset>
            {copiado === 'error' && <p role="alert" style={{ color: '#b91c1c', margin: 0 }}>No se ha podido copiar. Prueba otra vez o usa otro navegador.</p>}
            <div>
                <b>Pega aquí la respuesta de tu IA</b>
                <textarea style={{ ...campo, fontFamily: 'Consolas, monospace', fontSize: 13, marginTop: 4 }} rows={6} value={resp} onChange={e => setResp(e.target.value)} placeholder={'objeto "…"\ncaja …'} />
                <button style={{ ...boton, background: NARANJA, color: '#fff', marginTop: 8, opacity: resp.trim() ? 1 : 0.5 }} disabled={!resp.trim()} onClick={() => onUsar(codigoDeRespuesta(resp))}>✅ Usar este código</button>
                <span style={{ fontSize: 13, color: '#6b6457', marginLeft: 8 }}>Puedes deshacerlo con ↶</span>
            </div>
        </div>
    );
}

const CLAVE_ENVIOS = 'objetos3d_envios_v1', CLAVE_AUTOR = 'objetos3d_autor_v1', CLAVE_CLASE = 'objetos3d_ultima_clase_v1', CLAVE_DIALOGO = 'objetos3d_dialogo_v1';
const IDIOMAS_DIALOGO = [['es', '🇪🇸 Español'], ['en', '🇬🇧 English'], ['fr', '🇫🇷 Français'], ['it', '🇮🇹 Italiano'], ['pt', '🇵🇹 Português'], ['de', '🇩🇪 Deutsch'], ['ca', '🏴 Català']];
const ESTADO_ENVIO = { nuevo: '🕓 Enviado: el profe lo tiene que revisar', aprobado: '✅ Aprobado: ¡ya está en la clase!', oculto: '🙈 El profe lo ha ocultado. Puedes mejorarlo y volver a enviarlo.' };

/** El alumno (sin cuenta) envía su objeto a la clase conjunta del profe. Puede reenviarlo para corregirlo. */
function PanelEnviar({ modelo, codigo, grande, claseInicial }) {
    const [cod, setCod] = useState(() => claseInicial || leer(CLAVE_CLASE, ''));
    const [autor, setAutor] = useState(() => leer(CLAVE_AUTOR, ''));
    const [clase, setClase] = useState(null), [estado, setEstado] = useState(null), [msg, setMsg] = useState(null), [enviando, setEnviando] = useState(false);
    // lo que dirá su personaje en la escena de la clase (opcional)
    const [dialogo, setDialogo] = useState(() => leer(CLAVE_DIALOGO, null) || { lineas: [{ texto: '', idioma: 'es' }, { texto: '', idioma: 'es' }, { texto: '', idioma: 'es' }], ensenar: true });
    useEffect(() => { guardarLocal(CLAVE_DIALOGO, dialogo); }, [dialogo]);
    const ponerLinea = (i, cambios) => setDialogo(d => ({ ...d, lineas: d.lineas.map((l, k) => (k === i ? { ...l, ...cambios } : l)) }));
    const envios = leer(CLAVE_ENVIOS, {}), miId = envios[cod];
    useEffect(() => {
        setClase(null); setEstado(null);
        if (cod.length !== 6) return;
        let vivo = true;
        leerClaseConjunta(cod).then(c => { if (vivo) setClase(c || false); }).catch(() => { if (vivo) setClase(false); });
        if (miId) leerMiObjeto(cod, miId).then(o => {
            if (!vivo) return; setEstado(o?.estado || null);
            if (o?.dialogo?.length) setDialogo({ lineas: [0, 1, 2].map(i => o.dialogo[i] || { texto: '', idioma: o.dialogo[0].idioma }), ensenar: o.ensenar !== false });
        }).catch(() => { });
        return () => { vivo = false; };
    }, [cod, miId]);
    const campo = { width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: 10, border: '2px solid #ddd4c4', font: '16px "Segoe UI", sans-serif' };
    const problemas = [
        modelo.errores.length && 'Tu código tiene errores: corrígelos antes de enviarlo.',
        !modelo.piezas.length && 'Tu objeto no tiene ninguna pieza.',
        clase === false && 'No existe ninguna clase con ese código.',
        clase && !clase.abierta && 'Esa clase está cerrada: ya no admite objetos.',
        dialogo.lineas.some(l => l.texto.trim() && textoInapropiado(l.texto)) && 'En tu diálogo hay palabras que no se pueden usar.',
    ].filter(Boolean);
    const enviar = async () => {
        const v = validarNombre(autor); if (!v.ok) { setMsg({ error: true, texto: v.mensaje }); return; }
        setEnviando(true); setMsg(null);
        try {
            const id = await enviarObjeto(cod, { id: miId, autor, nombre: modelo.nombre, codigo, sitio: modelo.sitio, dialogo: dialogo.lineas, ensenar: dialogo.ensenar });
            guardarLocal(CLAVE_ENVIOS, { ...leer(CLAVE_ENVIOS, {}), [cod]: id }); guardarLocal(CLAVE_AUTOR, autor.trim()); guardarLocal(CLAVE_CLASE, cod);
            setEstado('nuevo'); setMsg({ texto: miId ? '✔ Actualizado. El profe lo volverá a revisar.' : '✔ ¡Enviado! Cuando el profe lo apruebe, aparecerá en la clase 3D.' });
        } catch (e) { console.warn('enviar objeto', e); setMsg({ error: true, texto: 'No se ha podido enviar. Comprueba el código de la clase y la conexión.' }); }
        finally { setEnviando(false); }
    };
    return (
        <div style={{ display: 'grid', gap: 10, fontSize: 15 }}>
            <label style={{ fontWeight: 700 }}>Código de la clase
                <input style={{ ...campo, textTransform: 'uppercase', letterSpacing: 4, fontWeight: 800, fontSize: 22, marginTop: 4 }} maxLength={6} value={cod} onChange={e => setCod(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="ABC234" />
            </label>
            {clase && <div style={{ background: '#d1fae5', color: '#065f46', borderRadius: 10, padding: '6px 10px', fontWeight: 700 }}>🏫 {clase.titulo}</div>}
            <label style={{ fontWeight: 700 }}>Tu nombre
                <input style={{ ...campo, marginTop: 4 }} maxLength={30} value={autor} onChange={e => setAutor(e.target.value)} placeholder="Nombre (y la inicial del apellido)" />
            </label>
            <fieldset style={{ border: '1px solid #e3dccd', borderRadius: 12, padding: '8px 10px', margin: 0 }}>
                <legend style={{ fontWeight: 700 }}>🗣️ Lo que dirás en la escena de la clase <span style={{ fontWeight: 400, fontSize: 13, color: '#6b6457' }}>(opcional)</span></legend>
                <p style={{ margin: '0 0 6px', fontSize: 13.5, color: '#5b5548' }}>Tu personaje se levantará en su pupitre y dirá estas frases con voz. Puedes escribirlas en el idioma que estéis aprendiendo.</p>
                {dialogo.lineas.map((l, i) => (
                    <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                        <select aria-label={'Idioma de la frase ' + (i + 1)} value={l.idioma} onChange={e => ponerLinea(i, { idioma: e.target.value })} style={{ borderRadius: 8, border: '2px solid #ddd4c4', padding: '4px' }}>
                            {IDIOMAS_DIALOGO.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                        </select>
                        <input aria-label={'Frase ' + (i + 1)} value={l.texto} maxLength={140} onChange={e => ponerLinea(i, { texto: e.target.value })} placeholder={['Hello! My name is…', 'I made a…', 'It can…'][i]} style={{ ...campo, padding: '6px 8px', fontSize: 15 }} />
                    </div>
                ))}
                <label style={{ fontSize: 14 }}><input type="checkbox" checked={dialogo.ensenar} onChange={e => setDialogo(d => ({ ...d, ensenar: e.target.checked }))} /> Al terminar, enseño mi objeto (hace lo de «al tocar»)</label>
            </fieldset>
            <div style={{ background: '#fff', border: '1px solid #e7dfd0', borderRadius: 10, padding: '8px 10px', fontSize: 14 }}>
                Vas a enviar <b>«{modelo.nombre}»</b> ({modelo.piezas.length} líneas de piezas, {modelo.sitio === 'suelo' ? 'para el suelo' : 'para encima del pupitre'}).
                {grande && <div style={{ color: '#92400e', marginTop: 4 }}>Es más grande de lo que cabe: en la clase saldrá más pequeño.</div>}
                {miId && <div style={{ color: '#6b6457', marginTop: 4 }}>Ya lo enviaste a esta clase: si lo envías otra vez, se cambia por el nuevo.</div>}
            </div>
            {estado && <div style={{ fontWeight: 700 }}>{ESTADO_ENVIO[estado]}</div>}
            {problemas.map(p => <div key={p} role="alert" style={{ color: '#b91c1c' }}>{p}</div>)}
            <button style={{ ...boton, background: '#065f46', color: '#fff', padding: '11px 16px', fontSize: 16, opacity: problemas.length || cod.length !== 6 || !clase ? 0.5 : 1 }}
                disabled={!!problemas.length || cod.length !== 6 || !clase || enviando} onClick={enviar}>{enviando ? 'Enviando…' : miId ? '📤 Enviar la nueva versión' : '📤 Enviar a la clase'}</button>
            {msg && <div role={msg.error ? 'alert' : 'status'} style={{ color: msg.error ? '#b91c1c' : '#065f46', fontWeight: 700 }}>{msg.texto}</div>}
        </div>
    );
}

function Ayuda() {
    const fila = (cod, txt) => <tr><td style={{ fontFamily: 'Consolas, monospace', padding: '4px 8px', background: '#f3efe6', borderRadius: 6, whiteSpace: 'pre-wrap' }}>{cod}</td><td style={{ padding: '4px 8px' }}>{txt}</td></tr>;
    return (
        <div style={{ fontSize: 14, lineHeight: 1.45 }}>
            <p style={{ margin: '0 0 8px' }}>Una instrucción por línea. Las medidas, en <b>metros</b> (0.1 = 10 cm). <b>y</b> es la altura: el suelo o la mesa están en y = 0. Las líneas con <code>#</code> son comentarios.</p>
            <table style={{ borderCollapse: 'separate', borderSpacing: '0 4px', width: '100%' }}><tbody>
                {fila('objeto "Robot" mesa', 'Nombre y sitio: mesa (hasta 40 cm) o suelo (hasta 1,2 m)')}
                {Object.entries(PIEZAS).map(([k, v]) => fila(`${k} ${v.def.join(' ')}`, `${ICONOS[k]} ${v.medidas.join(', ')}`))}
                {fila('… color rojo', `Colores: ${Object.keys(COLORES).join(', ')} o #ff8800`)}
                {fila('… en 0 0.05 0', 'Dónde está el centro de la pieza (x, altura, z)')}
                {fila('… giro 0 45 0', 'Girarla (grados en x, y, z)')}
                {fila('… brillo', 'Que brille (luces, pantallas, ojos)')}
                {fila('… nombre "rueda"', 'Darle nombre para animar solo esa parte')}
                {fila('… repetir 4 cada 0.1 0 0', 'Hacer copias desplazadas (un bucle)')}
                {fila('… repetir 6 girando 60', 'Copias en círculo')}
                {fila(`siempre girar "rueda" 90 z`, `Animación continua: ${SIEMPRE.join(', ')}`)}
                {fila('al tocar saltar y sonido "ding"', `Al tocarlo: ${ACCIONES.join(', ')}`)}
                {fila('al tocar decir "¡Hola!"', `Decir algo. Sonidos: ${SONIDOS.join(', ')}`)}
            </tbody></table>
        </div>
    );
}
