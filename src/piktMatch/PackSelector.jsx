import { useState } from 'react';
import { PACKS_PIKT, COLORES_CATEGORIA, MATERIAS_MATCH } from '../data/piktMatchPacks';
import { dualDisponible } from '../components/PantallaDual';
import { enlaceDe, descargarJSON } from './almacen';

const TAMS = [
    { v: 6, txt: '6×6 · Primaria / PDI' },
    { v: 7, txt: '7×7' },
    { v: 8, txt: '8×8' },
];
const ESTILOS = [
    { v: 'guiado', txt: '🎨 Guiado', ayuda: 'Cada categoría con su color e icono' },
    { v: 'reto', txt: '🧪 Reto', ayuda: 'Todas las fichas iguales: hay que leer' },
    { v: 'trampa', txt: '🎭 Reto con colores trampa', ayuda: 'Colores al azar que no indican la categoría' },
];

function TarjetaPack({ pack, prog, onJugar, children }) {
    return (
        <div className="pm-pack">
            <button onClick={onJugar} style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%' }}>
                <div className="pm-pack-tit"><span style={{ fontSize: '1.5rem' }}>{pack.emoji || '🧩'}</span>{pack.titulo}</div>
                <div className="pm-pack-mat">{[pack.materia, pack.etapa].filter(Boolean).join(' · ')}</div>
                <div className="pm-pack-cats">
                    {pack.categorias.map((c, i) => {
                        const col = COLORES_CATEGORIA[i % COLORES_CATEGORIA.length];
                        return <span key={i} className="pm-pack-cat" style={{ borderColor: `${col}88`, color: col }}>{c.nombre}</span>;
                    })}
                </div>
                <div className="pm-pack-prog">
                    {prog ? `▶ Nivel ${prog.nivel} · récord ${prog.mejor.toLocaleString('es-ES')}` : '▶ Jugar'}
                </div>
            </button>
            {children}
        </div>
    );
}

export default function PackSelector({ opciones, setOpciones, progreso, mios, compartido, onJugar, onCrear, onEditar, onBorrar, onGuardarCompartido, onSalir }) {
    const [borrando, setBorrando] = useState(null);
    const [enlace, setEnlace] = useState(null); // { id, url, copiado }
    const [materia, setMateria] = useState('todas');
    const conDual = dualDisponible();
    const claveProg = (p) => (opciones.juego === 'disparo' ? `${p.id}#disparo` : p.id);
    const materias = MATERIAS_MATCH.filter(m => PACKS_PIKT.some(p => p.materia === m.nombre));
    const tarjetas = (lista) => (
        <div className="pm-rejilla">
            {lista.map(p => <TarjetaPack key={p.id} pack={p} prog={progreso[claveProg(p)]} onJugar={() => onJugar(p)} />)}
        </div>
    );

    const compartir = async (p) => {
        const url = enlaceDe(p);
        let copiado = false;
        try { await navigator.clipboard.writeText(url); copiado = true; } catch { /* se muestra para copiar a mano */ }
        setEnlace({ id: p.id, url, copiado });
    };

    const opc = (campo, v) => setOpciones({ ...opciones, [campo]: v });

    return (
        <div className="pm-inicio">
            <div className="pm-cabecera">
                {onSalir && <button className="pm-btn pm-icono-btn" onClick={onSalir} title="Salir">←</button>}
                <div style={{ flex: 1 }}>
                    <h1 className="pm-logo">PiKT Match</h1>
                    <p className="pm-lema">Junta 3 fichas de la misma categoría. Juega, aprende y repite.</p>
                </div>
                <button className="pm-btn pm-btn-pri" onClick={onCrear}>✚ Crear mi tablero</button>
            </div>

            <div className="pm-opciones">
                <div className="pm-opcion">
                    <span>Juego</span>
                    <button className={`pm-chip${opciones.juego !== 'disparo' ? ' on' : ''}`} onClick={() => opc('juego', 'match')}>💎 Match-3</button>
                    <button className={`pm-chip${opciones.juego === 'disparo' ? ' on' : ''}`} onClick={() => opc('juego', 'disparo')}>🎯 Disparo de burbujas</button>
                </div>
                {conDual && (
                    <div className="pm-opcion">
                        <span>Jugadores</span>
                        <button className={`pm-chip${opciones.jugadores !== 2 ? ' on' : ''}`} onClick={() => opc('jugadores', 1)}>👤 Uno</button>
                        <button className={`pm-chip${opciones.jugadores === 2 ? ' on' : ''}`} title="Pantalla dividida: dos alumnos a la vez en la pizarra, con el mismo tablero" onClick={() => opc('jugadores', 2)}>◧◨ Dual (2 a la vez)</button>
                    </div>
                )}
                {opciones.juego !== 'disparo' && <div className="pm-opcion">
                    <span>Tablero</span>
                    {TAMS.map(t => <button key={t.v} className={`pm-chip${opciones.tam === t.v ? ' on' : ''}`} onClick={() => opc('tam', t.v)}>{t.txt}</button>)}
                </div>}
                <div className="pm-opcion">
                    <span>Fichas</span>
                    {ESTILOS.map(e => <button key={e.v} title={e.ayuda} className={`pm-chip${opciones.estilo === e.v ? ' on' : ''}`} onClick={() => opc('estilo', e.v)}>{e.txt}</button>)}
                </div>
                {opciones.juego !== 'disparo' && <div className="pm-opcion">
                    <span>Ritmo</span>
                    <button className={`pm-chip${!opciones.libre ? ' on' : ''}`} onClick={() => opc('libre', false)}>⏱ Con movimientos</button>
                    <button className={`pm-chip${opciones.libre ? ' on' : ''}`} onClick={() => opc('libre', true)}>🌿 Libre, sin presión</button>
                </div>}
            </div>

            {compartido && (
                <>
                    <div className="pm-seccion">🔗 Tablero compartido contigo</div>
                    <div className="pm-rejilla">
                        <TarjetaPack pack={compartido} prog={progreso[claveProg(compartido)]} onJugar={() => onJugar(compartido)}>
                            <div className="pm-pack-acciones">
                                <button className="pm-btn pm-btn-peq" onClick={onGuardarCompartido}>💾 Guardar en mis tableros</button>
                            </div>
                        </TarjetaPack>
                    </div>
                </>
            )}

            <div className="pm-seccion">✨ Tableros PiKT <span className="pm-nota" style={{ fontWeight: 400 }}>({PACKS_PIKT.length} tableros)</span></div>
            <div className="pm-materias">
                <button className={`pm-chip${materia === 'todas' ? ' on' : ''}`} onClick={() => setMateria('todas')}>🌐 Todas</button>
                {materias.map(m => (
                    <button key={m.nombre} className={`pm-chip${materia === m.nombre ? ' on' : ''}`} onClick={() => setMateria(m.nombre)}>{m.emoji} {m.nombre}</button>
                ))}
            </div>
            {materia === 'todas'
                ? materias.map(m => (
                    <div key={m.nombre}>
                        <div className="pm-seccion" style={{ fontSize: '1rem', margin: '16px 0 8px' }}>{m.emoji} {m.nombre}</div>
                        {tarjetas(PACKS_PIKT.filter(p => p.materia === m.nombre))}
                    </div>
                ))
                : tarjetas(PACKS_PIKT.filter(p => p.materia === materia))}

            <div className="pm-seccion">🧑‍🏫 Mis tableros <span className="pm-nota" style={{ fontWeight: 400 }}>(guardados en este dispositivo)</span></div>
            {!mios.length && <p className="pm-vacio">Aún no tienes tableros propios. Pulsa «Crear mi tablero»: título, categorías y palabras separadas por comas.</p>}
            <div className="pm-rejilla">
                {mios.map(p => (
                    <TarjetaPack key={p.id} pack={p} prog={progreso[claveProg(p)]} onJugar={() => onJugar(p)}>
                        <div className="pm-pack-acciones">
                            <button className="pm-btn pm-btn-peq" onClick={() => onEditar(p)}>✏️ Editar</button>
                            <button className="pm-btn pm-btn-peq" onClick={() => compartir(p)}>🔗 Enlace</button>
                            <button className="pm-btn pm-btn-peq" onClick={() => descargarJSON(p)}>⬇ JSON</button>
                            {borrando === p.id
                                ? <button className="pm-btn pm-btn-peq" style={{ borderColor: '#f87171', color: '#fca5a5' }} onClick={() => { onBorrar(p.id); setBorrando(null); }}>¿Seguro? Borrar</button>
                                : <button className="pm-btn pm-btn-peq" onClick={() => setBorrando(p.id)}>🗑</button>}
                        </div>
                        {enlace?.id === p.id && (
                            <div style={{ marginTop: 8 }}>
                                <div className="pm-nota">{enlace.copiado ? '✅ Enlace copiado. Tus alumnos lo abren sin registrarse:' : 'Copia este enlace para tus alumnos:'}</div>
                                <input className="pm-campo" readOnly value={enlace.url} onFocus={e => e.target.select()} style={{ fontSize: '.8rem', padding: '6px 8px' }} />
                            </div>
                        )}
                    </TarjetaPack>
                ))}
            </div>
        </div>
    );
}
