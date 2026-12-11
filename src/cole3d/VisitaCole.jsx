import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { crearCole } from './motorCole';
import { soportaVR } from '../utils/vrJuegos';
import { montarAula, DISTRIBUCIONES, cursoDeEstatura } from './miAula';
import { montarInstituto } from './instituto';
import { COLORES_TIZA, PLANTILLAS, cargarFuenteTiza } from './pizarraTiza';
import { dibujarDiapositiva, cargarFuenteDiapo } from './diapositivas';
import { LECCION_EJEMPLO, parsearLeccion } from './leccion';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { publicarAula, leerAulaPublica, borrarAulaPublica, guardarModelosAula, guardarPantalla, leerAula, guardarClase, guardarPizarra, leerLecciones, guardarLeccion, borrarLeccion, compartirLeccion, enlaceLeccion, leerLeccionCompartida } from './nubeAula';
import PanelLeccion from './PanelLeccion';
import PanelConjunta from './PanelConjunta';
import { enlaceParaPantalla } from './enlacesPantalla';
import Estudio, { marcoEstudio } from './Estudio';
import { prepararVoces, reproducirEscena, seGraba } from './escena';
import { escucharObjetos, estadoObjeto } from '../objetos3d/claseConjunta';
import { leerCodigo } from '../objetos3d/lenguaje';
import { nombreSeguro, textoInapropiado } from '../utils/filtroNombres';
import { sonidoFinal } from '../utils/sonidosFeedback';
import PanelModelos, { modeloParaAula } from './PanelModelos';
import PanelCompartir from './PanelCompartir';
import PanelSimulacro from './PanelSimulacro';

// El Visor 3D de siempre, abierto encima de la clase (lazy: three + loaders en su chunk)
const Visor3D = lazy(() => import('../Visor3D'));

// Lo de este dispositivo (más adelante, también en la cuenta del profe)
const CLAVE_CLASE = 'cole3d_clase_v1', CLAVE_PIZARRA = 'cole3d_pizarra_v1', CLAVE_LECCIONES = 'cole3d_lecciones_v1';
const leerLocal = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) || def; } catch { return def; } };
// Modo visita (enlace ?c3d=): no se guarda nada en el dispositivo, para no pisar la clase propia de quien la abre
let modoVisita = false;
const escribir = (k, v) => { if (modoVisita) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lleno o bloqueado */ } };
const TAMANOS = [{ id: 0.65, nombre: 'Pequeña' }, { id: 1, nombre: 'Normal' }, { id: 1.5, nombre: 'Grande' }];
const GROSORES = [{ id: 0.6, nombre: 'Fino' }, { id: 1, nombre: 'Normal' }, { id: 1.8, nombre: 'Gordo' }];

const boton = { border: 0, borderRadius: 12, padding: '10px 14px', font: '700 15px "Segoe UI", sans-serif', background: 'rgba(255,255,255,.94)', color: '#24323c', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,.2)' };
const grande = { ...boton, padding: '14px 24px', fontSize: 18, color: '#fff' };
const NARANJA = '#c2410c', MORADO = '#5f3dc4';
const barra = { display: 'flex', gap: 4, alignItems: 'center', background: 'rgba(255,255,255,.94)', borderRadius: 12, padding: 4, boxShadow: '0 2px 8px rgba(0,0,0,.2)', pointerEvents: 'auto' };
const chip = activo => ({ border: 0, borderRadius: 9, padding: '7px 10px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: activo ? NARANJA : 'transparent', color: activo ? '#fff' : '#24323c' });

function Joystick({ alMover }) {
    const [p, setP] = useState([0, 0]), id = useRef(null);
    const mover = e => {
        if (id.current !== e.pointerId) return;
        const r = e.currentTarget.getBoundingClientRect();
        let x = (e.clientX - r.left - r.width / 2) / 45, y = (e.clientY - r.top - r.height / 2) / 45;
        const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
        setP([x, y]); alMover(x, y);
    };
    const fin = e => { if (id.current !== e.pointerId) return; id.current = null; setP([0, 0]); alMover(0, 0); };
    return (
        <div onPointerDown={e => { if (id.current !== null) return; id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); mover(e); }}
            onPointerMove={mover} onPointerUp={fin} onPointerCancel={fin}
            style={{ position: 'absolute', left: 20, bottom: 24, width: 120, height: 120, boxSizing: 'border-box', borderRadius: '50%', background: 'rgba(255,255,255,.35)', border: '2px solid rgba(255,255,255,.8)', touchAction: 'none' }}>
            <div style={{ position: 'absolute', left: 34 + p[0] * 34, top: 34 + p[1] * 34, width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.9)', pointerEvents: 'none' }} />
        </div>
    );
}

/** Visita virtual 3D del centro (/micole): ordenador, móvil, pantalla táctil y gafas Meta Quest. */
export default function VisitaCole({ cole: coleFijo, onExit }) {
    const cont = useRef(null), motor = useRef(null);
    // ?c3d=<id>: clase compartida por enlace (Classroom). Se ve la clase del profe; nada se guarda.
    const [c3d] = useState(() => { const v = new URLSearchParams(window.location.search).get('c3d'); modoVisita = !!v; return v; });
    const [compartida, setCompartida] = useState(null);
    const [panelCompartir, setPanelCompartir] = useState(false), [publicada, setPublicada] = useState(() => leerLocal('cole3d_publicada_v1', null));
    // Montar la clase: nº de alumnos y distribución. Se aplica un momento después de tocar (rehacer el 3D cuesta)
    const [clase, setClase] = useState(() => ({ alumnos: 24, distribucion: 'parejas', conAlumnos: true, chicas: 12, estatura: 1.6, profe: 'profesora', ...leerLocal(CLAVE_CLASE, {}) }));
    const [aplicada, setAplicada] = useState(clase);
    // Cuenta del profe: si hay sesión, la clase, la pizarra y las lecciones se guardan también en Firestore
    const [user, setUser] = useState(null), [nubeOk, setNubeOk] = useState(false), [nubeFallo, setNubeFallo] = useState(false), [aviso, setAviso] = useState('');
    const usuario = useRef(null), nubeLista = useRef(false), tipoSentado = useRef(null);
    const falloNube = e => { console.warn('aulas3d', e); setAviso('No se ha podido conectar con tu cuenta: de momento se guarda solo en este dispositivo.'); };
    useEffect(() => { if (!aviso) return undefined; const t = setTimeout(() => setAviso(''), 6000); return () => clearTimeout(t); }, [aviso]);
    useEffect(() => {
        escribir(CLAVE_CLASE, clase);
        const t = setTimeout(() => setAplicada(clase), 300);
        const u = usuario.current, t2 = u && nubeLista.current ? setTimeout(() => guardarClase(u.uid, clase).catch(falloNube), 1500) : 0;
        return () => { clearTimeout(t); clearTimeout(t2); };
    }, [clase]); // eslint-disable-line react-hooks/exhaustive-deps
    // edificio !== false: el instituto entero (dos plantas) con nuestra aula dentro; false: solo el aula
    const cole = useMemo(() => coleFijo || (aplicada.edificio !== false ? montarInstituto(aplicada) : montarAula(aplicada)), [coleFijo, aplicada]);
    const salasMenu = useMemo(() => cole.salas.filter(s => !s.oculta), [cole]);
    const vuelta = useRef({ desde: null, pizarra: c3d ? null : leerLocal(CLAVE_PIZARRA, null) }); // para no perder sitio ni pizarra al rehacer
    const [montando, setMontando] = useState(false);
    // Personas: ficha de la que se ha tocado y en qué alumno está quien visita (null = el profe)
    const [personaSel, setPersonaSel] = useState(null), [yo, setYo] = useState(null), [yoSentado, setYoSentado] = useState(false);
    const yoId = useRef(null);
    // Modelos del Visor 3D en el aula
    const [modelosAula, setModelosAula] = useState(() => (c3d ? [] : leerLocal('cole3d_modelos_v1', [])));
    const [panelModelos, setPanelModelos] = useState(false), [cargaModelos, setCargaModelos] = useState({}), [sinSitioModelos, setSinSitioModelos] = useState(0);
    const [fichaModelo, setFichaModelo] = useState(null), [visor, setVisor] = useState(null); // visor: { modelo } | { modelo: null } (galería)
    // Estudio de grabación: la clase en un marco 16:9 y los controles debajo (fuera del vídeo)
    const [estudio, setEstudio] = useState(false), [marco, setMarco] = useState(null);
    useEffect(() => {
        if (!estudio) { setMarco(null); return undefined; }
        const medir = () => setMarco(marcoEstudio(window.innerWidth, window.innerHeight));
        medir(); window.addEventListener('resize', medir); return () => window.removeEventListener('resize', medir);
    }, [estudio]);
    useEffect(() => { motor.current?.verIconos(!estudio); }, [estudio, cole]);
    // Lo que se ve en la pizarra digital (Canva, YouTube, Google Slides…); null = pikt.es
    const [pantallaWeb, setPantallaWeb] = useState(() => (c3d ? null : leerLocal('cole3d_pantalla_v1', null)));
    const [panelPantalla, setPanelPantalla] = useState(false), [enlace, setEnlace] = useState(''), [errEnlace, setErrEnlace] = useState(null);
    // Clase conjunta: objetos diseñados por los alumnos (/objeto3d) que aparecen en esta clase
    const [conjunta, setConjunta] = useState(() => (c3d ? null : leerLocal('cole3d_conjunta_v1', null)));
    const [autoCC, setAutoCC] = useState(() => leerLocal('cole3d_conjunta_auto_v1', false));
    // Escena: cada alumno se levanta y dice su diálogo (lo escriben al enviar el objeto)
    const [introEscena, setIntroEscena] = useState(() => leerLocal('cole3d_escena_intro_v1', { texto: '', idioma: 'es' }));
    const [ordenEscena, setOrdenEscena] = useState(() => leerLocal('cole3d_escena_orden_v1', []));
    const [escena, setEscena] = useState({ estado: 'parada', progreso: '' }), [subtitulo, setSubtitulo] = useState(null);
    const escenaViva = useRef(null), corteVoces = useRef({});
    const [objetosCC, setObjetosCC] = useState([]), [panelCC, setPanelCC] = useState(false), [sinSitio, setSinSitio] = useState(0), [toastObj, setToastObj] = useState(null);
    // Pizarra de tiza
    const [herr, setHerr] = useState({ modo: 'tiza', color: COLORES_TIZA[0].color, grosor: 1 });
    const [plantilla, setPlantilla] = useState(() => vuelta.current.pizarra?.plantilla || 'lisa');
    const [textoEn, setTextoEn] = useState(null); // { u, v } donde se va a escribir
    const [texto, setTexto] = useState(''), [tam, setTam] = useState(1), [seguro, setSeguro] = useState(false);
    // Lección (diapositivas en las pantallas + pizarra + notas)
    const [leccion, setLeccion] = useState(null), [paso, setPaso] = useState(0), [revelado, setRevelado] = useState(false);
    const [fin, setFin] = useState(null), [quedan, setQuedan] = useState(null), [verNotas, setVerNotas] = useState(true);
    const [panelLec, setPanelLec] = useState(false), [fuenteLista, setFuenteLista] = useState(false);
    const [guardadas, setGuardadas] = useState(() => leerLocal(CLAVE_LECCIONES, []));
    const lienzoDiapo = useRef(null), nav = useRef({});
    const [vrOk, setVrOk] = useState(false);
    const [panelSim, setPanelSim] = useState(false), [motorN, setMotorN] = useState(0); // motorN: cambia al rehacer el motor (el simulacro se engancha al nuevo)
    const [dentro, setDentro] = useState(false);
    const [sala, setSala] = useState('');
    const [info, setInfo] = useState(null);
    const [error, setError] = useState('');
    const [sentado, setSentado] = useState(null); // web de la pantalla que se está usando
    const [tactil] = useState(() => !!window.matchMedia?.('(any-pointer: coarse)').matches);
    // Mostrar u ocultar los botones (en el móvil ocupan media pantalla): se recuerda en este dispositivo
    const [hud, setHud] = useState(() => {
        try { const v = localStorage.getItem('cole3d_hud_v1'); if (v) return v === '1'; } catch { /* sin almacenamiento */ }
        return window.innerWidth >= 760;
    });
    const cambiarHud = v => { setHud(v); try { localStorage.setItem('cole3d_hud_v1', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
    const botonHud = (estilo = boton) => (
        <button aria-expanded={hud} title={hud ? 'Ocultar los botones' : 'Mostrar los botones'} style={{ ...estilo, pointerEvents: 'auto', background: hud ? 'rgba(255,255,255,.75)' : '#24323c', color: hud ? '#24323c' : '#fff' }}
            onClick={() => cambiarHud(!hud)}>{hud ? '✕ Ocultar' : '☰ Botones'}</button>
    );

    useEffect(() => {
        let vivo = true, m = null;
        soportaVR().then(v => { if (vivo) setVrOk(v); });
        try {
            m = crearCole(cont.current, cole, {
                onSala: s => setSala(s.id), onInfo: setInfo, onTexto: setTextoEn,
                onModelo: d => { setFichaModelo(d); setPersonaSel(null); setInfo(null); },
                onObjeto: o => setToastObj({ ...o, texto: o.texto && textoInapropiado(o.texto) ? '…' : o.texto, t: Date.now() }),
                onPersona: p => { setPersonaSel(p); setMontando(false); setInfo(null); },
                onYo: (p, sent) => { yoId.current = p ? p.id : null; setYo(p); setYoSentado(sent); },
                onDiapo: dir => (dir > 0 ? nav.current.siguiente : nav.current.anterior)?.(),
                onSentado: w => {
                    setInfo(null); setSentado(w); setTextoEn(null); setSeguro(false);
                    const antes = tipoSentado.current; tipoSentado.current = w?.tipo || null;
                    if (!w && antes === 'tiza' && m?.pizarra) { // al dejar la pizarra, se guarda
                        const pz = m.pizarra.exportar(); escribir(CLAVE_PIZARRA, pz);
                        const u = usuario.current;
                        if (u && nubeLista.current) guardarPizarra(u.uid, pz).then(ok => { if (!ok) setAviso('La pizarra tiene demasiado dibujo para guardarla en la cuenta: queda guardada en este dispositivo.'); }).catch(falloNube);
                    }
                },
                onVR: v => { if (v) { setDentro(true); setInfo(null); } },
            }, vuelta.current);
            motor.current = m; setMotorN(n => n + 1);
            // al rehacer la clase, sigue en el sitio del mismo alumno (si aún existe)
            if (yoId.current != null && !m.serPersona(yoId.current)) { yoId.current = null; setYo(null); }
            if (import.meta.env.DEV) window.__cole = m;
        } catch (e) {
            console.error(e);
            Promise.resolve().then(() => { if (vivo) setError('Este navegador no puede mostrar gráficos 3D (WebGL).'); });
        }
        return () => {
            vivo = false; window.speechSynthesis?.cancel();
            if (m) { vuelta.current = { desde: m.posicion(), pizarra: m.pizarra?.exportar() || null }; if (vuelta.current.pizarra) escribir(CLAVE_PIZARRA, vuelta.current.pizarra); }
            m?.destruir(); motor.current = null; setSentado(null); setTextoEn(null);
        };
    }, [cole]);

    // Las herramientas elegidas pasan a la pizarra (también a la nueva, si se ha rehecho la clase)
    useEffect(() => { motor.current?.pizarra?.herramienta(herr); }, [herr, cole]);
    useEffect(() => { const p = motor.current?.pizarra; if (p && p.plantilla !== plantilla) p.ponerPlantilla(plantilla); }, [plantilla, cole]);
    useEffect(() => { if (sentado?.tipo === 'tiza') cargarFuenteTiza(); }, [sentado]);
    useEffect(() => { // al cerrar la pestaña, que no se pierda lo escrito
        const g = () => { const p = motor.current?.pizarra; if (p) escribir(CLAVE_PIZARRA, p.exportar()); };
        window.addEventListener('pagehide', g); return () => window.removeEventListener('pagehide', g);
    }, []);
    const ponerTexto = async () => {
        const p = motor.current?.pizarra; if (!p || !textoEn) return;
        await p.escribir(texto, textoEn.u, textoEn.v, { tam }); setTexto(''); setTextoEn(null);
    };
    // ── Lección ──
    const cargarLeccion = (lec, id) => {
        if (lec !== LECCION_EJEMPLO && !id) { // nueva: se guarda en el dispositivo (las 12 últimas) y en la cuenta
            const nid = Date.now().toString(36);
            setGuardadas(gs => { const n = [{ id: nid, fecha: Date.now(), leccion: lec, compartida: false }, ...gs]; escribir(CLAVE_LECCIONES, n.slice(0, 12)); return n; });
            const u = usuario.current;
            if (u && nubeLista.current) guardarLeccion(u.uid, nid, lec).catch(falloNube);
        }
        setLeccion(lec); setPaso(0); setRevelado(false); setFin(null); setPanelLec(false); setMontando(false); cerrarInfo();
        setPlantilla('lisa'); // lo de la lección se lee mejor sin cuadrícula ni ejes
        cargarFuenteDiapo().then(() => setFuenteLista(true));
    };
    const borrarGuardada = id => {
        setGuardadas(gs => { const n = gs.filter(g => g.id !== id); escribir(CLAVE_LECCIONES, n.slice(0, 12)); return n; });
        const u = usuario.current; if (u && nubeLista.current) borrarLeccion(u.uid, id).catch(falloNube);
    };
    /** Compartir (o dejar de compartir) una lección; devuelve el enlace. */
    const compartir = async (id, si) => {
        const u = usuario.current; if (!u) return null;
        await compartirLeccion(u.uid, id, si);
        setGuardadas(gs => gs.map(g => (g.id === id ? { ...g, compartida: si } : g)));
        return si ? enlaceLeccion(u.uid, id) : null;
    };
    useEffect(() => onAuthStateChanged(auth, u => { usuario.current = u; setUser(u); }), []);
    useEffect(() => { // al entrar con cuenta: se trae lo guardado y se suben las lecciones que solo estaban en el dispositivo
        nubeLista.current = false; setNubeOk(false); setNubeFallo(false);
        if (!user || c3d) return undefined; // en modo visita no se trae la clase propia
        let vivo = true;
        (async () => {
            try {
                const [a, ls] = await Promise.all([leerAula(user.uid), leerLecciones(user.uid)]);
                if (!vivo) return;
                if (a?.clase) setClase(c => ({ ...c, ...a.clase }));
                if (Array.isArray(a?.clase?.modelos)) { setModelosAula(a.clase.modelos); escribir('cole3d_modelos_v1', a.clase.modelos); }
                if (a?.clase && 'pantalla' in a.clase) { setPantallaWeb(a.clase.pantalla); escribir('cole3d_pantalla_v1', a.clase.pantalla); }
                if (a?.pizarra?.png) {
                    vuelta.current.pizarra = a.pizarra; escribir(CLAVE_PIZARRA, a.pizarra);
                    motor.current?.pizarra?.cargar(a.pizarra); setPlantilla(a.pizarra.plantilla || 'lisa');
                }
                const enNube = new Set(ls.map(l => l.id)), locales = leerLocal(CLAVE_LECCIONES, []).filter(g => !enNube.has(g.id));
                await Promise.all(locales.map(g => guardarLeccion(user.uid, g.id, g.leccion)));
                if (!vivo) return;
                const todas = [...locales.map(g => ({ ...g, compartida: false })), ...ls].sort((x, y) => y.fecha - x.fecha);
                setGuardadas(todas); escribir(CLAVE_LECCIONES, todas.slice(0, 12));
                nubeLista.current = true; setNubeOk(true);
            } catch (e) { if (vivo) { falloNube(e); setNubeFallo(true); } }
        })();
        return () => { vivo = false; };
    }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { // ?leccion=<uid>~<id>: una lección que ha compartido otro profe (se guarda una copia)
        const c = new URLSearchParams(window.location.search).get('leccion');
        if (!c) return;
        leerLeccionCompartida(c)
            .then(l => { if (l) cargarLeccion(parsearLeccion(l)); else setError('Esa lección ya no está compartida.'); })
            .catch(() => setError('No se ha podido abrir la lección compartida.'));
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { escribir('cole3d_conjunta_v1', conjunta); }, [conjunta]);
    useEffect(() => { motor.current?.ponerWeb(pantallaWeb?.url || '/', pantallaWeb?.nombre || 'pikt.es'); }, [pantallaWeb, cole]);
    // modelos: se recolocan un momento después de cambiar (el deslizador del alto no recarga en cada paso)
    useEffect(() => {
        const t = setTimeout(() => {
            const m = motor.current; if (!m) return;
            setCargaModelos(Object.fromEntries(modelosAula.map(d => [d.pid, 'cargando'])));
            const r = m.ponerModelos(modelosAula, (pid, err) => setCargaModelos(c => ({ ...c, [pid]: err ? 'error' : 'ok' })));
            setSinSitioModelos(r.sinSitio);
        }, 250);
        return () => clearTimeout(t);
    }, [modelosAula, cole]);
    const cambiarModelos = f => setModelosAula(prev => {
        const lista = f(prev).slice(0, 12); escribir('cole3d_modelos_v1', lista);
        const u = usuario.current; if (u && nubeLista.current) guardarModelosAula(u.uid, lista).catch(falloNube);
        return lista;
    });
    // el Visor 3D cambia la dirección (/visor3d): al cerrarlo se deja como estaba
    const urlAntesVisor = useRef(null);
    const abrirVisor = modelo => { urlAntesVisor.current = window.location.pathname + window.location.search; setVisor({ modelo }); };
    const cerrarVisor = () => { setVisor(null); if (urlAntesVisor.current) window.history.replaceState({}, '', urlAntesVisor.current); };
    useEffect(() => { // con el Visor 3D abierto, la clase deja de dibujarse
        motor.current?.pausar(!!visor); if (visor) window.speechSynthesis?.cancel();
    }, [visor]);
    const ponerPantalla = p => {
        setPantallaWeb(p); escribir('cole3d_pantalla_v1', p); setErrEnlace(null);
        const u = usuario.current; if (u && nubeLista.current) guardarPantalla(u.uid, p).catch(falloNube);
    };
    const usarEnlace = () => {
        const res = enlaceParaPantalla(enlace);
        if (res.error) { setErrEnlace({ texto: res.error }); return; }
        ponerPantalla({ url: res.url, nombre: res.nombre }); setEnlace('');
        if (res.aviso) setErrEnlace({ texto: res.aviso, suave: true });
    };
    useEffect(() => { escribir('cole3d_conjunta_auto_v1', autoCC); }, [autoCC]);
    useEffect(() => { // objetos de la clase conjunta, en directo (solo el profe dueño puede leerlos)
        if (c3d) return undefined; // en modo visita, los objetos vienen en el enlace
        if (!user || !conjunta) { setObjetosCC([]); return undefined; }
        return escucharObjetos(conjunta, setObjetosCC, e => { console.warn('clase conjunta', e); setAviso('No se pueden leer los objetos de la clase conjunta.'); });
    }, [user, conjunta]);
    useEffect(() => { // «aprobar solos»
        if (!autoCC || !conjunta || c3d) return;
        objetosCC.filter(o => o.estado === 'nuevo').forEach(o => estadoObjeto(conjunta, o.id, 'aprobado').catch(() => { }));
    }, [objetosCC, autoCC, conjunta]);
    const aprobados = useMemo(() => objetosCC.filter(o => o.estado === 'aprobado')
        .map(o => ({ id: o.id, autor: nombreSeguro(o.autor, 'Alumno'), modelo: leerCodigo(o.codigo) })), [objetosCC]);
    useEffect(() => { const m = motor.current; if (m) setSinSitio(m.ponerObjetos(aprobados)); }, [aprobados, cole]);
    useEffect(() => { if (!toastObj) return undefined; const t = setTimeout(() => setToastObj(null), 4500); return () => clearTimeout(t); }, [toastObj]);

    useEffect(() => { escribir('cole3d_escena_intro_v1', introEscena); }, [introEscena]);
    useEffect(() => { escribir('cole3d_escena_orden_v1', ordenEscena); }, [ordenEscena]);
    const ordenados = useMemo(() => {
        const ap = objetosCC.filter(o => o.estado === 'aprobado'), pos = id => { const i = ordenEscena.indexOf(id); return i < 0 ? 1e6 : i; };
        return ap.map((o, i) => ({ o, i })).sort((a, b) => (pos(a.o.id) - pos(b.o.id)) || (a.i - b.i)).map(x => x.o);
    }, [objetosCC, ordenEscena]);
    const moverEnEscena = (id, dir) => {
        const ids = ordenados.map(o => o.id), i = ids.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= ids.length) return;
        [ids[i], ids[j]] = [ids[j], ids[i]]; setOrdenEscena(ids);
    };
    /** Los pasos de la escena: presentación de la profe (si la hay) y cada alumno con diálogo, en el orden elegido. */
    const pasosEscena = () => {
        const m = motor.current; if (!m) return [];
        const libres = m.alumnosLibres(), usados = new Set(), pasos = [];
        if (introEscena.texto.trim() && !textoInapropiado(introEscena.texto)) pasos.push({ actor: 'profe', nombre: clase.profe === 'profesor' ? 'El profe' : 'La profe', sexo: clase.profe === 'profesor' ? 'chico' : 'chica', lineas: [{ texto: introEscena.texto.trim(), idioma: introEscena.idioma }], objeto: null });
        for (const o of ordenados) {
            const lineas = (o.dialogo || []).filter(l => l.texto && !textoInapropiado(l.texto));
            if (!lineas.length && !o.ensenar) continue;
            let actor = m.actorDeObjeto(o.id);
            if (actor == null || usados.has(actor)) actor = libres.find(a => !usados.has(a));
            if (actor == null) continue;
            usados.add(actor);
            pasos.push({ actor, nombre: nombreSeguro(o.autor, 'Alumno'), sexo: m.datosActor(actor)?.sexo, lineas, objeto: o.ensenar ? o.id : null });
        }
        return pasos;
    };
    const idiomasSinGrabar = [...new Set([introEscena, ...ordenados.flatMap(o => o.dialogo || [])].filter(l => l?.texto?.trim() && !seGraba(l.idioma)).map(l => l.idioma))];
    const prepararEscena = async (pasos = pasosEscena()) => {
        const corte = {}; corteVoces.current = corte;
        setEscena({ estado: 'preparando', progreso: 'Preparando las voces…' });
        try {
            const todas = await prepararVoces(pasos, (h, t, msg) => setEscena({ estado: 'preparando', progreso: t > 1 && msg && !msg.includes('%') ? `${msg} ${h + 1}/${t}` : msg }), corte);
            setEscena({ estado: 'parada', progreso: todas ? '✔ Voces listas' : 'Sin esperar: lo que falte se dice con la voz del ordenador (no se graba en vídeo).' });
            return todas;
        } catch (e) {
            console.warn('voces', e);
            setEscena({ estado: 'parada', progreso: 'Las voces no han cargado en este navegador: se usa la voz del ordenador (se oye, pero no sale en el vídeo grabado).' });
            return false;
        }
    };
    const saltarVoces = () => { corteVoces.current.saltar = true; corteVoces.current.alSaltar?.(); };
    const reproducirLaEscena = async () => {
        const m = motor.current, pasos = pasosEscena(); if (!m || !pasos.length) { setEscena({ estado: 'parada', progreso: 'Aún no hay diálogos aprobados.' }); return; }
        setPersonaSel(null); setPanelCC(false);
        await prepararEscena(pasos);
        setEscena({ estado: 'reproduciendo', progreso: '' });
        const rep = reproducirEscena(pasos, m, setSubtitulo); escenaViva.current = rep;
        try { await rep.promesa; } finally { escenaViva.current = null; setEscena(e => ({ ...e, estado: 'parada' })); }
    };
    const pararEscena = () => escenaViva.current?.parar();
    useEffect(() => () => escenaViva.current?.parar(), [cole]); // si se rehace la clase, la escena se corta
    const datosEscena = { intro: introEscena, setIntro: setIntroEscena, estado: escena.estado, progreso: escena.progreso, reproducir: reproducirLaEscena, preparar: () => prepararEscena(), saltar: saltarVoces, parar: pararEscena, idiomasSinGrabar, ordenados, mover: moverEnEscena };

    // ── Compartir por enlace ──
    const tituloLeccion = leccion?.titulo || '';
    const publicarClase = async (titulo, op) => {
        const u = usuario.current; if (!u) throw new Error('sin sesión');
        const pz = op.pizarra ? motor.current?.pizarra?.exportar() : null;
        const datos = {
            titulo, intro: introEscena,
            clase: { alumnos: clase.alumnos, distribucion: clase.distribucion, conAlumnos: clase.conAlumnos, chicas: clase.chicas, estatura: clase.estatura, profe: clase.profe },
            pantalla: op.pantalla ? pantallaWeb : null,
            leccion: op.leccion && leccion ? leccion : null,
            pizarra: pz && pz.png.length < 420000 ? pz : null, // el documento entero no puede pasar de 1 MB
            modelos: op.modelos ? modelosAula : [],
            // los objetos van sin su id (que es la clave secreta del alumno)
            objetos: op.objetos ? ordenados.map((o, i) => ({ id: 'o' + i, autor: nombreSeguro(o.autor, 'Alumno'), codigo: o.codigo, sitio: o.sitio, dialogo: o.dialogo || [], ensenar: o.ensenar !== false })) : [],
        };
        const id = await publicarAula(u.uid, publicada?.id || null, datos);
        const p = { id, titulo, op }; setPublicada(p); escribir('cole3d_publicada_v1', p);
    };
    const borrarPublicada = async () => { if (!publicada) return; await borrarAulaPublica(publicada.id); setPublicada(null); escribir('cole3d_publicada_v1', null); };
    // Al abrir un enlace ?c3d=: se monta la clase compartida
    useEffect(() => {
        if (!c3d) return;
        leerAulaPublica(c3d).then(d => {
            if (!d) { setError('Este enlace ya no está disponible. Pide a tu profe uno nuevo.'); return; }
            setCompartida(d);
            if (d.clase) setClase(c => ({ ...c, ...d.clase }));
            if (d.pantalla) setPantallaWeb(d.pantalla);
            if (Array.isArray(d.modelos)) setModelosAula(d.modelos);
            if (Array.isArray(d.objetos)) setObjetosCC(d.objetos.map(o => ({ ...o, estado: 'aprobado' })));
            if (d.intro) setIntroEscena(d.intro);
            if (d.leccion) { try { cargarLeccion(parsearLeccion(d.leccion), 'compartida'); } catch { /* lección rota: sin lección */ } }
            if (d.pizarra?.png) { vuelta.current.pizarra = d.pizarra; motor.current?.pizarra?.cargar(d.pizarra); setPlantilla(d.pizarra.plantilla || 'lisa'); }
        }).catch(() => setError('No se ha podido abrir la clase. Comprueba la conexión.'));
    }, [c3d]); // eslint-disable-line react-hooks/exhaustive-deps

    const textoGuardado = user ? (nubeOk ? 'Se guarda en tu cuenta.' : nubeFallo ? 'No se ha podido conectar con tu cuenta: se guarda en este dispositivo.' : 'Cargando tu cuenta…') : 'Se guarda en este dispositivo. Entra en Pikt con tu cuenta para tenerlo en cualquier ordenador.';
    const diapoActual = leccion?.pasos[paso]?.diapositiva;
    nav.current = {
        siguiente() {
            if (!leccion) return;
            if (diapoActual?.diseno === 'pregunta' && !revelado) { setRevelado(true); return; } // primero, la respuesta
            if (paso < leccion.pasos.length - 1) { setPaso(paso + 1); setRevelado(false); setFin(null); }
        },
        anterior() {
            if (!leccion) return;
            if (revelado) { setRevelado(false); return; }
            if (paso > 0) { setPaso(paso - 1); setFin(null); }
        },
    };
    useEffect(() => { // la diapositiva, a las pantallas (también tras rehacer la clase)
        const m = motor.current; if (!m) return;
        if (!leccion) { m.mostrarDiapositiva(null); return; }
        lienzoDiapo.current ||= document.createElement('canvas');
        dibujarDiapositiva(lienzoDiapo.current, leccion, paso, { revelado, quedan });
        m.mostrarDiapositiva(lienzoDiapo.current);
    }, [leccion, paso, revelado, quedan, fuenteLista, cole]);
    useEffect(() => { // lo de la pizarra de este paso (si no trae nada, se deja lo que hubiera)
        const pz = leccion?.pasos[paso]?.pizarra;
        if (pz) motor.current?.pizarra?.escribirLeccion(pz);
    }, [leccion, paso]);
    useEffect(() => { // cuenta atrás de la actividad
        if (!fin) { setQuedan(null); return undefined; }
        let id = 0;
        const tic = () => { const q = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); setQuedan(q); if (q <= 0) { clearInterval(id); sonidoFinal(); } };
        id = setInterval(tic, 250); tic();
        return () => clearInterval(id);
    }, [fin]);
    useEffect(() => { // mando de presentaciones / teclado: Av Pág y Re Pág (y flechas estando delante)
        if (!leccion) return undefined;
        const k = e => {
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) return;
            const delante = sentado?.tipo === 'diapo';
            if (e.key === 'PageDown' || (delante && (e.key === 'ArrowRight' || e.key === ' '))) { e.preventDefault(); nav.current.siguiente(); }
            if (e.key === 'PageUp' || (delante && e.key === 'ArrowLeft')) { e.preventDefault(); nav.current.anterior(); }
        };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, [leccion, sentado]);
    const leerNotas = () => {
        const s = window.speechSynthesis, t = leccion?.pasos[paso]?.notas; if (!s || !t) return;
        s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; s.speak(u);
    };
    const notas = leccion?.pasos[paso]?.notas;

    const dist = DISTRIBUCIONES[clase.distribucion] || DISTRIBUCIONES.parejas, alumnos = Math.min(clase.alumnos, dist.max);

    const cerrarInfo = () => { window.speechSynthesis?.cancel(); setInfo(null); };
    const leer = () => {
        const s = window.speechSynthesis; s.cancel();
        const u = new SpeechSynthesisUtterance(`${info.titulo}. ${info.texto}`); u.lang = 'es-ES'; s.speak(u);
    };
    const vr = async () => {
        setError('');
        try { await motor.current?.entrarVR(); }
        catch (e) { console.warn('VR', e); setError('No se ha podido entrar en VR. Comprueba que las gafas están activas y vuelve a probar.'); }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: estudio ? '#151c22' : '#bfe0f5', fontFamily: '"Segoe UI", sans-serif', overflow: 'hidden', userSelect: 'none' }}>
            {/* zIndex 0: el lienzo y la capa de las webs quedan dentro, por debajo de los botones */}
            <div ref={cont} style={estudio && marco ? { position: 'absolute', left: marco.x, top: marco.y, width: marco.w, height: marco.h, zIndex: 0, background: '#bfe0f5', overflow: 'hidden' } : { position: 'absolute', inset: 0, zIndex: 0, background: '#bfe0f5' }} />

            {dentro && !sentado && !estudio && <>
                <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', gap: 8, flexWrap: 'wrap', pointerEvents: 'none' }}>
                    <button style={{ ...boton, pointerEvents: 'auto' }} onClick={onExit}>← Salir</button>
                    {hud && <>
                    {salasMenu.length <= 4 ? salasMenu.map(s => (
                        <button key={s.id} onClick={() => { cerrarInfo(); motor.current?.irASala(s.id); }}
                            style={{ ...boton, pointerEvents: 'auto', ...(sala === s.id ? { background: NARANJA, color: '#fff' } : {}) }}>{s.emoji} {s.nombre}</button>
                    )) : <>
                        {/* instituto: muchas salas → «Mi aula» y una lista para ir a cualquiera */}
                        <button onClick={() => { cerrarInfo(); motor.current?.irASala('aula'); }}
                            style={{ ...boton, pointerEvents: 'auto', ...(sala === 'aula' ? { background: NARANJA, color: '#fff' } : {}) }}>🏫 Mi aula</button>
                        <select aria-label="Ir a otra sala" value={salasMenu.some(s => s.id === sala) ? sala : ''} onChange={e => { if (e.target.value) { cerrarInfo(); motor.current?.irASala(e.target.value); } }}
                            style={{ ...boton, pointerEvents: 'auto', maxWidth: 230, padding: '9px 8px' }}>
                            <option value="">📍 Ir a…</option>
                            {Object.entries(cole.plantas || { 0: '' }).sort((a, b) => b[0] - a[0]).map(([pl, nombre]) => (
                                <optgroup key={pl} label={nombre || 'Salas'}>
                                    {salasMenu.filter(s => String(s.planta || 0) === pl).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true })).map(s => <option key={s.id} value={s.id}>{s.emoji} {s.nombre}</option>)}
                                </optgroup>
                            ))}
                        </select>
                    </>}
                    {!coleFijo && !c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(montando ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(v => !v); }}>🪑 Montar la clase</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(leccion ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPanelLec(true); }}>🎓 Lección</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(panelCC ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelPantalla(false); setPanelModelos(false); setPanelCompartir(false); setPanelCC(v => !v); }}>🧩 Clase conjunta</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(panelModelos ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelCC(false); setPanelPantalla(false); setPanelCompartir(false); setPanelModelos(v => !v); }}>🧊 Modelos 3D</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(panelPantalla ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelCC(false); setPanelModelos(false); setPanelCompartir(false); setPanelPantalla(v => !v); }}>📺 Pantalla</button>}
                    {motor.current?.pizarra && <button style={{ ...boton, pointerEvents: 'auto' }} onClick={() => { cerrarInfo(); setMontando(false); motor.current?.irAPizarra(); }}>✏️ Pizarra</button>}
                    {cole.saltos?.length > 0 && <button style={{ ...boton, pointerEvents: 'auto', ...(panelSim ? { background: '#b91c1c', color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelCC(false); setPanelPantalla(false); setPanelModelos(false); setPanelCompartir(false); setPanelSim(v => !v); }}>🔥 Simulacro</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', ...(panelCompartir ? { background: NARANJA, color: '#fff' } : {}) }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelCC(false); setPanelPantalla(false); setPanelModelos(false); setPanelCompartir(v => !v); }}>🔗 Compartir</button>}
                    {c3d && ordenados.some(o => o.dialogo?.length || o.ensenar) && <button style={{ ...boton, pointerEvents: 'auto', background: '#7c3aed', color: '#fff' }} disabled={escena.estado !== 'parada'} onClick={reproducirLaEscena}>🎭 {escena.estado === 'preparando' ? escena.progreso || 'Preparando…' : 'Ver la escena'}</button>}
                    {!c3d && <button style={{ ...boton, pointerEvents: 'auto', background: '#1f2937', color: '#fff' }} onClick={() => { cerrarInfo(); setMontando(false); setPersonaSel(null); setPanelCC(false); setPanelPantalla(false); setEstudio(true); }}>🎬 Grabar vídeo</button>}
                    {vrOk && <button style={{ ...boton, pointerEvents: 'auto', background: MORADO, color: '#fff' }} onClick={vr}>🥽 Entrar en VR</button>}
                    </>}
                    {botonHud()}
                </div>
                {montando && (
                    <div role="dialog" aria-label="Montar la clase" style={{ position: 'absolute', top: 70, right: 12, width: 'min(330px, calc(100vw - 24px))', maxHeight: 'calc(100% - 90px)', overflowY: 'auto', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 16, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                            <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>🪑 Montar la clase</h2>
                            <button aria-label="Cerrar" style={{ ...boton, padding: '4px 10px', boxShadow: 'none', background: '#eee' }} onClick={() => setMontando(false)}>✕</button>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Cómo se colocan</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 14 }}>
                            {Object.entries(DISTRIBUCIONES).map(([id, d]) => (
                                <button key={id} onClick={() => setClase(c => ({ ...c, distribucion: id }))} aria-pressed={clase.distribucion === id}
                                    style={{ ...boton, boxShadow: 'none', padding: '9px 8px', fontSize: 14, border: '2px solid ' + (clase.distribucion === id ? NARANJA : '#e3ddd2'), background: clase.distribucion === id ? '#fff1e6' : '#fff' }}>{d.emoji} {d.nombre}</button>
                            ))}
                        </div>
                        <label htmlFor="cole-alumnos" style={{ fontWeight: 700, fontSize: 14, display: 'flex' }}>
                            <span style={{ flex: 1 }}>Alumnos</span><span style={{ fontSize: 18, color: NARANJA }}>{alumnos}</span>
                        </label>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button aria-label="Uno menos" style={{ ...boton, boxShadow: 'none', background: '#eee', padding: '4px 12px' }} onClick={() => setClase(c => ({ ...c, alumnos: Math.max(1, alumnos - 1) }))}>−</button>
                            <input id="cole-alumnos" type="range" min={1} max={dist.max} value={alumnos} onChange={e => setClase(c => ({ ...c, alumnos: +e.target.value }))} style={{ flex: 1, accentColor: NARANJA }} />
                            <button aria-label="Uno más" style={{ ...boton, boxShadow: 'none', background: '#eee', padding: '4px 12px' }} onClick={() => setClase(c => ({ ...c, alumnos: Math.min(dist.max, alumnos + 1) }))}>+</button>
                        </div>
                        <div style={{ borderTop: '1px solid #e7dfd0', margin: '12px 0 0', paddingTop: 10 }}>
                            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, fontSize: 14 }}>
                                <input type="checkbox" checked={clase.conAlumnos} onChange={e => setClase(c => ({ ...c, conAlumnos: e.target.checked }))} /> 🧒 Alumnos sentados en clase
                            </label>
                            {clase.conAlumnos && <>
                                <label htmlFor="cole-chicas" style={{ fontWeight: 700, fontSize: 14, display: 'flex', marginTop: 10 }}>
                                    <span style={{ flex: 1 }}>👧 Chicas {Math.min(clase.chicas, alumnos)}</span><span>👦 Chicos {alumnos - Math.min(clase.chicas, alumnos)}</span>
                                </label>
                                <input id="cole-chicas" type="range" min={0} max={alumnos} value={Math.min(clase.chicas, alumnos)} onChange={e => setClase(c => ({ ...c, chicas: +e.target.value }))} style={{ width: '100%', accentColor: NARANJA }} />
                                <label htmlFor="cole-estatura" style={{ fontWeight: 700, fontSize: 14, display: 'flex', marginTop: 8 }}>
                                    <span style={{ flex: 1 }}>📏 Estatura {clase.estatura.toFixed(2).replace('.', ',')} m</span><span style={{ fontWeight: 400, color: '#6b6457' }}>≈ {cursoDeEstatura(clase.estatura)}</span>
                                </label>
                                <input id="cole-estatura" type="range" min={1} max={1.8} step={0.05} value={clase.estatura} onChange={e => setClase(c => ({ ...c, estatura: +e.target.value }))} style={{ width: '100%', accentColor: NARANJA }} />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
                                    {[['🪑 Sentaos', { sentado: true }], ['🧍 De pie', { sentado: false }], ['✋ Manos arriba', { mano: true }], ['👇 Bajad la mano', { mano: false }]].map(([t, c]) => (
                                        <button key={t} style={{ ...boton, boxShadow: 'none', padding: '7px 8px', fontSize: 13.5, background: '#efe9de' }} onClick={() => motor.current?.postura(null, c)}>{t}</button>
                                    ))}
                                </div>
                            </>}
                            <div style={{ fontWeight: 700, fontSize: 14, margin: '10px 0 6px' }}>Al frente</div>
                            <div style={{ display: 'flex', gap: 6 }}>
                                {[['profesora', '👩‍🏫 Profesora'], ['profesor', '👨‍🏫 Profesor']].map(([id, t]) => (
                                    <button key={id} aria-pressed={clase.profe === id} onClick={() => setClase(c => ({ ...c, profe: id }))}
                                        style={{ ...boton, flex: 1, boxShadow: 'none', padding: '7px 8px', fontSize: 14, border: '2px solid ' + (clase.profe === id ? NARANJA : '#e3ddd2'), background: clase.profe === id ? '#fff1e6' : '#fff' }}>{t}</button>
                                ))}
                            </div>
                            <p style={{ fontSize: 13, color: '#6b6457', margin: '8px 0 0' }}>{yo ? 'Ahora estás en el sitio de un alumno.' : 'Ahora eres el profe.'} Toca a cualquier alumno para sentarlo, levantarlo o <b>ponerte en su lugar</b> y ver la clase a su altura.</p>
                        </div>
                        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, fontSize: 14, borderTop: '1px solid #e7dfd0', marginTop: 12, paddingTop: 10 }}>
                            <input type="checkbox" checked={clase.edificio !== false} onChange={e => setClase(c => ({ ...c, edificio: e.target.checked }))} /> 🏢 Todo el instituto (dos plantas)
                        </label>
                        <p style={{ fontSize: 13, color: '#6b6457', margin: '4px 0 0' }}>Sin marcar, solo el aula: va más ligero en móviles antiguos.</p>
                        <p style={{ fontSize: 13, color: '#6b6457', margin: '8px 0 0' }}>{dist.nombre}: caben hasta {dist.max}.{dist.max < 24 ? ' Para más alumnos, elige otra colocación.' : ''} {textoGuardado}</p>
                    </div>
                )}
                {tactil && <Joystick alMover={(x, y) => motor.current?.joystick(x, y)} />}
            </>}

            {info && (
                <div role="dialog" aria-label={info.titulo} style={{ position: 'absolute', left: '50%', bottom: 24, transform: 'translateX(-50%)', width: 'min(560px, calc(100vw - 32px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 20, boxShadow: '0 8px 30px rgba(0,0,0,.3)' }}>
                    <h2 style={{ margin: '0 0 8px', color: NARANJA, fontSize: 22 }}>{info.titulo}</h2>
                    <p style={{ margin: '0 0 14px', color: '#2b2b2b', fontSize: 17, lineHeight: 1.45 }}>{info.texto}</p>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button style={{ ...boton, background: NARANJA, color: '#fff' }} onClick={cerrarInfo}>Cerrar</button>
                        {'speechSynthesis' in window && <button style={boton} onClick={leer}>🔊 Escuchar</button>}
                    </div>
                </div>
            )}

            {/* Usando una pantalla: la web está en el propio monitor 3D y se maneja ahí mismo */}
            {!estudio && sentado?.tipo === 'web' && (
                <div style={{ position: 'absolute', top: 10, left: 10, right: 10, zIndex: 5, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', pointerEvents: 'none' }}>
                    <button style={{ ...boton, pointerEvents: 'auto', background: NARANJA, color: '#fff' }} onClick={() => motor.current?.levantarse()}>← Levantarse</button>
                    <a href={sentado.web.url} target="_blank" rel="noopener noreferrer" style={{ ...boton, pointerEvents: 'auto', textDecoration: 'none', marginLeft: 'auto' }}>Abrir en otra pestaña ↗</a>
                </div>
            )}

            {!estudio && sentado?.tipo === 'diapo' && (
                <button style={{ ...boton, position: 'absolute', top: 10, left: 10, zIndex: 5, background: NARANJA, color: '#fff' }} onClick={() => motor.current?.levantarse()}>← Levantarse</button>
            )}

            {/* Lección en marcha: mando abajo y notas del profe */}
            {dentro && !estudio && leccion && sentado?.tipo !== 'tiza' && !panelLec && (
                <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', zIndex: 5, width: 'max-content', maxWidth: 'calc(100vw - 24px)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    {verNotas && notas && (
                        <div style={{ background: 'rgba(255,252,245,.97)', borderRadius: 14, padding: '10px 14px', maxWidth: 640, fontSize: 15.5, lineHeight: 1.45, color: '#2b2b2b', boxShadow: '0 4px 16px rgba(0,0,0,.25)' }}>
                            <b style={{ color: NARANJA }}>📝 Notas:</b> {notas}
                        </div>
                    )}
                    <div style={{ ...barra, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button aria-label="Paso anterior" style={chip(false)} disabled={paso === 0 && !revelado} onClick={() => nav.current.anterior()}>◀</button>
                        <span style={{ font: '700 14px "Segoe UI", sans-serif', padding: '0 6px', color: '#24323c' }}>{paso + 1} / {leccion.pasos.length}</span>
                        <button style={chip(true)} disabled={paso === leccion.pasos.length - 1 && (diapoActual?.diseno !== 'pregunta' || revelado)} onClick={() => nav.current.siguiente()}>
                            {diapoActual?.diseno === 'pregunta' && !revelado ? 'Ver respuesta' : 'Siguiente ▶'}
                        </button>
                        {hud && <>
                        {diapoActual?.diseno === 'actividad' && (fin
                            ? <button style={chip(false)} onClick={() => setFin(null)}>⏹ Parar</button>
                            : <button style={chip(false)} onClick={() => setFin(Date.now() + diapoActual.minutos * 60000)}>⏱ Empezar {diapoActual.minutos} min</button>)}
                        {notas && <button aria-pressed={verNotas} style={chip(false)} onClick={() => setVerNotas(v => !v)}>📝 {verNotas ? 'Ocultar notas' : 'Notas'}</button>}
                        {notas && 'speechSynthesis' in window && <button aria-label="Leer las notas en voz alta" style={chip(false)} onClick={leerNotas}>🔊</button>}
                        {!sentado && <button style={chip(false)} onClick={() => motor.current?.irAPantalla()}>🖥️ Ver de cerca</button>}
                        <button style={chip(false)} onClick={() => { window.speechSynthesis?.cancel(); setLeccion(null); setFin(null); }}>✕ Terminar</button>
                        </>}
                        <button aria-expanded={hud} aria-label={hud ? 'Ocultar botones de la lección' : 'Más botones de la lección'} style={chip(false)} onClick={() => cambiarHud(!hud)}>{hud ? '«' : '⋯'}</button>
                    </div>
                </div>
            )}
            {dentro && estudio && marco && (
                <Estudio marco={marco} motor={motor} cont={cont} sentado={sentado} onSalir={() => setEstudio(false)} escena={conjunta && ordenados.length ? datosEscena : null}
                    leccion={leccion ? { paso: `${paso + 1}/${leccion.pasos.length}`, notas, siguiente: () => nav.current.siguiente(), anterior: () => nav.current.anterior() } : null} />
            )}
            {dentro && !estudio && !sentado && panelCompartir && (
                <PanelCompartir user={user} publicada={publicada} onPublicar={publicarClase} onBorrar={borrarPublicada} onCerrar={() => setPanelCompartir(false)}
                    disponible={{ leccion: tituloLeccion, pantalla: pantallaWeb?.nombre || '', modelos: modelosAula.length, objetos: ordenados.length }} />
            )}
            {panelLec && <PanelLeccion guardadas={guardadas} onCargar={cargarLeccion} onBorrar={borrarGuardada} onCerrar={() => setPanelLec(false)}
                enCuenta={!!user && nubeOk} onCompartir={compartir} />}
            {dentro && !estudio && panelModelos && !sentado && (
                <PanelModelos enAula={modelosAula} carga={cargaModelos} sinSitio={sinSitioModelos} onCerrar={() => setPanelModelos(false)}
                    onPoner={(m, sitio) => cambiarModelos(l => [...l, modeloParaAula(m, sitio)])}
                    onPonerVarios={ms => cambiarModelos(l => [...l, ...ms])}
                    onQuitar={pid => cambiarModelos(l => l.filter(d => d.pid !== pid))}
                    onCambiar={(pid, c) => cambiarModelos(l => l.map(d => (d.pid === pid ? { ...d, ...c } : d)))}
                    onIr={pid => motor.current?.irAModelo(pid)}
                    onExaminar={m => abrirVisor(m)} />
            )}
            {dentro && !estudio && !sentado && fichaModelo && (
                <div role="dialog" aria-label={fichaModelo.nombre} style={{ position: 'absolute', top: 70, right: 12, zIndex: 6, width: 'min(320px, calc(100vw - 24px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', userSelect: 'text' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                        <b style={{ flex: 1, fontSize: 17 }}>{fichaModelo.emoji} {fichaModelo.nombre}</b>
                        <button aria-label="Cerrar" style={{ ...boton, padding: '4px 10px', boxShadow: 'none', background: '#eee' }} onClick={() => setFichaModelo(null)}>✕</button>
                    </div>
                    {(fichaModelo.autor || fichaModelo.licencia) && <p style={{ margin: '0 0 8px', fontSize: 13.5, color: '#5b5548' }}>
                        {fichaModelo.autor && <>Autor: {fichaModelo.fuente ? <a href={fichaModelo.fuente} target="_blank" rel="noopener noreferrer">{fichaModelo.autor}</a> : fichaModelo.autor}</>}{fichaModelo.licencia && <> · {fichaModelo.licencia}</>}
                    </p>}
                    <div style={{ display: 'grid', gap: 6 }}>
                        <button style={{ ...boton, boxShadow: 'none', background: NARANJA, color: '#fff' }} onClick={() => { abrirVisor(fichaModelo); setFichaModelo(null); }}>🔍 Examinar en el Visor 3D</button>
                        <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => { motor.current?.irAModelo(fichaModelo.pid); setFichaModelo(null); }}>📍 Acercarme</button>
                        <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => { cambiarModelos(l => l.filter(d => d.pid !== fichaModelo.pid)); setFichaModelo(null); }}>✕ Quitar del aula</button>
                    </div>
                </div>
            )}
            {visor && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 10000, background: '#101820', overflowY: 'auto', userSelect: 'text' }}>
                    <Suspense fallback={<p style={{ color: '#fff', padding: 20 }}>Abriendo el Visor 3D…</p>}>
                        <Visor3D modeloInicial={!visor.modelo ? null : visor.modelo.pid ? (({ url, nombre, emoji, autor, licencia, fuente }) => ({ url, nombre, emoji, autor, licencia, fuente }))(visor.modelo) : visor.modelo} onExit={cerrarVisor} />
                    </Suspense>
                </div>
            )}
            {dentro && !estudio && panelPantalla && !sentado && (
                <div role="dialog" aria-label="Pizarra digital" style={{ position: 'absolute', top: 64, right: 12, zIndex: 7, width: 'min(380px, calc(100vw - 24px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c', userSelect: 'text', maxHeight: 'calc(100% - 80px)', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                        <h2 style={{ margin: 0, fontSize: 19, flex: 1 }}>📺 Pizarra digital</h2>
                        <button style={{ ...boton, padding: '4px 10px', boxShadow: 'none', background: '#eee' }} aria-label="Cerrar" onClick={() => setPanelPantalla(false)}>✕</button>
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: 14 }}>Ahora se ve: <b>{pantallaWeb ? pantallaWeb.nombre : 'pikt.es'}</b></p>
                    {leccion && <p style={{ margin: '0 0 10px', fontSize: 13.5, background: '#fef3c7', color: '#92400e', borderRadius: 8, padding: '6px 8px' }}>Hay una lección en la pantalla: termínala para ver esto.</p>}
                    <label htmlFor="cole-enlace" style={{ fontWeight: 700, fontSize: 14 }}>Pega el enlace de tu presentación</label>
                    <textarea id="cole-enlace" rows={2} value={enlace} onChange={e => { setEnlace(e.target.value); setErrEnlace(null); }} placeholder="https://www.canva.com/design/…"
                        style={{ width: '100%', boxSizing: 'border-box', margin: '4px 0 8px', padding: '8px 10px', borderRadius: 10, border: '2px solid #ddd4c4', font: '14px "Segoe UI", sans-serif', resize: 'vertical' }} />
                    {errEnlace && <p role={errEnlace.suave ? 'status' : 'alert'} style={{ margin: '0 0 8px', fontSize: 13.5, color: errEnlace.suave ? '#92400e' : '#b91c1c' }}>{errEnlace.texto}</p>}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button style={{ ...boton, boxShadow: 'none', background: NARANJA, color: '#fff', opacity: enlace.trim() ? 1 : 0.5 }} disabled={!enlace.trim()} onClick={usarEnlace}>Poner en la pantalla</button>
                        <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => { setPanelPantalla(false); motor.current?.irAPantalla(); }}>🖥️ Verla de cerca</button>
                        {pantallaWeb && <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => ponerPantalla(null)}>↩ Volver a Pikt</button>}
                    </div>
                    <details style={{ marginTop: 12, fontSize: 13.5, lineHeight: 1.45 }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>¿Cómo saco el enlace?</summary>
                        <p style={{ margin: '6px 0' }}><b>Canva:</b> en tu diseño, <i>Compartir → Más → Insertar</i> y copia el enlace (o el código entero). También vale el enlace de <i>Compartir → Ver solo</i>. Si sale en blanco, revisa que se pueda ver con el enlace.</p>
                        <p style={{ margin: '6px 0' }}><b>Google Slides:</b> <i>Archivo → Compartir → Publicar en la web</i>. <b>YouTube</b> y <b>Genially:</b> el enlace normal.</p>
                        <p style={{ margin: '6px 0' }}>Para pasar las diapositivas, pulsa la pantalla para ponerte delante y usa sus flechas. En las gafas en modo VR no se puede mostrar una web: allí se ve la portada de Pikt.</p>
                    </details>
                </div>
            )}
            {dentro && !estudio && panelSim && !sentado && motor.current && <PanelSimulacro key={motorN} motor={motor.current} sala={sala} onCerrar={() => setPanelSim(false)} />}
            {dentro && !estudio && panelCC && !sentado && <PanelConjunta user={user} codigo={conjunta} onCodigo={setConjunta} objetos={objetosCC} auto={autoCC} onAuto={setAutoCC}
                sinSitio={sinSitio} onVer={id => motor.current?.irAObjeto(id)} onCerrar={() => setPanelCC(false)} escena={datosEscena} />}
            {subtitulo && (
                <div role="status" style={{ position: 'absolute', zIndex: 5, left: estudio && marco ? marco.x + marco.w / 2 : '50%', top: estudio && marco ? marco.y + marco.h * 0.8 : undefined, bottom: estudio && marco ? undefined : 90, transform: 'translateX(-50%)', maxWidth: estudio && marco ? marco.w * 0.86 : 'min(760px, calc(100vw - 32px))', background: 'rgba(15,23,30,.82)', color: '#fff', borderRadius: 12, padding: '8px 16px', textAlign: 'center', font: `700 ${estudio && marco ? Math.round(marco.h * 0.042) : 22}px "Segoe UI", sans-serif`, pointerEvents: 'none' }}>
                    <span style={{ color: '#fdba74' }}>{subtitulo.nombre}:</span> {subtitulo.texto}
                </div>
            )}
            {escena.estado === 'reproduciendo' && !estudio && <button style={{ ...boton, position: 'absolute', zIndex: 6, top: 12, left: '50%', transform: 'translateX(-50%)', background: '#b91c1c', color: '#fff' }} onClick={pararEscena}>⏹ Parar la escena</button>}
            {toastObj && (
                <div role="status" style={{ position: 'absolute', left: '50%', top: '22%', transform: 'translateX(-50%)', zIndex: 6, background: '#fffcf5', borderRadius: 16, padding: '10px 16px', boxShadow: '0 6px 24px rgba(0,0,0,.3)', maxWidth: 'min(480px, calc(100vw - 32px))', textAlign: 'center' }}>
                    <div style={{ fontSize: 13.5, color: '#6b6457' }}>🧩 <b style={{ color: '#24323c' }}>{toastObj.nombre}</b> · de {toastObj.autor}</div>
                    {toastObj.texto && <div style={{ fontSize: 19, fontWeight: 700, marginTop: 4 }}>💬 {toastObj.texto}</div>}
                </div>
            )}
            {aviso && <div role="status" style={{ position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)', zIndex: 9, background: '#fff7ed', color: '#7c2d12', border: '2px solid #fdba74', borderRadius: 12, padding: '8px 14px', fontSize: 14.5, fontWeight: 600, maxWidth: 'calc(100vw - 32px)' }}>{aviso}</div>}

            {/* Ficha de la persona tocada */}
            {dentro && !estudio && !sentado && personaSel && (() => {
                const p = personaSel, m = motor.current, refrescar = () => setPersonaSel(m?.persona(p.id) || null);
                const nombre = p.profe ? (p.sexo === 'chica' ? '👩‍🏫 La profe' : '👨‍🏫 El profe') : (p.sexo === 'chica' ? '👧 Alumna' : '👦 Alumno');
                return (
                    <div role="dialog" aria-label={nombre} style={{ position: 'absolute', top: 70, right: 12, zIndex: 6, width: 'min(300px, calc(100vw - 24px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 18, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.3)', color: '#24323c' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                            <b style={{ flex: 1, fontSize: 17 }}>{nombre} <span style={{ fontWeight: 400, fontSize: 14, color: '#6b6457' }}>· {p.estatura.toFixed(2).replace('.', ',')} m</span></b>
                            <button aria-label="Cerrar" style={{ ...boton, padding: '4px 10px', boxShadow: 'none', background: '#eee' }} onClick={() => setPersonaSel(null)}>✕</button>
                        </div>
                        <div style={{ display: 'grid', gap: 6 }}>
                            {!p.profe && <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => { m?.postura(p.id, { sentado: !p.sentado }); refrescar(); }}>{p.sentado ? '🧍 Que se levante' : '🪑 Que se siente'}</button>}
                            <button style={{ ...boton, boxShadow: 'none', background: '#efe9de' }} onClick={() => { m?.postura(p.id, { mano: !p.mano }); refrescar(); }}>{p.mano ? '👇 Que baje la mano' : '✋ Que levante la mano'}</button>
                            {!p.profe && <button style={{ ...boton, boxShadow: 'none', background: NARANJA, color: '#fff' }} onClick={() => { m?.serPersona(p.id); setPersonaSel(null); }}>👁️ Ponerme en su lugar</button>}
                            {p.profe && yo && <button style={{ ...boton, boxShadow: 'none', background: NARANJA, color: '#fff' }} onClick={() => { m?.serPersona(null); setPersonaSel(null); }}>Volver a ser {p.sexo === 'chica' ? 'la profe' : 'el profe'}</button>}
                        </div>
                    </div>
                );
            })()}
            {/* En el sitio de un alumno */}
            {dentro && !estudio && !sentado && yo && (
                <div style={{ ...barra, position: 'absolute', top: 64, left: 12, zIndex: 5, flexWrap: 'wrap', maxWidth: 'calc(100vw - 24px)' }}>
                    <span style={{ font: '700 14px "Segoe UI", sans-serif', padding: '0 8px', color: '#24323c' }}>{yo.sexo === 'chica' ? '👧 Eres una alumna' : '👦 Eres un alumno'} ({yo.estatura.toFixed(2).replace('.', ',')} m)</span>
                    <button style={chip(false)} onClick={() => motor.current?.miSitio(!yoSentado)}>{yoSentado ? '🧍 Levantarme' : '🪑 Sentarme en mi sitio'}</button>
                    <button style={chip(true)} onClick={() => motor.current?.serPersona(null)}>Volver a ser {clase.profe === 'profesor' ? 'el profe' : 'la profe'}</button>
                </div>
            )}

            {/* Delante de la pizarra de tiza: herramientas arriba */}
            {sentado?.tipo === 'tiza' && (
                <div style={{ position: 'absolute', top: estudio && marco ? marco.y + marco.h + 8 : 10, left: 10, right: 10, zIndex: 7, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', pointerEvents: 'none' }}>
                    <button style={{ ...boton, pointerEvents: 'auto', background: NARANJA, color: '#fff' }} onClick={() => motor.current?.levantarse()}>← Levantarse</button>
                    {botonHud()}
                    {hud && <>
                    <div style={{ ...barra }}>
                        {[['tiza', '✏️ Tiza'], ['texto', '🔤 Texto'], ['borrador', '🧽 Borrador']].map(([id, t]) => (
                            <button key={id} aria-pressed={herr.modo === id} style={chip(herr.modo === id)} onClick={() => { setHerr(h => ({ ...h, modo: id })); setTextoEn(null); }}>{t}</button>
                        ))}
                    </div>
                    <div style={{ ...barra }}>
                        {COLORES_TIZA.map(c => (
                            <button key={c.id} aria-label={'Tiza ' + c.nombre} title={c.nombre} aria-pressed={herr.color === c.color} onClick={() => setHerr(h => ({ ...h, color: c.color, modo: h.modo === 'borrador' ? 'tiza' : h.modo }))}
                                style={{ width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', background: c.color, border: herr.color === c.color ? '3px solid #24323c' : '2px solid #fff', boxShadow: '0 0 0 1px #bbb' }} />
                        ))}
                        <select aria-label="Grosor" value={herr.grosor} onChange={e => setHerr(h => ({ ...h, grosor: +e.target.value }))} style={{ ...chip(false), padding: '6px 4px' }}>
                            {GROSORES.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                        </select>
                    </div>
                    <div style={{ ...barra }}>
                        <select aria-label="Fondo de la pizarra" value={plantilla} onChange={e => setPlantilla(e.target.value)} style={{ ...chip(false), padding: '6px 4px' }}>
                            {PLANTILLAS.map(p => <option key={p.id} value={p.id}>Fondo: {p.nombre}</option>)}
                        </select>
                        <button style={chip(false)} onClick={() => motor.current?.pizarra?.deshacer()}>↶ Deshacer</button>
                        {seguro
                            ? <button style={{ ...chip(true), background: '#b91c1c' }} onClick={() => { motor.current?.pizarra?.borrarTodo(); setSeguro(false); }}>¿Seguro? Borrar todo</button>
                            : <button style={chip(false)} onClick={() => setSeguro(true)}>🗑️ Borrar todo</button>}
                    </div>
                    </>}
                    {herr.modo === 'texto' && !textoEn && <span style={{ ...barra, fontSize: 14, fontWeight: 600, padding: '8px 12px' }}>Toca la pizarra donde quieras escribir</span>}
                </div>
            )}
            {sentado?.tipo === 'tiza' && textoEn && (
                <div role="dialog" aria-label="Escribir en la pizarra" style={{ position: 'absolute', left: '50%', bottom: 16, transform: 'translateX(-50%)', zIndex: 6, width: 'min(520px, calc(100vw - 32px))', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 16, padding: 14, boxShadow: '0 8px 30px rgba(0,0,0,.35)' }}>
                    <textarea autoFocus value={texto} onChange={e => setTexto(e.target.value)} rows={3} placeholder="Escribe aquí lo que irá en la pizarra"
                        onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) ponerTexto(); if (e.key === 'Escape') setTextoEn(null); }}
                        style={{ width: '100%', boxSizing: 'border-box', font: '600 20px "Caveat", "Segoe Print", cursive', padding: 10, borderRadius: 10, border: '2px solid #d8d0c2', background: '#2b5d6a', color: herr.color, resize: 'vertical' }} />
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        {TAMANOS.map(t => <button key={t.id} aria-pressed={tam === t.id} style={chip(tam === t.id)} onClick={() => setTam(t.id)}>{t.nombre}</button>)}
                        <span style={{ flex: 1 }} />
                        <button style={chip(false)} onClick={() => setTextoEn(null)}>Cancelar</button>
                        <button style={{ ...chip(true), padding: '8px 14px' }} disabled={!texto.trim()} onClick={ponerTexto}>Escribir en la pizarra</button>
                    </div>
                </div>
            )}

            {!dentro && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(18,40,56,.6)', overflowY: 'auto', display: 'flex', padding: 16, boxSizing: 'border-box' }}>
                    <div style={{ margin: 'auto', width: 'min(540px, 100%)', boxSizing: 'border-box', background: '#fffcf5', borderRadius: 24, padding: 28, textAlign: 'center', color: '#24323c' }}>
                        <h1 style={{ margin: '0 0 6px', fontSize: 30, color: '#24323c' }}>🏫 {compartida?.titulo || cole.nombre}</h1>{c3d && <p style={{ margin: '0 0 10px', fontSize: 15, color: '#5b5548' }}>{compartida ? 'Clase compartida por tu profe' : error ? '' : 'Cargando la clase…'}</p>}
                        <p style={{ margin: '0 0 18px', fontSize: 17 }}>Visita virtual en 3D</p>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
                            {vrOk && <button style={{ ...grande, background: MORADO }} onClick={vr}>🥽 Entrar en VR</button>}
                            <button style={{ ...grande, background: NARANJA }} onClick={() => setDentro(true)}>Empezar la visita</button>
                        </div>
                        {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
                        {leccion && <p style={{ background: '#fff1e6', borderRadius: 12, padding: '10px 12px', margin: '0 0 14px' }}>🎓 Lección preparada: <b>{leccion.titulo}</b>. Empieza la visita para verla en la pantalla.</p>}
                        <p style={{ fontSize: 15, lineHeight: 1.55, textAlign: 'left', margin: 0 }}>
                            <b>Ordenador:</b> arrastra para mirar, W A S D o flechas para andar.<br />
                            <b>Táctil:</b> joystick para andar, arrastra para mirar.<br />
                            <b>Toca</b> el suelo para ir hasta allí, y las puertas o los puntos «i» para usarlos.<br />
                            <b>Gafas:</b> joystick derecho adelante (o A/X) para teletransportarte y a los lados para girar; joystick izquierdo para andar; gatillo para pulsar.<br />
                            <b>Pizarra:</b> en las gafas, apunta y aprieta el gatillo para escribir; con el botón de agarre apretado, borras.
                        </p>
                        <button style={{ ...boton, marginTop: 18 }} onClick={onExit}>← Salir</button>
                    </div>
                </div>
            )}
            {dentro && error && <p role="alert" style={{ position: 'absolute', top: 60, left: 16, background: '#fff', color: '#b91c1c', padding: 10, borderRadius: 10 }}>{error}</p>}
        </div>
    );
}
