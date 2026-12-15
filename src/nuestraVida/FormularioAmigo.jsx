// «El juego de nuestras vidas» — formulario que rellena cada amigo desde el
// enlace /nuestravida/<id>. Sin sesión. Lo que envía solo lo lee el creador.
import { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { subirFotoNuestraVida } from '../config/cloudinary';
import { COLECCION, CAMPOS, MESES, MAX_ANECDOTAS, listaPaises, nombrePais, limpiarDatos } from './datos';
import { E } from './estilos';

const anioActual = new Date().getFullYear();

function SubirFoto({ juegoId, valor, onCambio, texto, redonda }) {
    const [progreso, setProgreso] = useState(null);
    const [error, setError] = useState('');
    const elegir = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setError(''); setProgreso(0);
        try {
            const r = await subirFotoNuestraVida(file, juegoId, { onProgress: setProgreso });
            onCambio(r.url);
        } catch (err) { setError(err.message || 'No se pudo subir la foto.'); }
        setProgreso(null);
    };
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ width: redonda ? 96 : 150, height: 96, borderRadius: redonda ? '50%' : 14, overflow: 'hidden', background: '#f3e8dc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,.12)' }}>
                {valor ? <img src={valor} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (redonda ? '🙂' : '👨‍👩‍👧‍👦')}
            </div>
            <div>
                <label style={{ ...E.botonSec, display: 'inline-block' }}>
                    {progreso !== null ? `Subiendo… ${progreso}%` : (valor ? 'Cambiar foto' : texto)}
                    <input type="file" accept="image/*" onChange={elegir} disabled={progreso !== null} style={{ display: 'none' }} />
                </label>
                {valor && progreso === null && <button type="button" onClick={() => onCambio('')} style={{ ...E.enlace, marginLeft: 10 }}>Quitar</button>}
                {error && <div style={{ color: '#b91c1c', fontSize: 13, marginTop: 6 }}>{error}</div>}
            </div>
        </div>
    );
}

function CampoPaises({ valor = [], onCambio }) {
    const [busca, setBusca] = useState('');
    const paises = useMemo(() => listaPaises(), []);
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const sugerencias = busca.trim().length < 2 ? [] : paises.filter(p => !valor.includes(p.codigo) && norm(p.nombre).includes(norm(busca.trim()))).slice(0, 8);
    return (
        <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: valor.length ? 8 : 0 }}>
                {valor.map(c => (
                    <span key={c} style={E.chip}>{nombrePais(c)}
                        <button type="button" onClick={() => onCambio(valor.filter(x => x !== c))} style={E.chipX} aria-label="Quitar">×</button>
                    </span>
                ))}
            </div>
            <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Escribe un país… (España también cuenta)" style={E.input} />
            {sugerencias.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {sugerencias.map(p => (
                        <button type="button" key={p.codigo} onClick={() => { onCambio([...valor, p.codigo]); setBusca(''); }} style={E.sugerencia}>+ {p.nombre}</button>
                    ))}
                </div>
            )}
        </div>
    );
}

function CampoLista({ campo, valor, onCambio }) {
    const esOtra = valor !== undefined && valor !== '' && !campo.opciones.includes(valor);
    const [modoOtra, setModoOtra] = useState(esOtra);
    return (
        <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {campo.opciones.map(o => (
                    <button type="button" key={o} onClick={() => { setModoOtra(false); onCambio(valor === o ? '' : o); }}
                        style={valor === o && !modoOtra ? E.opcionSel : E.opcion}>{o}</button>
                ))}
                {campo.otra && <button type="button" onClick={() => { setModoOtra(true); if (campo.opciones.includes(valor)) onCambio(''); }} style={modoOtra ? E.opcionSel : E.opcion}>Otra…</button>}
            </div>
            {modoOtra && <input autoFocus value={esOtra ? valor : ''} onChange={e => onCambio(e.target.value)} maxLength={60} placeholder="Escríbela" style={{ ...E.input, marginTop: 8 }} />}
        </div>
    );
}

function Campo({ campo, valor, onCambio }) {
    if (campo.tipo === 'texto') return <input value={valor || ''} onChange={e => onCambio(e.target.value)} maxLength={campo.max} style={E.input} />;
    if (campo.tipo === 'numero') return <input type="number" min={campo.min} max={campo.maxN} value={valor ?? ''} onChange={e => onCambio(e.target.value === '' ? undefined : e.target.value)} style={{ ...E.input, maxWidth: 120 }} />;
    if (campo.tipo === 'anio') return <input type="number" min={1920} max={anioActual} value={valor ?? ''} onChange={e => onCambio(e.target.value === '' ? undefined : e.target.value)} placeholder="Ej.: 1988" style={{ ...E.input, maxWidth: 140 }} />;
    if (campo.tipo === 'cumple') {
        const [d, m] = (valor || '-').split('-');
        const poner = (nd, nm) => onCambio(nd && nm ? `${nd}-${nm}` : (nd || nm ? `${nd || ''}-${nm || ''}` : ''));
        return (
            <div style={{ display: 'flex', gap: 8 }}>
                <select value={d || ''} onChange={e => poner(e.target.value, m)} style={{ ...E.input, maxWidth: 90 }}>
                    <option value="">Día</option>
                    {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(x => <option key={x} value={x}>{Number(x)}</option>)}
                </select>
                <select value={m || ''} onChange={e => poner(d, e.target.value)} style={{ ...E.input, maxWidth: 170 }}>
                    <option value="">Mes</option>
                    {MESES.map((nom, i) => <option key={nom} value={String(i + 1).padStart(2, '0')}>{nom}</option>)}
                </select>
            </div>
        );
    }
    if (campo.tipo === 'paises') return <CampoPaises valor={valor || []} onCambio={onCambio} />;
    if (campo.tipo === 'lista') return <CampoLista campo={campo} valor={valor} onCambio={onCambio} />;
    return null;
}

const anecdotaVacia = () => ({ pregunta: '', respuesta: '', falsas: ['', '', ''] });

export default function FormularioAmigo({ juegoId }) {
    const [juego, setJuego] = useState(undefined); // undefined = cargando, null = no existe
    const [nombre, setNombre] = useState('');
    const [foto, setFoto] = useState('');
    const [fotoGrupo, setFotoGrupo] = useState('');
    const [datos, setDatos] = useState({});
    const [anecdotas, setAnecdotas] = useState([]);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [enviado, setEnviado] = useState(() => { try { return !!localStorage.getItem(`nv_enviado_${juegoId}`); } catch { return false; } });

    useEffect(() => {
        getDoc(doc(db, COLECCION, juegoId))
            .then(s => setJuego(s.exists() ? { id: s.id, ...s.data() } : null))
            .catch(() => setJuego(null));
    }, [juegoId]);

    const poner = (id, v) => setDatos(d => ({ ...d, [id]: v }));
    const cambiarAnecdota = (i, cambio) => setAnecdotas(a => a.map((x, j) => j === i ? { ...x, ...cambio } : x));

    const enviar = async () => {
        setError('');
        if (!nombre.trim()) { setError('Pon al menos tu nombre.'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        const limpias = anecdotas
            .map(a => ({ pregunta: a.pregunta.trim().slice(0, 200), respuesta: a.respuesta.trim().slice(0, 100), falsas: a.falsas.map(f => f.trim().slice(0, 100)).filter(Boolean) }))
            .filter(a => a.pregunta && a.respuesta);
        const ficha = {
            nombre: nombre.trim().slice(0, 60),
            datos: limpiarDatos(datos),
            anecdotas: limpias,
            estado: 'pendiente',
            createdAt: serverTimestamp(),
        };
        if (foto) ficha.fotoUrl = foto;
        if (fotoGrupo) ficha.fotoGrupoUrl = fotoGrupo;
        setEnviando(true);
        try {
            await addDoc(collection(db, COLECCION, juegoId, 'fichas'), ficha);
            try { localStorage.setItem(`nv_enviado_${juegoId}`, '1'); } catch { /* sin almacenamiento */ }
            setEnviado(true);
            window.scrollTo({ top: 0 });
        } catch (e) {
            setError(e?.code === 'permission-denied' ? 'No se ha podido enviar: puede que el creador haya cerrado el juego.' : 'No se ha podido enviar. Comprueba la conexión e inténtalo de nuevo.');
        }
        setEnviando(false);
    };

    if (juego === undefined) return <div style={E.pagina}><div style={E.caja}>Cargando…</div></div>;
    if (juego === null) return (
        <div style={E.pagina}><div style={E.caja}>
            <h1 style={E.h1}>📖 El juego de nuestras vidas</h1>
            <p>Este enlace no existe o el juego se ha borrado. Pide a quien te lo mandó que te pase el enlace de nuevo.</p>
        </div></div>
    );
    const quien = juego.creadorNombre || 'Tu amigo';

    if (!juego.abierto) return (
        <div style={E.pagina}><div style={E.caja}>
            <h1 style={E.h1}>📖 {juego.titulo || 'El juego de nuestras vidas'}</h1>
            <p>{quien} ya ha cerrado el juego y no admite más respuestas.</p>
        </div></div>
    );

    if (enviado) return (
        <div style={E.pagina}><div style={{ ...E.caja, textAlign: 'center' }}>
            <div style={{ fontSize: 64 }}>🎉</div>
            <h1 style={E.h1}>¡Enviado!</h1>
            <p>{quien} recibirá tus respuestas para preparar <b>{juego.titulo || 'el juego'}</b>. ¡Prepárate para la partida!</p>
            <button style={{ ...E.botonSec, marginTop: 12 }} onClick={() => { setEnviado(false); setNombre(''); setFoto(''); setFotoGrupo(''); setDatos({}); setAnecdotas([]); }}>
                Rellenar otra ficha (por ejemplo, la de tu pareja)
            </button>
        </div></div>
    );

    return (
        <div style={E.pagina}>
            <div style={E.caja}>
                <div style={E.etiqueta}>📖 El juego de nuestras vidas</div>
                <h1 style={E.h1}>{juego.titulo || 'Nuestro juego'}</h1>
                <p style={{ color: '#5b4636', lineHeight: 1.5 }}>
                    <b>{quien}</b> está preparando un juego de preguntas sobre vuestro grupo. Cuéntanos cosas de ti:
                    con tus respuestas saldrán preguntas para los demás. <b>Todo es opcional</b> salvo el nombre,
                    y solo lo verá {quien}.
                </p>
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>🙋 Tú</h2>
                <label style={E.label}>Tu nombre (como te llama el grupo) *</label>
                <input value={nombre} onChange={e => setNombre(e.target.value)} maxLength={60} style={E.input} />
                <label style={{ ...E.label, marginTop: 16 }}>Tu foto (saldrá como tu ficha en el tablero)</label>
                <SubirFoto juegoId={juegoId} valor={foto} onCambio={setFoto} texto="📷 Subir mi foto" redonda />
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>📝 Sobre ti</h2>
                <p style={E.nota}>🔒 Los campos con candado son datos personales: si no quieres darlos, déjalos en blanco. Nunca uses en este juego las respuestas de seguridad de tus cuentas.</p>
                {CAMPOS.filter(c => !c.siHermanos || Number(datos.hermanos) > 0).map(c => (
                    <div key={c.id} style={{ marginTop: 16 }}>
                        <label style={E.label}>{c.emoji} {c.label}{c.privado ? ' 🔒' : ''}</label>
                        <Campo campo={c} valor={datos[c.id]} onCambio={v => poner(c.id, v)} />
                    </div>
                ))}
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>😂 Anécdotas del grupo</h2>
                <p style={E.nota}>Escribe preguntas sobre cosas que os han pasado juntos: viajes, fiestas, meteduras de pata… Pon la respuesta correcta y, si quieres, respuestas falsas creíbles. No te tocarán a ti en la partida.</p>
                {anecdotas.map((a, i) => (
                    <div key={i} style={{ border: '1px solid #ead9c6', borderRadius: 12, padding: 12, marginTop: 12, background: '#fffaf4' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <b>Anécdota {i + 1}</b>
                            <button type="button" onClick={() => setAnecdotas(x => x.filter((_, j) => j !== i))} style={E.enlace}>Quitar</button>
                        </div>
                        <label style={E.label}>Pregunta</label>
                        <input value={a.pregunta} onChange={e => cambiarAnecdota(i, { pregunta: e.target.value })} maxLength={200} placeholder="Ej.: ¿Quién perdió el pasaporte en el viaje a Roma?" style={E.input} />
                        <label style={E.label}>Respuesta correcta</label>
                        <input value={a.respuesta} onChange={e => cambiarAnecdota(i, { respuesta: e.target.value })} maxLength={100} style={E.input} />
                        <label style={E.label}>Respuestas falsas (opcional)</label>
                        <div style={{ display: 'grid', gap: 6, gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
                            {a.falsas.map((f, k) => (
                                <input key={k} value={f} onChange={e => cambiarAnecdota(i, { falsas: a.falsas.map((x, j) => j === k ? e.target.value : x) })} maxLength={100} placeholder={`Falsa ${k + 1}`} style={E.input} />
                            ))}
                        </div>
                    </div>
                ))}
                {anecdotas.length < MAX_ANECDOTAS && (
                    <button type="button" onClick={() => setAnecdotas(a => [...a, anecdotaVacia()])} style={{ ...E.botonSec, marginTop: 12 }}>+ Añadir anécdota</button>
                )}
            </div>

            <div style={E.caja}>
                <h2 style={E.h2}>📸 Foto de grupo (opcional)</h2>
                <p style={E.nota}>Una foto de todos juntos (o de un viaje, una fiesta…). {quien} elegirá cuál sale en la meta del tablero.</p>
                <SubirFoto juegoId={juegoId} valor={fotoGrupo} onCambio={setFotoGrupo} texto="📷 Subir foto de grupo" />
            </div>

            <div style={{ ...E.caja, textAlign: 'center' }}>
                {error && <div style={{ color: '#b91c1c', marginBottom: 10 }}>{error}</div>}
                <button onClick={enviar} disabled={enviando} style={E.boton}>{enviando ? 'Enviando…' : `📨 Enviar a ${quien}`}</button>
            </div>
        </div>
    );
}
