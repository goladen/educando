import { useEffect, useMemo, useRef, useState } from 'react';
import { crearCole } from './motorCole';
import { montarInstituto } from './instituto';
import Joystick, { useJoystickVisible, BotonJoystick } from './Joystick';
import { RETOS, AULAS_ESCAPE, retoDeAula, letraDe, configEscape, configAlumnos, MINUTOS, VIDAS_GRINCH, ESTRELLA_MS, preguntaDeReto, preguntaSixSeven } from './retosEscapeCole';
import { PreguntaRegalo } from './PreguntaRegalo';
import EnviarFraseEscape from './EnviarFraseEscape';
import SalaJuego from '../escapeHalloween/juegos/SalaJuego';
import { crearAudio, cssTema, TarjetaPregunta, Grinch, Confeti, useNarrador, Subtitulo, mmss } from '../escapeHalloween/comunes';
import { fijarTemaEscape } from '../escapeHalloween/tema';
import { fijarIdiomaEscape } from '../escapeHalloween/i18n';
import { barajar } from '../escapeHalloween/bancoEscape';
import { palabrasReto } from '../vanila/retoPalabras';
import { validarNombre } from '../utils/filtroNombres';
import EditorEscapeCole from './EditorEscapeCole';
import { limpiarCodigo, existeCodigo, leerEscape, leerPartida, guardarPartida, idGrupo, leerHonor, guardarHonor, enviosAprobados } from './escapeColeNube';
import { baseDe } from '../utils/diccionarios';

// 🎄 Escape room de Navidad dentro del instituto 3D (ver retosEscapeCole.js). Se juega en el monitor de cada clase:
// alguien se mueve por el centro y la clase resuelve los retos de cada aula. Con código de profesor guarda progreso (escapeColeNube.js); el cuadro de honor, siempre.
const PENAL = 15000, PENAL_PUERTA = 30000;
const ROJO = '#b91c1c', VERDE = '#15803d', ORO = '#facc15';
const capa = { position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(6,24,18,.88)', color: '#f8fafc', overflowY: 'auto', display: 'flex', padding: 16, boxSizing: 'border-box' };
const tarjeta = { margin: 'auto', width: 'min(880px, 100%)', boxSizing: 'border-box', background: 'linear-gradient(180deg,#0f3d2e,#0b2a20)', border: '3px solid #facc15', borderRadius: 22, padding: '20px 22px', boxShadow: '0 12px 40px rgba(0,0,0,.6)' };
const btn = { border: 0, borderRadius: 12, padding: '10px 16px', font: '800 16px "Segoe UI", sans-serif', cursor: 'pointer', background: ORO, color: '#1a1300' };
const btn2 = { ...btn, background: 'rgba(255,255,255,.14)', color: '#fff' };

export default function EscapeCole({ onExit }) {
    const cont = useRef(null), motor = useRef(null);
    // el escape de Navidad del escape room, en español
    useState(() => { fijarTemaEscape('NAVIDAD'); fijarIdiomaEscape('es'); });
    const cole = useMemo(() => montarInstituto({ conAlumnos: false, escape: AULAS_ESCAPE }), []);
    const audio = useMemo(() => crearAudio(), []);
    const [sonido, setSonido] = useState(true);
    const { decir, subtitulo } = useNarrador(audio, sonido);

    const [fase, setFase] = useState('portada'); // portada | juego | reto | puerta | eleccion | batalla | victoria | derrota | fuera
    const [inicio, setInicio] = useState(0), [penal, setPenal] = useState(0), [ahora, setAhora] = useState(Date.now());
    const [letras, setLetras] = useState({}); // aula → letra (se consigue al abrir el regalo)
    const [abiertas, setAbiertas] = useState([]); // aulas con la puerta abierta (reto resuelto)
    const [extra, setExtra] = useState(0); // minutos regalados por las sorpresas
    const regalos3d = useRef(null);
    const [reto, setReto] = useState(null), [ganada, setGanada] = useState(null), [aviso, setAviso] = useState('');
    const [verLetras, setVerLetras] = useState(true);
    const [tactil, cambiarJoystick] = useJoystickVisible(); // también monitores interactivos que se anuncian como ratón
    const finRef = useRef(null);
    // ── Personalización y progreso con el código de profesor (?c=CÓDIGO) ──
    const [codigo, setCodigo] = useState(() => limpiarCodigo(new URLSearchParams(window.location.search).get('c')));
    const [cfgCodigo, setCfg] = useState(() => configEscape(null)); // frase, palabra y sorpresas (las del profe si hay código)
    // 🎁 regalos con las frases y preguntas que han enviado alumnos y profes y ha aprobado el administrador (?regalos=enviados)
    const [usarEnviados, setUsarEnviados] = useState(() => new URLSearchParams(window.location.search).get('regalos') === 'enviados');
    const [aprobados, setAprobados] = useState([]), [cfgEnviados, setCfgEnviados] = useState(null);
    const [verEnviar, setVerEnviar] = useState(() => new URLSearchParams(window.location.search).has('enviar'));
    const cfg = (usarEnviados && cfgEnviados) || cfgCodigo;
    const [estrellas, setEstrellas] = useState(0); // preguntas de regalo acertadas: cada una resta ESTRELLA_MS al tiempo final
    const [estadoCodigo, setEstadoCodigo] = useState(codigo ? 'cargando' : ''); // '' | cargando | ok | malo
    const [codigoInput, setCodigoInput] = useState('');
    const [grupo, setGrupo] = useState(''), [grupoOtro, setGrupoOtro] = useState('');
    const [partida, setPartida] = useState(null), [cargandoPartida, setCargandoPartida] = useState(false), [errorGrupo, setErrorGrupo] = useState('');
    const [editor, setEditor] = useState(() => new URLSearchParams(window.location.search).has('revisar')), [guardado, setGuardado] = useState(''); // ?revisar=1: desde la campana del admin
    const [tiempoReal, setTiempoReal] = useState(0), [tiempoFin, setTiempoFin] = useState(0), [verHonor, setVerHonor] = useState(false); // tiempo con el que escaparon · ver el cuadro de honor
    const grupoFinal = grupo === 'OTRO' ? grupoOtro.trim() : grupo;
    const quedan = inicio ? Math.max(0, (MINUTOS + extra) * 60000 - (ahora - inicio) - penal) : MINUTOS * 60000;
    const pendientes = abiertas.filter(a => !letras[a]); // puertas abiertas con el regalo sin abrir
    const n = Object.keys(letras).length;

    // ── Motor 3D ──
    const alCerrojo = useRef(() => { }), alRegalo = useRef(() => { });
    useEffect(() => {
        let m = null;
        try {
            m = crearCole(cont.current, cole, { onCerrojo: id => alCerrojo.current(id) });
            motor.current = m;
            regalos3d.current = crearRegalos(m, cole.regalos || [], aula => alRegalo.current(aula));
            if (import.meta.env.DEV) window.__escape = m;
        } catch (e) { console.error(e); }
        return () => { regalos3d.current?.quitar(); regalos3d.current = null; m?.destruir(); motor.current = null; quitarNieve(); };
    }, [cole]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => { audio.cerrar?.(); }, [audio]);
    useEffect(() => { audio.silencio?.(!sonido); }, [sonido, audio]);
    // con un reto o la batalla delante, el 3D se para (dos cosas pesadas a la vez van mal en los portátiles del aula)
    useEffect(() => { motor.current?.pausar(['reto', 'puerta', 'eleccion', 'batalla', 'portada'].includes(fase)); }, [fase]);

    // reloj
    useEffect(() => {
        if (!inicio || ['victoria', 'fuera', 'derrota'].includes(fase)) return undefined;
        const t = setInterval(() => setAhora(Date.now()), 500); return () => clearInterval(t);
    }, [inicio, fase]);
    useEffect(() => { // se acabó el tiempo: el Grinch sale a por vosotros (batalla con menos vidas)
        if (inicio && quedan <= 0 && ['juego', 'reto', 'puerta'].includes(fase)) { finRef.current = 'agotado'; setReto(null); setFase('eleccion'); decir('agotado'); }
    }, [quedan, inicio, fase, decir]);
    useEffect(() => { if (!aviso) return undefined; const t = setTimeout(() => setAviso(''), 4500); return () => clearTimeout(t); }, [aviso]);

    // el escape del profesor (frase y sorpresas)
    useEffect(() => {
        if (!codigo) return undefined;
        let vivo = true; setEstadoCodigo('cargando');
        (async () => {
            try {
                if (!(await existeCodigo(codigo))) { if (vivo) setEstadoCodigo('malo'); return; }
                const g = await leerEscape(codigo);
                if (!vivo) return;
                setCfg(configEscape(g)); setEstadoCodigo('ok');
            } catch (e) { if (vivo) setEstadoCodigo('malo'); }
        })();
        return () => { vivo = false; };
    }, [codigo]);
    useEffect(() => {
        let vivo = true;
        enviosAprobados().then(l => { if (!vivo) return; setAprobados(l); setCfgEnviados(configAlumnos(l)); }).catch(() => { });
        return () => { vivo = false; };
    }, []);
    // la partida guardada del grupo elegido
    useEffect(() => {
        setPartida(null); setErrorGrupo('');
        if (estadoCodigo !== 'ok' || !idGrupo(grupoFinal)) return undefined;
        let vivo = true; setCargandoPartida(true);
        const t = setTimeout(() => {
            leerPartida(codigo, grupoFinal).then(p => { if (vivo) setPartida(p); }).catch(() => { }).finally(() => { if (vivo) setCargandoPartida(false); });
        }, grupo === 'OTRO' ? 600 : 0);
        return () => { vivo = false; clearTimeout(t); };
    }, [codigo, estadoCodigo, grupoFinal, grupo]);
    const usarCodigo = async () => {
        const c = limpiarCodigo(codigoInput); if (c.length < 3) return;
        setCodigo(c);
        if (window.location.pathname === '/escapecole') window.history.replaceState(window.history.state, '', `/escapecole?c=${c}`);
    };
    // guardar el progreso: al abrir puertas o regalos, cada 20 s y al ganar
    const guardando = useRef(false);
    const guardarAhora = (fin = false) => {
        if (!codigo || estadoCodigo !== 'ok' || !idGrupo(grupoFinal) || !inicio || guardando.current) return;
        guardando.current = true;
        guardarPartida(codigo, grupoFinal, { abiertas, regalos: Object.keys(letras), usado: Date.now() - inicio, penal, extra, estrellas, fin })
            .then(() => setGuardado(new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })))
            .catch(e => console.warn('No se pudo guardar la partida', e)).finally(() => { guardando.current = false; });
    };
    const guardarRef = useRef(guardarAhora); guardarRef.current = guardarAhora;
    useEffect(() => { if (inicio) guardarRef.current(); }, [abiertas.length, n, extra, estrellas, inicio]);
    useEffect(() => {
        if (!inicio || !['juego', 'reto', 'puerta'].includes(fase)) return undefined;
        const t = setInterval(() => guardarRef.current(), 20000); return () => clearInterval(t);
    }, [inicio, fase]);

    alCerrojo.current = id => {
        if (fase !== 'juego') return;
        if (id === 'salida') {
            if (n < RETOS.length) { setAviso(`🔒 La puerta del instituto está cerrada con un candado de ${cfg.palabra.length} letras. Os faltan ${RETOS.length - n}.`); audio.fallo?.(); return; }
            setFase('puerta'); decir('candado'); return;
        }
        const r = retoDeAula(id); if (!r || letras[id]) return;
        setReto(r); setFase('reto');
        decir(n === RETOS.length - 1 ? 'ultima_sala' : `sala_${Math.min(3, n + 1)}`);
    };
    const empezar = (seguir = null) => {
        if (codigo && estadoCodigo === 'ok' && grupoFinal) { const v = validarNombre(grupoFinal); if (!v.ok) { setErrorGrupo(v.mensaje); return; } }
        audio.desbloquear?.(); audio.musica?.(true, 'suspense'); audio.puertaCerrada?.();
        if (seguir) { // se sigue donde se dejó: puertas y regalos abiertos, tiempo jugado y penalizaciones
            const ab = (seguir.abiertas || []).filter(a => retoDeAula(a)), rg = (seguir.regalos || []).filter(a => ab.includes(a));
            ab.forEach(a => motor.current?.desbloquear(a));
            rg.forEach(a => { const r = retoDeAula(a); regalos3d.current?.abrir(a, cfg.sorpresas[a].emoji, letraDe(r, cfg.palabra)); });
            setAbiertas(ab); setLetras(Object.fromEntries(rg.map(a => [a, letraDe(retoDeAula(a), cfg.palabra)])));
            setPenal(seguir.penal || 0); setExtra(seguir.extra || 0); setEstrellas(seguir.estrellas || 0);
            const t0 = Date.now() - (seguir.usado || 0); setInicio(t0); setAhora(Date.now()); setFase('juego');
            setAviso(`💾 Seguís donde lo dejasteis: ${rg.length} de ${RETOS.length} letras.`);
        } else { setInicio(Date.now()); setAhora(Date.now()); setFase('juego'); decir('intro', 900); }
    };
    const resuelto = r => {
        motor.current?.desbloquear(r.aula); audio.puerta?.(); audio.acierto?.();
        setAbiertas(a => (a.includes(r.aula) ? a : [...a, r.aula])); setReto(null); setFase('juego'); decir('abierta');
        setAviso(`🔓 ¡Puerta de ${nombreClase(r.aula)} abierta! Entrad y pulsad el regalo que hay junto a la pizarra.`);
    };
    // el regalo: se abre la tapa, sale la sorpresa y se consigue la letra
    alRegalo.current = aula => {
        const r = retoDeAula(aula); if (!r || fase !== 'juego' || letras[aula] || ganada) return;
        const h = motor.current?.interno?.cabeza(), sala = h && motor.current.interno.col2d.enSala(h.x, h.z);
        if (sala?.id !== aula) { setAviso('🎁 Entrad en el aula para abrir el regalo.'); return; }
        const sorpresa = cfg.sorpresas[aula] || r.sorpresa;
        regalos3d.current?.abrir(aula, sorpresa.emoji, letraDe(r, cfg.palabra)); audio.acierto?.();
        setTimeout(() => {
            setGanada({ ...r, sorpresa, paso: sorpresa.pregunta ? 'pregunta' : 'letra' }); audio.victoria?.();
            if (!sorpresa.pregunta) setLetras(l => ({ ...l, [aula]: letraDe(r, cfg.palabra) }));
            if (sorpresa.efecto === 'tiempo') setExtra(x => x + 1);
        }, 1300);
    };
    const preguntaRespondida = ok => {
        if (!ganada) return;
        if (ok) { setEstrellas(e => e + 1); audio.acierto?.(); } else audio.fallo?.();
        setLetras(l => ({ ...l, [ganada.aula]: letraDe(ganada, cfg.palabra) })); setGanada(g => ({ ...g, paso: 'letra', acierto: ok }));
    };
    const fallo = () => { setPenal(p => p + PENAL); audio.fallo?.(); };

    // solo en desarrollo: todas las letras de golpe (para probar la puerta y la batalla)
    if (import.meta.env.DEV) window.__escapeLetras = () => { RETOS.forEach(r => { motor.current?.desbloquear(r.aula); regalos3d.current?.abrir(r.aula, cfg.sorpresas[r.aula].emoji, letraDe(r, cfg.palabra)); }); setAbiertas(AULAS_ESCAPE); setLetras(Object.fromEntries(RETOS.map(r => [r.aula, letraDe(r, cfg.palabra)]))); };
    if (import.meta.env.DEV) window.__escapeRegalo = aula => { const r = retoDeAula(aula), so = cfg.sorpresas[aula]; regalos3d.current?.abrir(aula, so.emoji, letraDe(r, cfg.palabra)); setGanada({ ...r, sorpresa: so, paso: so.pregunta ? 'pregunta' : 'letra' }); };
    const nombreAula = id => cole.salas.find(s => s.id === id)?.nombre?.replace(/^Aula /, '') || id;
    const nombreClase = id => (id === 'aula' ? '3º A' : nombreAula(id));

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#bfe0f5', fontFamily: '"Segoe UI", sans-serif', overflow: 'hidden', userSelect: 'none' }}>
            <style>{cssTema()}</style>
            <div ref={cont} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />

            {/* barra de arriba: salir, reloj, letras y sonido */}
            {fase !== 'portada' && (
                <div style={{ position: 'absolute', top: 10, left: 10, right: 10, zIndex: 10, display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap', pointerEvents: 'none' }}>
                    <button style={{ ...btn2, background: 'rgba(15,23,42,.85)', pointerEvents: 'auto' }} onClick={() => { audio.cerrar?.(); onExit?.(); }}>← Salir</button>
                    <div style={{ ...btn2, background: quedan < 5 * 60000 ? ROJO : 'rgba(15,23,42,.85)', fontSize: 20, pointerEvents: 'auto' }}>⏱ {mmss(quedan)}</div>
                    <button aria-expanded={verLetras} style={{ ...btn2, background: 'rgba(15,23,42,.85)', pointerEvents: 'auto' }} onClick={() => setVerLetras(v => !v)}>🎁 {n}/{RETOS.length}</button>
                    {estrellas > 0 && <div title={`Cada estrella resta ${ESTRELLA_MS / 1000} s al tiempo final`} style={{ ...btn2, background: 'rgba(15,23,42,.85)', color: ORO, pointerEvents: 'auto' }}>⭐ {estrellas}</div>}
                    <button aria-label={sonido ? 'Quitar el sonido' : 'Poner el sonido'} style={{ ...btn2, background: 'rgba(15,23,42,.85)', pointerEvents: 'auto' }} onClick={() => setSonido(v => !v)}>{sonido ? '🔊' : '🔇'}</button>
                    {fase === 'fuera' && <button style={{ ...btn2, background: 'rgba(15,23,42,.85)', pointerEvents: 'auto' }} onClick={() => setVerHonor(true)}>🏆 Cuadro de honor</button>}
                    {guardado && <div title={`Partida de ${grupoFinal} guardada con el código ${codigo}`} style={{ ...btn2, background: 'rgba(21,128,61,.85)', fontSize: 14, padding: '8px 12px', pointerEvents: 'auto' }}>💾 {grupoFinal} · {guardado}</div>}
                    {verLetras && (
                        <div style={{ flexBasis: '100%', display: 'flex', gap: 6, flexWrap: 'wrap', pointerEvents: 'auto' }}>
                            {RETOS.map(r => (
                                <div key={r.aula} title={r.titulo} style={{ background: letras[r.aula] ? VERDE : abiertas.includes(r.aula) ? '#b45309' : 'rgba(15,23,42,.82)', color: '#fff', borderRadius: 10, padding: '5px 9px', fontWeight: 800, fontSize: 14 }}>
                                    {r.emoji} {nombreClase(r.aula)} {letras[r.aula] ? <span style={{ color: ORO, fontSize: 17 }}>· {letras[r.aula]}</span> : abiertas.includes(r.aula) ? '🎁' : '🔒'}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {fase === 'juego' && !ganada && (
                <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', zIndex: 10, maxWidth: 'calc(100vw - 24px)', background: 'rgba(15,23,42,.82)', color: '#fff', borderRadius: 12, padding: '8px 14px', fontSize: 15, textAlign: 'center' }}>
                    {pendientes.length ? `🎁 Falta abrir el regalo de ${pendientes.map(nombreClase).join(', ')}: entrad en el aula y pulsadlo.`
                        : n < RETOS.length ? '🎄 Recorred las dos plantas y pulsad la puerta con candado de cada clase. W A S D o flechas para andar.' : '🔑 ¡Tenéis todas las letras! Id a la puerta principal del instituto.'}
                </div>
            )}
            {aviso && <div role="status" style={{ position: 'absolute', top: 120, left: '50%', transform: 'translateX(-50%)', zIndex: 12, background: '#fff7ed', color: '#7c2d12', border: '2px solid #fdba74', borderRadius: 12, padding: '10px 16px', fontWeight: 700, maxWidth: 'calc(100vw - 32px)' }}>{aviso}</div>}
            {tactil && fase === 'juego' && <Joystick alMover={(x, y) => motor.current?.joystick(x, y)} />}
            {fase === 'juego' && <BotonJoystick ver={tactil} onCambiar={() => { motor.current?.joystick(0, 0); cambiarJoystick(); }} />}
            <Subtitulo texto={subtitulo} />

            {fase === 'portada' && (
                <div style={capa}>
                    <div style={{ ...tarjeta, textAlign: 'center' }}>
                        <div style={{ fontSize: 64 }}>🎄🏫❄️</div>
                        <h1 style={{ margin: '6px 0', color: ORO }}>Escape de Navidad en el instituto</h1>
                        <p style={{ fontSize: 18, lineHeight: 1.5 }}>¡El Grinch ha cerrado el instituto con todos dentro! En las {RETOS.length} clases del instituto ha escondido un regalo.
                            Pulsad la puerta de cada clase y resolved su reto, en el orden que queráis. Dentro, abrid el regalo: hay una sorpresa… y una letra. Con todas, en la puerta principal os dirán cómo ordenarlas para formar la clave secreta…
                            pero el Grinch os estará esperando. Tenéis <b>{MINUTOS} minutos</b>. Si fuera nieva… ¡salid a disfrutarla!</p>
                        <p style={{ fontSize: 15, opacity: 0.85 }}>Cada fallo resta {PENAL / 1000} s. Se juega con la clase delante del monitor: uno anda (W A S D o el joystick) y todos resuelven.</p>
                        {/* código de profesor: su frase y sus sorpresas + guardar la partida de cada clase */}
                        <div style={{ background: 'rgba(0,0,0,.28)', borderRadius: 14, padding: '12px 14px', margin: '6px 0 14px', textAlign: 'left' }}>
                            {!codigo || estadoCodigo === 'malo' ? (<>
                                <div style={{ fontWeight: 800 }}>💾 ¿Tenéis código de profesor?</div>
                                <div style={{ fontSize: 14, opacity: 0.85, margin: '2px 0 8px' }}>Con él se juega con las sorpresas de vuestro profe y cada clase guarda su progreso para seguir otro día.</div>
                                {estadoCodigo === 'malo' && <div style={{ color: '#fca5a5', fontSize: 14, marginBottom: 6 }}>No existe el código «{codigo}».</div>}
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    <input aria-label="Código de profesor" value={codigoInput} maxLength={16} placeholder="Código" onChange={e => setCodigoInput(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && usarCodigo()}
                                        style={{ flex: 1, minWidth: 140, borderRadius: 10, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '9px 10px', fontSize: 16, userSelect: 'text' }} />
                                    <button style={btn2} onClick={usarCodigo}>Usar</button>
                                </div>
                            </>) : estadoCodigo === 'cargando' ? <div>Cargando el escape de {codigo}…</div> : (<>
                                <div style={{ fontWeight: 800 }}>💾 Escape del código <span style={{ color: ORO }}>{codigo}</span>{cfgCodigo.propia ? ' · sorpresas de vuestro profe' : ''}</div>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
                                    <span>Somos:</span>
                                    <select aria-label="Grupo" value={grupo} onChange={e => setGrupo(e.target.value)} style={{ borderRadius: 10, padding: '8px 10px', fontSize: 16, background: '#0b2a20', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }}>
                                        <option value="">— elegid vuestra clase —</option>
                                        {RETOS.map(r => <option key={r.aula} value={nombreClase(r.aula)}>{nombreClase(r.aula)}</option>)}
                                        <option value="OTRO">Otro grupo…</option>
                                    </select>
                                    {grupo === 'OTRO' && <input aria-label="Nombre del grupo" value={grupoOtro} maxLength={20} placeholder="Nombre del grupo" onChange={e => setGrupoOtro(e.target.value)}
                                        style={{ borderRadius: 10, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '8px 10px', fontSize: 16, userSelect: 'text' }} />}
                                </div>
                                {errorGrupo && <div style={{ color: '#fca5a5', fontSize: 14, marginTop: 6 }}>{errorGrupo}</div>}
                                {!grupoFinal && <div style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }}>Si no elegís la clase, se juega sin guardar.</div>}
                                {cargandoPartida && <div style={{ fontSize: 14, marginTop: 6 }}>Buscando vuestra partida…</div>}
                                {partida && !partida.fin && <div style={{ fontSize: 15, marginTop: 8, color: '#86efac' }}>Tenéis una partida guardada: {(partida.regalos || []).length} de {RETOS.length} letras y {mmss(Math.max(0, (MINUTOS + (partida.extra || 0)) * 60000 - partida.usado - partida.penal))} por jugar.</div>}
                                {partida?.fin && <div style={{ fontSize: 15, marginTop: 8, color: '#86efac' }}>🏆 ¡Esta clase ya escapó del instituto! Podéis volver a jugar desde el principio.</div>}
                            </>)}
                        </div>
                        {cfgEnviados && (
                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.28)', borderRadius: 12, padding: '8px 12px', margin: '0 0 12px', fontSize: 15, cursor: 'pointer' }}>
                                <input type="checkbox" checked={usarEnviados} onChange={e => setUsarEnviados(e.target.checked)} />
                                🎁 Regalos con las frases y preguntas enviadas por alumnos y profes ({aprobados.length} aprobada{aprobados.length === 1 ? '' : 's'})
                            </label>
                        )}
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                            {partida && !partida.fin && <button style={{ ...btn, fontSize: 20, padding: '14px 26px' }} onClick={() => empezar(partida)}>▶ Continuar la partida</button>}
                            <button style={{ ...(partida && !partida.fin ? btn2 : btn), fontSize: 20, padding: '14px 26px' }} disabled={estadoCodigo === 'cargando' || cargandoPartida} onClick={() => empezar()}>{partida ? '↺ Empezar de nuevo' : '▶ Empezar'}</button>
                            <button style={btn2} onClick={onExit}>← Volver</button>
                            <button style={btn2} onClick={() => setVerHonor(true)}>🏆 Cuadro de honor</button>
                        </div>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginTop: 12 }}>
                            <button style={{ ...btn2, fontSize: 14, padding: '8px 12px', background: 'transparent', textDecoration: 'underline' }} onClick={() => setEditor(true)}>✏️ Soy profesor: personalizar las sorpresas y sus preguntas</button>
                            <button style={{ ...btn2, fontSize: 14, padding: '8px 12px', background: 'transparent', textDecoration: 'underline' }} disabled={estadoCodigo === 'cargando'}
                                onClick={() => import('./guiaEscapeCole').then(m => m.descargarGuiaEscapeCole({ ...cfg, nombreClase, codigo: estadoCodigo === 'ok' ? codigo : '' })).catch(e => { console.error(e); setAviso('No se pudo crear la guía en PDF.'); })}>📄 Guía del profesor (PDF, con soluciones)</button>
                            <button style={{ ...btn2, fontSize: 14, padding: '8px 12px', background: 'transparent', textDecoration: 'underline' }} disabled={estadoCodigo === 'cargando'}
                                onClick={() => import('./guiaEscapeCole').then(m => m.descargarResumenPruebasEscapeCole({ ...cfg, nombreClase, codigo: estadoCodigo === 'ok' ? codigo : '' })).catch(e => { console.error(e); setAviso('No se pudo crear el resumen en PDF.'); })}>📄 Solo las pruebas (1 cara)</button>
                            <button style={{ ...btn2, fontSize: 14, padding: '8px 12px', background: 'transparent', textDecoration: 'underline' }} onClick={() => setVerEnviar(true)}>✉️ Enviar una frase y una pregunta para los regalos</button>
                        </div>
                    </div>
                </div>
            )}

            {verEnviar && <EnviarFraseEscape onCerrar={() => setVerEnviar(false)} />}
            {editor && <EditorEscapeCole nombreClase={nombreClase} abrirEnvios={new URLSearchParams(window.location.search).has('revisar')} onCerrar={() => setEditor(false)}
                onGuardado={(c, g) => { setCfg(configEscape(g)); if (c !== codigo) { setCodigo(c); if (window.location.pathname === '/escapecole') window.history.replaceState(window.history.state, '', `/escapecole?c=${c}`); } }} />}

            {fase === 'reto' && reto && (
                <div style={capa}>
                    <div style={tarjeta}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                            <h2 style={{ margin: 0, flex: 1, color: ORO }}>{reto.emoji} {nombreClase(reto.aula)} · {reto.titulo}</h2>
                            <button style={btn2} onClick={() => { setReto(null); setFase('juego'); }}>Salir del reto</button>
                        </div>
                        <p style={{ fontSize: 17, lineHeight: 1.45, marginTop: 4 }}>{reto.texto}</p>
                        {reto.tipo === 'JUEGO'
                            ? <SalaJuego prueba={{ id: `escape-${reto.aula}`, tipo: 'JUEGO', juego: reto.juego, cfg: reto.cfg }} onResuelto={() => resuelto(reto)} onFallo={fallo} />
                            : <RetoPreguntas key={reto.aula} reto={reto} onResuelto={() => resuelto(reto)} onFallo={fallo} audio={audio} />}
                    </div>
                </div>
            )}

            {ganada && fase === 'juego' && (
                <div style={capa}>
                    <div style={{ ...tarjeta, textAlign: 'center' }}>
                        <Confeti />
                        <div className="eh-flota" style={{ fontSize: 84, lineHeight: 1 }}>{ganada.sorpresa.emoji}</div>
                        <h2 style={{ margin: '4px 0', color: ORO }}>¡Sorpresa! {ganada.sorpresa.titulo}</h2>
                        <p style={{ fontSize: 18, lineHeight: 1.45, margin: '6px auto', maxWidth: 620 }}>{ganada.sorpresa.texto}</p>
                        {ganada.sorpresa.efecto === 'tiempo' && <p style={{ fontSize: 20, fontWeight: 900, color: '#86efac', margin: 4 }}>⏱ +1 minuto</p>}
                        {ganada.paso === 'pregunta' ? <PreguntaRegalo key={ganada.aula} pregunta={ganada.sorpresa.pregunta} btn={btn} onFin={preguntaRespondida} /> : (<>
                            {ganada.acierto !== undefined && <p style={{ fontSize: 17, fontWeight: 800, color: ganada.acierto ? '#86efac' : '#fca5a5', margin: 4 }}>{ganada.acierto ? `⭐ ¡Estrella ganada! Lleváis ${estrellas}: ${estrellas * ESTRELLA_MS / 1000} s menos al final.` : 'Esta vez sin estrella… ¡pero la letra es vuestra!'}</p>}
                            <div style={{ fontSize: 15, opacity: 0.85, marginTop: 8 }}>Y en el fondo del regalo de {nombreClase(ganada.aula)}, la letra:</div>
                            <div style={{ fontSize: 100, fontWeight: 900, color: ORO, lineHeight: 1.1, margin: '4px 0 8px' }}>{letraDe(ganada, cfg.palabra)}</div>
                            <p style={{ fontSize: 17 }}>Apuntad esta letra: es la de <b>{nombreClase(ganada.aula)}</b>. Lleváis {n} de {RETOS.length}.</p>
                            <button style={btn} onClick={() => setGanada(null)}>Seguir</button>
                        </>)}
                    </div>
                </div>
            )}

            {fase === 'puerta' && <PuertaFinal frase={cfg.frase} palabra={cfg.palabra} letras={letras} nombreClase={nombreClase} onCerrar={() => setFase('juego')}
                onError={() => { setPenal(p => p + PENAL_PUERTA); audio.fallo?.(); decir('candado_error'); }}
                onAbierta={() => { audio.acierto?.(); setFase('eleccion'); decir('batalla'); }} />}

            {(fase === 'eleccion' || fase === 'batalla') && (
                <Batalla agotado={finRef.current === 'agotado'} regalos={n} audio={audio} decir={decir} elegir={fase === 'eleccion'} onElegido={() => setFase('batalla')}
                    onVictoria={() => {
                        const real = Date.now() - inicio + penal; setTiempoReal(real); setTiempoFin(Math.max(0, real - estrellas * ESTRELLA_MS)); setFase('victoria'); audio.musica?.(false); audio.victoria?.(); decir('victoria');
                        motor.current?.desbloquear('salida'); ponerNieve(motor.current); guardarRef.current(true);
                    }}
                    onDerrota={() => { setFase('derrota'); audio.musica?.(false); decir('derrota'); }} />
            )}

            {fase === 'victoria' && (
                <div style={capa}>
                    <div style={{ ...tarjeta, textAlign: 'center' }}>
                        <Confeti />
                        <div style={{ fontSize: 70 }}>🎅🎄❄️</div>
                        <h1 style={{ margin: 0, color: ORO }}>¡Habéis salvado la Navidad!</h1>
                        <p style={{ fontSize: 19 }}>El Grinch ha huido y la puerta del instituto está abierta. {tiempoFin ? (estrellas > 0
                            ? <>Tiempo: {mmss(tiempoReal)} − ⭐ {estrellas} × {ESTRELLA_MS / 1000} s = <b style={{ color: ORO }}>{mmss(tiempoFin)}</b>.</>
                            : <>Tiempo: <b style={{ color: ORO }}>{mmss(tiempoFin)}</b>.</>) : ''}</p>
                        {tiempoFin > 0 && <CuadroHonor codigo={estadoCodigo === 'ok' ? codigo : ''} tiempo={tiempoFin} estrellas={estrellas} nombreInicial={grupoFinal} />}
                        <p style={{ fontSize: 17 }}>Fuera está nevando: salid por la puerta principal y disfrutad de la nieve.</p>
                        <button style={{ ...btn, fontSize: 20 }} onClick={() => setFase('fuera')}>❄️ Salir a la nieve</button>
                    </div>
                </div>
            )}
            {verHonor && (
                <div style={{ ...capa, zIndex: 30 }} onClick={e => e.target === e.currentTarget && setVerHonor(false)}>
                    <div style={{ ...tarjeta, textAlign: 'center' }}>
                        <CuadroHonor codigo={estadoCodigo === 'ok' ? codigo : ''} />
                        <button style={{ ...btn2, marginTop: 12 }} onClick={() => setVerHonor(false)}>Cerrar</button>
                    </div>
                </div>
            )}
            {fase === 'derrota' && (
                <div style={capa}>
                    <div style={{ ...tarjeta, textAlign: 'center' }}>
                        <div style={{ fontSize: 70 }}>😈🎁</div>
                        <h1 style={{ margin: 0, color: '#86efac' }}>El Grinch se ha escapado con los regalos…</h1>
                        <p style={{ fontSize: 18 }}>Pero todavía podéis alcanzarlo.</p>
                        <button style={{ ...btn, fontSize: 20 }} onClick={() => { finRef.current = null; audio.musica?.(true, 'batalla'); setFase('eleccion'); decir('batalla'); }}>⚔️ Revancha</button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── 🏆 Cuadro de honor: los equipos que han escapado, del más rápido al más lento ──
// Con código de profesor, el de su escape; sin código, el general de Pikt. Con «tiempo», deja apuntarse al equipo que acaba de ganar.
function CuadroHonor({ codigo = '', tiempo = 0, estrellas = 0, nombreInicial = '' }) {
    const [lista, setLista] = useState(null);
    const [nombre, setNombre] = useState(nombreInicial), [jugadores, setJugadores] = useState('');
    const [estado, setEstado] = useState(''), [error, setError] = useState(''), [puesto, setPuesto] = useState(null), [mio, setMio] = useState(null);
    const cargar = () => leerHonor(codigo).then(setLista).catch(() => setLista([]));
    useEffect(() => { cargar(); }, [codigo]); // eslint-disable-line react-hooks/exhaustive-deps
    const guardar = async () => {
        const nom = nombre.trim(), v = validarNombre(nom);
        if (!v.ok) { setError(v.mensaje.replace('tu nombre', 'el nombre del equipo')); return; }
        const js = jugadores.split(/[,;\n]+/).map(j => j.trim()).filter(Boolean);
        for (const j of js) { const w = validarNombre(j); if (!w.ok) { setError(`«${j}»: ${w.mensaje}`); return; } }
        setEstado('guardando'); setError('');
        try {
            setPuesto(await guardarHonor(codigo, { nombre: nom, jugadores: js, tiempo, estrellas }));
            setMio({ nombre: nom, tiempo: Math.round(tiempo) }); setEstado('hecho'); cargar();
        } catch (e) { console.warn(e); setEstado(''); setError('No se ha podido guardar. Probad otra vez.'); }
    };
    const campo = { borderRadius: 10, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(0,0,0,.3)', color: '#fff', padding: '9px 10px', fontSize: 16, userSelect: 'text', boxSizing: 'border-box', width: '100%', fontFamily: 'inherit' };
    const medalla = i => ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
    return (
        <div style={{ background: 'rgba(0,0,0,.28)', borderRadius: 14, padding: '12px 14px', margin: '10px 0', textAlign: 'left' }}>
            <h2 style={{ margin: '0 0 8px', color: ORO, textAlign: 'center', fontSize: 22 }}>🏆 Cuadro de honor <span style={{ fontSize: 15, opacity: 0.85 }}>{codigo ? `· código ${codigo}` : '· todo Pikt'}</span></h2>
            {tiempo > 0 && estado !== 'hecho' && (
                <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
                    <div style={{ fontWeight: 800 }}>Apuntaos con vuestro tiempo ({mmss(tiempo)}):</div>
                    <input aria-label="Nombre del equipo" value={nombre} maxLength={40} placeholder="Nombre del equipo o de la clase" onChange={e => setNombre(e.target.value)} style={campo} />
                    <textarea aria-label="Jugadores" value={jugadores} rows={2} maxLength={600} placeholder="Jugadores (opcional), separados por comas: Ana, Luis, Marta…" onChange={e => setJugadores(e.target.value)} style={{ ...campo, resize: 'vertical' }} />
                    {error && <div style={{ color: '#fca5a5', fontSize: 14 }}>{error}</div>}
                    <button style={{ ...btn, justifySelf: 'center' }} disabled={estado === 'guardando' || !nombre.trim()} onClick={guardar}>{estado === 'guardando' ? 'Guardando…' : '💾 Guardar en el cuadro de honor'}</button>
                </div>
            )}
            {estado === 'hecho' && <div style={{ textAlign: 'center', fontWeight: 800, color: '#86efac', marginBottom: 10 }}>✅ ¡Guardado!{puesto ? ` Estáis en el puesto ${puesto}.` : ''}</div>}
            {lista === null ? <div style={{ textAlign: 'center', opacity: 0.8 }}>Cargando…</div>
                : !lista.length ? <div style={{ textAlign: 'center', opacity: 0.8 }}>Todavía no hay nadie. ¡Sed los primeros!</div>
                    : (
                        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
                            {lista.map((e, i) => {
                                const esMio = mio && e.nombre === mio.nombre && e.tiempo === mio.tiempo;
                                return (
                                    <li key={e.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: esMio ? 'rgba(250,204,21,.22)' : 'rgba(255,255,255,.07)', border: esMio ? `2px solid ${ORO}` : '2px solid transparent', borderRadius: 10, padding: '7px 10px' }}>
                                        <span style={{ width: 34, textAlign: 'center', fontSize: i < 3 ? 22 : 16, fontWeight: 900 }}>{medalla(i)}</span>
                                        <span style={{ flex: 1, minWidth: 0 }}>
                                            <b>{e.nombre}</b>{e.estrellas > 0 && <span style={{ color: ORO, fontSize: 13 }}> · ⭐ {e.estrellas}</span>}
                                            {e.jugadores?.length > 0 && <span style={{ display: 'block', fontSize: 13, opacity: 0.8, overflowWrap: 'anywhere' }}>{e.jugadores.join(', ')}</span>}
                                        </span>
                                        <span style={{ fontWeight: 900, color: ORO, fontSize: 18 }}>⏱ {mmss(e.tiempo)}</span>
                                        {e.fecha?.toDate && <span style={{ fontSize: 12, opacity: 0.7 }}>{e.fecha.toDate().toLocaleDateString('es-ES')}</span>}
                                    </li>
                                );
                            })}
                        </ol>
                    )}
        </div>
    );
}

// ── Reto de preguntas (cuerpo humano, provincias, verbos): n aciertos ──────────
function RetoPreguntas({ reto, onResuelto, onFallo, audio }) {
    const [q, setQ] = useState(() => preguntaDeReto(reto));
    const [ok, setOk] = useState(0), [fb, setFb] = useState(null);
    const responder = i => {
        if (fb) return;
        const bien = i === q.correcta; setFb({ ok: bien, elegida: i });
        if (bien) audio.acierto?.(); else onFallo();
        setTimeout(() => {
            const total = ok + (bien ? 1 : 0); setOk(total);
            if (total >= reto.aciertos) { onResuelto(); return; }
            setFb(null); setQ(preguntaDeReto(reto));
        }, bien ? 900 : 1700);
    };
    return (
        <div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', margin: '4px 0 10px' }}>
                {Array.from({ length: reto.aciertos }, (_, i) => <span key={i} style={{ fontSize: 26, filter: i < ok ? 'none' : 'grayscale(1) opacity(.35)' }}>⭐</span>)}
            </div>
            <TarjetaPregunta pregunta={q} feedback={fb} onResponder={responder} color={ORO} />
        </div>
    );
}

// ── Puerta principal: el orden de las letras ───────────────────────────────────
function PuertaFinal({ frase, palabra: PALABRA, letras, nombreClase, onCerrar, onError, onAbierta }) {
    // el orden lo dicen las aulas: la 1.ª letra es la de tal clase, la 2.ª la de tal otra…
    const orden = useMemo(() => [...RETOS].sort((a, b) => a.letra - b.letra), []);
    const PALABRAS = useMemo(() => { let k = 0; return frase.split(' ').map(w => { const r = [k, w.length]; k += w.length; return r; }); }, []); // [inicio, largo]
    const [puestas, setPuestas] = useState([]); // aulas en el orden en que las colocan
    const [mal, setMal] = useState(false);
    const libres = RETOS.filter(r => !puestas.includes(r.aula));
    const poner = aula => { if (puestas.length < RETOS.length) { setPuestas(p => [...p, aula]); setMal(false); } };
    const probar = () => {
        const palabra = puestas.map(a => letras[a]).join('');
        if (palabra === PALABRA) onAbierta();
        else { setMal(true); onError(); setTimeout(() => { setPuestas([]); setMal(false); }, 1200); }
    };
    return (
        <div style={capa}>
            <div style={tarjeta}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 style={{ margin: 0, flex: 1, color: ORO }}>🚪 La puerta principal del instituto</h2>
                    <button style={btn2} onClick={onCerrar}>Volver</button>
                </div>
                <p style={{ fontSize: 17 }}>Un cartel del Grinch dice en qué orden van las letras: <i>«Primero la de {orden.slice(0, -1).map(r => nombreClase(r.aula)).join(', luego la de ')} y por último la de {nombreClase(orden[orden.length - 1].aula)}. ¡Jo, jo… ni lo intentéis!»</i> La clave es una frase de {frase.split(' ').length} {frase.includes(' ') ? 'palabras' : 'palabra'}.</p>
                <div className={mal ? 'eh-susto' : ''} style={{ display: 'flex', gap: 'clamp(12px,3vw,28px)', justifyContent: 'center', flexWrap: 'wrap', margin: '14px 0' }}>
                    {PALABRAS.map(([desde, largo], w) => ( // cada palabra de la frase en su fila (no se parte)
                        <div key={w} style={{ display: 'flex', gap: 5 }}>
                            {Array.from({ length: largo }, (_, j) => {
                                const i = desde + j, a = puestas[i];
                                return (
                                    <button key={i} onClick={() => a && setPuestas(p => p.filter((_, k) => k !== i))} style={{ width: 'clamp(34px,6vw,62px)', height: 'clamp(46px,8vw,76px)', borderRadius: 12, border: '3px dashed rgba(250,204,21,.6)', background: mal ? ROJO : a ? '#166534' : 'rgba(0,0,0,.35)', color: '#fff', fontSize: 'clamp(1.4rem,3.6vw,2.4rem)', fontWeight: 900, cursor: a ? 'pointer' : 'default', padding: 0 }}>
                                        {a ? letras[a] : ''}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>
                <p style={{ textAlign: 'center', margin: '4px 0 8px' }}>Tocad las letras de cada clase en orden:</p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                    {libres.map(r => (
                        <button key={r.aula} onClick={() => poner(r.aula)} style={{ ...btn2, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px 12px' }}>
                            <span style={{ fontSize: 28, color: ORO }}>{letras[r.aula]}</span><span style={{ fontSize: 13 }}>{nombreClase(r.aula)}</span>
                        </button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14 }}>
                    <button style={btn2} onClick={() => setPuestas([])}>🧹 Borrar</button>
                    <button style={{ ...btn, opacity: puestas.length === RETOS.length ? 1 : 0.5 }} disabled={puestas.length < RETOS.length} onClick={probar}>🔑 Abrir</button>
                </div>
            </div>
        </div>
    );
}

// ── Batalla final contra el Grinch: Six Seven o VaniLa ─────────────────────────
function palabraVanila() {
    const g = palabrasReto('es'), largos = [5, 6, 7].filter(k => g[k]?.length);
    const lista = g[largos[Math.floor(Math.random() * largos.length)]] || g[5];
    const palabra = lista[Math.floor(Math.random() * lista.length)], base = baseDe(palabra, 'es');
    let letras = [...base]; for (let k = 0; k < 30 && letras.join('') === base; k++) letras = barajar([...base]);
    return { palabra, base, letras, segundos: 30 };
}
function Batalla({ agotado, regalos = 0, audio, decir, elegir, onElegido, onVictoria, onDerrota }) {
    const [modo, setModo] = useState(null);
    const vidasIni = (agotado ? 1 : 3) + Math.floor(regalos / 3); // cada 3 regalos, una vida más (lo dice Papá Noel)
    const [hp, setHp] = useState(VIDAS_GRINCH), [vidas, setVidas] = useState(vidasIni), [estado, setEstado] = useState('idle');
    const [q, setQ] = useState(null), [fin, setFin] = useState(0), [ahora, setAhora] = useState(Date.now()), [fb, setFb] = useState(null);
    const [puestas, setPuestas] = useState([]);
    const nueva = m => { const p = (m || modo) === 'SIXSEVEN' ? preguntaSixSeven() : palabraVanila(); setQ(p); setFin(Date.now() + p.segundos * 1000); setFb(null); setPuestas([]); };
    const empezar = m => { setModo(m); setHp(VIDAS_GRINCH); setVidas(vidasIni); audio.musica?.(true, 'batalla'); onElegido(); nueva(m); };
    useEffect(() => { if (!q || fb) return undefined; const t = setInterval(() => setAhora(Date.now()), 200); return () => clearInterval(t); }, [q, fb]);
    const resolver = bien => {
        if (fb) return;
        setFb({ ok: bien });
        if (bien) {
            audio.golpe?.(); setEstado('golpe'); const h = hp - 1; setHp(h);
            if (h === 1) decir('golpe_final');
            if (h <= 0) { setEstado('muerto'); setTimeout(onVictoria, 1700); return; }
        } else {
            audio.fallo?.(); setEstado('ataque'); const v = vidas - 1; setVidas(v);
            if (v <= 0) { setEstado('victoria'); setTimeout(onDerrota, 1700); return; }
        }
        setTimeout(() => { setEstado('idle'); nueva(); }, bien ? 900 : 1500);
    };
    useEffect(() => { if (q && !fb && fin && ahora > fin) resolver(false); }); // se acabó el tiempo de la pregunta

    if (elegir) {
        return (
            <div style={capa}>
                <div style={{ ...tarjeta, textAlign: 'center' }}>
                    <Grinch estado="victoria" size={170} />
                    <h2 style={{ margin: '6px 0', color: '#86efac' }}>{agotado ? '¡Se acabó el tiempo! El Grinch os ha encontrado' : '¡La puerta se abre… y ahí está el Grinch!'}</h2>
                    <p style={{ fontSize: 18 }}>Para echarlo hay que acertarle {VIDAS_GRINCH} bolas de nieve. Con vuestros regalos tenéis {vidasIni} vidas. ¿Cómo queréis luchar?</p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button style={{ ...btn, fontSize: 20, padding: '16px 22px', background: '#ec4899', color: '#fff' }} onClick={() => empezar('SIXSEVEN')}>6️⃣7️⃣ Six Seven<br /><span style={{ fontSize: 14, fontWeight: 600 }}>cálculo mental con el 67</span></button>
                        <button style={{ ...btn, fontSize: 20, padding: '16px 22px', background: '#06b6d4', color: '#fff' }} onClick={() => empezar('VANILA')}>🔤 VaniLa<br /><span style={{ fontSize: 14, fontWeight: 600 }}>palabras con letras revueltas</span></button>
                    </div>
                </div>
            </div>
        );
    }
    const restante = q ? Math.max(0, fin - ahora) : 0;
    return (
        <div style={capa}>
            <div style={{ ...tarjeta, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.6fr)', gap: 16, alignItems: 'center', width: 'min(1000px, 100%)' }}>
                <div style={{ textAlign: 'center' }}>
                    <Grinch estado={estado} size={200} />
                    <div style={{ fontSize: 22, letterSpacing: 2 }}>{'💚'.repeat(Math.max(0, hp))}{'🖤'.repeat(VIDAS_GRINCH - Math.max(0, hp))}</div>
                    <div style={{ fontSize: 22, marginTop: 6 }}>{'❤️'.repeat(Math.max(0, vidas))}</div>
                </div>
                <div>
                    <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,.15)', overflow: 'hidden', marginBottom: 10 }}>
                        <div style={{ height: '100%', width: `${q ? restante / (q.segundos * 1000) * 100 : 0}%`, background: restante < 4000 ? ROJO : ORO, transition: 'width .2s linear' }} />
                    </div>
                    {modo === 'SIXSEVEN' && q && <TarjetaPregunta pregunta={{ ...q, detalle: q.texto, grande: true, texto: '6️⃣7️⃣ ¡Rápido! ¿Cuánto es?' }} feedback={fb && { ok: fb.ok, elegida: fb.ok ? q.correcta : -1 }} onResponder={i => resolver(i === q.correcta)} color="#ec4899" />}
                    {modo === 'VANILA' && q && (
                        <div className={fb && !fb.ok ? 'eh-susto' : ''} style={{ textAlign: 'center' }}>
                            <p style={{ fontSize: 18, margin: '0 0 10px' }}>🔤 Ordenad las letras para formar una palabra</p>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                                {q.letras.map((_, i) => <div key={i} style={{ width: 52, height: 58, borderRadius: 12, border: '2px dashed rgba(255,255,255,.4)', background: fb ? (fb.ok ? VERDE : ROJO) : 'rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, textTransform: 'uppercase' }}>{fb && !fb.ok ? q.base[i] : (q.letras[puestas[i]] || '')}</div>)}
                            </div>
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                                {q.letras.map((l, i) => (
                                    <button key={i} disabled={puestas.includes(i) || !!fb} onClick={() => {
                                        const p = [...puestas, i]; setPuestas(p);
                                        if (p.length === q.letras.length) resolver(p.map(k => q.letras[k]).join('') === q.base);
                                    }} style={{ width: 56, height: 58, borderRadius: 12, border: 0, fontSize: 30, fontWeight: 900, textTransform: 'uppercase', cursor: 'pointer', background: puestas.includes(i) ? 'rgba(255,255,255,.08)' : 'linear-gradient(180deg,#a5f3fc,#06b6d4)', color: puestas.includes(i) ? 'transparent' : '#083344' }}>{l}</button>
                                ))}
                            </div>
                            <button style={{ ...btn2, marginTop: 10 }} disabled={!!fb} onClick={() => setPuestas([])}>🧹 Borrar</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Nieve: copos que caen y el suelo blanco de fuera (al ganar) ────────────────
let nieve = null;
function ponerNieve(m) {
    const I = m?.interno; if (!I || nieve) return;
    const { THREE, scene, cole } = I, N = 2200, pos = new Float32Array(N * 3), vel = new Float32Array(N);
    const c0 = I.cabeza();
    for (let i = 0; i < N; i++) { pos[i * 3] = c0.x + (Math.random() - 0.5) * 50; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = c0.z + (Math.random() - 0.5) * 50; vel[i] = 0.6 + Math.random() * 0.8; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.95, depthWrite: false });
    const copos = new THREE.Points(geo, mat); copos.frustumCulled = false; scene.add(copos);
    // suelo nevado: encima de las salas de fuera y del campo
    const blanco = new THREE.MeshLambertMaterial({ color: 0xf8fafc }), suelos = [];
    cole.salas.filter(s => s.techo === false).forEach(s => {
        const [a, b, c, d] = s.rect, p = new THREE.Mesh(new THREE.PlaneGeometry(c - a, d - b).rotateX(-Math.PI / 2), blanco);
        p.position.set((a + c) / 2, 0.04, (b + d) / 2); scene.add(p); suelos.push(p); // por encima de las losas y la pista
    });
    const campo = new THREE.Mesh(new THREE.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), blanco); campo.position.set(c0.x < 200 ? 7 : 307, -0.06, 20); scene.add(campo); suelos.push(campo);
    const paso = (dt, t) => {
        const h = I.cabeza();
        for (let i = 0; i < N; i++) {
            const k = i * 3; pos[k + 1] -= vel[i] * dt; pos[k] += Math.sin(t / 900 + i) * 0.004;
            if (pos[k + 1] < 0) { pos[k + 1] = 12 + Math.random() * 2; pos[k] = h.x + (Math.random() - 0.5) * 50; pos[k + 2] = h.z + (Math.random() - 0.5) * 50; }
        }
        geo.attributes.position.needsUpdate = true;
        const sala = I.col2d.enSala(h.x, h.z); copos.visible = !sala || sala.techo === false; // dentro del edificio no nieva
    };
    I.alPaso.add(paso);
    nieve = { quitar() { I.alPaso.delete(paso); scene.remove(copos); suelos.forEach(p => { scene.remove(p); p.geometry.dispose(); }); geo.dispose(); mat.dispose(); blanco.dispose(); nieve = null; } };
}
function quitarNieve() { nieve?.quitar(); }

// ── Regalos 3D: una caja por aula que se puede pulsar; al abrirla sale volando la tapa y aparece la sorpresa con la letra ──
function crearRegalos(m, lista, alPulsar) {
    const I = m?.interno; if (!I) return null;
    const { THREE, scene } = I, cosas = [], mats = new Map(), geos = [], texturas = [];
    const mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c })); return mats.get(c); };
    const caja = (g, w, h, d, x, y, z, c) => { const geo = new THREE.BoxGeometry(w, h, d); geos.push(geo); const k = new THREE.Mesh(geo, mat(c)); k.position.set(x, y, z); g.add(k); return k; };
    const regalos = new Map();
    lista.forEach(r => {
        const g = new THREE.Group(); g.position.set(r.x, 0, r.z); g.rotation.y = (r.giro || 0) * Math.PI / 180;
        const cuerpo = [caja(g, 0.42, 0.34, 0.42, 0, 0.17, 0, r.color), caja(g, 0.44, 0.34, 0.07, 0, 0.17, 0, '#facc15'), caja(g, 0.07, 0.34, 0.44, 0, 0.17, 0, '#facc15')];
        const tapa = new THREE.Group(); tapa.position.y = 0.34; g.add(tapa);
        const piezasTapa = [caja(tapa, 0.47, 0.08, 0.47, 0, 0.04, 0, r.color), caja(tapa, 0.49, 0.085, 0.08, 0, 0.04, 0, '#facc15'), caja(tapa, 0.08, 0.085, 0.49, 0, 0.04, 0, '#facc15'),
            caja(tapa, 0.2, 0.09, 0.07, -0.06, 0.12, 0, '#facc15'), caja(tapa, 0.2, 0.09, 0.07, 0.06, 0.12, 0, '#facc15')];
        piezasTapa[3].rotation.z = 0.5; piezasTapa[4].rotation.z = -0.5;
        scene.add(g); cosas.push(g);
        [...cuerpo, ...piezasTapa].forEach(k => I.pulsable(k, () => alPulsar(r.aula)));
        regalos.set(r.aula, { g, tapa, piezas: [...cuerpo, ...piezasTapa], t: -1, cartel: null });
    });
    // la sorpresa: el emoji y la letra en un cartel que sube de la caja y se queda flotando
    const cartel = (emoji, letra) => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d');
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '150px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; x.fillText(emoji, 128, 110);
        x.fillStyle = '#facc15'; x.strokeStyle = '#7c2d12'; x.lineWidth = 14; x.font = '900 150px "Segoe UI", sans-serif';
        x.strokeText(letra, 128, 290); x.fillText(letra, 128, 290);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texturas.push(t);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
        sp.scale.set(0.01, 0.015, 1); return sp;
    };
    const paso = (dt, tt) => {
        regalos.forEach(o => {
            if (o.t < 0) return;
            o.t += dt; const k = Math.min(1, o.t / 1.2);
            o.tapa.position.y = 0.34 + k * 1.3; o.tapa.rotation.x = k * 2.2; o.tapa.position.z = -k * 0.4;
            if (k >= 1) o.tapa.visible = false;
            const e = Math.min(1, o.t / 1.0), s = 0.45 * (1 - Math.pow(1 - e, 3)) + 0.01;
            o.cartel.scale.set(s, s * 1.5, 1); o.cartel.position.y = 0.45 + e * 0.75 + Math.sin(tt / 500) * 0.04;
        });
    };
    I.alPaso.add(paso);
    return {
        abrir(aula, emoji, letra) {
            const o = regalos.get(aula); if (!o || o.t >= 0) return;
            o.piezas.forEach(k => I.quitarPulsable(k));
            o.cartel = cartel(emoji, letra); o.cartel.position.set(0, 0.4, 0); o.g.add(o.cartel); o.t = 0;
        },
        quitar() {
            I.alPaso.delete(paso); cosas.forEach(g => scene.remove(g));
            regalos.forEach(o => { if (o.cartel) o.cartel.material.dispose(); });
            geos.forEach(g => g.dispose()); mats.forEach(x => x.dispose()); texturas.forEach(t => t.dispose());
        },
    };
}
