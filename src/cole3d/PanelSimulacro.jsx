import { useEffect, useRef, useState } from 'react';
import { crearSimulacro } from './simulacro';

// Panel «🔥 Simulacro de incendio» de Mi cole 3D (solo con el instituto entero). Ver simulacro.js.
const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 10, padding: '9px 10px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: '#efe9de', color: '#24323c', textAlign: 'left' };
const caja = { background: '#f6f1e7', borderRadius: 12, padding: '10px 12px', fontSize: 14, lineHeight: 1.45, margin: '8px 0 0' };
const consejo = { ...caja, background: '#ecfdf5', border: '1px solid #a7f3d0' };

const MODOS = [
    { id: 'recorrido', emoji: '🗺️', titulo: 'Recorrido de evacuación' },
    { id: 'evacuar', emoji: '👥', titulo: 'En orden o apelotonados' },
    { id: 'humo', emoji: '💨', titulo: 'Si hay mucho humo' },
    { id: 'bloqueada', emoji: '🚧', titulo: 'Si la escalera está bloqueada' },
    { id: 'puerta', emoji: '🚪', titulo: 'Abrir la puerta con la ventana abierta' },
];

export default function PanelSimulacro({ motor, sala, onCerrar }) {
    const sim = useRef(null);
    const [clases, setClases] = useState([]), [clase, setClase] = useState('');
    const [modo, setModo] = useState(null), [dato, setDato] = useState(null), [vivo, setVivo] = useState(null);
    const [comparar, setComparar] = useState({}), [agachado, setAgachado] = useState(false), [abierta, setAbierta] = useState(false);
    const puertaRef = useRef(null), [hay, setHay] = useState(null); // hay: ¿se puede hacer el simulacro? (null = aún no se sabe)

    useEffect(() => {
        const s = crearSimulacro(motor); sim.current = s;
        setHay(!!s);
        if (s) { const l = s.clases(); setClases(l); setClase(l.some(c => c.id === sala) ? sala : (l.find(c => c.id === 'aula')?.id || l[0]?.id || '')); }
        return () => { s?.destruir(); sim.current = null; };
    }, [motor]); // eslint-disable-line react-hooks/exhaustive-deps

    const empezar = (m, extra) => {
        const s = sim.current; if (!s || !clase) return;
        s.limpiar(); setModo(m); setDato(null); setVivo(null); setAgachado(false); puertaRef.current = null;
        if (m === 'recorrido') setDato(s.recorrido(clase));
        if (m === 'humo') { setDato(s.recorrido(clase)); s.recorrer({ humo: true, alAcabar: () => setVivo({ fin: true }) }); }
        if (m === 'evacuar') {
            s.evacuar(clase, extra, v => { setVivo({ ...v, modo: extra }); if (v.acabado) setComparar(c => ({ ...c, [clase + extra]: v })); });
        }
        if (m === 'bloqueada') setDato(s.bloquear(clase));
        if (m === 'puerta') { setAbierta(extra); puertaRef.current = s.puertaVentana(clase, extra, setVivo); }
    };
    const parar = () => { sim.current?.limpiar(); setModo(null); setDato(null); setVivo(null); setAgachado(false); };
    const cambiarClase = id => { parar(); setClase(id); };

    if (hay === null) return null;
    if (!hay) {
        return (
            <div role="dialog" aria-label="Simulacro de incendio" style={panel}>
                <Cabecera onCerrar={onCerrar} />
                <p style={{ fontSize: 14 }}>El simulacro necesita el instituto entero: en «🪑 Montar la clase», marca «🏢 Todo el instituto».</p>
            </div>
        );
    }
    const nombre = clases.find(c => c.id === clase)?.nombre || '';
    const r = comparar[clase + 'orden'], a = comparar[clase + 'apelotonados'];
    return (
        <div role="dialog" aria-label="Simulacro de incendio" style={panel}>
            <Cabecera onCerrar={() => { parar(); onCerrar(); }} />
            <label htmlFor="sim-clase" style={{ fontWeight: 700, fontSize: 14 }}>Clase</label>
            <select id="sim-clase" value={clase} onChange={e => cambiarClase(e.target.value)} style={{ width: '100%', margin: '4px 0 10px', padding: '8px', borderRadius: 10, border: '2px solid #ddd4c4', font: '15px "Segoe UI", sans-serif' }}>
                {[1, 0].map(pl => (
                    <optgroup key={pl} label={pl ? 'Planta primera' : 'Planta baja'}>
                        {clases.filter(c => (c.planta || 0) === pl).map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </optgroup>
                ))}
            </select>
            <div style={{ display: 'grid', gap: 6 }}>
                {MODOS.map(m => (
                    <button key={m.id} aria-pressed={modo === m.id} onClick={() => (m.id === 'evacuar' || m.id === 'puerta' ? (parar(), setModo(m.id)) : empezar(m.id))}
                        style={{ ...boton, ...(modo === m.id ? { background: NARANJA, color: '#fff' } : {}) }}>{m.emoji} {m.titulo}</button>
                ))}
            </div>

            {modo === 'recorrido' && (dato ? <>
                <p style={caja}>Desde <b>{nombre}</b> hasta el <b>punto de encuentro</b> del patio: unos <b>{dato.metros} m</b>, alrededor de <b>{dato.segundos} s</b> andando{dato.nombreEscalera ? <> y bajando por la <b>{dato.nombreEscalera.toLowerCase()}</b></> : ''}. Sigue las flechas verdes del suelo.</p>
                <button style={{ ...boton, marginTop: 8, background: NARANJA, color: '#fff' }} onClick={() => sim.current?.recorrer({ alAcabar: () => setVivo({ fin: true }) })}>🚶 Recorrerlo</button>
                {vivo?.fin && <p style={caja}>✔ Has llegado al punto de encuentro. Allí el profe pasa lista.</p>}
                <p style={consejo}><b>Cuando suena la alarma:</b> deja todo, sin coger nada; en fila y sin correr, sigue al profe por tu recorrido; no vuelvas atrás; nunca el ascensor; en el punto de encuentro, quédate con tu grupo.</p>
            </> : <p style={caja}>No encuentro camino desde esta clase.</p>)}

            {modo === 'evacuar' && <>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <button style={{ ...boton, flex: 1 }} onClick={() => empezar('evacuar', 'orden')}>🚶 En fila, sin correr</button>
                    <button style={{ ...boton, flex: 1 }} onClick={() => empezar('evacuar', 'apelotonados')}>😱 Todos a la vez</button>
                </div>
                {vivo && <>
                    <p style={caja}><b>{vivo.modo === 'orden' ? 'En orden' : 'Apelotonados'}</b> · {vivo.segundos} s · fuera: {vivo.fuera}/{vivo.total}{vivo.escalera ? ` · en la escalera: ${vivo.escalera}` : ''}
                        {vivo.modo !== 'orden' && <><br />Atascados: {vivo.atasco} s de media · Caídas: <b style={{ color: vivo.caidas ? '#b91c1c' : undefined }}>{vivo.caidas}</b></>}
                        {vivo.acabado && <><br />✔ Toda la clase en el punto de encuentro.</>}</p>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                        {[['puerta', '📷 Puerta'], ['escalera', '📷 Escalera'], ['encuentro', '📷 Patio']].map(([k, t]) => <button key={k} style={{ ...boton, padding: '6px 9px' }} onClick={() => sim.current?.camara(k, clase)}>{t}</button>)}
                    </div>
                </>}
                {(r || a) && <p style={caja}><b>Comparación ({nombre}):</b><br />{r ? `En orden: ${r.segundos} s, sin caídas.` : 'En orden: aún no.'}<br />{a ? `Apelotonados: ${a.segundos} s, ${a.caidas} caída${a.caidas === 1 ? '' : 's'}.` : 'Apelotonados: aún no.'}</p>}
                <p style={consejo}>Si todos corren a la vez, la <b>puerta y la escalera se atascan</b>: casi nadie avanza, hay empujones y alguien se cae (y los demás tienen que esquivarlo). En fila y sin correr, el paso no se tapona y se sale antes y sin heridos. Con pocos alumnos apenas se nota; con la clase llena, mucho. <i>Es una simulación sencilla para verlo, no un cálculo exacto.</i></p>
            </>}

            {modo === 'humo' && <>
                <button aria-pressed={agachado} style={{ ...boton, marginTop: 8, ...(agachado ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { const v = !agachado; setAgachado(v); sim.current?.agachar(v); }}>🧎 {agachado ? 'Agachado (vuelve a pulsar para levantarte)' : 'Agacharse'}</button>
                {vivo?.fin && <p style={caja}>✔ Fuera del edificio: aquí ya no hay humo.</p>}
                <p style={consejo}>El humo caliente <b>sube al techo y va bajando</b>: de pie no se ve nada y se respira humo; <b>agachado</b>, cerca del suelo, el aire está más limpio y se ve más. El humo es más peligroso que el fuego. Tápate nariz y boca (con un pañuelo, mejor húmedo), avanza pegado a la pared y cierra las puertas que dejes atrás.</p>
            </>}

            {modo === 'bloqueada' && dato && (dato.alternativa ? <>
                <p style={caja}>Tu salida normal ({dato.normal.metros} m, por la <b>{(dato.normal.nombreEscalera || 'escalera').toLowerCase()}</b>) tiene fuego. El camino que queda, en <b style={{ color: '#b45309' }}>naranja</b>: <b>{dato.alternativa.metros} m</b>{dato.alternativa.nombreEscalera ? <> por la <b>{dato.alternativa.nombreEscalera.toLowerCase()}</b></> : ''}.</p>
                <button style={{ ...boton, marginTop: 8, background: NARANJA, color: '#fff' }} onClick={() => sim.current?.recorrer({ alAcabar: () => setVivo({ fin: true }) })}>🚶 Recorrer la alternativa</button>
                {vivo?.fin && <p style={caja}>✔ Fuera por la salida alternativa.</p>}
                <p style={consejo}>Si tu salida está bloqueada, <b>no la cruces</b>: usa la alternativa del plano de evacuación (cada clase debe conocer las dos). Nunca uses el ascensor. Si no hay ninguna salida, quedaos en el aula con la puerta cerrada, tapad las rendijas y pedid ayuda desde la ventana.</p>
            </> : <p style={caja}>Esta clase sale sin escaleras: está en la planta baja.</p>)}

            {modo === 'puerta' && <>
                <p style={{ fontSize: 14, margin: '8px 0 6px' }}>Hay fuego en el pasillo, delante de la puerta de <b>{nombre}</b>. ¿Cómo está la ventana?</p>
                <div style={{ display: 'flex', gap: 6 }}>
                    <button aria-pressed={!!vivo && !abierta} style={{ ...boton, flex: 1 }} onClick={() => empezar('puerta', false)}>🪟 Ventana cerrada</button>
                    <button aria-pressed={!!vivo && abierta} style={{ ...boton, flex: 1 }} onClick={() => empezar('puerta', true)}>💨 Ventana abierta</button>
                </div>
                {vivo && <>
                    {!vivo.abierta && <button style={{ ...boton, marginTop: 8, background: NARANJA, color: '#fff' }} onClick={() => puertaRef.current?.abrir()}>🚪 Abrir la puerta</button>}
                    <p style={caja}>Humo dentro del aula: <b>{vivo.humoDentro} %</b> · Tamaño del fuego: <b style={{ color: vivo.fuego > 140 ? '#b91c1c' : undefined }}>{vivo.fuego} %</b></p>
                    {vivo.abierta && <p style={caja}>{abierta
                        ? 'Con la ventana abierta se hace corriente: el aire entra por la ventana y sale por la puerta hacia el fuego, que crece y se mete en el aula; el humo llena la clase en segundos.'
                        : 'Con la ventana cerrada no hay corriente: entra algo de humo por arriba, pero el fuego no se aviva. Aun así, si la puerta quema, no se abre.'}</p>}
                </>}
                <p style={consejo}><b>Antes de abrir</b> una puerta, toca la puerta y el pomo con el <b>dorso de la mano</b>: si están calientes, no abras. Al evacuar, el último <b>cierra las ventanas y la puerta</b> (sin llave): sin corriente, el fuego y el humo avanzan mucho más despacio.</p>
            </>}

            {modo && <button style={{ ...boton, marginTop: 10, width: '100%', textAlign: 'center' }} onClick={parar}>⏹ Parar y quitar</button>}
        </div>
    );
}

const panel = { position: 'absolute', top: 70, right: 12, zIndex: 7, width: 'min(370px, calc(100vw - 24px))', maxHeight: 'calc(100% - 90px)', overflowY: 'auto', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', userSelect: 'text' };
function Cabecera({ onCerrar }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
            <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🔥 Simulacro de incendio</h2>
            <button aria-label="Cerrar" style={{ ...boton, padding: '4px 10px', background: '#eee' }} onClick={onCerrar}>✕</button>
        </div>
    );
}
